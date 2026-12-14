// Shared read-only calculations. Unknown is null, never an invented zero.
import {fantasyPlayerScore,contributionBonus} from './runtime/community.mjs';
export const finite=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
export function playerForm(playerId,matches,entries=[],before=Infinity){
 return matches.filter(m=>m.status==='finished'&&m.reviewed&&Date.parse(m.kickoff)<before).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff)).slice(0,5).map(m=>{
  const s=m.stats?.[playerId],grade=entries.find(e=>e.match_id===m.id&&e.kind==='grade')?.data?.grades?.[playerId];
  return {matchId:m.id,label:`${m.home} — ${m.away}`,kickoff:m.kickoff,played:m.played?.includes(playerId)??false,minutes:finite(s?.minutes),goals:finite(s?.goals),assists:finite(s?.assists),rating:finite(s?.rating),myGrade:finite(grade),points:s?.minutes>0?fantasyPlayerScore(s):null};
 });
}
export function formTotals(rows){
 const sum=k=>{const values=rows.map(r=>r[k]).filter(x=>x!==null);return {value:values.length?values.reduce((a,b)=>a+b,0):null,known:values.length};};
 const rating=sum('rating'),mine=sum('myGrade');
 return {games:rows.length,minutes:sum('minutes'),goals:sum('goals'),assists:sum('assists'),rating:{value:rating.known?rating.value/rating.known:null,known:rating.known},myGrade:{value:mine.known?mine.value/mine.known:null,known:mine.known}};
}
export function fantasyBreakdown(s,captain=false){
 if(!s||!(s.minutes>0))return null;
 const rows=[['Минуты',s.minutes>=60?2:1],['Голы',(s.goals||0)*5],['Ассисты',(s.assists||0)*3],['Вклад по оценке',contributionBonus(s)],['Карточки',-(s.yellow||0)-(s.red||0)*3]];
 const raw=rows.reduce((n,r)=>n+r[1],0),base=fantasyPlayerScore(s);
 if(s.impactBonus===2)rows.push(["Вклад в игру",2]);
 if(raw<0)rows.push(['Нижняя граница очков',-raw]);
 return {rows,base,multiplier:captain?2:1,total:base*(captain?2:1)};
}
export function lineupComparison(selected,official){
 const ids=[...new Set(selected||[])],confirmed=[...new Set(official||[])];
 if(confirmed.length!==11)return null;
 return {hits:ids.filter(id=>confirmed.includes(id)),missed:confirmed.filter(id=>!ids.includes(id)),extra:ids.filter(id=>!confirmed.includes(id)),total:ids.length};
}
export function gradeComparison(mine,community){
 return (community||[]).map(r=>({id:r.id,average:r.average??r.mean??null,count:r.count??0,mine:finite(mine?.[r.id]),gap:finite(mine?.[r.id])!==null&&finite(r.average??r.mean)!==null?mine[r.id]-(r.average??r.mean):null}));
}
export function personalInsights(matches,entries){
 const predictions=entries.filter(e=>e.kind==='prediction').flatMap(e=>{const m=matches.find(m=>m.id===e.match_id);return m?.status==='finished'&&m.reviewed&&finite(m.homeScore)!==null&&finite(m.awayScore)!==null?[{d:e.data,m}]:[];});
 const exact=predictions.filter(({d,m})=>d.homeScore===m.homeScore&&d.awayScore===m.awayScore).length;
 const outcomes=predictions.filter(({d,m})=>Math.sign(d.homeScore-d.awayScore)===Math.sign(m.homeScore-m.awayScore)).length;
 const counts=new Map();for(const e of entries.filter(e=>e.kind==='fantasy'))for(const id of e.data.ids||[])counts.set(id,(counts.get(id)||0)+1);
 return {predictions:predictions.length,exact,outcomes,fantasyEntries:entries.filter(e=>e.kind==='fantasy').length,favourites:[...counts].map(([id,count])=>({id,count})).sort((a,b)=>b.count-a.count).slice(0,3),lineups:entries.filter(e=>e.kind==='lineup').length,gradedMatches:entries.filter(e=>e.kind==='grade'&&Object.keys(e.data.grades||{}).length).length};
}
export function squadAfter(players,deals){
 const sold=new Set(deals.filter(d=>d.type==='sell').map(d=>d.playerId));
 const retained=players.filter(p=>p.active!==false&&!sold.has(p.id));
 const added=deals.filter(d=>d.type==='buy').map((d,i)=>({id:`incoming-${d.name}`,name:d.name,position:d.position,image:d.image||'',incoming:true}));
 const roster=[...retained,...added],required={GK:1,DF:4,MF:3,FW:3},depth=Object.keys(required).map(position=>({position,players:roster.filter(p=>p.position===position),minimum:required[position]}));
 return {roster,depth,warnings:depth.filter(d=>d.players.length<d.minimum).map(d=>({position:d.position,missing:d.minimum-d.players.length})),sold:[...sold]};
}
