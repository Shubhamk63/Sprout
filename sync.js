// Keep a per-account local draft until a version-checked transaction commits.
export function startSync(cloud, uid, hooks) {
  const key = "sprout-account-" + uid;
  const draft = JSON.parse(localStorage.getItem(key) || "null") || {
    version: 0,
    dirty: false,
  };
  let writing = false,
    active = true,
    retry,
    newest,
    blocked = false;
  const persist = () => localStorage.setItem(key, JSON.stringify(draft));
  const status = (message) => {
    if (active) hooks.status(message);
  };
  function accept(snapshot) {
    if (!active) return;
    blocked = false;
    draft.version = snapshot.version;
    draft.dirty = false;
    draft.kitchen = snapshot.kitchen || hooks.empty();
    persist();
    hooks.render(draft.kitchen);
    status("Synced");
  }
  function receive(snapshot) {
    if (!active || snapshot.version < draft.version) return;
    newest = snapshot;
    if (writing) return;
    if (draft.dirty) {
      if (snapshot.version !== draft.version) {
        blocked = true;
        status("Conflict · Open account to choose a copy");
      } else flush();
    } else if (!draft.kitchen || snapshot.version > draft.version) {
      accept(snapshot);
    } else status("Synced");
  }
  async function flush() {
    if (!active || writing || blocked || !draft.dirty) return;
    clearTimeout(retry);
    writing = true;
    const pending = draft.kitchen;
    status("Saving…");
    try {
      const version = await cloud.writeKitchen(pending, draft.version);
      if (!active) return;
      draft.version = version;
      draft.dirty = pending !== draft.kitchen;
      persist();
      status("Synced");
    } catch (error) {
      if (!active) return;
      status(
        error.code === "permission-denied"
          ? "Local only · Check Firestore rules"
          : "Saved locally · Retrying",
      );
      retry = setTimeout(flush, 15000);
      return;
    } finally {
      writing = false;
      if (active && newest && newest.version > draft.version) receive(newest);
    }
    if (draft.dirty) flush();
  }
  hooks.render(draft.kitchen || hooks.empty());
  status("Connecting…");
  const unsubscribe = cloud.watchKitchen(receive, () =>
    status("Local only · Check Firestore rules and reload"),
  );
  window.addEventListener("online", flush);
  return {
    save(kitchen) {
      const { notify, last, ...data } = kitchen;
      if (JSON.stringify(data) === JSON.stringify(draft.kitchen)) return;
      draft.kitchen = structuredClone(data);
      draft.dirty = true;
      persist();
      flush();
    },
    async resolve(local) {
      if (writing) return "A save is in progress. Try again shortly.";
      const snapshot = await cloud.readKitchen();
      if (!active || writing) return "Kitchen changed. Try again.";
      if (local) {
        if (!draft.kitchen) return "Wait for the first sync.";
        if (
          snapshot.version &&
          !confirm("Replace the cloud kitchen with this device’s copy?")
        )
          return "Canceled.";
        draft.version = snapshot.version;
        draft.dirty = true;
        blocked = false;
        persist();
        await flush();
        return draft.dirty
          ? "Still pending. Check sync status."
          : "Cloud kitchen updated.";
      }
      if (!snapshot.kitchen) return "This account has no saved kitchen yet.";
      if (
        !confirm("Replace this device’s account kitchen with the cloud copy?")
      )
        return "Canceled.";
      accept(snapshot);
      return "Cloud kitchen loaded.";
    },
    stop() {
      active = false;
      clearTimeout(retry);
      unsubscribe();
      window.removeEventListener("online", flush);
    },
  };
}
