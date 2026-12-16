import {themedContext} from './export-themes.js?v=1';
import {saveCard} from './save-card.js?v=1';
const base=new URL(import.meta.url).pathname.split('/telegram/')[0];
const path=src=>src?.startsWith('/')&&base&&!src.startsWith(base+'/')?base+src:src;
const image=src=>new Promise((resolve,reject)=>{const im=new Image(),timer=setTimeout(()=>reject(Error('Фотографии ещё загружаются — попробуйте снова')),12000);im.onload=()=>{clearTimeout(timer);resolve(im);};im.onerror=()=>{clearTimeout(timer);reject(Error('Не удалось загрузить изображение карточки'));};im.src=path(src);});
function fit(x,text,width){let value=String(text);while(x.measureText(value).width>width&&value.length>2)value=value.slice(0,-2)+'…';return value;}
function text(x,value,left,top,size=26,color='#eef3ff',weight=500,width=950){x.fillStyle=color;x.font=`${weight} ${size}px Segoe UI`;x.fillText(fit(x,value,width),left,top);}
function panel(x,left,top,width,height){x.fillStyle='#101e3d';x.beginPath();x.roundRect(left,top,width,height,18);x.fill();x.strokeStyle='#3a4d73';x.lineWidth=2;x.stroke();}
function face(x,img,left,top,size){if(!img)return;x.save();x.beginPath();x.arc(left+size/2,top+size/2,size/2,0,Math.PI*2);x.clip();const z=Math.max(size/img.width,size/img.height);x.drawImage(img,left+(size-img.width*z)/2,top+(size-img.height*z)/2,img.width*z,img.height*z);x.restore();}
export async function download({kind,data,players,name,badges={}}){
 await document.fonts.ready;const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=themedContext(c),g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#142f63');g.addColorStop(.55,'#080f25');g.addColorStop(1,'#3b102c');x.fillStyle=g;x.fillRect(0,0,1080,1350);
 const ids=kind==='summary'?data.items.find(i=>i.kind==='fantasy')?.data.ids||[]:[...data.lineup.rows.slice(0,11),...data.grades.rows.slice(0,3)].map(p=>p.id),photos=new Map();
 await Promise.all([...new Set(ids)].map(async id=>{const p=players.find(p=>p.id===id);if(p?.image)photos.set(id,await image(p.image));}));
 const m=data.match;let backdrop;try{backdrop=await image('/telegram/collection/v6/bg-rain.webp');}catch{}if(backdrop){x.save();x.globalAlpha=.2;x.drawImage(backdrop,0,0,1080,370);x.restore();}const crests=await Promise.all([m.home,m.away].map(name=>badges[name]?image(badges[name]):null));for(const [i,crest] of crests.entries())if(crest){const z=Math.min(42/crest.width,42/crest.height);x.drawImage(crest,i?984:54,208,crest.width*z,crest.height*z);}
 text(x,kind==='summary'?'МОЙ ИТОГ МАТЧА':'ВЫБОР СООБЩЕСТВА',54,108,52,'#fff',800);text(x,kind==='summary'?name:m.competition,54,162,27,'#d8e3f6',600);
 text(x,m.home,54,265,33,'#fff',700,440);x.textAlign='right';text(x,m.away,1026,265,33,'#fff',700,440);x.textAlign='left';
 x.textAlign='center';text(x,m.status==='finished'?`${m.homeScore} : ${m.awayScore}`:m.status==='cancelled'?'Матч отменён':'После стартового свистка',540,334,m.status==='finished'?65:30,'#fff',800);x.textAlign='left';
 text(x,new Date(m.kickoff).toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Moscow'}),54,375,23,'#bfcfe9');
 if(kind==='summary'){
  for(const [index,kind] of ['prediction','lineup','fantasy'].entries()){const item=data.items.find(i=>i.kind===kind),top=410+index*175;panel(x,54,top,972,index===2?235:155);text(x,{prediction:'Прогноз счёта',lineup:'Стартовый состав',fantasy:'Фэнтези-тройка'}[kind],78,top+42,27,'#e5b0c8',700);x.textAlign='right';text(x,item?`${item.points} очков`:'Не участвовал',1000,top+42,27,'#fff',750);x.textAlign='left';
   if(kind==='prediction')text(x,item?`Мой прогноз ${item.data.homeScore} : ${item.data.awayScore} · ${m.status==='cancelled'?'матч отменён':item.points===30?'точный счёт':item.points===10?'верный исход':'исход не угадан'}`:'Выбор не сохранялся',78,top+94,26,'#d6e1f2',500,920);
   if(kind==='lineup')text(x,item?(m.status==='cancelled'?'Выбор сохранён · матч отменён':`${item.data.ids.filter(id=>m.starting.includes(id)).length} из 11 игроков старта угадано`):'Выбор не сохранялся',78,top+94,26,'#d6e1f2');
   if(kind==='fantasy'){for(const [j,p] of (item?.fantasy||[]).entries()){const left=78+j*310;face(x,photos.get(p.id),left,top+68,62);text(x,players.find(a=>a.id===p.id)?.name||'Игрок',left,top+166,22,'#fff',700,288);text(x,`${p.points} очков${p.captain?' · капитан ×2':''}`,left,top+202,21,'#c5d5ed',500,288);}if(!item)text(x,'Тройка не сохранялась',78,top+100,25,'#c5d5ed');}
  }
  text(x,`${data.coins} монет за результат`,54,1055,34,'#fff',750);text(x,`+${data.xp} опыта за матч`,54,1103,30,'#edbdd1',700);text(x,`За первые сохранения отдельно: ${data.entryCoins} монет`,54,1143,22,'#c6d5ed');
  if(data.wager){
   const w=data.wager,net=(w.payout||0)-w.stake
   text(x,'Ставка −'+w.stake+'   /   выплата '+(w.payout||0)+'   /   итог '+(net>0?'+':'')+net,54,1234,23,'#ffda91',700,955)
  }
  const ranks=data.items.filter(i=>i.rank).map(i=>`${i.label}: #${i.rank.rank}`).join(' · ');text(x,ranks||'Место в лиге — после первого расчёта',54,1190,22,'#c6d5ed');
 }else{
  panel(x,54,410,972,150);text(x,'Прогнозы болельщиков',78,450,27,'#e9b8ce',700);const total=data.prediction.total;for(const [i,key] of ['home','draw','away'].entries())text(x,`${[m.home,'Ничья',m.away][i]} ${total?Math.round(data.prediction.counts[key]/total*100):0}%`,78+i*310,508,24,'#fff',650,290);
  text(x,'Кого чаще ставили в старт',54,610,30,'#fff',750);const rows=data.lineup.rows.slice(0,11);for(const [i,p] of rows.entries()){const col=i<6?0:1,row=i<6?i:i-6,left=54+col*500,top=640+row*72;face(x,photos.get(p.id),left,top,52);text(x,players.find(a=>a.id===p.id)?.name||'Игрок',left+68,top+24,22,'#fff',650,315);text(x,`${p.percent}% · ${p.count} голосов`,left+68,top+54,19,'#bdcee8');}
  const top=data.grades.rows[0];text(x,top?`Лучшая общая оценка: ${players.find(p=>p.id===top.id)?.name||'Игрок'} · ${top.average} / 5`:'Общие оценки появятся после участия болельщиков',54,1130,25,'#edbdd1',700);text(x,`Прогнозов ${total} · Составов ${data.lineup.total} · Оценивших ${data.grades.total}`,54,1180,23,'#c6d5ed');
 }
 x.strokeStyle='#68405b';x.lineWidth=2;x.beginPath();x.moveTo(54,1230);x.lineTo(1026,1230);x.stroke();text(x,'1899 Barcelona Vision · @barcavisionbot',54,1285,26,'#e9b8ce',750);text(x,kind==='summary'?`Версия результата ${data.revision||1} · Игровые монеты без обмена на деньги`:'Составь свой выбор в Telegram',54,1322,18,'#adbfdf');
 const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Не удалось создать карточку');await saveCard(blob,`barca-${kind}-${m.id}-${Date.now()}.png`);
}
