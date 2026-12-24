import {readCompact} from "./compact-vision.js";
import {visionRead,visionAvailable} from "./vision.js";
import {readPackageCode} from "./package-code.js";
import {lookupProduct} from "./product-catalog.js";
import { readNeural } from "./neural-reader.js";
import { openPhoto, rotatePhoto, readLabel, analyseReads, mergeResults } from "./scanner.js";

export function showScanner({modal,edit,createWorker,dialog,esc,button,ico}) {
  modal("Scan a label",`<section class="label-reader">
    <p>Include the date and its label. Photos stay on your device.</p>
    <label style="display:flex;align-items:center;gap:10px"><input id="catalog-lookup" type="checkbox" style="width:18px;height:18px">Look up the product name from its barcode</label>
    <small>Optional: sends only the barcode number to <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Food Facts</a> (ODbL data). Public catalog names need confirmation; expiry dates still come from your package.</small>
    <label>Photo reader<select id="reader-mode"><option value="vision">On-device vision model</option><option value="compact">Local label VLM (beta, ~290 MB)</option><option value="ocr">Printed text (OCR)</option></select></label>
    <small id="reader-help">Checking on-device vision support…</small>
    <div id="ocr-settings" hidden><label style="display:flex;align-items:center;gap:10px;margin-top:12px"><input type="checkbox" id="second-reader" style="width:18px;height:18px;accent-color:var(--green)" checked>Double-check difficult labels</label>
    <small>Downloads an extra reader on first use. Turn off for offline scanning.</small></div>
    <label class="upload">${ico("camera",26)} Choose a photo<input id="file" type="file" accept="image/*"></label>
    <label class="btn secondary" style="position:relative;margin:10px 0;cursor:pointer;overflow:hidden">Read barcode only<input id="barcode-file" type="file" accept="image/*" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer"></label>
    <small>GS1 codes can contain dates. Most retail barcodes only identify the product.</small>
    <section id="stamp-tools" hidden>
      <div class="stamp-frame"><canvas id="stamp-preview" aria-label="Select a printed name or date"></canvas></div>
      <p>Draw a box around one line of print. Rotate the photo first if needed.</p>
      <div class="stamp-controls">
        <button type="button" class="link" id="turn-stamp">Rotate 90°</button>
        <button type="button" class="link" id="clear-stamp">Clear box</button>
        <button type="button" class="btn secondary" id="scan-stamp">Scan selected area</button>
        <button type="button" class="btn secondary" id="deep-scan" hidden>Deep scan</button>
      </div>
    </section>
    <button type="button" class="btn secondary" id="accept-title" hidden></button>
    <p id="stamp-status" role="status"></p>
    <button id="skip-model" type="button" class="link" hidden>Enter details while the model loads</button>
    <div id="reading" hidden>
      <div class="note" id="stamp-note"></div>
      <div id="stamp-choices"><strong>Dates found</strong><div id="stamp-choice" style="display:grid;gap:8px;margin-top:8px"></div></div>
      <div class="pair"><label>Printed date<input id="stamp-date" type="date"></label>
      <label>Date type<select id="stamp-type"><option>Unknown</option><option>Use-by</option><option>Best-before</option><option>Personal reminder</option></select></label></div>
      <label>Confirm product name<input id="scan-name" maxlength="60" list="scan-names" placeholder="Enter the name on the pack"></label>
      <small id="catalog-status" role="status"></small>
      <datalist id="scan-names"></datalist>
      ${button("review","Review item","check")}
      <details open><summary>Text read from this photo — verify against the label</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto"></pre></details>
    </div>
    ${button("add","Enter manually","pencil","link")}
  </section>`,true);
  const $=sel=>dialog.querySelector(sel);
  const input=$("#file"),tools=$("#stamp-tools"),preview=$("#stamp-preview"),status=$("#stamp-status");
  const results=$("#reading"),name=$("#scan-name"),date=$("#stamp-date"),type=$("#stamp-type"),choices=$("#stamp-choice");
  const retry=$("#scan-stamp"),turn=$("#turn-stamp"),clear=$("#clear-stamp"),review=$('[data-act="review"]');
  const note=$("#stamp-note"),text=results.querySelector("pre"),names=$("#scan-names");
  const codeFile=$("#barcode-file"),deep=$("#deep-scan"),check=$("#second-reader");
  const mode=$("#reader-mode"),accept=$("#accept-title");
  const catalog=$("#catalog-lookup"),catalogStatus=$("#catalog-status");
  let catalogName='',catalogAbort;
  function resetTitle(){accept.hidden=true;accept.onclick=null;accept.textContent="";}
  name.oninput=resetTitle;
  let userSelected=false;
  function describeMode(){
    deep.hidden=$("#ocr-settings").hidden=mode.value!=="ocr";
    $("#reader-help").textContent=mode.value==="compact"
      ?"Choose a photo, then draw a box around one food name or one date. Scan them separately. The first scan downloads about 290 MB. Use Wi-Fi."
      :mode.value==="vision"?"Uses your browser’s installed model for product names and dates. Verify the suggestions.":"Read printed names and dates with the standard text scanner.";
    if(page)paint();
  }
  mode.onchange=()=>{userSelected=true;describeMode();};
  let encoded,page,selection,start,busy=false,product={},initialName="",cancel,manualDate=false,unclassified=false;
  const active=()=>dialog.open && input.isConnected;
  visionAvailable().then(available=>{
    if(!active() || busy || userSelected || page)return;
    if(!available){
      mode.value="compact";
      mode.querySelector('[value="vision"]').disabled=true;
    }
    describeMode();
  });
  const watcher=new MutationObserver(()=>{
    if(!active()) {watcher.disconnect();catalogAbort?.abort();cancel?.();page=null;}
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
    retry.textContent=selection?(mode.value==="compact"?"Scan selected area":"Scan selection"):"Rescan photo";
    retry.hidden=mode.value==="compact" && !selection;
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
    resetTitle();start=point(e);selection=null;paint();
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
    if(catalogName)result={...result,product:{name:catalogName}};
    if(encoded?.options.length && result!==encoded){
      const product=result.product;
      result={...mergeResults(result,encoded),product};
    }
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
      unclassified=!!hit && hit.type==="Unknown";
      if(!hit)note.textContent=guidance;
      else if(hit.type==="Unknown")note.textContent=human(hit.exp)+" is unclassified. It could be a production or purchase date. Verify the type or clear it.";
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
      b.onclick=()=>{manualDate=true;unclassified=hit.type==="Unknown";selectDate(hit);};
      choices.append(b);
    });
    $("#stamp-choices").hidden=options.length===0;
    // An unlabelled but unambiguous date is shown for confirmation. Sprout
    // still blocks saving until the person assigns its meaning.
    const safeUnknown=options.length===1 && options[0].type==="Unknown" && !options[0].ambiguous ? options[0] : null;
    // VLM readers deliberately leave `choice` empty to prevent hallucinated
    // dates. Once two reads agree, a single unambiguous result is safe to
    // place in the form while still requiring the user to review it.
    const verifiedChoice=result.verified && options.length===1 && !options[0].ambiguous ? options[0] : null;
    if(!manualDate)selectDate(choice||verifiedChoice||safeUnknown);
    else note.textContent="Your date was kept. Select a result above the date field to change it.";
    date.oninput=type.onchange=()=>{
      manualDate=true;
      unclassified=type.value==="Unknown";
      for(const b of choices.children){b.setAttribute("aria-pressed","false");b.style.background="white";}
      note.textContent=date.value?"Verify the date and type before saving.":guidance;
    };
    text.textContent=lines.join("\n")||"No text detected.";
    results.hidden=false;
  }
  review.onclick=()=>{
    if(unclassified && date.value && type.value==="Unknown"){
      note.textContent="This date has no confirmed meaning. Check the package and choose a date type, or clear the date.";
      type.focus();
      return;
    }
    edit({name:name.value.trim(),kind:name.value.trim()===product.name?product.kind:undefined,
    exp:date.value,type:date.value?type.value:"Unknown"});
  };
  function lock(on) {
    busy=on;
    for(const el of [accept,mode,input,codeFile,retry,turn,review,date,type,...choices.children,name,deep,check,catalog])el.disabled=on;
    clear.disabled=on||!selection;
    preview.style.touchAction=on?"auto":"none";
    results.setAttribute("aria-busy",String(on));
  }
  async function run(file,neuralOnly=false,barcodeOnly=false,nameOnly=false) {
    if(busy)return;
    resetTitle();
    lock(true);
    let timer,worker,partialResult,phase="Opening the image",failure,rejectScan,stage="image";
    status.textContent=phase+"…";
    let stopped=false,readerMessage="";
    const announce=msg=>{if(!stopped && active())status.textContent=msg+"…";};
    async function secondPass() {
      let limit,expired=false;
      try {
        const extra=await Promise.race([
          readNeural(page,selection,msg=>{if(!expired)announce(msg);},()=>expired||stopped||!active()),
          new Promise((_,reject)=>{limit=setTimeout(()=>{expired=true;reject(Error("Second reader timed out"));},neuralOnly?48000:24000);})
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
        catalogAbort?.abort();catalogName='';catalogStatus.textContent='';
        encoded=selection=start=page=null;
        tools.hidden=results.hidden=true;
        name.value=initialName="";product={};unclassified=manualDate=false;date.value="";type.value="Unknown";
        page=await openPhoto(file);
        if(!active())return;
        tools.hidden=false;
        paint();
        status.textContent="Checking for a GS1 date…";
        try {encoded=await readPackageCode(page);}
        catch {encoded={product:{},lines:[],partial:[],options:[],message:"Barcode reader unavailable. Try the printed date."};}
        if(!active())return;
        if(catalog.checked && encoded.gtin && !encoded.multiple){
          status.textContent="Looking up the barcode name…";
          catalogAbort=new AbortController();
          const found=await lookupProduct(encoded.gtin,{signal:catalogAbort.signal});
          if(!active())return;
          if(found){
            catalogName=found.name;
            encoded.product={name:found.name};
            catalogStatus.textContent='Name from Open Food Facts for barcode '+encoded.gtin+'. Confirm that it matches this package.';
          }else catalogStatus.textContent='No catalog name available. Reading the printed label instead.';
        }
        if(barcodeOnly && !encoded?.multiple){
          display(encoded);
          status.textContent=encoded.message;
          if(!encoded.options.length)note.textContent="You can also enter the date below.";
          return;
        }
      }
      if(encoded?.multiple){
        display(encoded);
        status.textContent=note.textContent=encoded.message;
        return;
      }
      if(mode.value==="vision" && !await visionAvailable()){
        if(!active())return;
        mode.value="compact";
        describeMode();
      }
      if(mode.value==="compact"){
        if(!selection){
          // A normal upload should scan immediately. The local VLM needs a
          // crop, so fall through to the proven full-photo OCR pipeline.
          mode.value="ocr";
          describeMode();
          status.textContent="Reading the full photo…";
        }
        if(mode.value!=="compact"){
          // Continue into the full-photo reader below.
        } else {
        const skip=$("#skip-model");
        skip.hidden=false;
        let timeout;
        try{
          const result=await Promise.race([
            readCompact(page,selection,announce,()=>active()&&!stopped,nameOnly),
            new Promise((_,reject)=>{
              timeout=setTimeout(()=>reject(Error("timeout")),300000);
              skip.onclick=cancel=()=>reject(Error("manual"));
            })
          ]);
          if(!active())return;
          if(nameOnly){
            const suggestion=result.product.name;
            if(results.hidden)display(encoded||{product:{},lines:[],options:[],partial:[]});
            if(suggestion){
              accept.textContent="Use name · "+suggestion;
              accept.hidden=false;
              accept.onclick=()=>{
                name.value=suggestion;
                product={};initialName="";
                resetTitle();
                status.textContent="Name added. Check the date before saving.";
                name.focus();
              };
              status.textContent=result.reused?"Previous name suggestion for this selection. Check it against the package.":"Check the suggested name against the package before using it.";
            }else status.textContent="Could not verify the name. Select only the product title or type it below.";
            return;
          }
          display(result);
          status.textContent=result.reused?"Previous date suggestion for this selection. Verify the printed date and type.":result.options.length?"Two readings agree. Check the date and what it means before saving.":"No matching readings. Try a sharper close-up or enter the details.";
          if(!result.options.length && !encoded?.options.length)note.textContent=status.textContent;
        }catch(error){
          if(active()){
            if(results.hidden)display(encoded||{product:{},lines:[],options:[],partial:[]});
            status.textContent=error.message==="manual"?"Enter the printed details below. The model download may continue.":"Local model unavailable or too slow. Choose another reader or enter the date manually.";
          }
        }finally{clearTimeout(timeout);skip.hidden=true;skip.onclick=null;}
        return;
        }
      }
      if(mode.value==="vision"){
        let result;
        try{result=await visionRead(page,selection,announce);}
        catch{
          if(!active())return;
          display(encoded||{lines:[],product:{},options:[],partial:[]});
          note.textContent=status.textContent=encoded?.options.length?"Vision unavailable. Verify the GS1 date against the package.":"Built-in vision unavailable. Try Local label VLM with a date selection, choose Printed text, or enter details manually.";
          return;
        }
        if(!active())return;
        display(result);
        if(!manualDate && !encoded?.options.length)date.value="";
        status.textContent="Vision suggestions only. Compare the name and date with the photo.";
        if(!result.options.length && !encoded?.options.length)note.textContent="No clear date. Select a closer area and rescan.";
        return;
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
      // Keep the bundled English worker as the reliable base path. Korean
      // language data is shipped for future opt-in use, but a missing or
      // slow secondary language asset must never disable ordinary scanning.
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
      let result=await Promise.race([readLabel(worker,page,selection,s=>{phase=s;status.textContent=s+"…";},r=>{partialResult=r;},{sceneFallback:check.checked}),failure]);
      if(!active())return;
      clearTimeout(timer);
      if(check.checked && (!result.choice || !result.product.name || result.nameNeedsCheck || result.dark || result.lowContrast)){
        if(!result.sceneFallback){await worker.terminate();worker=null;}
        const extra=await secondPass();
        if(!active())return;
        if(!extra && result.sceneFallback){
          timer=setTimeout(()=>rejectScan(new Error("timeout")),75000);
          result=await Promise.race([readLabel(worker,page,selection,announce,r=>{partialResult=r;}),failure]);
          clearTimeout(timer);
        }else result=mergeResults(result,extra);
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
      if(encoded?.options.length && !neuralOnly){display(encoded);status.textContent=encoded.message;return;}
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
  codeFile.onchange=()=>{const file=codeFile.files[0];codeFile.value="";if(file)run(file,false,true);};
  input.onchange=()=>{const file=input.files[0];input.value="";if(file)run(file);};
  retry.onclick=()=>run();
  deep.onclick=()=>run(null,true);
}
