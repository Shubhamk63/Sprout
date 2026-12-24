import {chromium} from 'playwright';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const root='/workspace/scratch/sprout-real-expiry-50';
const requested=process.argv.slice(2).map(f=>f.split('/').at(-1));
const files=(await readdir(root)).filter(f=>/^\d{2}-\d+\.(?:jpg|png)$/i.test(f) && (!requested.length||requested.includes(f))).sort();
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
 const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(90000);
 await p.route('http://localhost/',r=>r.fulfill({path:'Sprout.html',contentType:'text/html'}));
 await p.goto('http://localhost/');await p.locator('[data-act="scan"]').first().click();
 await p.selectOption('#reader-mode','ocr');
 // Keep the default independent second reader enabled for the benchmark.
 const rows=[];
 for(const file of files){
  const start=Date.now();
  await p.setInputFiles('#file',join(root,file));
  await p.waitForSelector('#reading:not([hidden])',{timeout:120000});
  await p.waitForFunction(()=>!document.querySelector('#reading')?.getAttribute('aria-busy')||document.querySelector('#reading')?.getAttribute('aria-busy')==='false',{timeout:120000}).catch(()=>{});
  const row=await p.evaluate(()=>({name:document.querySelector('#scan-name')?.value||'',date:document.querySelector('#stamp-date')?.value||'',type:document.querySelector('#stamp-type')?.value||'',choices:document.querySelector('#stamp-choice')?.textContent||'',text:document.querySelector('#reading pre')?.textContent||'',status:document.querySelector('#stamp-status')?.textContent||''}));
  rows.push({file,ms:Date.now()-start,...row});
  console.log(JSON.stringify(rows.at(-1)));
 }
 await writeFile('/workspace/scratch/real-50-results.json',JSON.stringify({files:files.length,rows},null,2));
}finally{await b.close()}
