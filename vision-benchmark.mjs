import {AutoProcessor,AutoModelForVision2Seq,RawImage,env} from '@huggingface/transformers';
env.allowRemoteModels=false;
const dir=process.env.SMOL_MODEL || process.cwd();
const processor=await AutoProcessor.from_pretrained(dir);
processor.image_processor.do_image_splitting=false;
processor.image_processor.size={longest_edge:512};
const model=await AutoModelForVision2Seq.from_pretrained(dir,{dtype:'q4',session_options:{intraOpNumThreads:3}});
for(const path of process.argv.slice(2)){
const image=await RawImage.read(path);
const prompt=processor.apply_chat_template([{role:'user',content:[{type:'image'},{type:'text',text:process.env.PROMPT||'Copy the exact product name and expiration date printed on this label. If unreadable write unknown.'}]}],{add_generation_prompt:true});
const start=Date.now();
const inputs=await processor(prompt,[image]);
const out=await model.generate({...inputs,max_new_tokens:40,do_sample:false});
console.log(path,Date.now()-start,processor.batch_decode(out.slice(null,[inputs.input_ids.dims[1],null]),{skip_special_tokens:true}));
}
