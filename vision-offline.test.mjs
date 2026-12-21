// Run after npm run build to exercise the newly generated standalone page.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(15000);
 const downloads=[];
 const slow=!!process.env.SLOW;
 await p.route('**/*',r=>{
   if(r.request().url()==='http://localhost/')return r.fulfill({path:'Sprout.html',contentType:'text/html'});
   downloads.push(r.request().url());
   if(slow && r.request().url().includes("transformers"))return new Promise(done=>setTimeout(()=>done(r.abort().catch(()=>{})),3000));
   return r.abort();
 });
 await p.goto('http://localhost/');
 await p.locator('[data-act="scan"]').first().click();
 await p.waitForFunction(()=>document.querySelector('#reader-mode').value==='compact');
 await p.setInputFiles('#file','sample-label.png');
 const ready=()=>p.waitForFunction(()=>!document.querySelector('#file').disabled);
 await ready();
 assert.equal(downloads.filter(x=>x.includes('transformers')).length,0);
 assert.equal(await p.inputValue('#stamp-date'),'');
 await p.fill('#stamp-date','2028-02-29');
 const box=await p.locator('#stamp-preview').boundingBox();
 await p.mouse.move(box.x+.04*box.width,box.y+.5*box.height);
 await p.mouse.down();
 await p.mouse.move(box.x+.65*box.width,box.y+.9*box.height,{steps:8});
 await p.mouse.up();
 assert.equal(await p.textContent('#scan-stamp'),'Scan selection');
 await p.click('#scan-stamp');
 await (slow?p.click("#skip-model"):Promise.resolve());
 await ready();
 assert.match(await p.textContent('#stamp-status'),slow?/download may continue/:/unavailable/);
 assert.equal(await p.inputValue('#stamp-date'),'2028-02-29');
 assert.equal(await p.isEnabled('[data-act="review"]'),true);
 console.log(slow?"Slow download bypass preserved edits":"Offline download failure preserves manual date and unlocks review");
}finally{await browser.close()}
