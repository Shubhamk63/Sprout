import {chromium} from "playwright";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
const server=createServer(async(req,res)=>{
 if(req.url==='/')return res.end('<html></html>');
 if(!['/scanner.js','/vision.js','/sample-label.png'].includes(req.url)){res.writeHead(404);return res.end();}
 res.setHeader("Content-Type",req.url.endsWith("js")?"application/javascript":"image/png");
 res.end(await readFile('.'+req.url));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 const p=await browser.newPage();
 await p.goto('http://127.0.0.1:'+server.address().port);
 console.log(await p.evaluate(async()=>{
 const {visionRead}=await import('/vision.js');
 const img=await createImageBitmap(await (await fetch('/sample-label.png')).blob());
 try{const r=await visionRead(img,null,()=>{});return [r.product,r.options];}
 catch(e){return {error:e.message,secure:isSecureContext,model:typeof globalThis.LanguageModel};}
 }));
}finally{await browser?.close();server.close();}
