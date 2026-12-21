import { dateFromLabel, analyseReads } from "./scanner.js";

const cases = [
  ["USE BY: 2026 DEC 22","2026-12-22"],
  ["BEST BEFORE 2027-September-03","2027-09-03","Best-before"],
  ["EXP 2028FEB29","2028-02-29"],
  ["EXP 2027 FEB 29",""],
  ["EXP 2027 FEB",""],
  ["EXP 2027FEB",""],
  ["EXP 2027-11",""],
  ["EXP DATE (DD/MM/YYYY): 08/07/2016","2016-07-08"],
  ["EXP: 08/07/2016 (MM/DD/YYYY)","2016-08-07"],
  ["EXP DD-MM-YY 05-07-26","2026-07-05"],
  ["EXP DD/MM/YY 12/23/26",""],
  ["EXP MM/DD/YY 23/12/26",""],
  ["EXP DD/MM/YY or MM/DD/YY 08/07/26",""],
  ["EXP.Date: 25/10/2029","2029-10-25"],
  ["MFGDT 23 DEC 26 EXPDT 30 DEC 26","2026-12-30"],
  ["Exp.Dec 22, 2026","2026-12-22"],
  ["BESTBEFOREAPR 19, 2028","2028-04-19","Best-before"],
  ["EXPIRYDATE 22 DEC 2026","2026-12-22"],
  ["Sharp cheddar cheese\nMANUFACTURING DATE (MFG): NOV 22, 2026\nEXPIRY DATE (USE BY): DEC 22, 2026","2026-12-22"],
  ["EXP: 22 DEC 2026","2026-12-22"],
  ["EXP 22DEC26","2026-12-22"],
  ["EXP22/12/26","2026-12-22"],
  ["BB: 31st JAN 2028","2028-01-31","Best-before"],
  ["BBE 31.12.2029","2029-12-31","Best-before"],
  ["Use by 2026-11-21","2026-11-21"],
  ["EXP 22122026","2026-12-22"],
  ["EXP 20261222","2026-12-22"],
  ["EXP 12/23/26","2026-12-23"],
  ["EXP 25/10/2029","2029-10-25"],
  ["EXP 2028.02.29","2028-02-29"],
  ["EXPIRY DATE\n22-12-2026","2026-12-22"],
  ["Best before\n25 DEC 27","2027-12-25","Best-before"],
  ["EXP 22 DEC 2O26","2026-12-22"],
  ["MFG 01/03/26  EXP 30/03/26","2026-03-30"],
  ["PACKED ON: 24 DEC 2026\nBEST BEFORE: 27 DEC 2026","2026-12-27","Best-before"],
  ["EXP 22 12 26","2026-12-22"],
  ["EXP 31OCT2028","2028-10-31"],
  ["EXP 22/NOV/27","2027-11-22"],
  ["MFG: 22 DEC 2026",""],
  ["EXP DEC2026",""],
  ["BB: DEC 2026",""],
  ["EXP 05/2027",""],
  ["E 05 2025",""],
  ["LOT 22122026",""],
  ["EXP 29/02/2027",""],
  ["EXP 31/04/26",""],
  ["EXP 30/13/26",""],
  ["EXP 05/07/26",""],
  ["EXP 25/12/26 EXP 26/12/26",""],
  ["22 DEC 2026",""],
  ["EXP\nPKD 12/12/26",""],
  ["BEST BEFORE 6 MONTHS FROM MFG 22 DEC 26",""],
  ["PKD 18 DEC 2026 04:30",""],
  ["MRP 30.00",""],
  ["",""],
  ["EXP 18 APR 2027\nLOT 29082026","2027-04-18"],
  ["USE-BY 1 APRIL 2029","2029-04-01"],
  ["BEST IF USED BY FEB 28, 2028","2028-02-28","Best-before"],
  ["EXP 22DEC2026 14:45","2026-12-22"],
  ["PKD 25 DEC 2026\nUSE BY 2 DAYS AFTER OPENING",""],
  ["Best before 12 months from packing date\nMFG 20/10/2026",""],
  ["EXP: 11/11/2027","2027-11-11"],
  ["EXP 31 DEС 2027",""],
  ["EXP: 29-02-24","2024-02-29"]
];

