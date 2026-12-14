import {assetPath} from '@/lib/asset-path';
export type ExportBlock={title:string;lines?:string[];image?:string;imageHeight?:number};
export async function renderClubCard(title:string,subtitle:string,blocks:ExportBlock[]){
 await document.fonts.ready;
 const c=document.createElement('canvas');c.width=1080;c.height=600;const print=await import(/* webpackIgnore: true */assetPath('/telegram/export-themes.js?v=collection-print-1'));
 const ctx:CanvasRenderingContext2D=print.themedContext(c);
 const wrap=(text:string,width:number)=>{const lines:string[]=[];let line='';for(const word of String(text).split(/\s+/)){const next=(line+' '+word).trim();if(ctx.measureText(next).width<=width){line=next;continue;}if(line)lines.push(line);line='';for(const letter of word){if(line&&ctx.measureText(line+letter).width>width){lines.push(line);line='';}line+=letter;}}if(line)lines.push(line);return lines;};
 ctx.font='28px Arial';
 const prepared=await Promise.all(blocks.map(async b=>{let im:HTMLImageElement|null=null;if(b.image){im=new Image();im.src=b.image.startsWith('data:')?b.image:assetPath(b.image);try{await Promise.race([im.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),10000))]);}catch{im=null;}}ctx.font='28px Arial';const wrapped=(b.lines||[]).flatMap(t=>wrap(t,900));ctx.font='bold 31px Arial';const heading=wrap(b.title,950);const fittedHeight=im?Math.min(960/im.width,(b.imageHeight||430)/im.height)*im.height:0;return {...b,im,wrapped,heading,fittedHeight};}));
 ctx.font='bold 45px Arial';const titleLines=wrap(title,960);ctx.font='25px Arial';const subLines=wrap(subtitle,960);
 const h=165+titleLines.length*54+subLines.length*36+35+prepared.reduce((n,b)=>n+70+b.heading.length*40+b.wrapped.length*42+(b.im?b.fittedHeight+20:0),0);
 c.height=Math.max(1000,h+120);ctx.fillStyle='#121b2a';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#784052';ctx.fillRect(54,48,972,8);ctx.fillStyle='#d7b582';ctx.font='bold 22px Arial';ctx.fillText('1899 BARCELONA VISION',54,100);
 ctx.fillStyle='#fff';ctx.font='bold 45px Arial';let y=165;for(const line of wrap(title,960)){ctx.fillText(line,54,y);y+=54;}ctx.font='25px Arial';ctx.fillStyle='#c9bdab';for(const line of wrap(subtitle,960)){ctx.fillText(line,54,y);y+=36;}y+=35;
 for(const b of prepared){ctx.fillStyle='#d7b582';ctx.font='bold 31px Arial';for(const line of wrap(b.title,950)){ctx.fillText(line,54,y);y+=40;}if(b.im){const hh=b.imageHeight||430,scale=Math.min(960/b.im.width,hh/b.im.height),w=b.im.width*scale,height=b.im.height*scale;ctx.drawImage(b.im,54+(960-w)/2,y,w,height);y+=height+20;}ctx.font='28px Arial';ctx.fillStyle='#f0e3d0';for(const line of b.wrapped){ctx.fillText(line,54,y+30);y+=42;}y+=32;ctx.strokeStyle='#786347';ctx.beginPath();ctx.moveTo(54,y);ctx.lineTo(1026,y);ctx.stroke();y+=38;}
 ctx.font='23px Arial';ctx.fillStyle='#d7b582';ctx.fillText('t.me/BarcelonaVision1899',54,c.height-50);
 const blob=await new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Не удалось создать картинку')),'image/png'));
 return blob;
}

export async function exportClubCard(title:string,subtitle:string,blocks:ExportBlock[],filename="club"){const blob=await renderClubCard(title,subtitle,blocks);const saver=await import(/* webpackIgnore: true */assetPath("/telegram/save-card.js?v=1"));await saver.saveCard(blob,`barca-${filename}-${Date.now()}.png`);}
