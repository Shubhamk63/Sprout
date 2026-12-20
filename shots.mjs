import {chromium} from "playwright";
const b=await chromium.launch({executablePath:"/usr/bin/chromium"});
const folder="/workspace/screens/";
async function other(name,url){
const p=await b.newPage({viewport:{width:1440,height:940},ignoreHTTPSErrors:true});
await p.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
await p.waitForTimeout(4000);
console.log(name,p.url(),(await p.innerText("body")).slice(0,1800));
await p.screenshot({path:folder+name+'.png',timeout:15000});
}
async function sprout(){
const p=await b.newPage({viewport:{width:1366,height:930}});
await p.goto('http://127.0.0.1:5191',{waitUntil:'networkidle'});
const snap=async name=>{await p.waitForTimeout(350);await p.screenshot({path:folder+'Sprout-'+name+'.png'})};
const click=a=>p.locator('[data-act="'+a+'"]').first().click();
await snap("Overview");await p.locator('.row').filter({hasText:'Fresh milk'}).first().click();await snap("Milk");await click("close");
for(const [k,n] of [[1,'Inventory'],[2,'Recipes'],[4,'Insights'],[3,'Shopping']]){await click('go:'+k);if(k===3){await p.fill('[name=name]','Fresh milk');await p.fill('[name=qty]','800');await p.selectOption('[name=unit]','ml');await p.click('#shop button')}await snap(n)}
await click('go:0');await click('scan');await p.setInputFiles('#file','sample-label.png');await p.waitForSelector('#reading button');await snap('Scan')
}
for(const r of await Promise.allSettled([sprout(),other("NoWaste","https://www.nowasteapp.com/"),other("KitchenPal","https://www.kitchenpalapp.com/")]))if(r.reason)console.log(r.reason.message)
await b.close()
