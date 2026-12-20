import {chromium} from "playwright";
import assert from "node:assert/strict";
const b=await chromium.launch({executablePath:"/usr/bin/chromium"});
const email="sprout"+Date.now()+"@example.com";
async function user(create) {
 const p=await b.newPage();
 p.setDefaultTimeout(15000);
 p.on("pageerror",e=>console.error(e.message));
 p.on("console",m=>{if(m.type()==="error")console.error(m.text().slice(0,120))});
 await p.goto("http://127.0.0.1:5186/");
 await p.click('[data-act="settings"]');
 await p.click('[data-act="cloud"]');
 await p.fill('#cloud-login [name=email]',email);
 await p.fill('#cloud-login [name=password]',"SproutTest123");
 await p.click(create?'[value=create]':'[value=login]');
 await p.waitForSelector('[data-cloud=logout]');
 await p.click('[data-act=close]');
 await p.waitForFunction(()=>document.querySelector('footer [data-sync]').textContent==="Synced");
 return p;
}
try {
 const a=await user(true);
 console.log("Registration and initial sync passed");
 const c=await user(false);
 console.log("Second browser signed in");
 await a.click('[data-act=add]');
 await a.fill('#edit [name=name]',"Kitchen test");
 await a.fill('#edit [name=exp]',new Date().toISOString().slice(0,10));
 await a.click('#edit button[type=submit]');
 await c.waitForSelector('button.row:has-text("Kitchen test")');
 console.log("Cross-device live inventory passed");
 await c.click('[data-act=alerts]');
 await c.click('[data-act=preview]');
 assert.match(await c.innerText('dialog'),/Kitchen test/);
 await c.click('[data-act=close]');
 await c.click('[data-act=settings]');
 await c.click('[data-act=cloud]');
 await c.click('[data-cloud=logout]');
 await c.waitForSelector('#cloud-login');
 await c.click('[data-act=close]');
 assert.doesNotMatch(await c.innerText('main'),/Kitchen test/);
 console.log("Reminder preview and sign out passed");
} finally {await b.close()}
