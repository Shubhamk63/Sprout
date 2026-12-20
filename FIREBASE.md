# Sprout deployment

## Present immediately

Open Sprout.html on your laptop or use the private demo at https://sprout-kitchen-882.yellowcalf131072.chatgpt.site while signed in to your ChatGPT account. These versions work with browser data. Use Settings → Reset demo data to refresh the sample dates. The bell → Preview reminder displays a reminder using current inventory.

## Publish the connected site from your laptop

Install Node.js 22 or 24 LTS from https://nodejs.org and extract the full ZIP. The ready-to-deploy site in dist includes the sign-in panel, automatic Firestore sync and push registration.

1. Double-click Deploy-Windows.cmd on Windows. On macOS or Linux, open a terminal in the extracted folder and run `node deploy.mjs`.
2. Complete the Firebase CLI login in your own browser with the Google account that owns sprout-ee882. If an existing CLI session belongs to another account, run `npx --yes firebase-tools@14.27.0 login --reauth` and rerun the launcher.
3. The launcher publishes the packaged Firestore rules and site to sprout-ee882. These replace the project's deployed rules and default Hosting release. It leaves your billing plan alone. Wait for the Firebase CLI to report success before opening https://sprout-ee882.web.app.
4. Open Settings → Firebase account. Sign in with Google or use Create account for an email and password. The account kitchen starts empty. The settings menu lets you switch back to the demo or import an existing local personal kitchen from the same browser and origin.
5. Add an item due tomorrow. Check for Synced at the bottom of the page. Sign in to the same account on another device to see the item. The rules limit reads and writes to the account owner. A conflicting edit pauses sync until you choose Keep this copy or Use cloud copy in Manage account.
6. In Settings → Manage account choose Enable web push and allow notifications. If Google sign-in reports unauthorized-domain, add the deployed host under Authentication → Settings → Authorized domains. Check FCM Registration API if token registration fails.

## Background expiry reminders

For scheduled reminders, the project owner must enable Blaze billing in the Firebase console. Cloud Functions and Cloud Scheduler can incur charges. Open a terminal in the extracted folder and run `node deploy.mjs --reminders` once billing is approved. The command asks for confirmation before publishing dailyKitchenReminder. Use Node.js 22 LTS for best compatibility.

The job checks signed-in personal kitchens at 9 AM India time and includes items due today through the next three days. It uses the earlier of the recorded date and opening date plus verified days. The job records successful delivery requests per device to suppress duplicates on retry. FCM and device permissions determine delivery. A successful push request does not guarantee that an operating system displays it.

For an immediate live test, register the browser, find your own device document under users → your UID → devices, and use its document ID as the registration token in Firebase Messaging → Send test message. Keep that token private. Put the browser tab in the background for the test.

## Verification

The packaged build passed the inventory, analytics, shopping, responsive layout, recipe, OCR and offline checks in Chromium. The local Firebase emulators passed email registration, second-browser login, automatic cross-browser sync, sign-out and access isolation tests. A temporary browser displayed a local service worker notification. The scheduled function selected the correct reminder and suppressed a duplicate in a simulated delivery test. Live Google authentication, production Firestore, FCM delivery and the hosted schedule require owner-authorized deployment and device verification.