function check(ok, message) {
  if(!ok)throw new Error(message);
}
for(const [raw,expected,kind] of cases) {
  const got=dateFromLabel(raw.split("\n"));
  check(got.exp===expected && got.type===(kind || (expected?"Use-by":"Unknown")),JSON.stringify({raw,expected,got}));
}
const scan=(...texts)=>analyseReads(texts.map(text=>({text,confidence:88})));
const cheese=scan("INGREDIENTS: milk\nPKD: 22/11/2026", "Sharp cheddar cheese\nEXPIRY DATE (USE BY)\nDEC 22, 2026");
check(cheese.product.name==="Sharp cheddar cheese" && cheese.choice?.exp==="2026-12-22","Keep the second pass");
const mixed=scan("FRESH MILK\nMFG 17 DEC 26", "BEST BEFORE\n25 DEC 2026");
check(mixed.product.name==="Fresh milk" && mixed.choice?.type==="Best-before" && mixed.choice.exp==="2026-12-25","Combine name and date from separate passes");
const ambiguous=scan("Mfg.Date 09/07/2013\nExp.Date 08/07/2016");
check(!ambiguous.choice && ambiguous.options.length===2 && ambiguous.options.every(h=>h.exp.startsWith("2016-") && h.type==="Use-by"),"Exclude manufacturing and offer both date orders");
const conflict=scan("EXP 22 DEC 26","EXP 23 DEC 26");
check(!conflict.choice && conflict.options.length===2,"Conflicting OCR results need review");
const single=scan("2027.06.26\nLOT NO 543123");
check(!single.choice && single.options.length===1 && single.options[0].exp==="2027-06-26","Unlabelled date requires review");
check(scan("M 12 2023\nE 05 2025").partial[0]==="EXP 05 2025","No invented day for partial dates");
check(!scan("MFG 12/10/26","Ingredients: milk").product.name,"Ignore ingredients");
check(scan("EXP 25/12/26","Use by 25 Dec 2026").options.length===1,"Deduplicate passes");
const fullLabel = [
  "CATEGORY: DAIRY", "MANUFACTURING DATE (MFG): NOV 22, 2026",
  "EXPIRY DATE (USE BY): DEC 22, 2026", "LOT NO: VD-4412A",
  "VALLEY DAIRY CO.", "ORGANIC", "SHARP CHEDDAR CHEESE",
  "SLICED • NATURAL AGED CHEDDAR", "NET WT. 8 OZ (226g)",
  "KEEP REFRIGERATED • RESEALABLE PACK", "NUTRITION FACTS: Serving size 1 slice",
  "INGREDIENTS: Organic Cultured", "Pasteurized Milk, Salt, Enzymes.", "CONTAINS: MILK."
].join("\n");
const labelRead=scan(fullLabel);
check(labelRead.product.name==="Sharp cheddar cheese" && labelRead.product.kind==="Dairy" &&
  labelRead.choice?.exp==="2026-12-22", "Full label includes repeated cheddar and separate milk allergy warning");
check(analyseReads([{text:fullLabel,confidence:92,titles:["SLICED NATURAL AGED CHEDDAR","ORGANIC"]}]).product.name==="Sharp cheddar cheese","Keep main heading when an OCR region only includes the subtitle");
check(scan("Amul Butter\nIngredients: cream from milk, Salt").product.name==="Amul butter","Butter is the product, milk is an ingredient");
check(scan("Greek Yogurt\nINGREDIENTS: Milk").product.name==="Greek yogurt","Yogurt is the product");
check(scan("Paneer\nMADE FROM MILK").product.name==="Paneer","Paneer is the product");
check(!scan("CATEGORY: DAIRY\nCONTAINS: MILK.").product.name,"Do not guess milk from a dairy label");
console.log(cases.length+" stamp tests and 14 combined-read checks passed.");
