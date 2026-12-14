// Run from the platform root. Public final match reports only.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {openStore} from '../lib/telegram/runtime/store.mjs';
const ids={1167220:'joan-garcia',169718:'szczesny',383971:'livakovic',361757:'cancelo',1254166:'balde',1821727:'brian-farinas',1532137:'cubarsi',1815149:'xavi-espart',449232:'christensen',1598982:'gerard-martin',705450:'kounde',940573:'eric-garcia',1279040:'gavi',1404415:'fermin',1083323:'pedri',675088:'rodri',614834:'olmo',638622:'de-jong',1573126:'bernal',576165:'gabriel-jesus',1467236:'yamal',696679:'raphinha',959594:'adeyemi',906937:'gordon',1708842:'hamza',1820574:'alex-campos',1834445:'orian-goren',1656591:'bisiwu'};
const clubs={'Барселона':8634,'Манчестер Сити':8456,'Малага':9864,'Реал Сосьедад':8560,'Эспаньол':8558,'Осасуна':8371,'Эльче':10268,'Спортинг':9768,'Комо':10171,'Алавес':9866,'Валенсия':10267,'Атлетико Мадрид':9906,'Вильярреал':10205,'Леванте':8581,'Атлетик Бильбао':8315,'Реал Бетис':8603,'Депортиво Ла-Корунья':9783,'Райо Вальекано':8370,'Севилья':8302,'Расинг Сантандер':8696,'Сельта':9910,'Реал Мадрид':8633,'Хетафе':8305,'Астон Вилла':10252,'Сабах':951893,'Сарагоса':8394,'Реал Сарагоса':8394};
const league=m=>({'Ла Лига':87,'Лига чемпионов':42})[m.competition]||(/^Суперкубок Испании/.test(m.competition)?139:/^Кубок (Испании|короля)/.test(m.competition)?138:0);
export function parse(html){
 const data=html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
 assert(data,'Missing match data');return JSON.parse(data[1]).props.pageProps;
}
function page(path){
 assert(/^\/[a-zA-Z0-9\-/]+$/.test(path));
 return parse(execFileSync('/usr/bin/curl',['-fsSL','--proto','=https','--max-time','24','--max-redirs','3','https://www.fotmob.com'+path],{encoding:'utf8',maxBuffer:12000000}));
}
export function fixture(m,p){
 const list=p.fallback['team-8634'].fixtures.allFixtures.fixtures.filter(x=>league(m)&&x.tournament.leagueId===league(m)&&x.home.id===clubs[m.home]&&x.away.id===clubs[m.away]&&Date.parse(x.status.utcTime)===Date.parse(m.kickoff));
 assert(list.length===1,'No unique calendar match');return list[0];
}
const same=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort());
export function extract(m,f,p){
 const g=p.general,h=p.header.status,c=p.content,home=m.home==='Барселона',team=c.lineup[home?'homeTeam':'awayTeam'];
 assert(g.finished&&h.finished&&!h.cancelled&&!h.awarded&&!p.hasPendingVAR&&h.reason.short==='FT','Waiting for final regulation result');
 assert(+g.matchId===+f.id&&+c.lineup.matchId===+f.id&&+g.parentLeagueId===league(m)&&Date.parse(h.utcTime)===Date.parse(m.kickoff));
 assert(g.homeTeam.id===clubs[m.home]&&g.awayTeam.id===clubs[m.away]&&team.id===8634);
 const homeScore=f.home.score,awayScore=f.away.score;
 assert(f.status.finished&&[homeScore,awayScore].every(Number.isInteger)&&h.scoreStr===homeScore+' - '+awayScore);
 if(m.status==='finished')assert(m.homeScore===homeScore&&m.awayScore===awayScore,'Manual score differs');
 const ev=c.matchFacts.events.events,own=ev.filter(e=>e.isHome===home),goals=ev.filter(e=>e.type==='Goal');
 assert(goals.length===homeScore+awayScore);
 if(goals.length)assert.deepEqual(goals.at(-1).newScore,[homeScore,awayScore]);
 const starting=team.starters.map(x=>ids[x.id]),stats={},played=[];
 assert(starting.length===11);
 const subs=own.filter(e=>e.type==='Substitution').map(e=>+e.swap[0].id);
 for(const x of [...team.starters,...team.subs]){
  const a=c.playerStats[x.id],v=a?.stats?.[0]?.stats,sub=subs.includes(x.id);
  if(!team.starters.includes(x)&&!sub){assert(!v?.['Minutes played']?.stat.value&&!x.performance?.substitutionEvents?.length,'Missing substitution');continue}
  const id=ids[x.id];assert(id&&!stats[id],'Unknown or duplicate player '+x.id);
  assert(a?.teamId===8634&&v,'Missing stats '+id);
  const mins=v['Minutes played']?.stat.value,go=goals.filter(e=>!e.ownGoal&&+e.playerId===x.id).length,ass=goals.filter(e=>!e.ownGoal&&+e.assistPlayerId===x.id).length;
  assert((v.Goals?.stat.value??(a.isGoalkeeper?go:null))===go&&(v.Assists?.stat.value??(a.isGoalkeeper?ass:null))===ass,'Event mismatch '+id);
  assert([mins,go,ass].every(n=>Number.isInteger(n)&&n>=0)&&mins<=120&&(mins>0||sub),'Incomplete minutes/goals/assists '+id);
  const minutes=Math.max(1,mins),rating=x.performance.rating;
  assert(rating==null?minutes<10:Number.isFinite(rating)&&rating>0&&rating<=10,'Missing rating '+id);
  const cards=own.filter(e=>e.type==='Card'&&+e.playerId===x.id).map(e=>e.card);
  assert(cards.every(k=>['Yellow','Red','YellowRed'].includes(k)),'Unknown card');
  const yellow=cards.filter(k=>k==='Yellow').length,red=cards.filter(k=>k!=='Yellow').length;
  const old=m.stats?.[id]||{},row={...old,minutes,goals:go,assists:ass,yellow,red,...(rating==null?{}:{rating})};
  for(const k of ['minutes','goals','assists','yellow','red','rating'])if(old[k])assert.equal(row[k],old[k],'Manual conflict '+id+' '+k);
  stats[id]=row;played.push(id);
 }
 assert(played.length===11+subs.length);
 const sum=k=>Object.values(stats).reduce((n,r)=>n+r[k],0);
 assert(sum('goals')===goals.filter(e=>e.isHome===home&&!e.ownGoal).length);
 assert(sum('assists')===own.filter(e=>e.type==='Goal'&&e.assistPlayerId&&!e.ownGoal).length);
 assert(sum('red')===(home?h.numberOfHomeRedCards:h.numberOfAwayRedCards));
 if(m.starting?.length)same(m.starting,starting);
 if(m.played?.length)same(m.played,played);
 return {status:'finished',homeScore,awayScore,starting,played,stats};
}

