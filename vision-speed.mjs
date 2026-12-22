// Run from the fixture directory with TRANSFORMERS pointing at a local npm module entry.
import {forOneCrop} from './compact-vision.js';
import {strict as assert} from 'node:assert';
const {AutoProcessor,AutoModelForVision2Seq,RawImage,env}=await import(process.env.TRANSFORMERS||'@huggingface/transformers');
env.allowRemoteModels=false;
const dir=process.env.SMOL_MODEL||process.cwd();
const processor=await AutoProcessor.from_pretrained(dir);
processor.image_processor.do_image_splitting=false;
processor.image_processor.size={longest_edge:512};
const model=await AutoModelForVision2Seq.from_pretrained(dir,{dtype:'q4',session_options:{intraOpNumThreads:3}});
let calls=0;
const encode=model.encode_image.bind(model);
model.encode_image=async x=>{calls++;return encode(x)};
for(const [index,path] of process.argv.slice(2).entries()){
 const image=await RawImage.read(path);
 const record={path};
 for(const strategy of index%2?["shared","original"]:["original","shared"]){
   calls=0;
   const start=performance.now();
   const reader=strategy==="shared"?forOneCrop(model):model;
   const answers=[];
   for(const text of ["Transcribe the visible text exactly. Do not add anything.",path.includes("name-")?"Copy only the food name printed in the picture. If no name is visible answer NONE.":"Read this printed stamp. Copy the label and all digits exactly, or reply NONE."]){
     const prompt=processor.apply_chat_template([{role:"user",content:[{type:"image"},{type:"text",text}]}],{add_generation_prompt:true});
     const inputs=await processor(prompt,[image]);
     const output=await reader.generate({...inputs,max_new_tokens:40,do_sample:false});
     answers.push(processor.batch_decode(output.slice(null,[inputs.input_ids.dims[1],null]),{skip_special_tokens:true})[0]);
   }
   record[strategy]={ms:Math.round(performance.now()-start),calls,answers};
 }
 console.log(JSON.stringify(record));
 assert.deepEqual(record.original.answers,record.shared.answers);
 assert.equal(record.shared.calls,1);
 assert.equal(record.original.calls,2);
}
