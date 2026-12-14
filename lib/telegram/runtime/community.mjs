export const contributionBonus=s=>s?.minutes>0&&Number.isFinite(s?.rating)?(s.rating>=7.5?3:s.rating>=7?2:s.rating>=6.7?1:0):0;
export const fantasyPlayerScore=s=>s?Math.max(0,(s.goals||0)*5+(s.assists||0)*3+(s.minutes>=60?2:s.minutes>0?1:0)-(s.yellow||0)-(s.red||0)*3+contributionBonus(s))+(s.impactBonus===2?2:0):0;
// All mutations run inside the store transaction. No client-supplied points or payouts.
export const KINDS=['prediction','lineup','fantasy'];
export const LABELS={prediction:'Прогноз',lineup:'Состав',fantasy:'Фэнтези'};
export function score(kind,d,m){
 if(m.status!=='finished')return 0;
 if(kind==='prediction')return d.homeScore===m.homeScore&&d.awayScore===m.awayScore?30:Math.sign(d.homeScore-d.awayScore)===Math.sign(m.homeScore-m.awayScore)?10:0;
 if(kind==='lineup')return (d.ids||[]).filter(id=>m.starting?.includes(id)).length*2;
 if(kind==='fantasy')return (d.ids||[]).reduce((sum,id)=>sum+fantasyPlayerScore(m.stats?.[id])*(id===d.captain?2:1),0);
 return 0;
}
const month=m=>new Date(Date.parse(m.kickoff)+10800000).toISOString().slice(0,7);
const season=m=>{const [year,number]=month(m).split('-').map(Number),y=year-(number<7?1:0);return `${y}/${String(y+1).slice(-2)}`;};
export function community({db,transaction,getMatch,getUser,credit,fail,audit,openMatch,validateChoice}){
 db.exec(`CREATE TABLE IF NOT EXISTS author_picks(match_id TEXT REFERENCES matches(id),kind TEXT,author_id TEXT REFERENCES users(id),data TEXT NOT NULL,published INTEGER NOT NULL,PRIMARY KEY(match_id,kind));
 CREATE TABLE IF NOT EXISTS challenges(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),kind TEXT,stake INTEGER NOT NULL,multiplier REAL NOT NULL,data TEXT NOT NULL,author_data TEXT NOT NULL,created INTEGER NOT NULL,result TEXT,payout INTEGER,user_points INTEGER,author_points INTEGER,PRIMARY KEY(user_id,match_id,kind));
 CREATE TABLE IF NOT EXISTS league_points(user_id TEXT REFERENCES users(id),match_id TEXT REFERENCES matches(id),kind TEXT,points INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,kind));
 CREATE INDEX IF NOT EXISTS entries_match_kind ON entries(match_id,kind);
 CREATE INDEX IF NOT EXISTS challenges_match ON challenges(match_id);
 CREATE INDEX IF NOT EXISTS league_kind_match_user ON league_points(kind,match_id,user_id);`);
 const decode=r=>({...r,data:JSON.parse(r.data)});
 const picks=id=>db.prepare('SELECT * FROM author_picks').all().map(({author_id,...r})=>({...decode(r),own:author_id===id}));
 function requireResults(m){
  if(m.status!=='finished')return;
  if(![m.homeScore,m.awayScore].every(n=>Number.isInteger(n)&&n>=0&&n<=30))fail('Для расчёта укажите корректный итоговый счёт');
  const kinds=new Set([...db.prepare('SELECT kind FROM entries WHERE match_id=?').all(m.id),...db.prepare('SELECT kind FROM challenges WHERE match_id=?').all(m.id)].map(x=>x.kind));
  if(kinds.has('lineup')&&m.starting?.length!==11)fail('Для расчёта состава отметьте 11 официальных стартовых игроков');
  if(kinds.has('fantasy')&&(!m.played?.length||m.played.some(id=>!(m.stats?.[id]?.minutes>0))))fail('Для фэнтези отметьте сыгравших и укажите минуты каждого: от 1 до 150');
 }
 function settle(m){
  for(const e of db.prepare('SELECT * FROM entries WHERE match_id=?').all(m.id))if(KINDS.includes(e.kind)&&m.status==='finished')db.prepare('INSERT OR REPLACE INTO league_points VALUES(?,?,?,?)').run(e.user_id,m.id,e.kind,score(e.kind,JSON.parse(e.data),m));
  for(const c of db.prepare('SELECT * FROM challenges WHERE match_id=? AND result IS NULL').all(m.id)){
   const userPoints=score(c.kind,JSON.parse(c.data),m),authorPoints=score(c.kind,JSON.parse(c.author_data),m);
   const result=m.status==='cancelled'?'cancelled':userPoints>authorPoints?'win':userPoints<authorPoints?'loss':'draw';
   const payout=result==='win'?c.stake*c.multiplier:['draw','cancelled'].includes(result)?c.stake:0;
   if(payout)credit(c.user_id,`challenge-result:${m.id}:${c.kind}`,payout,`Против автора · ${LABELS[c.kind]} · ${result==='win'?'победа':'возврат'}`);
   db.prepare('UPDATE challenges SET result=?,payout=?,user_points=?,author_points=? WHERE user_id=? AND match_id=? AND kind=?').run(result,payout,userPoints,authorPoints,c.user_id,m.id,c.kind);
  }
 }
 // Backfill competitive points only. Existing token balances and old rankings are untouched.
 transaction(()=>{for(const r of db.prepare('SELECT data FROM matches').all()){const m=JSON.parse(r.data);if(m.settledAt&&m.status==='finished')for(const e of db.prepare('SELECT * FROM entries WHERE match_id=?').all(m.id))if(KINDS.includes(e.kind))db.prepare('INSERT OR IGNORE INTO league_points VALUES(?,?,?,?)').run(e.user_id,m.id,e.kind,score(e.kind,JSON.parse(e.data),m));}});
 return {
  requireResults,settle,
  state(id){return {authorPicks:picks(id),challenges:db.prepare('SELECT * FROM challenges WHERE user_id=? ORDER BY created DESC').all(id).map(r=>({...decode(r),author_data:JSON.parse(r.author_data)})),authorWins:db.prepare("SELECT COUNT(*) n FROM challenges WHERE user_id=? AND result='win'").get(id).n};},
  publish(actor,matchId,kind){return transaction(()=>{
   if(actor!==process.env.OWNER_TELEGRAM_ID)fail('Доступ только владельцу',403);
   if(!KINDS.includes(kind))fail('Выберите прогноз, состав или фэнтези');
   const m=getMatch(matchId);openMatch(m);if(!m.reviewed)fail('Сначала опубликуйте матч');
   const e=db.prepare('SELECT * FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(actor,matchId,kind);
   if(!e)fail('Сначала сохраните свой выбор в соответствующем разделе');
   validateChoice(m,kind,JSON.parse(e.data));
   db.prepare('INSERT INTO author_picks VALUES(?,?,?,?,?) ON CONFLICT(match_id,kind) DO UPDATE SET author_id=excluded.author_id,data=excluded.data,published=excluded.published').run(matchId,kind,actor,e.data,Date.now());audit(actor,'author.publish',{matchId,kind});
  });},
  challenge(id,matchId,kind,stake){return transaction(()=>{
   if(!KINDS.includes(kind)||![10,20,50].includes(stake))fail('Выберите интерактив и ставку 10, 20 или 50 жетонов');
   const m=getMatch(matchId);openMatch(m);if(!m.reviewed)fail('Матч пока не опубликован');
   const p=db.prepare('SELECT * FROM author_picks WHERE match_id=? AND kind=?').get(matchId,kind);
   if(!p)fail('Автор ещё не опубликовал выбор');if(p.author_id===id)fail('Нельзя играть против собственного выбора');
   if(db.prepare('SELECT 1 FROM challenges WHERE user_id=? AND match_id=? AND kind=?').get(id,matchId,kind))fail('Вызов уже принят');
   const e=db.prepare('SELECT * FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(id,matchId,kind);
   if(!e)fail('Сначала сохраните свой выбор');
   validateChoice(m,kind,JSON.parse(e.data));
   credit(id,`challenge:${matchId}:${kind}`,-stake,`Вызов автору · ${LABELS[kind]}`);
   db.prepare('INSERT INTO challenges(user_id,match_id,kind,stake,multiplier,data,author_data,created) VALUES(?,?,?,?,?,?,?,?)').run(id,matchId,kind,stake,2.5,e.data,p.data,Date.now());
   audit(id,'challenge.join',{matchId,kind,stake});
  });},
  leaderboard(id,{kind='prediction',period='season',matchId}={}){
   if(!KINDS.includes(kind)||!['match','month','season'].includes(period))fail('Неизвестная лига');
   const reference=getMatch(matchId),matches=db.prepare('SELECT data FROM matches').all().map(r=>JSON.parse(r.data));
   const allowed=new Set(matches.filter(m=>period==='match'?m.id===reference.id:period==='month'?month(m)===month(reference):season(m)===season(reference)).map(m=>m.id));
   // Aggregate on indexed SQL rows; transfer one row per fan instead of all match votes to JS.
   const rows=db.prepare('SELECT u.id,u.name,u.cosmetic,c.kit,SUM(l.points) points,COUNT(*) matches FROM league_points l JOIN users u ON u.id=l.user_id LEFT JOIN careers c ON c.user_id=u.id WHERE l.kind=? AND l.match_id IN (SELECT value FROM json_each(?)) GROUP BY u.id').all(kind,JSON.stringify([...allowed])).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,'ru')||a.id.localeCompare(b.id));
   let rank=0,previous=-1;const ranked=rows.map((r,i)=>{if(r.points!==previous)rank=i+1;previous=r.points;return {rank,name:r.name,points:r.points,matches:r.matches,cosmetic:r.cosmetic,kit:r.kit,self:r.id===id};});
   const index=ranked.findIndex(r=>r.self);
   return {kind,period,label:period==='season'?season(reference):period==='month'?month(reference):`${reference.home} — ${reference.away}`,total:ranked.length,rows:ranked.slice(0,50),around:index<0?[]:ranked.slice(Math.max(0,index-2),index+3),me:ranked[index]||null};
  },
  report(matchId,admin=false){
   const m=getMatch(matchId),open=Date.parse(m.kickoff)>Date.now()&&m.status==='upcoming';
   if(open&&!admin)return {hidden:true,matchId,message:'Выбор трибуны откроется после начала матча'};
   const entries=db.prepare('SELECT kind,data FROM entries WHERE match_id=?').all(matchId).map(decode);
   const tally=(kind,field)=>{const rows=entries.filter(e=>e.kind===kind),counts=new Map();for(const e of rows)for(const id of field==='captain'?[e.data.captain]:e.data.ids||[])if(id)counts.set(id,(counts.get(id)||0)+1);return {total:rows.length,rows:[...counts].map(([id,count])=>({id,count,percent:Math.round(count/rows.length*100)})).sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id))};};
   const predictions=entries.filter(e=>e.kind==='prediction'),counts={home:0,draw:0,away:0},scores=new Map();
   for(const {data:d} of predictions){counts[d.homeScore>d.awayScore?'home':d.homeScore<d.awayScore?'away':'draw']++;const key=`${d.homeScore}:${d.awayScore}`;scores.set(key,(scores.get(key)||0)+1);}
   const played=new Set(m.played||[]),ratings=entries.filter(e=>e.kind==='grade').map(e=>Object.entries(e.data.grades||{}).filter(([id,v])=>played.has(id)&&typeof v==='number'&&Number.isInteger(v*2)&&v>=.5&&v<=5)).filter(pairs=>pairs.length),grades=new Map();
   for(const pairs of ratings)for(const [id,v] of pairs){const r=grades.get(id)||{id,sum:0,count:0};r.sum+=v;r.count++;grades.set(id,r);}
   const gradeRows=[...grades.values()].map(r=>({id:r.id,count:r.count,average:Math.round(r.sum/r.count*100)/100})).sort((a,b)=>b.average-a.average||b.count-a.count||a.id.localeCompare(b.id));
   const gradedCount=gradeRows.reduce((sum,r)=>sum+r.count,0);
   return {matchId,hidden:false,adminPreview:open&&admin,lineup:tally('lineup'),fantasy:tally('fantasy'),captains:tally('fantasy','captain'),prediction:{total:predictions.length,counts,scores:[...scores].map(([score,count])=>({score,count})).sort((a,b)=>b.count-a.count||a.score.localeCompare(b.score,'en',{numeric:true}))},grades:{total:ratings.length,rows:gradeRows,average:gradedCount?Math.round([...grades.values()].reduce((s,r)=>s+r.sum,0)/gradedCount*100)/100:null},generatedAt:Date.now()};
  },
  adminAudit(){return db.prepare('SELECT actor,action,data,created FROM audit ORDER BY id DESC LIMIT 50').all().map(decode);}
 };
}
