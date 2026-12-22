import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const root=process.env.MODEL_DIR||resolve('../scratch/smol');
import {createServer} from 'node:http';
import {createReadStream,statSync,readFileSync} from 'node:fs';
const server=createServer((req,res)=>{
 const f=req.url.split('/').pop();
 if(!f)return res.end('<!doctype html>');
 if(!/^[a-z0-9._-]+$/i.test(f)||f.startsWith('.'))return res.writeHead(404).end();
 const file=['vision.js','compact-vision.js','scanner.js'].includes(f)?resolve(f):
 /^(transformers|ort-wasm)/.test(f)?resolve(root,'node_modules/@huggingface/transformers/dist',f):resolve(root,f.endsWith('.onnx')?'onnx':'.',f);
 if(!existsSync(file))return res.writeHead(404).end();
 res.setHeader('Content-Type',f.endsWith('js')?'application/javascript':f.endsWith('.wasm')?'application/wasm':f.endsWith('.png')?'image/png':'application/octet-stream');
 if(!process.env.ONLINE && f==='compact-vision.js')return res.end(readFileSync(file,'utf8').replace(/const library=.*/, 'const library=location.origin+"/";').replace('t.env.allowLocalModels=false;', 't.env.allowLocalModels=false;t.env.remoteHost=location.origin+"/";'));
 res.setHeader('Content-Length',statSync(file).size);
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
const p=await browser.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log(e.message));
p.on('requestfailed',r=>console.log(r.failure()?.errorText,new URL(r.url()).hostname));
p.on('response',r=>console.log(r.status(),new URL(r.url()).pathname.split('/').pop()));
if(!process.env.ONLINE)await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
await p.goto('http://127.0.0.1:'+server.address().port);
if(process.env.REUSE){
  const assert=(await import("node:assert/strict")).default;
  await p.evaluate(async()=>{
    window.reader=await import("/compact-vision.js");
    window.samples=await Promise.all(["stamp3.png","stamp5.png"].map(async f=>createImageBitmap(await (await fetch("/"+f)).blob())));
  });
  const scan=i=>p.evaluate(async i=>{
    const start=performance.now();
    const r=await window.reader.readCompact(window.samples[i],{x:16,y:16,w:480,h:480},()=>{});
    return [Math.round(performance.now()-start),r.options[0]?.exp,r.choice,!!r.reused];
  },i);
  const cold=await scan(0);
  console.log("Initial",cold);
  assert.deepEqual(cold.slice(1),["2026-05-12",null,false]);
  await p.context().setOffline(true);
  const repeat=await scan(0);
  console.log("Same region offline",repeat);
  assert.deepEqual(repeat.slice(1),["2026-05-12",null,true]);
  const fresh=await scan(1);
  console.log("Different image offline",fresh);
  assert.deepEqual(fresh.slice(1),["2026-07-02",null,false]);
}
for(const f of process.argv.slice(2)){
 console.log(f,await p.evaluate(async f=>{
 const {readCompact}=await import('/compact-vision.js');
 const im=await createImageBitmap(await (await fetch('/'+f)).blob());
 const start=performance.now();
 const r=await readCompact(im,{x:16,y:16,w:480,h:480},()=>{},()=>true,f.startsWith("name-"));
 return [Math.round(performance.now()-start),r.product,r.options,r.choice];
 },f));
}
}finally{await browser.close();server.close()}
