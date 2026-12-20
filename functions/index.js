import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldPath } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { digest } from "./reminders.js";

initializeApp();
const db = getFirestore();
const timeZone = "Asia/Kolkata";
export const dailyKitchenReminder = onSchedule(
  {
    schedule: "0 9 * * *",
    timeZone,
    region: "asia-south1",
    maxInstances: 1,
    concurrency: 1,
    retryCount: 2,
    minBackoffSeconds: 120,
    timeoutSeconds: 300,
  },
  async (event) => {
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone }).format(
      new Date(event.scheduleTime),
    );
    let cursor,
      failed = false;
    do {
      let query = db
        .collectionGroup("kitchens")
        .orderBy(FieldPath.documentId())
        .limit(100);
      if (cursor) query = query.startAfter(cursor);
      const page = await query.get();
      for (const record of page.docs) {
        if (!/^users\/[^/]+\/kitchens\/personal$/.test(record.ref.path))
          continue;
        const items = record.data().kitchen?.items;
        if (!Array.isArray(items)) continue;
        const notification = digest(items, today);
        if (!notification) continue;
        const devices = await record.ref.parent.parent
          .collection("devices")
          .get();
        for (const device of devices.docs) {
          if (device.data().sentDate === today) continue;
          try {
            await getMessaging().send({
              token: device.id,
              notification,
              webpush: {
                notification: { tag: "sprout-" + today },
                fcmOptions: { link: "https://sprout-ee882.web.app/#Inventory" },
              },
            });
            await device.ref.update({ sentDate: today });
          } catch (error) {
            if (
              [
                "messaging/invalid-registration-token",
                "messaging/registration-token-not-registered",
              ].includes(error.code)
            )
              await device.ref.delete();
            else {
              console.error("Reminder delivery failed", error.code);
              failed = true;
            }
          }
        }
      }
      cursor = page.size === 100 ? page.docs.at(-1) : null;
    } while (cursor);
    if (failed) throw new Error("Some deliveries need retry");
  },
);
