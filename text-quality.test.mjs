import assert from 'node:assert/strict';
import {readableText,analyseReads} from './scanner.js';
const line=(text,confidence)=>({text,words:[{text,confidence}]});
const data={text:'noisy aggregate',blocks:[{paragraphs:[{lines:[
  line('SHARP CHEDDAR CHEESE',96),line('USE BY 22 DEC 2026',91),
  line('EXP 23 DEC 2026',17),line('x / (',63),line('LOT 1412',85)
]}]}]};
const text=readableText(data);
assert.equal(text,'SHARP CHEDDAR CHEESE\nUSE BY 22 DEC 2026\nLOT 1412');
assert.equal(analyseReads([{text,confidence:90}]).choice.exp,'2026-12-22');
assert.equal(readableText({text:'EXP 25/10/2029'}),'EXP 25/10/2029');
assert.equal(readableText({text:'guess',blocks:[{paragraphs:[{lines:[line('guess',9)]}]}]}),'');
assert.equal(readableText({blocks:[{paragraphs:[{lines:[line('दूध',90)]}]}]}),'दूध');
assert.equal(analyseReads([{text:'Eresh milk\nEXP 25/10/2029',confidence:90}]).nameNeedsCheck,true);
assert.equal(analyseReads([{text:'Fresh milk\nEXP 25/10/2029',confidence:90}]).nameNeedsCheck,false);
console.log('7 text-quality checks passed (synthetic recognition data, not image inference).');
