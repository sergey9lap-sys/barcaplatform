import {assetPath} from '@/lib/asset-path';
export async function showPng(original:Blob,filename:string){
 let blob=original;
 try{
  const format=async()=>{const m=await import(/* webpackIgnore: true */assetPath('/telegram/card-styles.js?v=collection-print-1'));return m.formatCard(original,filename,false);};
  blob=await Promise.race([format(),new Promise<Blob>(r=>setTimeout(()=>r(original),7000))]);
 }catch{/* The rendered card remains usable offline. */}
 if(document.querySelector('[data-bv-save-host]')&&(navigator.maxTouchPoints>0||/iPhone|iPad|Android/i.test(navigator.userAgent))){
  window.dispatchEvent(new CustomEvent('bv:card-ready',{detail:{blob,filename}}));return {preview:true};
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return {preview:false};
}
