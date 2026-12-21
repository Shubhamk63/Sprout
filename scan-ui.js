import { openPhoto, rotatePhoto, readLabel } from "./scanner.js";

export function showScanner({modal,edit,createWorker,dialog,esc,button,ico}) {
  modal("Scan a label",`<section class="label-reader">
    <p>Include the printed date and the words beside it. Photos are read on this device.</p>
    <label class="upload">${ico("camera",26)} Choose a photo<input id="file" type="file" accept="image/*"></label>
    <section id="stamp-tools" hidden>
      <div class="stamp-frame"><canvas id="stamp-preview" aria-label="Drag a box around the printed date and its label"></canvas></div>
      <p>Drag over the date and its label to zoom in, or rotate the photo and scan again.</p>
      <div class="stamp-controls">
        <button type="button" class="link" id="turn-stamp">Rotate 90°</button>
        <button type="button" class="link" id="clear-stamp">Clear box</button>
        <button type="button" class="btn secondary" id="scan-stamp">Rescan photo</button>
      </div>
    </section>
    <p id="stamp-status" role="status"></p>
    <div id="reading" hidden>
      <div class="note" id="stamp-note"></div>
      <label id="stamp-choices">Dates found<select id="stamp-choice"></select></label>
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
  let page,selection,start,busy=false,product={},initialName="",cancel;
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
    choices.replaceChildren(new Option("Choose the printed date",""));
    options.forEach((hit,i)=>choices.add(new Option(human(hit.exp)+" · "+hit.type+" — "+hit.evidence,String(i))));
    $("#stamp-choices").hidden=options.length===0;
    choices.value=choice?String(options.indexOf(choice)):"";
    const guidance=options.length?"Check the stamp and choose the matching date below. For an unlabelled date, select its type too.":
      partial.length?"Only a month and year were clear ("+partial[0]+"). Check the package before setting a reminder.":
      "No complete expiry date was clear. Draw a box around the stamp and rescan. If the digits blur together, try a closer, brighter photo or enter the date below.";
    note.textContent=guidance;
    fill(choice);
    choices.onchange=()=>{
      note.textContent=guidance;
      fill(choices.value===""?null:options[Number(choices.value)]);
    };
    date.oninput=type.onchange=()=>{
      choices.value="";
      note.textContent=date.value?"Check your date and its type against the label.":guidance;
    };
    text.textContent=lines.join("\n")||"No text detected.";
    results.hidden=false;
  }
  review.onclick=()=>edit({name:name.value.trim(),kind:name.value.trim()===product.name?product.kind:undefined,
    exp:date.value,type:date.value?type.value:"Unknown"});
  function lock(on) {
    busy=on;
    for(const el of [input,retry,turn,review,date,type,choices,name])el.disabled=on;
    clear.disabled=on||!selection;
    preview.style.touchAction=on?"auto":"none";
    results.setAttribute("aria-busy",String(on));
  }
  async function run(file) {
    if(busy)return;
    lock(true);
    let timer,worker,partialResult,phase="Opening the image",failure,rejectScan,stage="image";
    status.textContent=phase+"…";
    try {
      if(file) {
        selection=start=page=null;
        tools.hidden=results.hidden=true;
        name.value=initialName="";product={};
        page=await openPhoto(file);
        if(!active())return;
        tools.hidden=false;
        paint();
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
      const result=await Promise.race([readLabel(worker,page,selection,s=>{phase=s;status.textContent=s+"…";},r=>{partialResult=r;}),failure]);
      if(!active())return;
      if(!file && !result.options.length && date.value) {
        status.textContent="No clearer date found. Your previous date is still shown for review.";
        text.textContent=result.lines.join("\n")||"No text detected.";
      } else {
        display(result);
        status.textContent=result.dark || result.lowContrast ? "Lighting adjusted. Check each digit against the photo." : "";
      }
    } catch(err) {
      if(!active())return;
      status.textContent=stage==="image"?"This image could not be opened. Choose a JPG, PNG or WebP.":
        err.message==="timeout"?"Scanning timed out. Select just the date and try again.":
        stage==="engine"?"The text reader could not load. Reload Sprout or enter the date manually.":
        "Could not read this area. Select the printed date or type it below.";
      if(partialResult?.lines.length && (results.hidden || partialResult.options.length))display(partialResult);
      else if(results.hidden && page)display({product:{},lines:[],options:[],partial:[]});
    } finally {
      cancel=null;
      clearTimeout(timer);
      lock(false);
      await worker?.terminate();
    }
  }
  input.onchange=()=>{const file=input.files[0];input.value="";if(file)run(file);};
  retry.onclick=()=>run();
}
