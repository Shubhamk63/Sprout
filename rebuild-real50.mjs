import {readFile,writeFile} from 'node:fs/promises';
const rows=(await readFile('/workspace/scratch/real-50-live.log','utf8')).split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
await writeFile('/workspace/scratch/real-50-full-results.json',JSON.stringify({files:rows.length,rows},null,2));
console.log('rebuilt',rows.length);
