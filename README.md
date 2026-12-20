# Sprout

Sprout is a food-waste reduction web application for household kitchens. It tracks food, expiry dates, quantities and storage locations, then helps users consume food in time through reminders, recipes, shopping suggestions and insights.

## Project purpose

Food is often wasted because people forget what they purchased or miss a printed date. Sprout turns kitchen records into actions. A user adds an item manually or scans a label, reviews the suggested name and date, receives use-soon reminders, records consumption or waste, and uses the shopping and recipe tools to plan the next meal.

## Features

- Inventory tracking with quantity, unit, category, storage location, price, notes and opening date.
- Use-by, best-before and personal reminder dates, including after-opening guidance.
- On-device label scanning with Tesseract.js OCR.
- Product-name suggestions that ignore ingredients and nutrition text.
- Date recognition for formats such as 22/12/2026, 22 DEC 2026 and DEC 22, 2026.
- Shopping planning that accounts for food already in stock.
- Recipe matching from available ingredients.
- Consumption and discard logging.
- Insights for use rate, value consumed and a simple waste forecast.
- Browser reminders and optional Firebase Cloud Messaging registration.
- Google and email/password authentication in the served build.
- Per-user Firestore synchronization with local browser caching.
- Responsive mobile and desktop interface.

## Technology

The frontend uses HTML, CSS and modern JavaScript. Vite creates development and production builds. Firebase Authentication manages accounts. Cloud Firestore stores each signed-in user's kitchen under that user's Firebase UID. Tesseract.js performs OCR in the browser. Service workers support web push registration. Playwright is used for browser checks.

## Important files

- app.js contains the main user interface and application behaviour.
- scanner.js contains OCR cleanup, food-name matching and date parsing.
- data.js contains food categories, recipes, tips and demo data.
- sync.js manages per-user Firestore synchronization and local drafts.
- cloud.js and cloud-ui.js contain Firebase account and messaging integration.
- styles.css contains the responsive design.
- public contains OCR, image and service-worker assets.
- functions contains the optional scheduled reminder function.
- firestore.rules contains Firestore access rules.
- FIREBASE.md contains deployment and notification instructions.
- dist contains the generated production build.

## Run locally

Install Node.js 22 LTS or a later supported Node.js release.

    npm ci
    npm run dev

To serve the generated build without installing dependencies:

    python3 -m http.server 5173 --directory dist

Then open http://localhost:5173. Regenerate the production build with npm run build.

## Test

Install Chromium for Playwright if necessary, then run npm test. The checks cover inventory, analytics, shopping, recipes, responsive layout, OCR parsing, offline behaviour and the standalone build. Firebase emulator checks cover account creation, sign-in, synchronization, sign-out and account isolation.

## Firebase setup

Enable Email/Password and Google providers in Firebase Authentication, create a Cloud Firestore database, deploy firestore.rules, add the production domain under Authentication Settings Authorized domains, and configure web push if browser notifications are required.

The logical data location is users/{uid}/kitchens/personal. Firestore rules must require an authenticated user and restrict access to that user's UID. Never place a Firebase Admin key or server credential in frontend files.

The optional scheduled reminder function requires the Firebase Blaze plan because it uses scheduled Cloud Functions. Browser reminders can be demonstrated without scheduled server delivery. See FIREBASE.md for the deployment workflow.

## OCR and data limitations

OCR is an assistance feature. It works best with a sharp, straight-on photo where the product name and printed date are visible. Glare, curved packaging, small text, unusual fonts, low contrast and non-English labels can reduce accuracy. Sprout always shows a review step so the user can correct the result before saving. Unpackaged food usually has no printed expiry label, so it is entered manually or tracked with a personal reminder.

Sprout does not determine whether food is spoiled and does not replace package instructions. The waste forecast is an estimate based on the user's entered daily amount.

## Privacy and security

Personal kitchen data is tied to the authenticated Firebase UID. The browser keeps a local cache for continuity while offline. Firebase Authentication and Firestore Security Rules provide the account boundary. OCR processing happens in the browser, so the label image is not uploaded by the scanner itself.

## Future work

Possible extensions include barcode scanning, multilingual OCR, receipt import, improved produce recognition, unit conversion, household roles, native mobile push delivery and larger regional food dictionaries.

## Credits

Sprout uses DM Sans, Lucide, Tesseract.js and the Tesseract English trained data. License notices are stored in licenses/.
