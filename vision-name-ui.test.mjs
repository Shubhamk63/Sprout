// Run after npm run build to exercise the newly generated standalone page.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(15000);
 // Mock Transformers.js to isolate the form from model accuracy.
 await p.route("**/*",r=>{
   if(r.request().url()==="http://localhost/")return r.fulfill({path:"Sprout.html",contentType:"text/html"});
   if(!r.request().url().includes("transformers.min.js"))return r.abort();
   return r.fulfill({headers:{"Access-Control-Allow-Origin":"*"},contentType:"text/javascript",body:`
    export const env={backends:{onnx:{wasm:{}}}};
    export const RawImage={fromCanvas:()=>({})};
    export const AutoProcessor={from_pretrained:async()=>Object.assign(()=>({input_ids:{dims:[1,1]}}),
      {image_processor:{},apply_chat_template:()=>"",batch_decode:()=>[window.answer]})};
    export const AutoModelForVision2Seq={from_pretrained:async()=>({generate:async()=>[]})};`});
 });
 await p.goto('http://localhost/');
 await p.locator('[data-act="scan"]').first().click();
 await p.waitForFunction(()=>document.querySelector('#reader-mode').value==='compact');
 await p.setInputFiles('#file','sample-label.png');
 const ready=()=>p.waitForFunction(()=>!document.querySelector('#file').disabled);
 await ready();
 await p.fill('#stamp-date','2028-02-29');
 const box=await p.locator('#stamp-preview').boundingBox();
 await p.mouse.move(box.x+.04*box.width,box.y+.5*box.height);
 await p.mouse.down();
 await p.mouse.move(box.x+.65*box.width,box.y+.9*box.height,{steps:8});
 await p.mouse.up();
 assert.equal(await p.textContent('#scan-stamp'),'Read date');
 await p.fill("#scan-name","Typed name");
 await p.evaluate(()=>window.answer="Brown Bread");
 await p.click("#scan-title");await ready();
 assert.equal(await p.inputValue("#scan-name"),"Typed name");
 await p.click("#accept-title");
 assert.equal(await p.inputValue("#scan-name"),"Brown Bread");
 assert.equal(await p.inputValue("#stamp-date"),"2028-02-29");
 await p.evaluate(()=>window.answer="CONTAINS MILK");
 await p.click("#scan-title");await ready();
 assert.match(await p.textContent("#stamp-status"),/Previous name/);
 assert.match(await p.textContent("#accept-title"),/Brown Bread/);
 await p.click("#scan-stamp");await ready();
 assert.equal(await p.locator("#stamp-choice button").count(),0);
 assert.doesNotMatch(await p.textContent("#stamp-status"),/Previous date/);
 const next=await p.locator("#stamp-preview").boundingBox();
 await p.mouse.move(next.x+.01*next.width,next.y+.4*next.height);
 await p.mouse.down();
 await p.mouse.move(next.x+.74*next.width,next.y+.9*next.height,{steps:8});
 await p.mouse.up();
 await p.click("#scan-title");await ready();
 assert.equal(await p.isVisible("#accept-title"),false);
 assert.equal(await p.inputValue("#scan-name"),"Brown Bread");
 assert.equal(await p.inputValue("#stamp-date"),"2028-02-29");
 await p.evaluate(()=>window.answer="EXP 25/10/2029");
 await p.click("#scan-stamp");await ready();
 assert.equal(await p.locator("#stamp-choice button").count(),1);
 await p.click("#scan-stamp");await ready();
 assert.match(await p.textContent("#stamp-status"),/Previous date/);
 assert.equal(await p.inputValue("#stamp-date"),"2028-02-29");
 await p.setInputFiles("#file","sample-label.png");await ready();
 assert.equal(await p.inputValue("#stamp-date"),"");
 assert.equal(await p.inputValue("#scan-name"),"");
 assert.equal(await p.locator("#stamp-choice button").count(),0);
 console.log("Simulated title acceptance, allergen rejection and edit retention passed");
}finally{await browser.close()}
