# Sprout · Smart Food Saver

A browser-based college project for preventing household food waste. The demo starts with 12 sample items and a simulated history. The profile button opens Settings. Switch to the personal kitchen for an empty inventory, or reset the demo before presenting.

## Present without installing anything

Open Sprout.html in a current desktop browser with JavaScript and local storage enabled. Use a normal browser window. The fonts, food artwork, recipes and English OCR model are bundled. The browser may restrict file storage and notifications. For the most reliable setup use localhost as described below.

## Presentation walkthrough

1. Open Settings and reset the demo to set sample dates relative to today. Change the first name if desired. Explain that the records are illustrative.
2. Open Fresh milk. The printed date is four days away, but it was opened yesterday with a two-day after-opening period. Its reminder is tomorrow. At 200 ml/day, 500 ml in stock leaves an estimated 300 ml when tomorrow begins.
3. Open Shopping. Enter Fresh milk, 800, ml. The shopping suggestion is 300 ml because the kitchen already has 500 ml. Bought lets you confirm the actual purchase quantity, label details and price before adding it to inventory.
4. Open the suggested pasta recipe to see matching ingredients. Bookmark it, then open Inventory and record part of an item as consumed. Open Insights to show the updated outcome and value.
5. Try Scan label with sample-label.png. Review the proposed date and product before saving. For a real package use a sharp, straight-on photo with a clear English label. The parser suggests labelled dates in day/month/four-digit-year order. A scan may miss or misread text.
6. The bell lists upcoming and past reminders. The storage guide is linked on Overview and in the footer.

## Running from a local server

From the extracted project folder run `python3 -m http.server 5173 --directory dist` or on Windows `py -m http.server 5173 --directory dist`. Visit http://localhost:5173. No npm install is needed to serve dist. Keep the terminal open.

## Development

Use Node 22.12+ or Node 24. Run `npm ci`, then `npm run dev`. Run `npm run build` to regenerate dist and Sprout.html. Deploy dist at the domain root on any static HTTPS host. Run `npx playwright install chromium`, then `npm test`. To include the served site run `npm test -- http://localhost:5173` with the server running. Set CHROME to an existing Chromium executable if preferred. Tests use a fresh browser context, loading the standalone HTML through a mocked document request with network access disabled, and create overview.png and sample-label.png.

## What the calculations mean

- The reminder is the earlier available date from the entered date and the opening date plus verified days. A best-before date concerns quality. Follow use-by and storage instructions. Sprout does not detect spoilage.
- The waste forecast subtracts full days remaining times the daily amount you supply from the quantity in that record, with a floor of zero. Each batch is estimated separately. Divide your usual amount between batches if tracking several. This simple estimate does not learn habits or guarantee waste.
- Shopping subtracts non-past stock with the same trimmed name (ignoring case) and unit. It flags different units and shows previous discards. No unit conversions are assumed.
- Recipe matching compares selected main ingredients by name, excludes past dates and prioritizes upcoming reminders. Four curated recipes include instructions for two portions. Check ingredients and quantities before cooking.
- Use rate counts consumed actions divided by consumed plus discarded actions. A partial action counts once. Values reflect proportional purchase costs, not proven savings. Deleting a record does not count as waste.
- Demo and signed-out personal records stay in localStorage, tied to the browser and origin. Changing ports, moving files, clearing site data or using private windows can hide or erase records. Use one tab at a time. Household roles are local preferences.
- Optional browser reminders require permission and a supported environment. The app checks when loaded, after changes and when the date changes while open. Notifications can be suppressed by the OS. The served build includes optional Firebase sign-in, automatic personal kitchen sync, and web push registration. See FIREBASE.md for deployment and notification delivery.

## Credits

The application uses DM Sans, Lucide, Tesseract.js and its English trained data. See licenses. The food illustrations and recipe imagery were generated for this project.
