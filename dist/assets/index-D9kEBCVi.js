var e=Object.defineProperty,t=Object.getOwnPropertyDescriptor,n=Object.getOwnPropertyNames,r=Object.prototype.hasOwnProperty,i=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(e){throw n=[e],e}},a=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),o=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)},s=(i,a,o,s)=>{if(a&&typeof a==`object`||typeof a==`function`)for(let c of n(a))!r.call(i,c)&&c!==o&&(s=t(a,c),e(i,c,{get:s&&s.get&&!s.configurable?s.get:()=>a[c],enumerable:!s||s.enumerable}));return i},c=t=>r.call(t,`module.exports`)?t[`module.exports`]:s(e({},`__esModule`,{value:!0}),t),l=(e=>typeof require<`u`?require:typeof Proxy<`u`?new Proxy(e,{get:(e,t)=>(typeof require<`u`?require:e)[t]}):e)(function(e){if(typeof require<`u`)return require.apply(this,arguments);throw Error('Calling `require` for "'+e+"\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.")});(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function h(e,t,n){let r=`sprout-account-`+t,i=JSON.parse(localStorage.getItem(r)||`null`)||{version:0,dirty:!1},a=!1,o=!0,s,c,l=!1,u=()=>localStorage.setItem(r,JSON.stringify(i)),d=e=>{o&&n.status(e)};function f(e){o&&(l=!1,i.version=e.version,i.dirty=!1,i.kitchen=e.kitchen||n.empty(),u(),n.render(i.kitchen),d(`Synced`))}function p(e){!o||e.version<i.version||(c=e,a||(i.dirty?e.version===i.version?m():(l=!0,d(`Conflict · Open account to choose a copy`)):!i.kitchen||e.version>i.version?f(e):d(`Synced`)))}async function m(){if(!o||a||l||!i.dirty)return;clearTimeout(s),a=!0;let t=i.kitchen;d(`Saving…`);try{let n=await e.writeKitchen(t,i.version);if(!o)return;i.version=n,i.dirty=t!==i.kitchen,u(),d(`Synced`)}catch(e){if(!o)return;d(e.code===`permission-denied`?`Local only · Check Firestore rules`:`Saved locally · Retrying`),s=setTimeout(m,15e3);return}finally{a=!1,o&&c&&c.version>i.version&&p(c)}i.dirty&&m()}n.render(i.kitchen||n.empty()),d(`Connecting…`);let h=e.watchKitchen(p,()=>d(`Local only · Check Firestore rules and reload`));return window.addEventListener(`online`,m),{save(e){let{notify:t,last:n,...r}=e;JSON.stringify(r)!==JSON.stringify(i.kitchen)&&(i.kitchen=structuredClone(r),i.dirty=!0,u(),m())},async resolve(t){if(a)return`A save is in progress. Try again shortly.`;let n=await e.readKitchen();return!o||a?`Kitchen changed. Try again.`:t?i.kitchen?n.version&&!confirm(`Replace the cloud kitchen with this device’s copy?`)?`Canceled.`:(i.version=n.version,i.dirty=!0,l=!1,u(),await m(),i.dirty?`Still pending. Check sync status.`:`Cloud kitchen updated.`):`Wait for the first sync.`:n.kitchen?confirm(`Replace this device’s account kitchen with the cloud copy?`)?(f(n),`Cloud kitchen loaded.`):`Canceled.`:`This account has no saved kitchen yet.`},stop(){o=!1,clearTimeout(s),h(),window.removeEventListener(`online`,m)}}}var g=a(((e,t)=>{var n=function(e){var t=Object.prototype,n=t.hasOwnProperty,r=Object.defineProperty||function(e,t,n){e[t]=n.value},i,a=typeof Symbol==`function`?Symbol:{},o=a.iterator||`@@iterator`,s=a.asyncIterator||`@@asyncIterator`,c=a.toStringTag||`@@toStringTag`;function l(e,t,n){return Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}),e[t]}try{l({},``)}catch{l=function(e,t,n){return e[t]=n}}function u(e,t,n,i){var a=t&&t.prototype instanceof _?t:_,o=Object.create(a.prototype);return r(o,`_invoke`,{value:ee(e,n,new D(i||[]))}),o}e.wrap=u;function d(e,t,n){try{return{type:`normal`,arg:e.call(t,n)}}catch(e){return{type:`throw`,arg:e}}}var f=`suspendedStart`,p=`suspendedYield`,m=`executing`,h=`completed`,g={};function _(){}function v(){}function y(){}var b={};l(b,o,function(){return this});var x=Object.getPrototypeOf,S=x&&x(x(O([])));S&&S!==t&&n.call(S,o)&&(b=S);var C=y.prototype=_.prototype=Object.create(b);v.prototype=y,r(C,`constructor`,{value:y,configurable:!0}),r(y,`constructor`,{value:v,configurable:!0}),v.displayName=l(y,c,`GeneratorFunction`);function w(e){[`next`,`throw`,`return`].forEach(function(t){l(e,t,function(e){return this._invoke(t,e)})})}e.isGeneratorFunction=function(e){var t=typeof e==`function`&&e.constructor;return t?t===v||(t.displayName||t.name)===`GeneratorFunction`:!1},e.mark=function(e){return Object.setPrototypeOf?Object.setPrototypeOf(e,y):(e.__proto__=y,l(e,c,`GeneratorFunction`)),e.prototype=Object.create(C),e},e.awrap=function(e){return{__await:e}};function T(e,t){function i(r,a,o,s){var c=d(e[r],e,a);if(c.type===`throw`)s(c.arg);else{var l=c.arg,u=l.value;return u&&typeof u==`object`&&n.call(u,`__await`)?t.resolve(u.__await).then(function(e){i(`next`,e,o,s)},function(e){i(`throw`,e,o,s)}):t.resolve(u).then(function(e){l.value=e,o(l)},function(e){return i(`throw`,e,o,s)})}}var a;r(this,`_invoke`,{value:function(e,n){function r(){return new t(function(t,r){i(e,n,t,r)})}return a=a?a.then(r,r):r()}})}w(T.prototype),l(T.prototype,s,function(){return this}),e.AsyncIterator=T,e.async=function(t,n,r,i,a){a===void 0&&(a=Promise);var o=new T(u(t,n,r,i),a);return e.isGeneratorFunction(n)?o:o.next().then(function(e){return e.done?e.value:o.next()})};function ee(e,t,n){var r=f;return function(i,a){if(r===m)throw Error(`Generator is already running`);if(r===h){if(i===`throw`)throw a;return k()}for(n.method=i,n.arg=a;;){var o=n.delegate;if(o){var s=te(o,n);if(s){if(s===g)continue;return s}}if(n.method===`next`)n.sent=n._sent=n.arg;else if(n.method===`throw`){if(r===f)throw r=h,n.arg;n.dispatchException(n.arg)}else n.method===`return`&&n.abrupt(`return`,n.arg);r=m;var c=d(e,t,n);if(c.type===`normal`){if(r=n.done?h:p,c.arg===g)continue;return{value:c.arg,done:n.done}}c.type===`throw`&&(r=h,n.method=`throw`,n.arg=c.arg)}}}function te(e,t){var n=t.method,r=e.iterator[n];if(r===i)return t.delegate=null,n===`throw`&&e.iterator.return&&(t.method=`return`,t.arg=i,te(e,t),t.method===`throw`)||n!==`return`&&(t.method=`throw`,t.arg=TypeError(`The iterator does not provide a '`+n+`' method`)),g;var a=d(r,e.iterator,t.arg);if(a.type===`throw`)return t.method=`throw`,t.arg=a.arg,t.delegate=null,g;var o=a.arg;if(!o)return t.method=`throw`,t.arg=TypeError(`iterator result is not an object`),t.delegate=null,g;if(o.done)t[e.resultName]=o.value,t.next=e.nextLoc,t.method!==`return`&&(t.method=`next`,t.arg=i);else return o;return t.delegate=null,g}w(C),l(C,c,`Generator`),l(C,o,function(){return this}),l(C,`toString`,function(){return`[object Generator]`});function ne(e){var t={tryLoc:e[0]};1 in e&&(t.catchLoc=e[1]),2 in e&&(t.finallyLoc=e[2],t.afterLoc=e[3]),this.tryEntries.push(t)}function E(e){var t=e.completion||{};t.type=`normal`,delete t.arg,e.completion=t}function D(e){this.tryEntries=[{tryLoc:`root`}],e.forEach(ne,this),this.reset(!0)}e.keys=function(e){var t=Object(e),n=[];for(var r in t)n.push(r);return n.reverse(),function e(){for(;n.length;){var r=n.pop();if(r in t)return e.value=r,e.done=!1,e}return e.done=!0,e}};function O(e){if(e){var t=e[o];if(t)return t.call(e);if(typeof e.next==`function`)return e;if(!isNaN(e.length)){var r=-1,a=function t(){for(;++r<e.length;)if(n.call(e,r))return t.value=e[r],t.done=!1,t;return t.value=i,t.done=!0,t};return a.next=a}}return{next:k}}e.values=O;function k(){return{value:i,done:!0}}return D.prototype={constructor:D,reset:function(e){if(this.prev=0,this.next=0,this.sent=this._sent=i,this.done=!1,this.delegate=null,this.method=`next`,this.arg=i,this.tryEntries.forEach(E),!e)for(var t in this)t.charAt(0)===`t`&&n.call(this,t)&&!isNaN(+t.slice(1))&&(this[t]=i)},stop:function(){this.done=!0;var e=this.tryEntries[0].completion;if(e.type===`throw`)throw e.arg;return this.rval},dispatchException:function(e){if(this.done)throw e;var t=this;function r(n,r){return s.type=`throw`,s.arg=e,t.next=n,r&&(t.method=`next`,t.arg=i),!!r}for(var a=this.tryEntries.length-1;a>=0;--a){var o=this.tryEntries[a],s=o.completion;if(o.tryLoc===`root`)return r(`end`);if(o.tryLoc<=this.prev){var c=n.call(o,`catchLoc`),l=n.call(o,`finallyLoc`);if(c&&l){if(this.prev<o.catchLoc)return r(o.catchLoc,!0);if(this.prev<o.finallyLoc)return r(o.finallyLoc)}else if(c){if(this.prev<o.catchLoc)return r(o.catchLoc,!0)}else if(l){if(this.prev<o.finallyLoc)return r(o.finallyLoc)}else throw Error(`try statement without catch or finally`)}}},abrupt:function(e,t){for(var r=this.tryEntries.length-1;r>=0;--r){var i=this.tryEntries[r];if(i.tryLoc<=this.prev&&n.call(i,`finallyLoc`)&&this.prev<i.finallyLoc){var a=i;break}}a&&(e===`break`||e===`continue`)&&a.tryLoc<=t&&t<=a.finallyLoc&&(a=null);var o=a?a.completion:{};return o.type=e,o.arg=t,a?(this.method=`next`,this.next=a.finallyLoc,g):this.complete(o)},complete:function(e,t){if(e.type===`throw`)throw e.arg;return e.type===`break`||e.type===`continue`?this.next=e.arg:e.type===`return`?(this.rval=this.arg=e.arg,this.method=`return`,this.next=`end`):e.type===`normal`&&t&&(this.next=t),g},finish:function(e){for(var t=this.tryEntries.length-1;t>=0;--t){var n=this.tryEntries[t];if(n.finallyLoc===e)return this.complete(n.completion,n.afterLoc),E(n),g}},catch:function(e){for(var t=this.tryEntries.length-1;t>=0;--t){var n=this.tryEntries[t];if(n.tryLoc===e){var r=n.completion;if(r.type===`throw`){var i=r.arg;E(n)}return i}}throw Error(`illegal catch attempt`)},delegateYield:function(e,t,n){return this.delegate={iterator:O(e),resultName:t,nextLoc:n},this.method===`next`&&(this.arg=i),g}},e}(typeof t==`object`?t.exports:{});try{regeneratorRuntime=n}catch{typeof globalThis==`object`?globalThis.regeneratorRuntime=n:Function(`r`,`regeneratorRuntime = r`)(n)}})),_=a(((e,t)=>{t.exports=(e,t)=>`${e}-${t}-${Math.random().toString(16).slice(3,8)}`})),v=a(((e,t)=>{var n=_(),r=0;t.exports=({id:e,action:t,payload:i={}})=>{let a=e;return a===void 0&&(a=n(`Job`,r),r+=1),{id:a,action:t,payload:i}}})),y=a(((e,t,n)=>{var r=!1;e.logging=r,e.setLogging=e=>{r=e},e.log=(...e)=>r?console.log.apply(n,e):null})),b=a(((e,t,n)=>{var r=v(),{log:i}=y(),a=_(),o=0;t.exports=()=>{let e=a(`Scheduler`,o),t={},s={},c=[];o+=1;let l=()=>c.length,u=()=>Object.keys(t).length,d=()=>{if(c.length!==0){let e=Object.keys(t);for(let n=0;n<e.length;n+=1)if(s[e[n]]===void 0){c[0](t[e[n]]);break}}},f=(t,a)=>new Promise((o,l)=>{let u=r({action:t,payload:a});c.push(async e=>{c.shift(),s[e.id]=u;try{o(await e[t].apply(n,[...a,u.id]))}catch(e){l(e)}finally{delete s[e.id],d()}}),i(`[${e}]: Add ${u.id} to JobQueue`),i(`[${e}]: JobQueue length=${c.length}`),d()});return{addWorker:n=>(t[n.id]=n,i(`[${e}]: Add ${n.id}`),i(`[${e}]: Number of workers=${u()}`),d(),n.id),addJob:async(t,...n)=>{if(u()===0)throw Error(`[${e}]: You need to have at least one worker before adding jobs`);return f(t,n)},terminate:async()=>{Object.keys(t).forEach(async e=>{await t[e].terminate()}),c=[]},getQueueLen:l,getNumWorkers:u}}})),x=a(((e,t)=>{t.exports=e=>{let t={};return typeof WorkerGlobalScope<`u`?t.type=`webworker`:typeof document==`object`?t.type=`browser`:typeof process==`object`&&typeof l==`function`&&(t.type=`node`),e===void 0?t:t[e]}})),S=a(((e,t)=>{var n=x()(`type`)===`browser`?e=>new URL(e,window.location.href).href:e=>e;t.exports=e=>{let t={...e};return[`corePath`,`workerPath`,`langPath`].forEach(r=>{e[r]&&(t[r]=n(t[r]))}),t}})),C=a(((e,t)=>{t.exports={TESSERACT_ONLY:0,LSTM_ONLY:1,TESSERACT_LSTM_COMBINED:2,DEFAULT:3}})),w=o({author:()=>``,browser:()=>ie,bugs:()=>ue,collective:()=>et,contributors:()=>ae,default:()=>tt,dependencies:()=>A,description:()=>te,devDependencies:()=>se,homepage:()=>de,jsdelivr:()=>k,license:()=>oe,main:()=>ne,name:()=>T,overrides:()=>ce,repository:()=>le,scripts:()=>re,type:()=>E,types:()=>D,unpkg:()=>O,version:()=>ee}),T,ee,te,ne,E,D,O,k,re,ie,ae,oe,se,A,ce,le,ue,de,et,tt,nt=i((()=>{T=`tesseract.js`,ee=`7.0.0`,te=`Pure Javascript Multilingual OCR`,ne=`src/index.js`,E=`commonjs`,D=`src/index.d.ts`,k=O=`dist/tesseract.min.js`,re={start:`node scripts/server.js`,build:`rimraf dist && webpack --config scripts/webpack.config.prod.js && rollup -c scripts/rollup.esm.mjs`,"profile:tesseract":`webpack-bundle-analyzer dist/tesseract-stats.json`,"profile:worker":`webpack-bundle-analyzer dist/worker-stats.json`,prepublishOnly:`npm run build`,wait:`rimraf dist && wait-on http://localhost:3000/dist/tesseract.min.js`,test:`npm-run-all -p -r start test:all`,"test:all":`npm-run-all wait test:browser test:node:all`,"test:browser":`karma start karma.conf.js`,"test:node":`nyc mocha --exit --bail --require ./scripts/test-helper.mjs`,"test:node:all":`npm run test:node -- ./tests/*.test.mjs`,lint:`eslint src`,"lint:fix":`eslint --fix src`,postinstall:`opencollective-postinstall || true`},ie={"./src/worker/node/index.js":`./src/worker/browser/index.js`},ae=[`jeromewu`],oe=`Apache-2.0`,se={"@babel/core":`^7.21.4`,"@babel/eslint-parser":`^7.21.3`,"@babel/preset-env":`^7.21.4`,"@rollup/plugin-commonjs":`^24.1.0`,acorn:`^8.8.2`,"babel-loader":`^9.1.2`,buffer:`^6.0.3`,cors:`^2.8.5`,eslint:`^7.32.0`,"eslint-config-airbnb-base":`^14.2.1`,"eslint-plugin-import":`^2.27.5`,"expect.js":`^0.3.1`,express:`^4.18.2`,mocha:`^10.2.0`,"npm-run-all":`^4.1.5`,karma:`^6.4.2`,"karma-chrome-launcher":`^3.2.0`,"karma-firefox-launcher":`^2.1.2`,"karma-mocha":`^2.0.1`,"karma-webpack":`^5.0.0`,nyc:`^15.1.0`,rimraf:`^5.0.0`,rollup:`^3.20.7`,"wait-on":`^7.0.1`,webpack:`^5.79.0`,"webpack-bundle-analyzer":`^4.8.0`,"webpack-cli":`^5.0.1`,"webpack-dev-middleware":`^6.0.2`,"rollup-plugin-sourcemaps":`^0.6.3`},A={"bmp-js":`^0.1.0`,"idb-keyval":`^6.2.0`,"is-url":`^1.2.4`,"node-fetch":`^2.6.9`,"opencollective-postinstall":`^2.0.3`,"regenerator-runtime":`^0.13.3`,"tesseract.js-core":`^7.0.0`,"wasm-feature-detect":`^1.8.0`,zlibjs:`^0.3.1`},ce={"@rollup/pluginutils":`^5.0.2`},le={type:`git`,url:`https://github.com/naptha/tesseract.js.git`},ue={url:`https://github.com/naptha/tesseract.js/issues`},de=`https://github.com/naptha/tesseract.js`,et={type:`opencollective`,url:`https://opencollective.com/tesseractjs`},tt={name:T,version:ee,description:te,main:ne,type:E,types:D,unpkg:O,jsdelivr:k,scripts:re,browser:ie,author:``,contributors:ae,license:oe,devDependencies:se,dependencies:A,overrides:ce,repository:le,bugs:ue,homepage:de,collective:et}})),rt=a(((e,t)=>{t.exports={workerBlobURL:!0,logger:()=>{}}})),it=a(((e,t)=>{var n=(nt(),c(w).default).version;t.exports={...rt(),workerPath:`https://cdn.jsdelivr.net/npm/tesseract.js@v${n}/dist/worker.min.js`}})),at=a(((e,t)=>{t.exports=({workerPath:e,workerBlobURL:t})=>{let n;if(Blob&&URL&&t){let t=new Blob([`importScripts("${e}");`],{type:`application/javascript`});n=new Worker(URL.createObjectURL(t))}else n=new Worker(e);return n}})),ot=a(((e,t)=>{t.exports=e=>{e.terminate()}})),st=a(((e,t)=>{t.exports=(e,t)=>{e.onmessage=({data:e})=>{t(e)}}})),ct=a(((e,t)=>{t.exports=async(e,t)=>{e.postMessage(t)}})),lt=a(((e,t)=>{var n=e=>new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{t(r.result)},r.onerror=({target:{error:{code:e}}})=>{n(Error(`File could not be read! Code=${e}`))},r.readAsArrayBuffer(e)}),r=async e=>{let t=e;return e===void 0?`undefined`:(typeof e==`string`?t=/data:image\/([a-zA-Z]*);base64,([^"]*)/.test(e)?atob(e.split(`,`)[1]).split(``).map(e=>e.charCodeAt(0)):await(await fetch(e)).arrayBuffer():typeof HTMLElement<`u`&&e instanceof HTMLElement?(e.tagName===`IMG`&&(t=await r(e.src)),e.tagName===`VIDEO`&&(t=await r(e.poster)),e.tagName===`CANVAS`&&await new Promise(r=>{e.toBlob(async e=>{t=await n(e),r()})})):typeof OffscreenCanvas<`u`&&e instanceof OffscreenCanvas?t=await n(await e.convertToBlob()):(e instanceof File||e instanceof Blob)&&(t=await n(e)),new Uint8Array(t))};t.exports=r})),ut=a(((e,t)=>{t.exports={defaultOptions:it(),spawnWorker:at(),terminateWorker:ot(),onMessage:st(),send:ct(),loadImage:lt()}})),dt=a(((e,t)=>{var n=S(),r=v(),{log:i}=y(),a=_(),o=C(),{defaultOptions:s,spawnWorker:c,terminateWorker:l,onMessage:u,loadImage:d,send:f}=ut(),p=0;t.exports=async(e=`eng`,t=o.LSTM_ONLY,m={},h={})=>{let g=a(`Worker`,p),{logger:_,errorHandler:v,...y}=n({...s,...m}),b={},x=typeof e==`string`?e.split(`+`):e,S=t,C=h,w=[o.DEFAULT,o.LSTM_ONLY].includes(t)&&!y.legacyCore,T,ee,te=new Promise((e,t)=>{ee=e,T=t}),ne=e=>{T(e.message)},E=c(y);E.onerror=ne,p+=1;let D=({id:e,action:t,payload:n})=>new Promise((r,a)=>{i(`[${g}]: Start ${e}, action=${t}`);let o=`${t}-${e}`;b[o]={resolve:r,reject:a},f(E,{workerId:g,jobId:e,action:t,payload:n})}),O=()=>console.warn("`load` is depreciated and should be removed from code (workers now come pre-loaded)"),k=e=>D(r({id:e,action:`load`,payload:{options:{lstmOnly:w,corePath:y.corePath,logging:y.logging}}})),re=(e,t,n)=>D(r({id:n,action:`FS`,payload:{method:`writeFile`,args:[e,t]}})),ie=(e,t)=>D(r({id:t,action:`FS`,payload:{method:`readFile`,args:[e,{encoding:`utf8`}]}})),ae=(e,t)=>D(r({id:t,action:`FS`,payload:{method:`unlink`,args:[e]}})),oe=(e,t,n)=>D(r({id:n,action:`FS`,payload:{method:e,args:t}})),se=(e,t)=>D(r({id:t,action:`loadLanguage`,payload:{langs:e,options:{langPath:y.langPath,dataPath:y.dataPath,cachePath:y.cachePath,cacheMethod:y.cacheMethod,gzip:y.gzip,lstmOnly:[o.DEFAULT,o.LSTM_ONLY].includes(S)&&!y.legacyLang}}})),A=(e,t,n,i)=>D(r({id:i,action:`initialize`,payload:{langs:e,oem:t,config:n}})),ce=(e=`eng`,t,n,r)=>{if(w&&[o.TESSERACT_ONLY,o.TESSERACT_LSTM_COMBINED].includes(t))throw Error(`Legacy model requested but code missing.`);let i=t||S;S=i;let a=n||C;C=a;let s=(typeof e==`string`?e.split(`+`):e).filter(e=>!x.includes(e));return x.push(...s),s.length>0?se(s,r).then(()=>A(e,i,a,r)):A(e,i,a,r)},le=(e={},t)=>D(r({id:t,action:`setParameters`,payload:{params:e}})),ue=async(e,t={},n={text:!0},i)=>D(r({id:i,action:`recognize`,payload:{image:await d(e),options:t,output:n}})),de=async(e,t)=>{if(w)throw Error("`worker.detect` requires Legacy model, which was not loaded.");return D(r({id:t,action:`detect`,payload:{image:await d(e)}}))},et=async()=>(E!==null&&(l(E),E=null),Promise.resolve());u(E,({workerId:e,jobId:t,status:n,action:r,data:a})=>{let o=`${r}-${t}`;if(n===`resolve`)i(`[${e}]: Complete ${t}`),b[o].resolve({jobId:t,data:a}),delete b[o];else if(n===`reject`){if(b[o].reject(a),delete b[o],r===`load`&&T(a),v)v(a);else throw Error(a)}else n===`progress`&&_({...a,userJobId:t})});let tt={id:g,worker:E,load:O,writeText:re,readText:ie,removeFile:ae,FS:oe,reinitialize:ce,setParameters:le,recognize:ue,detect:de,terminate:et};return k().then(()=>se(e)).then(()=>A(e,t,h)).then(()=>ee(tt)).catch(()=>{}),te}})),en=a(((e,t)=>{var n=dt();t.exports={recognize:async(e,t,r)=>{let i=await n(t,1,r);return i.recognize(e).finally(async()=>{await i.terminate()})},detect:async(e,t)=>{let r=await n(`osd`,0,t);return r.detect(e).finally(async()=>{await r.terminate()})}}})),tn=a(((e,t)=>{t.exports={AFR:`afr`,AMH:`amh`,ARA:`ara`,ASM:`asm`,AZE:`aze`,AZE_CYRL:`aze_cyrl`,BEL:`bel`,BEN:`ben`,BOD:`bod`,BOS:`bos`,BUL:`bul`,CAT:`cat`,CEB:`ceb`,CES:`ces`,CHI_SIM:`chi_sim`,CHI_TRA:`chi_tra`,CHR:`chr`,CYM:`cym`,DAN:`dan`,DEU:`deu`,DZO:`dzo`,ELL:`ell`,ENG:`eng`,ENM:`enm`,EPO:`epo`,EST:`est`,EUS:`eus`,FAS:`fas`,FIN:`fin`,FRA:`fra`,FRK:`frk`,FRM:`frm`,GLE:`gle`,GLG:`glg`,GRC:`grc`,GUJ:`guj`,HAT:`hat`,HEB:`heb`,HIN:`hin`,HRV:`hrv`,HUN:`hun`,IKU:`iku`,IND:`ind`,ISL:`isl`,ITA:`ita`,ITA_OLD:`ita_old`,JAV:`jav`,JPN:`jpn`,KAN:`kan`,KAT:`kat`,KAT_OLD:`kat_old`,KAZ:`kaz`,KHM:`khm`,KIR:`kir`,KOR:`kor`,KUR:`kur`,LAO:`lao`,LAT:`lat`,LAV:`lav`,LIT:`lit`,MAL:`mal`,MAR:`mar`,MKD:`mkd`,MLT:`mlt`,MSA:`msa`,MYA:`mya`,NEP:`nep`,NLD:`nld`,NOR:`nor`,ORI:`ori`,PAN:`pan`,POL:`pol`,POR:`por`,PUS:`pus`,RON:`ron`,RUS:`rus`,SAN:`san`,SIN:`sin`,SLK:`slk`,SLV:`slv`,SPA:`spa`,SPA_OLD:`spa_old`,SQI:`sqi`,SRP:`srp`,SRP_LATN:`srp_latn`,SWA:`swa`,SWE:`swe`,SYR:`syr`,TAM:`tam`,TEL:`tel`,TGK:`tgk`,TGL:`tgl`,THA:`tha`,TIR:`tir`,TUR:`tur`,UIG:`uig`,UKR:`ukr`,URD:`urd`,UZB:`uzb`,UZB_CYRL:`uzb_cyrl`,VIE:`vie`,YID:`yid`}})),nn=a(((e,t)=>{t.exports={OSD_ONLY:`0`,AUTO_OSD:`1`,AUTO_ONLY:`2`,AUTO:`3`,SINGLE_COLUMN:`4`,SINGLE_BLOCK_VERT_TEXT:`5`,SINGLE_BLOCK:`6`,SINGLE_LINE:`7`,SINGLE_WORD:`8`,CIRCLE_WORD:`9`,SINGLE_CHAR:`10`,SPARSE_TEXT:`11`,SPARSE_TEXT_OSD:`12`,RAW_LINE:`13`}})),rn=a(((e,t)=>{g();var n=b(),r=dt(),i=en(),a=tn(),o=C(),s=nn(),{setLogging:c}=y();t.exports={languages:a,OEM:o,PSM:s,createScheduler:n,createWorker:r,setLogging:c,...i}}))(),an={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`},on=([e,t,n])=>{let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);return Object.keys(t).forEach(e=>{r.setAttribute(e,String(t[e]))}),n?.length&&n.forEach(e=>{let t=on(e);r.appendChild(t)}),r},sn=(e,t={})=>on([`svg`,{...an,...t},e]),cn=(...e)=>{let t=new Set;for(let n of e)if(typeof n==`string`)for(let e of n.split(/\s+/))e&&t.add(e);return[...t].join(` `)},ln=e=>{if(typeof e!=`object`||!e)return!1;for(let t in e)if(Object.prototype.hasOwnProperty.call(e,t)&&(t.startsWith(`aria-`)||t===`role`||t===`title`)&&e[t]!=null)return!0;return!1},un=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},dn=e=>{let t=un(e);return t.charAt(0).toUpperCase()+t.slice(1)},er=e=>Array.from(e.attributes).reduce((e,t)=>(e[t.name]=t.value,e),{}),tr=e=>typeof e==`string`?e.split(` `).filter(Boolean):!e||!e.class?[]:e.class&&typeof e.class==`string`?e.class.split(` `).filter(Boolean):e.class&&Array.isArray(e.class)?e.class.filter(Boolean):[],nr=(e,{nameAttr:t,icons:n,attrs:r})=>{let i=e.getAttribute(t);if(i==null)return;let a=n[dn(i)];if(!a)return console.warn(`${e.outerHTML} icon name was not found in the provided icons object.`);let o=er(e),s=ln(o)||ln(r)?{}:{"aria-hidden":`true`},c={...an,"data-lucide":i,...s,...r,...o},l=tr(o),u=tr(r),d=cn(`lucide`,`lucide-${i}`,...l,...u);d&&Object.assign(c,{class:d});let f=sn(a,c);return e.parentNode?.replaceChild(f,e)},rr=[[`path`,{d:`M5 12h14`}],[`path`,{d:`m12 5 7 7-7 7`}]],ir=[[`path`,{d:`M7 7h10v10`}],[`path`,{d:`M7 17 17 7`}]],ar=[[`path`,{d:`M10.268 21a2 2 0 0 0 3.464 0`}],[`path`,{d:`M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326`}]],or=[[`path`,{d:`M12 5v16`}],[`path`,{d:`M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z`}]],sr=[[`path`,{d:`M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z`}]],cr=[[`path`,{d:`M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z`}],[`circle`,{cx:`12`,cy:`13`,r:`3`}]],lr=[[`path`,{d:`M12 16v5`}],[`path`,{d:`M16 14.639V21`}],[`path`,{d:`M20 10.656V21`}],[`path`,{d:`m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15`}],[`path`,{d:`M4 18.463V21`}],[`path`,{d:`M8 14.656V21`}]],ur=[[`path`,{d:`M20 6 9 17l-5-5`}]],dr=[[`path`,{d:`M10 11v5`}],[`path`,{d:`M14 11v5`}],[`path`,{d:`M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 0 1 7.52 4.034a1.53 1.53 0 0 0 1.367-.547 4 4 0 0 1 6.225 0 1.53 1.53 0 0 0 1.367.547 4 4 0 0 1 2.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z`}],[`path`,{d:`M6 16h12`}]],ei=[[`path`,{d:`m6 9 6 6 6-6`}]],ti=[[`path`,{d:`m15 18-6-6 6-6`}]],ni=[[`path`,{d:`m9 18 6-6-6-6`}]],ri=[[`circle`,{cx:`12`,cy:`12`,r:`10`}],[`path`,{d:`M12 6v6h4`}]],ii=[[`path`,{d:`m14 20-8-8h4c5.333 0 5.333-8 0-8`}],[`path`,{d:`M6 4h12`}],[`path`,{d:`M6 8h12`}]],ai=[[`rect`,{width:`7`,height:`9`,x:`3`,y:`3`,rx:`1`}],[`rect`,{width:`7`,height:`5`,x:`14`,y:`3`,rx:`1`}],[`rect`,{width:`7`,height:`9`,x:`14`,y:`12`,rx:`1`}],[`rect`,{width:`7`,height:`5`,x:`3`,y:`16`,rx:`1`}]],oi=[[`path`,{d:`M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20`}],[`path`,{d:`M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13`}]],si=[[`path`,{d:`M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5`}],[`path`,{d:`M9 18h6`}],[`path`,{d:`M10 22h4`}]],ci=[[`path`,{d:`M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z`}],[`path`,{d:`M12 22V12`}],[`polyline`,{points:`3.29 7 12 12 20.71 7`}],[`path`,{d:`m7.5 4.27 9 5.15`}]],li=[[`path`,{d:`M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z`}],[`path`,{d:`m15 5 4 4`}]],ui=[[`path`,{d:`M5 12h14`}],[`path`,{d:`M12 5v14`}]],di=[[`path`,{d:`M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z`}],[`path`,{d:`M5 10h14`}],[`path`,{d:`M15 7v6`}]],ea=[[`path`,{d:`M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8`}],[`path`,{d:`M3 3v5h5`}],[`path`,{d:`M12 7v5l4 2`}]],ta=[[`path`,{d:`M3 7V5a2 2 0 0 1 2-2h2`}],[`path`,{d:`M17 3h2a2 2 0 0 1 2 2v2`}],[`path`,{d:`M21 17v2a2 2 0 0 1-2 2h-2`}],[`path`,{d:`M7 21H5a2 2 0 0 1-2-2v-2`}],[`path`,{d:`M7 12h10`}]],na=[[`path`,{d:`m21 21-4.34-4.34`}],[`circle`,{cx:`11`,cy:`11`,r:`8`}]],ra=[[`path`,{d:`M14 17H5`}],[`path`,{d:`M19 7h-9`}],[`circle`,{cx:`17`,cy:`17`,r:`3`}],[`circle`,{cx:`7`,cy:`7`,r:`3`}]],ia=[[`path`,{d:`m15 11-1 9`}],[`path`,{d:`m19 11-4-7`}],[`path`,{d:`M2 11h20`}],[`path`,{d:`m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4`}],[`path`,{d:`M4.5 15.5h15`}],[`path`,{d:`m5 11 4-7`}],[`path`,{d:`m9 11 1 9`}]],aa=[[`circle`,{cx:`12`,cy:`12`,r:`4`}],[`path`,{d:`M12 2v2`}],[`path`,{d:`M12 20v2`}],[`path`,{d:`m4.93 4.93 1.41 1.41`}],[`path`,{d:`m17.66 17.66 1.41 1.41`}],[`path`,{d:`M2 12h2`}],[`path`,{d:`M20 12h2`}],[`path`,{d:`m6.34 17.66-1.41 1.41`}],[`path`,{d:`m19.07 4.93-1.41 1.41`}]],oa=[[`path`,{d:`M10 11v6`}],[`path`,{d:`M14 11v6`}],[`path`,{d:`M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6`}],[`path`,{d:`M3 6h18`}],[`path`,{d:`M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2`}]],sa=[[`path`,{d:`m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`}],[`path`,{d:`M12 9v4`}],[`path`,{d:`M12 17h.01`}]],ca=[[`path`,{d:`M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2`}],[`path`,{d:`M16 3.128a4 4 0 0 1 0 7.744`}],[`path`,{d:`M22 21v-2a4 4 0 0 0-3-3.87`}],[`circle`,{cx:`9`,cy:`7`,r:`4`}]],la=[[`path`,{d:`M18 6 6 18`}],[`path`,{d:`m6 6 12 12`}]],ua=({icons:e={},nameAttr:t=`data-lucide`,attrs:n={},root:r=document,inTemplates:i}={})=>{if(!Object.values(e).length)throw Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(r===void 0)throw Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${t}]`)).forEach(r=>nr(r,{nameAttr:t,icons:e,attrs:n})),i&&Array.from(r.querySelectorAll(`template`)).forEach(r=>ua({icons:e,nameAttr:t,attrs:n,root:r.content,inTemplates:i})),t===`data-lucide`){let t=r.querySelectorAll(`[icon-name]`);t.length>0&&(console.warn(`[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide`),Array.from(t).forEach(t=>nr(t,{nameAttr:`icon-name`,icons:e,attrs:n})))}},da=[`Spinach`,`Milk`,`Tomato`,`Bread`,`Avocado`,`Paneer`,`Carrot`,`Egg`,`Banana`,`Yogurt`,`Pasta`,`Broccoli`,`Apple`,`Lemon`,`Grains`],eo=[`Keep dry in a lined container in the fridge. Wash just before eating.`,`Keep chilled on an inside shelf. Close the cap promptly after pouring.`,`Ripen at room temperature. Refrigerate cut tomatoes promptly in a covered container.`,`Keep tightly wrapped and freeze extra slices. Discard the whole loaf if mould appears.`,`Ripen on the counter and refrigerate when ripe. Cover and chill cut halves.`,`Keep refrigerated in a sealed container and check the after-opening instructions.`,`Remove green tops and refrigerate in the vegetable drawer.`,`Keep refrigerated in the original carton, away from the fridge door.`,`Keep away from other fruit to slow ripening. Peel and freeze ripe extras.`,`Refrigerate promptly and use a clean spoon each time.`,`Store dry pasta in a sealed jar in a cool cupboard. Refrigerate cooked pasta promptly.`,`Refrigerate unwashed in a loosely closed bag. Keep away from ripening apples.`,`Keep in the fridge away from leafy greens to slow ripening.`,`Keep whole lemons in the fridge. Cover and chill cut halves.`,`Keep dry grains in airtight containers away from heat and moisture.`],to=[`Produce`,`Dairy`,`Produce`,`Bakery`,`Produce`,`Dairy`,`Produce`,`Other`,`Produce`,`Dairy`,`Pantry`,`Produce`,`Produce`,`Produce`,`Pantry`],no=[`Fridge`,`Pantry`,`Freezer`,`Counter`,`Other`],ro=[`Use-by`,`Best-before`,`Personal reminder`,`Unknown`],io=[`g`,`kg`,`ml`,`L`,`pcs`,`slices`,`packs`],ao=[[`Creamy Spinach & Tomato Pasta`,20,[0,1,2,10],`180 g penne, 100 g spinach, 150 g cherry tomatoes, 120 ml milk, 1 tsp flour, 1 tbsp olive oil, 2 garlic cloves, parmesan, salt and pepper.`,[`Boil penne in salted water according to the packet. Drain and reserve a little pasta water.`,`Sauté chopped garlic and halved tomatoes in oil for 3 minutes. Stir in flour for a minute.`,`Slowly stir in milk. Simmer until thickened, then wilt the spinach in the sauce.`,`Toss in pasta, loosen with pasta water and finish with parmesan and pepper.`]],[`Palak Paneer`,30,[0,5],`250 g spinach, 200 g paneer, 1 onion, 2 garlic cloves, 1 tsp cumin, ½ tsp garam masala, 1 tbsp oil, 2 tbsp cream and salt.`,[`Blanch washed spinach in boiling water for 2 minutes. Cool and blend with a little water.`,`Heat oil, toast cumin and soften chopped onion and garlic. Stir in the spinach and spices.`,`Add cubed paneer and salt. Simmer for 5 minutes until hot throughout. Swirl in cream.`]],[`Tomato Avocado Toast`,10,[3,4,2,13],`4 bread slices, 1 ripe avocado, 2 tomatoes, ½ lemon, olive oil, herbs, pepper and salt.`,[`Toast the bread until golden. Wash and slice the tomatoes.`,`Mash avocado with lemon juice, salt and pepper. Spread over the toast.`,`Top with tomatoes, herbs and a drizzle of olive oil. Serve immediately.`]],[`Lemon Vegetable Poha`,15,[6,13],`1½ cups thick poha, 1 chopped carrot, ½ cup peas, ½ lemon, 2 tbsp peanuts, ½ tsp each mustard seeds and turmeric, 1 tbsp oil, coriander and salt.`,[`Rinse poha briefly and drain. Set aside to soften.`,`Heat oil, pop the mustard seeds and toast peanuts. Add carrot and peas and cook until tender.`,`Stir in turmeric, salt and poha. Cover and steam until hot, about 3 minutes. Finish with lemon and coriander.`]]];function j(e=0,t){let n=t?new Date(t+`T12:00:00`):new Date;return n.setDate(n.getDate()+e),[n.getFullYear(),String(n.getMonth()+1).padStart(2,`0`),String(n.getDate()).padStart(2,`0`)].join(`-`)}function oo(e){return[e.exp,e.open&&+e.after?j(+e.after,e.open):``].filter(Boolean).sort()[0]}var M=e=>oo(e)?(Date.parse(oo(e))-Date.parse(j()))/864e5:1/0,so=()=>crypto.getRandomValues(new Uint32Array(4)).join(`-`);function co(e){let t={name:e?`Shubham`:``,house:e?`Shubham’s kitchen`:`My kitchen`,role:`Home cook`,items:[],log:[],list:[],saved:[]};return e&&(t.items=[[`Baby spinach`,150,0,0,45,70],[`Fresh milk`,500,2,1,32,200],[`Cherry tomatoes`,250,0,2,65,60],[`Whole wheat bread`,6,5,3,35,2],[`Avocado`,2,4,5,130],[`Paneer`,200,0,6,90],[`Carrots`,400,0,8,32],[`Eggs`,6,4,10,48],[`Bananas`,4,4,4,28],[`Greek yogurt`,300,0,7,95],[`Penne pasta`,500,0,80,130],[`Lemons`,3,4,12,15]].map(([e,t,n,r,i,a],o)=>({id:so(),name:e,qty:t,unit:io[n],exp:j(o===1?4:r),type:o===1||o===5?`Use-by`:[3,9,10].includes(o)?`Best-before`:`Personal reminder`,open:o===1?j(-1):``,after:o===1?2:``,rate:a||``,price:i,place:[3,10].includes(o)?`Pantry`:[4,8].includes(o)?`Counter`:`Fridge`,kind:to[o===11?13:o],notes:``})),t.log=[0,1,1,2,3,5,6,7,8,9,10,11,1,2,0].map((e,n)=>({...t.items[e],id:so(),when:j(-1-Math.floor(n/2)),waste:n===3||n===14}))),t}var lo=`modulepreload`,uo=function(e){return`/`+e},es={},ts={},ns=function(e){return e.pathname.endsWith(`.css`)},rs=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},is=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=uo(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=ns(i);return rs(es,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?ts[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:lo,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete ts[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(ts[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},as=()=>ua({icons:{LayoutDashboard:ai,Refrigerator:di,ChefHat:dr,ShoppingBasket:ia,ChartNoAxesCombined:lr,Bell:ar,ChevronDown:ei,Sun:aa,Plus:ui,ScanLine:ta,Package:ci,Clock3:ri,IndianRupee:ii,Leaf:oi,ArrowRight:rr,ChevronRight:ni,ChevronLeft:ti,Bookmark:sr,Users:ca,Check:ur,X:la,Search:na,Trash2:oa,Pencil:li,Lightbulb:si,Camera:cr,BookOpen:or,TriangleAlert:sa,History:ea,Settings2:ra,ArrowUpRight:ir}}),N=e=>document.querySelector(e),P=N(`dialog`),os=N(`main`),F=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),I=(e,t=19)=>`<i data-lucide="${e}" width="${t}" height="${t}"></i>`,L=(e,t,n=``,r=`btn`,i=``)=>`<button type="button" class="${r}" data-act="${e}" ${i?`aria-label="`+i+`" title="`+i+`"`:``}>${n?I(n):``}${t}</button>`,R=(e,t,n,r=`round`)=>L(e,``,t,r,n),ss=(e,t)=>L(e,t+I(`arrow-right`,16),``,`link`),cs=e=>`₹`+Math.round(e).toLocaleString(`en-IN`),z=e=>+Number(e).toFixed(2),ls=e=>z(e.qty)+` `+F(e.unit),us=(e,t=`price`)=>e.reduce((e,n)=>e+Number(n[t]),0),B=e=>e?new Date(e+`T12:00:00`).toLocaleDateString(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`}):`No date`,ds=(e,t)=>RegExp(`\\b`+da[t]+`(es|s)?\\b`,`i`).test(e)||[/\bpalak\b/i,,,,,,,,,/\b(curd|yoghurt|dahi)\b/i,/\bpenne\b/i][t]?.test(e),ec=e=>da.findIndex((t,n)=>ds(e,n)),V=e=>{let t=ec(e);return t<0&&(t=15),`<span class="food" style="background-position:${t%4*100/3}% ${Math.floor(t/4)*100/3}%"></span>`},tc=e=>`<div class="photo" style="background-position:${e%2*100}% ${Math.floor(e/2)*100}%"></div>`,H=e=>`<div class="empty">${I(`leaf`,30)}${e}</div>`,U=localStorage.mode!==`personal`,W,nc=0,rc=``,G=`All items`,K=`All`,ic,ac=j(),q=location.protocol!==`file:`&&!window.ocrAssets,oc,J,sc,cc=``;function lc(e){cc=e,document.querySelectorAll(`[data-sync]`).forEach(t=>t.textContent=e)}var uc=()=>U?`sprout-demo`:`sprout-personal`;function dc(){J&&!U?W=sc:(W=JSON.parse(localStorage.getItem(uc())||`null`)||co(U),localStorage.setItem(uc(),JSON.stringify(W)))}function el(){J&&!U?(sc=W,oc.save(W)):localStorage.setItem(uc(),JSON.stringify(W))}q?(W=co(!1),U=!1):dc();var tl=[`Overview`,`Inventory`,`Recipes`,`Shopping`,`Insights`,`Storage`],nl=[`layout-dashboard`,`refrigerator`,`chef-hat`,`shopping-basket`,`chart-no-axes-combined`,`book-open`],rl=()=>Math.max(0,tl.indexOf(location.hash.slice(1)));function il(e){P.close(),G=`All items`,rc=``,K=`All`,nc=0,rl()===e?Q():location.hash=tl[e],window.scrollTo(0,0)}window.onhashchange=()=>{P.close(),[2,5].includes(rl())&&(K=`All`),Q(),window.scrollTo(0,0)};function Y(e){P.open?P.append(N(`#toast`)):document.body.append(N(`#toast`)),N(`#toast`).textContent=e,clearTimeout(ic),ic=setTimeout(()=>N(`#toast`).textContent=``,3300)}function X(e,t,n=!1){document.body.append(N(`#toast`)),P.className=n?`wide`:``,P.innerHTML=`<div class="between"><h2>${e}</h2>${R(`close`,`x`,`Close`)}</div>${t}`,as(),P.open||P.showModal(),P.scrollTop=0}function Z(e){el(),P.close(),Q(),Y(e),df()}var al=()=>[...W.items].sort((e,t)=>M(e)-M(t)),ol=()=>al().filter(e=>M(e)<=3&&M(e)>=0),sl=()=>al().filter(e=>M(e)<0),cl=()=>[...sl(),...ol()],ll=()=>W.log.filter(e=>!e.waste),ul=()=>W.log.length?Math.round(100*ll().length/W.log.length)+`%`:`—`;function dl(e){let t=M(e);return`<span class="badge ${t<=0?`red`:t<=3?`orange`:``}">${t<0?`Date passed`:t===0?`Today`:t===1?`Tomorrow`:isFinite(t)?t+` days`:`No date`}</span>`}function eu(e,t=!1){return`<button class="row" data-act="item:${e.id}">${V(e.name)}<span class="grow"><strong>${F(e.name)}</strong><small>${ls(e)} <em>·</em> ${F(e.place)}${t?` · `+F(e.kind):``}</small></span>${t?`<span class="extra">${F(e.type)}<small>${B(e.exp)}</small></span>`:``}${dl(e)}${I(`chevron-right`,18)}</button>`}var tu=()=>`<div class="flex">${L(`add`,`Add item`,`plus`)}${L(`scan`,`Scan label`,`scan-line`,`btn secondary`)}</div>`,nu=(e,t,n=``)=>`<section class="between heading"><div><h1>${e}</h1><p>${t}</p></div>${n}</section>`;function ru(){return`<section class="stats">`+[[`package`,`In inventory`,W.items.length,`go:1`],[`clock-3`,`Use soon`,ol().length,`soon`],[`indian-rupee`,`Value consumed`,cs(us(ll())),`go:4`],[`leaf`,`Use rate`,ul(),`go:4`]].map(([e,t,n,r],i)=>`<button data-act="${r}"><span class="tile t${i}">${I(e,25)}</span><span>${t}<b>${n}</b></span></button>`).join(``)+`</section>`}function iu(){return ao.map(([e,t,n],r)=>{let i=n.map(e=>al().find(t=>M(t)>=0&&ds(t.name,e))).filter(Boolean),a=i.filter(e=>M(e)<=3);return{i:r,name:e,time:t,found:i,soon:a,score:i.length+a.length*4}}).sort((e,t)=>t.score-e.score)}var au=e=>R(`save:`+e,`bookmark`,W.saved.includes(e)?`Remove bookmark`:`Bookmark recipe`,`round bookmark `+(W.saved.includes(e)?`saved`:``));function ou(e){return`<article class="recipe">${au(e.i)}<button data-act="cook:${e.i}">${tc(e.i)}
 <span class="caption">${e.soon.length?`<span class="match">${I(`leaf`,15)} ${e.soon.length} priority ingredient${e.soon.length===1?``:`s`}</span>`:``}
 <strong>${e.name}</strong><span class="flex">${I(`clock-3`,16)} ${e.time} min <em>·</em> ${I(`users`,16)} 2 servings</span></span><span class="launch">${I(`arrow-up-right`,21)}</span></button></article>`}function su(){let e=new Date().getHours(),t=e<12?`morning`:e<17?`afternoon`:`evening`,n=ol().length;return`<section class="hero ${t}"><div class="date">${I(`sun`,18)}${new Date().toLocaleDateString(`en-GB`,{weekday:`long`,day:`numeric`,month:`long`})}</div>
 <h1>Good ${t}${W.name?`, `+F(W.name):``}!</h1>
 <p>${n?`You have <b>${n} item${n===1?``:`s`}</b> to use in the next 3 days.`:W.items.length?`Nothing due in the next 3 days.`:`Add your first item to start tracking your food.`}</p>${tu()}</section>
 ${ru()}
 ${sl().length?L(`alerts`,sl().length+` past-date record(s) to review`,`triangle-alert`,`btn warning`):``}
 <div class="columns"><section class="panel"><div class="between"><h2>Use soon <span class="count">${n}</span></h2>${ss(`soon`,`View all`)}</div>
 ${ol().slice(0,4).map(e=>eu(e)).join(``)||H(`No items due soon.`)}</section>
 <section class="panel feature"><div class="between"><h2>Rescue recipe</h2><div class="flex">${R(`prev`,`chevron-left`,`Previous recipe`)}${R(`next`,`chevron-right`,`Next recipe`)}</div></div>${ou(iu()[nc])}</section></div>
 <section class="strip between"><div class="flex">${I(`lightbulb`,24)}<div><strong>Storing spinach</strong><p>${eo[0]}</p></div></div>${ss(`go:5`,`Storage guide`)}</section>`}var cu=(e,t)=>e.map(e=>`<option ${e===t?`selected`:``}>${F(e)}</option>`).join(``);function lu(){return nu(`Inventory`,`Select an item to check its dates, record usage or edit details.`,tu())+`<section class="panel"><div class="toolbar"><label class="search">${I(`search`)}<input placeholder="Search inventory" value="${F(rc)}" id="q"></label><select aria-label="Filter inventory" id="filter">${cu([`All items`,`Use soon`,`Opened`,`Date passed`,...no],G)}</select></div><div id="results">${uu()}</div></section>`}function uu(){return al().filter(e=>e.name.toLowerCase().includes(rc.toLowerCase())&&(G===`All items`||G===e.place||G===`Opened`&&e.open||G===`Use soon`&&ol().includes(e)||G===`Date passed`&&M(e)<0)).map(e=>eu(e,!0)).join(``)||H(`No matching items. Try another filter or add food.`)}function du(e){return`<div class="tabs">`+e.map(e=>L(`tab:`+e,e,``,e===K?`active`:``)).join(``)+`</div>`}function ed(){return nu(`Rescue recipes`,`Ranked by ingredients on hand, with priority for food due soon.`)+du([`All`,`Bookmarked`])+`<div class="grid">${iu().filter(e=>K===`All`||W.saved.includes(e.i)).map(ou).join(``)||H(`Bookmark a recipe to find it here.`)}</div>`}function td(e){let[t,n,,r,i]=ao[e],a=iu().find(t=>t.i===e);X(t,`<div class="recipe short">${tc(e)}${au(e)}</div><strong>${n} min · 2 servings</strong>
 <p class="note">${a.found.length?`In your kitchen · `+a.found.map(e=>F(e.name)).join(`, `):`No matching main ingredients in stock.`} Check dates, quantities and condition before cooking.</p>
 <h3>Ingredients</h3><p>${r}</p><h3>Method</h3><ol>${i.map(e=>`<li>`+e+`</li>`).join(``)}</ol>${L(`go:1`,`Update inventory`,`refrigerator`)}`)}function nd(){return nu(`Storage guide`,`Always follow package directions. These general tips cannot determine safety.`)+du([`All`,...new Set(to)])+`<div class="grid">`+da.map((e,t)=>K===`All`||to[t]===K?`<section class="panel"><div class="flex">${V(e)}<h2>${e}</h2></div><p>${eo[t]}</p></section>`:``).join(``)+`</div>`}function Q(){if(q&&!J){N(`header`).innerHTML=`<div class="wrap flex"><div class="logo"><img src="/leaf.svg" alt="">Sprout</div></div>`,os.innerHTML=`<section class="hero"><h1>Your kitchen</h1><p>Sign in to track food and plan meals.</p>${L(`cloud`,`Sign in or create account`)}</section>`,N(`footer`).replaceChildren();return}ac=j();let e=rl();N(`header`).innerHTML=`<div class="wrap between"><button class="logo" data-act="go:0"><img src="/leaf.svg" alt="">Sprout</button><nav>${tl.slice(0,5).map((t,n)=>L(`go:`+n,t,nl[n],e===n?`active`:``)).join(``)}</nav>
 <div class="flex account">${q&&!J?L(`cloud`,`Sign in`,``,`link`):``}${R(`alerts`,`bell`,`Notifications`,`bell `+(cl().length?`dot`:``))}<button class="profile" aria-label="Kitchen settings" data-act="settings"><span>${F((W.name||W.house||`S`)[0].toUpperCase())}</span>${I(`chevron-down`,16)}</button></div></div>`,os.innerHTML=[su,lu,ed,rf,af,nd][e](),N(`footer`).innerHTML=`<div class="between"><span>${U?`Demo kitchen · Sample data`:`Personal kitchen`}</span><span data-sync>${U?``:F(cc)}</span><div class="flex">${ss(`go:5`,`Storage guide`)}${L(`settings`,`Settings`,`settings-2`,`link`)}</div></div>`,as()}var $=(e,t,n=``,r=``,i=`text`)=>`<label>${e}<input type="${i}" name="${t}" value="${F(n)}" ${r}></label>`,rd=(e,t,n,r)=>`<label>${e}<select name="${t}">${cu(n,r)}</select></label>`,id=e=>`<button class="btn" type="submit">${e}</button>`,ad=e=>$(`Quantity`,`qty`,e.qty??1,`required min=".01" max="999999" step=".01"`,`number`)+rd(`Unit`,`unit`,io,e.unit||`pcs`),od=e=>$(`Food name`,`name`,e.name,`required maxlength="60" pattern=".*\\S.*" placeholder="e.g. Baby spinach"`);function sd(e={},t=``){let n=W.items.includes(e);!e.kind&&e.name&&(e.kind=to[ec(e.name)]),X(n?`Edit item`:t?`Move to inventory`:`Add item`,`<form id="edit" data-id="${n?e.id:``}" data-purchase="${t}">
 ${od(e)}<div class="pair">${ad(e)}${rd(`Category`,`kind`,[...new Set(to)],e.kind)}${rd(`Storage`,`place`,no,e.place)}
 ${$(`Printed or reminder date`,`exp`,e.exp,`max="9998-12-31"`,`date`)}${rd(`Date type`,`type`,ro,e.type||`Personal reminder`)}
 ${$(`Opened on`,`open`,e.open,`max="`+j()+`"`,`date`)}${$(`Use within (days)`,`after`,e.after,`placeholder="From package" min="1" max="365"`,`number`)}</div>
 <div id="deadline" class="note"></div>
 <div class="pair">${$(`Total price (₹)`,`price`,e.price,`placeholder="Optional" min="0" max="9999999" step=".01"`,`number`)}${$(`Usual quantity per day`,`rate`,e.rate,`placeholder="Optional" min=".01" max="999999" step=".01"`,`number`)}</div>
 <small>Use the same unit as quantity. Sprout uses your daily estimate for waste and shopping forecasts.</small>
 ${$(`Notes`,`notes`,e.notes,`maxlength="240" placeholder="Brand or label instructions"`)}
 ${id(n?`Save changes`:`Save to inventory`)}</form>`,!0),ld()}var cd=e=>Object.fromEntries(new FormData(e));function ld(){let e=N(`#edit`),t=cd(e);e.open.required=!!t.after,N(`#deadline`).textContent=`Reminder · `+B(oo(t))+(t.open&&!t.after?` · Add verified days from the label if available.`:` · Uses the earlier available date. Follow the label for safety.`)}function ud(e){return M(e)<0||!e.rate||!oo(e)?null:z(Math.max(0,e.qty-M(e)*e.rate))}function dd(e){let t=ec(e.name);X(`Item details`,`<div class="row">${V(e.name)}<div class="grow"><h2>${F(e.name)}</h2><small>${ls(e)} · ${F(e.place)} · ${cs(e.price)}</small></div>${dl(e)}</div>
 <p>${F(e.type)} · ${B(e.exp)}<br>${e.open?`Opened `+B(e.open)+(e.after?` · Use within `+e.after+` days`:``):`No opening date recorded`}<br><strong>Reminder · ${B(oo(e))}</strong></p><p>${F(e.notes)}</p>
 <div class="note"><strong>Waste forecast</strong><p>${function(e){let t=ud(e);return M(e)<0?`Date passed. Do not eat food past its use-by date. Best-before refers to quality. Follow the package and local safety guidance.`:t==null?`Add a reminder date and your usual daily quantity to estimate potential waste.`:`<b>${t} ${F(e.unit)} may remain</b> at the start of the reminder day. Based on ${M(e)} full days × ${e.rate} ${F(e.unit)} per day. This is a planning estimate.`}(e)}</p></div>${t>=0?`<p>`+eo[t]+`</p>`:``}
 <div class="flex wrapline">${L(`resolve:`+e.id,`Consumed`,`check`)}${L(`discard:`+e.id,`Discarded`,`trash-2`,`btn secondary`)}</div>
 <div class="between">${L(`edit:`+e.id,`Edit item`,`pencil`,`link`)}${L(`remove:`+e.id,`Delete record`,``,`link danger`)}</div>`)}function ef(e,t){X(t?`Record discarded food`:`Record consumption`,`<p>${F(e.name)} · ${ls(e)} available</p>
 <form id="resolve" data-id="${e.id}" data-waste="${+t}">
 ${$(`Quantity (`+F(e.unit)+`)`,`qty`,e.qty,`min=".01" max="`+e.qty+`" step=".01" required`,`number`)}
 <small>Recording part of this quantity leaves the rest in inventory. Value is split proportionally.</small>${id(`Confirm`)}</form>`)}var tf=e=>e.trim().toLowerCase();function nf(e){let t=W.items.filter(t=>tf(t.name)===tf(e.name)&&M(t)>=0),n=t.filter(t=>t.unit===e.unit),r=us(n,`qty`),i=z(Math.max(0,e.qty-r)),a=us(W.log.filter(t=>t.waste&&t.unit===e.unit&&tf(t.name)===tf(e.name)),`qty`);return{remain:i,tip:`<strong>Buy ${i} ${F(e.unit)}</strong> · ${z(r)} ${F(e.unit)} in stock${a?` · `+z(a)+` `+F(e.unit)+` previously discarded`:``}${t.length>n.length?`<br>Check other units in inventory too.`:``}`}}function rf(){return nu(`Smart shopping`,`Enter the total you want to have. Sprout subtracts matching stock before you buy.`)+`<section class="panel"><form id="shop">${od({})}${ad({})}${id(`Add to list`)}</form><div id="hint"></div></section>
 <section class="panel"><h2>Shopping list</h2>${W.list.map(e=>`<div class="row wrapline">${V(e.name)}<div class="grow"><strong>${F(e.name)} · Target ${ls(e)}</strong><small>${nf(e).tip}</small></div>${nf(e).remain?L(`buy:`+e.id,`Bought`,`check`,`btn secondary`):L(`drop:`+e.id,`Covered`,`check`,`link`)}${R(`drop:`+e.id,`trash-2`,`Remove from list`)}</div>`).join(``)||H(`Your shopping list is empty.`)}</section>
 <p>Use the same name and unit as in inventory. Past-date items are excluded. Check that remaining food will last until you need it.</p>`}function af(){let e=W.log.filter(e=>e.waste),t=al().filter(e=>ud(e)!=null);return nu(`Kitchen insights`,U?`Sample history and demo changes. Switch kitchens in Settings for your own records.`:`Your consumption and discard history in this browser.`)+ru()+`<div class="columns"><section class="panel"><h2>Waste forecast</h2><p>Estimated quantities left at the start of each reminder day, using your daily amounts.</p>
 ${t.map(e=>`<button class="row" data-act="item:${e.id}">${V(e.name)}<span class="grow"><strong>${F(e.name)}</strong><small>${e.rate} ${F(e.unit)} per day · ${M(e)} days left</small></span><b>${ud(e)} ${F(e.unit)} left</b>${I(`chevron-right`)}</button>`).join(``)||H(`Set a date and usual daily quantity in inventory.`)}</section>
 <section class="panel"><h2>Use vs. waste</h2><p>Use rate is the share of all recorded actions marked consumed. Partial quantities count as one action each.</p>
 ${W.log.length?`<div class="bar"><div style="width:${ul()}"></div></div>`:``}
 <div class="row"><span class="grow">Consumed · ${ll().length}</span><b>${cs(us(ll()))}</b></div><div class="row"><span class="grow">Discarded · ${e.length}</span><b>${cs(us(e))}</b></div>
 <p>Values use purchase prices rounded to the nearest rupee. Items without a price contribute ₹0. Consumption alone does not prove savings.</p></section></div>
 <section class="panel"><h2>Activity history</h2>${W.log.map(e=>`<div class="row">${V(e.name)}<span class="grow"><strong>${F(e.name)}</strong><small>${ls(e)} · ${B(e.when)}</small></span><span class="badge ${e.waste?`red`:``}">${e.waste?`Discarded`:`Consumed`}</span>${cs(e.price)}</div>`).join(``)||H(`Record consumption or a discard to see history.`)}</section>`}function of(){X(`Kitchen settings`,`<form id="settings">${$(`First name`,`name`,W.name,`maxlength="18"`)}${$(`Kitchen name`,`house`,W.house,`required maxlength="45"`)}${rd(`Your role`,`role`,[`Home cook`,`Household member`,`Flatmate`,`Caregiver`],W.role)}${id(`Save settings`)}</form>
 ${q?`<p data-sync>`+F(cc)+`</p>`:L(`switch`,U?`Switch to personal kitchen`:`Switch to demo kitchen`,`arrow-right`,`link`)+(U?L(`reset`,`Reset demo data`,`history`,`link`):``)}
 ${q?L(`cloud`,J?`Manage account`:`Firebase account`,`settings-2`,`link`):``}`)}var sf=()=>window.isSecureContext&&`Notification`in window;function cf(){X(`Notifications`,`<p>Past dates and reminders in the next 3 days</p>${cl().map(e=>eu(e)).join(``)||H(`All caught up.`)}
 ${L(`preview`,`Preview reminder`,`bell`,`btn secondary`)}<div class="note">Browser reminders run while Sprout is open. Allow notifications in your browser and system settings.</div>
 ${sf()?L(`notify`,W.notify?`Disable reminders`:`Enable reminders`,`bell`):`Open Sprout in a browser with notification support.`}`)}async function lf(e,t){if(`serviceWorker`in navigator&&location.protocol!==`file:`)try{let n=q?`/firebase-messaging-sw.js`:`/reminder-sw.js`,r=await navigator.serviceWorker.register(n);r.active||await Promise.race([navigator.serviceWorker.ready,new Promise((e,t)=>setTimeout(()=>t(Error(`Worker activation timed out`)),8e3))]),await r.showNotification(e,{body:t,tag:`sprout-kitchen`});return}catch(e){console.warn(`Service worker notification failed`,e)}new Notification(e,{body:t})}var uf=!1;async function df(e=!1){if(uf||!sf()||Notification.permission!==`granted`||!W.notify||!e&&(!cl().length||W.last===j()))return;let t=W;uf=!0;try{let n=cl().length?cl().map(e=>e.name).join(`, `)+` · Review dates in your inventory.`:`Reminders enabled. No items due soon.`;if(await lf(`Sprout · `+t.house,n),W!==t||!W.notify)return;W.last=j(),el(),e&&Y(`Browser reminders on`)}catch{if(W!==t)return;W.notify=!1,el(),Y(`Browser alert failed. Open the bell for your in-app reminder.`)}finally{uf=!1}}const sproutDeepScan=(()=>{
// PP-OCRv3 English. Load only for a second opinion. No photo or OCR text
// is sent to a server. The browser fetches pinned runtime and model files.
const runtimeURL="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
const modelURL="https://raw.githubusercontent.com/Kazuhito00/PaddleOCRv3-ONNX-Sample/05666adf8a3274017552cb3cac552cb1e134fb66/ppocr_onnx/model/";
const alphabet=["",...Array.from({length:79},(_,i)=>String.fromCharCode(48+i)),
  ...Array.from({length:15},(_,i)=>String.fromCharCode(33+i))," "," "];
let models;
async function loadNetwork() {
  const fetchModel=async(kind,size)=>{
    const url=modelURL+kind+"_model/en_PP-OCRv3_"+kind+"_infer.onnx";
    const res=await fetch(url,{cache:"force-cache",credentials:"omit",referrerPolicy:"no-referrer"});
    if(!res.ok)throw Error("Model unavailable: "+res.status);
    const data=await res.arrayBuffer();
    if(data.byteLength!==size)throw Error("Incomplete model");
    return new Uint8Array(data);
  };
  const [ort,det,rec]=await Promise.all([
    import(/* @vite-ignore */ runtimeURL+"ort.wasm.min.mjs"),
    fetchModel("det",2434618),fetchModel("rec",8971438)
  ]);
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=runtimeURL;
  const create=bytes=>ort.InferenceSession.create(bytes,{executionProviders:["wasm"]});
  const detect=await create(det);
  try {return {ort,detect,recognise:await create(rec)};}
  catch(error){await detect.release();throw error;}
}

function plane(w,h) {
  const c=document.createElement("canvas");
  c.width=w;c.height=h;
  return c.getContext("2d",{willReadFrequently:true});
}
async function infer(ort,model,g,detecting) {
  const w=g.canvas.width,h=g.canvas.height,n=w*h;
  const pixels=g.getImageData(0,0,w,h).data;
  const input=new Float32Array(3*n);
  const mean=detecting?[.485,.456,.406]:[.5,.5,.5];
  const sd=detecting?[.229,.224,.225]:[.5,.5,.5];
  for(let c=0;c<3;c++){
    const offset=n*c;
    for(let i=0;i<n;i++)input[offset+i]=(pixels[4*i+2-c]/255-mean[c])/sd[c];
  }
  const tensor=new ort.Tensor("float32",input,[1,3,h,w]);
  const values=await model.run({[model.inputNames[0]]:tensor});
  return values[model.outputNames[0]];
}

// Find individual regions in the probability map. Fit their angles from
// the foreground pixels and expand the shrunken text masks back to glyphs.
function textBoxes(map,w,h) {
  const queue=new Int32Array(w*h), seen=new Uint8Array(w*h), boxes=[];
  for(let start=0;start<map.length;start++){
    if(seen[start] || map[start]<.30)continue;
    let count=1,score=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;
    queue[0]=start;seen[start]=1;
    for(let i=0;i<count;i++){
      const p=queue[i],x=p%w,y=Math.floor(p/w);
      sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;score+=map[p];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(x+dx<0 || x+dx>=w || y+dy<0 || y+dy>=h)continue;
        const q=p+dy*w+dx;
        if(!seen[q] && map[q]>=.30){seen[q]=1;queue[count++]=q;}
      }
    }
    if(count<14 || score/count<.49)continue;
    const mx=sx/count,my=sy/count;
    let angle=.5*Math.atan2(2*(sxy/count-mx*my),sxx/count-mx*mx-syy/count+my*my);
    if(Math.abs(angle)>.65 && count<180)angle=0;
    const c=Math.cos(angle),s=Math.sin(angle);
    let l=0,r=0,t=0,b=0;
    for(let i=0;i<count;i++){
      const x=queue[i]%w-mx,y=Math.floor(queue[i]/w)-my;
      const u=c*x+s*y,v=-s*x+c*y;
      l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
    }
    const a=r-l+1,d=b-t+1;
    if(a<6 || d<2 || a*d>w*h*.92) continue;
    const pad=.8*a*d/(a+d);
    boxes.push({x:mx+c*(l+r)/2-s*(t+b)/2,y:my+s*(l+r)/2+c*(t+b)/2,
      w:a+2*pad,h:d+2*pad,angle,score:score/count});
  }
  return boxes.sort((a,b)=>b.score*Math.sqrt(b.w*b.h)-a.score*Math.sqrt(a.w*a.h)).slice(0,42);
}

function decode({data,dims}){
  const classes=dims.at(-1);
  if(classes!==96 && classes!==97)throw Error("Unexpected English alphabet size "+classes);
  let previous=-1,score=0,text="";
  for(let i=0;i<data.length;i+=classes){
    let best=0;
    for(let k=1;k<classes;k++)if(data[i+k]>data[i+best])best=k;
    if(best && best!==previous){
      text+=alphabet[best];score+=data[i+best];
    }
    previous=best;
  }
  return {confidence:score/Math.max(1,text.length),text:text.trim()};
}

function joinRows(words) {
  const rows=[];
  for(const word of [...words].sort((a,b)=>a.y-b.y)){
    const row=rows.find(r=>Math.abs(r.y-word.y)<.48*Math.min(r.h,word.h));
    if(row)row.parts.push(word);
    else rows.push({y:word.y,h:word.h,parts:[word]});
  }
  return rows.map(row=>row.parts.sort((a,b)=>a.x-b.x).map(o=>o.text).join(" "));
}

async function readNeural(photo,selection,progress,cancelled=()=>false) {
  progress("Loading the second reader");
  models??=loadNetwork().catch(error=>{models=null;throw error;});
  const {ort,detect,recognise}=await models;
  if(cancelled())return null;
  const box=selection||{x:0,y:0,w:photo.width,h:photo.height};
  const scale=Math.min(2,960/Math.max(box.w,box.h));
  const w=Math.max(32,Math.round(scale*box.w/32)*32);
  const h=Math.max(32,Math.round(scale*box.h/32)*32);
  const g=plane(w,h);
  g.drawImage(photo,box.x,box.y,box.w,box.h,0,0,w,h);
  progress("Finding lines of print");
  const heat=await infer(ort,detect,g,true);
  const regions=textBoxes(heat.data,w,h);
  if(box.w>box.h*2.2 && (selection || !regions.length))
    regions.push({x:w/2,y:h/2,w,h,angle:0});
  const words=[];
  for(const [idx,region] of regions.entries()){
    if(cancelled())return null;
    if(idx%4===0){
      progress("Reading line "+(idx+1)+" of "+regions.length);
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    const width=Math.min(960,Math.max(32,Math.round(48*region.w/region.h)));
    const ctx=plane(Math.max(320,width),48);
    ctx.fillStyle="rgb(127,127,127)";ctx.fillRect(0,0,ctx.canvas.width,48);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,width,48);ctx.clip();
    ctx.translate(width/2,24);
    ctx.scale(width/region.w,48/region.h);
    ctx.rotate(-region.angle);
    ctx.translate(-region.x,-region.y);
    ctx.drawImage(photo,box.x,box.y,box.w,box.h,0,0,w,h);
    ctx.restore();
    let result=decode(await infer(ort,recognise,ctx,false));
    // Vertical and upside-down stamps can have the correct baseline but
    // reversed reading direction. Check both and keep the stronger reading.
    if(result.confidence<.72 || Math.abs(region.angle)>1.0 || !result.text){
      const reversed=plane(ctx.canvas.width,48);
      reversed.fillStyle="rgb(127,127,127)";reversed.fillRect(0,0,ctx.canvas.width,48);
      reversed.translate(width,48);reversed.rotate(Math.PI);
      reversed.drawImage(ctx.canvas,0,0,width,48,0,0,width,48);
      const other=decode(await infer(ort,recognise,reversed,false));
      if(other.text && (!result.text || other.confidence>result.confidence))result=other;
    }
    if(result.text && result.confidence>=.55)words.push({...region,...result});
  }
  const lines=joinRows(words);
  const titles=words.filter(word=>word.confidence>.82 && word.text.length>2)
    .sort((a,b)=>b.h-a.h).map(word=>word.text);
  return {text:lines.join("\n"),titles,confidence:Math.round(100*words.reduce((s,r)=>s+r.confidence,0)/Math.max(words.length,1))};
}

return readNeural;})();
function ep(){
const readNeural=sproutDeepScan;
const dairy = [
  "sharp cheddar cheese",
  "cheddar cheese",
  "ice cream",
  "cream cheese",
  "cottage cheese",
  "cheese", "mozzarella", "cheddar", "parmesan", "feta", "ricotta", "probiotic curd",
  "paneer",
  "buttermilk",
  "butter",
  "ghee",
  "greek yogurt",
  "yogurt",
  "yoghurt",
  "curd",
  "dahi",
  "lassi",
  "chaas",
  "shrikhand",
  "fresh cream",
  "cream",
  "kefir",
  "kulfi",
  "milk powder",
  "condensed milk",
  "toned milk",
  "fresh milk",
  "milk",
];
const foods = [
  "peanut butter",
  "dairy milk",
  "milk chocolate",
  "chocolate",
  "milk biscuits",
  "milk bread",
  "almond milk",
  "coconut milk",
  "soy milk",
  "oat milk",
  "biscuits",
  "biscuit",
  "cookies",
  "bread",
  "pasta",
  "penne",
  "tomatoes",
  "tomato",
  "spinach",
  "palak",
  "poha",
  "rice",
  "oats",
  "noodles",
  "juice",
  "flour",
  "banana",
  "apple",
  "carrot",
  "egg",
  "eggs",
  "broccoli",
  "avocado",
  "lemon",
  "grains",
  "dal",
  "atta",
  "sugar",
  "salt",
  "coffee",
  "tea",
  "ketchup",
  "jam",
  "honey",
  "tofu", "quinoa", "granola", "muesli", "chickpeas", "lentils",
  "corn flakes", "cornflakes", "brown rice", "basmati rice", "wheat flour", "masala",
  "vermicelli", "mayonnaise", "mustard", "sauce", "jam", "chutney", "pickle", "soup",
  "chips", "crackers", "pomegranate", "orange juice", "coconut water", "smoothie",
  "almonds", "cashews", "peanuts", "pistachios", "raisins", "flax seeds", "chia seeds",
];

function productFromLabel(lines) {
  const candidates = new Map();
  for (const line of lines) {
    const parts = line
      .toLowerCase()
      .split(
        /\b(?:ingredients?|contains?|allergens?|nutritional|nutrition|made (?:from|with)|manufactured by)\b/,
      );
    const title = parts[0]
      .replace(/\b(?:mi1k|mlik)\b/g, "milk")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (
      !/\b(?:protein|serving|calories|fat|sodium|per 100|solids|powdered ingredients)\b/.test(
        title,
      )
    ) {
      const padded = " " + title + " ";
      const match = [...foods, ...dairy].sort((a,b)=>b.length-a.length).find((name) =>
        padded.includes(" " + name + " "),
      );
      if (match && !/\b(?:mfg|mrp|exp|pkd|date|expiry|calories|per|packaged|lot|sold|serving|contains)\b/.test(title))
        candidates.set(match, {kind: dairy.includes(match) ? "Dairy" : undefined,
          name: title.length <= 60 && !/\d/.test(title) && !/\b(?:date|category|company|co|ltd|recipe|with)\b/.test(title) ? title : match});
    }
    if (parts.length > 1) break;
  }
  if (candidates.size > 1) candidates.delete("milk");
  for (const key of candidates.keys()) {
    // A subtitle can repeat just the variety ("aged cheddar" under
    // "sharp cheddar cheese"). Keep the more specific food phrase.
    if ([...candidates.keys()].some(other => other !== key && (" "+other+" ").includes(" "+key+" "))) candidates.delete(key);
  }
  if (candidates.size !== 1) return { name: "" };
  const [[, {name, kind}]] = candidates;
  return { name: name[0].toUpperCase() + name.slice(1), kind };
}


// Keep the line boundaries from each OCR pass. A date without a clear
// label is a choice for the user, never an inferred use-by date.
const monthNames = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");
const labelPattern = /(?<![A-Z])(?:BEST[\s.-]*(?:BEFORE|BEF|BY|IF\s+USED\s+BY)|B[ .-]*B(?:[ .-]*E)?|USE[\s.-]*(?:BEFORE|BY)|EXP(?:IRY|IRES?|IRATION)?|M[ .-]*F[ .-]*[DG]|MFGD|MANUFACTURED?|MANUFACTURING|DATE OF MANUFACTURE|PACK(?:ING|AGED|ED)?|P[ .-]*K[ .-]*D|PROD(?:UCED|UCTION)?|LOT|BATCH|SELL[\s-]*BY|MRP|P\.?K\.?G)(?![A-Z])/gi;
const excluded = /^(?:M|P|LOT|BATCH|SELL|DATE OF)/i;
const months = "(?:JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUN(?:E)?|JUL(?:Y)?|AUG(?:UST)?|SEP(?:T(?:EMBER)?)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?)";
const gap = "[ .,/’'-]*";
const sep = "(?:[ ]*[./-][ ]*| +)";
const year = "(?:20[0-9]{2}|[0-9]{2})";
const dates = new RegExp([
  "(20[0-9]{2})"+sep+"([0-9]{1,2})"+sep+"([0-9]{1,2})",
  "([0-9]{1,2})(?:ST|ND|RD|TH)?"+gap+"("+months+")"+gap+"("+year+")",
  "("+months+")"+gap+"([0-9]{1,2})(?:ST|ND|RD|TH)?"+gap+"("+year+")",
  "([0-9]{1,2})"+sep+"([0-9]{1,2})"+sep+"("+year+")",
  "([0-9]{2})([0-9]{2})(20[0-9]{2}|[0-9]{2})",
  "(20[0-9]{2})([0-9]{2})([0-9]{2})",
  "(20[0-9]{2})"+gap+"("+months+")"+gap+"([0-9]{1,2})(?:ST|ND|RD|TH)?"
].map(s=>"(?<![A-Z0-9])"+s+"(?![A-Z0-9])").join("|"),"g");

function cleanStamp(value) {
  return value.normalize("NFKC").toUpperCase().replace(/[–—−]/g,"-")
    .replace(/\s+/g," ").trim().replace(/\b0CT/g,"OCT").replace(/\bN0V/g,"NOV")
    .replace(/\bDECEMBER\b/g,"DEC").replace(/\bEX[PР]/g,"EXP")
    .replace(/\b(EXPIRY|EXPIRATION|EXP|MFG|MFD|PKD|USEBY|BESTBEFORE)[.:-]*(?:DATE|DT)\b/g,"$1 ")
    .replace(/\b(BESTBEFORE|BESTBY|USEBY|EXPIRY|BBE|EXP)(?=JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)/g,"$1 ")
    .replace(/\bEXP[1I]RY/g,"EXPIRY").replace(/\bUSE\s*8Y\b/g,"USE BY")
    .replace(/(?<=\d)[OI|]+(?=[\d./ -]|$)|(?<![A-Z])[OI|]+(?=\d)/g,
      s=>s.replace(/O/g,"0").replace(/[I|]/g,"1"));
}

function calendar(day, month, year) {
  const y=+year<100?2000+Number(year):Number(year);
  if(y<2000 || y>2099 || month<1 || month>12 || day<1 || day>31) return "";
  const date=new Date(Date.UTC(y,month-1,day));
  return date.getUTCMonth()===month-1 ? date.toISOString().slice(0,10) : "";
}

function stampDates(value, type, evidence) {
  const found=[];
  // Follow a printed format on the same stamp. Without it, preserve both
  // readings of a date such as 05/07/26 for the person reviewing the photo.
  const dmy=/\bDD[ ./-]*MM[ ./-]*Y{2}(?:YY)?\b/.test(value);
  const mdy=/\bMM[ ./-]*DD[ ./-]*Y{2}(?:YY)?\b/.test(value);
  const orderKnown=dmy!==mdy;
  for (const match of value.matchAll(dates)) {
    if (/^[A-Z]+[ .,’/-]*20\d\d$/.test(match[0])) continue;
    const i=match.findIndex((part,index)=>index>0 && part!==undefined);
    let [day,month,yr] = match.slice(i,i+3);
    if(i===13 && /^20\d{6}$/.test(match[0]) && +month>12) {
      yr=match[0].slice(0,4); month=match[0].slice(4,6); day=match[0].slice(6);
      const iso=calendar(+day,+month,yr);
      if(iso)found.push({exp:iso,type,evidence,ambiguous:false});
      continue;
    }
    if(i===1 || i===16 || i===19) [yr,month,day]=[day,month,yr];
    if(i===7) [day,month]=[month,day];
    if(i===4 || i===7 || i===19) month=monthNames.indexOf(month.slice(0,3))+1;
    day=Number(day); month=Number(month);
    const numeric=i===10 || i===13;
    if(numeric && (orderKnown ? mdy : month>12 && day<=12)) [day,month]=[month,day];
    const exp=calendar(day,month,yr);
    if(!exp) continue;
    const ambiguous=numeric && !orderKnown && day<=12 && month<=12 && month!==day;
    const entry={exp,type,evidence,ambiguous};
    found.push(entry);
    if(ambiguous) found.push({...entry,exp:calendar(month,day,yr)});
  }
  return found;
}

function inspectDates(lines) {
  const entries=[], partial=[];
  let carry="", remaining=0;
  for(const raw of lines) {
    let line=cleanStamp(raw).replace(/^E(?=\s+\d)/,"EXP").replace(/^M(?=\s+\d)/,"MFG");
    if(!line) continue;
    const marks=[...line.matchAll(labelPattern)];
    const segments=[];
    if(!marks.length || marks[0].index) segments.push({label:carry,part:line.slice(0,marks[0]?.index)});
    for(const [i,mark] of marks.entries()) {
      segments.push({label:mark[0],part:line.slice(mark.index+mark[0].length,marks[i+1]?.index)});
    }
    for(const {label,part} of segments) {
      const detail=part.replace(/^[ .():=#-]*(?:DATE|END|OF|DT)?[ .():=#-]*/,"");
      const evidence=(label+" "+detail).trim().slice(0,100);
      const type=!label?"Unknown":/^B/.test(label)?"Best-before":"Use-by";
      if(label && (!detail || /^(?:DATE|DT|END|OF|ON|BEFORE|USE BY)\W*$/.test(detail))) {
        carry=label;
        remaining=2;
        continue;
      }
      const skip=excluded.test(label) || /\b(?:DAYS?|MONTHS?|WEEKS?|YEARS?|HOURS?)\b.*\b(?:FROM|AFTER)\b/.test(detail);
      const hits=skip?[]:stampDates(detail,type,evidence);
      if(!skip && label && !hits.length &&
         (/^(?:[A-Z]{3,9}[ ./’-]*|(?:0?[1-9]|1[0-2])[ ./’-]+)(?:20\d\d|\d\d)\b/.test(detail) ||
          new RegExp("^20[0-9]{2}"+gap+months+"(?![A-Z0-9])").test(detail)) &&
         !/\b(?:DAYS?|MONTHS?|WEEKS?|YEARS?)\b/.test(detail)) partial.push(evidence);
      if(hits.length>1 && new Set(hits.map(x=>x.exp)).size>1) {
        for(const hit of hits) hit.ambiguous=true;
      }
      entries.push(...hits);
      if(!hits.length && carry && --remaining>0 && /^[\W_]*$/.test(detail)) continue;
      carry="";
      remaining=0;
    }
  }
  return {entries,partial};
}

function resolveDates(scans) {
  const entries=scans.flatMap(s=>s.entries);
  const partial=[...new Set(scans.flatMap(s=>s.partial))];
  const unique=new Map();
  for(const hit of entries) {
    if(hit.type==="Unknown" && entries.some(e=>e.type!=="Unknown" && e.exp===hit.exp)) continue;
    const key=hit.exp+" "+hit.type;
    if(!unique.has(key) || !hit.ambiguous) unique.set(key,hit);
  }
  const options=[...unique.values()].sort((a,b)=>Number(a.type==="Unknown")-Number(b.type==="Unknown"));
  const labelled=options.filter(hit=>hit.type!=="Unknown");
  const choice=labelled.length===1 && !labelled[0].ambiguous ? labelled[0] : null;
  return {options,partial,choice};
}

function dateFromLabel(lines) {
  const {choice}=resolveDates([inspectDates(lines)]);
  return choice?{exp:choice.exp,type:choice.type}:{exp:"",type:"Unknown"};
}

// Keep enough detail to rescan a small stamp, but avoid passing a whole
// phone camera image to WebAssembly. The preview and crops share coordinates.
function canvasOf(w,h) {
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(w));
  c.height=Math.max(1,Math.round(h));
  return c;
}

async function openPhoto(file) {
  const image=await createImageBitmap(file);
  try {
    const scale=Math.min(1,3600/Math.max(image.width,image.height),Math.sqrt(9000000/(image.width*image.height)));
    const page=canvasOf(image.width*scale,image.height*scale);
    const g=page.getContext("2d");
    g.fillStyle="white";
    g.fillRect(0,0,page.width,page.height);
    g.drawImage(image,0,0,page.width,page.height);
    return page;
  } finally { image.close(); }
}

function rotatePhoto(page) {
  const next=canvasOf(page.height,page.width);
  const g=next.getContext("2d");
  g.translate(next.width,0);
  g.rotate(Math.PI/2);
  g.drawImage(page,0,0);
  return next;
}

function prepare(page,rect,focused) {
  const {x,y,w,h}=rect;
  const scale=Math.min(focused?5:2.5,(focused?1650:2150)/Math.max(w,h),Math.sqrt(3400000/(w*h)));
  const canvas=canvasOf(w*scale+32,h*scale+32);
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.fillStyle="white";
  g.fillRect(0,0,canvas.width,canvas.height);
  g.imageSmoothingQuality="high";
  g.drawImage(page,x,y,w,h,16,16,canvas.width-32,canvas.height-32);
  return {canvas,scale};
}

// Estimate contrast using percentiles rather than the brightest reflection.
// Stretch the usable range and apply a bounded unsharp mask at the scaled text resolution.
function improveLighting(frame, w, h, pad=0) {
  const pixels=frame.data, gray=new Uint8Array(w*h), histogram=new Uint32Array(256);
  let count=0;
  for(let y=pad;y<h-pad;y++){
    for(let x=pad;x<w-pad;x++){
      const n=y*w+x, i=4*n;
      const value=(77*pixels[i]+150*pixels[i+1]+29*pixels[i+2])>>8;
      gray[n]=value;
      histogram[value]++;
      count++;
    }
  }
  function percentile(fraction) {
    let total=0;
    for(let i=0;i<256;i++){
      total+=histogram[i];
      if(total>=fraction*count)return i;
    }
    return 255;
  }
  const low=percentile(.008), high=percentile(.992), mid=percentile(.5);
  const span=Math.max(18,high-low);
  const dark=mid<95, reverse=mid<low+.38*span;
  const tone=new Uint8ClampedArray(256);
  for(let i=0;i<256;i++){
    const v=Math.min(1,Math.max(0,(i-low)/span));
    tone[i]=255*Math.pow(reverse?1-v:v,dark ? 0.78 : 1);
  }
  const step=Math.max(1,Math.min(4,Math.round(Math.max(w,h)/600)));
  const border=pad+step;
  for(let y=pad;y<h-pad;y++){
    for(let x=pad;x<w-pad;x++){
      const n=y*w+x,i=n*4;
      let value=tone[gray[n]];
      if(x>=border && x<w-border && y>=border && y<h-border){
        const average=(tone[gray[n-step]]+tone[gray[n+step]]+
          tone[gray[n-w*step]]+tone[gray[n+w*step]])*.25;
        const diff=value-average;
        if(Math.abs(diff)>5)value+=Math.max(-55,Math.min(55,diff*1.65));
      }
      pixels[i]=pixels[i+1]=pixels[i+2]=value;
    }
  }
  return {dark, lowContrast:high-low<75};
}

function sharpen(canvas) {
  const g=canvas.getContext("2d");
  const frame=g.getImageData(0,0,canvas.width,canvas.height);
  const stats=improveLighting(frame,canvas.width,canvas.height,16);
  g.putImageData(frame,0,0);
  return stats;
}

// Flatten shadows using a local mean. Invert a dark background for pale ink.
function enhance(canvas) {
  const w=canvas.width,h=canvas.height;
  const g=canvas.getContext("2d");
  const frame=g.getImageData(0,0,w,h), p=frame.data;
  const sum=new Uint32Array((w+1)*(h+1)), stride=w+1;
  let dark=0;
  for(let y=0;y<h;y++){
    let total=0;
    for(let x=0;x<w;x++){
      const i=4*(y*w+x);
      const v=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;
      if(v<110)dark++;
      p[i]=v;
      total+=v;
      sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+total;
    }
  }
  const sign=dark>w*h*.54?-1:1;
  const radius=Math.max(12,Math.min(48,Math.round(w/45)));
  for(let y=16;y<h-16;y++){
    const top=Math.max(16,y-radius), bottom=Math.min(h-16,y+radius+1);
    for(let x=16;x<w-16;x++){
      const l=Math.max(16,x-radius), r=Math.min(w-16,x+radius+1);
      const mean=(sum[bottom*stride+r]-sum[bottom*stride+l]-sum[top*stride+r]+sum[top*stride+l])/((r-l)*(bottom-top));
      const i=4*(y*w+x);
      p[i]=p[i+1]=p[i+2]=236+sign*(p[i]-mean)*4;
    }
  }
  g.putImageData(frame,0,0);
}

function dateBand(blocks,scale,page) {
  const rows=(blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]);
  const row=rows.find(line=>/\b(?:EXP|EXPIRY|EXPIRES|USE[ -]?BY|BEST[ -]?BEFORE|BBE?)\b/i.test(line.text) && line.bbox);
  if(!row) return null;
  const {x0,y0,x1,y1}=row.bbox;
  const height=Math.max(12,y1-y0);
  const x=Math.max(0,(x0-16-height)/scale);
  const y=Math.max(0,(y0-16-height*.45)/scale);
  const w=Math.min(page.width-x,(x1-x0+height*17)/scale);
  const h=Math.min(page.height-y,height*3.6/scale);
  return w>10 && h>10 && h<page.height*.65 ? {x,y,w,h} : null;
}

function mergeResults(first,extra) {
  if(!extra)return first;
  const dates=resolveDates([first,extra].map(s=>({entries:s.options,partial:s.partial})));
  return {...first,...dates,lines:[...new Set([...extra.lines,...first.lines])],
    product:extra.product.name?extra.product:(extra.lines.length>5 && !extra.lines.some(line=>line.toLowerCase().includes(first.product.name.toLowerCase()))?{name:""}:first.product)};
}

function analyseReads(reads) {
  const passes=reads.map(data=>{
    const lines=data.text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    return {lines, dateOnly:data.dateOnly, ...inspectDates(lines), product:productFromLabel(lines), confidence:data.confidence||0};
  });
  const known=p=>dairy.includes(p.product.name.toLowerCase()) || foods.includes(p.product.name.toLowerCase());
  const candidates=passes.filter(p=>p.product.name && !p.dateOnly);
  // A matching full phrase beats a noisy suffix from a higher-scoring page.
  const score=p=>p.confidence + (known(p)?26:0) +
    16*candidates.filter(q=>q.product.name===p.product.name).length;
  const best=candidates.sort((a,b)=>score(b)-score(a))[0];
  const corroborated=best && candidates.filter(p=>p.product.name===best.product.name).length>1;
  let product=best && (best.confidence>=52 || corroborated) ? best.product : {name:""};
  const titleLines=reads.flatMap(r=>r.titles||[]);
  // Prefer a large, specific product heading over an ingredient in small print.
  for(const t of titleLines) {
    if(/\b(ingredients?|contains|nutrition|serving|storage|date|allergy|protein|sugar|salt|flavour|energy|calories|see|pack|use|best|store|keep|made|refrigerate|category)\b/i.test(t))continue;
    const candidate=productFromLabel([t]);
    if(candidate.name && !/^(milk|cream|oil|egg)$/i.test(candidate.name)) {
      const main = product.name.toLowerCase();
      const heading = candidate.name.toLowerCase();
      if (main !== heading && (" "+main+" ").includes(" "+heading+" ")) continue;
      if (main.includes(" ") && known({product}) && !known({product:candidate}) &&
          main.split(" ").some(word=>word.length>3 && heading.split(" ").includes(word))) continue;
      product=candidate;break;
    }
  }
  const lines=[...new Set(passes.flatMap(p=>p.lines))];
  return {product,lines,...resolveDates(passes)};
}


// Rescue numeric stamps that were read as words (for example O instead of 0).
// Number-only passes lose context. Always ask the user to classify the result.
async function recoverDigits(worker,page,box,blocks,scale,reads) {
  const fields=[];
  for (const block of blocks||[]) for (const paragraph of block.paragraphs||[]) {
    for (const line of paragraph.lines||[]) {
      if (/MFG|MFD|MANUFACT|BATCH|PACK|PKD|PROD|LOT\b/i.test(line.text)) continue;
      const words=line.words||[];
      const part=words.findIndex(word=>/[0-9OI]/i.test(word.text) && /[./-]/.test(word.text));
      if(part===-1 || !/\d{2}/.test(line.text))continue;
      const left=words[part].bbox;
      const right=words[Math.min(words.length-1,part+2)].bbox;
      const height=left.y1-left.y0;
      const x=Math.max(0,(left.x0-16-height*.18)/scale);
      const y=Math.max(0,(left.y0-16-height*.18)/scale);
      const w=Math.min(page.width-x,(right.x1-left.x0+height*.36)/scale);
      const h=Math.min(page.height-y,height*1.36/scale);
      if(w>2*h && h>=6)fields.push({x,y,w,h});
    }
  }
  const recognise=async (r,mode,aspect=1)=>{
    // Smaller than a full label pass to keep dot-matrix strokes connected.
    const factor=Math.min(2,1450/Math.max(r.w,r.h),mode===6?2:72/r.h);
    const cut=canvasOf(r.w*factor*aspect+28,r.h*factor+28);
    const g=cut.getContext("2d");
    g.fillStyle="white";g.fillRect(0,0,cut.width,cut.height);
    g.drawImage(page,r.x,r.y,r.w,r.h,14,14,cut.width-28,cut.height-28);
    await worker.setParameters({tessedit_pageseg_mode:String(mode),tessedit_char_whitelist:"0123456789./- "});
    const {data}=await worker.recognize(cut);
    const text=data.text.split("\n").map(line=>line.replace(/(\d) +(?=\d)/g,"$1"))
      .filter(s=>/\d[./-]+\d/.test(s)).join("\n");
    if(text) reads.push({text,confidence:data.confidence,dateOnly:true,numericOnly:true});
  };
  for(const field of fields.slice(0,3)) {
    await recognise(field,7);
    if(!analyseReads(reads).options.length)await recognise(field,13);
    if(!analyseReads(reads).options.length)await recognise(field,7,.6);
  }
  if(!fields.length || !analyseReads(reads).options.length) {
    await recognise(box,6);
    if(!analyseReads(reads).options.length)await recognise(box,box.w/box.h>4?7:6,.62);
  }
}

async function readLabel(worker,page,rect,progress=()=>{},onPartial=()=>{}) {
  const box=rect || {x:0,y:0,w:page.width,h:page.height};
  const {canvas,scale}=prepare(page,box,!!rect);
  const reads=[];
  const pass=async(input,mode,blocks=false)=>{
    await worker.setParameters({tessedit_pageseg_mode:String(mode),user_defined_dpi:"300"});
    const {data}=await worker.recognize(input,{}, {text:true,blocks});
    reads.push({text:data.text||"",confidence:data.confidence,dateOnly:input!==canvas});
    onPartial(analyseReads(reads));
    return data;
  };
  progress(rect?"Reading the selected stamp":"Reading the label");
  const first=await pass(canvas,rect?(box.w>box.h*4?7:6):3,!rect);
  let result=analyseReads(reads);
  if(result.choice && first.confidence>=82 && (rect || result.product.name))return result;
  try {
    const band=!rect && !result.choice && dateBand(first.blocks,scale,page);
    if(band) {
      progress("Zooming in on the date");
      const zoom=prepare(page,band,true).canvas;
      await pass(zoom,6);
      result=analyseReads(reads);
      if(result.choice && result.product.name)return result;
    }
    progress("Adjusting light and sharpening the print");
    const stats=sharpen(canvas);
    await pass(canvas,rect?6:11);
    result=analyseReads(reads);
    if(!result.choice || (result.options.length===1 && (stats.dark||stats.lowContrast))) {
      progress("Checking shadows and faint digits");
      enhance(canvas);
      await pass(canvas,rect && box.w>box.h*4?7:6);
      result=analyseReads(reads);
    }
    if(!result.options.length && !result.partial.length &&
       (rect || result.lines.some(line=>/[./-].{0,6}20\d{2}|\bEXP|USE BY|BEST BEFORE/i.test(line))) &&
       !result.lines.every(line=>/\b(MFG|MFD|PKD|MANUFACTURED|PACKED|BATCH|LOT|PROD)\b/i.test(line))) {
      progress("Reading the printed digits separately");
      await recoverDigits(worker,page,box,first.blocks,scale,reads);
      result=analyseReads(reads);
    }
    return {...result,...stats};
  } catch(error) {
    if(!result.lines.length)throw error;
    return result;
  }
}

function showScanner({modal,edit,createWorker,dialog,esc,button,ico}) {
  modal("Scan a label",`<section class="label-reader">
    <p>Include the date and its label. Photos stay on your device.</p>
    <label style="display:flex;align-items:center;gap:10px;margin-top:12px"><input type="checkbox" id="second-reader" style="width:18px;height:18px;accent-color:var(--green)" checked>Double-check difficult labels</label>
    <small>Downloads an extra reader on first use. Turn off for offline scanning.</small>
    <label class="upload">${ico("camera",26)} Choose a photo<input id="file" type="file" accept="image/*"></label>
    <section id="stamp-tools" hidden>
      <div class="stamp-frame"><canvas id="stamp-preview" aria-label="Drag a box around the printed date and its label"></canvas></div>
      <p>Drag over the date and its label to zoom in, or rotate the photo and scan again.</p>
      <div class="stamp-controls">
        <button type="button" class="link" id="turn-stamp">Rotate 90°</button>
        <button type="button" class="link" id="clear-stamp">Clear box</button>
        <button type="button" class="btn secondary" id="scan-stamp">Rescan photo</button>
        <button type="button" class="btn secondary" id="deep-scan">Deep scan</button>
      </div>
    </section>
    <p id="stamp-status" role="status"></p>
    <div id="reading" hidden>
      <div class="note" id="stamp-note"></div>
      <div id="stamp-choices"><strong>Dates found</strong><div id="stamp-choice" style="display:grid;gap:8px;margin-top:8px"></div></div>
      <div class="pair"><label>Printed date<input id="stamp-date" type="date"></label>
      <label>Date type<select id="stamp-type"><option>Unknown</option><option>Use-by</option><option>Best-before</option><option>Personal reminder</option></select></label></div>
      <label>Confirm product name<input id="scan-name" maxlength="60" list="scan-names" placeholder="Enter the name on the pack"></label>
      <datalist id="scan-names"></datalist>
      ${button("review","Review item","check")}
      <details><summary>Text read from this photo</summary><pre></pre></details>
    </div>
    ${button("add","Enter manually","pencil","link")}
  </section>`,true);
  const $=sel=>dialog.querySelector(sel);
  const input=$("#file"),tools=$("#stamp-tools"),preview=$("#stamp-preview"),status=$("#stamp-status");
  const results=$("#reading"),name=$("#scan-name"),date=$("#stamp-date"),type=$("#stamp-type"),choices=$("#stamp-choice");
  const retry=$("#scan-stamp"),turn=$("#turn-stamp"),clear=$("#clear-stamp"),review=$('[data-act="review"]');
  const note=$("#stamp-note"),text=results.querySelector("pre"),names=$("#scan-names");
  const deep=$("#deep-scan"),check=$("#second-reader");
  let page,selection,start,busy=false,product={},initialName="",cancel,manualDate=false;
  const active=()=>dialog.open && input.isConnected;
  const watcher=new MutationObserver(()=>{
    if(!active()) {watcher.disconnect();cancel?.();page=null;}
  });
  watcher.observe(dialog,{attributes:true,attributeFilter:["open"],childList:true});
  const human=iso=>new Date(iso+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
  function paint() {
    const scale=Math.min(1,1000/Math.max(page.width,page.height));
    preview.width=Math.max(1,Math.round(page.width*scale));
    preview.height=Math.max(1,Math.round(page.height*scale));
    const ctx=preview.getContext("2d");
    ctx.drawImage(page,0,0,preview.width,preview.height);
    if(selection){
      const {x,y,w,h}=selection;
      ctx.scale(preview.width/page.width,preview.height/page.height);
      ctx.fillStyle="rgba(8,31,19,.54)";
      ctx.beginPath();ctx.rect(0,0,page.width,page.height);ctx.rect(x,y,w,h);ctx.fill("evenodd");
      ctx.strokeStyle="#ffcd58";ctx.lineWidth=3*page.width/preview.clientWidth;
      ctx.strokeRect(x,y,w,h);
    }
    retry.textContent=selection?"Scan selection":"Rescan photo";
    clear.disabled=!selection || busy;
  }
  function point(e){
    const r=preview.getBoundingClientRect();
    const bound=n=>Math.max(0,Math.min(1,n));
    return {x:page.width*bound((e.clientX-r.left)/r.width),y:page.height*bound((e.clientY-r.top)/r.height)};
  }
  preview.onpointerdown=e=>{
    if(busy||!page||!e.isPrimary)return;
    preview.setPointerCapture(e.pointerId);
    start=point(e);selection=null;paint();
  };
  preview.onpointermove=e=>{
    if(!start || !e.isPrimary)return;
    const end=point(e);
    selection={x:Math.min(start.x,end.x),y:Math.min(start.y,end.y),w:Math.abs(start.x-end.x),h:Math.abs(start.y-end.y)};
    paint();
  };
  preview.onpointerup=preview.onpointercancel=e=>{
    if(!start || !e.isPrimary)return;
    start=null;
    if(!selection || selection.w<12 || selection.h<7) selection=null;
    paint();
  };
  clear.onclick=()=>{selection=start=null;paint();};
  turn.onclick=()=>{page=rotatePhoto(page);selection=start=null;paint();};
  function fill(hit){
    date.value=hit?.exp||"";
    type.value=hit?.type||"Unknown";
    if(hit)note.textContent=human(hit.exp)+" · "+hit.type+". Verify this against the package.";
  }
  function display(result) {
    const {lines,options,choice,partial}=result;
    if(result.product.name && (!name.value || (!selection && initialName===name.value))) {
      product=result.product;
      initialName=name.value=product.name;
    }
    names.innerHTML=lines.filter(s=>s.length>=3&&s.length<=60&&!/\d{2}/.test(s)).slice(0,30)
      .map(s=>`<option value="${esc(s)}"></option>`).join("");
    const guidance=options.length===1?"Check the printed date below and select it if it matches the label.":
      options.length?"Choose the date that matches the package. Check the order of the day and month.":
      partial.length?"Only a month and year were clear ("+partial[0]+"). Check the package before setting a reminder.":
      "No full expiry date found. Drag a box around the stamp and tap Deep scan, or take a closer photo with less glare.";
    function selectDate(hit) {
      fill(hit);
      if(!hit)note.textContent=guidance;
      else if(hit.type==="Unknown")note.textContent=human(hit.exp)+" detected. Check what this date means and set the date type below.";
      for(const [i,b] of [...choices.children].entries()){
        b.setAttribute("aria-pressed",String(options[i]===hit));
        b.style.background=options[i]===hit?"#e3f2e7":"white";
      }
    }
    choices.replaceChildren();
    options.forEach(hit=>{
      const b=document.createElement("button");
      b.type="button";b.className="btn secondary";
      b.style.cssText="display:grid;text-align:left;justify-content:stretch;white-space:normal;overflow-wrap:anywhere;gap:3px;padding:10px 12px;min-width:0";
      const evidence=document.createElement("small");
      evidence.textContent=hit.evidence;
      b.append(human(hit.exp)+" · "+(hit.type==="Unknown"?"Check type":hit.type),evidence);
      b.onclick=()=>{manualDate=true;selectDate(hit);};
      choices.append(b);
    });
    $("#stamp-choices").hidden=options.length===0;
    if(!manualDate)selectDate(choice);
    else note.textContent="Your date was kept. Select a result above the date field to change it.";
    date.oninput=type.onchange=()=>{
      manualDate=true;
      for(const b of choices.children){b.setAttribute("aria-pressed","false");b.style.background="white";}
      note.textContent=date.value?"Verify the date and type before saving.":guidance;
    };
    text.textContent=lines.join("\n")||"No text detected.";
    results.hidden=false;
  }
  review.onclick=()=>edit({name:name.value.trim(),kind:name.value.trim()===product.name?product.kind:undefined,
    exp:date.value,type:date.value?type.value:"Unknown"});
  function lock(on) {
    busy=on;
    for(const el of [input,retry,turn,review,date,type,...choices.children,name,deep,check])el.disabled=on;
    clear.disabled=on||!selection;
    preview.style.touchAction=on?"auto":"none";
    results.setAttribute("aria-busy",String(on));
  }
  async function run(file,neuralOnly=false) {
    if(busy)return;
    lock(true);
    let timer,worker,partialResult,phase="Opening the image",failure,rejectScan,stage="image";
    status.textContent=phase+"…";
    let stopped=false,readerMessage="";
    const announce=msg=>{if(!stopped && active())status.textContent=msg+"…";};
    async function secondPass() {
      let limit;
      try {
        const extra=await Promise.race([
          readNeural(page,selection,announce,()=>stopped||!active()),
          new Promise((_,reject)=>{limit=setTimeout(()=>reject(Error("Second reader timed out")),neuralOnly?48000:24000);})
        ]);
        if(!extra)return null;
        readerMessage=extra.text?"Deep scan complete. Check the printed digits.":"Deep scan found no clear lines. Try a closer photo.";
        return analyseReads([extra]);
      } catch(error){
        console.warn("Secondary OCR unavailable",error.message);
        readerMessage="Deep scan unavailable. Check your connection or use the regular scanner.";
        return null;
      } finally {clearTimeout(limit);}
    }
    try {
      if(file) {
        selection=start=page=null;
        tools.hidden=results.hidden=true;
        name.value=initialName="";product={};manualDate=false;date.value="";type.value="Unknown";
        page=await openPhoto(file);
        if(!active())return;
        tools.hidden=false;
        paint();
      }
      if(neuralOnly) {
        const result=await secondPass();
        if(!active())return;
        if(result && (result.options.length || results.hidden || !date.value))display(result);
        else if(result)text.textContent=result.lines.join("\n");
        status.textContent=readerMessage;
        return;
      }
      stage="engine";
      phase="Preparing the scanner";
      status.textContent=phase+"…";
      failure=new Promise((_,reject)=>{rejectScan=reject;});
      cancel=()=>rejectScan(new Error("closed"));
      timer=setTimeout(()=>rejectScan(new Error("timeout")),75000);
      const base=location.origin, bundled=window.ocrAssets?.();
      const pending=createWorker("eng",1,{
        workerPath:bundled?.workerPath||base+"/worker.min.js",
        workerBlobURL:false,corePath:base+"/tesseract-core-lstm.wasm.js",langPath:base,
        cacheMethod:"none",errorHandler:rejectScan,
        logger:m=>{
          if(!busy || !active())return;
          status.textContent=phase+(m.status==="recognizing text"?" · "+Math.round(100*m.progress)+"%":"…");
        }
      });
      worker=await Promise.race([pending,failure]).catch(err=>{
        pending.then(late=>late.terminate()).catch(()=>{});throw err;
      });
      stage="ocr";
      let result=await Promise.race([readLabel(worker,page,selection,s=>{phase=s;status.textContent=s+"…";},r=>{partialResult=r;}),failure]);
      if(!active())return;
      clearTimeout(timer);
      if(check.checked && (!result.choice || !result.product.name || result.dark || result.lowContrast)){
        await worker.terminate();worker=null;
        const extra=await secondPass();
        if(!active())return;
        result=mergeResults(result,extra);
      }
      if(!file && !result.options.length && date.value) {
        status.textContent="No clearer date found. Your previous date is still shown for review.";
        text.textContent=result.lines.join("\n")||"No text detected.";
      } else {
        display(result);
        status.textContent=readerMessage || (result.dark || result.lowContrast ? "Lighting adjusted. Check each digit against the photo." : "");
      }
    } catch(err) {
      if(!active())return;
      if(page && !neuralOnly && check.checked && stage!=="image") {
        clearTimeout(timer);
        await worker?.terminate();worker=null;
        const rescued=await secondPass();
        if(!active())return;
        if(rescued?.lines.length) {
          display(partialResult?mergeResults(partialResult,rescued):rescued);
          status.textContent=readerMessage;
          return;
        }
      }
      status.textContent=stage==="image"?"This image could not be opened. Choose a JPG, PNG or WebP.":
        err.message==="timeout"?"Scanning timed out. Select just the date and try again.":
        stage==="engine"?"The text reader could not load. Reload Sprout or enter the date manually.":
        "Could not read this area. Select the printed date or type it below.";
      if(partialResult?.lines.length && (results.hidden || partialResult.options.length))display(partialResult);
      else if(results.hidden && page)display({product:{},lines:[],options:[],partial:[]});
    } finally {
      stopped=true;cancel=null;
      clearTimeout(timer);
      lock(false);
      await worker?.terminate();
    }
  }
  input.onchange=()=>{const file=input.files[0];input.value="";if(file)run(file);};
  retry.onclick=()=>run();
  deep.onclick=()=>run(null,true);
}

showScanner({modal:X,edit:sd,createWorker:rn.createWorker,dialog:P,esc:F,button:L,ico:I});
}
P.onclose=()=>{P.open||(document.body.append(N(`#toast`)),P.replaceChildren())},document.addEventListener(`input`,e=>{if(e.target.closest(`#edit`)&&ld(),e.target.closest(`#shop`)){let e=cd(N(`#shop`));N(`#hint`).innerHTML=e.name.trim()&&e.qty?`<div class="note">`+nf(e).tip+`</div>`:``}(e.target.id===`q`||e.target.id===`filter`)&&(rc=N(`#q`).value,G=N(`#filter`).value,N(`#results`).innerHTML=uu(),as())}),document.addEventListener(`submit`,e=>{if(e.preventDefault(),q&&!J)return;let t=e.target,n=cd(t),r=W.items.find(e=>e.id===t.dataset.id);if(t.id===`settings`&&(Object.assign(W,n),Z(`Settings saved`)),t.id===`edit`){let e={...n,name:n.name.trim(),qty:+n.qty,price:+n.price,id:r?.id||so()};r?Object.assign(r,e):W.items.push(e),W.list=W.list.filter(e=>e.id!==t.dataset.purchase),rc=``,G=`All items`,Z(`Inventory updated`)}if(t.id===`resolve`){let e=+n.qty,i=r.price*e/r.qty;W.log.unshift({...r,qty:e,price:i,id:so(),waste:t.dataset.waste===`1`,when:j()}),r.qty=z(r.qty-e),r.price-=i,r.qty||(W.items=W.items.filter(e=>e!==r)),Z(`Activity recorded`)}if(t.id===`shop`){let e=W.list.find(e=>tf(e.name)===tf(n.name)&&n.unit===e.unit);e?e.qty=+n.qty:W.list.push({...n,name:n.name.trim(),qty:+n.qty,id:so()}),Z(e?`Target updated`:`Added to list`)}}),document.addEventListener(`click`,async e=>{let t=e.target.closest(`[data-act]`);if(!t)return;let[n,r]=t.dataset.act.split(`:`),i=W.items.find(e=>e.id===r);if(!q||J||[`cloud`,`close`].includes(n))switch(n){case`go`:il(+r);break;case`close`:P.close();break;case`cloud`:{let{openCloud:e}=await is(async()=>{let{openCloud:e}=await import(`./cloud-ui-C6osqXps.js`);return{openCloud:e}},[]);await e({modal:X,escape:F,resolve:e=>oc?.resolve(e),statusText:()=>cc});break}case`settings`:of();break;case`switch`:U=!U,localStorage.mode=U?`demo`:`personal`,dc(),il(0),df();break;case`reset`:X(`Reset demo kitchen?`,`<p>Replace changes in the demo with fresh sample data? Your personal kitchen will stay as it is.</p>${L(`confirmreset`,`Reset demo`)}`);break;case`confirmreset`:U&&(W=co(!0),Z(`Demo restored`));break;case`add`:sd();break;case`scan`:ep();break;case`item`:dd(i);break;case`edit`:sd(i);break;case`resolve`:case`discard`:ef(i,n===`discard`);break;case`remove`:X(`Delete record?`,`<p>Remove ${F(i.name)} without recording consumption or waste?</p>${L(`delete:`+r,`Delete item`,`trash-2`)}`);break;case`delete`:W.items=W.items.filter(e=>e!==i),Z(`Item removed`);break;case`soon`:il(1),G=`Use soon`,Q();break;case`tab`:K=r,Q();break;case`next`:case`prev`:nc=(nc+(n===`next`?1:ao.length-1))%ao.length,Q();break;case`cook`:td(+r);break;case`save`:W.saved=W.saved.includes(+r)?W.saved.filter(e=>e!==+r):[...W.saved,+r],el(),Q(),P.open&&td(+r),Y(W.saved.includes(+r)?`Recipe bookmarked`:`Bookmark removed`);break;case`drop`:W.list=W.list.filter(e=>e.id!==r),Z(`Removed from list`);break;case`buy`:{let e=W.list.find(e=>e.id===r);sd({...e,qty:nf(e).remain},r);break}case`alerts`:cf();break;case`preview`:{let e=cl(),t=e.length?e.slice(0,3).map(e=>e.name+` · `+(M(e)<0?`Review date`:M(e)===0?`Due today`:M(e)===1?`Due tomorrow`:`Due in `+M(e)+` days`)).join(`
`):`Nothing due in the next three days.`;if(X(`Sprout reminder`,`<p class="note" style="white-space:pre-line">`+F(t)+`</p>`+L(`go:1`,`Review inventory`,`refrigerator`)),W.notify&&sf()&&Notification.permission===`granted`)try{await lf(`Sprout · Kitchen reminder`,t)}catch{Y(`Your reminder is shown here. Check browser notification settings.`)}break}case`notify`:W.notify?(W.notify=!1,Z(`Browser reminders off`)):await Notification.requestPermission()===`granted`?(W.notify=!0,P.close(),await df(!0)):Y(`In Chrome, tap Site settings → Permissions → Notifications → Allow.`)}}),Q(),df(),setInterval(()=>{j()!==ac&&!P.open&&(Q(),df())},3e4),q&&is(()=>import(`./cloud-qoyDubTg.js`).then(e=>{e.foregroundMessages(Y).catch(()=>{}),e.watchAccount(t=>{(t?.uid||null)!==(J||null)&&(oc?.stop(),J=t?.uid,P.open&&P.close(),rc=``,G=`All items`,K=`All`,nc=0,J?(U=!1,oc=h(e,J,{empty:()=>co(!1),status:lc,render:e=>{sc=structuredClone(e),U||(P.open&&!P.querySelector(`#cloud-status, #reading, #edit[data-id='']`)&&(P.close(),Y(`Kitchen updated. Reopen the item to edit the latest copy.`)),W=sc,Q())}})):(oc=sc=null,lc(``),W=co(!1),Q()))})}),[]).catch(()=>Y(`Check your connection to sign in.`));export{is as t};