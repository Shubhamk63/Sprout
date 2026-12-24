import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
import {join,basename} from 'node:path';
const manifest=JSON.parse(await readFile('/tmp/kaggle-all.json','utf8'));
const images=manifest.filter(f=>/\/images\/train\//.test(f.name)).slice(0,50);
const root='/workspace/scratch/sprout-real-expiry-50';
await mkdir(root,{recursive:true});
const records=[];
for(const [i,file] of images.entries()){
 const name=basename(file.name);
 const out=join(root,String(i+1).padStart(2,'0')+'-'+name);
 const url='https://www.kaggle.com/api/v1/datasets/download/kimhyeongminkhu/korean-expiry-date-ocr?filename='+encodeURIComponent(file.name);
 try{
  await run('curl',['-fsSL','--max-time','45','-o',out,url]);
  const bytes=new Uint8Array(await readFile(out));
  records.push({index:i+1,file:out,source:file.name,url,bytes:bytes.byteLength,license:'CC BY-NC-SA 4.0',dataset:'Korean Product Expiration Date Detection Dataset',datasetUrl:'https://www.kaggle.com/datasets/kimhyeongminkhu/korean-expiry-date-ocr'});
  console.log('downloaded',i+1,bytes.byteLength);
 }catch(error){console.error('failed',i+1,error.message)}
}
await writeFile(join(root,'manifest.json'),JSON.stringify({created:new Date().toISOString(),dataset:'kimhyeongminkhu/korean-expiry-date-ocr',license:'CC BY-NC-SA 4.0',records},null,2));
console.log('saved',records.length,'of',images.length,'to',root);
