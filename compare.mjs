import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
await Promise.all(['KitchenPal','NoWaste'].map(async(name,i)=>{
const p=await b.newPage({viewport:{width:1440,height:940},ignoreHTTPSErrors:true});
await p.goto(i?'https://www.nowasteapp.com/home/':'https://kitchenpalapp.com/en/',{waitUntil:'domcontentloaded',timeout:40000});
if(i)await p.getByText('Decline',{exact:true}).first().click({timeout:5000}).catch(()=>{});
await p.waitForLoadState('load',{timeout:25000}).catch(()=>{});
await p.waitForTimeout(3000);
await p.screenshot({path:'../'+name+'.png'});
console.log(name,await p.evaluate(()=>document.elementFromPoint(720,470).outerHTML.slice(0,130)));
}));
await b.close()
