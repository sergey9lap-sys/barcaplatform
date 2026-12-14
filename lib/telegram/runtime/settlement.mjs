import {wagerWon,wagerPayout} from './markets.mjs';
import {createHash} from 'node:crypto';
import {score,KINDS,LABELS} from './community.mjs';
export function settlements({db,getMatch,getUser,transaction,fail,audit,saveMatch,social,wardrobe,wallet,validateMatch}){
 db.exec(`CREATE TABLE IF NOT EXISTS match_revisions(match_id TEXT NOT NULL REFERENCES matches(id),revision INTEGER NOT NULL,actor TEXT NOT NULL,reason TEXT NOT NULL,before_data TEXT NOT NULL,after_data TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(match_id,revision));
 CREATE TABLE IF NOT EXISTS settlement_awards(user_id TEXT NOT NULL REFERENCES users(id),match_id TEXT NOT NULL REFERENCES matches(id),source TEXT NOT NULL,amount INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,source));
 CREATE TABLE IF NOT EXISTS match_rank_changes(user_id TEXT NOT NULL REFERENCES users(id),match_id TEXT NOT NULL REFERENCES matches(id),kind TEXT NOT NULL,before_rank INTEGER,after_rank INTEGER,revision INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,kind));`);
 const rows=(sql,...args)=>db.prepare(sql).all(...args);
 const revision=id=>db.prepare('SELECT MAX(revision) n FROM match_revisions WHERE match_id=?').get(id).n||0;
 function prepare(matchId,options={}){
  const prior=getMatch(matchId),correcting=!!prior.settledAt;
  if(!correcting){
   const existing=['settlement_awards','league_points','match_revisions'].some(t=>db.prepare('SELECT 1 FROM '+t+' WHERE match_id=? LIMIT 1').get(matchId));
   const paid=['settlement','result','bet-result','forecast-return','challenge-result'].some(k=>{
    const key=k+':'+matchId;
    return db.prepare("SELECT 1 FROM ledger WHERE key=? OR substr(key,1,length(?)+1)=?||':' LIMIT 1").get(key,key,key);
   });
   if(existing||paid)fail('У матча уже есть начисления. Повторная выплата остановлена для проверки.');
  }
  if(options.correction&&!correcting)fail('Сначала сохраните обычный результат матча');
  if(correcting&&!options.correction)fail('Этот матч уже рассчитан. Используйте исправление результата');
  if(correcting&&options.reason!=null&&(typeof options.reason!=='string'||options.reason.length>300))fail('Комментарий должен содержать до 300 символов');
  const m=options.correction?validateMatch({...options.correction,id:matchId},prior):prior;
  if(!['finished','cancelled'].includes(m.status))fail('Для расчёта завершите или отмените матч');social.requireResults(m);
  const entries=rows('SELECT * FROM entries WHERE match_id=?',matchId),challenges=rows('SELECT * FROM challenges WHERE match_id=?',matchId),bets=rows('SELECT * FROM bets WHERE match_id=?',matchId),wagers=rows('SELECT * FROM forecast_wagers WHERE match_id=?',matchId);
  const awards=[],actual=m.homeScore>m.awayScore?'home':m.homeScore<m.awayScore?'away':'draw';
  const add=(id,source,key,amount,label)=>{const applied=db.prepare('SELECT amount FROM settlement_awards WHERE user_id=? AND match_id=? AND source=?').get(id,matchId,source)?.amount;
   const old=applied??(prior.settledAt?(db.prepare('SELECT delta FROM ledger WHERE user_id=? AND key=?').get(id,key)?.delta||0):0);
   awards.push({userId:id,name:getUser(id).name,source,key,amount,previous:old,delta:amount-old,label});};
  for(const e of entries)if(KINDS.includes(e.kind))add(e.user_id,'result:'+e.kind,`result:${matchId}:${e.kind}`,score(e.kind,JSON.parse(e.data),m),LABELS[e.kind]);
  for(const b of bets)add(b.user_id,'bet',`bet-result:${matchId}`,m.status==='cancelled'?b.stake:b.outcome===actual?b.stake*b.multiplier:0,'Игровой прогноз');
  for(const w of wagers){const won=wagerWon(w,m);add(w.user_id,'wager',`forecast-return:${matchId}`,wagerPayout(w,m),'Игровой прогноз');}
  const challengeResults=challenges.map(c=>{const userPoints=score(c.kind,JSON.parse(c.data),m),authorPoints=score(c.kind,JSON.parse(c.author_data),m),result=m.status==='cancelled'?'cancelled':userPoints>authorPoints?'win':userPoints<authorPoints?'loss':'draw',payout=result==='win'?c.stake*c.multiplier:['draw','cancelled'].includes(result)?c.stake:0;add(c.user_id,'challenge:'+c.kind,`challenge-result:${matchId}:${c.kind}`,payout,'Против автора · '+LABELS[c.kind]);return {...c,userPoints,authorPoints,result,payout};});
  const ids=[...new Set(awards.map(a=>a.userId))],people=ids.map(id=>{const all=awards.filter(a=>a.userId===id),prediction=entries.find(e=>e.user_id===id&&e.kind==='prediction'),points=prediction?score('prediction',JSON.parse(prediction.data),m):0,xp=m.status==='finished'&&entries.some(e=>e.user_id===id&&KINDS.includes(e.kind))?10+(points===30?30:points===10?15:0):0,oldXP=db.prepare('SELECT xp FROM experience WHERE user_id=? AND match_id=?').get(id,matchId)?.xp||0;
   const delta=all.reduce((sum,a)=>sum+a.delta,0),balance=getUser(id).balance,pending=wallet.pending(id),newPending=delta<0?pending+Math.max(0,-delta-balance):Math.max(0,pending-delta);return {userId:id,name:getUser(id).name,balance,coins:all.reduce((sum,a)=>sum+a.amount,0),delta,xp,xpDelta:xp-oldXP,pending:newPending};});
  const rev=revision(matchId)+1,token=createHash('sha256').update(JSON.stringify({m,entries,challenges,bets,wagers,rev,people,reason:options.reason||''})).digest('hex');
  return {prior,m,awards,entries,challengeResults,people,revision:rev,token,correcting};
 }
 function preview(matchId,options={}){const p=prepare(matchId,options);return {token:p.token,revision:p.revision,correcting:p.correcting,settled:!!p.prior.settledAt,match:p.m,participants:p.people.length,coins:p.people.reduce((n,r)=>n+r.delta,0),xp:p.people.reduce((n,r)=>n+r.xpDelta,0),people:p.people,entries:KINDS.map(kind=>({kind,count:p.entries.filter(e=>e.kind===kind).length})),challenges:p.challengeResults.length,authorWins:p.challengeResults.filter(c=>c.result==='win').length,reason:options.reason||'',note:'Только разница начислений; покупки и сохранённые выборы остаются.'};}
 function ranks(match){const month=new Date(Date.parse(match.kickoff)+10800000),year=month.getUTCFullYear()-(month.getUTCMonth()<6?1:0),allowed=rows('SELECT data FROM matches').map(r=>JSON.parse(r.data)).filter(m=>{const d=new Date(Date.parse(m.kickoff)+10800000);return d.getUTCFullYear()-(d.getUTCMonth()<6?1:0)===year;}).map(m=>m.id),map=new Map();for(const kind of KINDS){let rank=0,prev=null;const sorted=rows('SELECT user_id,SUM(points) points FROM league_points WHERE kind=? AND match_id IN (SELECT value FROM json_each(?)) GROUP BY user_id ORDER BY points DESC,user_id',kind,JSON.stringify(allowed));sorted.forEach((r,i)=>{if(r.points!==prev)rank=i+1;prev=r.points;map.set(r.user_id+':'+kind,rank);});}return map;}
 function apply(actor,matchId,options={}){return transaction(()=>{
  const p=prepare(matchId,options);if(options.previewToken&&options.previewToken!==p.token)fail('Данные изменились — обновите предпросмотр');if(p.correcting&&!options.previewToken)fail('Сначала проверьте предпросмотр исправления');
  const before=ranks(p.m),stamp=Date.now();
  // Net corrections per person avoid temporary debt caused solely by award order.
  for(const person of p.people)if(person.delta)wallet.adjust(person.userId,`settlement:${matchId}:${p.revision}`,person.delta,`${p.correcting?'Исправление':'Итог'} матча · ${p.m.home} — ${p.m.away}`);
  for(const a of p.awards)db.prepare('INSERT INTO settlement_awards VALUES(?,?,?,?) ON CONFLICT(user_id,match_id,source) DO UPDATE SET amount=excluded.amount').run(a.userId,matchId,a.source,a.amount);
  db.prepare('DELETE FROM league_points WHERE match_id=?').run(matchId);
  if(p.m.status==='finished')for(const e of p.entries)if(KINDS.includes(e.kind))db.prepare('INSERT INTO league_points VALUES(?,?,?,?)').run(e.user_id,matchId,e.kind,score(e.kind,JSON.parse(e.data),p.m));
  for(const person of p.people)db.prepare('INSERT INTO experience VALUES(?,?,?) ON CONFLICT(user_id,match_id) DO UPDATE SET xp=excluded.xp').run(person.userId,matchId,person.xp);
  for(const c of p.challengeResults)db.prepare('UPDATE challenges SET result=?,payout=?,user_points=?,author_points=? WHERE user_id=? AND match_id=? AND kind=?').run(c.result,c.payout,c.userPoints,c.authorPoints,c.user_id,matchId,c.kind);
  for(const a of p.awards)if(a.source==='wager')db.prepare('UPDATE forecast_wagers SET settled=?,payout=? WHERE user_id=? AND match_id=?').run(stamp,a.amount,a.userId,matchId);else if(a.source==='bet')db.prepare('UPDATE bets SET settled=1,payout=? WHERE user_id=? AND match_id=?').run(a.amount,a.userId,matchId);
  // Referral qualification is a one-time participation reward, not a result bet.
  if(p.m.status==='finished')for(const e of p.entries.filter(e=>e.kind==='prediction')){const invite=db.prepare('SELECT * FROM invitations WHERE invited=? AND qualified IS NULL').get(e.user_id);if(invite&&invite.created<=Date.parse(p.m.kickoff)){db.prepare('UPDATE invitations SET qualified=? WHERE invited=?').run(stamp,e.user_id);wallet.credit(invite.inviter,'friend:'+e.user_id,50,'Активный друг: первый рассчитанный прогноз');wallet.credit(e.user_id,'friend-welcome',25,'Первый матч по приглашению');}}
  const saved={...p.m,settledAt:stamp,settlementRevision:p.revision};saveMatch(saved);const after=ranks(saved);
  for(const person of p.people)for(const kind of KINDS)db.prepare('INSERT INTO match_rank_changes VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,match_id,kind) DO UPDATE SET before_rank=excluded.before_rank,after_rank=excluded.after_rank,revision=excluded.revision').run(person.userId,matchId,kind,before.get(person.userId+':'+kind)??null,after.get(person.userId+':'+kind)??null,p.revision);
  db.prepare('INSERT INTO match_revisions VALUES(?,?,?,?,?,?,?)').run(matchId,p.revision,actor,options.reason?.trim()||(p.correcting?'Ручное исправление':'Первый расчёт'),JSON.stringify(p.prior),JSON.stringify(saved),stamp);audit(actor,p.correcting?'match.correct':'match.settle',{matchId,revision:p.revision,reason:options.reason||'',participants:p.people.length,coins:p.people.reduce((n,r)=>n+r.delta,0)});
  return {rewards:p.people.length,revision:p.revision,corrected:p.correcting};
 });}
 return {preview,apply};
}

