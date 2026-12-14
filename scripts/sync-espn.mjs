import {DatabaseSync} from 'node:sqlite';
import {espnAutoEligible} from '../lib/telegram/runtime/espn.mjs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export function espnInterval(m,cached,now){
 const elapsed=now-Date.parse(m.kickoff);
 if(cached.data&&cached.status?.state!=='error')return elapsed<72*3600000?3600000:86400000;
 if(m.reviewed&&m.status==='upcoming'&&elapsed>=-60*60000&&elapsed<150*60000)return 90000;
 return 14*60000;
}
// Avoid opening the write store and running all migrations on idle timer ticks.
export function espnDue(file,now=Date.now()){
 const db=new DatabaseSync(file,{readOnly:true});
 try{
  db.exec('PRAGMA busy_timeout=3000');
  const rows=db.prepare(`SELECT m.data, s.checked, s.state, s.lease_until, p.updated AS ready
    FROM matches m LEFT JOIN provider_sync_status s ON s.match_id=m.id
    LEFT JOIN provider_match_stats p ON p.match_id=m.id AND p.provider='espn'`).all();
  return rows.some(r=>{
   const m=JSON.parse(r.data);
   return espnAutoEligible(m,now)&&Date.parse(m.kickoff)<=now+90*60000&&!(r.lease_until>now)&&
    (!r.checked||r.checked<=now-espnInterval(m,{data:r.ready,status:r},now));
  });
 }catch(e){if(/no such table/.test(e.message))return true;throw e;}
 finally{db.close();}
}
export async function syncRecentEspn(store,{now=Date.now(),fetcher=fetch}={}){
 const candidates=store.db.prepare('SELECT data FROM matches').all().map(r=>JSON.parse(r.data)).filter(m=>espnAutoEligible(m,now)&&Date.parse(m.kickoff)<=now+90*60000).sort((a,b)=>(store.espn.read(a.id).status?.checked||0)-(store.espn.read(b.id).status?.checked||0)||Date.parse(b.kickoff)-Date.parse(a.kickoff));
 const report={checked:0,updated:0,waiting:0,errors:[]};
 for(const m of candidates){
  const cached=store.espn.read(m.id),interval=espnInterval(m,cached,now);
  if(cached.status?.checked>now-interval)continue;
  if(report.checked>=4)break;report.checked++;
  try{const result=await store.espn.sync(m.id,fetcher);if(result.status?.state==='ready')report.updated++;else report.waiting++;}catch(e){report.errors.push({matchId:m.id,message:e.message});}
 }
 return report;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
 if(!process.env.BOT_DATA_DIR)throw new Error('Use the configured server environment');
 const file=resolve(process.env.BOT_DATA_DIR,'miniapp.sqlite');
 if(!espnDue(file))process.exit(0);
 const {openStore}=await import('../lib/telegram/runtime/store.mjs');
 const store=openStore(file,resolve('lib/telegram/seed'));
 try{const report=await syncRecentEspn(store);console.log(JSON.stringify(report));if(report.errors.length)process.exitCode=1;}finally{store.db.close();}
}
