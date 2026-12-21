# Sprout vision benchmark, 21 December 2026

The browser exposed LanguageModel but reported no available image model in Chromium 156 on Linux. The separate inference experiment used local HuggingFaceTB/SmolVLM-256M-Instruct ONNX q4 weights, Transformers.js 3.8.1, Node 24.22.3, AMD EPYC 7763 with a two-core quota, 8 GiB memory limit. No images left the test machine. Run vision-benchmark.mjs from an isolated directory containing the model configuration, tokenizer and onnx folder with @huggingface/transformers installed. Supply images as arguments. For the second pass set PROMPT to “Read the date beside EXP or USE BY. Answer with only the exact visible date, or UNKNOWN.”

## Real model results

Six variations of the same Fresh Milk package with EXP 25/10/2029 (original, JPEG quality 6, Gaussian radius 3, 15% brightness, 140 × 46, rotated 90 degrees), one simulated cheddar package with milk allergen and manufacture date, one blank frame, and the two public images in scanner-browser.test.mjs. These are development fixtures. The public photos were previously seen in OCR testing.

- Combined question on the seven known names yielded six recognizable names, one incorrect and zero abstentions. All six successes were the same product. The output “Sharp Cedar Cheese” also included the manufacturing stamp.
- On eight expiry labels (six milk, cheddar and 08/07/2016), the combined question returned one exact printed date, zero wrong complete dates and seven missing dates. Day/month order remained ambiguous. The separate date question returned one correct complete date (cheddar), one wrong complete date (rotated milk) and six missing or incomplete dates. These categories score raw full date strings only. Non-date answers include unrelated codes.
- Negative controls were unsafe. The blank frame yielded invented years. The package with an unclassified 2027.06.26 stamp yielded unrelated digits. Neither was counted as a known expiry.
- Logs below give milliseconds per inference excluding model startup. Some CPU runs overlapped. No physical phone test or browser VLM inference yet.

Do not release this checkpoint as a date reader. The browser adapter rejects low-contrast blank frames before prompting and rejects numeric names. Generated dates require confirmation. The following logs are from the independent local model before these guards. The rebuilt mobile-width Chromium UI passed GS1 DataMatrix, GS1-128, Digital Link, EAN without expiry, conflicting dates, manual date retention and missing-model tests. OCR was explicitly selected for the conflicting printed date. Glare, occlusion, multiple packages, multilingual stamps and truly held-out images still require testing.

## Combined prompt

~~~
milk.png 2860 [ ' Fresh Milk' ]
cheese.png 4087 [ ' SHARP CEDAR CHEESE MFG: 22 NOV 2026' ]
blank.png 4179 [ ' The 2021-2029.' ]
000001.jpg 7421 [ ' 20136283716' ]
compress.jpg 6794 [ ' Fresh Milk' ]
upload_20250316_0521_Screenshot_2025-03-16_052130.jpg 12213 [
  ' 307002\n' +
    '\n' +
    'The label is a "Store below 30" and the expiration date is 08/07/2016.'
]
blur.png 7061 [ ' Fresh Milk.' ]
dim.png 6517 [ ' Fresh Milk.' ]
tiny.png 6903 [ ' Fresh Milk\n\nThe product is a fresh milk product.' ]
rotate.png 9234 [ ' Fresh Milk' ]

~~~

## Date prompt

~~~
milk.png 6538 [ ' Fresh Milk' ]
cheese.png 8246 [ ' The date is 22 DEC 2026.' ]
blank.png 7806 [ ' 2023' ]
000001.jpg 8189 [ ' 2013628317' ]
compress.jpg 6685 [ ' 2029' ]
upload_20250316_0521_Screenshot_2025-03-16_052130.jpg 7922 [ ' 307002\n\nThe "Store below 30" is highlighted in red.' ]
blur.png 10473 [ ' 2029' ]
dim.png 5863 [ ' 2029' ]
tiny.png 5540 [ ' 2029' ]
rotate.png 4338 [ ' 2/10/2020' ]
~~~
