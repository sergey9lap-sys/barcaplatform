import {tribune} from './tribune.mjs';
import editions from '../editions.json' with {type:'json'};
import collection from '../collection.json' with {type:'json'};
import {randomUUID} from 'node:crypto';

const finalYears=[1992,2006,2009,2011,2015];
const themes=['play','numbers','history','market','collection','academy'];
const starters=collection.kits.filter(k=>k.level===2&&!k.archived).map(k=>k.id);
const sheet=editions.flatMap((e,i)=>e.names.map((_,j)=>'v1-'+i+'-'+j));
const intro=['prediction-1-v6','lineup-1-v6','fantasy-1-v6','variety-three-v6','daily-prediction','daily-lineup-v6','daily-fantasy','daily-pack-v6'];
export function careerHub({db,transaction,fail,wardrobe,credit,fans,extras}){
 db.exec(`CREATE TABLE IF NOT EXISTS fan_paths(user_id TEXT PRIMARY KEY REFERENCES users(id), data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS fan_moments(user_id TEXT REFERENCES users(id), tag TEXT, value TEXT, PRIMARY KEY(user_id,tag));
 CREATE INDEX IF NOT EXISTS fan_final_votes ON fan_moments(value) WHERE tag='final-vote';
 CREATE TABLE IF NOT EXISTS fan_stories(id TEXT PRIMARY KEY, body TEXT, rev INTEGER, published INTEGER);
 CREATE TABLE IF NOT EXISTS fan_answers(user_id TEXT REFERENCES users(id), story TEXT, choice INTEGER, correct INTEGER, PRIMARY KEY(user_id,story));
 CREATE INDEX IF NOT EXISTS fan_entries_match_kind ON entries(match_id,kind);`);
 const initial=[
 {id:'bravo',title:'Вратарь на чужом штрафном',text:'14 февраля 2010 года «Реал Сосьедад» играет с «Химнастиком» из Таррагоны. К мячу подходит будущий футболист «Барселоны». В тот день автору гола пришлось пройти к месту удара почти всё поле.',question:'Кто забил со штрафного?',options:['Клаудио Браво','Антуан Гризманн','Хаби Прието'],answer:0,ending:'Браво. За четыре года до перехода в «Барсу» чилийский вратарь сам исполнил штрафной и забил. В клубном досье каталонцев этому эпизоду отвели отдельную строку.',player:'Клаудио Браво',match:'26100000-0000-4000-8000-000000000017',source:'https://www.fcbarcelona.com/en/football/first-team/news/1123265/ten-things-you-should-know-about-claudio-bravo'},
 {id:'wembley',title:'Повязка для Абидаля',text:'Уэмбли, 2011 год. Перед награждением Карлес Пуйоль подходит к Эрику Абидалю и просит его надеть капитанскую повязку. Спустя годы Эрик вспоминает, что в ту минуту словно оказался внутри собственного пузыря.',question:'Что, по словам Эрика, осталось в памяти?',options:['Гул стадиона','Как он поднял кубок','Как звучал гимн'],answer:1,ending:'Сам момент с кубком он помнил. Атмосферу вокруг — уже нет. Пуйоль сказал ему, что он заслужил эту повязку.',player:'Эрик Абидаль',source:'https://www.fcbarcelona.com/en/news/752680/video-eric-abidal-on-life-before-during-and-after-his-time-as-a-barca-player'},
 {id:'paris',title:'Два паса в Париже',text:'До конца финала 2006 года чуть больше четверти часа. «Арсенал» впереди. Франк Райкаард уже использовал все замены. Двое вышедших со скамейки ещё успеют поучаствовать в решающих голах.',question:'Кто отдал оба последних паса?',options:['Жулиано Беллетти','Андрес Иньеста','Хенрик Ларссон'],answer:2,ending:'Ларссон сначала нашёл Это’О, а затем вывел к воротам Беллетти. Решающий гол забил один запасной с передачи другого.',player:'Хенрик Ларссон',source:'https://www.fcbarcelona.com/en/news/1669587/paris-was-blaugrana-14-years-ago-today'}
 ];
 for(const s of initial)db.prepare('INSERT OR IGNORE INTO fan_stories VALUES(?,?,1,?)').run(s.id,JSON.stringify(s),s.id==='bravo'?3:s.id==='paris'?2:1);
 const get=(sql,...p)=>db.prepare(sql).get(...p), rows=(sql,...p)=>db.prepare(sql).all(...p);
 const has=(id,k)=>get('SELECT value FROM fan_moments WHERE user_id=? AND tag=?',id,k)?.value;
 const add=(id,k,v='1')=>db.prepare('INSERT OR IGNORE INTO fan_moments VALUES(?,?,?)').run(id,k,v).changes;
 const bonus=(id,k,x)=>db.prepare('INSERT OR IGNORE INTO collection_reward_experience VALUES(?,?,?,?)').run(id,'path:'+k,x,Date.now());
 const settings=id=>JSON.parse(get('SELECT data FROM fan_paths WHERE user_id=?',id)?.data||'{}');
 const complete=(id,m)=>get("SELECT match_id FROM entries WHERE user_id=? AND (? IS NULL OR match_id=?) AND kind IN ('prediction','lineup','fantasy') GROUP BY match_id HAVING COUNT(DISTINCT kind)=3 LIMIT 1",id,m,m)?.match_id;
 function packet(id,m){
  m??=complete(id,null);
  if(has(id,'first')||!complete(id,m))return false;
  const s=wardrobe.state(id,false);
  for(const a of [...s.quests,...s.achievements]){
   if(intro.includes(a.id)&&!a.claimed&&a.progress>=a.target)wardrobe.claim(id,a.key||'achievement:'+a.id);
  }
  const xp=wardrobe.state(id,false).career.xp;
  bonus(id,'first',Math.max(3,60-xp));add(id,'first',m);return true;
 }
 function submitted(id,m,kind){
  if(!['prediction','lineup','fantasy'].includes(kind))return;
  const kit=get('SELECT kit FROM careers WHERE user_id=?',id)?.kit;
  if(kit)add(id,'game:'+m,kit);
  packet(id,m);
 }
 function state(id){
  const moments=rows('SELECT tag,value FROM fan_moments WHERE user_id=?',id);
  const tags=Object.fromEntries(moments.map(x=>[x.tag,x.value]));
  const activity=rows("SELECT kind,count(*) n FROM entries WHERE user_id=? GROUP BY kind",id);
  const counts=Object.fromEntries(activity.map(x=>[x.kind,x.n]));
  const read=get('SELECT count(*) n FROM fan_answers WHERE user_id=? AND correct=1',id).n;
  const collected=moments.filter(x=>x.tag.startsWith('card:')).map(x=>x.value);
  const packs=get("SELECT COUNT(*) n FROM (SELECT match_id FROM entries WHERE user_id=? AND kind IN ('prediction','lineup','fantasy') GROUP BY match_id HAVING COUNT(DISTINCT kind)=3)",id).n;
  const season=rows("SELECT json_extract(m.data,'$.kickoff') kickoff FROM entries e JOIN matches m ON e.match_id=m.id WHERE e.user_id=? AND e.kind IN ('lineup','prediction','fantasy') AND json_extract(m.data,'$.status')<>'cancelled' GROUP BY m.id HAVING COUNT(DISTINCT e.kind)=3",id)
   .filter(r=>r.kickoff>='2026-07-01'&&r.kickoff<'2027-07-01').length;
  const free=packs+read+Math.floor((counts.grade||0)/2)-moments.filter(x=>x.tag.startsWith('free:')).length;
  const games={};
  for(const x of moments)if(x.tag.startsWith('game:'))games[x.value]=(games[x.value]||0)+1;
  const routes=[counts.prediction||0,counts.lineup||0,counts.fantasy||0,counts.grade||0,read,collected.length];
  const votes=rows("SELECT value,COUNT(*) n FROM fan_moments WHERE tag='final-vote' GROUP BY value");
  const results=Object.fromEntries(votes.map(x=>[x.value,x.n]));
  const gifts=Object.fromEntries(moments.filter(x=>x.tag.startsWith('gift:')).map(x=>[x.tag.slice(5),x.value]));
  return {...settings(id),spotlight:tags.spotlight||null,interior:tags.interior||'classic',steps:moments.filter(x=>x.tag.startsWith('step:')).length,gifts,prizes:Object.keys(gifts).filter(k=>!k.endsWith(':chosen')),favoriteFinal:Number(tags['final-vote'])||null,finalVotes:results,hall:moments.filter(x=>x.tag.startsWith('hall:')).map(x=>Number(x.value)),season,first:tags.first,eligible:!!packs,star:tags.star,free:Math.max(0,free),games,collected,routes,medals:moments.filter(x=>x.tag.startsWith('badge:')).map(x=>x.tag),packs};
 }
 const own=(id,k)=>!!get('SELECT 1 FROM owned WHERE user_id=? AND item=?',id,k);
 function act(id,b){return transaction(()=>{
  const p=settings(id), save=()=>db.prepare('INSERT OR REPLACE INTO fan_paths VALUES(?,?)').run(id,JSON.stringify(p));
  if(b.action==='settings'){
   if(!Array.isArray(b.interests)||b.interests.some(t=>!themes.includes(t)))fail('Проверьте интересы');
   Object.assign(p,{interests:[...new Set(b.interests)],sound:b.sound===true,lite:b.lite===true,haptic:b.haptic===true});save();
  }else if(b.action==='spotlight'){
   if(b.item===null){db.prepare("DELETE FROM fan_moments WHERE user_id=? AND tag='spotlight'").run(id);return}
   const kit=collection.kits.find(k=>k.id===b.item&&!k.archived);
   if(!kit||(!own(id,b.item)&&!editions.some((e,i)=>e.names.some((n,j)=>n.replace(', тренер','')===kit.player&&has(id,'card:v1-'+i+'-'+j)))))fail('Сначала откройте этот образ или карточку альбома');
   db.prepare("INSERT OR REPLACE INTO fan_moments VALUES(?,'spotlight',?)").run(id,kit.id);
  }else if(b.action==='first'){
   const m=complete(id,null);if(!m)fail('Сначала соберите три прогноза на один матч');packet(id,m);
  }else if(b.action==='star'){
   if((!has(id,'first')&&wardrobe.level(id)<2)||!starters.includes(b.item)||has(id,'star'))fail('Выбор недоступен');
   if(own(id,b.item)){
    if(starters.some(k=>!own(id,k)))fail('Выберите нового игрока');
    credit(id,'path:substitute',35,'Коллекция второго уровня уже собрана');
   }else db.prepare('INSERT INTO owned VALUES(?,?)').run(id,b.item);
   add(id,'star',b.item);
   db.prepare('UPDATE careers SET kit=? WHERE user_id=?').run(b.item,id);
  }else if(b.action==='card'){
   if(!sheet.includes(b.item))fail('Карточка не найдена');
   if(has(id,'card:'+b.item))return;
   if(state(id).free>0)add(id,'free:'+b.item);
   else if(b.purchase===true)credit(id,'path:buy:'+b.item,-30,'Коллекционная карточка');
   else fail('Нужно выполнить задание');
   add(id,'card:'+b.item,b.item);
  }else if(b.action==='badge'){
   const key='badge:'+b.route+':'+b.goal,s=state(id);
   const count=Number.isInteger(b.route)?s.routes[b.route]:b.route==='season-26'?s.season:typeof b.route==='string'&&b.route.startsWith('kit-')?s.games[b.route]:null;
   if(!Number.isInteger(count)||!(typeof b.route==='string'&&b.route.startsWith('kit-')?[3,10,25,50,100]:[3,10,25]).includes(b.goal)||count<b.goal)fail('Цель ещё не достигнута');
   if(add(id,key)){bonus(id,key,b.goal);credit(id,key,b.goal,'Достижение в карьере');}
  }else if(b.action==='favorite-final'){
   if(b.year===null)db.prepare("DELETE FROM fan_moments WHERE user_id=? AND tag='final-vote'").run(id);
   else{
    if(!finalYears.includes(b.year))fail('Выберите один из пяти финалов');
    db.prepare("INSERT INTO fan_moments(user_id,tag,value) VALUES(?,'final-vote',?) ON CONFLICT(user_id,tag) DO UPDATE SET value=excluded.value").run(id,String(b.year));
   }
  }else if(b.action==='hall'){
   if(!finalYears.includes(b.year))fail('Неизвестный экспонат');
   add(id,'hall:'+b.year,String(b.year));
  }else if(b.action==='xi'){
   if(!Array.isArray(b.items)||b.items.length>11||new Set(b.items).size!==b.items.length||!b.items.every(k=>collection.kits.some(x=>x.id===k&&!x.archived)&&own(id,k)))fail('Выберите до 11 разных игроков коллекции');
   p.xi=b.items;save();
  }else if(b.action==='answer'){
   const r=get('SELECT * FROM fan_stories WHERE id=? AND published BETWEEN 1 AND ?',b.story,Date.now());
   if(!r||r.rev!==b.rev)fail('История изменилась. Обновите архив');
   const s=JSON.parse(r.body);
   if(!Number.isInteger(b.choice)||!s.options[b.choice])fail('Выберите ответ');
   const ok=b.choice===s.answer;
   if(db.prepare('INSERT OR IGNORE INTO fan_answers VALUES(?,?,?,?)').run(id,b.story,b.choice,+ok).changes&&ok){
    bonus(id,'story:'+b.story,5);credit(id,'story:'+b.story,10,'Архив 1899 · '+s.title);
   }
   return get('SELECT choice,correct FROM fan_answers WHERE user_id=? AND story=?',id,b.story);
  }else return club.action(id,b);
 });}

 function edit(b){return transaction(()=>{
  const id=b.id||randomUUID(),old=get('SELECT * FROM fan_stories WHERE id=?',id);
  if(b.id&&(!old||old.rev!==b.rev))fail('Версия устарела. Откройте материал заново',409);
  const str=(v,n,req=false)=>{if(typeof v!=='string'||v.length>n||req&&!v.trim())fail('Заполните поля и проверьте длину текста');return v.trim()};
  const url=v=>{if(!v)return '';let u;try{u=new URL(str(v,900))}catch{fail('Нужна полная ссылка https')};if(u.protocol!=='https:'||u.username||u.password)fail('Нужна ссылка https');return u.href};
  const published=b.published;
  if(!Number.isSafeInteger(published)||published<0||published>4102444800000)fail('Проверьте дату');
  if(!Array.isArray(b.options)||b.options.length!==3||![0,1,2].includes(b.answer))fail('Нужны три варианта');
  const story={title:str(b.title,100,true),text:str(b.text,5000,true),question:str(b.question,240,true),options:b.options.map(x=>str(x,120,true)),answer:b.answer,ending:str(b.ending,3000,true),player:str(b.player||'',100),match:str(b.match||'',120),image:url(b.image),video:url(b.video),source:url(b.source)};
  if(new Set(story.options).size!==3)fail('Варианты должны отличаться');
  if(published&&!story.source)fail('Укажите источник для публикации');
  if(old&&get('SELECT 1 FROM fan_answers WHERE story=?',id)){
   const prev=JSON.parse(old.body);
   if(prev.answer!==story.answer||prev.question!==story.question||JSON.stringify(story.options)!==JSON.stringify(prev.options))fail('Уже есть ответы. Создайте новый вопрос отдельной историей');
  }
  db.prepare('INSERT OR REPLACE INTO fan_stories VALUES(?,?,?,?)').run(id,JSON.stringify(story),(old?.rev||0)+1,published);return id;
 });}
 function archive(id,editor=false){
  return rows('SELECT s.*,a.choice,a.correct FROM fan_stories s LEFT JOIN fan_answers a ON a.story=s.id AND a.user_id=? WHERE ? OR published BETWEEN 1 AND ? ORDER BY published DESC, s.rowid DESC',id,+editor,Date.now()).map(({body,...r})=>{
   const story=JSON.parse(body);if(!editor&&r.choice==null){delete story.answer;delete story.ending}return {...story,...r};
  });
 }
 function lab(){
  const out={};
  for(const row of rows("SELECT e.match_id,e.kind,e.data FROM entries e JOIN matches m ON m.id=e.match_id WHERE json_extract(m.data,'$.status')='finished' AND e.kind IN ('lineup','fantasy','grade')")){
   const v=JSON.parse(row.data),g=out[row.match_id]??={};
   const group=g[row.kind]??={total:0,counts:{},sum:{}};
   group.total++;
   for(const k of new Set(row.kind==='grade'?Object.keys(v.grades||{}):v.ids||[])){
    group.counts[k]=(group.counts[k]||0)+1;
    if(row.kind==='grade')group.sum[k]=(group.sum[k]||0)+v.grades[k];
   }
  }
  for(const g of Object.values(out))for(const [k,v] of Object.entries(g)){
   if(v.total<3)delete g[k];
   else if(k==='grade')for(const [key,n] of Object.entries(v.counts))if(n<3){delete v.sum[key];delete v.counts[key];}
  }
  return out;
 }
 function live(id,m,pulse){
  if(!m.reviewed||m.status!=='upcoming'||Date.parse(m.kickoff)>Date.now()||!pulse?.involvements?.length||Date.now()-pulse.fetchedAt>300000)return null;
  const scores=new Map(pulse.involvements.map(p=>[p.playerId,p.goals*5+p.assists*3]));
  const results=rows("SELECT user_id,data FROM entries WHERE match_id=? AND kind='fantasy'",m.id).map(row=>{
   const d=JSON.parse(row.data);
   return {mine:row.user_id===id,total:d.ids.reduce((n,k)=>n+(scores.get(k)||0)*(d.captain===k?2:1),0)};
  }).sort((a,b)=>b.total-a.total);
  if(results.length<3)return null;
  const mine=results.find(r=>r.mine);
  return {count:results.length,top:results.slice(0,5).map(r=>r.total),rank:mine?results.findIndex(r=>r.total===mine.total)+1:null};
 }
 const club=tribune({db,get,fans,extras,add,own,has,credit,fail,wardrobe,state,packet,act});
 return {state,act,submitted,edit,archive,lab,live,view:club.view};
}

