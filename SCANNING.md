# Scan a package in Sprout

Sign in to the hosted app and choose **Scan label**. For the current source build run npm ci and npm run build. Older standalone downloads can have a different scanner.

- **On-device vision model** uses an installed multimodal browser model when available. It can suggest a product name and labeled date.
- **Local label VLM** is an experimental on-device option for selected areas. Ordinary full-photo uploads automatically use the printed-text pipeline when browser vision is unavailable. The VLM can require about 290 MB on first use; model agreement does not guarantee a correct reading.
- **Read barcode only** checks for a GS1 date without a model download. Most shop barcodes only identify the product. Sprout does not open links found in codes.
- **Look up the product name from its barcode** is an optional checkbox, off by default. Enable it before choosing a photo. A valid barcode number is sent to the free Open Food Facts catalog; the photo, recognized text, account information and dates are not sent. A matching catalog record can supply the name even when the printed title is difficult to read. Check that it matches your package. Catalog data is attributed to Open Food Facts under ODbL. Unknown products, offline access and requests taking longer than five seconds fall back to printed text or manual entry. Catalogs cannot supply the expiry of your particular batch.
- **Printed text (OCR)** is a separate option for product names and stamps. The notes below describe this option in the standalone demo.

A stamp without a caption may be a production date. Check the date type and every digit on the package before saving. Two model readings can agree and still be wrong. Retake photos when digits are hidden. Photos are processed locally. The model hosts receive download requests.

## Standalone OCR demo

Download [Sprout.html](https://github.com/Shubhamk63/Sprout/raw/refs/heads/main/Sprout.html) and open it in Chrome. This file starts in a local demo kitchen. Sign-in and cloud sync belong to the connected web build.

1. Select **Scan label** and choose a JPG, PNG or WebP. Keep the printed date and the words beside it visible.
2. Check the date and product name. If two interpretations appear, choose the one matching the package. Use **Check type** results only after checking whether the printed date is an expiry date.
3. For faint or distant text, draw a box around the date and its label, then choose **Deep scan**. Use **Rotate 90°** for sideways text. To retry a full photo, clear the box.
4. Select **Review item**. Check the printed instructions and make any corrections before saving.

Sprout reads English print and calendar dates. It cannot recover digits hidden by glare or severe blur. Retake the photo straight on, without flash, and tap the date to focus. A date such as 08/07/2016 needs confirmation unless the same stamp explicitly states the order, for example DD/MM/YYYY. Sprout also accepts dates printed year first, such as 2026 DEC 22. A month and year alone do not establish a day. Check package instructions for shelf life relative to opening or manufacturing.

## How recognition works

Tesseract.js runs locally with a bundled English model. It handles the first pass, magnifies date regions and retries with illumination correction, contrast adjustment and sharpening. A number-only retry offers suggestions without assigning an expiry type.

With **Double-check difficult labels** enabled, an unclear result can also run the English PP-OCRv3 detector and recognizer locally through ONNX Runtime Web. The second reader finds text regions, estimates angles, and reads individual lines. On first use it downloads model files and a WebAssembly runtime. The scanner never uploads the photo or extracted text to these hosts. Turn the option off for offline use. The **Deep scan** button requests the second reader explicitly.

The basic scanner works offline in the standalone download. The second reader needs a connection to load any uncached dependencies. It uses [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) under Apache-2.0, [pinned English ONNX weights](https://github.com/Kazuhito00/PaddleOCRv3-ONNX-Sample/tree/05666adf8a3274017552cb3cac552cb1e134fb66/ppocr_onnx/model) from GitHub and [ONNX Runtime Web 1.20.1](https://github.com/microsoft/onnxruntime/tree/v1.20.1) under MIT from jsDelivr.

## Verification

Run `node scanner.test.mjs` for date parsing and reconciliation. For browser tests run `npm ci`, `npx playwright install chromium` and `node scanner-browser.test.mjs`. Set `CHROME` to an installed Chromium executable when needed. The workflow also checks public package examples when available. The 13 image variations come from one controlled milk label. The cheddar layout is a simulated fixture. These are regression checks, not an accuracy estimate across different products. `node product-catalog.test.mjs` checks simulated catalog responses. `node catalog-browser.test.mjs` decodes a generated barcode image and calls the live public catalog, then simulates a network failure. See `SCANNER-VALIDATION.md` for results and limitations.

## Repeating a scan

The Local label VLM can reuse a previous verified suggestion for an unchanged selection in the current scanner session. It reports when this happens. The scanner keeps up to eight successful results in memory for the current source image. It keeps name and date results separate. Changing the selection, rotating or uploading a photo again requires a new reading. A missing result can be retried.

If you lose connectivity after the model has loaded, keep the tab open. An already loaded model can still process photos. A page refresh, closing the tab or the browser reclaiming memory may require another download. Signing in, cloud sync and notification delivery have separate connectivity requirements.
