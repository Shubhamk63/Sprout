// Test the same standalone page a presenter downloads, in a fresh browser.
import { chromium } from "playwright";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const file=readFileSync("Sprout.html");
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
try {
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(80000);
 p.on("pageerror",err=>console.error("page error",err.message.slice(0,170)));
 const local=new URL("Sprout.html",import.meta.url).href;
 p.on("console",m=>{if(m.type()==="warning"||m.type()==="error")console.log("Warning",m.text().slice(0,180));});
 await p.goto(local);
 await p.locator('[data-act="scan"]').first().click({timeout:12000});
 const label=readFileSync("sample-label.png");
 const testImages=await p.evaluate(async b64=>{
   const img=new Image();
   img.src="data:image/png;base64,"+b64;
   await img.decode();
   return ["original","dark","soft","both","glare","skew","sideways","inverted","small"].map(kind=>{
     const c=document.createElement("canvas");
     c.width=kind==="sideways"?img.height:img.width;
     c.height=kind==="sideways"?img.width:img.height;
     const ctx=c.getContext("2d");
     ctx.fillStyle="#fafafa";ctx.fillRect(0,0,c.width,c.height);
     ctx.translate(c.width/2,c.height/2);
     if(kind==="sideways")ctx.rotate(Math.PI/2);
     if(kind==="skew")ctx.rotate(-.15);
     if(kind==="small")ctx.scale(.31,.31);
     ctx.filter=({dark:"brightness(16%)",soft:"blur(2px)",both:"brightness(18%) blur(2px)",inverted:"invert(1)"})[kind]||"none";
     ctx.drawImage(img,-img.width/2,-img.height/2);
     if(kind==="glare"){
       const shine=ctx.createLinearGradient(-255,0,40,20);
       shine.addColorStop(0,"#fff0");shine.addColorStop(.5,"#ffffffc0");shine.addColorStop(1,"#fff0");
       ctx.fillStyle=shine;ctx.fillRect(-430,-140,860,280);
     }
     return [kind,c.toDataURL("image/jpeg",.85).split(",")[1]];
   });
 },label.toString("base64"));
 const wait=()=>p.waitForFunction(()=>!document.querySelector("#file").disabled);
 async function report(id){
   await wait();
   const values=await p.evaluate(()=>["#stamp-date","#stamp-type","#scan-name","#stamp-status","#stamp-choice","#reading pre"].map(k=>{
     const el=document.querySelector(k);return (k==="#stamp-choice"?el.textContent:el.value??el.textContent).slice(0,145);
   }));
   console.log(id,JSON.stringify(values));return values;
 }
 const upload=async buffer=>{await p.setInputFiles("#file",{name:"test.jpg",mimeType:"image/jpeg",buffer});await wait();};
 const dates=[];
 for(const [kind,image] of testImages){
   await upload(Buffer.from(image,"base64"));
   dates.push((await report("RESULT "+kind))[0]);
   if(kind==="original"){
     await p.click("#deep-scan");
     await report("DEEP original");
   }
 }
 await p.click('[data-act="review"]');
 assert.equal(await p.inputValue('#edit [name="exp"]'),dates.at(-1));
 await p.click('[data-act="close"]');
 await p.locator('[data-act="scan"]').first().click();
 // Read only a public dated example, pinned to its original repository.
 if(process.env.GITHUB_SHA){
   const photo=await fetch("https://raw.githubusercontent.com/AasthaSingh03/ExpiryDate-prediction/636124a0172b543e8d6c343eca02a45a1d79580a/static/uploads/upload_20250316_0521_Screenshot_2025-03-16_052130.jpg",{signal:AbortSignal.timeout(10000)}).catch(()=>null);
   if(photo?.ok){
     await upload(Buffer.from(await photo.arrayBuffer()));await report("PHOTO package");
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
     await upload(Buffer.from(await second.arrayBuffer()));await report("PHOTO box");
     console.log("Box stamp",await p.textContent("#stamp-choice"));
   }
 }
 assert.deepEqual(dates.slice(0,4),Array(4).fill("2029-10-25"));
}finally{await browser.close()}
