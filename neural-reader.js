// PP-OCRv3 English. Load only for a second opinion. No photo or OCR text
// is sent to a server. The browser fetches pinned runtime and model files.
const runtimeURL="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
const modelURL="https://raw.githubusercontent.com/Kazuhito00/PaddleOCRv3-ONNX-Sample/05666adf8a3274017552cb3cac552cb1e134fb66/ppocr_onnx/model/";
const alphabet=["",...Array.from({length:79},(_,i)=>String.fromCharCode(48+i)),
  ...Array.from({length:15},(_,i)=>String.fromCharCode(33+i))," "," "];
let models;
async function loadNetwork() {
  const fetchModel=async(kind,size)=>{
    const url=modelURL+kind+"_model/en_PP-OCRv3_"+kind+"_infer.onnx";
    const res=await fetch(url,{cache:"force-cache",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!res.ok)throw Error("Model unavailable: "+res.status);
    const data=await res.arrayBuffer();
    if(data.byteLength!==size)throw Error("Incomplete model");
    return new Uint8Array(data);
  };
  const [ort,det,rec]=await Promise.all([
    import(/* @vite-ignore */ runtimeURL+"ort.wasm.min.mjs"),
    fetchModel("det",2434618),fetchModel("rec",8971438)
  ]);
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=runtimeURL;
  const create=bytes=>ort.InferenceSession.create(bytes,{executionProviders:["wasm"]});
  const detect=await create(det);
  try {return {ort,detect,recognise:await create(rec)};}
  catch(error){await detect.release();throw error;}
}

function plane(w,h) {
  const c=document.createElement("canvas");
  c.width=w;c.height=h;
  return c.getContext("2d",{willReadFrequently:true});
}
async function infer(ort,model,g,detecting) {
  const w=g.canvas.width,h=g.canvas.height,n=w*h;
  const pixels=g.getImageData(0,0,w,h).data;
  const input=new Float32Array(3*n);
  const mean=detecting?[.485,.456,.406]:[.5,.5,.5];
  const sd=detecting?[.229,.224,.225]:[.5,.5,.5];
  for(let c=0;c<3;c++){
    const offset=n*c;
    for(let i=0;i<n;i++)input[offset+i]=(pixels[4*i+2-c]/255-mean[c])/sd[c];
  }
  const tensor=new ort.Tensor("float32",input,[1,3,h,w]);
  const values=await model.run({[model.inputNames[0]]:tensor});
  return values[model.outputNames[0]];
}

// Find individual regions in the probability map. Fit their angles from
// the foreground pixels and expand the shrunken text masks back to glyphs.
function textBoxes(map,w,h) {
  const queue=new Int32Array(w*h), seen=new Uint8Array(w*h), boxes=[];
  for(let start=0;start<map.length;start++){
    if(seen[start] || map[start]<.30)continue;
    let count=1,score=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;
    queue[0]=start;seen[start]=1;
    for(let i=0;i<count;i++){
      const p=queue[i],x=p%w,y=Math.floor(p/w);
      sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;score+=map[p];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(x+dx<0 || x+dx>=w || y+dy<0 || y+dy>=h)continue;
        const q=p+dy*w+dx;
        if(!seen[q] && map[q]>=.30){seen[q]=1;queue[count++]=q;}
      }
    }
    if(count<14 || score/count<.49)continue;
    const mx=sx/count,my=sy/count;
    let angle=.5*Math.atan2(2*(sxy/count-mx*my),sxx/count-mx*mx-syy/count+my*my);
    if(Math.abs(angle)>.65 && count<180)angle=0;
    const c=Math.cos(angle),s=Math.sin(angle);
    let l=0,r=0,t=0,b=0;
    for(let i=0;i<count;i++){
      const x=queue[i]%w-mx,y=Math.floor(queue[i]/w)-my;
      const u=c*x+s*y,v=-s*x+c*y;
      l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
    }
    const a=r-l+1,d=b-t+1;
    if(a<6 || d<2 || a*d>w*h*.92) continue;
    const pad=.8*a*d/(a+d);
    boxes.push({x:mx+c*(l+r)/2-s*(t+b)/2,y:my+s*(l+r)/2+c*(t+b)/2,
      w:a+2*pad,h:d+2*pad,angle,score:score/count});
  }
  return boxes.sort((a,b)=>b.score*Math.sqrt(b.w*b.h)-a.score*Math.sqrt(a.w*a.h)).slice(0,42);
}

