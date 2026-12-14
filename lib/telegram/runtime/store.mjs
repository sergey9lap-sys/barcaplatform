import {clubLab as createClubLab} from './club-lab.mjs';
import {souvenirs as createSouvenirs} from './souvenirs.mjs';
import {createEspn} from './espn.mjs';
import {supporters as createSupporters} from './supporters.mjs';
import {fantasyRules} from './fantasy.mjs';
import {expansion as createExpansion} from './expansion.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync,chmodSync} from 'node:fs';
import {resolve,dirname,relative,isAbsolute} from 'node:path';
import {createHash,createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
import {seasonRanking} from './season-ranking.mjs';
import {community,score,KINDS} from './community.mjs';
import {collection} from './collection.mjs';
import {wallet as createWallet} from './wallet.mjs';
import {settlements as createSettlements} from './settlement.mjs';
import {journey as createJourney} from './journey.mjs';
import {fanZone} from './fan-zone.mjs';
import {cardFiles} from './card-files.mjs';
import {adminAccess} from './admin-access.mjs';
import seasonMedia from '../../season-media.json' with {type:'json'};
import lineupMedia from '../../lineup-media.json' with {type:'json'};
import optimizedMedia from '../../media-optimized.json' with {type:'json'};

export const SHOP=[
 {id:'garnet',name:'Ночь на Камп Ноу',price:80,description:'Ночная арена в профиле'},
 {id:'captain',name:'Номер 14',price:180,description:'Коллекционная обложка с футболкой'},
 {id:'heritage',name:'Мозаика блауграны',price:350,description:'Сине-гранатовая мозаика в профиле'}
];
export class AppError extends Error{constructor(message,status=400){super(message);this.status=status;this[Symbol.for('bv.telegram.expected-error')]=true;}}
// The store survives Next HMR; expected errors must survive a reloaded constructor too.
export const isAppError=error=>!!error?.[Symbol.for('bv.telegram.expected-error')]&&[400,401,403,404,409,413,415,429,503].includes(error.status);
const fail=(message,status)=>{throw new AppError(message,status);};
export function verifyTelegram(raw,token,now=Date.now()){
 if(!token||typeof raw!=='string'||raw.length>16000)fail('Откройте приложение через Telegram',401);
 const p=new URLSearchParams(raw),hash=p.get('hash');
 if(new Set(p.keys()).size!==[...p.keys()].length||!hash||!/^[a-f0-9]{64}$/i.test(hash))fail('Недействительная подпись Telegram',401);
 p.delete('hash');
 const check=[...p.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>`${k}=${v}`).join('\n');
 const secret=createHmac('sha256','WebAppData').update(token).digest();
 const calculated=createHmac('sha256',secret).update(check).digest();
 if(!timingSafeEqual(calculated,Buffer.from(hash,'hex')))fail('Недействительная подпись Telegram',401);
 const age=now/1000-Number(p.get('auth_date'));
 if(!Number.isFinite(age)||age< -30||age>3600)fail('Вход устарел — откройте приложение заново',401);
 let user;try{user=JSON.parse(p.get('user'));}catch{fail('Не удалось прочитать профиль Telegram',401);}
 if(!Number.isSafeInteger(user?.id)||user.id<=0||user.is_bot)fail('Недействительный профиль',401);
 return{id:String(user.id),name:String(user.first_name||'Болельщик').slice(0,70),referral:p.get('start_param')||'',allowsWrite:user.allows_write_to_pm===true};
}
const digest=x=>createHash('sha256').update(x).digest('hex');
export function openStore(file=resolve(process.env.BOT_DATA_DIR||'data','miniapp.sqlite'),seedDir=resolve(import.meta.dirname,'seed'),memoryImage){
 if(memoryImage&&file!==':memory:')throw Error('Snapshots require an isolated memory store');
 const publicRelative=relative(resolve('public'),resolve(file));
 if(file!==':memory:'&&(!publicRelative||(!publicRelative.startsWith('..')&&!isAbsolute(publicRelative))))throw Error('Database must be outside public');
 if(file!==':memory:')mkdirSync(dirname(file),{recursive:true,mode:0o700});
 const db=new DatabaseSync(file);try{
 if(memoryImage){db.deserialize(memoryImage);db.exec('PRAGMA temp_store=MEMORY');}
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; BEGIN IMMEDIATE;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,name TEXT NOT NULL,balance INTEGER NOT NULL DEFAULT 100 CHECK(balance>=0),daily TEXT,cosmetic TEXT NOT NULL DEFAULT 'default');
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY,data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY,data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS entries(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),kind TEXT,data TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,kind));
 CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),key TEXT NOT NULL,delta INTEGER NOT NULL,note TEXT NOT NULL,created INTEGER NOT NULL,UNIQUE(user_id,key));
 CREATE TABLE IF NOT EXISTS bets(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),outcome TEXT NOT NULL,stake INTEGER NOT NULL,multiplier INTEGER NOT NULL,settled INTEGER NOT NULL DEFAULT 0,payout INTEGER,PRIMARY KEY(user_id,match_id));
 CREATE TABLE IF NOT EXISTS owned(user_id TEXT REFERENCES users(id),item TEXT,PRIMARY KEY(user_id,item));
 CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor TEXT,action TEXT,data TEXT,created INTEGER);
 `);
 if(file!==':memory:'&&process.platform!=='win32')chmodSync(file,0o600);
 let transactionDepth=1;
 const transaction=fn=>{const nested=transactionDepth>0,name='bv_'+transactionDepth;db.exec(nested?'SAVEPOINT '+name:'BEGIN IMMEDIATE');transactionDepth++;try{const result=fn();db.exec(nested?'RELEASE SAVEPOINT '+name:'COMMIT');transactionDepth--;return result;}catch(e){db.exec(nested?'ROLLBACK TO SAVEPOINT '+name:'ROLLBACK');if(nested)db.exec('RELEASE SAVEPOINT '+name);transactionDepth--;throw e;}};
 if(!db.prepare('SELECT 1 FROM settings WHERE key=?').get('initialized'))transaction(()=>{
  const players=JSON.parse(readFileSync(resolve(seedDir,'players.json'),'utf8'));
  const matches=JSON.parse(readFileSync(resolve(seedDir,'matches.json'),'utf8'));
  for(const p of players)db.prepare('INSERT OR IGNORE INTO players VALUES(?,?)').run(p.id,JSON.stringify({...p,active:true}));
  for(const m of matches)db.prepare('INSERT OR IGNORE INTO matches VALUES(?,?)').run(m.id,JSON.stringify(m));
  const next=matches.filter(m=>Date.parse(m.kickoff)>Date.now()).sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff))[0];
  const last=matches.filter(m=>m.status==='finished').sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff))[0];
  for(const [k,v] of Object.entries({initialized:'1',activeMatch:next?.id||'',ratingMatch:last?.id||''}))db.prepare('INSERT INTO settings VALUES(?,?)').run(k,v);
 });
 // Imports and older clients also write matches directly. Keep publication consistent.
 const eligible = "json_extract(data,'$.status')='upcoming' AND julianday(json_extract(data,'$.kickoff'))>julianday('now') AND coalesce(json_extract(data,'$.reviewed'),0)=0";
 for(const event of ['INSERT','UPDATE'])db.exec(`CREATE TRIGGER IF NOT EXISTS auto_open_match_${event} AFTER ${event} ON matches
 WHEN ${eligible.replaceAll('(data,','(NEW.data,')}
 BEGIN UPDATE matches SET data=json_set(data,'$.reviewed',json('true')) WHERE id=NEW.id; END`);
 db.exec(`UPDATE matches SET data=json_set(data,'$.reviewed',json('true')) WHERE ${eligible}`);
 const all=table=>db.prepare(`SELECT data FROM ${table}`).all().map(r=>JSON.parse(r.data));
 const setting=k=>db.prepare('SELECT value FROM settings WHERE key=?').get(k)?.value;
 const getMatch=id=>{if(typeof id!=='string'||!id.trim())fail('Выберите матч');const r=db.prepare('SELECT data FROM matches WHERE id=?').get(id);if(!r)fail('Матч не найден',404);return JSON.parse(r.data);};
 const getUser=id=>{const r=db.prepare('SELECT * FROM users WHERE id=?').get(id);if(!r)fail('Войдите заново',401);return r;};
 const wallet=createWallet({db,getUser,fail}),credit=wallet.credit;
 const openMatch=m=>{if(m.status!=='upcoming'||Date.parse(m.kickoff)<=Date.now())fail('Матч уже начался — выбор закрыт');};
 const checkIds=(ids,min,max)=>{
  if(!Array.isArray(ids)||ids.length<min||ids.length>max||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!db.prepare('SELECT 1 FROM players WHERE id=?').get(id)))fail(`Выберите от ${min} до ${max} разных игроков`);
 };
 const validateChoice=(m,kind,data)=>{
  if(!data||typeof data!=='object'||Array.isArray(data))fail('Проверьте сохранённый выбор');
  if(kind==='prediction'){
   if(![data.homeScore,data.awayScore].every(n=>Number.isInteger(n)&&n>=0&&n<=20))fail('Введите счёт от 0 до 20');
   return {homeScore:data.homeScore,awayScore:data.awayScore};
  }
  const count=kind==='lineup'?11:3;checkIds(data.ids,count,count);
  const chosen=data.ids.map(p=>JSON.parse(db.prepare('SELECT data FROM players WHERE id=?').get(p).data));
  if(chosen.some(p=>p.active===false)||(m.pool?.length&&data.ids.some(p=>!m.pool.includes(p))))fail('Один из игроков недоступен на этот матч. Обновите и сохраните выбор');
  if(kind==='lineup'){
   if(chosen.filter(p=>p.position==='GK').length!==1)fail('В стартовом составе нужен один вратарь');
   const positions={};for(const pid of data.ids){const pos=data.positions?.[pid];if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.y))positions[pid]={x:Math.max(7,Math.min(93,pos.x)),y:Math.max(7,Math.min(93,pos.y))};}
   return {ids:data.ids,positions};
  }
  if(chosen.filter(p=>['GK','DF'].includes(p.position)).length!==1||!['MF','FW'].every(p=>chosen.filter(x=>x.position===p).length===1))fail('Нужны вратарь или защитник, полузащитник и нападающий');
  if(!data.ids.includes(data.captain))fail('Назначьте капитана из выбранных игроков');
  return {ids:data.ids,captain:data.captain};
 };
 const audit=(actor,action,data)=>db.prepare('INSERT INTO audit(actor,action,data,created) VALUES(?,?,?,?)').run(actor,action,JSON.stringify(data),Date.now());
 const saveMatch=(m)=>db.prepare('INSERT INTO matches VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').run(m.id,JSON.stringify(m));
 const validateMatch=(input,prior={},id=input.id)=>{
   const m={...prior,id,home:String(input.home||'').trim().slice(0,70),away:String(input.away||'').trim().slice(0,70),competition:String(input.competition||'').slice(0,60),venue:String(input.venue||'').slice(0,100),kickoff:input.kickoff,status:input.status,reviewed:input.status==='upcoming'||input.reviewed===true||prior.reviewed===true};
   if(!m.home||!m.away||!m.competition.trim()||typeof m.kickoff!=='string'||!Number.isFinite(Date.parse(m.kickoff))||!['upcoming','live','finished','cancelled'].includes(m.status))fail('Проверьте команды, дату, турнир и статус');
   m.kickoff=new Date(m.kickoff).toISOString();
   m.homeScore=input.homeScore;m.awayScore=input.awayScore;
   // Curated museum entry. Never infer a title from the score (shootouts, aggregate and league titles).
   if(input.museumTitle!==undefined){
    if(typeof input.museumTitle!=='string'||input.museumTitle.length>80)fail('Проверьте название трофея');
    const title=input.museumTitle.trim();
    if(title&&m.status!=='finished')fail('Отметьте трофей только после завершения матча');
    if(title)m.museumTitle=title;else delete m.museumTitle;
   }
   if(m.status!=='finished')delete m.museumTitle;
   m.gradingClosed=typeof input.gradingClosed==='boolean'?input.gradingClosed:!!prior.gradingClosed;
   if(m.status==='finished'&&![m.homeScore,m.awayScore].every(n=>Number.isInteger(n)&&n>=0&&n<=30))fail('Для завершённого матча укажите итоговый счёт');
   for(const field of ['played','starting','pool']){m[field]=input[field]||[];checkIds(m[field],0,field==='starting'?11:40);}
   if(m.starting.length&&m.starting.length!==11)fail('Официальный стартовый состав: ровно 11 игроков или пусто');
   if(m.played.length&&m.starting.some(x=>!m.played.includes(x)))fail('Стартовые игроки должны входить в список сыгравших');
   m.stats={};for(const pid of m.played){const row=input.stats?.[pid]||{};m.stats[pid]={};for(const k of ['goals','assists','preAssists','influences','minutes','yellow','red']){const n=row[k]??0;if(!Number.isInteger(n)||n<0||n>(k==='minutes'?150:['goals','assists','preAssists','influences'].includes(k)?20:2))fail('Проверьте статистику игроков');m.stats[pid][k]=n;}const bonus=row.impactBonus??prior.stats?.[pid]?.impactBonus??0;
   if(![0,2].includes(bonus))fail('Бонус за игру может быть только 0 или 2');
   if(bonus)m.stats[pid].impactBonus=2;
   const rating=row.rating??prior.stats?.[pid]?.rating;if(rating!==undefined){if(!Number.isFinite(rating)||rating<0||rating>10)fail('Оценка источника: от 0 до 10');m.stats[pid].rating=rating;}}
   return m;
 };
 const social=community({db,transaction,getMatch,getUser,credit,fail,audit,openMatch,validateChoice});
 const wardrobe=collection({db,transaction,getUser,getMatch,credit,fail,audit,openMatch});
 const access=adminAccess({db,transaction,fail,audit});
 const settlements=createSettlements({db,getMatch,getUser,transaction,fail,audit,saveMatch,social,wardrobe,wallet,validateMatch});
 const journey=createJourney({db,getMatch,getUser,transaction,fail,audit,wallet,social,wardrobe});
 const seasonStats=seasonRanking({db});
 const fans=fanZone({db,transaction,getMatch,getUser,fail,audit,openMatch,wallet,social});
 const getLevel=id=>{wardrobe.intro(id);return wardrobe.level(id);};
 const souvenirs=createSouvenirs({db,transaction,fail,wallet,getLevel,audit});
 const extras=createExpansion({db,transaction,fail,audit,getMatch,getUser,openMatch,wallet,getLevel});
 const matchSelection=(now=Date.now())=>{const matches=all('matches').sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff)),mode=setting('matchSelection')||'auto',future=m=>m&&m.status==='upcoming'&&Date.parse(m.kickoff)>now,latest=m=>m&&m.status==='finished'&&m.played?.length;
  const pinned=matches.find(m=>m.id===setting('activeMatch')),rated=matches.find(m=>m.id===setting('ratingMatch'));
  return {matchSelection:mode,configuredActiveMatch:setting('activeMatch'),configuredRatingMatch:setting('ratingMatch'),activeMatch:(mode==='manual'&&future(pinned)?pinned:matches.find(future))?.id||'',ratingMatch:(mode==='manual'&&latest(rated)?rated:[...matches].reverse().find(latest))?.id||''};};
 const supporters=createSupporters({db,transaction,fail,getMatch,audit});
 const fantasy=fantasyRules({db,getMatch,fail});
 const club=createClubLab({db,transaction,fail,getUser,wallet});
 const espn=createEspn({db,getMatch,transaction,fail,audit});
 const hub=careerHub({db,transaction,fail,wardrobe,credit,fans,extras});
 const cards=cardFiles({db,transaction,fail,directory:resolve(dirname(file),'card-downloads')});
 db.exec('COMMIT');transactionDepth=0;
 return{db,transaction,getMatch,social,wardrobe,hub,access,journey,fans,cards,extras,fantasy,supporters,espn,souvenirs,club,
  session(user){return transaction(()=>{
   const isNew=!db.prepare('SELECT 1 FROM users WHERE id=?').get(user.id);
   db.prepare('INSERT INTO users(id,name) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name').run(user.id,user.name);
   if(isNew)db.prepare('INSERT INTO ledger(user_id,key,delta,note,created) VALUES(?,?,?,?,?)').run(user.id,'welcome',100,'Добро пожаловать',Date.now());
   wardrobe.enroll(user.id,isNew,user.referral);journey.enroll(user);
   const token=randomBytes(32).toString('hex');db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
   db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),user.id,Date.now()+86400000);return token;
  });},
  userFromToken(token){if(typeof token!=='string'||token.length!==64)return null;return db.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?').get(digest(token),Date.now())?.user_id||null;},
  state(id,admin=false){
   const w=wardrobe.state(id,admin),dailyAvailable=getUser(id).daily!==new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});
   return{hub:hub.view(id,hub.state(id),w,dailyAvailable),
   souvenirs:souvenirs.state(id),fantasyMeta:fantasy.state(id),extras:extras.state(id,admin),seasonRanking:seasonStats.state(id),user:{...getUser(id),pendingAdjustment:wallet.pending(id)},...journey.state(id),players:all('players').map(p=>{const image=lineupMedia.players[p.name]||seasonMedia.players[p.name]||optimizedMedia[p.image]||p.image;return {...p,image:image&&process.env.APP_BASE_PATH&&image.startsWith('/')&&!image.startsWith(process.env.APP_BASE_PATH+'/')?process.env.APP_BASE_PATH+image:image};}),matches:all('matches').sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff)),
   ...matchSelection(),admin,shop:SHOP,...social.state(id),...w,fanProfile:fans.state(id),
   entries:db.prepare('SELECT match_id,kind,data FROM entries WHERE user_id=?').all(id).map(e=>({...e,data:JSON.parse(e.data)})),
   bets:db.prepare('SELECT * FROM bets WHERE user_id=?').all(id),owned:db.prepare('SELECT item FROM owned WHERE user_id=?').all(id).map(x=>x.item),
   ledger:db.prepare('SELECT delta,note,created FROM ledger WHERE user_id=? ORDER BY id DESC LIMIT 30').all(id),
   serverTime:Date.now(),dailyAvailable
  };},
  submit(id,kind,matchId,data){return transaction(()=>{
   const m=getMatch(matchId);if(!['prediction','lineup','fantasy','rating','grade'].includes(kind))fail('Неизвестный интерактив');
   if(!data||typeof data!=='object'||Array.isArray(data))fail('Проверьте сохранённый выбор');
   let clean;
   if(kind==='grade'){
    if(m.status!=='finished'||!m.played?.length)fail('Оценки откроются после публикации сыгравших');
    if(m.gradingClosed)fail('Оценки на этот матч уже закрыты');
    if(!data.grades||typeof data.grades!=='object'||Array.isArray(data.grades))fail('Оцените хотя бы одного игрока');
    const pairs=Object.entries(data.grades);if(!pairs.length||pairs.length>m.played.length)fail('Оцените хотя бы одного сыгравшего игрока');
    if(pairs.some(([pid,v])=>!m.played.includes(pid)||typeof v!=='number'||!Number.isInteger(v*2)||v<0.5||v>5))fail('Оценки: от половины до пяти мячей, только сыгравшим игрокам');
    clean={grades:Object.fromEntries(pairs)};
   }else if(kind==='rating'){
    if(m.status!=='finished'||!m.played?.length)fail('Администратор ещё не опубликовал сыгравших игроков');
    if(m.gradingClosed)fail('Оценки на этот матч уже закрыты');
    checkIds(data.ids,m.played.length,m.played.length);
    if(data.ids.some(x=>!m.played.includes(x)))fail('В рейтинге должны быть только сыгравшие игроки');clean={ids:data.ids};
   }else{
    openMatch(m);if(!m.reviewed)fail('Матч ещё не опубликован администратором');
    clean=validateChoice(m,kind,data);if(kind==='fantasy')fantasy.validate(id,m,clean);
   }
   db.prepare('INSERT INTO entries VALUES(?,?,?,?,?) ON CONFLICT(user_id,match_id,kind) DO UPDATE SET data=excluded.data,updated=excluded.updated').run(id,matchId,kind,JSON.stringify(clean),Date.now());
   extras.submitted(id,matchId,kind,clean);extras.contribute(id,matchId,kind);
   if(id===process.env.OWNER_TELEGRAM_ID&&['prediction','lineup','fantasy'].includes(kind))social.publish(id,matchId,kind);
   credit(id,`entry:${matchId}:${kind==='grade'?'rating':kind}`,5,'Сохранён выбор: '+{prediction:'прогноз',lineup:'состав',fantasy:'фэнтези',rating:'рейтинг',grade:'оценки игроков'}[kind]);hub.submitted(id,matchId,kind);return clean;
  });},
  daily(id){return transaction(()=>{const day=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});if(getUser(id).daily===day)fail('Сегодня бонус уже получен');credit(id,'daily:'+day,10,'Ежедневный бонус');db.prepare('UPDATE users SET daily=? WHERE id=?').run(day,id);});},
  bet(id,matchId,outcome,stake){return transaction(()=>{
   const m=getMatch(matchId);openMatch(m);if(!m.reviewed)fail('Матч ещё не опубликован');
   if(!['home','draw','away'].includes(outcome)||![10,25,50].includes(stake))fail('Выберите исход и 10, 25 или 50 жетонов');
   if(db.prepare('SELECT 1 FROM bets WHERE user_id=? AND match_id=?').get(id,matchId))fail('Ставка на этот матч уже принята');
   const multiplier=outcome==='draw'?3:2;
   credit(id,'bet:'+matchId,-stake,'Ставка жетонов на матч');db.prepare('INSERT INTO bets(user_id,match_id,outcome,stake,multiplier) VALUES(?,?,?,?,?)').run(id,matchId,outcome,stake,multiplier);
  });},
  buy(id,item){return transaction(()=>{const product=SHOP.find(x=>x.id===item);if(!product)fail('Оформление не найдено');if(!db.prepare('SELECT 1 FROM owned WHERE user_id=? AND item=?').get(id,item)){credit(id,'shop:'+item,-product.price,'Оформление: '+product.name);db.prepare('INSERT INTO owned VALUES(?,?)').run(id,item);}db.prepare('UPDATE users SET cosmetic=? WHERE id=?').run(item,id);});},
  adminMatch(actor,input){return transaction(()=>{
   if(input.id!==undefined&&input.id!==''&&(typeof input.id!=='string'||!input.id.trim()||input.id.length>120))fail('Проверьте ID матча');
   const id=input.id||randomBytes(12).toString('hex');const old=db.prepare('SELECT data FROM matches WHERE id=?').get(id);const prior=old?JSON.parse(old.data):{};
   if(prior.settledAt)fail('Результат уже рассчитан. Изменять рассчитанный матч нельзя');
   const m=validateMatch(input,prior,id);
   saveMatch(m);audit(actor,'match.save',{id});return m;
  });},
  publishMatch(actor,id){if(actor!==process.env.OWNER_TELEGRAM_ID)fail('Доступ только владельцу',403);return transaction(()=>{const m=getMatch(id);openMatch(m);saveMatch({...m,reviewed:true});audit(actor,'match.publish',{id});return getMatch(id);});},
  adminSettings(actor,input){return transaction(()=>{if(Object.hasOwn(input,'matchSelection')){if(!['auto','manual'].includes(input.matchSelection))fail('Выберите режим матчей');db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('matchSelection',input.matchSelection);}else if(Object.hasOwn(input,'activeMatch')||Object.hasOwn(input,'ratingMatch'))db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run('matchSelection','manual');for(const k of ['activeMatch','ratingMatch'])if(Object.hasOwn(input,k)){if(typeof input[k]!=='string')fail('Выберите матч из списка');if(input[k])getMatch(input[k]);db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,input[k]);}audit(actor,'settings.save',input);});},
  adminPlayer(actor,p){return transaction(()=>{
   if(typeof p.id!=='string'||!/^[a-z0-9-]{2,60}$/.test(p.id)||typeof p.name!=='string'||!p.name.trim()||!['GK','DF','MF','FW'].includes(p.position)||!Number.isInteger(p.fantasyCost)||p.fantasyCost<1||p.fantasyCost>30)fail('Проверьте имя, ID, позицию и цену игрока');
   if(p.number!==null&&(!Number.isInteger(p.number)||p.number<1||p.number>99))fail('Номер: 1–99 или пусто');
   if(typeof p.image==='string'&&process.env.APP_BASE_PATH&&p.image.startsWith(process.env.APP_BASE_PATH+'/'))p={...p,image:p.image.slice(process.env.APP_BASE_PATH.length)};
   if(p.image&&!/^\/(?:players|la-masia|season-2026(?:\/portraits-v2)?)\/[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp|avif)$/.test(p.image))fail('Используйте локальный путь /players/имя.jpg');
   const clean={id:p.id,name:p.name.trim().slice(0,70),position:p.position,fantasyCost:p.fantasyCost,number:p.number,image:p.image||'',active:p.active!==false};
   db.prepare('INSERT INTO players VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').run(p.id,JSON.stringify(clean));audit(actor,'player.save',{id:p.id});return clean;
  });},
  settle:(actor,matchId,options)=>transaction(()=>{const result=settlements.apply(actor,matchId,options);fantasy.settle(matchId);fans.reconcile(matchId);return result;}),
  closeGrades(actor,matchId,closed){return transaction(()=>{const m=getMatch(matchId);m.gradingClosed=closed===true;saveMatch(m);audit(actor,'grades.close',{matchId,closed:m.gradingClosed});});},
  previewSettlement:(matchId,options)=>settlements.preview(matchId,options)
 };
 }catch(error){db.close();throw error;}
}


import {careerHub} from './career-hub.mjs';
