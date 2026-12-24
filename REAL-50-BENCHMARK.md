# 50 real expiry-image benchmark

Run date: 2026-12-24. The browser test ran on Linux Chromium 156 at a 390 × 844 viewport. Images were processed locally by Sprout’s bundled Tesseract path and, because the “Double-check difficult labels” setting was left on, the local PP-OCRv3 secondary reader. No photo was uploaded to a model or catalog service.

## Dataset provenance

The 50 files were downloaded unchanged from the public [Korean Product Expiration Date Detection Dataset](https://www.kaggle.com/datasets/kimhyeongminkhu/korean-expiry-date-ocr), file paths `expiry_date_detection_dataset/.../images/train/000001` through `000050`. The dataset is listed under **CC BY-NC-SA 4.0**. The dataset description says it contains real Korean convenience-store expiry images and also says the wider dataset is supplemented with AI-generated images. The files do not carry a per-image real/synthetic flag, so this report does **not** claim every individual file is camera-captured. The images are expiry-region crops, not full product-package photos; they cannot measure product-name recognition.

Raw files and the download manifest are kept outside the public app at `/workspace/scratch/sprout-real-expiry-50`. They are not copied into the hosted site or GitHub repository. The repository stores only benchmark results and scripts, with attribution.

## Baseline result on all 50

The full run is saved in [`validation/real-50-results.json`](validation/real-50-results.json).

| Measure | Result |
| --- | ---: |
| Images tested | 50 |
| Images with a date string in OCR text | 27 / 50 |
| Images with at least one date suggestion | 27 / 50 |
| Product names recovered | 0 / 50 |
| Dates auto-filled into the field (before follow-up UI fix) | 0 / 50 |
| Mean elapsed time | 7.2 seconds |

The zero name score is expected for this dataset: the files are narrow date crops, and most contain no product name. It is not evidence that Sprout’s name reader has 0% accuracy on package-front photos.

The date field remained empty because these images do not provide a reliably translated expiry label. Sprout showed date candidates such as “26 Jun 2027 · Check type” and required the person to confirm the meaning before saving. This avoids treating an unlabeled manufacturing or production stamp as an expiry date.

After the follow-up UI fix, one unambiguous unknown date is displayed in the date field while its type remains `Unknown`; saving is still blocked until the person selects a meaning. Ambiguous dates remain blank until the person selects a candidate. For example, image 03 displays `2026-05-12` with `Unknown`, while image 04 offers 2022, 2027 and 2016 candidates for review.

## Fixes driven by the run

- Added a black-and-white Otsu threshold pass for dot-matrix and reflective stamps. In the 2022.02.14 case, the second reader surfaced the correct 2022 candidate alongside incorrect 2027 and 2016 readings; Sprout keeps all candidates for review.
- Added Korean-style `YY.MM.DD` alternatives. Targeted reruns changed strings such as `25.10.10A1F2`, `25.10.14.A1.F2`, and `26.02.10 A1` into candidates `2025-10-10`, `2025-10-14`, and `2026-02-10`, while retaining the day-first alternatives. This is a candidate-generation improvement, not a silent date decision.
- Added separation between a date and an adjacent batch suffix, so `25.10.10A1F2` is no longer discarded as one alphanumeric token.
- Dates with a batch suffix such as `2026.08.02H1` now parse as `2026-08-02` when the date is unambiguous. The UI may show an unclassified date for confirmation but blocks saving until a date type is chosen.
- Restored the standalone English worker’s known-good loader after testing showed the experimental combined `eng+kor` worker could fail before OCR. Korean trained data is present for future opt-in work; it is not allowed to disable the reliable base scanner.

## What still fails

The hardest images have low-contrast dot-matrix print, reflections, occlusion, or severe blur. Some return no candidate; others return multiple plausible years. Korean expiry words were not consistently transcribed by the English UI path, so the system cannot safely classify those dates as use-by. Product names require a separate full-package image or the optional barcode catalog lookup.

This is a diagnostic benchmark, not a trained model or a calibrated accuracy claim. The current app uses pretrained local readers. A genuine model fine-tune would require a larger licensed dataset with verified name/date labels and a training pipeline; these 50 crops are suitable for evaluation and regression tracking, not for claiming a trained VLM.
