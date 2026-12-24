// Actual PP-OCRv3 image inference; no mocked model outputs.
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
const source=readFileSync('neural-reader.js','utf8');
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
 const p=await b.newPage();
 await p.route('http://localhost/',r=>r.fulfill({body:'<!doctype html><title>Local image inference benchmark</title>',contentType:'text/html'}));
 await p.route('http://localhost/reader.js',r=>r.fulfill({body:source.replace('960/Math.max(box.w,box.h)','(globalThis.detectorSide||960)/Math.max(box.w,box.h)'),contentType:'text/javascript'}));
 await p.goto('http://localhost/');
 for(const file of process.argv.slice(2)){
  const base64=readFileSync(file).toString('base64');
  for(const side of [960,1280]){
   const result=await p.evaluate(async({base64,side})=>{
    globalThis.detectorSide=side;
    const photo=await createImageBitmap(await (await fetch('data:image/jpeg;base64,'+base64)).blob());
    const {readNeural}=await import('/reader.js');
    const start=performance.now();
    try{return {side,...(await readNeural(photo,null,()=>{})),elapsed:Math.round(performance.now()-start)};}
    finally{photo.close()}
   },{base64,side});
   console.log(JSON.stringify({file,...result}));
  }
 }
}finally{await b.close()}
