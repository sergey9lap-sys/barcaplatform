"use client";
import {useState} from 'react';
import {renderClubCard,type ExportBlock} from './club-export';
import {assetPath} from '@/lib/asset-path';
// Minimal image PDF: JPEG pages + explicit byte offsets. No external fonts/network.
async function pdf(pages:Blob[]){
 const enc=new TextEncoder(),parts:Uint8Array[]=[],offsets:number[]=[0];let offset=0;
 const put=(x:string|Uint8Array)=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);offset+=b.length;};
 const obj=(n:number,text:string)=>{offsets[n]=offset;put(`${n} 0 obj\n${text}\nendobj\n`);};
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 for(let i=0;i<pages.length;i++){
  const image=await createImageBitmap(pages[i]),c=document.createElement('canvas');c.width=image.width;c.height=image.height;c.getContext('2d')!.drawImage(image,0,0);image.close();
  const jpeg=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Не удалось подготовить страницу')),'image/jpeg',.9));
  const bytes=new Uint8Array(await jpeg.arrayBuffer()),id=3+i*3,w=595,h=Math.round(c.height/c.width*595),scale=w/c.width,iw=w,ih=h,stream=`q ${iw.toFixed(3)} 0 0 ${ih.toFixed(3)} ${((w-iw)/2).toFixed(3)} ${(h-ih).toFixed(3)} cm /Im${i} Do Q`;
  obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im${i} ${id+1} 0 R >> >> /Contents ${id+2} 0 R >>`);
  offsets[id+1]=offset;put(`${id+1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);put(bytes);put('\nendstream\nendobj\n');obj(id+2,`<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}\nendstream`);
 }
 const start=offset;put(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(const o of offsets.slice(1))put(`${String(o).padStart(10,'0')} 00000 n \n`);put(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);
 return new Blob(parts as BlobPart[],{type:'application/pdf'});
}
export function IssueReader({title,subtitle,blocks,notify,prepare}:{title:string;subtitle:string;blocks:ExportBlock[];notify:(s:string)=>void;prepare?:(b:ExportBlock)=>Promise<ExportBlock>}){
 const [excluded,setExcluded]=useState<string[]>([]),[page,setPage]=useState(0),[busy,setBusy]=useState(false),selected=blocks.filter((b,i)=>!excluded.includes(b.title+'-'+i)),index=Math.min(page,Math.max(0,selected.length-1)),current=selected[index];
 async function save(all:boolean){if(busy||!current)return;setBusy(true);try{const chosen=all?selected:[current],images=[];for(const b of chosen)images.push(await renderClubCard(title,subtitle,[prepare?await prepare(b):b]));const blob=all?await pdf(images):images[0];if(all){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='barca-match-issue.pdf';link.target='_blank';link.rel='noopener';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);notify('PDF готов. Если Telegram открыл предпросмотр, сохраните файл через меню «Поделиться».');}else{const saver=await import(/* webpackIgnore: true */assetPath('/telegram/save-card.js?v=1'));await saver.saveCard(blob,`barca-match-issue-${Date.now()}.png`);}}catch(e){notify((e as Error).message);}finally{setBusy(false);}}
 return <section className="bv-workbench"><h2>Листать мой выпуск</h2><details><summary>Выбрать страницы ({selected.length})</summary>{blocks.map((b,i)=><label key={i}><span><input type="checkbox" checked={!excluded.includes(b.title+'-'+i)} onChange={()=>{const k=b.title+'-'+i;setExcluded(excluded.includes(k)?excluded.filter(x=>x!==k):[...excluded,k]);setPage(0);}}/> {b.title}</span></label>)}</details>{current?<><article className="bv-club-issue bv-issue-page" key={index}><h3>{current.title}</h3>{current.lines?.map((line,i)=><p key={i}>{line}</p>)}</article><nav><button disabled={index===0} onClick={()=>setPage(index-1)}>Назад</button><span aria-live="polite">{index+1} / {selected.length}</span><button disabled={index===selected.length-1} onClick={()=>setPage(index+1)}>Дальше</button></nav><nav><button className="bv-primary" disabled={busy} onClick={()=>save(true)}>{busy?'Собираем…':'Скачать выбранные страницы PDF'}</button><button className="bv-action-secondary" disabled={busy} onClick={()=>save(false)}>Эта страница картинкой</button></nav></>:<p>Выберите хотя бы одну страницу.</p>}<p className="bv-insight-note">Состав PDF совпадает с отмеченными страницами. Данные берём из ваших сохранённых выборов.</p></section>;
}