function decode({data,dims}){
  const classes=dims.at(-1);
  if(classes!==96 && classes!==97)throw Error("Unexpected English alphabet size "+classes);
  let previous=-1,score=0,text="";
  for(let i=0;i<data.length;i+=classes){
    let best=0;
    for(let k=1;k<classes;k++)if(data[i+k]>data[i+best])best=k;
    if(best && best!==previous){
      text+=alphabet[best];score+=data[i+best];
    }
    previous=best;
  }
  return {confidence:score/Math.max(1,text.length),text:text.trim()};
}

function joinRows(words) {
  const rows=[];
  for(const word of [...words].sort((a,b)=>a.y-b.y)){
    const row=rows.find(r=>Math.abs(r.y-word.y)<.48*Math.min(r.h,word.h));
    if(row)row.parts.push(word);
    else rows.push({y:word.y,h:word.h,parts:[word]});
  }
  return rows.map(row=>row.parts.sort((a,b)=>a.x-b.x).map(o=>o.text).join(" "));
}

export async function readNeural(photo,selection,progress,cancelled=()=>false) {
  progress("Loading the second reader");
  models??=loadNetwork().catch(error=>{models=null;throw error;});
  const {ort,detect,recognise}=await models;
  if(cancelled())return null;
  const box=selection||{x:0,y:0,w:photo.width,h:photo.height};
  const scale=Math.min(2,960/Math.max(box.w,box.h));
  const w=Math.max(32,Math.round(scale*box.w/32)*32);
  const h=Math.max(32,Math.round(scale*box.h/32)*32);
  const g=plane(w,h);
  g.drawImage(photo,box.x,box.y,box.w,box.h,0,0,w,h);
  progress("Finding lines of print");
  const heat=await infer(ort,detect,g,true);
  const regions=textBoxes(heat.data,w,h);
  if(box.w>box.h*2.2 && (selection || !regions.length))
    regions.push({x:w/2,y:h/2,w,h,angle:0});
  const words=[];
  for(const [idx,region] of regions.entries()){
    if(cancelled())return null;
    if(idx%4===0){
      progress("Reading line "+(idx+1)+" of "+regions.length);
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    const width=Math.min(960,Math.max(32,Math.round(48*region.w/region.h)));
    const ctx=plane(Math.max(320,width),48);
    ctx.fillStyle="rgb(127,127,127)";ctx.fillRect(0,0,ctx.canvas.width,48);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,width,48);ctx.clip();
    ctx.translate(width/2,24);
    ctx.scale(width/region.w,48/region.h);
    ctx.rotate(-region.angle);
    ctx.translate(-region.x,-region.y);
    ctx.drawImage(photo,box.x,box.y,box.w,box.h,0,0,w,h);
    ctx.restore();
    let result=decode(await infer(ort,recognise,ctx,false));
    // Vertical and upside-down stamps can have the correct baseline but
    // reversed reading direction. Check both and keep the stronger reading.
    if(result.confidence<.72 || Math.abs(region.angle)>1.0 || !result.text){
      const reversed=plane(ctx.canvas.width,48);
      reversed.fillStyle="rgb(127,127,127)";reversed.fillRect(0,0,ctx.canvas.width,48);
      reversed.translate(width,48);reversed.rotate(Math.PI);
      reversed.drawImage(ctx.canvas,0,0,width,48,0,0,width,48);
      const other=decode(await infer(ort,recognise,reversed,false));
      if(other.text && (!result.text || other.confidence>result.confidence))result=other;
    }
    if(result.text && result.confidence>=.55)words.push({...region,...result});
  }
  const lines=joinRows(words);
  const titles=words.filter(word=>word.confidence>.82 && word.text.length>2)
    .sort((a,b)=>b.h-a.h).map(word=>word.text);
  return {text:lines.join("\n"),titles,confidence:Math.round(100*words.reduce((s,r)=>s+r.confidence,0)/Math.max(words.length,1))};
}
