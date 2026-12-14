// Automatic read-only provider integration. Provider data never enters match.stats, rewards or settlement.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const badges=JSON.parse(readFileSync(resolve(process.cwd(),'lib/telegram/club-badges.json')));
const TEAMS=Object.fromEntries(Object.entries(badges).map(([name,path])=>[name,name==='Барселона'?'83':/espn-(\d+)\.png$/.exec(path)?.[1]]).filter(([,id])=>id));
const LEAGUES={'Ла Лига':'esp.1','Лига чемпионов':'uefa.champions'};
export function espnFixture(m){const league=LEAGUES[m.competition],homeId=TEAMS[m.home],awayId=TEAMS[m.away],date=new Date(m.kickoff);if(!league||!homeId||!awayId||![homeId,awayId].includes('83')||!Number.isFinite(+date)||m.status==='cancelled')return null;return {matchId:m.id,league,homeId,awayId,teamId:'83',season:date.getUTCFullYear()-(date.getUTCMonth()<6?1:0),date:date.toISOString().slice(0,10).replaceAll('-','')};}
export const espnAutoEligible=(m,now=Date.now())=>!!espnFixture(m)&&Date.parse(m.kickoff)>=Math.max(Date.parse('2026-10-31T00:00Z'),now-14*86400000);
export function resolveEspnEvent(raw,m){const cfg=espnFixture(m);if(!cfg)return null;const events=raw?.events;if(!Array.isArray(events)||events.length>100)throw new Error('ESPN: не удалось прочитать календарь');const found=events.filter(e=>{const c=e.competitions?.[0];return c?.competitors?.find(t=>t.homeAway==='home')?.id===cfg.homeId&&c?.competitors?.find(t=>t.homeAway==='away')?.id===cfg.awayId&&Date.parse(c.date||e.date)===Date.parse(m.kickoff);});if(found.length>1)throw new Error('ESPN: найдено несколько матчей');if(!found.length)return null;const event=found[0];if(!/^\d{1,16}$/.test(event.id))throw new Error('ESPN: неверный ID матча');return {...cfg,eventId:event.id,completed:event.competitions[0].status?.type?.completed===true};}
export const ESPN_PILOT={matchId:'26100000-0000-4000-8000-000000000011',eventId:'401882822',league:'esp.1',teamId:'83',opponentId:'96',season:2026};
const IDS={'403582':'xavi-espart','227765':'olmo','187946':'livakovic','399200':'hamza','131634':'szczesny','323702':'gavi','416496':'orian-goren','128714':'eric-garcia','186430':'christensen','231692':'kounde','416511':'jordi-pesquer','416502':'ebrima-tunkara','365318':'bisiwu','403576':'iker-rodriguez','297362':'joan-garcia','219022':'de-jong','368992':'cubarsi','176399':'cancelo','403575':'brian-farinas','231828':'rodri','250465':'pedri','354334':'fermin','231050':'raphinha','274913':'adeyemi','362150':'yamal','312015':'gerard-martin','268782':'gordon','376423':'bernal','323703':'balde','217289':'gabriel-jesus'};
export const ESPN_FIELDS={totalGoals:'Голы',goalAssists:'Голевые передачи',totalShots:'Удары',shotsOnTarget:'В створ',saves:'Сейвы',goalsConceded:'Пропущено',foulsCommitted:'Фолы',foulsSuffered:'Фолы на игроке',offsides:'Офсайды',yellowCards:'Жёлтые карточки',redCards:'Красные карточки',ownGoals:'Автоголы'};
export function confirmedEspnLineup(raw,match,players,cfg,now=Date.now()){
 const c=raw?.header?.competitions?.[0],r=raw.rosters?.find(t=>t.team?.id===cfg.teamId),home=c?.competitors?.find(t=>t.homeAway==='home'),away=c?.competitors?.find(t=>t.homeAway==='away');
 if(raw?.header?.id!==cfg.eventId||raw?.header?.league?.slug!==cfg.league||home?.id!==cfg.homeId||away?.id!==cfg.awayId||Date.parse(c?.date)!==Date.parse(match.kickoff))return null;
 // A pre-game starter flag alone may be projected. Require explicit confirmation,
 // or an in-progress/completed event. Keep manual match data completely separate.
 if(!(r?.confirmed===true||c?.lineupConfirmed===true||['in','post'].includes(c?.status?.type?.state)))return null;
 const rawRows=r?.roster?.filter(p=>p.starter===true)||[],rows=rawRows.map(p=>({playerId:IDS[String(p.athlete?.id)],starter:true}));
 if(rows.length!==11||new Set(rows.map(p=>p.playerId)).size!==11||rows.some(p=>!players.some(x=>x.id===p.playerId)))return null;
 return {lineupConfirmed:true,rows,matchId:match.id,provider:'ESPN',fetchedAt:now,sourceUrl:'https://www.espn.com/soccer/match/_/gameId/'+cfg.eventId};
}
const problem=message=>{throw new Error(message);};
export function normalizeEspn(raw,match,players,now=Date.now(),cfg=ESPN_PILOT){
 const c=raw?.header?.competitions?.[0];
 if(match.id!==cfg.matchId||raw?.header?.id!==cfg.eventId||raw?.header?.league?.slug!==cfg.league||raw?.header?.season?.year!==cfg.season)problem('ESPN: не совпал матч или сезон');
 if(c?.status?.type?.completed!==true||(!cfg.automatic&&match.status!=='finished')||match.status==='cancelled')problem('Сначала подтвердите завершение матча');
 const home=c.competitors?.find(t=>t.homeAway==='home'),away=c.competitors?.find(t=>t.homeAway==='away');
 if(home?.id!==(cfg.homeId||cfg.teamId)||away?.id!==(cfg.awayId||cfg.opponentId)||Date.parse(c.date)!==Date.parse(match.kickoff))problem('ESPN: не совпали команды или время матча');
 if(match.status==='finished'&&(Number(home.score)!==match.homeScore||Number(away.score)!==match.awayScore))problem('Счёт ESPN отличается от подтверждённого результата. Загрузка остановлена');
 if(![home.score,away.score].every(n=>/^\d{1,2}$/.test(String(n))))problem('ESPN: неверный счёт');
 const roster=raw.rosters?.find(t=>t.team?.id===cfg.teamId)?.roster;
 if(!Array.isArray(roster)||roster.length>50)problem('ESPN: нет состава команды');
 const seen=new Set(),rows=[];
 for(const p of roster){
  const stats=new Map((p.stats||[]).map(s=>[s.name,s.value]));
  // Bench-only players must not become appearances or zero-valued season rows.
  if(stats.get('appearances')!==1)continue;
  const espnId=String(p.athlete?.id||''),playerId=IDS[espnId],local=players.find(x=>x.id===playerId);
  if(!local||seen.has(espnId))problem('ESPN: неизвестный или повторный игрок '+espnId);seen.add(espnId);
  const values=Object.fromEntries(Object.keys(ESPN_FIELDS).map(k=>{const n=stats.get(k);return[k,typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1000?n:null];}));
  rows.push({playerId,espnId,name:local.name,starter:p.starter===true,position:local.position,values});
 }
 if(rows.length<11||rows.length>17||rows.filter(p=>p.starter).length!==11)problem('ESPN: неполный список сыгравших');
 const goals=rows.map(p=>p.values.totalGoals);
 if(goals.every(n=>n!==null)&&goals.reduce((a,b)=>a+b,0)>Number(home.id==='83'?home.score:away.score))problem('ESPN: голы игроков противоречат счёту');
 const timeline=normalizeTimeline(raw);
 return {lineupConfirmed:true,timeline,provider:'ESPN',eventId:cfg.eventId,matchId:match.id,season:cfg.season,home:match.home,away:match.away,homeScore:Number(home.score),awayScore:Number(away.score),kickoff:c.date,fetchedAt:now,sourceUrl:'https://www.espn.com/soccer/match/_/gameId/'+cfg.eventId,rows,fields:ESPN_FIELDS};
}
export async function fetchEspn(fetcher=fetch,cfg=ESPN_PILOT,calendar=false){
 if(!Object.values(LEAGUES).includes(cfg.league)||(!calendar&&!/^\d{1,16}$/.test(cfg.eventId))||(calendar&&!/^\d{8}$/.test(cfg.date)))throw new Error('Неверный запрос ESPN');
 const url='https://site.api.espn.com/apis/site/v2/sports/soccer/'+cfg.league+(calendar?'/scoreboard?dates='+cfg.date:'/summary?event='+cfg.eventId);
 const response=await fetcher(url,{signal:AbortSignal.timeout(15000),redirect:'error',headers:{Accept:'application/json'}});
 if(!response.ok)throw new Error('ESPN временно недоступен ('+response.status+')');
 const reader=response.body?.getReader();if(!reader)throw new Error('ESPN вернул пустой ответ');
 const chunks=[];let size=0;
 try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>4000000)throw new Error('ESPN: слишком большой ответ');chunks.push(part.value);}}catch(e){await reader.cancel();throw e;}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function espnPulse(raw,match,cfg,now=Date.now()){
 const c=raw?.header?.competitions?.[0],side=key=>c?.competitors?.find(t=>t.homeAway===key),home=side('home'),away=side('away');
 if(!match.reviewed||match.status!=='upcoming'||c?.status?.type?.state!=='in'||raw.header.id!==cfg.eventId||raw.header.league?.slug!==cfg.league||home?.id!==cfg.homeId||away?.id!==cfg.awayId||Date.parse(c.date)!==Date.parse(match.kickoff))return null;
 if(![home.score,away.score].every(n=>/^\d{1,2}$/.test(String(n))&&Number(n)<=30))return null;
 const roster=raw.rosters?.find(r=>r.team?.id===cfg.teamId)?.roster||[];
 const involvements=roster.flatMap(p=>{
  const playerId=IDS[String(p.athlete?.id)],value=k=>p.stats?.find(s=>s.name===k)?.value;
  const goals=value('totalGoals'),assists=value('goalAssists');
  return playerId&&[goals,assists].every(n=>Number.isInteger(n)&&n>=0&&n<=30)&&goals+assists>0?[{playerId,goals,assists}]:[];
 });
 return {involvements,kickoff:match.kickoff,home:match.home,away:match.away,competition:match.competition,homeScore:Number(home.score),awayScore:Number(away.score),clock:String(c.status.displayClock||'').slice(0,12),timeline:normalizeTimeline(raw).slice(-10),fetchedAt:now};
}
export function createEspn({db,getMatch,transaction,fail,audit}){
 db.exec('CREATE TABLE IF NOT EXISTS provider_pulse(match_id TEXT PRIMARY KEY,data TEXT NOT NULL)');
 db.exec('CREATE TABLE IF NOT EXISTS provider_lineups(match_id TEXT PRIMARY KEY,data TEXT NOT NULL,updated INTEGER NOT NULL)');
 db.exec('CREATE TABLE IF NOT EXISTS provider_match_stats(provider TEXT NOT NULL,match_id TEXT NOT NULL,event_id TEXT NOT NULL,data TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(provider,match_id),UNIQUE(provider,event_id))');
 db.exec('CREATE TABLE IF NOT EXISTS provider_sync_status(match_id TEXT PRIMARY KEY,state TEXT NOT NULL,message TEXT NOT NULL,checked INTEGER NOT NULL,lease_until INTEGER NOT NULL DEFAULT 0)');
 let running=null,lastAttempt=0;
 const read=(matchId,admin=false)=>{getMatch(matchId);const r=db.prepare("SELECT data FROM provider_match_stats WHERE provider='espn' AND match_id=?").get(matchId);const status=db.prepare('SELECT state,message,checked FROM provider_sync_status WHERE match_id=?').get(matchId);const lineup=db.prepare('SELECT data FROM provider_lineups WHERE match_id=?').get(matchId);const m=getMatch(matchId),pulse=JSON.parse(db.prepare('SELECT data FROM provider_pulse WHERE match_id=?').get(matchId)?.data||'null');
 const same=x=>x&&m.reviewed&&['home','away','competition','kickoff'].every(k=>x[k]===m[k]);
 const start=lineup?JSON.parse(lineup.data):null;
 return {pulse:same(pulse)&&m.status==='upcoming'&&!r&&Date.now()-pulse.fetchedAt<3*3600000?pulse:null,lineup:start?.kickoff?same(start)?start:null:start,supported:!!espnFixture(getMatch(matchId)),automatic:espnAutoEligible(getMatch(matchId)),status:status?{state:status.state,checked:status.checked,...(admin?{message:status.message}:{})}:null,data:r?JSON.parse(r.data):null};};
 const record=(matchId,state,message)=>db.prepare('INSERT INTO provider_sync_status VALUES(?,?,?,?,0) ON CONFLICT(match_id) DO UPDATE SET state=excluded.state,message=excluded.message,checked=excluded.checked,lease_until=0').run(matchId,state,String(message||'').slice(0,250),Date.now());
 const sync=async(matchId,fetcher=fetch)=>{
  const match=getMatch(matchId),cfg=espnFixture(match);if(!cfg)fail('Этот турнир пока не подключён к ESPN');
  const acquired=transaction(()=>{const old=db.prepare('SELECT * FROM provider_sync_status WHERE match_id=?').get(matchId);if(old&&(old.lease_until>Date.now()||old.checked>Date.now()-60000))return false;db.prepare("INSERT INTO provider_sync_status VALUES(?,'loading','',?,?) ON CONFLICT(match_id) DO UPDATE SET state='loading',message='',lease_until=excluded.lease_until").run(matchId,Date.now(),Date.now()+120000);return true;});
  if(!acquired)fail('Загрузка уже выполняется или только что завершена. Подождите минуту',429);
  try{
   const calendar=await fetchEspn(fetcher,cfg,true),event=resolveEspnEvent(calendar,match);
   if(!event){record(matchId,'waiting','Матч ещё не появился в ESPN');return read(matchId);}
   if(!event.completed){
    const raw=await fetchEspn(fetcher,event),players=db.prepare('SELECT data FROM players').all().map(r=>JSON.parse(r.data)),lineup=confirmedEspnLineup(raw,match,players,event);
    const pulse=espnPulse(raw,match,event);
    if(JSON.stringify(getMatch(matchId))!==JSON.stringify(match))fail('Матч изменился во время загрузки',409);
    if(pulse)db.prepare('INSERT INTO provider_pulse VALUES(?,?) ON CONFLICT(match_id) DO UPDATE SET data=excluded.data').run(matchId,JSON.stringify(pulse));
    else db.prepare('DELETE FROM provider_pulse WHERE match_id=?').run(matchId);
    if(lineup)Object.assign(lineup,{kickoff:match.kickoff,home:match.home,away:match.away,competition:match.competition});
    if(lineup)db.prepare('INSERT INTO provider_lineups VALUES(?,?,?) ON CONFLICT(match_id) DO UPDATE SET data=excluded.data,updated=excluded.updated').run(matchId,JSON.stringify(lineup),lineup.fetchedAt);
    record(matchId,'waiting',lineup?'Старт подтверждён. Ждём статистику завершённого матча':'Подтверждённого старта ещё нет');return read(matchId);
   }
   const raw=await fetchEspn(fetcher,event);
   return transaction(()=>{
    const current=getMatch(matchId);if(JSON.stringify(current)!==JSON.stringify(match))fail('Матч изменился во время загрузки',409);
    const players=db.prepare('SELECT data FROM players').all().map(r=>JSON.parse(r.data)),data=normalizeEspn(raw,current,players,Date.now(),{...event,automatic:true});
    db.prepare('INSERT INTO provider_match_stats VALUES(?,?,?,?,?) ON CONFLICT(provider,match_id) DO UPDATE SET event_id=excluded.event_id,data=excluded.data,updated=excluded.updated').run('espn',matchId,data.eventId,JSON.stringify(data),data.fetchedAt);
    record(matchId,'ready','');return read(matchId);
   });
  }catch(e){record(matchId,'error',e.message);if(e.status)throw e;fail('Не удалось обновить ESPN. Сохранённые данные не изменены',503);}
 };
 return {read,sync,async refresh(actor,matchId){
  if(actor!==process.env.OWNER_TELEGRAM_ID)fail('Доступ только владельцу',403);
  return sync(matchId);
 }};
}

// Only source-supplied, timed events. Never infer goal minutes from the final score.
export function normalizeTimeline(raw){
 const source=Array.isArray(raw.plays)?raw.plays:Array.isArray(raw.scoringPlays)?raw.scoringPlays:[];
 const seen=new Set();return source.slice(0,300).flatMap(e=>{
  const minute=String(e.clock?.displayValue||'').replace(/[′’']/g,'');
  if(!/^\d{1,3}(?:\+\d{1,2})?$/.test(minute)||typeof e.text!=='string'||!e.text.trim())return [];
  const key=minute+'|'+e.text;if(seen.has(key))return [];seen.add(key);
  const item={minute,text:e.text.trim().slice(0,260)};if([e.homeScore,e.awayScore].every(n=>Number.isInteger(n)&&n>=0&&n<=30))item.score=e.homeScore+' : '+e.awayScore;return [item];
 }).sort((a,b)=>a.minute.split('+').reduce((s,n)=>s+Number(n),0)-b.minute.split('+').reduce((s,n)=>s+Number(n),0));
}
