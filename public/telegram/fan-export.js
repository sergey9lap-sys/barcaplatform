import {themedContext} from './export-themes.js?v=1';
import {saveCard} from './save-card.js?v=1';
// One original, downloadable result; only supplied personal data, never invented outcomes.
const load=src=>new Promise(resolve=>{if(!src)return resolve(null);const image=new Image(),timer=setTimeout(()=>resolve(null),6000);image.onload=()=>{clearTimeout(timer);resolve(image);};image.onerror=()=>{clearTimeout(timer);resolve(null);};image.src=src;});
function wrap(ctx,text,x,y,width,size,color='#c2d0e8',max=3){ctx.font=`500 ${size}px Arial,sans-serif`;ctx.fillStyle=color;let line='',row=0;for(const word of String(text||'').split(/\s+/)){const next=(line?line+' ':'')+word;if(ctx.measureText(next).width>width&&line){ctx.fillText(line,x,y+row*size*1.35);row++;line=word;if(row>=max)return;}else line=next;}if(line&&row<max)ctx.fillText(line,x,y+row*size*1.35);}
function lines(ctx,text,width,size){ctx.font=`500 ${size}px Arial,sans-serif`;const result=[];let line='';for(const char of String(text||'')){if(char==='\n'||ctx.measureText(line+char).width>width){result.push(line.trimEnd());line=char==='\n'?'':char;}else line+=char;}if(line)result.push(line.trimEnd());return result;}
export async function downloadFanCard({heading,subtitle,name,rows=[]}){
 await document.fonts.ready;const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const c=themedContext(canvas);if(!c)throw Error('Не удалось подготовить картинку');
 const bg=c.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#172e63');bg.addColorStop(.48,'#08142d');bg.addColorStop(1,'#42142c');c.fillStyle=bg;c.fillRect(0,0,1080,1350);
 c.textBaseline='top';c.fillStyle='#f7f8ff';c.font='800 58px Arial,sans-serif';wrap(c,heading,64,72,952,58,'#f7f8ff',2);wrap(c,subtitle,64,230,952,28,'#f3cf72',2);wrap(c,name,64,317,952,24,'#c2d0e8',1);
 const items=rows.slice(0,5),pictures=await Promise.all(items.map(r=>load(r.image)));
 // Size each row to its complete text. A valid 200-character verdict must survive export.
 const prepared=items.map((r,i)=>{const width=pictures[i]?800:915,titles=lines(c,r.title,width,30),body=lines(c,r.text,width,22);return {titles,body,height:Math.max(140,44+titles.length*40.5+14+body.length*29.7)};});
 let y=400;
 for(let i=0;i<items.length;i++){const image=pictures[i],{titles,body,height}=prepared[i];c.fillStyle='#101b35';c.beginPath();c.roundRect(54,y,972,height,16);c.fill();let x=80;if(image){c.save();c.beginPath();c.arc(125,y+height/2,43,0,Math.PI*2);c.clip();const scale=Math.max(86/image.naturalWidth,86/image.naturalHeight);c.drawImage(image,125-image.naturalWidth*scale/2,y+height/2-43,image.naturalWidth*scale,image.naturalHeight*scale);c.restore();x=190;}c.font='500 30px Arial,sans-serif';c.fillStyle='#f7f8ff';titles.forEach((line,j)=>c.fillText(line,x,y+22+j*40.5));c.font='500 22px Arial,sans-serif';c.fillStyle='#c2d0e8';body.forEach((line,j)=>c.fillText(line,x,y+22+titles.length*40.5+14+j*29.7));y+=height+16;}
 c.fillStyle='#f3cf72';c.font='700 23px Arial,sans-serif';c.fillText('1899 Barcelona Vision',64,1245);c.fillStyle='#c2d0e8';c.font='500 21px Arial,sans-serif';c.fillText('t.me/barcavisionbot',64,1287);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Не удалось сохранить картинку');await saveCard(blob,`barca-fan-card-${Date.now()}.png`);
}
