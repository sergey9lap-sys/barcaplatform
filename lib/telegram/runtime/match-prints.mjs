// One immutable snapshot per fan and settled fixture. No balance or XP writes.
const moscow=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
function season(date){
 const [year,month]=moscow.format(date).split('-').map(Number);
 return month<7?year-1:year
}
export function printArchive(db,add,fail){
 const matches=db.prepare(`SELECT m.id,json_extract(m.data,'$.home') home,json_extract(m.data,'$.away') away,
 json_extract(m.data,'$.kickoff') kickoff,json_extract(m.data,'$.competition') competition,
 json_extract(m.data,'$.homeScore') h,json_extract(m.data,'$.awayScore') a,
 (SELECT value FROM fan_moments WHERE user_id=e.user_id AND tag='game:'||m.id) kit,
 e.kind,e.updated, json_extract(e.data,'$.homeScore') ph,json_extract(e.data,'$.awayScore') pa
 FROM entries e JOIN matches m ON m.id=e.match_id
 WHERE e.user_id=? AND e.kind IN ('prediction','lineup','fantasy')
 AND json_extract(m.data,'$.status')='finished' AND json_extract(m.data,'$.settledAt')>0`);
 const save=db.prepare("INSERT OR REPLACE INTO fan_moments VALUES(?,?,?)");
 const labels=['Бронза','Серебро','Золото','Бриллиант'];
 const seasonGoal=5;
 function view(id){
  const archive=db.prepare("SELECT tag,value FROM fan_moments WHERE user_id=? AND (tag LIKE 'stub:%' OR tag LIKE 'velvet:%' OR tag IN ('framed','memories'))").all(id);
  const owned=new Map(),unlocked=new Set();
  for(const r of archive){
   if(r.tag.startsWith('stub:'))owned.set(r.tag.slice(5),JSON.parse(r.value));
   if(r.tag.startsWith('velvet:'))unlocked.add(Number(r.tag.slice(7)))
  }
  const due=new Map();
  for(const m of matches.all(id)){
   const time=Date.parse(m.kickoff);
   if(owned.has(m.id)||!Number.isFinite(time)||time>Date.now()||!(m.updated>0&&m.updated<time)||![m.h,m.a].every(Number.isInteger))continue;
   if(!due.has(m.id))due.set(m.id,{id:m.id,kit:m.kit,home:m.home,away:m.away,kickoff:m.kickoff,competition:m.competition,h:m.h,a:m.a,season:season(time),exact:false,picks:0});
   const t=due.get(m.id);t.picks++;
   if(m.kind==='prediction')t.exact=m.ph===m.h&&m.pa===m.a
  }
  for(const t of due.values())t.rank=(t.exact?2:0)+(t.picks===3?1:0);
  const sorted=list=>[...list.values()].sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff));
  const tickets=sorted(owned),pending=sorted(due),year=season(Date.now());
  const seasons=[...new Set([year,...tickets.map(t=>t.season),...pending.map(t=>t.season)])].sort((a,b)=>b-a).map(start=>{
   const count=tickets.filter(t=>t.season===start).length;
   const closed=start<year;
   return {start,count,closed,earned:unlocked.has(start),ready:closed&&count>=seasonGoal&&!unlocked.has(start)}
  });
  const framed=archive.find(r=>r.tag==='framed')?.value;
  const memories=JSON.parse(archive.find(r=>r.tag==='memories')?.value||'[]').filter(key=>owned.has(key)).slice(0,3);
  return {tickets,pending,seasons,seasonGoal,labels,memories,framed:owned.has(framed)?framed:null}
 }
 function ready(book){
  const out=[];
  if(book.pending.length)out.push({key:'prints',title:'Билеты за матчи · '+book.pending.length});
  for(const y of book.seasons)if(y.ready)out.push({key:'velvet:'+y.start,title:'Интерьер «Ночь финала» · '+y.start+'/'+String(y.start+1).slice(-2)});
  return out
 }
 function issue(id,book){
  let count=0;
  for(const t of book.pending)count+=add(id,'stub:'+t.id,JSON.stringify(t));
  for(const y of book.seasons)if(y.ready)count+=add(id,'velvet:'+y.start);
  return count
 }
 function collect(id){
  const n=issue(id,view(id));
  // A new ticket can complete a past season.
  return n?n+issue(id,view(id)):0
 }
 function pin(id,key){
  if(key===null){db.prepare("DELETE FROM fan_moments WHERE user_id=? AND tag='framed'").run(id);return}
  if(!view(id).tickets.some(t=>t.id===key))fail('Сначала получите билет');
  save.run(id,'framed',key)
 }
 function remember(id,key,add){
   const {memories,tickets}=view(id);
   if(!tickets.some(t=>t.id===key))fail('Сначала получите билет');
   if(add&&!memories.includes(key)&&memories.length>=3)fail('Сначала уберите одно из трёх воспоминаний');
   const next=add?[...new Set([...memories,key])]:memories.filter(x=>x!==key);
   save.run(id,'memories',JSON.stringify(next));return next
 }
 return {view,ready,issue,collect,pin,remember}
}
