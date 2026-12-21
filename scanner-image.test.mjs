// Exercise the real English engine using the same model included in the demo.
// The image tests use pngjs 7 for the PNG fixture and bmp-js from Tesseract.js.
import {createWorker} from "tesseract.js";
import bmp from "bmp-js";
import png from "pngjs";
import {readFileSync} from "node:fs";
import {analyseReads, improveLighting} from "./scanner.js";
import assert from "node:assert/strict";

const fixture=png.PNG.sync.read(readFileSync("sample-label.png"));
const {width,height}=fixture;
const worker=await createWorker("eng",1,{langPath:"./public",cacheMethod:"none"});
try {
  for(const [mode,brightness,radius] of [["original",1,0],["dim",.16,0],["blur",1,2],["dim and soft",.18,2]]){
    const frame={data:new Uint8ClampedArray(fixture.data)};
    const p=frame.data;
    // Apply exposure to the border too, so a white 2px rim does not
    // surround an otherwise darkened print sample.
    for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=p[i]*brightness;
    for(let y=radius;y<height-radius;y++)for(let x=radius;x<width-radius;x++){
      let sum=0;
      for(let v=-radius;v<=radius;v++)for(let u=-radius;u<=radius;u++)sum+=fixture.data[4*((y+v)*width+x+u)];
      const i=4*(y*width+x);
      p[i]=p[i+1]=p[i+2]=brightness*sum/((2*radius+1)**2);
    }
    if(mode!=="original")improveLighting(frame,width,height);
    const pixels=Buffer.alloc(p.length);
    for(let i=0;i<p.length;i+=4){
      pixels[i]=255;
      pixels[i+1]=pixels[i+2]=pixels[i+3]=p[i];
    }
    const buffer=bmp.encode({data:pixels,width,height}).data;
    await worker.setParameters({tessedit_pageseg_mode:"6"});
    const {data}=await worker.recognize(buffer);
    const result=analyseReads([data]);
    console.log(mode, data.text, result.choice?.exp);
    assert.equal(result.choice?.exp,"2029-10-25",mode);
  }
} finally { await worker.terminate(); }
