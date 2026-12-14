import {formatCard} from './card-styles.js?v=collection-print-1';
// Never navigate a mobile Mini App to a blob URL: iOS may replace the app with an unclosable image.
export async function saveCard(blob,filename,{preserveLayout=false}={}){
 if(!(blob instanceof Blob)||blob.type!=='image/png')throw Error('Не удалось подготовить PNG');
 blob=await formatCard(blob,filename,preserveLayout);
 const mobile=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||navigator.maxTouchPoints>0;
 if(mobile&&document.querySelector('[data-bv-save-host]')){window.dispatchEvent(new CustomEvent('bv:card-ready',{detail:{blob,filename}}));return {preview:true};}
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;link.target='_blank';link.rel='noopener';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return {preview:false};
}