export function apply(s,m,f,result,now=Date.now()){
 return s.transaction(()=>{
  const db=s.db,id=m.id,current=s.getMatch(id);
  if(current.settledAt)return 'already settled';
  assert.deepEqual(current,m,'Match changed during download');
  db.exec('CREATE TABLE IF NOT EXISTS auto_results(match_id TEXT PRIMARY KEY,event TEXT UNIQUE,digest TEXT,seen INTEGER,report TEXT)');
  const report=JSON.stringify(result),digest=createHash('sha256').update(report).digest('hex');
  const prior=db.prepare('SELECT * FROM auto_results WHERE match_id=?').get(id);
  if(prior?.digest!==digest||prior.event!==String(f.id)){
   db.prepare('INSERT INTO auto_results VALUES(?,?,?,?,?) ON CONFLICT(match_id) DO UPDATE SET event=excluded.event,digest=excluded.digest,seen=excluded.seen,report=excluded.report').run(id,String(f.id),digest,now,report);
   return 'waiting for second matching report';
  }
  if(now-prior.seen<540000)return 'waiting';
  for(const table of ['settlement_awards','match_revisions','league_points'])
   assert(!db.prepare('SELECT 1 FROM '+table+' WHERE match_id=?').get(id),'Earlier award or points exist');
  for(const prefix of ['result:','settlement:','bet-result:','forecast-return:','challenge-result:']){
   const key=prefix+id;
   assert(!db.prepare("SELECT 1 FROM ledger WHERE key=? OR substr(key,1,length(?)+1)=?||':'").get(key,key,key),'Earlier payment exists');
  }
  const owner=process.env.OWNER_TELEGRAM_ID;assert(owner);
  s.adminMatch(owner,{...m,...result});
  const reason='Auto FotMob '+f.pageUrl;
  const plan=s.previewSettlement(id,{reason});
  s.settle(owner,id,{reason,previewToken:plan.token});
  assert(s.getMatch(id).settledAt);
  return 'settled '+plan.participants+' participants, '+plan.coins+' coins';
 });
}
function main(){
 const dbPath='/var/lib/barcelona-vision/data/miniapp.sqlite',check=process.argv.includes('--check');
 const db=new DatabaseSync(dbPath,{readOnly:true});
 const all=db.prepare('SELECT data FROM matches').all().map(x=>JSON.parse(x.data));db.close();
 const due=all.filter(m=>!m.settledAt&&m.reviewed&&['upcoming','live','finished'].includes(m.status)&&Date.parse(m.kickoff)>=Date.parse('2026-12-06')&&Date.now()-Date.parse(m.kickoff)>=135*60000).sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff));
 if(!due.length&&!check)return;
 const calendar=page('/teams/8634/fixtures/barcelona');
 if(check){
  const next=all.filter(m=>m.reviewed&&Date.parse(m.kickoff)>Date.now()).sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff))[0];
  if(next)console.log('Next',fixture(next,calendar).pageUrl);
  return;
 }
 for(const m of due)try{
  const f=fixture(m,calendar);if(!f.status.finished)continue;
  const path=f.pageUrl.split('#')[0];assert(path.startsWith('/matches/'));
  const result=extract(m,f,page(path)),s=openStore(dbPath,'lib/telegram/seed');
  try{console.log(m.id,apply(s,m,f,result))}finally{s.db.close()}
 }catch(e){console.error('Review/retry',m.id,e.message.slice(0,200));process.exitCode=1}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();

