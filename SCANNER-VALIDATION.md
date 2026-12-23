# Scanner refinement: reproducible evidence

## Changes

- Whole-photo uploads fall back from unavailable browser vision to printed-text scanning automatically.
- Tesseract text uses word-weighted line confidence, rather than presenting every guess on packaging texture. Lines below 45 are excluded; digits are never repaired by this filter.
- A whole-page reading below confidence 35 without a confirmed date switches to the existing PP-OCRv3 text-region detector when double-checking is enabled. This avoids repeated document OCR on photographic texture.
- If the second model is unavailable, the ordinary image-enhancement passes still run. A timed-out second reader stops scheduling more recognition regions and cannot update status later.
- Recognized text is visible for review. Date classification and manual confirmation remain required where evidence is missing.
- Product phrases outside the known-name list receive a second reading even when a date was found. This was added after the tilted synthetic milk test read “Eresh milk.” No spelling replacement is hard-coded.

## Real inference, not mocked model responses

Environment: Linux x86-64, Chromium 156.0.8078.79, 390 × 844 CSS viewport. This is a desktop browser with mobile dimensions, **not an Android phone test**. Tesseract.js 7 / English LSTM and local PP-OCRv3 English ONNX inference. No VLM inference was tested in this refinement; VLM beta remains a separate option.

Command after `npm run build`:

```
node upload-real.test.mjs sample-label.png /path/to/cheese.png /path/to/hold3.jpg
```

The extra image files are local evaluation fixtures and are not bundled with the application. `sample-label.png` and the cheese label are synthetic readable labels. `hold3.jpg` is a previously used real popcorn-package photograph, not a held-out accuracy benchmark. No private user photos were uploaded.

| Image | Name | Date | Final elapsed time |
| --- | --- | --- | --- |
| Synthetic milk label | Fresh milk: correct | 2029-10-25: correct | 4.59 s |
| Synthetic cheddar label, manufacturing + use-by dates | Sharp cheddar cheese: correct | 2026-12-22: correct; manufacturing date excluded | 3.97 s |
| Real popcorn package, small date and mixed-language print | Abstained; full name not recovered | Raw digits 2026.05.12 recovered; expiry field left empty because meaning is unconfirmed | 23.21 s |

The real package previously took 58–60 s and produced over 100 lines of mostly noise. The new route produced five lines (`2026.05.12`, `40%`, `YL`, `Caramel`, `PoPl`). Some of these are still wrong or incomplete. This is reduced noise and latency, **not successful complete transcription**.

For these three uploads: names 2 correct / 0 incorrect auto-filled / 1 abstention; confirmed date fields 2 correct / 0 incorrect auto-filled / 1 abstention. The remaining date digits are visible as evidence, not automatically declared an expiry date.

## Deterministic checks

`CHROME=/usr/bin/chromium node scanner-browser.test.mjs` passed after the uncertain-name routing fix. This runs actual image inference on 13 synthetic transformations: original, dark, blur, dark plus blur, glare, skew, sideways, inverted, reduced size, upside down, low contrast, shadow, and tiny text. All returned Fresh milk and 2029-10-25. It also passed the synthetic cheese label, manual-date preservation, clearing old data on a blank image, and offline bundled-reader checks. Public-photo fetch cases guarded by `GITHUB_SHA` were not run in this command. These transformations are controlled and do not represent every real condition.

`node scanner.test.mjs`: 64 date cases and 14 combined-reading checks.

`node text-quality.test.mjs`: 7 checks using synthetic recognition objects. These check filtering, preservation of a valid date, and uncertain-name routing, not model accuracy.

`node vision.test.mjs` and `node package-code.test.mjs`: model-output validation and mixed-code parsing checks. These are not live VLM or camera tests.

## Limits

The English readers do not establish multilingual accuracy. Severe blur, glare covering text, tiny print, missing dates, and curved packaging can still fail. Confidence values are model scores, not calibrated probabilities. A low-confidence correct line can be omitted. Arbitrary brands may require manual naming. This sample is too small and reused to support an accuracy percentage. Real Android/iOS performance, broad held-out packaging accuracy, and all lighting conditions remain unverified.
