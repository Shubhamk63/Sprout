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

## Stamp crop follow-up, 21 December 2026

Two real local SmolVLM runs on each of 14 manually selected stamp crops plus a blank control. Same hardware, weights and runtime as above. These crops represent user assistance. The rotated fixture was corrected before inference. No new held-out packages or physical phones were tested. Product names were excluded from this date-only experiment.

Run vision-crops.py with Pillow and DejaVu Sans from an isolated fixture folder containing the two downloaded JPGs mentioned above. Run the benchmark twice on crop-*.png and blank.png. The two PROMPT values are given below with raw output and milliseconds, excluding startup. Some runs overlapped on CPU.

We replayed the model output as STAMP lines through interpretVision and verifiedDates. This measures the filter on local model output. Chrome's built-in model remains unavailable, so its actual session handling was tested with simulated responses only. On 12 expiry examples including obscured cases, three were correct, zero incorrect suggestions passed and nine were withheld. All three successes were the same milk label (original, dim, rotation corrected). On three controls (manufacture, foreign-language stamp without recognized label and blank), no expiry was suggested. The second prompt recovered additional digits on blurred and compressed milk labels but the first did not corroborate them. Both prompts omitted the expiry label on the ambiguous 08/07/2016 photo. Neither correctly transcribed the cheese stamp. Agreement does not guarantee accuracy. Do not enable SmolVLM by default.

### Transcribe the visible text exactly. Do not add anything.

~~~
crop-blur.png 3754 [ ' The text is in the middle of the page.' ]
crop-box.png 2936 [ ' 543123' ]
crop-cheese.png 2854 [ ' The text is in the text box.' ]
crop-compress.png 3433 [ ' The text is written in English.' ]
crop-dim.png 3468 [ ' EXP 25/10/2029' ]
crop-glare.png 3230 [ ' EXP 25/1,2029' ]
crop-mfg.png 3518 [ ' Mfg: 22 NOV 2026' ]
crop-milk.png 2885 [ ' EXP 25/10/2029' ]
crop-occlusion.png 2796 [ ' EXP 2 / 2029' ]
crop-pack.png 3515 [ ' 08/07/2016' ]
crop-rotate.png 2998 [ ' EXP 25/10/2029' ]
crop-shadow.png 5401 [ ' 2029' ]
crop-skew.png 6844 [ ' The date is 25/10/2029.' ]
crop-tiny.png 10207 [
  ' The text is as follows:\n' +
    '\n' +
    '"The text is as follows:\n' +
    '\n' +
    '"The text is as follows:\n' +
    '\n' +
    '"The text is as follows:\n' +
    '\n' +
    '"The text is as'
]
blank.png 6784 [ ' The text is written in English.' ]

~~~

### Read this printed stamp. Copy the label and all digits exactly, or reply NONE.

~~~
crop-blur.png 10082 [ ' EXP 25/10/2029' ]
crop-box.png 7402 [ ' 543123' ]
crop-cheese.png 6482 [ ' 22.' ]
crop-compress.png 3889 [ ' EXP 25/10/2029' ]
crop-dim.png 3590 [ ' EXP 25/10/2029' ]
crop-glare.png 3504 [ " EXP 25/1'2029" ]
crop-mfg.png 3516 [ ' MFG: 22 NOV 2026' ]
crop-milk.png 3996 [ ' EXP 25/10/2029' ]
crop-occlusion.png 3083 [ ' EXP 2 / 2029' ]
crop-pack.png 2914 [ ' 08/07/2016' ]
crop-rotate.png 3627 [ ' EXP 25/10/2029' ]
crop-shadow.png 3268 [ ' EXP 25/1029' ]
crop-skew.png 3598 [ ' EXP 25/10/2029' ]
crop-tiny.png 3030 [ ' 121029' ]
blank.png 3018 [ ' 12345' ]
~~~

## Four new photographs, 21 December 2026

