// Test the same standalone page a presenter downloads, in a fresh browser.
import { chromium } from "playwright";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const file=readFileSync("Sprout.html");
const link="https://raw.githack.com/Shubhamk63/Sprout/"+process.env.GITHUB_SHA+"/Sprout.html";
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
try {
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(80000);
 p.on("pageerror",err=>console.error("page error",err.message.slice(0,170)));
 const local=new URL("Sprout.html",import.meta.url).href;
 let url=local;
 if(process.env.GITHUB_SHA){
   try {
     const res=await fetch(link,{signal:AbortSignal.timeout(15000)});
     const bytes=Buffer.from(await res.arrayBuffer());
     console.log("Demo response",res.status,res.headers.get("content-type"),bytes.length,bytes.equals(file));
     if(res.ok && res.headers.get("content-type")?.includes("text/html") && bytes.equals(file)){
       url=link;

     }
   } catch(e){console.log("Preview check",e.message)}
 }
 const response=await p.goto(url,{waitUntil:"domcontentloaded"});
 console.log("Direct navigation",url,response?.status());
 if(url===link) {
    const bytes=await response.body();
    console.log("Navigation bytes", bytes.length, bytes.equals(file), await p.title(),bytes.toString("utf8",0,260));
    if((await p.title()).includes("External Content Notice")){
      await p.getByText("Open the page",{exact:true}).first().click({timeout:10000});
      await p.locator('[data-act="scan"]').first().waitFor({timeout:23000});
    }
    console.log("Demo opened",await p.title(),p.url().split("?")[0]);
 }
 await p.locator('[data-act="scan"]').first().click({timeout:12000});
 const label=readFileSync("sample-label.png");
 const testImages=await p.evaluate(async b64=>{
   const img=new Image();
   img.src="data:image/png;base64,"+b64;
   await img.decode();
   const c=document.createElement("canvas");
   c.width=img.width;c.height=img.height;
   const ctx=c.getContext("2d");
   return ["none","brightness(16%)","blur(2px)","brightness(18%) blur(2px)"].map(filter=>{
     ctx.filter="none";ctx.fillStyle="#222";ctx.fillRect(0,0,c.width,c.height);
     ctx.filter=filter;ctx.drawImage(img,0,0);
     return c.toDataURL("image/jpeg",.88).split(",")[1];
   });
 },label.toString("base64"));
 const submit=async buffer=>{
    await p.setInputFiles("#file",{name:"stamp.jpg",mimeType:"image/jpeg",buffer});
    await p.waitForFunction(()=>!document.querySelector("#file").disabled);
    const status=await p.innerText("#stamp-status");
    const date=await p.inputValue("#stamp-date");
    console.log("OCR test",status,date,(await p.textContent("#reading pre")).slice(0,460));
    return date;
 };
 const dates=[];
 for(const image of testImages) dates.push(await submit(Buffer.from(image,"base64")));
 console.log("Browser results",dates);
 await p.click('[data-act="review"]');
 assert.equal(await p.inputValue('#edit [name="exp"]'),dates.at(-1));
 await p.click('[data-act="close"]');
 await p.locator('[data-act="scan"]').first().click();
 // Read only a public dated example, pinned to its original repository.
 if(process.env.GITHUB_SHA){
   const photo=await fetch("https://raw.githubusercontent.com/AasthaSingh03/ExpiryDate-prediction/636124a0172b543e8d6c343eca02a45a1d79580a/static/uploads/upload_20250316_0521_Screenshot_2025-03-16_052130.jpg",{signal:AbortSignal.timeout(10000)}).catch(()=>null);
   if(photo?.ok){
     await submit(Buffer.from(await photo.arrayBuffer()));
     console.log("Date alternatives",await p.textContent("#stamp-choice"));
     const b=await p.locator("#stamp-preview").boundingBox();
     await p.mouse.move(b.x+.37*b.width,b.y+.80*b.height);
     await p.mouse.down();
     await p.mouse.move(b.x+.99*b.width,b.y+.98*b.height,{steps:6});
     await p.mouse.up();
     await p.click("#scan-stamp");
     await p.waitForFunction(()=>!document.querySelector("#file").disabled);
     console.log("Crop result",await p.textContent("#stamp-choice"),(await p.textContent("#reading pre")).slice(0,160));
   }
 }
 if(process.env.GITHUB_SHA) {
   const second=await fetch("https://raw.githubusercontent.com/khaejun/expiry-date-ocr/4bbea9d95d0b1bed0e7a2e952afab8342f6a38fa/data/sample_test/000001.jpg",{signal:AbortSignal.timeout(9000)}).catch(()=>null);
   if(second?.ok){
     await submit(Buffer.from(await second.arrayBuffer()));
     console.log("Box stamp",await p.textContent("#stamp-choice"));
   }
 }
 assert.deepEqual(dates,Array(4).fill("2029-10-25"));
}finally{await browser.close()}
