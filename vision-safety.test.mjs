import {chromium} from "playwright";
import assert from "node:assert/strict";
const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium"});
try{
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(12000);
 // Synthetic two-code image. GTIN 09506000134352 expires 261222,
 // GTIN 04006381333931 only has manufacturing date 261122.
 const pair={name:"pair.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAr4AAAFyAQAAAAA7PuSKAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAACYktHRAAB3YoTpAAAAhxJREFUeNrt2mHOgjAMgOEmHsAjcbR5NI/EAUz2bWs7zScMNALOvFNxJPLwx5bSIXGbcRNgYGBgYGBgYGBgYGBgYGBgYGBgYGBg4HXwJUy9gIE7gyWkj0jW0tze78rAwAfBQYMkn6Lq77rAwIfBOTySqXs6/0yA/DCcjrqenzfAx8FSUnu0LB8bfwjgrmEZRtFDZSib8aSz34BDrNW3WJq/SAAGPhx2/RTjVWw8/6TCpUoRP4HPgYG7gr3S1tgo8fGZAHkFvkoyY4ZtN40BGHg1LKVK0Zql5vsIvACnkaP5nK6jcq7nAT4ODp7epZbeczeQwB3DJZr/Fa/zId0fbOW2u9qrBgb+BlgskHPXJpnt1s1D6e3ZHhi4Mzj4GstDTyTuD1s0p4tpieabNC9NwMATBYt2pm3a6lcA21F3Tu8il8tY4E1h6374GmH5nnSBO4dLBZt169+MzfZYh3DUdRZv5c0XLMDAu8LeKi3RrAsXcQa2e0frUM+neWDg74ZrbtfI8AWXPeH7JdQW65uPmgADP8HB9WJapo/AC7AuUqh+jgshDbwHbIWKrxVKIx8D9wyLPMBlNEK6Szh4R8RvJ4GBD4dj7d+seCxNpkYABu4KfmFsCEt+OEY3w72gBQYG3hbWb3ssLU/Hz+UKYGDgOXhyDMDAwFvCq84NDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDLwr/AcxMlYPipo2dQAAAABJRU5ErkJggg==","base64")};
 await p.route("**/*",r=>r.request().url()==="http://localhost/"?r.fulfill({path:"Sprout.html",contentType:"text/html"}):r.abort());
 await p.addInitScript(()=>Object.defineProperty(globalThis,"LanguageModel",{value:{
   availability:async()=>"available",create:async()=>({prompt:async()=>"2028.01.22",destroy(){}})
 }}));
 await p.goto("http://localhost/");
 await p.locator('[data-act="scan"]').first().click();
 const wait=()=>p.waitForFunction(()=>!document.querySelector('#file').disabled);
 for(const id of ["#barcode-file","#file"]){
   await p.setInputFiles(id,pair);await wait();
   assert.match(await p.textContent("#stamp-status"),/Different product codes/);
   assert.equal(await p.inputValue("#stamp-date"),"");
   assert.equal(await p.locator("#stamp-choice button").count(),0);
 }
 console.log("Actual two-code image blocked on both inputs");
 await p.setInputFiles("#file","sample-label.png");await wait();
 const box=await p.locator("#stamp-preview").boundingBox();
 await p.mouse.move(box.x+5,box.y+5);await p.mouse.down();
 await p.mouse.move(box.x+box.width-6,box.y+box.height-6,{steps:8});await p.mouse.up();
 await p.click("#scan-stamp");await wait();
 assert.equal(await p.inputValue("#stamp-date"),"");
 await p.click("#stamp-choice button");
 await p.click('[data-act="review"]');
 assert.match(await p.textContent("#stamp-note"),/no confirmed meaning/);
 await p.selectOption("#stamp-type","Personal reminder");
 await p.click('[data-act="review"]');
 assert.equal(await p.inputValue('#edit [name="exp"]'),"2028-01-22");
 console.log("Simulated unclassified date required explicit type");
}finally{await b.close()}
