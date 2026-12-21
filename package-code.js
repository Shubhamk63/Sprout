import {decodeSymbols} from "./zxing-local.js";

// Only decode GS1 element strings from a GS1-aware decoder, or a Digital
// Link with a valid primary GTIN. Never visit a URL supplied by a package.
function validGTIN(gtin){
  return /^\d{14}$/.test(gtin) && [...gtin].reduce((sum,n,i)=>sum+Number(n)*(i%2?1:3),0)%10===0;
}
export function barcodeDates(symbols){
  const found=new Map();
  for(const symbol of symbols){
    const {text,contentType,format}=symbol;
    if(symbol.isValid===false)continue;
    let pairs=[];
    if(contentType==="GS1"){
      pairs=[...text.matchAll(/\((\d{2,4})\)([^()]*)/g)].map(m=>[m[1],m[2]]);
    } else if(/^https?:\/\//i.test(text)){
      try{
        const url=new URL(text);
        const path=url.pathname.match(/\/01\/(\d{14})(?:\/|$)/);
        if(!path)continue;
        pairs=[["01",path[1]],...url.searchParams];
      }catch{continue;}
    }
    if(!validGTIN(pairs.find(([id])=>id==="01")?.[1]||""))continue;
    for(const [id,value] of pairs){
      if(!["15","17"].includes(id)||!/^\d{6}$/.test(value))continue;
      const year=2000+Number(value.slice(0,2)),month=Number(value.slice(2,4)),day=Number(value.slice(4));
      if(!month||month>12||!day||day>new Date(Date.UTC(year,month,0)).getUTCDate())continue;
      const exp=year+"-"+value.slice(2,4)+"-"+value.slice(4);
      const type=id==="17"?"Use-by":"Best-before";
      found.set(exp+type,{exp,type,evidence:"GS1 "+format+" ("+id+") "+value,ambiguous:false});
    }
  }
  return [...found.values()];
}
export async function readPackageCode(page){
  const scale=Math.min(1,2200/Math.max(page.width,page.height));
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(page.width*scale));
  c.height=Math.max(1,Math.round(page.height*scale));
  const ctx=c.getContext("2d");
  ctx.drawImage(page,0,0,c.width,c.height);
  const symbols=await decodeSymbols(ctx.getImageData(0,0,c.width,c.height));
  const options=barcodeDates(symbols);
  return {options,choice:options.length===1?options[0]:null,partial:[],lines:options.map(x=>x.evidence),
    product:{name:""},message:options.length?"Date found in the GS1 code. Verify it against the package.":
      symbols.length?"Code detected without a readable GS1 expiry or best-before date. Choose a photo of the printed date.":
      "No code detected. Include the whole barcode and its white border, or scan the printed date."};
}
