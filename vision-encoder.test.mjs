import assert from "node:assert/strict";
import {forOneCrop} from "./compact-vision.js";
let calls=0;
const model={
 async encode_image({id}){calls++;return id;},
 async generate({id,prompt}){return [await this.encode_image({id}),prompt];}
};
const a=forOneCrop(model),b=forOneCrop(model);
const answers=await Promise.all([a.generate({id:"a",prompt:1}),b.generate({id:"b",prompt:1}),
  a.generate({id:"a",prompt:2}),b.generate({id:"b",prompt:2})]);
assert.deepEqual(answers,[["a",1],["b",1],["a",2],["b",2]]);
assert.equal(calls,2);
assert.equal(await model.encode_image({id:"c"}),"c");
assert.equal(calls,3);
const other={generate:()=>1};
assert.equal(forOneCrop(other),other);
console.log("Simulated concurrent crops isolated and both prompts retained");