Test set from [khaejun/expiry-date-ocr](https://github.com/khaejun/expiry-date-ocr/tree/4bbea9d95d0b1bed0e7a2e952afab8342f6a38fa/data/sample_test), files 000002.jpg through 000005.jpg, downloaded as hold2.jpg through hold5.jpg. They were unseen by the earlier benchmark. Whole photos include Korean and English text, curved containers and dot-matrix printing. No photo was sent to a model service. We cannot establish the exact expiry meaning from the isolated stamps alone.

SmolVLM-256M-Instruct q4 ran locally using the same node configuration as above. The full-frame prompt was “Copy the product name and expiry date. Use NAME: and STAMP: lines. Omit unknown fields.” All four outputs failed the requested format. The adapter returned no names and no dates. The first output had the right digits with commas, the second an incorrect name. The remaining two had unrelated or garbled digits. Product titles are partly obscured or absent, so these are field abstentions, not an exact-name accuracy estimate.

The stamp experiment used manually selected boxes, resized, converted to grayscale and padded with vision-heldout.py. Each region received both prompts from the previous experiment. These are assisted transcriptions. They do not demonstrate automatic date location. The two prompts agreed on the digits for examples 2, 3 and 5. Example 4 included a time and produced no usable date. For selected stamps only, matching standalone YYYY.MM.DD strings can now be shown with type Unknown and no preselection. A date without a caption never becomes an automatic expiry. Names were not evaluated on the crops.

### Local Node inference in milliseconds

~~~
hold2.jpg 3444 [ ' 2025,12,11' ]
hold3.jpg 3134 [ ' Caramel PolChex.' ]
hold4.jpg 3925 [ ' 20240648-38' ]
hold5.jpg 4349 [ ' 2026.07"2022.6" is the 2026.07" mark.' ]
stamp2.png 3931 [ ' 2025.12.11' ]
stamp3.png 3518 [ ' 2026.05.12' ]
stamp4.png 3633 [ ' 2022021416\nThe number is printed in the upper right corner.' ]
stamp5.png 3500 [ ' 2026.07.02' ]
stamp2.png 3698 [ ' 2025.12.11' ]
stamp3.png 3368 [ ' 2026.05.12' ]
stamp4.png 3589 [ ' 2022021416' ]
stamp5.png 4590 [ ' 2026.07.02' ]
~~~

### Chromium WebAssembly inference

Chromium 156 on the same Linux host at 390 × 844. Real single-threaded Transformers.js 3.8.1 WebAssembly inference using model assets served over loopback, without remote downloads. The test harness redirects library and model origins only. Run compact-browser.mjs with stamp2.png through stamp5.png and blank.png in MODEL_DIR, alongside the weights and installed Transformers.js. The library and pinned model configuration URLs separately returned HTTP 200. End-to-end downloads of all pinned weights in a phone browser remain unverified.

Assisted date transcription yielded three correct digit strings, zero incorrect and one withheld. No date types were inferred and no reminder dates were preselected. The blank control exited before inference. Physical phone memory and latency remain unknown. The compact reader requires an explicit selection before its approximately 290 MB first use. vision-offline.test.mjs confirmed a blocked library download preserved a manual date and unlocked review after building. Treat the reader as experimental. Build from source to try this revision. The prebuilt download and public site have not been replaced.

~~~
stamp2.png [
  41742,
  [
    {
      exp: '2025-12-11',
      type: 'Unknown',
      evidence: '2025.12.11',
      ambiguous: false
    }
  ],
  null
]
stamp3.png [
  33440,
  [
    {
      exp: '2026-05-12',
      type: 'Unknown',
      evidence: '2026.05.12',
      ambiguous: false
    }
  ],
  null
]
stamp4.png [ 22449, [], null ]
stamp5.png [
  32035,
  [
    {
      exp: '2026-07-02',
      type: 'Unknown',
      evidence: '2026.07.02',
      ambiguous: false
    }
  ],
  null
]
blank.png [ 4, [], null ]
~~~

## Cold download and mobile layout, 21 December 2026

A clean Chromium 156 Linux session, viewport 390 × 844, loaded the actual pinned Transformers.js 3.8.1 library, tokenizer, SmolVLM-256M-Instruct q4 weights and WASM from jsDelivr and Hugging Face. Run ONLINE=1 node compact-browser.mjs stamp3.png to repeat on the prepared caramel popcorn crop. One sample took 171,021 ms including download and both readings. It returned 2026-05-12 with type Unknown and no selected date. This repeats a prior fixture, so it adds no new accuracy evidence. A real phone, other network conditions and the hosted signed-in flow were not measured.

The scanner now defaults to the local stamp reader if the browser model is unavailable. It waits for explicit selection before downloading. The local reader timeout increased to five minutes. Run npm run build and then node vision-offline.test.mjs and SLOW=1 node vision-offline.test.mjs. Both passed. A blocked model download and a simulated delayed download with manual bypass preserved a typed date and left review available. The bypass stops waiting for the result. The browser can continue downloading. The three GS1 date formats passed again and a conflicting OCR stamp required review.

## Negative controls and mixed packages, 21 December 2026

Eight synthetic controls from vision-negatives.py were passed through the two crop prompts above using the same local Node SmolVLM q4 benchmark. Each prompt saw every control, with no extra examples. The paired results were replayed through interpretCrop and verifiedDates. No expiry was selected. Seven controls yielded no suggestions. A calendar date was correctly transcribed without its context and shown as Unknown. This is an unwanted suggestion on a nonfood image. The UI now requires an explicit type or clearing the date when a user selects an unclassified suggestion. The stamp reader does not propose product names. No name accuracy claim follows from this test.

In Chromium 156 at 390 × 844, vision-safety.test.mjs exercised a generated image containing two real GS1 DataMatrix symbols encoding different GTINs, only one with an expiry. Both barcode-only and photo paths withheld the date. The same test simulated the calendar response using a browser API stub to verify the type prompt and successful manual confirmation. It does not prove detection of multiple products when a code is missing, unreadable or shared across two packages. The existing single-product, OCR conflict, offline and manual correction tests passed. No physical phone was tested.

Raw local inference output, milliseconds per prompt excluding startup

~~~
negative-allergen.png 3594 [ ' The text is written in a clean, black font.' ]
negative-batch.png 3483 [ ' LOT 20270705' ]
negative-calendar.png 3695 [ ' 2028.01.22' ]
negative-multiple.png 4683 [ ' MILK EXP 20 NOV 2028 BREAD EXP 30 NOV 2028' ]
negative-packed.png 4020 [ ' MFG: 2027.08.15' ]
negative-partial.png 4206 [ ' Best before 05/2027' ]
negative-receipt.png 3886 [ ' PURCHASE Date 2026.11.22' ]
negative-relative.png 3988 [ ' Use the text as follows:\n"Use within 7 days after opening"' ]
negative-allergen.png 3793 [ ' The text is written in black ink on white paper.' ]
negative-batch.png 3590 [ ' LOT 20270705' ]
negative-calendar.png 3769 [ ' 2028.01.22' ]
negative-multiple.png 7048 [ ' MILK EXP 20 NOV 2028 BREAD EXP 30 NOV 2028' ]
negative-packed.png 4181 [ ' MFG: 2027.08.15' ]
negative-partial.png 4249 [ ' BEST BEFORE 05/2027' ]
negative-receipt.png 4107 [ ' PURCHASE Date 2026.11.22' ]
negative-relative.png 4675 [ ' The text is in black.' ]
~~~

## Local title reading, 21 December 2026

Run vision-names.py with Pillow and DejaVu Sans Bold for 13 synthetic English title crops. The earlier local SmolVLM q4 Node setup ran both prompts on each image. First prompt “Transcribe the visible text exactly. Do not add anything.” Second prompt “Copy only the food name printed in the picture. If no name is visible answer NONE.” The deployed implementation skips the second pass if the first candidate fails validation. Replay of paired outputs through confirmedTitle yielded six correct suggestions, zero wrong and three abstentions among nine food names. No suggestions passed for the four controls (price, storage instruction, ingredients, allergen). Cheddar lost its variety on the second pass. Paneer and fresh milk received descriptions of the print on the first pass. No manual corrections were counted as successes.

Real Chromium 156 WebAssembly inference at 390 × 844 used loopback assets with compact-browser.mjs name-bread.png name-allergy.png. Brown Bread passed (118430 ms including startup while sharing CPU with Node inference). CONTAINS MILK was rejected (18542 ms). Neither produced date candidates. These are repeated synthetic fixtures, not physical phone or held-out commercial packaging results. Matching readings can still be wrong. The user must select the suggestion to change the name. A separate simulated Transformers.js UI test confirmed the original typed value is kept until acceptance, and both an existing date and accepted title survive a rejected scan. The offline, two-code, simulated unclassified date, parser and title checks passed.

Raw Node results, milliseconds excluding startup

~~~
name-allergy.png 3899 [ ' CONTAINS MILK.' ]
name-blur.png 3121 [ ' Greek Yogurt' ]
name-bread.png 3088 [ ' Brown Bread' ]
name-cheddar.png 3393 [ ' Sharp Cheddar Cheese.' ]
name-curd.png 3155 [ ' Probiotic Curd' ]
name-milk.png 3597 [ ' The text is written in black font.' ]
name-nothing.png 3290 [ ' Keep Refrigerated' ]
name-oat.png 3211 [ ' Oat Milk' ]
name-paneer.png 3592 [ ' The text is written in black.' ]
name-powder.png 3775 [ ' Milk Powder' ]
name-price.png 8384 [ ' MRP 30.00' ]
name-salty.png 6894 [ ' Ingredients: Salt.' ]
name-sweet.png 8898 [ ' Milk Chocolate.' ]
name-allergy.png 6576 [ ' Contains Milk' ]
name-blur.png 6653 [ ' Greek Yogurt' ]
name-bread.png 5303 [ ' Brown Bread' ]
name-cheddar.png 5097 [ ' SHARP CHEESE' ]
name-curd.png 7145 [ ' Probiotic Curd' ]
name-milk.png 7051 [ ' Fresh Milk' ]
name-nothing.png 6486 [ ' Keep Refrigerated' ]
name-oat.png 7434 [ ' Oat Milk' ]
name-paneer.png 6320 [ ' Fresh Paneer' ]
name-powder.png 7152 [ ' Milk Powder' ]
name-price.png 8860 [ ' MRP 30.00' ]
name-salty.png 6871 [ ' The ingredients are salt.' ]
name-sweet.png 6048 [ ' Milk Chocolate' ]
~~~

## Model reuse in an open tab, 22 December 2026

REUSE=1 node compact-browser.mjs ran real SmolVLM-256M-Instruct q4 with single-threaded Transformers.js 3.8.1 WASM on Linux Chromium 156 at a 390 × 844 viewport. Model files and two previously tested stamp images were supplied over loopback. The second image was decoded before the connection was disabled but had not been processed by the model in this session.

| Test | Milliseconds | Digits returned | Inference |
| --- | ---: | --- | --- |
| First reading, stamp3 | 53243 | 2026-05-12 | New |
| Same selection after switching offline | 0 rounded | 2026-05-12 | Reused |
| Different image while offline, stamp5 | 36035 | 2026-07-02 | New |

The two new transcriptions matched the visible digits, with zero incorrect or missing transcriptions. Neither established an expiry type or selected a date. The repeated output is not independent evidence. No names were tested with the real model in this run. The simulated title UI test exercised mode separation, a changed crop, new upload, manual date retention and repeat-result notices. Offline startup failure and mixed-product browser regressions passed. This does not cover a browser restart, a real phone or a fresh upload from the phone camera. A new inference still takes significant time.

## Sharing image features between prompts, 22 December 2026

The compact reader now runs SmolVLM's vision encoder once for a given crop within a scan. It still runs both text prompts separately for eligible results. This is distinct from repeating a previous selection. Each scan gets a separate object and no image features are stored on the global model. A simulated concurrent test in vision-encoder.test.mjs checks isolation.

On Linux Chromium 156 with a 390 × 844 viewport and model weights served on loopback, REUSE=1 node compact-browser.mjs returned 2026-05-12 in 35,260 ms and 2026-07-02 in 28,710 ms for the other image offline. Both transcriptions were correct with type Unknown, no date selected. The identical crop repeat reused its result immediately. Previous runs took 53,243 and 36,035 ms. These single-run measurements include varying system load and exclude downloading assets from public hosts. No physical phone was measured.

For a paired comparison, run vision-speed.mjs with stamp3.png name-bread.png name-allergy.png crop-glare.png in that order, using the same local Node SmolVLM q4 setup and alternating which implementation runs first. Both prompts ran even on negatives for comparison. All eight decoded answers were unchanged and the observed count of encoder executions fell from two to one per pair. Brown Bread and the first date were read correctly, the allergy control was rejected as a name and glare still obscured the expiry. These are previously seen examples. The first original trial overlapped a build. This is a performance experiment, not additional evidence of general accuracy.

Raw paired inference timings in milliseconds

~~~
{"path":"stamp3.png","original":{"ms":11387,"calls":2,"answers":[" 2026.05.12"," 2026.05.12"]},"shared":{"ms":5421,"calls":1,"answers":[" 2026.05.12"," 2026.05.12"]}}
{"path":"name-bread.png","shared":{"ms":4274,"calls":1,"answers":[" Brown Bread"," Brown Bread"]},"original":{"ms":6831,"calls":2,"answers":[" Brown Bread"," Brown Bread"]}}
{"path":"name-allergy.png","original":{"ms":6800,"calls":2,"answers":[" CONTAINS MILK."," Contains Milk"]},"shared":{"ms":3733,"calls":1,"answers":[" CONTAINS MILK."," Contains Milk"]}}
{"path":"crop-glare.png","shared":{"ms":4538,"calls":1,"answers":[" EXP 25/1,2029"," EXP 25/1'2029"]},"original":{"ms":8158,"calls":2,"answers":[" EXP 25/1,2029"," EXP 25/1'2029"]}}
~~~
