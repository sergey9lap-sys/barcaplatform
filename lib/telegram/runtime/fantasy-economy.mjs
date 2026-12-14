import {fantasyPlayerScore} from './community.mjs';
export const INITIAL_BUDGET=1000;
export const basePrice=cost=>Math.round(cost*100/3);
const scale=value=>Math.round(value/3);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function priceStep(s){
 if(!s||!(s.minutes>0))return 0;
 if(Number.isFinite(s.rating))return s.rating>=8?33:s.rating>=7.5?23:s.rating>=7?13:s.rating>=6.5?0:s.rating>=6?-13:-23;
 const n=fantasyPlayerScore(s);return n>=10?33:n>=6?20:n>=3?7:n>=2?0:-10;
}
export function fantasyEconomy({db,getMatch}){
 db.exec(`CREATE TABLE IF NOT EXISTS fantasy_market_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS fantasy_market_base(player_id TEXT PRIMARY KEY,price INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS fantasy_market_rounds(match_id TEXT PRIMARY KEY,kickoff TEXT NOT NULL,data TEXT NOT NULL);`);
 // One atomic denomination migration; gameplay points, coins and choices are untouched.
 db.exec('SAVEPOINT fantasy_units');
 try{
  const unit=db.prepare("SELECT value FROM fantasy_market_meta WHERE key='unit-budget'").get();
  if(!unit){
   for(const p of db.prepare('SELECT * FROM fantasy_market_base').all())db.prepare('UPDATE fantasy_market_base SET price=? WHERE player_id=?').run(scale(p.price),p.player_id);
   for(const r of db.prepare('SELECT * FROM fantasy_market_rounds').all()){
    const d=JSON.parse(r.data);d.before=Object.fromEntries(Object.entries(d.before).map(([pid,v])=>[pid,scale(v)]));
    for(const p of Object.values(d.changes)){p.before=scale(p.before);p.after=scale(p.after);p.delta=p.after-p.before;}
    db.prepare('UPDATE fantasy_market_rounds SET data=? WHERE match_id=?').run(JSON.stringify(d),r.match_id);
   }
   db.prepare("INSERT INTO fantasy_market_meta VALUES('unit-budget','1000')").run();
  }else if(unit.value!=='1000')throw Error('Unsupported fantasy budget denomination');
  db.exec('RELEASE fantasy_units');
 }catch(e){db.exec('ROLLBACK TO fantasy_units; RELEASE fantasy_units');throw e;}
 db.prepare("INSERT OR IGNORE INTO fantasy_market_meta VALUES('epoch',?)").run(String(Date.now()));
 db.prepare("INSERT OR IGNORE INTO fantasy_market_base SELECT id,CAST(ROUND(json_extract(data,'$.fantasyCost')*100.0/3) AS INTEGER) FROM players").run();
 const epoch=Number(db.prepare("SELECT value FROM fantasy_market_meta WHERE key='epoch'").get().value);
 const ps=()=>db.prepare('SELECT data FROM players').all().map(r=>JSON.parse(r.data));
 const base=()=>Object.fromEntries(db.prepare("SELECT p.id,COALESCE(b.price,CAST(ROUND(json_extract(p.data,'$.fantasyCost')*100.0/3) AS INTEGER)) price FROM players p LEFT JOIN fantasy_market_base b ON b.player_id=p.id").all().map(p=>[p.id,p.price]));
 const rounds=mid=>{const m=getMatch(mid);return db.prepare('SELECT * FROM fantasy_market_rounds ORDER BY kickoff,match_id').all().filter(r=>Date.parse(r.kickoff)<Date.parse(m.kickoff)&&r.match_id!==mid).map(r=>({...r,...JSON.parse(r.data)}));};
 function prices(mid){const b=base(),out={...b};for(const r of rounds(mid))for(const [pid,v] of Object.entries(r.changes))if(b[pid])out[pid]=clamp(out[pid]+v.delta,Math.round(b[pid]*.6),Math.round(b[pid]*1.4));return out;}
 function quote(id,mid,blocked=[]){const costs=prices(mid),m=getMatch(mid);let capital=INITIAL_BUDGET;const history=[];
  for(const r of rounds(mid)){const held=r.holdings[id];if(!held)continue;const delta=held.reduce((n,p)=>n+(r.changes[p]?.delta||0),0),before=capital;capital=clamp(capital+delta,800,1400);history.push({matchId:r.match_id,delta:capital-before,before,after:capital,players:held.map(pid=>({id:pid,...r.changes[pid]}))});}
  const pool=ps().filter(p=>p.active!==false&&(!m.pool?.length||m.pool.includes(p.id))&&!blocked.includes(p.id));const minima=['DF','MF','FW'].map(role=>Math.min(...pool.filter(p=>(['GK','DF'].includes(p.position)?'DF':p.position)===role).map(p=>costs[p.id])));const minimum=minima.reduce((a,b)=>a+b,0),support=Number.isFinite(minimum)?Math.max(0,minimum-capital):0;
  return {matchId:mid,prices:costs,capital,budget:capital+support,support,history:history.slice(-10),unit:'кредиты',version:2};
 }
 function settle(mid){const m=getMatch(mid);const old=db.prepare('SELECT data FROM fantasy_market_rounds WHERE match_id=?').get(mid);
  if(!m.settledAt||!['finished','cancelled'].includes(m.status))return;
  // Old completed fixtures never acquire retrospective market gains/losses.
  if(!old&&Date.parse(m.kickoff)<epoch)return;
  const previous=old?JSON.parse(old.data):null,b=base(),before=previous?.before||prices(mid),changes={};
  for(const [pid,price] of Object.entries(before)){const after=m.status==='cancelled'?price:clamp(price+priceStep(m.stats?.[pid]),Math.round(b[pid]*.6),Math.round(b[pid]*1.4));changes[pid]={before:price,after,delta:after-price};}
  const holdings=previous?.holdings||Object.fromEntries(db.prepare("SELECT user_id,data FROM entries WHERE match_id=? AND kind='fantasy'").all(mid).map(e=>[e.user_id,JSON.parse(e.data).ids]));
  db.prepare('INSERT INTO fantasy_market_rounds VALUES(?,?,?) ON CONFLICT(match_id) DO UPDATE SET data=excluded.data').run(mid,m.kickoff,JSON.stringify({before,changes,holdings,revision:m.settlementRevision||1}));
 }
 return {quote,prices,settle};
}
