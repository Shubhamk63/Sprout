import {interpretVision} from "./vision.js";
import assert from "node:assert/strict";
for(const name of ["Unknown","not visible","MFG 22 DEC 26","MRP 30","Milk\nNAME: Cheese","Illegible"])assert.equal(interpretVision("NAME: "+name).product.name,"");
for(const stamp of ["MFG 22 DEC 26","PKD 20/12/26","EXP 31 APR 26","EXP DEC 2026","LOT 221226",""])assert.equal(interpretVision("STAMP: "+stamp).options.length,0);
const r=interpretVision("NAME: Sharp Cheddar Cheese\nSTAMP: MFG 22 NOV 2026\nSTAMP: EXP 22 DEC 2026");
assert.equal(r.product.name,"Sharp Cheddar Cheese");
assert.equal(r.choice,null);
assert.deepEqual(r.options.map(x=>x.exp),["2026-12-22"]);
assert.equal(interpretVision("STAMP: EXP 08/07/26").options.length,2);
console.log("16 model-output checks passed");
import {hasContrast} from "./vision.js";
assert.equal(hasContrast(new Uint8Array(256).fill(255)),false);
assert.equal(hasContrast([20,20,20,255,26,26,26,255]),true);
for(const v of ["The 2021-2029.","20136283716"])assert.equal(interpretVision("NAME: "+v).product.name,"");
console.log("4 blank and numeric checks passed");
import {verifiedDates} from "./vision.js";
for(const raw of ["STAMP: 221226","STAMP: EXP\nSTAMP: 221226","NAME: Milk\nNAME: Cheese\nSTAMP: EXP 22 DEC 26"])
  assert.equal(interpretVision(raw).options.length,0);
for(const raw of ["NAME: CONTAINS MILK","NAME: INGREDIENTS MILK"])
  assert.equal(interpretVision(raw).product.name,"");
for(const raw of ["NONE","STAMP: EXP 23 DEC 26","STAMP: BEST BEFORE 22 DEC 26"])
  assert.equal(verifiedDates(r,interpretVision(raw)).options.length,0);
assert.equal(verifiedDates(r,interpretVision("STAMP: EXP 22 DEC 26")).options.length,1);
console.log("9 label isolation and agreement checks passed");
for(const stamp of ["EXP 25/1,2029","EXP 25/1'2029","EXP 2 / 2029","543123","Mfg: 22 NOV 2026","08/07/2016"])
  assert.equal(interpretVision("STAMP: "+stamp).options.length,0,stamp);
console.log("6 cropped model output regressions passed");
import {interpretCrop} from "./vision.js";
const crop=interpretCrop("2026.05.12");
assert.equal(crop.choice,null);
assert.equal(crop.options[0].type,"Unknown");
assert.equal(verifiedDates(crop,interpretCrop("2026-05-12")).options.length,1);
for(const s of ["EXP 2026.05.12","2026.05.13","2026.05.12\n2026.04.12","MFG 2026.05.12","LOT 20260512","2026.02.29","12/05/26","2026.05/12","2026.5.12","2026.05.12 16:01"])
  assert.equal(verifiedDates(crop,interpretCrop(s)).options.length,0,s);
assert.equal(interpretCrop("EXP 25/10/2029").options[0].type,"Use-by");
assert.equal(interpretVision("STAMP: 2026.05.12").options.length,0);
console.log("15 crop verification checks passed");
