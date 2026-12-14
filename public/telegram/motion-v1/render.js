import {gifWriter,makePalette} from './gif.js';
const base=new URL(import.meta.url).pathname.split('/telegram/')[0];
const path=s=>s?.startsWith('/')&&base&&!s.startsWith(base+'/')?base+s:s;
async function image(src){if(!src)return null;return new Promise((resolve,reject)=>{const i=new Image(),timer=setTimeout(()=>reject(Error('Не удалось загрузить оформление. Попробуйте ещё раз.')),12000);i.onload=()=>{clearTimeout(timer);resolve(i);};i.onerror=()=>{clearTimeout(timer);reject(Error('Изображение недоступно'));};i.src=path(src);});}
function contain(x,i,l,t,w,h){if(!i)return;const z=Math.min(w/i.width,h/i.height);x.drawImage(i,l+(w-i.width*z)/2,t+(h-i.height*z)/2,i.width*z,i.height*z);}
function cover(x,i,l,t,w,h){if(!i)return;const z=Math.max(w/i.width,h/i.height);x.save();x.beginPath();x.rect(l,t,w,h);x.clip();x.drawImage(i,l+(w-i.width*z)/2,t+(h-i.height*z)/2,i.width*z,i.height*z);x.restore();}
function lines(x,s,y,size=26,color='#fff',max=3){x.font=`700 ${size}px Arial`;x.fillStyle=color;x.textAlign='center';const words=String(s||'').split(' ');let line='',n=0;for(const word of words){if(x.measureText(line+' '+word).width>510&&line){x.fillText(line,300,y);y+=size*1.25;n++;line='';if(n>=max)return y;}line+=(line?' ':'')+word;}if(line)x.fillText(line,300,y);return y+size*1.25;}
export async function prepare(config){
 const [background,player,frame,item]=await Promise.all([config.background,config.player,config.frame,config.item].map(image));
 return (canvas,phase=1)=>{
  const x=canvas.getContext('2d');x.save();x.scale(canvas.width/600,canvas.height/750);x.fillStyle='#09142b';x.fillRect(0,0,600,750);
  const t=Math.max(0,Math.min(1,phase)),wave=Math.sin(t*Math.PI*2);
  cover(x,background,0,0,600,750);
  if(background){x.fillStyle='#07102788';x.fillRect(0,0,600,750);}
  if(config.mode==='scene'||config.mode==='legend'){
   cover(x,background,20,175,560,374);
   const g=x.createLinearGradient(-300+t*1100,0,200+t*1100,500);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#ffe7b52b');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(20,175,560,374);
   x.save();x.globalAlpha=config.mode==='legend'?Math.min(1,t*4):1;contain(x,player,70,180,460,360);x.restore();
   if(item){x.save();x.translate(490,480);x.rotate(wave*.025);contain(x,item,-80,-80,160,160);x.restore();}contain(x,frame,20,175,560,374);
  }else if(config.mode==='reaction'||config.mode==='reward'||config.mode==='souvenir'){
   x.save();x.translate(300,365);x.rotate(wave*.035);const z=1+Math.sin(t*Math.PI)*.035;x.scale(z,z);contain(x,item||player,-185,-185,370,370);x.restore();
  }else if(config.mode==='card'){
   contain(x,player,20,110,560,560);x.save();x.globalAlpha=.12*(1-t);x.fillStyle='#fff';x.fillRect(20,110,560,560);x.restore();
  }else{
   x.fillStyle=config.mode==='ticket'?'#e9dbbb':'#101f3ce8';x.beginPath();x.roundRect(30,160,540,400,18);x.fill();
   contain(x,item,185,185,230,180);
   let y=lines(x,config.match||'',402,27,config.mode==='ticket'?'#182238':'#fff');
   lines(x,config.detail||'',y+18,23,config.mode==='ticket'?'#712f42':'#efc5d5');
   x.save();x.translate(300,525);x.rotate(-.09);x.strokeStyle='#ac154c';x.lineWidth=3;x.strokeRect(-120,-24,240,48);x.globalAlpha=Math.min(1,t*3);lines(x,config.stamp||'МОЙ МАТЧ',8,21,'#ac154c',1);x.restore();
  }
  lines(x,config.title||'1899 Barcelona Vision',75,30,'#f5e3b1',2);
  lines(x,config.subtitle||'',622,23,'#e4eafa',2);
  x.fillStyle='#0a112be8';x.fillRect(0,700,600,50);lines(x,'t.me/BarcelonaVision1899',732,17,'#d4b973',1);x.restore();
 };
}
export async function exportGif(draw,{signal,onProgress=()=>{}}={}){
 const c=document.createElement('canvas');c.width=480;c.height=600;const x=c.getContext('2d',{willReadFrequently:true});draw(c,.5);const palette=makePalette(x.getImageData(0,0,c.width,c.height).data),gif=gifWriter(c.width,c.height,palette);
 for(let n=0;n<18;n++){if(signal?.aborted)throw new DOMException('Отменено','AbortError');draw(c,n/17);gif.frame(x.getImageData(0,0,c.width,c.height).data,12);onProgress(Math.round((n+1)/18*100));await new Promise(r=>setTimeout(r,0));}
 const blob=gif.finish();if(blob.size>6000000)throw Error('Анимация получилась слишком большой. Сохраните обычную карточку.');return blob;
}
