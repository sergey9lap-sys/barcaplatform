import {randomBytes} from 'node:crypto';
import {score} from './community.mjs';
import catalogue from '../collection.json' with {type:'json'};

export const ACADEMY_IDS=['xavi-espart','jordi-pesquer','ebrima-tunkara','orian-goren','brian-farinas','alex-gonzalez','iker-rodriguez','hamza'];
export const TACTICS=['Высокий прессинг','Контроль мяча','Быстрые атаки','Надёжная оборона'];
export const VERDICTS=['Характер до последней минуты','Победа по игре','Результат лучше игры','Игра лучше результата','Есть над чем работать','Матч, который хочется забыть'];
const decode=r=>({...r,data:JSON.parse(r.data)}), token=()=>randomBytes(12).toString('hex');
export function fanZone({db,transaction,getMatch,getUser,fail,audit,openMatch,wallet,social}){
 db.exec(`CREATE TABLE IF NOT EXISTS fan_config(match_id TEXT PRIMARY KEY REFERENCES matches(id),data TEXT NOT NULL,revision INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS fan_votes(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),phase TEXT,data TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,phase));
 CREATE TABLE IF NOT EXISTS fan_profiles(user_id TEXT PRIMARY KEY REFERENCES users(id),data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS fan_awards(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),amount INTEGER NOT NULL,revision INTEGER NOT NULL,PRIMARY KEY(user_id,match_id));
 CREATE TABLE IF NOT EXISTS friend_duels(code TEXT PRIMARY KEY,owner TEXT REFERENCES users(id),guest TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),kind TEXT NOT NULL,owner_data TEXT NOT NULL,guest_data TEXT,created INTEGER NOT NULL,accepted INTEGER);
 CREATE TABLE IF NOT EXISTS private_leagues(code TEXT PRIMARY KEY,owner TEXT REFERENCES users(id),name TEXT NOT NULL,kind TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS private_members(code TEXT REFERENCES private_leagues(code),user_id TEXT REFERENCES users(id),joined INTEGER NOT NULL,PRIMARY KEY(code,user_id));
 CREATE INDEX IF NOT EXISTS fan_votes_match ON fan_votes(match_id,phase);
 CREATE INDEX IF NOT EXISTS friend_duels_owner ON friend_duels(owner,match_id);
 CREATE INDEX IF NOT EXISTS private_members_user ON private_members(user_id);`);
 const allPlayers=()=>db.prepare('SELECT data FROM players').all().map(r=>JSON.parse(r.data));
 const matches=()=>db.prepare('SELECT data FROM matches').all().map(r=>JSON.parse(r.data));
 const own=(id,mid,kind)=>{const row=db.prepare('SELECT data FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(id,mid,kind);return row?JSON.parse(row.data):null;};
 const profile=id=>{const row=db.prepare('SELECT data FROM fan_profiles WHERE user_id=?').get(id);return row?JSON.parse(row.data):{academy:null,since:null,wishlist:[],title:''};};
 const saveProfile=(id,p)=>db.prepare('INSERT INTO fan_profiles VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data').run(id,JSON.stringify(p));
 const config=mid=>{const row=db.prepare('SELECT * FROM fan_config WHERE match_id=?').get(mid);return row?{...JSON.parse(row.data),revision:row.revision}:{opponents:[],moments:[],question:'',options:[],results:{},revision:0};};
 const checkedText=(v,max=100)=>{if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v))fail('Проверьте текст');return v.trim();};
 const list=(v,max)=>{if(!Array.isArray(v)||v.length>max)fail('Слишком много вариантов');const a=v.map(x=>checkedText(x,100));if(new Set(a).size!==a.length)fail('Варианты должны различаться');return a;};
 const player=(v,ids)=>{if(typeof v!=='string'||!ids.includes(v))fail('Выберите доступного игрока');return v;};
 const seasonKey=m=>{const d=new Date(m.kickoff),y=d.getUTCFullYear()-(d.getUTCMonth()<6?1:0);return String(y);};
 function academy(p){
  if(!p.academy)return null;
  const rows=matches().filter(m=>m.status==='finished'&&m.settledAt&&Date.parse(m.kickoff)>=p.since&&seasonKey(m)===p.academySeason).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff));
  const games=rows.filter(m=>m.played?.includes(p.academy)),stats=games.filter(m=>m.stats?.[p.academy]&&Number.isFinite(m.stats[p.academy].minutes));
  return {playerId:p.academy,since:p.since,season:p.academySeason,appearances:games.length,starts:games.filter(m=>m.starting?.includes(p.academy)).length,minutes:stats.reduce((s,m)=>s+m.stats[p.academy].minutes,0),goals:stats.reduce((s,m)=>s+(m.stats[p.academy].goals||0),0),assists:stats.reduce((s,m)=>s+(m.stats[p.academy].assists||0),0),covered:stats.length,total:games.length,rows:games.slice(0,30).map(m=>({id:m.id,home:m.home,away:m.away,kickoff:m.kickoff,stats:m.stats?.[p.academy]||null})),available:allPlayers().some(x=>x.id===p.academy&&x.active!==false)};
 }
 function stats(id){
  const games=matches().filter(m=>m.status==='finished'&&m.settledAt),entries=db.prepare('SELECT match_id,kind,data FROM entries WHERE user_id=?').all(id).map(decode),participated=games.filter(m=>entries.some(e=>e.match_id===m.id));
  const predictions=entries.filter(e=>e.kind==='prediction'&&games.some(m=>m.id===e.match_id));
  const exact=predictions.filter(e=>score('prediction',e.data,games.find(m=>m.id===e.match_id))===30).length;
  const lineups=entries.filter(e=>e.kind==='lineup'&&games.some(m=>m.id===e.match_id&&m.starting?.length===11));
  const perfect=lineups.filter(e=>score('lineup',e.data,games.find(m=>m.id===e.match_id))===22).length;
  const wins=db.prepare("SELECT COUNT(*) n FROM challenges WHERE user_id=? AND result='win'").get(id).n;
  const titles=[{id:'exact',name:'Точный пас',progress:exact,target:1},{id:'coach',name:'Читаю Флика',progress:perfect,target:1},{id:'author',name:'Ответ автору',progress:wins,target:3}].map(t=>({...t,earned:t.progress>=t.target}));
  const observations=[];
  if(predictions.length>=5){const optimistic=predictions.filter(e=>{const m=games.find(m=>m.id===e.match_id),barca=/барселон/i.test(m.home)?1:-1;return Math.sign(e.data.homeScore-e.data.awayScore)===barca;}).length;observations.push(`В ${optimistic} из ${predictions.length} прогнозов вы ждали победу «Барселоны»`);}
  const counts=new Map();for(const e of entries.filter(e=>e.kind==='lineup'))for(const pid of e.data.ids||[])counts.set(pid,(counts.get(pid)||0)+1);
  if(entries.filter(e=>e.kind==='lineup').length>=5){const [pid,n]=[...counts].sort((a,b)=>b[1]-a[1])[0]||[];if(pid)observations.push(`Чаще всего доверяли ${allPlayers().find(p=>p.id===pid)?.name||'игроку'}: ${n} составов`);}
  return {matches:participated.length,exact,perfect,wins,predictions:predictions.length,lineups:lineups.length,titles,observations,memories:participated.sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff)).slice(0,100).map(m=>({id:m.id,home:m.home,away:m.away,homeScore:m.homeScore,awayScore:m.awayScore,kickoff:m.kickoff,competition:m.competition,points:entries.filter(e=>e.match_id===m.id&&['prediction','lineup','fantasy'].includes(e.kind)).reduce((s,e)=>s+score(e.kind,e.data,m),0)}))};
 }
 function publicProfile(id){const p=profile(id),s=stats(id);return {...p,title:s.titles.find(t=>t.id===p.title&&t.earned)?.name||'',academy:academy(p),academyChoices:allPlayers().filter(p=>ACADEMY_IDS.includes(p.id)&&p.active!==false).map(p=>p.id),stats:s};}
 function comparison(id,m){
  const d=own(id,m.id,'lineup'),report=social.report(m.id),official=m.status!=='upcoming'&&m.starting?.length===11?m.starting:null;
  let community=null;if(!report.hidden&&report.lineup.total){const top=report.lineup.rows.slice(0,11).map(r=>r.id);community={matches:d?(d.ids||[]).filter(x=>top.includes(x)).length:null,unique:d?(d.ids||[]).filter(x=>!top.includes(x)):[],total:report.lineup.total};}
  const captain=own(id,m.id,'fantasy')?.captain,grades=own(id,m.id,'grade')?.grades||{},best=Object.entries(grades).sort((a,b)=>b[1]-a[1]);
  const author=db.prepare("SELECT data FROM author_picks WHERE match_id=? AND kind='prediction'").get(m.id);
  const most=!report.hidden?report.prediction.scores[0]:null;
  const season={authorWins:0,communityWins:0,draws:0};
  for(const game of matches().filter(x=>x.status==='finished'&&x.settledAt&&seasonKey(x)===seasonKey(m))){const a=db.prepare("SELECT data FROM author_picks WHERE match_id=? AND kind='prediction'").get(game.id),top=social.report(game.id).prediction?.scores[0];if(!a||!top)continue;const authorScore=score('prediction',JSON.parse(a.data),game),[homeScore,awayScore]=top.score.split(':').map(Number),communityScore=score('prediction',{homeScore,awayScore},game);season[authorScore>communityScore?'authorWins':authorScore<communityScore?'communityWins':'draws']++;}
  const duel=author&&most?{author:JSON.parse(author.data),community:most.score,total:report.prediction.total,authorPoints:m.settledAt?score('prediction',JSON.parse(author.data),m):null,communityPoints:m.settledAt?score('prediction',{homeScore:Number(most.score.split(':')[0]),awayScore:Number(most.score.split(':')[1])},m):null,season}:null;
  return {official:official&&d?{matches:d.ids.filter(x=>official.includes(x)).length,missed:d.ids.filter(x=>!official.includes(x)),starting:official}:null,community,expectation:captain?{expected:captain,actual:best.length?best.filter(x=>x[1]===best[0][1]).map(x=>x[0]):[]}:null,authorCommunity:duel};
 }
 function award(id,mid){
  const m=getMatch(mid),c=config(mid),v=db.prepare("SELECT data FROM fan_votes WHERE user_id=? AND match_id=? AND phase='before'").get(id,mid);
  const chosen=v?JSON.parse(v.data):{},parts=[];
  const barcaGoals=/барселон/i.test(m.home)?m.homeScore:m.awayScore;
  if(m.status==='finished'&&m.settledAt)for(const [key,label,coins] of [['firstGoal','Первый гол',5],['firstSub','Первая замена',5],['bold','Смелый прогноз',10]])if(chosen[key]!==undefined&&c.results?.[key]!==undefined&&chosen[key]===c.results[key]&&(key!=='firstGoal'||c.results[key]==='none'||barcaGoals>0&&m.played?.includes(c.results[key]))&&(key!=='firstSub'||c.results[key]==='none'||m.played?.includes(c.results[key])&&!m.starting?.includes(c.results[key])))parts.push({label,coins});
  return {amount:parts.reduce((n,p)=>n+p.coins,0),parts,paid:db.prepare('SELECT amount FROM fan_awards WHERE user_id=? AND match_id=?').get(id,mid)?.amount||0};
 }
 function reconcile(mid){
  for(const row of db.prepare('SELECT user_id FROM fan_awards WHERE match_id=?').all(mid)){const a=award(row.user_id,mid),prior=db.prepare('SELECT * FROM fan_awards WHERE user_id=? AND match_id=?').get(row.user_id,mid);if(a.amount!==prior.amount){const revision=prior.revision+1;wallet.adjust(row.user_id,`fan-result:${mid}:${revision}`,a.amount-prior.amount,'Мини-прогнозы · исправление: '+(config(mid).reason||'обновлён основной результат матча'));db.prepare('UPDATE fan_awards SET amount=?,revision=? WHERE user_id=? AND match_id=?').run(a.amount,revision,row.user_id,mid);}}
 }
 function match(id,mid,admin=false){
  const m=getMatch(mid),c=config(mid),votes=db.prepare('SELECT phase,data FROM fan_votes WHERE user_id=? AND match_id=?').all(id,mid).map(decode),result={...c};
  if(m.status==='upcoming'||!m.settledAt)delete result.results;
  return {matchId:mid,config:admin?c:result,votes:Object.fromEntries(votes.map(v=>[v.phase,v.data])),comparison:comparison(id,m),award:award(id,mid),closed:Date.parse(m.kickoff)<=Date.now()||m.status!=='upcoming',afterClosed:!!m.gradingClosed,updatedAt:Date.now()};
 }
 const link=(type,code)=>`https://t.me/${process.env.TELEGRAM_BOT_USERNAME||'barcavisionbot'}?start=${type}_${code}`;
 function duelView(id,code){
  const d=db.prepare('SELECT * FROM friend_duels WHERE code=?').get(code);if(!d)fail('Вызов не найден',404);const m=getMatch(d.match_id),member=[d.owner,d.guest].includes(id),locked=Date.parse(m.kickoff)>Date.now()&&m.status==='upcoming';
  const visible=member&&!!d.guest&&!locked,owner=JSON.parse(d.owner_data),guest=d.guest_data?JSON.parse(d.guest_data):null;
  let contributions;
  if(visible&&m.settledAt&&d.kind==='fantasy'&&m.status==='finished'){
   const points=(entry,p)=>entry.ids.includes(p)?score('fantasy',{...entry,ids:[p]},m):0;
   contributions=Object.fromEntries([...new Set([...owner.ids,...guest.ids])].map(p=>[p,[points(owner,p),points(guest,p)]]))
  }
  return {code,matchId:m.id,kind:d.kind,...(contributions?{contributions}:{}),ownerName:getUser(d.owner).name,guestName:d.guest?getUser(d.guest).name:null,mine:d.owner===id,member,accepted:!!d.guest,canAccept:!member&&!d.guest&&locked,hidden:!visible,url:link('q',code),owner:visible?owner:null,guest:visible?guest:null,ownerPoints:visible&&m.settledAt?score(d.kind,owner,m):null,guestPoints:visible&&m.settledAt?score(d.kind,guest,m):null};
 }
 function league(id,code){
  const l=db.prepare('SELECT * FROM private_leagues WHERE code=?').get(code);if(!l)fail('Лига не найдена',404);const member=db.prepare('SELECT 1 FROM private_members WHERE code=? AND user_id=?').get(code,id);if(!member)return {code,name:l.name,kind:l.kind,member:false,url:link('g',code)};
  const rows=db.prepare(`SELECT u.id,u.name,pm.joined FROM private_members pm JOIN users u ON u.id=pm.user_id WHERE pm.code=?`).all(code);
  const points=db.prepare('SELECT user_id,match_id,points FROM league_points WHERE kind=? AND user_id IN (SELECT user_id FROM private_members WHERE code=?)').all(l.kind,code);
  const games=new Map(matches().map(m=>[m.id,m])),ranked=rows.map(r=>{const mine=points.filter(p=>p.user_id===r.id&&Date.parse(games.get(p.match_id)?.kickoff)>=r.joined);return {name:r.name,self:r.id===id,points:mine.reduce((s,p)=>s+p.points,0),matches:mine.length};}).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'ru'));
  const members=new Map(rows.map(r=>[r.id,r]));
  const latest=points.filter(p=>Date.parse(games.get(p.match_id)?.kickoff)>=members.get(p.user_id).joined).sort((a,b)=>Date.parse(games.get(b.match_id).kickoff)-Date.parse(games.get(a.match_id).kickoff))[0]?.match_id;
  const round=points.filter(p=>p.match_id===latest&&Date.parse(games.get(latest).kickoff)>=members.get(p.user_id).joined);
  const top=Math.max(...round.map(r=>r.points));
  const lastRound=latest?{matchId:latest,points:top,winners:round.filter(r=>r.points===top).map(r=>members.get(r.user_id).name)}:null;
  let rank=0,previous;return {lastRound,code,name:l.name,kind:l.kind,member:true,owner:l.owner===id,url:link('g',code),rows:ranked.map((r,i)=>{if(r.points!==previous)rank=i+1;previous=r.points;return {...r,rank};})};
 }
 return {
  state:publicProfile,match,league,duel:duelView,reconcile,
  pendingAwards(id){
   const eligible=db.prepare(`SELECT v.match_id FROM fan_votes v JOIN matches m ON v.match_id=m.id
     WHERE v.user_id=? AND v.phase='before' AND json_extract(m.data,'$.status')='finished'
     AND json_extract(m.data,'$.settledAt') IS NOT NULL`).all(id);
   return eligible.flatMap(({match_id:mid})=>{
    const a=award(id,mid);if(a.amount<=a.paid)return [];
    const m=getMatch(mid);
    return [{key:'fan',ref:mid,coins:a.amount-a.paid,title:'Мини-прогнозы · '+m.home+' — '+m.away}];
   });
  },
  hub(id){return {leagues:db.prepare('SELECT code FROM private_members WHERE user_id=?').all(id).map(r=>league(id,r.code)),duels:db.prepare('SELECT code FROM friend_duels WHERE owner=? OR guest=? ORDER BY created DESC LIMIT 40').all(id,id).map(r=>duelView(id,r.code))};},
  profile(id,input){return transaction(()=>{
   const p=profile(id);
   if(Object.hasOwn(input,'academy')){if(input.academy!==null)player(input.academy,allPlayers().filter(p=>ACADEMY_IDS.includes(p.id)&&p.active!==false).map(p=>p.id));if(p.academy!==input.academy){p.academy=input.academy;p.since=Date.now();p.academySeason=seasonKey({kickoff:new Date().toISOString()});}}
   if(Object.hasOwn(input,'wishlist')){if(!Array.isArray(input.wishlist)||input.wishlist.length>30)fail('В желаниях максимум 30 предметов');const products=[...catalogue.kits,...catalogue.backgrounds,...catalogue.frames].filter(p=>!p.archived);p.wishlist=[...new Set(input.wishlist.map(x=>player(x,products.map(p=>p.id))))];}
   if(Object.hasOwn(input,'title')){if(input.title!==''&&!stats(id).titles.some(t=>t.id===input.title&&t.earned))fail('Титул ещё не заработан');p.title=input.title;}
   saveProfile(id,p);return publicProfile(id);
  });},
  vote(id,mid,phase,input){return transaction(()=>{
   const m=getMatch(mid),c=config(mid),ids=allPlayers().filter(p=>p.active!==false&&(!m.pool?.length||m.pool.includes(p.id))).map(p=>p.id),clean={};
   if(!input||typeof input!=='object'||Array.isArray(input))fail('Проверьте выбор');
   if(phase==='before'){
    openMatch(m);if(!m.reviewed)fail('Матч ещё не опубликован');
    for(const k of ['firstGoal','firstSub'])if(input[k])clean[k]=player(input[k],[...ids,'none']);
    if(input.threat)clean.threat=player(input.threat,c.opponents);
    if(input.tactic)clean.tactic=player(input.tactic,TACTICS);
    if(input.bold){if(!c.question)fail('Смелый прогноз ещё не подготовлен');clean.bold=player(input.bold,c.options);}
   }else if(phase==='after'){
    if(m.status!=='finished'||!m.played?.length||m.gradingClosed)fail('Обсуждение ещё не открыто или уже закрыто');
    for(const k of ['surprise','hidden'])if(input[k])clean[k]=player(input[k],m.played);
    if(input.chance)clean.chance=player(input.chance,ids.filter(x=>!m.starting?.includes(x)));
    if(input.moment)clean.moment=player(input.moment,c.moments);
    if(input.verdict)clean.verdict=player(input.verdict,VERDICTS);
    if(input.comment)clean.comment=checkedText(input.comment,200);
    if(input.coach){if(typeof input.coach!=='object'||Array.isArray(input.coach))fail('Проверьте оценки тренеру');clean.coach={};for(const k of ['start','subs','plan'])if(input.coach[k]!==undefined){if(!Number.isInteger(input.coach[k]*2)||input.coach[k]<.5||input.coach[k]>5)fail('Оценки тренеру: от 0,5 до 5');clean.coach[k]=input.coach[k];}}
   }else fail('Неизвестный этап');
   if(!Object.keys(clean).length)fail('Сделайте хотя бы один выбор');
   db.prepare('INSERT INTO fan_votes VALUES(?,?,?,?,?) ON CONFLICT(user_id,match_id,phase) DO UPDATE SET data=excluded.data,updated=excluded.updated').run(id,mid,phase,JSON.stringify(clean),Date.now());return match(id,mid);
  });},
  claim(id,mid){return transaction(()=>{const a=award(id,mid),m=getMatch(mid);if(!m.settledAt||m.status!=='finished')fail('Награды после подтверждения результата');const old=db.prepare('SELECT * FROM fan_awards WHERE user_id=? AND match_id=?').get(id,mid),revision=(old?.revision||0)+1,delta=a.amount-(old?.amount||0);if(delta)wallet.adjust(id,`fan-result:${mid}:${revision}`,delta,`Мини-прогнозы матча · ${delta>0?'награда':'исправление результата'}`);db.prepare('INSERT INTO fan_awards VALUES(?,?,?,?) ON CONFLICT(user_id,match_id) DO UPDATE SET amount=excluded.amount,revision=excluded.revision').run(id,mid,a.amount,revision);return {amount:a.amount,delta};});},
  adminConfig(actor,mid,input){return transaction(()=>{
   const m=getMatch(mid),old=config(mid),opponents=list(input.opponents||[],30),moments=list(input.moments||[],10),options=list(input.options||[],4),question=input.question?checkedText(input.question,180):'';
   if(question&&options.length<2)fail('Для смелого прогноза нужны 2–4 варианта');if(!question&&options.length)fail('Добавьте вопрос');
   const saved=db.prepare("SELECT data FROM fan_votes WHERE match_id=? AND phase='before'").all(mid).map(r=>JSON.parse(r.data));
   if(saved.some(v=>v.threat)&&JSON.stringify(opponents)!==JSON.stringify(old.opponents)||saved.some(v=>v.bold)&&JSON.stringify([question,options])!==JSON.stringify([old.question,old.options]))fail('Варианты уже использованы. Их нельзя менять после первого ответа на этот вопрос');
   const results={};for(const k of ['firstGoal','firstSub'])if(input.results?.[k])results[k]=player(input.results[k],[...allPlayers().map(p=>p.id),'none']);if(input.results?.bold)results.bold=player(input.results.bold,options);
   const barcaGoals=/барселон/i.test(m.home)?m.homeScore:m.awayScore;
   if(results.firstGoal&&results.firstGoal!=='none'&&(!barcaGoals||!m.played?.includes(results.firstGoal)))fail('Автор первого гола должен сыграть, а Барса — забить');
   if(results.firstSub&&results.firstSub!=='none'&&(!m.played?.includes(results.firstSub)||m.starting?.includes(results.firstSub)))fail('Первым на замену может выйти только сыгравший запасной');
   if(Object.keys(results).length&&(m.status!=='finished'||!m.settledAt))fail('Подтвердите основной результат матча перед мини-прогнозами');
   if(JSON.stringify(old.results)!==JSON.stringify(results)&&Object.keys(old.results||{}).length&&(!input.reason||checkedText(input.reason,300).length<8))fail('Укажите причину исправления результатов');
   const data={opponents,moments,question,options,results,reason:input.reason?checkedText(input.reason,300):'',resultAt:Object.keys(results).length?Date.now():null};
   db.prepare('INSERT INTO fan_config VALUES(?,?,?) ON CONFLICT(match_id) DO UPDATE SET data=excluded.data,revision=excluded.revision').run(mid,JSON.stringify(data),old.revision+1);
   audit(actor,'fan.config',{matchId:mid,revision:old.revision+1,reason:data.reason});
   // Reconcile already received mini-prizes. Never replay rewards or revoke purchased art.
   reconcile(mid);
   return config(mid);
  });},
  createDuel(id,mid,kind){return transaction(()=>{const m=getMatch(mid);openMatch(m);if(!m.reviewed||!['prediction','lineup','fantasy'].includes(kind))fail('Выберите опубликованный матч и интерактив');const d=own(id,mid,kind);if(!d)fail('Сначала сохраните свой выбор');if(db.prepare('SELECT COUNT(*) n FROM friend_duels WHERE owner=? AND match_id=?').get(id,mid).n>=20)fail('На матч можно создать до 20 вызовов');const code=token();db.prepare('INSERT INTO friend_duels(code,owner,match_id,kind,owner_data,created) VALUES(?,?,?,?,?,?)').run(code,id,mid,kind,JSON.stringify(d),Date.now());return duelView(id,code);});},
  acceptDuel(id,code){return transaction(()=>{const d=db.prepare('SELECT * FROM friend_duels WHERE code=?').get(code);if(!d)fail('Вызов не найден',404);openMatch(getMatch(d.match_id));if(d.owner===id)fail('Нельзя играть с собой');if(d.guest)fail('Вызов уже принят');const choice=own(id,d.match_id,d.kind);if(!choice)fail('Сначала сохраните свой выбор для этого матча');db.prepare('UPDATE friend_duels SET guest=?,guest_data=?,accepted=? WHERE code=? AND guest IS NULL').run(id,JSON.stringify(choice),Date.now(),code);return duelView(id,code);});},
  createLeague(id,name,kind){return transaction(()=>{if(!['prediction','lineup','fantasy'].includes(kind))fail('Выберите тип лиги');name=checkedText(name,50);if(db.prepare('SELECT COUNT(*) n FROM private_members WHERE user_id=?').get(id).n>=5)fail('Можно участвовать максимум в пяти приватных лигах');const code=token();db.prepare('INSERT INTO private_leagues VALUES(?,?,?,?,?)').run(code,id,name,kind,Date.now());db.prepare('INSERT INTO private_members VALUES(?,?,?)').run(code,id,Date.now());return league(id,code);});},
  joinLeague(id,code){return transaction(()=>{if(!db.prepare('SELECT 1 FROM private_leagues WHERE code=?').get(code))fail('Лига не найдена',404);if(db.prepare('SELECT 1 FROM private_members WHERE code=? AND user_id=?').get(code,id))return league(id,code);if(db.prepare('SELECT COUNT(*) n FROM private_members WHERE user_id=?').get(id).n>=5||db.prepare('SELECT COUNT(*) n FROM private_members WHERE code=?').get(code).n>=100)fail('Лимит: пять лиг на участника и сто участников в лиге');db.prepare('INSERT INTO private_members VALUES(?,?,?)').run(code,id,Date.now());return league(id,code);});},
  leaveLeague(id,code){return transaction(()=>{const l=db.prepare('SELECT * FROM private_leagues WHERE code=?').get(code);if(!l)fail('Лига не найдена');if(l.owner===id)fail('Владелец остаётся в своей лиге');db.prepare('DELETE FROM private_members WHERE code=? AND user_id=?').run(code,id);});}
 };
}
