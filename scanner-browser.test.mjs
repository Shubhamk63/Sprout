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
 const local='http://localhost/';
 await p.route(local,route=>route.fulfill({body:file,contentType:'text/html'}));
 p.on("console",m=>{if(m.type()==="warning"||m.type()==="error")console.log("Warning",m.text().slice(0,180));});
 await p.goto(local);
 await p.locator('[data-act="scan"]').first().click({timeout:12000});
 if(await p.locator('#reader-mode').count())await p.selectOption('#reader-mode','ocr');
 const label=readFileSync("sample-label.png");
 const testImages=await p.evaluate(async b64=>{
   const img=new Image();
   img.src="data:image/png;base64,"+b64;
   await img.decode();
   return ["original","dark","soft","both","glare","skew","sideways","inverted","small","upside down","pale","shadow","tiny"].map(kind=>{
     const c=document.createElement("canvas");
     c.width=kind==="sideways"?img.height:img.width;
     c.height=kind==="sideways"?img.width:img.height;
     const ctx=c.getContext("2d");
     ctx.fillStyle="#fafafa";ctx.fillRect(0,0,c.width,c.height);
     ctx.translate(c.width/2,c.height/2);
     if(kind==="sideways")ctx.rotate(Math.PI/2);
     if(kind==="upside down")ctx.rotate(Math.PI);
     if(kind==="tiny")ctx.scale(.17,.17);
     if(kind==="skew")ctx.rotate(-.15);
     if(kind==="small")ctx.scale(.31,.31);
     ctx.filter=({dark:"brightness(16%)",soft:"blur(2px)",both:"brightness(18%) blur(2px)",inverted:"invert(1)",pale:"contrast(14%)"})[kind]||"none";
     ctx.drawImage(img,-img.width/2,-img.height/2);
     if(kind==="shadow"){
       const mask=ctx.createLinearGradient(-300,0,80,0);
       mask.addColorStop(0,"#000d");mask.addColorStop(1,"#0000");
       ctx.fillStyle=mask;ctx.fillRect(-430,-140,860,280);
     }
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
   const [expiry,tag,title]=await report("RESULT "+kind);
   assert.equal(title,"Fresh milk",kind);
   assert.equal(tag,"Use-by",kind);
   dates.push(expiry);
   if(kind==="original"){
     await p.evaluate(()=>{document.querySelector("#stamp-date").value="";});
     await p.click("#deep-scan");
     assert.equal((await report("DEEP original"))[0],"2029-10-25");
   }
 }
 await p.click('[data-act="review"]');
 assert.equal(await p.inputValue('#edit [name="exp"]'),dates.at(-1));
 await p.click('[data-act="close"]');
 await p.locator('[data-act="scan"]').first().click();
 if(await p.locator('#reader-mode').count())await p.selectOption('#reader-mode','ocr');
 const pack=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=864;c.height=1152;
   const g=c.getContext("2d");
   g.fillStyle="#cdac80";g.fillRect(0,0,864,1152);
   g.fillStyle="#f5bd59";g.fillRect(215,260,440,690);
   g.fillStyle="#fff9ec";g.fillRect(250,310,383,550);
   g.fillStyle="#23382e";g.font="15px Arial";
   g.fillText("MANUFACTURING DATE (MFG): NOV 22, 2026",265,365);
   g.fillText("EXPIRY DATE (USE BY): DEC 22, 2026",265,391);
   g.font="bold 23px Arial";g.fillText("SHARP CHEDDAR CHEESE",270,540);
   g.font="15px Arial";
   g.fillText("SLICED • NATURAL AGED CHEDDAR",290,565);
   g.fillText("NET WT. 8 OZ (226g)",334,605);
   g.fillText("KEEP REFRIGERATED • RESEALABLE PACK",265,638);
   g.fillText("NUTRITION FACTS",270,680);
   g.fillText("CONTAINS: MILK.",270,728);
   g.fillText("INGREDIENTS: Milk, Salt, Enzymes.",270,705);
   return c.toDataURL("image/jpeg",.82).split(",")[1];
 });
 await upload(Buffer.from(pack,"base64"));assert.deepEqual((await report("PHOTO cheese")).slice(0,3),["2026-12-22","Use-by","Sharp cheddar cheese"]);
 await p.click("#deep-scan");assert.deepEqual((await report("DEEP cheese")).slice(0,3),["2026-12-22","Use-by","Sharp cheddar cheese"]);
 const editable = p.locator("#stamp-date");
 await editable.fill("2029-11-12");
 await p.selectOption("#stamp-type",{label:"Best-before"});
 await p.click("#deep-scan");
 await wait();
 assert.equal(await editable.inputValue(),"2029-11-12","Do not overwrite a manual date");
 assert.equal(await p.inputValue("#stamp-type"),"Best-before");
 const blank=await p.evaluate(()=>{
    const c=document.createElement("canvas");c.width=500;c.height=260;
    const g=c.getContext("2d");g.fillStyle="#bbb";g.fillRect(0,0,c.width,c.height);
    return c.toDataURL("image/jpeg").split(",")[1];
 });
 await upload(Buffer.from(blank,"base64"));
 assert.equal(await editable.inputValue(),"","Unreadable image must not inherit dates");
 assert.equal(await p.inputValue("#scan-name"),"","Unreadable image must not inherit names");
 console.log("Case: previous corrections preserved and blank image cleared");

 // Read only a public dated example, pinned to its original repository.
 if(process.env.GITHUB_SHA){
   const photo=await fetch("https://raw.githubusercontent.com/AasthaSingh03/ExpiryDate-prediction/636124a0172b543e8d6c343eca02a45a1d79580a/static/uploads/upload_20250316_0521_Screenshot_2025-03-16_052130.jpg",{signal:AbortSignal.timeout(10000)}).catch(()=>null);
   if(photo?.ok){
     await upload(Buffer.from(await photo.arrayBuffer()));const [date,,,status,options]=await report("PHOTO package");
     assert.equal(date,"");
     assert.match(options,/8 Jul 2016 · Use-by/);
     assert.match(options,/7 Aug 2016 · Use-by/);
     assert.ok(!options.includes("2013"));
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
     await upload(Buffer.from(await second.arrayBuffer()));const [date,,name,,options]=await report("PHOTO box");
     assert.equal(name,"");
     assert.equal(date,"");
     assert.match(options,/26 Jun 2027/);
     console.log("Box stamp",await p.textContent("#stamp-choice"));
   }
 }
 assert.deepEqual(dates,Array(testImages.length).fill("2029-10-25"));
 await p.context().setOffline(true);
 await p.reload({waitUntil:"domcontentloaded"});
 await p.locator('[data-act="scan"]').first().click();
 if(await p.locator('#reader-mode').count())await p.selectOption('#reader-mode','ocr');
 await p.uncheck("#second-reader");
 await upload(Buffer.from(testImages[0][1],"base64"));
 assert.equal((await report("RESULT offline"))[0],"2029-10-25");
}finally{await browser.close()}
