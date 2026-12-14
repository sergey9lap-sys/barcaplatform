import {saveCard} from './save-card.js?v=1';
import {themedContext} from './export-themes.js?v=1';
const base=new URL(import.meta.url).pathname.split('/telegram/')[0];
const image=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Не удалось загрузить изображение карточки'));i.src=base+src;});
function label(c,text,x,y,size=28,color='#f6f6ff'){c.font=`700 ${size}px Onest, sans-serif`;c.fillStyle=color;c.fillText(text,x,y);}
function wrap(c,text,x,y,width,size=25,color='#35271f'){c.font=`600 ${size}px Onest, sans-serif`;c.fillStyle=color;let line='',row=y;for(const word of text.split(' ')){if(c.measureText(line+word).width>width&&line){c.fillText(line,x,row);row+=size*1.45;line='';}line+=word+' ';}if(line)c.fillText(line,x,row);return row+size*1.45;}
export async function downloadSupporter({title,lines,dossier}){
 await document.fonts.ready;
 if(dossier?.board){const board=await image(dossier.board),canvas=document.createElement('canvas');canvas.width=board.naturalWidth;canvas.height=board.naturalHeight+84;const c=canvas.getContext('2d');c.drawImage(board,0,0);c.fillStyle='#080f26';c.fillRect(0,board.naturalHeight,canvas.width,84);c.fillStyle='#f6f6ff';c.font='700 23px Onest, sans-serif';c.fillText('1899 Barcelona Vision',28,board.naturalHeight+50);c.textAlign='right';c.fillText('t.me/BarcelonaVision1899',canvas.width-28,board.naturalHeight+50);const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Не удалось подготовить доску');await saveCard(blob,'barca-dossier-'+dossier.id+'-'+Date.now()+'.png');return;}
const canvas=document.createElement('canvas');canvas.width=dossier?1536:1080;canvas.height=dossier?1224:1350;const c=dossier?canvas.getContext('2d'):themedContext(canvas);if(!dossier){let needed=245;for(const line of lines)needed=wrap(c,line,64,needed,952,34,'#eff4ff')+38;canvas.height=Math.max(1350,Math.ceil(needed+280));}c.fillStyle='#0b1832';c.fillRect(0,0,canvas.width,canvas.height);
 label(c,'1899 BARCELONA VISION',54,62,24,'#f2cb67');label(c,title,54,124,dossier?42:44);
 if(dossier){
  const board=await image('/telegram/opponents/investigation-board-v2.webp');c.drawImage(board,0,160,1536,1024);
  label(c,dossier.name,606,292,29,'#35271f');label(c,'План на игру',606,335,23,'#544033');
  const nodes=[{x:300,y:340,w:205,h:205,a:-.12},{x:1260,y:320,w:180,h:185,a:.15},{x:1260,y:760,w:180,h:200,a:.10}];
  for(let i=0;i<3;i++){const p=dossier.players[i],photo=await image(p.image),n=nodes[i];c.save();c.translate(n.x,n.y+160);c.rotate(n.a);const fit=Math.min(n.w/photo.naturalWidth,n.h/photo.naturalHeight),pw=photo.naturalWidth*fit,ph=photo.naturalHeight*fit;c.drawImage(photo,-pw/2,-n.h/2+(n.h-ph)/2,pw,ph);c.fillStyle='#e8ddc6';c.fillRect(-125,n.h/2+5,250,65);wrap(c,p.name,-118,n.h/2+32,236,22,'#35271f');c.restore();}
  label(c,'Где опасно',194,842,24,'#35271f');let y=883;for(const p of dossier.players)y=wrap(c,p.focus,194,y,220,21,'#35271f')+14;
  label(c,'Проверено '+dossier.checked,620,1145,20,'#ece0c5');label(c,'t.me/BarcelonaVision1899',1010,1210,23,'#f2cb67');
 }
 else{let y=245;for(const line of lines){y=wrap(c,line,64,y,952,34,'#eff4ff')+38;}label(c,'Карточка от '+new Date().toLocaleDateString('ru'),64,canvas.height-160,24,'#b9cce8');label(c,'t.me/BarcelonaVision1899',64,canvas.height-70,27,'#f2cb67');}
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Не удалось создать карточку');await saveCard(blob,'barca-community-'+Date.now()+'.png');
}
