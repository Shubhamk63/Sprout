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

export function productFromLabel(lines) {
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
const labelPattern = /(?<![A-Z])(?:BEST[\s.-]*(?:BEFORE|BEF|BY|IF\s+USED\s+BY)|B[ .-]*B(?:[ .-]*E)?|USE[\s.-]*(?:BEFORE|BY)|EXP(?:IRY|IRES?|IRATION)?|M[ .-]*F[ .-]*[DG]|MFGD|MANUFACTURED?|MANUFACTURING|DATE OF MANUFACTURE|PACK(?:ING|AGED|ED)?|P[ .-]*K[ .-]*D|PROD(?:UCED|UCTION)?|LOT|BATCH|SELL[\s-]*BY|MRP|P\.?K\.?G|소비기한|유통기한|까지)(?![A-Z])/giu;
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
    .replace(/\s+/g," ").trim().replace(/(?<=\d)(?=(?!(?:ST|ND|RD|TH)\b)[A-HJ-NP-Z])/g," ").replace(/\b0CT/g,"OCT").replace(/\bN0V/g,"NOV")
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
  // Korean packages commonly print YY.MM.DD (for example 25.10.10).
  // Preserve the existing day-first interpretation as an alternative when
  // all three components are <= 12/31; never silently choose between them.
  const yyFirst=/\b(\d{2})\.(\d{1,2})\.(\d{1,2})(?=\b|\s)/.exec(value);
  if(yyFirst){
    const y=+yyFirst[1],m=+yyFirst[2],d=+yyFirst[3];
    const iso=calendar(d,m,2000+y);
    if(iso && !orderKnown)found.push({exp:iso,type,evidence,ambiguous:true});
  }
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

export function inspectDates(lines) {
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
      const type=!label?"Unknown":/^B/.test(label)||label.includes("유통기한")?"Best-before":"Use-by";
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

export function resolveDates(scans) {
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

export function dateFromLabel(lines) {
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

export async function openPhoto(file) {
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

export function rotatePhoto(page) {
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
export function improveLighting(frame, w, h, pad=0) {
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

// A clean black/white pass is especially useful for dot-matrix expiry stamps
// on grey or reflective film. Otsu's threshold avoids a fixed brightness
// assumption; the original colour/contrast passes remain available in reads.
function binarize(canvas) {
  const g=canvas.getContext("2d"), frame=g.getImageData(0,0,canvas.width,canvas.height), p=frame.data;
  const hist=new Uint32Array(256); let total=0;
  for(let i=0;i<p.length;i+=4){const v=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;hist[v]++;total++;}
  let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];
  let weight=0,between=0,sumBackground=0,cut=128;
  for(let i=0;i<256;i++){
    weight+=hist[i];if(!weight)continue;const rest=total-weight;if(!rest)break;
    sumBackground+=i*hist[i];const mean=sumBackground/weight, other=(sum-sumBackground)/rest;
    const score=weight*rest*(mean-other)*(mean-other);if(score>between){between=score;cut=i;}
  }
  for(let i=0;i<p.length;i+=4){const v=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;const out=v<cut?0:255;p[i]=p[i+1]=p[i+2]=out;}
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

export function mergeResults(first,extra) {
  if(!extra)return first;
  const dates=resolveDates([first,extra].map(s=>({entries:s.options,partial:s.partial})));
  return {...first,...dates,lines:[...new Set([...extra.lines,...first.lines])],
    product:extra.product.name?extra.product:(extra.lines.length>5 && !extra.lines.some(line=>line.toLowerCase().includes(first.product.name.toLowerCase()))?{name:""}:first.product)};
}

// Tesseract's page text includes guesses made on decoration and photographs.
// Keep complete lines only when their word-weighted confidence is credible.
// Never repair digits here: an uncertain date must remain uncertain.
export function readableText(data) {
  if(!data.blocks?.length)return data.text||"";
  const lines=data.blocks.flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[]));
  if(!lines.length)return data.text||"";
  return lines.filter(line=>{
    const words=(line.words||[]).filter(w=>/[\p{L}\p{N}]/u.test(w.text||""));
    const count=words.reduce((n,w)=>n+w.text.length,0);
    const confidence=count?words.reduce((n,w)=>n+w.confidence*w.text.length,0)/count:line.confidence;
    return confidence>=45 && (line.text?.match(/[\p{L}\p{N}]/gu)||[]).length>=2;
  }).map(line=>line.text.trim()).join("\n");
}

export function analyseReads(reads) {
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
  return {product,lines,nameNeedsCheck:!!product.name && !known({product}),...resolveDates(passes)};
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

export async function readLabel(worker,page,rect,progress=()=>{},onPartial=()=>{},options={}) {
  const box=rect || {x:0,y:0,w:page.width,h:page.height};
  const {canvas,scale}=prepare(page,box,!!rect);
  const reads=[];
  const pass=async(input,mode,blocks=false)=>{
    await worker.setParameters({tessedit_pageseg_mode:String(mode),user_defined_dpi:"300"});
    const {data}=await worker.recognize(input,{}, {text:true,blocks:true});
    reads.push({text:readableText(data),confidence:data.confidence,dateOnly:input!==canvas});
    onPartial(analyseReads(reads));
    return data;
  };
  progress(rect?"Reading the selected stamp":"Reading the label");
  const first=await pass(canvas,rect?(box.w>box.h*4?7:6):3,!rect);
  let result=analyseReads(reads);
  if(result.choice && first.confidence>=82 && (rect || result.product.name))return result;
  // A scene photo is a poor fit for the document reader. Hand it to the
  // text-region detector instead of spending three more passes on texture.
  if(!rect && options.sceneFallback && first.confidence<35 && !result.choice)
    return {...result,lowContrast:true,sceneFallback:true};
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
    // Keep a thresholded numeric pass when a visible date is present. This
    // catches dot-matrix strokes that the colour pass confuses (2/7, 5/6),
    // while leaving every candidate visible for review.
    if(!rect && result.lines.some(line=>/20\d{2}[.\/-]\d{1,2}[.\/-]\d{1,2}/.test(line))){
      progress("Checking the stamp in black and white");
      binarize(canvas);
      await pass(canvas,7);
      result=analyseReads(reads);
    }
    return {...result,...stats};
  } catch(error) {
    if(!result.lines.length)throw error;
    return result;
  }
}
