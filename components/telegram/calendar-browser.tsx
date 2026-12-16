"use client";
import {MediaImage} from "./media-image";
import {useState} from "react";
import {assetPath} from '@/lib/asset-path';
import {calendar} from './city/calendar';
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ChevronLeft,ChevronRight,ArrowRight} from "lucide-react";
import {ClubBadge,CompetitionLabel} from "./club-marks";
import type {State} from "@/lib/telegram/types";
const dateKey=(s:string)=>new Date(Date.parse(s)+10800000).toISOString().slice(0,10);

export function CalendarBrowser({s}:{s:State}){
 const {next,live}=calendar(s.matches,s.serverTime,s.activeMatch), top=live||next;
 const router=useRouter();
 const [month,setMonth]=useState(()=>new Date(s.serverTime+10800000).toISOString().slice(0,7));
 const [competition,setCompetition]=useState("all"),[status,setStatus]=useState("all"),[selected,setSelected]=useState("");
 const [year,number]=month.split('-').map(Number),days=new Date(Date.UTC(year,number,0)).getUTCDate();
 const offset=(new Date(Date.UTC(year,number-1,1)).getUTCDay()+6)%7,weeks=Math.ceil((offset+days)/7);
 const monthly=s.matches.filter(m=>dateKey(m.kickoff).startsWith(month)&&(competition==="all"||m.competition===competition)&&(status==="all"||m.status===status));
 const matches=monthly.filter(m=>!selected||dateKey(m.kickoff)===selected);
 const move=(delta:number)=>{setMonth(new Date(Date.UTC(year,number-1+delta,1)).toISOString().slice(0,7));setSelected("");};
 const label=new Date(Date.UTC(year,number-1,1)).toLocaleDateString('ru',{month:'long',year:'numeric',timeZone:'UTC'});
 return <div className="tg-stack tg-calendar-page">
  <h1>Календарь «Барселоны»</h1>
  {top&&<Link className="bv-slip" href={'/matches/'+top.id}><small>{live?'Матч-центр':'Ближайший матч'} · {new Date(top.kickoff).toLocaleString('ru',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})} МСК</small><b>{top.home} — {top.away} →</b></Link>}
  <p className="tg-note">Время указано по Москве. Для матчей, ожидающих публикации, дата и время предварительные — уточняем их после объявления расписания.</p>
  <div className="tg-form-grid">
   <label className="tg-field">Турнир<select value={competition} onChange={e=>{setCompetition(e.target.value);setSelected("");}}><option value="all">Все турниры</option>{[...new Set(s.matches.map(m=>m.competition))].map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="tg-field">Матчи<select value={status} onChange={e=>{setStatus(e.target.value);setSelected("");}}><option value="all">Все</option><option value="upcoming">Предстоящие</option><option value="finished">Завершённые</option><option value="cancelled">Отменённые</option></select></label>
  </div>
  <div className="tg-calendar-layout">
   <section className="tg-calendar tg-photo-calendar" aria-label={label}>
    <MediaImage className="tg-calendar-artwork" src={assetPath('/telegram/identity-v2/calendar.webp')} alt="" width="1024" height="1536" fetchPriority="high"/>
    <div className="tg-calendar-paper">
     <header><button aria-label="Предыдущий месяц" onClick={()=>move(-1)}><ChevronLeft size={22}/></button><h2>{label}</h2><button aria-label="Следующий месяц" onClick={()=>move(1)}><ChevronRight size={22}/></button></header>
     <div className="tg-calendar-grid" style={{gridTemplateRows:`22px repeat(${weeks}, minmax(0,1fr))`}}>
      {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span key={d}>{d}</span>)}
      {Array.from({length:weeks*7},(_,cell)=>{const day=cell-offset+1;if(day<1||day>days)return <span key={'blank'+cell}/>;const key=month+'-'+String(day).padStart(2,'0'),games=monthly.filter(m=>dateKey(m.kickoff)===key),today=dateKey(new Date(s.serverTime).toISOString())===key;
       return <button key={key} disabled={!games.length} aria-label={`${day}, матчей: ${games.length}`} aria-current={today?'date':undefined} aria-pressed={selected===key} title={games.map(g=>`${g.home} — ${g.away}`).join(', ')} onClick={()=>{if(games.length===1)router.push(`/matches/${games[0].id}`);else setSelected(selected===key?'':key);}}>{day}{games.length?<span className="tg-calendar-dots">{games.slice(0,3).map(g=><i key={g.id} className={g.competition.includes('чемпионов')?'is-ucl':''}/>)}</span>:null}</button>;
      })}
     </div>
     <p className="tg-calendar-hint">Нажмите на день с матчем · время МСК</p>
    </div>
   </section>
   <div className="tg-calendar-month-list">
    <div className="tg-budget"><h2>{selected?'Матчи выбранного дня':'Матчи месяца'}</h2>{selected?<button className="tg-text-link" onClick={()=>setSelected("")}>Весь месяц</button>:null}</div>
    {matches.length?matches.map(m=><article className="tg-month-game" key={m.id}><Link className="tg-match-card soft-panel" href={`/matches/${m.id}`}><div className="tg-calendar-fixture"><ClubBadge name={m.home}/><div><CompetitionLabel name={m.competition}/><small>{new Date(m.kickoff).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})}</small><h3>{m.home} — {m.away}</h3><p>{m.status==='finished'?`${m.homeScore??'—'} : ${m.awayScore??'—'}`:m.status==='cancelled'?'Матч отменён':!m.reviewed?'Матч ожидает публикации':Date.parse(m.kickoff)>s.serverTime?'Прогноз открыт':'Приём прогнозов закрыт'}</p></div><ClubBadge name={m.away}/><ArrowRight size={18}/></div></Link>{s.admin?<Link className="tg-calendar-edit" href={`/admin?match=${encodeURIComponent(m.id)}`}>Редактировать{!m.reviewed?' и опубликовать':''}<ArrowRight size={15}/></Link>:null}</article>):<p className="tg-note">В этом месяце нет матчей с выбранным фильтром. Выберите другой месяц или турнир.</p>}
   </div>
  </div>
  <details className="tg-rules"><summary>Когда открываются интерактивы</summary><p>Прогноз, состав и фэнтези можно сохранить до начала опубликованного матча. Оценки появляются после того, как администратор отметит сыгравших. Монеты, опыт и очки лиги рассчитываются после подтверждения результата.</p></details>
 </div>;
}
