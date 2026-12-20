import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  onSnapshot,
  deleteDoc,
  doc,
  getFirestore,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  onMessage,
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
} from "firebase/messaging";
import { firebaseConfig, vapidKey } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getFirestore(app);
export const accountReady = new Promise((resolve) =>
  onAuthStateChanged(auth, resolve),
);
export const account = () => auth.currentUser;
export const google = () => signInWithPopup(auth, new GoogleAuthProvider());
export const login = (email, password, create) =>
  (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(
    auth,
    email,
    password,
  );
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
const deviceKey = (uid) => "sprout-push:" + uid;
export async function logout() {
  await disablePush();
  await signOut(auth);
}

const kitchenRef = () =>
  doc(database, "users", account().uid, "kitchens", "personal");
export async function readKitchen() {
  const snapshot = await getDocFromServer(kitchenRef());
  return snapshot.data() ?? { version: 0 };
}
export async function writeKitchen(kitchen, expectedVersion) {
  const reference = kitchenRef();
  const { notify, last, ...portableKitchen } = kitchen;
  return runTransaction(database, async (transaction) => {
    const snapshot = await transaction.get(reference);
    const version = snapshot.data()?.version ?? 0;
    if (version !== expectedVersion) {
      throw new Error(
        "The cloud kitchen changed. Review and load it before saving again.",
      );
    }
    transaction.set(reference, {
      kitchen: portableKitchen,
      version: version + 1,
      updatedAt: serverTimestamp(),
    });
    return version + 1;
  });
}

export async function registerPush() {
  const user = account();
  if (!(await isSupported()))
    throw new Error("This browser does not support web push.");
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Allow notifications in your browser settings.");
  }
  const serviceWorkerRegistration = await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
  );
  const token = await getToken(getMessaging(app), {
    vapidKey,
    serviceWorkerRegistration,
  });
  if (!token || account()?.uid !== user.uid)
    throw new Error("Could not register this browser.");
  const previous = localStorage.getItem(deviceKey(user.uid));
  if (previous && previous !== token) {
    await deleteDoc(doc(database, "users", user.uid, "devices", previous));
  }
  await setDoc(doc(database, "users", user.uid, "devices", token), {
    updatedAt: serverTimestamp(),
  });
  localStorage.setItem(deviceKey(user.uid), token);
}

export const watchAccount = (handler) => onAuthStateChanged(auth, handler);
export function watchKitchen(onChange, onError) {
  return onSnapshot(
    kitchenRef(),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites)
        return;
      onChange(snapshot.data() ?? { version: 0 });
    },
    onError,
  );
}
export const pushEnabled = () =>
  !!localStorage.getItem(deviceKey(account().uid));
export async function disablePush() {
  const user = account();
  const token = localStorage.getItem(deviceKey(user.uid));
  if (!token) return;
  await deleteDoc(doc(database, "users", user.uid, "devices", token));
  await deleteToken(getMessaging(app));
  localStorage.removeItem(deviceKey(user.uid));
}
export async function foregroundMessages(handler) {
  if (await isSupported())
    onMessage(getMessaging(app), (message) =>
      handler(message.notification?.body || "Review your kitchen reminders."),
    );
}
