import {citySeason} from './city-season.mjs';
import {printArchive} from './match-prints.mjs';
import collection from '../collection.json' with {type:'json'};
import editions from '../editions.json' with {type:'json'};
import {randomBytes} from 'node:crypto';
const levelGifts=[
 ['Стартовая пятёрка'],['Игрок на выбор'],['Именная футболка'],['Капитанская повязка'],
 ['Рамка «Мозаика»','frame-mosaic'],['Любимец трибун на выбор'],['Тренер на выбор'],
 ['Фон музея','bg-museum'],['Кубок на полку'],['Именной баннер'],
 ['Кройф, тренер','kit-coach-cruyff'],['Месси, Кройф и рамка десятки','kit-messi','kit-cruyff','frame-ten']
];
const routes=['Счёт','Состав','Фэнтези','Оценки','Архив','Альбом'];
const milestones=[3,10,25,50,100];
const levels=[6,7];
const kits=collection.kits.filter(k=>!k.archived);
const eligible=(n)=>kits.filter(k=>k.level===n&&(n!==7||k.name==='Тренеры'));
const plaques=['Билет в Париж','Уэмбли','Тренерский штаб','Ретро 1899','Магия десятки','Ла Масия','Сухой матч','Новая волна','Зал славы'];
export function tribune({db,get,fans,extras,add,own,has,credit,fail,wardrobe,state,packet,act}){
 db.exec(`CREATE TABLE IF NOT EXISTS fan_open_house(user_id TEXT PRIMARY KEY REFERENCES users(id),code TEXT NOT NULL UNIQUE);
 CREATE TABLE IF NOT EXISTS fan_applause(host TEXT REFERENCES users(id),visitor TEXT REFERENCES users(id),PRIMARY KEY(host,visitor));`);
 db.exec('CREATE TABLE IF NOT EXISTS fan_display_signs(user_id TEXT PRIMARY KEY REFERENCES users(id), selection TEXT NOT NULL)');
 db.exec(`CREATE TABLE IF NOT EXISTS fan_wishes(user_id TEXT REFERENCES users(id),item TEXT,PRIMARY KEY(user_id,item));
 CREATE TABLE IF NOT EXISTS fan_compare(user_id TEXT PRIMARY KEY REFERENCES users(id));`)
 const wishes=id=>db.prepare('SELECT item FROM fan_wishes WHERE user_id=? ORDER BY rowid DESC').all(id).map(r=>r.item).filter(item=>!own(id,item))
 const sharing=id=>!!get('SELECT 1 FROM fan_compare WHERE user_id=?',id)
 function comparison(host,id){
  if(id===host||!sharing(host)||!sharing(id)||!get('SELECT 1 FROM fan_open_house WHERE user_id=?',id))return null
  const now=new Date(),year=now.getUTCFullYear()-(now.getUTCMonth()<6?1:0)
  const rows=db.prepare(`SELECT a.match_id,a.source,a.amount theirs,b.amount mine,json_extract(m.data,'$.kickoff') kickoff
   FROM settlement_awards a JOIN settlement_awards b ON a.match_id=b.match_id AND a.source=b.source
   JOIN matches m ON m.id=a.match_id WHERE a.user_id=? AND b.user_id=? AND a.source IN ('result:prediction','result:fantasy')
   AND json_extract(m.data,'$.status')='finished' AND json_extract(m.data,'$.settledAt') IS NOT NULL
   AND julianday(json_extract(m.data,'$.kickoff')) BETWEEN julianday(?) AND julianday('now')
   ORDER BY kickoff DESC`).all(host,id,year+'-07-01')
  return ['prediction','fantasy'].map(kind=>{
   const shared=rows.filter(row=>row.source==='result:'+kind)
   return {kind,count:shared.length,wins:shared.filter(a=>a.mine>a.theirs).length,draws:shared.filter(a=>a.mine===a.theirs).length,
    last:shared.slice(0,5).map(a=>({match:a.match_id,me:a.mine,friend:a.theirs}))}
  })
 }
 function earnedSigns(book){
  const tickets=book.tickets,months=new Map(),earned=new Set();
  if(tickets.length)earned.add('first');
  if(tickets.some(t=>t.rank>=2))earned.add('sniper');
  if(tickets.filter(t=>t.home==='Барселона').length>=10)earned.add('home');
  if(tickets.some(t=>t.rank===3))earned.add('diamond');
  for(const t of tickets){
   const key=new Date(t.kickoff).toLocaleDateString('ru',{month:'long',year:'numeric',timeZone:'Europe/Moscow'});
   months.set(key,(months.get(key)||0)+1);
   if(months.get(key)>=5)earned.add('month');
   if(t.rank>=2&&(t.home==='Барселона'&&t.h>t.a&&/^реал мадрид$/i.test(t.away)||t.away==='Барселона'&&t.a>t.h&&/^реал мадрид$/i.test(t.home)))earned.add('clasico');
  }
  return earned;
 }
 function pins(id,book){
  const row=get('SELECT selection FROM fan_display_signs WHERE user_id=?',id);
  if(!row)return [];
  const earned=earnedSigns(book);
  return JSON.parse(row.selection).filter(key=>earned.has(key)).slice(0,3);
 }
 const prints=printArchive(db,add,fail);
 const grant=(id,item)=>db.prepare('INSERT OR IGNORE INTO owned VALUES(?,?)').run(id,item).changes;
 const city=citySeason({db,get,fail});
 const applause=id=>get('SELECT COUNT(*) n FROM fan_applause WHERE host=?',id).n;
 function board(id,h,w,daily){
  const ready=[...fans.pendingAwards(id),...extras.pendingGoals(id)],done=new Set(h.prizes);
  if(daily)ready.push({key:'daily',title:'Бонус дня',coins:10});
  if(h.eligible&&!h.first)ready.push({key:'first',title:'Первый комплект'});
  for(const a of [...w.quests,...w.achievements])if(!a.claimed&&a.progress>=a.target)
   ready.push({key:'task',ref:a.key||'achievement:'+a.id,title:a.title||a.name,coins:a.reward,xp:a.xp});
  for(const [route,n] of [...h.routes.entries(),['season-26',h.season],...Object.entries(h.games)]){
   for(const goal of (typeof route==='string'&&route.startsWith('kit-')?milestones:milestones.slice(0,3))){
    if(n>=goal&&!h.medals.includes('badge:'+route+':'+goal))ready.push({key:'badge',route,goal,coins:goal,xp:goal,title:(routes[route]||kits.find(k=>k.id===route)?.player||'Сезон')+' · '+goal});
   }
  }
  const ladder=levelGifts.map(([title,...items],i)=>{
   const level=i+1,key='level:'+level,choice=levels.includes(level);
   const claimed=i===0||i===1&&!!h.star||done.has(key);
   const open=level<=w.career.level;
   // Prior editions already awarded the player at 11. Never pay twice for moving the same card.
   if(open&&!claimed&&i>1)ready.push({key,title,items:level===12&&own(id,'kit-cruyff')?items.filter(item=>item!=='kit-cruyff'):items});
   return {level,title,claimed:!!claimed,open,choices:choice&&claimed&&!h.gifts[key+':chosen']?eligible(level).map(k=>k.id):[]};
  });
  const sets=editions.map((e,i)=>{
   const count=e.names.filter((_,j)=>h.collected.includes('v1-'+i+'-'+j)).length;
   const key='set:'+i,claimed=done.has(key);
   if(count===e.names.length&&!claimed)ready.push({key,title:plaques[i],coins:25});
   return {title:e.title,prize:plaques[i],count,total:e.names.length,claimed};
  });
  if(h.hall.length===5&&!done.has('hall'))ready.push({key:'hall',title:'Пять финалов',coins:15,xp:10});
  // One finite bonus per 100 XP, no self-funding XP loop.
  const steps=Math.min(54,Math.floor(w.career.xp/100)),due=steps-h.steps;
  if(due>0)ready.push({key:'steps',title:'За каждые 100 опыта',steps,coins:due*10});
  const book=prints.view(id);
  ready.push(...prints.ready(book));
  return {ready,ladder,sets,book};
 }
 function view(id,h,w,daily){
  const panel=board(id,h,w,daily);
  return {...h,...panel,wishes:wishes(id),sharing:sharing(id),displaySigns:pins(id,panel.book),openCode:get('SELECT code FROM fan_open_house WHERE user_id=?',id)?.code,applause:applause(id)};
 }
 function collect(id){
  const items=[];
  const snapshot=()=>({balance:get('SELECT balance FROM users WHERE id=?',id).balance,xp:wardrobe.state(id,false).career.xp});
  const before=snapshot();
  // Re-evaluate dependencies after daily bonus, first pack, badges and XP grants.
  for(let pass=0;pass<8;pass++){
   const day=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});
   const daily=get('SELECT daily FROM users WHERE id=?',id).daily!==day;
   const h=state(id),{ready,book}=board(id,h,wardrobe.state(id,false),daily);
   if(!ready.length)break;
   let printed=false;
   for(const a of ready){
    if(a.key==='prints'||a.key.startsWith('velvet:')){
     if(!printed)prints.issue(id,book);
     printed=true
    }
    else if(a.key==='daily'){
     credit(id,'daily:'+day,10,'Ежедневный бонус');db.prepare('UPDATE users SET daily=? WHERE id=?').run(day,id);
    }else if(a.key==='first'){packet(id,null);items.push(a.title);break}
    else if(a.key==='task')wardrobe.claim(id,a.ref);
    else if(a.key==='fan')fans.claim(id,a.ref);
    else if(a.key==='group')extras.claimGoal(id,a.ref);
    else if(a.key==='badge')act(id,{action:'badge',route:a.route,goal:a.goal});
    else if(a.key==='steps'){
     for(let n=h.steps+1;n<=a.steps;n++)if(add(id,'step:'+n))credit(id,'step:'+n,10,'Рубеж · '+n*100+' XP');
    }else if(add(id,'gift:'+a.key)){
     for(const k of a.items||[])if(!grant(id,k))credit(id,'sub:'+a.key+':'+k,35,'Уже в коллекции · '+a.title);
     if(a.coins)credit(id,'gift:'+a.key,a.coins,a.title);
     if(a.xp)db.prepare('INSERT OR IGNORE INTO collection_reward_experience VALUES(?,?,?,?)').run(id,'gift:'+a.key,a.xp,Date.now());
    }
    items.push(a.title);
   }
  }
  const after=snapshot();
  return {items,coins:after.balance-before.balance,xp:after.xp-before.xp};
 }
 function action(id,b){
  if(b.action==='wish'){
   const item=b.item
   if(![...kits,...collection.frames,...collection.backgrounds].some(k=>k.id===item)||typeof b.on!=='boolean')fail('Неизвестный предмет')
   if(b.on&&!own(id,item))db.prepare('INSERT OR IGNORE INTO fan_wishes VALUES(?,?)').run(id,item)
   else db.prepare('DELETE FROM fan_wishes WHERE user_id=? AND item=?').run(id,item)
   return
  }
  if(b.action==='sharing'){
   if(b.on===true&&get('SELECT 1 FROM fan_open_house WHERE user_id=?',id))db.prepare('INSERT OR IGNORE INTO fan_compare VALUES(?)').run(id)
   else db.prepare('DELETE FROM fan_compare WHERE user_id=?').run(id)
   return
  }
  if(b.action==='city')return city.run(id,b);
  if(b.action==='displaySigns'){
   const earned=earnedSigns(prints.view(id));
   if(!Array.isArray(b.items)||b.items.length>3||new Set(b.items).size!==b.items.length||b.items.some(k=>!earned.has(k)))fail('Можно выставить до трёх разных заработанных знаков');
   db.prepare('INSERT INTO fan_display_signs VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET selection=excluded.selection').run(id,JSON.stringify(b.items));
   return {ok:true}
  }
  if(b.action==='collectPrints')return {received:prints.collect(id)};
  if(b.action==='rememberPrint'||b.action==='forgetPrint')return prints.remember(id,b.item,b.action==='rememberPrint');
  if(b.action==='pinPrint')return prints.pin(id,b.item);
  if(b.action==='collect')return collect(id);
  if(b.action==='selectGift'){
   const n=b.level,key='gift:level:'+n;
   if(!levels.includes(n)||!has(id,key)||!eligible(n).some(k=>k.id===b.item))fail('Выберите доступный подарок');
   if(has(id,key+':chosen'))return;
   if(own(id,b.item)&&eligible(n).some(k=>!own(id,k.id)))fail('Выберите новый образ');
   if(add(id,key+':chosen',b.item)&&!grant(id,b.item))credit(id,'sub:'+key,35,'Все образы уже собраны');
  }else if(b.action==='interior'){
   if(prints.view(id).seasons.some(y=>y.earned&&b.theme==='velvet:'+y.start)){
    db.prepare("INSERT OR REPLACE INTO fan_moments VALUES(?,'interior',?)").run(id,b.theme);return
   }
   if(!['classic','wine','sea'].includes(b.theme))fail('Неизвестный интерьер');
   if(b.theme!=='classic'&&!own(id,'interior:'+b.theme)){
    if(b.purchase!==true)fail('Подтвердите покупку');
    credit(id,'interior:'+b.theme,-60,'Оформление комнаты');grant(id,'interior:'+b.theme);
   }
   db.prepare("INSERT OR REPLACE INTO fan_moments VALUES(?,'interior',?)").run(id,b.theme);
  }else if(b.action==='openHouse'){
   if(b.open===true)db.prepare('INSERT OR IGNORE INTO fan_open_house VALUES(?,?)').run(id,randomBytes(16).toString('hex'));
   else {db.prepare('DELETE FROM fan_open_house WHERE user_id=?').run(id);db.prepare('DELETE FROM fan_compare WHERE user_id=?').run(id)}
  }else if(['visit','applaud'].includes(b.action)){
   const host=typeof b.code==='string'&&get('SELECT user_id FROM fan_open_house WHERE code=?',b.code)?.user_id;
   if(!host)fail('Хозяин закрыл комнату или обновил ссылку');
   if(host!==id&&b.action==='applaud')db.prepare('INSERT OR IGNORE INTO fan_applause VALUES(?,?)').run(host,id);
   const h=state(host),kit=get('SELECT kit FROM careers WHERE user_id=?',host).kit;
   // Explicit public projection. Never return internal IDs, predictions, referrals or wallet data.
   const book=prints.view(host),framed=book.tickets.find(t=>t.id===book.framed);
   const displayTicket=framed?{home:framed.home,away:framed.away,kickoff:framed.kickoff,h:framed.h,a:framed.a,rank:framed.rank}:null;
   return {comparison:comparison(host,id),kit,decor:city.room(host),displayTicket,displaySigns:pins(host,book),spotlight:h.spotlight,level:wardrobe.level(host),cards:h.collected.length,medals:h.medals.length,prizes:h.prizes,interior:h.interior,
    xi:h.xi||[],applause:applause(host),self:host===id,liked:!!get('SELECT 1 FROM fan_applause WHERE host=? AND visitor=?',host,id)};
  }else fail('Неизвестное действие');
 }
 return {view,action};
}
