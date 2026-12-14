import {themedContext} from './export-themes.js?v=collection-print-1';

const cream='#f0e3d0', gold='#c6a16d';
const euros = new Intl.NumberFormat('ru-RU');
const count=n=>euros.format(n);
function label(c,value,x,y,size=23,color=gold,align='left',serif=false,max=950){
 c.fillStyle=color;c.textAlign=align;
 c.font=serif?'600 '+size+'px "BV Collection", Georgia, serif':'600 '+size+'px Onest, Arial, sans-serif';
 c.fillText(value,x,y,max);
}
function rule(c,y,dashed=false){
 c.save();c.strokeStyle=gold;c.lineWidth=dashed?1:2;c.setLineDash(dashed?[5,8]:[]);
 c.beginPath();c.moveTo(64,y);c.lineTo(1016,y);c.stroke();c.restore();
}
async function sheet(match,title,height){
 await document.fonts.load('600 60px "BV Collection"').catch(()=>{});
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=height;
 const c=themedContext(canvas);c.fillStyle='#101726';c.fillRect(0,0,1080,height);
 label(c,'1899   Barça Vision',64,89,46,cream,'left',true);
 label(c,match.competition.toLocaleUpperCase('ru'),1016,82,23,gold,'right',false,450);
 rule(c,119);label(c,title,64,236,90,cream,'left',true);
 label(c,match.home+' — '+match.away,64,311,46,cream,'left',true);
 const date=new Date(match.kickoff).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'});
 label(c,date+' МСК',64,360);rule(c,398);
 rule(c,height-95);label(c,'t.me/BarcelonaVision1899',64,height-46,23,cream);
 return {canvas,c};
}
function png(canvas){
 return new Promise((ok,no)=>canvas.toBlob(blob=>blob?ok(blob):no(Error('Не удалось подготовить PNG')),'image/png'));
}
export async function fantasyPrint(match,d,chosen,pics){
 const {canvas,c}=await sheet(match,'Моя фэнтези-тройка',1350);
 let total=0;
 chosen.forEach((p,i)=>{
  const y=520+i*208, price=d.prices?.[p.id]??Math.round(p.fantasyCost*100/3);
  total+=price;c.save();c.beginPath();c.arc(148,y,75,0,Math.PI*2);c.clip();
  const im=pics[i];if(im){const side=Math.min(im.width,im.height);c.drawImage(im,(im.width-side)/2,0,side,side,73,y-75,150,150);}
  else label(c,p.name[0],148,y+20,65,cream,'center',true);
  c.restore();c.beginPath();c.arc(148,y,76,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=3;c.stroke();
  label(c,{GK:'ВРАТАРЬ',DF:'ЗАЩИТНИК',MF:'ПОЛУЗАЩИТНИК',FW:'НАПАДАЮЩИЙ'}[p.position],260,y-31);
  label(c,p.name,260,y+26,54,cream,'left',true,545);
  if(p.id===d.captain)label(c,'КАПИТАН  ×2',260,y+62,20);
  label(c,count(price),1016,y+10,66,cream,'right',true,172);
  label(c,'КРЕДИТЫ',1016,y+48,18,gold,'right');rule(c,y+102,true);
 });
 label(c,'СТОИМОСТЬ ТРОЙКИ',64,1138);
 label(c,count(total)+' из '+count(d.budget??1000)+' кредитов',64,1215,65,cream,'left',true);
 return png(canvas);
}
export async function wagerPrint(match,wager){
 if(!Number.isSafeInteger(wager.stake)||wager.stake<1||!wager.labels?.length)throw Error('Откройте сохранённую ставку заново');
 const height=Math.max(1350,1005+wager.labels.length*115);
 const {canvas,c}=await sheet(match,wager.market==='combo'?'Мой экспресс':'Моя игровая ставка',height);
 let y=462;
 for(const [i,line] of wager.labels.entries()){
  const split=line.indexOf(':');label(c,String(i+1).padStart(2,'0'),64,y+27,37,gold,'left',true);
  if(split>=0)label(c,line.slice(0,split).toLocaleUpperCase('ru'),148,y,20);
  label(c,line.slice(split+1).trim(),148,y+47,48,cream,'left',true,862);
  rule(c,y+77,true);y+=115;
 }
 y+=35;label(c,'СТАВКА',64,y);label(c,'МНОЖИТЕЛЬ',1016,y,23,gold,'right');
 label(c,count(wager.stake)+' монет',64,y+82,82,cream,'left',true,640);
 label(c,'×'+count(wager.multiplier),1016,y+82,82,cream,'right',true,295);
 rule(c,y+115);
 label(c,wager.settled?'ВОЗВРАЩЕНО':'ВЫПЛАТА ПРИ УСПЕХЕ',64,y+173);
 label(c,count(wager.settled?wager.payout:Math.floor(wager.stake*wager.multiplier))+' монет',64,y+248,77,cream,'left',true);
 label(c,wager.settled?(match.status==='cancelled'?'Матч отменён · ставка возвращена':'Результат подтверждён'):'Ставка принята · ожидаем результат',64,y+297,25,cream);
 label(c,'Выплата включает ставку. Только игровые монеты.',64,height-127,23);
 return png(canvas);
}
