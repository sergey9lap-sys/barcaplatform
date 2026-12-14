import {DatabaseSync} from 'node:sqlite';
import {spawnSync} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
const minute=60000,day=1440*minute;
export function next(matches,now,last=0){
 let at=Infinity;
 for(const m of matches){
  const start=Date.parse(m.kickoff);
  if(!m.reviewed||m.settledAt||!['upcoming','live','finished'].includes(m.status)||!(start>=Date.parse('2026-12-06')))continue;
  const due=start+135*minute;
  const retry=now-due<12*60*minute?10*minute:day;
  at=Math.min(at,last>=due?last+retry:due);
 }
 return at;
}
async function run(){
 let last=0;
 for(;;){
  const db=new DatabaseSync('/var/lib/barcelona-vision/data/miniapp.sqlite',{readOnly:true});
  const matches=db.prepare('select data from matches').all().map(x=>JSON.parse(x.data));db.close();
  const now=Date.now(),at=next(matches,now,last);
  if(at<=now){
   last=now;
   const r=spawnSync(process.execPath,['scripts/auto-results.mjs'],{stdio:'inherit',timeout:240000});
   if(r.status!==0)console.error('Review/retry',r.status,r.signal);
   continue;
  }
  console.log('Next report',Number.isFinite(at)?new Date(at).toISOString():'none');
  // Refresh local calendar once daily for rescheduled fixtures. No HTTP while idle.
  await sleep(Math.min(day,at-now));
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await run();

