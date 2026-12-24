import {readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile),root='/workspace/scratch/sprout-real-expiry-50';
const files=(await readdir(root)).filter(f=>/^\d{2}-\d+\.(?:jpg|png)$/i.test(f)).sort();
const rows=[];
for(const file of files){
 const outputs=[];
 for(const psm of ['6','7','11']){try{const r=await run('tesseract',[join(root,file),'stdout','--psm',psm,'-l','eng'],{maxBuffer:500000});outputs.push({psm,text:r.stdout.trim()});}catch(e){outputs.push({psm,text:e.stdout||''})}}
 rows.push({file,outputs});
}
await writeFile('/workspace/scratch/real-50-reference.json',JSON.stringify(rows,null,2));
console.log('reference OCR complete',rows.length);
