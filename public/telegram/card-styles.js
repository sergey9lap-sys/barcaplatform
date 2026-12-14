import {mountCard} from './collection-print.js?v=1';
import {currentTheme,THEMES} from './export-themes.js?v=identity-v5';
const base=new URL(import.meta.url).pathname.split('/telegram/')[0];
const load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Не удалось загрузить оформление карточки'));i.src=src;});
// The original card is fitted in full. Layout decoration never crops the actual choices.
export async function formatCard(blob,filename,preserveLayout=false){
 const style=currentTheme();if(preserveLayout||style==='classic'||!THEMES[style]||filename.startsWith('barca-dossier-'))return mountCard(blob,filename.startsWith('barca-lineup-'));
 const url=URL.createObjectURL(blob);try{
 const source=await load(url),W=1080,pad=style==='minimal'?64:42,top=style==='newspaper'?224:style==='poster'?210:164,bottom=104,bodyH=Math.round(source.height*(W-2*pad)/source.width),H=top+bodyH+bottom,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d'),t=THEMES[style];c.fillStyle=t.paper;c.fillRect(0,0,W,H);
 const texture=await load(base+'/telegram/identity-dark/'+(['newspaper','retro','minimal','ticket'].includes(style)?'paper.webp':'fabric.webp'));c.drawImage(texture,0,0,W,H);c.fillStyle=t.paper;c.globalAlpha=.72;c.fillRect(0,0,W,H);c.globalAlpha=1;
 const text=(s,x,y,size,font='Arial',color=t.ink)=>{c.fillStyle=color;c.font=`700 ${size}px ${font}`;c.textAlign='left';c.fillText(s,x,y);};
 const line=(y,width=1)=>{c.strokeStyle=t.ink;c.lineWidth=width;c.beginPath();c.moveTo(pad,y);c.lineTo(W-pad,y);c.stroke();};
 if(style==='newspaper'){text('1899 · BARCELONA VISION',pad,48,22,'Georgia');line(68,2);text('ХРОНИКА КУЛЕС',pad,135,79,'Georgia');line(158,5);line(168);text('ВЫБОР БОЛЕЛЬЩИКА  /  МОЯ КАРТОЧКА МАТЧА',pad,201,22,'Georgia');}
 else if(style==='poster'){c.fillStyle='#592532';c.fillRect(W-190,0,190,H);text('BARÇA',pad,126,132);text('МОЙ МАТЧ · МОЙ ВЫБОР',pad,175,27,'Arial','#d6b181');}
 else if(style==='retro'){c.strokeStyle=t.ink;c.lineWidth=4;c.strokeRect(18,18,W-36,H-36);c.lineWidth=1;c.strokeRect(28,28,W-56,H-56);text('FUTBOL CLUB · 1899',pad+10,66,25,'Georgia');text('АЛЬБОМ БОЛЕЛЬЩИКА',pad+10,120,51,'Georgia');}
 else if(style==='minimal'){text('1899 / BARCELONA VISION',pad,58,21);text('Мой выбор',pad,123,49);line(142);}
 else if(style==='night'){c.strokeStyle=t.accent;c.strokeRect(18,18,W-36,H-36);text('BARCELONA VISION',pad,65,30,'Arial',t.accent);text('ВЕЧЕР ФУТБОЛА',pad,124,54);}
 else if(style==='ticket'){text('FAN EDITION / 1899',pad+12,59,25);text('МОЯ КАРТОЧКА МАТЧА',pad+12,119,48);c.strokeStyle=t.accent;c.setLineDash([9,9]);c.beginPath();c.moveTo(20,20);c.lineTo(20,H-20);c.moveTo(W-20,20);c.lineTo(W-20,H-20);c.stroke();c.setLineDash([]);}
 c.drawImage(source,pad,top,W-2*pad,bodyH);
 if(style==='newspaper')line(top+bodyH+22,2);
 text('1899 Barcelona Vision',pad,H-43,23,style==='newspaper'?'Georgia':'Arial');c.textAlign='right';c.fillText('t.me/BarcelonaVision1899',W-pad,H-43);c.textAlign='left';
 const result=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!result)throw Error('Не удалось оформить карточку');return result;
 }finally{URL.revokeObjectURL(url);}
}
