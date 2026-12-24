// Optional public catalog lookup. Send only a validated GTIN; never a photo,
// label transcript, account ID, or expiry date. Catalog records need review.
export function validProductCode(code){
  return typeof code==='string' && /^(?:\d{8}|\d{12,14})$/.test(code) && !/^0+$/.test(code) &&
    [...code.padStart(14,'0')].reduce((s,n,i)=>s+Number(n)*(i%2?1:3),0)%10===0;
}
export function catalogProduct(data,gtin){
  const record=data?.product;
  const equivalent=code=>validProductCode(code) && code.padStart(14,'0')===gtin.padStart(14,'0');
  if(!validProductCode(gtin) || data?.status!==1 || !record || !equivalent(String(data.code||'')) || !equivalent(String(record.code||'')))return null;
  const raw=record.product_name_en||record.product_name;
  if(typeof raw!=='string')return null;
  const name=raw.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
  // Do not truncate a catalog title into a different product name.
  if(name.length<2 || name.length>60)return null;
  return {name,source:'Open Food Facts',code:gtin};
}
export async function lookupProduct(gtin,{signal,fetcher=fetch,timeout=5000}={}){
  if(!validProductCode(gtin))return null;
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  if(signal?.aborted)return null;
  signal?.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(cancel,timeout);
  try{
    const response=await fetcher('https://world.openfoodfacts.org/api/v2/product/'+gtin+'.json?fields=code,product_name,product_name_en',{
      signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'
    });
    if(!response.ok)return null;
    return catalogProduct(await response.json(),gtin);
  }catch{return null;}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}
}
