import {themedContext} from './export-themes.js?v=collection-print-1';
const MEDIA_BASE=new URL(import.meta.url).pathname.split("/telegram/")[0];
const publicPath=src=>typeof src==="string"&&src.startsWith("/")&&MEDIA_BASE&&!src.startsWith(MEDIA_BASE+"/")?MEDIA_BASE+src:src;
const W=1080,IMAGE_TIMEOUT=8000;
function image(src){return new Promise(resolve=>{if(!src)return resolve(null);const im=new Image();let settled=false;const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);im.onload=null;im.onerror=null;resolve(value);};const timer=setTimeout(()=>{finish(null);im.removeAttribute('src');},IMAGE_TIMEOUT);im.onload=()=>finish(im.naturalWidth||im.width?im:null);im.onerror=()=>finish(null);im.src=publicPath(src);});}
function rounded(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function text(c,s,x,y,size=25,color='#f0e3d0',weight=600,align='left'){c.font=`${weight} ${size}px Onest, sans-serif`;c.fillStyle=color;c.textAlign=align;c.fillText(String(s),x,y);}
function lines(c,value,width,size,weight=700){c.font=`${weight} ${size}px Onest, sans-serif`;const result=[];let line='';for(const word of String(value??'').split(/\s+/).filter(Boolean)){const next=line?line+' '+word:word;if(c.measureText(next).width<=width){line=next;continue;}if(line){result.push(line);line='';}for(const letter of word){if(line&&c.measureText(line+letter).width>width){result.push(line);line='';}line+=letter;}}if(line)result.push(line);return result.length?result:[''];}
function portrait(c,im,p,x,y,size){c.save();c.beginPath();c.roundRect(x,y,size,size,13);c.clip();c.fillStyle='#202936';c.fillRect(x,y,size,size);if(im){const side=Math.min(im.width,im.height);c.drawImage(im,(im.width-side)/2,0,side,side,x,y,size,size);}else{text(c,p.name[0],x+size/2,y+size*.68,size*.5,'#fff',700,'center');}c.restore();}
function wrapped(c,s,x,y,width,size,color='#f0e3d0',align='left',weight=700){const rows=lines(c,s,width,size,weight);rows.forEach((line,i)=>text(c,line,x,y+i*size*1.25,size,color,weight,align));return rows.length;}
export async function exportCard(kind,m,d,players){
 // A card represents the exact choice at the moment export starts, even if the editor changes while images load.
 m=structuredClone(m);d=structuredClone(d||{});players=structuredClone(players||[]);
 if(!['lineup','prediction','fantasy','rating','grade','community'].includes(kind)||!m||!Number.isFinite(Date.parse(m.kickoff)))throw Error('Не удалось прочитать матч для карточки — откройте раздел заново');
 if(kind==='community'&&(!['lineup','prediction','fantasy','grades'].includes(d.kind)||!d.report||d.report.hidden||d.report.matchId!==m.id))throw Error('Данные отчёта обновились — выберите матч заново');
 if(kind==='community'&&!(Number.isFinite(d.report[d.kind]?.total)&&d.report[d.kind].total>0))throw Error('Для этой карточки пока нет сохранённых выборов');
 if(kind==='prediction'&&![d.homeScore,d.awayScore].every(n=>Number.isInteger(n)&&n>=0&&n<=20))throw Error('Укажите целый счёт от 0 до 20 перед скачиванием');
 const reportRows=kind==='community'?(d.report[d.kind]?.rows||[]):[];
 const ids=kind==='grade'?(m.played||[]).filter(id=>d.grades?.[id]!==undefined):kind==='community'?reportRows.map(r=>r.id):(d.ids||[]);
 if(kind!=='prediction'&&!(kind==='community'&&d.kind==='prediction')&&!ids.length)throw Error('Сначала выберите игроков или выставьте оценки');
 const chosen=ids.map(id=>players.find(p=>p.id===id));if(chosen.some(p=>!p))throw Error('Каталог игроков обновился — откройте раздел заново');
 if(kind==='fantasy'){const order={GK:0,DF:0,MF:1,FW:2};chosen.sort((a,b)=>order[a.position]-order[b.position]);}
 if(kind==='fantasy'){const {fantasyPrint}=await import('./matchday-print.js?v=1');return fantasyPrint(m,d,chosen,await Promise.all(chosen.map(p=>image(p.image))));}
 const canvas=document.createElement('canvas');canvas.width=W;const c=themedContext(canvas);if(!c)throw Error('Не удалось создать изображение');
 const matchText=`${m.home} — ${m.away}`,metaText=`${m.competition} · ${new Date(m.kickoff).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})} МСК`;
 const matchExtra=(lines(c,matchText,972,28,600).length-1)*35,headerExtra=matchExtra+(lines(c,metaText,972,20,600).length-1)*25;
 const spacious=chosen.length<=5,half=spacious?chosen.length:Math.ceil(chosen.length/2),listKind=kind==='grade'||kind==='community'&&d.kind!=='prediction';
 const nameExtra=listKind?Math.max(0,...chosen.map(p=>lines(c,p.name,spacious?700:368,spacious?32:22).length-1))*(spacious?40:27.5):0;
 const fantasyExtra=kind==='fantasy'?chosen.map(p=>(lines(c,p.name,716,37,600).length-1)*46.25):[];
 const rankingRows=Math.ceil(chosen.length/2),rankingRowH=Math.max(104,...chosen.map(p=>lines(c,p.name,315,23,600).length*28.75+44));
 const H=kind==='lineup'?1880:kind==='rating'?Math.max(1350,302+rankingRows*(rankingRowH+12)+170):Math.max(1350,ids.length<=5?ids.length*180+540:Math.ceil(ids.length/2)*105+540)+nameExtra*half+fantasyExtra.reduce((sum,n)=>sum+n,0);
 canvas.height=Math.ceil(H+headerExtra);
 await document.fonts.load('700 44px "BV Collection"').catch(()=>{});
 const [pics,crest,pitch,cat,fabric]=await Promise.all([Promise.all(chosen.map(p=>image(p.image))),image('/club/barca.png'),kind==='lineup'?image('/background/optimized-420daad052fac5.webp'):null,listKind&&(kind==='grade'||d.kind==='grades')?image('/telegram/ratings/cat-head.webp'):null,image('/telegram/identity-dark/fabric.webp')]);
 const gradient=c.createLinearGradient(0,0,W,canvas.height);gradient.addColorStop(0,'#182231');gradient.addColorStop(.38,'#121b2a');gradient.addColorStop(1,'#351c24');c.fillStyle=gradient;c.fillRect(0,0,W,canvas.height);if(fabric){c.save();c.globalAlpha=.12;c.fillStyle=c.createPattern(fabric,'repeat');c.fillRect(0,0,W,canvas.height);c.restore();}c.strokeStyle='#b89562';c.lineWidth=2;c.strokeRect(28,28,W-56,canvas.height-56);
 if(crest)c.drawImage(crest,54,40,43,48);text(c,'1899 BARCELONA VISION',115,72,22,'#ead5b5',750);
 c.font='700 44px BV Collection, Georgia, serif';c.fillStyle='#f0e3d0';c.textAlign='left';c.fillText({lineup:'МОЙ СТАРТОВЫЙ СОСТАВ',prediction:'МОЙ ПРОГНОЗ',fantasy:'МОЯ ФЭНТЕЗИ-ТРОЙКА',rating:'МОЙ РЕЙТИНГ ИГРОКОВ',grade:'МОИ ОЦЕНКИ ИГРОКОВ',community:{lineup:'СОСТАВ ПОДПИСЧИКОВ',prediction:'ПРОГНОЗ ПОДПИСЧИКОВ',fantasy:'ФЭНТЕЗИ ПОДПИСЧИКОВ',grades:'ОЦЕНКИ ПОДПИСЧИКОВ'}[d.kind]}[kind],54,151);
 wrapped(c,matchText,54,208,972,28,'#d5c6ae','left',600);wrapped(c,metaText,54,249+matchExtra,972,20,'#c1b6a5','left',600);
 c.save();c.translate(0,headerExtra);
 if(kind==='grade'||kind==='community'){
  if(kind==='community'&&d.kind==='prediction'){
   const r=d.report.prediction;
   text(c,`Участников: ${r.total} · сохранённые прогнозы`,54,320,26,'#c9bdab');
   [['home',m.home],['draw','Ничья'],['away',m.away]].forEach(([k,name],i)=>{const y=380+i*170;rounded(c,54,y,972,145,16,'#182231');const count=lines(c,name,910,31,600).length;wrapped(c,name,85,y+55-(count-1)*19,910,31,'#f0e3d0','left',600);text(c,`Голосов: ${r.counts[k]} · ${Math.round(r.counts[k]/r.total*100)}%`,85,y+105,28,'#d8bed0');});
   text(c,'Чаще всего называли счёт',54,970,27);r.scores.slice(0,3).forEach((row,i)=>text(c,`${row.score} — голосов: ${row.count}`,54,1030+i*52,30));
  }else{
   const rowH=(spacious?164:94)+nameExtra,step=(spacious?180:105)+nameExtra;
   const total=kind==='grade'?chosen.length:d.report[d.kind].total;
   text(c,kind==='grade'?`${total} оценок · шкала от 0,5 до 5 CAT`:`Участников: ${total} · ${d.kind==='grades'?'средние оценки / 5':'частота выбора игроков'}`,54,302,25,'#c9bdab');
   chosen.forEach((p,i)=>{const x=54+(i<half?0:496),y=342+(i%half)*step,r=reportRows.find(row=>row.id===p.id);rounded(c,x,y,spacious?972:478,rowH,12,'#182231');const inset=spacious?170:90;portrait(c,pics[i],p,x+12,y+15,spacious?134:64);wrapped(c,p.name,x+inset,y+(spacious?60:35),spacious?700:368,spacious?32:22,'#f0e3d0','left',600);const value=kind==='grade'?d.grades[p.id]:d.kind==='grades'?r.average:null;
    if(value!==null){drawCats(c,cat,x+inset,y+(spacious?111:62)+nameExtra,value,spacious?37:26);text(c,String(value).replace('.',','),x+(spacious?940:450),y+(spacious?122:69)+nameExtra,spacious?36:24,'#f0e3d0',750,'right');if(kind==='community')text(c,`Оценок: ${r.count}`,x+(spacious?430:224),y+(spacious?120:70)+nameExtra,spacious?24:17,'#c9bdab');}
    else text(c,`${r.percent}% · выборов: ${r.count}`,x+inset,y+(spacious?115:71)+nameExtra,spacious?30:23,'#d8bed0');
   });
   if(kind==='community'&&d.kind==='fantasy'){const top=d.report.captains?.rows?.[0];if(top){const label=`Чаще капитан: ${players.find(p=>p.id===top.id)?.name||top.id} · ${top.percent}%`,count=lines(c,label,972,24,600).length;wrapped(c,label,54,H-130-(count-1)*30,972,24,'#c9bdab','left',600);}}
  }
  if(kind==='community')text(c,'Выбор аудитории, не официальная оценка · '+new Date(d.report.generatedAt).toLocaleDateString('ru',{timeZone:'Europe/Moscow'}),54,H-105,20,'#c9bdab');
 }else if(kind==='prediction'){
  const badges=await fetch(publicPath('/telegram/print-clubs.json')).then(r=>r.ok?r.json():{}).catch(()=>({}));
  const marks=await Promise.all([m.home,m.away].map(name=>image(badges[name])));
  const centers=[302,778];
  for(const [i,name] of [m.home,m.away].entries()){
   const x=centers[i],mark=marks[i];
   if(mark){
    const scale=Math.min(180/mark.width,180/mark.height);
    c.drawImage(mark,x-mark.width*scale/2,348+(180-mark.height*scale)/2,mark.width*scale,mark.height*scale);
   }
   const label=lines(c,name,440,34);
   wrapped(c,name,x,596-(label.length-1)*21,440,34,'#f0e3d0','center');
  }
  const scoreCenterY=777;
  c.save();
  c.font='700 226px "BV Collection", Georgia, serif';
  c.textAlign='center';
  c.textBaseline='alphabetic';
  for(const [i,score] of [d.homeScore,d.awayScore].entries()){
   const digits=String(score), ink=c.measureText(digits);
   const baseline=scoreCenterY+(ink.actualBoundingBoxAscent-ink.actualBoundingBoxDescent)/2;
   c.fillStyle='#f1dfc2';
   c.fillText(digits,centers[i],baseline,360);
  }
  c.fillStyle='#d5b27d';
  for(const offset of [-21,21]){
   c.beginPath();c.arc(540,scoreCenterY+offset,7,0,2*Math.PI);c.fill();
  }
  c.restore();
  const outcome=d.homeScore===d.awayScore?'НИЧЬЯ':'ПОБЕДА: '+(d.homeScore>d.awayScore?m.home:m.away).toUpperCase();
  wrapped(c,outcome,540,1040-(lines(c,outcome,900,28,750).length-1)*35,900,28,'#e6c390','center',750);
  wrapped(c,m.venue,540,1120,900,23,'#bac9df','center',500);
 }else if(kind==='lineup'){
  if(!pitch)throw Error('Не удалось загрузить поле — попробуйте скачать состав ещё раз');
  const x=65,y=300,w=950,h=1420;
  c.save();rounded(c,x,y,w,h,22);c.clip();c.drawImage(pitch,x,y,w,h);c.restore();
  rounded(c,x,y,w,h,22,null,'#b89562');
  const slots=[[50,91],[14,70],[38,72],[62,72],[86,70],[20,49],[50,53],[80,49],[18,24],[50,16],[82,24]];
  chosen.forEach((p,i)=>{
   const pos=d.positions?.[p.id],fallback=slots[i%slots.length];
   const px=x+Math.max(84,Math.min(w-84,w*(pos?.x??fallback[0])/100));
   const py=y+Math.max(50,Math.min(h-78,h*(pos?.y??fallback[1])/100));
   const mark=pics[i],r=43;
   c.save();c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fillStyle='#182130';c.fill();c.clip();
   if(mark){const side=Math.min(mark.width,mark.height);c.drawImage(mark,(mark.width-side)/2,0,side,side,px-r,py-r,2*r,2*r);}
   else text(c,p.name[0],px,py+11,30,'#f0e3d0',700,'center');
   c.restore();c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.strokeStyle='#d7b582';c.lineWidth=3;c.stroke();
   const label=p.name.split(' ').at(-1);
   rounded(c,px-80,py+46,160,32,9,'#101a29');c.font='600 20px Onest, sans-serif';c.fillStyle='#f0e3d0';c.textAlign='center';c.fillText(label,px,py+69,150);
  });
 }else if(kind==='rating'){
  const rows=rankingRows,gap=12,rowH=rankingRowH,colW=478;
  chosen.forEach((p,i)=>{const col=i<rows?0:1,row=i%rows,x=54+col*496,y=302+row*(rowH+gap);rounded(c,x,y,colW,rowH,14,i<3?'#203f78':'#09152c','#304669');text(c,i+1,x+30,y+rowH/2+9,27,'#e1c2d3',800,'center');const size=Math.min(68,rowH-20);portrait(c,pics[i],p,x+58,y+(rowH-size)/2,size);wrapped(c,p.name,x+143,y+35,315,23,'#f0e3d0','left',600);text(c,{GK:'Вратарь',DF:'Защитник',MF:'Полузащитник',FW:'Нападающий'}[p.position],x+143,y+rowH-17,17,'#c9bdab',500);});
  text(c,'1-е место — лучший игрок матча',54,H-140,21,'#c9bdab',500);

 }
 c.restore();c.strokeStyle='#ffffff35';c.lineWidth=1;c.beginPath();c.moveTo(54,canvas.height-80);c.lineTo(1026,canvas.height-80);c.stroke();text(c,'1899 Barcelona Vision',54,canvas.height-39,21,'#d7e1f2',700);text(c,'t.me/BarcelonaVision1899',1026,canvas.height-39,20,'#d7e1f2',600,'right');
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Не удалось подготовить PNG вовремя — попробуйте ещё раз')),10000);try{canvas.toBlob(blob=>{clearTimeout(timer);blob?resolve(blob):reject(Error('Не удалось создать PNG — попробуйте ещё раз'));},'image/png');}catch{clearTimeout(timer);reject(Error('Не удалось создать PNG — обновите страницу и попробуйте ещё раз'));}});
}
function drawCats(c,cat,x,y,value,size){
 if(!cat)return;
 for(let i=0;i<5;i++){
  const left=x+i*(size+4),top=y-size/2,fill=Math.max(0,Math.min(1,value-i));
  c.save();
  c.globalAlpha=.28;
  c.drawImage(cat,left,top,size,size);
  c.restore();
  if(fill>0){
   c.save();
   c.beginPath();
   c.rect(left,top,size*fill,size);
   c.clip();
   c.drawImage(cat,left,top,size,size);
   c.restore();
  }
 }
}
