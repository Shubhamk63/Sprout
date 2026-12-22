import {interpretVision,interpretCrop,verifiedDates,hasContrast} from "./vision.js";
const library="https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/";
const repo="HuggingFaceTB/SmolVLM-256M-Instruct";
let pending;
async function loadModel(progress){
  const t=await import(/* @vite-ignore */ library+"transformers.min.js");
  t.env.allowLocalModels=false;
  t.env.backends.onnx.wasm.numThreads=1;
  t.env.backends.onnx.wasm.wasmPaths=library;
  const settings={revision:"d039ab0d4b9311b617e8ffec1d06c8464364aeb3",
    progress_callback:e=>{if(e.status==="progress" && e.total>1000000)
      progress("Loading "+e.file.split("/").pop().split("_")[0]+" · "+Math.round(e.progress)+"%");}};
  const processor=await t.AutoProcessor.from_pretrained(repo,settings);
  processor.image_processor.do_image_splitting=false;
  processor.image_processor.size={longest_edge:512};
  const model=await t.AutoModelForVision2Seq.from_pretrained(repo,{...settings,dtype:"q4",device:"wasm"});
  return {processor,model,RawImage:t.RawImage};
}
// Name-only passes never contribute date options. Reject label boilerplate
// even when both prompts reproduce it exactly.
export function titleCandidate(raw){
  const title=raw.normalize("NFKC").trim().replace(/[.!]+$/,"").trim();
  if(!/^[\p{L}][\p{L}\p{M} &'’.-]{1,58}$/u.test(title) ||
    title.split(/\s+/).length>6 ||
    /\b(?:keep|store|refrigerated|refrigerate|serving|made|may|contain|ingredient|allergen|nutrition|energy|protein|fat|net|expiry|expires|date|before|use|best|after|open|packaged|manufactured|packed|free|price|text|product|picture|image|label|says|visible|written|read|food name|not|sorry|unable|cannot|answer|printed|none|unknown)\b/i.test(title))return "";
  return interpretVision("NAME: "+title).product.name;
}

export function confirmedTitle(first,second){
  const title=titleCandidate(first);
  return title && title.toLowerCase()===titleCandidate(second).toLowerCase()?title:"";
}

// Each upload and rotation creates a new source canvas. Reuse only a
// completed, verified result for the exact same selection on that source.
const readings=new WeakMap();
export async function readCompact(page,box,progress,active=()=>true,nameOnly=false){
  const key=[nameOnly,box.x,box.y,box.w,box.h].join(":");
  const previous=readings.get(page);
  if(previous?.has(key)){
    progress("Reusing the previous reading");
    return {...structuredClone(previous.get(key)),reused:true};
  }
  const result=await inferCompact(page,box,progress,active,nameOnly);
  if(active() && (result.options.length || result.product.name)){
    const items=previous||new Map();
    if(items.size>=8)items.delete(items.keys().next().value);
    items.set(key,structuredClone(result));
    readings.set(page,items);
  }
  return result;
}

// Both prompts receive the identical crop. Share its visual features only
// during this scan. Each prompt still generates its own answer from scratch.
export function forOneCrop(model){
  if(typeof model.encode_image!=="function")return model;
  const local=Object.create(model);
  let features;
  local.encode_image=inputs=>features??=model.encode_image(inputs);
  return local;
}

async function inferCompact(page,box,progress,active,nameOnly){
  const {x,y,w,h}=box;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=512;
  const g=canvas.getContext("2d");
  const scale=Math.min(480/w,480/h),width=Math.round(w*scale),height=Math.round(h*scale);
  g.fillStyle="white";g.fillRect(0,0,512,512);
  g.drawImage(page,x,y,w,h,16,16,width,height);
  const pixels=g.getImageData(16,16,width,height);
  if(!hasContrast(pixels.data))return interpretCrop("");
  let min=255,max=0;
  const a=pixels.data;
  for(let i=0;i<a.length;i+=4){
    const v=Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2]);
    a[i]=v;min=Math.min(v,min);max=Math.max(v,max);
  }
  if(max-min<5)return interpretCrop("");
  for(let i=0;i<a.length;i+=4)a[i]=a[i+1]=a[i+2]=(a[i]-min)*255/(max-min);
  g.fillRect(0,0,512,512);
  g.putImageData(pixels,(512-width)>>1,(512-height)>>1);
  progress("Preparing local vision model");
  pending??=loadModel(progress).catch(error=>{pending=null;throw error});
  const {model,processor,RawImage}=await pending;
  const image=RawImage.fromCanvas(canvas);
  const local=forOneCrop(model);
  async function read(text,step){
    if(!active())throw Error("Closed");
    progress((nameOnly?"Reading food name":"Reading selected stamp")+" · "+step+"/2");
    const prompt=processor.apply_chat_template([{role:"user",content:[{type:"image"},{type:"text",text}]}],{add_generation_prompt:true});
    const inputs=await processor(prompt,[image]);
    const output=await local.generate({...inputs,max_new_tokens:40,do_sample:false});
    const answer=processor.batch_decode(output.slice(null,[inputs.input_ids.dims[1],null]),{skip_special_tokens:true})[0];
    return nameOnly?answer:interpretCrop(answer);
  }
  const first=await read("Transcribe the visible text exactly. Do not add anything.",1);
  if(nameOnly){
    const next=titleCandidate(first)?await read("Copy only the food name printed in the picture. If no name is visible answer NONE.",2):"";
    return {...interpretCrop(""),product:{name:confirmedTitle(first,next)}};
  }
  if(!first.options.length)return first;
  return verifiedDates(first,await read("Read this printed stamp. Copy the label and all digits exactly, or reply NONE.",2));
}
