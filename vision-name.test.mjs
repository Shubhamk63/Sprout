import assert from "node:assert/strict";
import {confirmedTitle} from "./compact-vision.js";
for(const bad of ["CONTAINS MILK","MRP 30.00","INGREDIENTS: SALT","KEEP REFRIGERATED","EXP 22 JAN 26","NONE","Text is black","MFG","SATURDAY 23","Bread\nMilk","Use by March","Allergens: almonds","Best Before","Milk 2027","milk powder\nEXP 2 NOV 26"])
  assert.equal(confirmedTitle(bad,bad),"",bad);
assert.equal(confirmedTitle("Paneer","Milk"),"");
assert.equal(confirmedTitle("Oat Milk","OAT MILK."),"Oat Milk");
assert.equal(confirmedTitle("Greek Yogurt.","Greek Yogurt"),"Greek Yogurt");
console.log("18 title checks passed");
