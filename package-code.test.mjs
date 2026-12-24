import assert from 'node:assert/strict';
import {inspectCodes} from './package-code.js';
const gs=text=>({contentType:'GS1',text,format:'DataMatrix'});
const expiry=gs('(01)09506000134352(17)261222');
const other=gs('(01)04006381333931(11)261122');
const ean={format:'EAN-13',text:'4006381333931'};
const link={format:'QRCode',text:'https://id.gs1.org/01/04006381333931?17=261222'};
for(const pair of [[expiry,other],[other,expiry],[expiry,ean],[expiry,link],[link,expiry],[gs(expiry.text+other.text)]]){
  assert.deepEqual(inspectCodes(pair),{multiple:true,options:[]});
}
assert.equal(inspectCodes([ean,other,link]).options.length,1);
assert.deepEqual(inspectCodes([ean,other]),{multiple:false,options:[],gtin:'04006381333931'});
assert.equal(inspectCodes([expiry,expiry]).options.length,1);
assert.equal(inspectCodes([expiry,{...ean,isValid:false}]).options.length,1);
assert.equal(inspectCodes([expiry,gs('(01)09506000134352(17)261223')]).options.length,2);
console.log("11 mixed-code checks passed");
