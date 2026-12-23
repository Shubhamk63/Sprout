import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
try{
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(110000);
 await p.route('http://localhost/',r=>r.fulfill({path:'Sprout.html',contentType:'text/html'}));
 await p.goto('http://localhost/');
 await p.locator('[data-act="scan"]').first().click();
 const files=process.argv.slice(2);
 for(const file of files.length?files:['sample-label.png']){
 const start=Date.now();
 await p.setInputFiles('#file',file);
 await p.waitForFunction(()=>!document.querySelector('#file').disabled);
 const result=await p.evaluate(()=>({name:document.querySelector('#scan-name').value,date:document.querySelector('#stamp-date').value,text:document.querySelector('#reading pre').textContent,status:document.querySelector('#stamp-status').textContent}));
 console.log(JSON.stringify({file,ms:Date.now()-start,...result}));
 assert.ok(result.text && result.text!=='No text detected.');
 if(file==='sample-label.png')assert.equal(result.date,'2029-10-25');
 if(file.endsWith('cheese.png'))assert.equal(result.date,'2026-12-22');
 }
}finally{await b.close()}
