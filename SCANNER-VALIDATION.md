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

## Optional barcode identity update

The new opt-in Open Food Facts lookup supplements text reading. It sends only a validated GTIN to a fixed public API, omits credentials and referrer, checks the returned product identity, and times out after five seconds. It never imports expiry or manufacturing dates from catalog records. It is off by default and retains local scanning when disabled or unavailable. Multiple different product codes remain blocked from automatic association.

Actual integration checks using Chromium 156 with a 390 × 844 viewport:

- Generated EAN-13 image for published code 3017620422003 decoded through the real barcode reader and returned “Nutella” from the live public catalog. Recent runs took 1.04–2.48 seconds; these are desktop timings, not phone benchmarks.
- A synthetic combined label with the same barcode, “CHOCOLATE SPREAD,” a manufacturing date, and “USE BY: 22 DEC 2026” returned catalog name “Nutella” and locally recognized expiry 2026-12-22. This is actual decoding, OCR and API access, but the package fixture is generated.
- With lookup disabled, no catalog requests were made. With the network blocked, a new scan did not reuse the previous name or date. Network blocking is a simulated failure test.
- Ordinary synthetic milk and cheddar uploads still produced correct names and dates after integration.
- `product-catalog.test.mjs` checks fixture responses, code mismatches, invalid codes, no expiry import, offline errors, cancellation, timeout and request privacy. `package-code.test.mjs` retains its 11 mixed-code checks.

The catalog may have missing, outdated or incorrect community records. The suggested name needs manual confirmation. It cannot rescue an unreadable or absent barcode, nor determine a particular batch's expiry.

## Resolution experiment (not shipped)

`resolution-benchmark.mjs` ran actual PP-OCRv3 inference at 960 and 1280 detector pixels on six previously used public package photos. Raw outputs are in `validation/resolution-results.jsonl`; use `elapsed` for total milliseconds (the old `ms:0` field is not a duration). The first reading includes model loading, so timings are not directly comparable as a speed benchmark.

Both settings recovered these date strings: 2025.12.11, 2026.05.12, 2022.02.14, 2026.07.02, 2027.06.26 and the ambiguous 08/07/2016. Larger resolution did not resolve the incomplete product names and sometimes added noise. The default remains 960. These reused photos are not held-out evidence; this experiment measures raw text extraction, not correct expiry classification, multilingual accuracy or VLM performance.
