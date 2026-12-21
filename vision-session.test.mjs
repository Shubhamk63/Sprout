// Simulated browser API responses test session isolation and failures, not model accuracy.
import assert from 'node:assert/strict';
import {visionRead} from './vision.js';
let created=0,destroyed=0,closed=0,answers=[];
globalThis.createImageBitmap=async()=>({close(){closed++}});
let data=[0,0,0,255,255,255,255,255];
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data})})})};
globalThis.LanguageModel={availability:async()=>"available",async create({signal}){
  assert.ok(signal);created++;
  return {destroy(){destroyed++},async prompt(){
    const a=answers.shift();if(a instanceof Error)throw a;return a;
  }};
}};
const run=()=>visionRead({width:400,height:300},null,()=>{});
const first="NAME: Cheddar Cheese\nSTAMP: EXP 22 DEC 2026";
for(const [reply,count] of [['STAMP: EXP 22 DEC 26',1],['STAMP: EXP 02 DEC 26',0],['STAMP: MFG 22 DEC 26',0],[new Error('timeout'),0]]){
  answers=[first,reply];
  const result=await run();
  assert.equal(result.options.length,count);
  assert.equal(result.product.name,'Cheddar Cheese');
  assert.equal(result.choice,null);
}
data=[255,255,255,255];
assert.equal((await run()).options.length,0);
assert.deepEqual([created,destroyed,closed],[8,8,5]);
console.log("Simulated sessions passed including timeout, disagreement and blank-frame rejection");
