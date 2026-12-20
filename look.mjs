import { chromium } from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await b.newPage()
p.on('pageerror',console.log)
p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto('http://localhost:5173',{waitUntil:'networkidle'})
for(let width of [1400,390,768]){
 await p.setViewportSize({width,height:960})
 await p.screenshot({path:width+'.jpg',fullPage:true})
}
await b.close()
