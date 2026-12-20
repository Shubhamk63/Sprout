export async function openCloud({ modal, escape, resolve, statusText }) {
  modal("Firebase account", "<p>Connecting to Firebase…</p>");
  try {
    const cloud = await import("./cloud.js");
    await cloud.accountReady;
    const dialog = document.querySelector("dialog");

    function show() {
      const user = cloud.account();
      modal(
        "Firebase account",
        user
          ? `
        <p>Signed in as ${escape(user.email)}</p>
        <p>Personal kitchen · <strong data-sync>${escape(statusText())}</strong></p><p>Changes sync automatically. Use these controls to resolve conflicting edits.</p>
        <div class="flex wrapline">
          <button class="btn" data-cloud="save">Keep this copy</button>
          <button class="btn secondary" data-cloud="load">Use cloud copy</button>
          <button class="btn secondary" data-cloud="push">${cloud.pushEnabled() ? "Disable web push" : "Enable web push"}</button>
          <button class="link" data-cloud="logout">Sign out</button>
        </div><p id="cloud-status" role="status"></p>`
          : `
        <button class="btn" data-cloud="google">Continue with Google</button>
        <form id="cloud-login">
          <label>Email<input name="email" type="email" autocomplete="email" required></label>
          <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
          <div class="flex wrapline">
            <button class="btn" type="submit" value="login">Sign in</button>
            <button class="btn secondary" type="submit" value="create">Create account</button>
          </div>
          <button class="link" type="button" data-cloud="reset">Send password reset email</button>
        </form><p id="cloud-status" role="status"></p>`,
      );

      const status = dialog.querySelector("#cloud-status");
      const buttons = [
        ...dialog.querySelectorAll("[data-cloud], #cloud-login button"),
      ];
      async function run(action) {
        buttons.forEach((button) => (button.disabled = true));
        status.textContent = "Working…";
        try {
          status.textContent = (await action()) ?? "";
        } catch (error) {
          const messages = {
            "auth/popup-blocked":
              "Allow pop-ups for Sprout or sign in with your email.",
            "auth/operation-not-allowed":
              "This sign-in method needs to be enabled in Firebase.",
            "auth/invalid-credential": "Check your email and password.",
            "auth/email-already-in-use":
              "An account already uses this email. Sign in or reset the password.",
            "auth/weak-password":
              "Choose a password with at least six characters.",
            "auth/unauthorized-domain":
              "Add this site's domain in Firebase Authentication settings.",
            "auth/popup-closed-by-user":
              "The Google sign-in window closed. Try again.",
            "permission-denied":
              "Firestore denied access. Deploy the Sprout Security Rules.",
          };
          status.textContent = messages[error.code] ?? error.message;
        } finally {
          buttons.forEach((button) => (button.disabled = false));
        }
      }
      const actions = {
        google: async () => {
          await cloud.google();
          if (status.isConnected && dialog.open) show();
        },
        logout: async () => {
          await cloud.logout();
          if (status.isConnected && dialog.open) show();
        },
        reset: async () => {
          const email = dialog.querySelector("[name=email]");
          if (!email.reportValidity()) return "Enter your email address.";
          await cloud.resetPassword(email.value);
          return "If an account exists, check your inbox for a reset link.";
        },
        save: () => resolve(true),
        load: () => resolve(false),

        push: async () => {
          const enabled = cloud.pushEnabled();
          if (enabled) await cloud.disablePush();
          else await cloud.registerPush();
          dialog.querySelector('[data-cloud="push"]').textContent = enabled
            ? "Enable web push"
            : "Disable web push";
          return enabled
            ? "Web push disabled."
            : "Browser registered for web push.";
        },
      };
      dialog.querySelectorAll("[data-cloud]").forEach((button) => {
        button.onclick = () => run(actions[button.dataset.cloud]);
      });
      const form = dialog.querySelector("#cloud-login");
      if (form)
        form.onsubmit = (event) => {
          event.preventDefault();
          event.stopPropagation();
          const create = event.submitter?.value === "create";
          const { email, password } = Object.fromEntries(new FormData(form));
          run(async () => {
            await cloud.login(email, password, create);
            if (status.isConnected && dialog.open) show();
          });
        };
    }
    if (
      dialog.open &&
      dialog.querySelector("h2")?.textContent === "Firebase account"
    )
      show();
  } catch {
    if (
      document.querySelector("dialog[open] h2")?.textContent ===
      "Firebase account"
    ) {
      modal(
        "Firebase account",
        "<p>Could not load Firebase. Check your connection and try again.</p>",
      );
    }
  }
}
