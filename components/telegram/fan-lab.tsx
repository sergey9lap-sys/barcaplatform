'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useClub} from './club-context';
import {EditionRoom} from './edition-room';
import {MatchDossierLink} from './opponent-board';
import {fantasyBreakdown} from '@/lib/telegram/football-insights.mjs';
import type {Game} from '@/lib/telegram/types';
const home=(m:Game)=>m.home==='Барселона';
const rival=(m:Game)=>home(m)?m.away:m.home;
const date=(m:Game)=>new Date(m.kickoff).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'});
export function Journal({match}:{match?:string}){
 const {s}=useClub(),m=s.matches.find(g=>g.id===(match||s.activeMatch));
 if(!m)return <Link href="/matches">Выбрать матч →</Link>;
 const before=s.matches.filter(x=>x.reviewed&&x.status==='finished'&&Date.parse(x.kickoff)<Date.parse(m.kickoff)).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff)),past=before.filter(x=>rival(x)===rival(m));
 const form=before.filter(g=>g.homeScore!=null&&g.awayScore!=null).slice(0,5);
 const scored=form.map(g=>Number(home(g)?g.homeScore:g.awayScore));
 const against=form.map(g=>Number(home(g)?g.awayScore:g.homeScore));
 const total=(v:number[])=>v.reduce((a,b)=>a+b,0);
 const streak=before.slice(0,5).filter(x=>x.starting?.length===11);
 const core=s.players.map(p=>({...p,n:streak.filter(g=>g.starting.includes(p.id)).length})).filter(p=>p.n>0).sort((a,b)=>b.n-a.n).slice(0,5);
 return <><div className="bv-path"><small>{date(m)} · {m.competition}</small><h2>{m.home} — {m.away}</h2><p>{m.venue} · {home(m)?'Дома':'В гостях'} по календарю</p>
 {!!form.length&&<div className="bv-insight"><small>«Барса» перед этой игрой · {form.length} матч.</small>
 <div className="bv-form-strip">{form.map((g,i)=><Link key={g.id} href={'/matches/'+g.id} title={rival(g)} aria-label={rival(g)+' '+scored[i]+':'+against[i]} data-outcome={Math.sign(scored[i]-against[i])}>{scored[i]}–{against[i]}</Link>)}</div>
 <p>Забили {total(scored)}, пропустили {total(against)}. Сухих матчей — {against.filter(v=>!v).length}. Слева самый свежий результат, счёт «Барсы» указан первым.</p></div>}
 <MatchDossierLink matchId={m.id}/>{rival(m)==="Реал Сосьедад"&&<><h3>Сан-Себастьян · десять лет ожидания</h3><p>С 2007 года «Барса» не выигрывала на «Аноэте» в чемпионате. В январе 2018-го команда Вальверде снова уступала 0–2. До перерыва забил Паулиньо, после него Суарес оформил дубль, а Месси со штрафного сделал счёт 4–2.</p><a href="https://www.fcbarcelona.com/en/news/595507/match-report-real-sociedad-v-fc-barcelona-thrilling-comeback-win-24" target="_blank" rel="noreferrer">Хроника встречи ↗</a></>}<h3>Предыдущие встречи с «{rival(m)}»</h3>
 {past.length?past.slice(0,5).map(g=><Link key={g.id} href={'/matches/'+g.id}>{date(g)} · {g.home} {g.homeScore}–{g.awayScore} {g.away} →</Link>):<p>В календаре пока нет прошлых встреч с этим соперником.</p>}
 {!!core.length&&<><h3>Кого чаще выпускали в старте</h3><p>Последние пять встреч «Барсы» перед этой игрой. Известных составов — {streak.length}.</p>{core.map(p=><div className="bv-pair" key={p.id}>{p.name}<b>{p.n} из {streak.length}</b></div>)}</>}
 <Link href={'/matches/'+m.id}>К матчу →</Link><Link href="/club?tab=lab">Сравнить игроков →</Link>
 {m.settledAt&&<Link href={'/journey?match='+m.id}>Мой отчёт →</Link>}</div><EditionRoom match={m.id}/></>
}
export function FanLab(){
 const {s,api}=useClub(),[sample,save]=useState<any>(null),[failed,fail]=useState(false),[limit,setLimit]=useState(5),[venue,where]=useState(''),[search,query]=useState(''),[competition,league]=useState(''),[sort,order]=useState('points');
 useEffect(()=>{let live=true;api('lab').then(x=>{if(live)save(x)}).catch(()=>{if(live)fail(true)});return()=>{live=false}},[api]);
 const all=s.matches.filter(m=>m.reviewed&&m.status==='finished').sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff));
 const games=all.filter(m=>(!venue||home(m)===(venue==='h'))&&(!competition||m.competition.split(' · ')[0]===competition)).slice(0,limit);
 const data=s.players.filter(p=>p.name.toLowerCase().includes(search.toLowerCase().trim())).map(p=>{
  let picked=0,total=0,f=0,ft=0,votes=0,sum=0,minutes=0,points=0,starts=0,known=0,mine=0,submitted=0;
  let matched=0,expected=0,actual=0;
  const log=games.map(m=>{
   const g=sample?.[m.id],stat=m.stats?.[p.id],b=fantasyBreakdown(stat),entry=s.entries.find(x=>x.kind==='lineup'&&x.match_id===m.id);
   if(g?.lineup?.total>=3&&m.starting?.length===11){
    matched++;expected+=(g.lineup.counts[p.id]||0)/g.lineup.total;actual+=Number(m.starting.includes(p.id))
   }
   if(entry){submitted++;if(entry.data.ids?.includes(p.id))mine++}
   if(m.starting?.length===11){known++;if(m.starting.includes(p.id))starts++}
   picked+=g?.lineup?.counts[p.id]||0;total+=g?.lineup?.total||0;
   f+=g?.fantasy?.counts[p.id]||0;ft+=g?.fantasy?.total||0;
   votes+=g?.grade?.counts[p.id]||0;sum+=g?.grade?.sum[p.id]||0;
   if(b&&stat){points+=b.base;minutes+=stat.minutes}
   return {m,points:b?.base};
  });
  const trust=total?picked/total:null,rate=known?starts/known:null;
  return {p,picked,total,trust,starts,known,mine,submitted,f,ft,votes,grade:votes?sum/votes:null,points,minutes,per90:minutes>=90?points*90/minutes:null,log,matched,gap:matched>=2?(expected-actual)*100/matched:null};
 }).filter(x=>x.minutes||x.picked||x.mine||x.f||x.votes||x.starts).sort((a:any,b:any)=>(b[sort]??-Infinity)-(a[sort]??-Infinity));
 const productive=data.filter(x=>x.minutes>=180).sort((a,b)=>(b.per90||0)-(a.per90||0))[0];
 const surprise=data.filter(x=>x.gap!==null&&Math.abs(x.gap)>=10).sort((a,b)=>Math.abs(b.gap||0)-Math.abs(a.gap||0))[0];
 const pct=(n:number,d:number)=>d?Math.round(n*100/d)+'% ('+n+'/'+d+')':'—';
 const nextVote=all.find(m=>m.played?.length&&!s.entries.some(e=>e.match_id===m.id&&e.kind==="grade"));
 if(!all.length)return <div className="bv-path"><h2>Мои решения</h2><p>Первое сравнение появится после матча. Посмотрим, сколько футболистов из вашего состава вышли в старте.</p><Link href={s.activeMatch?'/matches/'+s.activeMatch+'?tab=lineup':'/matches'}>К прогнозам →</Link></div>
 return <><div className="bv-path"><small>Лаборатория · {games.length} матчей</small><h2>{surprise?'Кому доверяет трибуна?':'Игроки и мои прогнозы'}</h2>
 {!surprise&&nextVote&&<Link href={'/matches/'+nextVote.id+'?tab=grade'}>Оценить игроков · {nextVote.home} — {nextVote.away} →</Link>}
 {(productive||surprise)&&<div className="bv-insight" aria-live="polite">
 {productive&&<p><b>{productive.p.name}</b> · {productive.per90?.toFixed(1)} очк. фэнтези за 90 минут. Лучший показатель в выборке от 180 минут. Сыграно {productive.minutes} мин.</p>}
 {surprise&&<p><b>{surprise.p.name}</b> · {surprise.gap!>0?'чаще попадал в прогнозы, чем в старт':'выходил в старте чаще, чем ожидала трибуна'}. Разрыв {Math.abs(surprise.gap!).toFixed(1)} п. п. за {surprise.matched} матч.</p>}
 </div>}
 <div className="bv-choice">{[5,10,9999].map(n=><button key={n} aria-pressed={limit===n} onClick={()=>setLimit(n)}>{n===9999?'Все встречи':'Последние '+n}</button>)}</div>
 <select aria-label="Поле" value={venue} onChange={e=>where(e.target.value)}><option value="">Все поля</option><option value="h">Дома</option><option value="a">В гостях</option></select>
 <select aria-label="Турнир" value={competition} onChange={e=>league(e.target.value)}><option value="">Все турниры</option>{[...new Set(all.map(m=>m.competition.split(' · ')[0]))].map(k=><option key={k}>{k}</option>)}</select>
 <input aria-label="Игрок" placeholder="Найти игрока" value={search} onChange={e=>query(e.target.value)}/>
 <label>Сортировать по<select value={sort} onChange={e=>order(e.target.value)}>{Object.entries({points:'Очкам фэнтези',trust:'Доверию трибуны',gap:'Разнице со стартами',per90:'Очкам за 90 минут',grade:'Оценкам болельщиков'}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <details><summary>Как считаем показатели</summary><p>Доверие — доля прогнозов состава с игроком. Один человек может участвовать в нескольких матчах. Берём от трёх заявок за игру, для оценок — от трёх оценок игрока. Старты считаем по полным протоколам. Для очков за 90 минут нужен хотя бы один полный матч по сумме минут. Для разницы берём минимум две игры с известным стартом и минимум тремя прогнозами в каждой. Усредняем долю прогнозов по матчам, затем вычитаем частоту стартов.</p></details>
 {failed?<p>Мнение трибуны загрузить не удалось.</p>:!sample?<p>Собираем голоса…</p>:null}{!data.length&&<p>Нет данных для этих условий.</p>}</div>
 {data.map(x=><details className="bv-path" key={x.p.id}><summary>{x.p.name} · {x.minutes?x.points+' очк.':'—'} · {x.trust===null?'нет выборки':Math.round(x.trust*100)+'%'}</summary>
 <p>Трибуна в старте · {pct(x.picked,x.total)}<br/>Я в старте · {pct(x.mine,x.submitted)}<br/>Фактические старты · {pct(x.starts,x.known)}<br/>Прогнозы минус старты ({x.matched} матч.) · {x.gap===null?'—':x.gap.toFixed(1)+' п.п.'}<br/>Фэнтези · {pct(x.f,x.ft)}<br/>Средняя оценка · {x.grade?.toFixed(2)??'—'} ({x.votes})<br/>Минуты · {x.minutes||'—'} · Очки за 90 мин · {x.per90?.toFixed(1)??'—'}</p>
 {x.log.map(({m,points})=><Link key={m.id} href={'/matches/'+m.id}>{date(m)} · {rival(m)} · {points??'—'} →</Link>)}</details>)}</>
}
