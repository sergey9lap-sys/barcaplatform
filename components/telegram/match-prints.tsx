'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {Ticket,ArrowRight,Star} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {assetPath} from '@/lib/asset-path';
import type {State,Game} from '@/lib/telegram/types';
import {ClubBadge} from './club-marks';
import './match-prints.css';

export type Print={id:string;home:string;away:string;h:number;a:number;competition:string;season:number;kickoff:string;picks:number;rank:number;kit?:string};
type Season={start:number;earned:boolean;count:number;closed:boolean;ready:boolean};
type Book={memories?:string[];tickets:Print[];pending:Print[];labels:string[];framed:string|null;seasons:Season[];seasonGoal:number};
type Props={s:State;api:(key:string,data?:unknown)=>Promise<any>;refresh:()=>Promise<void>};
export const metals=['Бронза','Серебро','Золото','Бриллиант'];
export const printWhy=['Участие до начала матча','Счёт, состав и фэнтези','Точный счёт','Точный счёт, состав и фэнтези'];
export const campaign=(y:number)=>y+'/'+String(y+1).slice(-2);
const date=(v:string)=>new Date(v).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Moscow'});
export function PrintFace({t}:{t:Print}){
 return <span className="bv-stub" data-rank={t.rank}>
 <span className="bv-stub-head"><span>BARÇA VISION</span><span>{date(t.kickoff)}</span></span>
 <span className="bv-fixture-stub">
 <span><ClubBadge name={t.home} size={41}/><b>{t.home}</b></span>
 <span><strong>{t.h} – {t.a}</strong><small>{t.competition}</small></span>
 <span><ClubBadge name={t.away} size={41}/><b>{t.away}</b></span>
 </span>
 <span className="bv-stub-tail"><span>{'✦'.repeat(t.rank+1)}　{metals[t.rank]}</span><i/></span>
 </span>
}
export function TicketHint({s,game}:{s:State;game:Game}){
 const book:Book=s.hub?.book;
 if(!book||game.status==='cancelled')return null;
 const ready=book.pending.some(t=>t.id===game.id),has=book.tickets.some(t=>t.id===game.id);
 const count=s.entries.filter(e=>e.match_id===game.id&&['prediction','fantasy','lineup'].includes(e.kind)).length;
 if(!has&&!ready&&(!game.reviewed||game.status==='finished'||Date.parse(game.kickoff)<=s.serverTime))return null;
 return <Link className="bv-pass-hint" href={'/club?tab=career&ticket='+encodeURIComponent(game.id)+'#match-prints'}><Ticket size={18}/>{has?'Мой билет':ready?'Забрать памятный билет':count===3?'Комплект собран · ждём расчёта':count?'До серебра · '+count+' из 3':'Как получить билет на этот матч'}<ArrowRight size={15}/></Link>
}
function Preview({s}:{s:State}){
 const [rank,show]=useState(3);
 const model=s.collection.kits.find(k=>k.id===s.career.kit);
 const sample:Print={id:'preview',home:'Барселона',away:'Реал Мадрид',h:2,a:1,competition:'Пример',season:2026,kickoff:'2026-12-14T14:00:00Z',rank,picks:rank%2?3:1};
 return <details className="bv-print-demo"><summary>Пример · все четыре редкости</summary>
 <p>Тестовый матч с вашим образом. Пример не сохраняется и не влияет на награды.</p>
 <div className="bv-demo-controls">{metals.map((title,i)=><button key={title} onClick={()=>show(i)} aria-pressed={rank===i}>{title}</button>)}</div>
 <figure data-rank={rank}>{model&&<img alt={model.player} src={assetPath(model.image)}/>}<PrintFace t={sample}/></figure>
 <p>{printWhy[rank]}</p></details>
}
export function MatchPrints({s,api,refresh}:Props){
 const book:Book=s.hub?.book;
 const [picked,choose]=useState(''),[rank,filter]=useState(-1),[busy,lock]=useState(false),[msg,report]=useState('');
 useEffect(()=>{
  if(location.hash!=='#match-prints')return;
  choose(new URLSearchParams(location.search).get('ticket')||'');
  const frame=requestAnimationFrame(()=>document.getElementById('match-prints')?.scrollIntoView({block:'start'}));
  return()=>cancelAnimationFrame(frame)
 },[]);
 if(!book)return null;
 const {pending,tickets,seasons,framed,seasonGoal,memories=[]}=book;
 const all=rank<0?tickets:tickets.filter(t=>t.rank===rank);
 const t=all.find(p=>p.id===picked)||all.find(p=>p.id===framed)||all[0];
 const model=t&&s.collection.kits.find(k=>k.id===t.kit);
 const next=s.matches.find(m=>m.id===s.activeMatch);
 const progress=seasons.filter(y=>y.earned||!y.closed||y.ready);
 async function act(action:string,item?:string|null){
  if(busy)return;
  lock(true);report('');
  try{
   const res=await api('hub',{action,item});await refresh();
   if(action==='collectPrints'){
    filter(-1);choose(pending.find(p=>p.id===picked)?.id||pending[0]?.id||'');
    if(!res.result.received)report('Всё уже получено')
   }else if(action==='rememberPrint'||action==='forgetPrint')report(action==='rememberPrint'?'Добавлено в воспоминания':'Билет остался в альбоме')
   else report(item?'Билет выставлен в комнате':'Билет снова только в альбоме')
  }catch(e:any){report(e.message)}finally{lock(false)}
 }
 return <section id="match-prints" className="bv-book">
 <header><small>ТРИБУНА　/　1899</small><h2>Мои билеты <span>{tickets.length}</span></h2></header>
 {(pending.length>0||seasons.some(y=>y.ready))&&<Button disabled={busy} onClick={()=>act('collectPrints')}>{busy?'Получаем…':pending.length?'Забрать билеты · '+pending.length:'Забрать оформление сезона'}</Button>}
 {!tickets.length&&<p>Сохраните прогноз счёта, состав или фэнтези до начала матча. После расчёта здесь появится ваш билет.</p>}
 {s.local&&<Preview s={s}/>}
 {tickets.length>0&&<><div className="bv-print-tabs" aria-label="Фильтр по редкости">{['Все',...metals].map((title,i)=>{
 const n=i?tickets.filter(p=>p.rank===i-1).length:tickets.length;
 return <button key={title} aria-pressed={rank===i-1} disabled={!n} onClick={()=>{filter(i-1);choose('')}}>{title} · {n}</button>
 })}</div>
 {t&&<>
 {all.length>1&&<select aria-label="Выберите матч" value={t.id} onChange={e=>choose(e.target.value)}>{all.map(p=><option value={p.id} key={p.id}>{date(p.kickoff)} · {p.home==='Барселона'?p.away:p.home} · {p.h}–{p.a}</option>)}</select>}
 <button aria-label="Открыть билет крупно" className="bv-open-print" onClick={()=>window.dispatchEvent(new CustomEvent('bv:show-prize',{detail:{print:t.id}}))}><PrintFace t={t}/></button>
 <Link className="bv-continue" href={"/journey?match="+encodeURIComponent(t.id)}>Мои прогнозы и результат →</Link><p>{printWhy[t.rank]}{model&&<><br/><Link href={'/shop?player='+encodeURIComponent(model.player||model.name)}>{model.player} →</Link></>}</p>
 <details className="bv-extra"><summary>Мои воспоминания · {memories.length}/3</summary>
 <p>Выберите до трёх матчей для своей комнаты. Эта подборка видна только вам.</p>
 <Button disabled={busy||(!memories.includes(t.id)&&memories.length>=3)} onClick={()=>act(memories.includes(t.id)?'forgetPrint':'rememberPrint',t.id)}>{memories.includes(t.id)?'Убрать из подборки':'Запомнить этот матч'}</Button>
 <nav className="bv-pass-index">{memories.map(key=>{const m=tickets.find(x=>x.id===key);return m&&<Link key={key} href={'/journey?match='+key}>{m.home} {m.h}–{m.a} {m.away} →</Link>})}</nav>
 {memories.length>0&&<Link href="/city?room=home&show=memories">Посмотреть в комнате →</Link>}</details>
 {s.hub.openCode&&<p className="bv-print-note">Гости увидят редкость выставленного билета. Золото и бриллиант показывают, что вы угадали счёт.</p>}
 <div className="bv-pin-row"><Button disabled={busy} variant="outline" onClick={()=>act('pinPrint',t.id===framed?null:t.id)}><Star size={16}/>{t.id===framed?'Снять со стены':'В комнату'}</Button>
 {t.id===framed?<Link prefetch={false} href="/city?room=home&show=print">На стене →</Link>:<Link href={'/matches/'+encodeURIComponent(t.id)}>К матчу →</Link>}</div>
 </>}
 </>}
 {msg&&<p role="status">{msg}</p>}
 <details open={!tickets.length&&!s.local||undefined}><summary>Как получить редкий билет</summary>
 <p>Один матч даёт один билет высшей доступной редкости. Учитывается последний сохранённый выбор до стартового свистка. Забрать билет можно в любое время. Если первый образ записан, памятная версия появится и в досье игрока.</p>
 {metals.map((m,i)=><div key={m} data-rank={i}><b>{m}</b><span>{printWhy[i]}</span></div>)}
 {next?.status==='upcoming'&&next.reviewed&&Date.parse(next.kickoff)>s.serverTime&&<Link href={'/matches/'+next.id}>К следующему матчу →</Link>}</details>
 {progress.map(y=><div key={y.start} className="bv-season-print"><strong>Ночь финала · {campaign(y.start)}</strong>
 {y.earned?<Link href="/profile?tab=friends&wall=1#spotlight">Выбрать интерьер в комнате →</Link>:<><progress aria-label="Билеты сезона" max={seasonGoal} value={Math.min(y.count,seasonGoal)}/><p>{Math.min(y.count,seasonGoal)} из {seasonGoal} билетов · {y.closed?'оформление готово':(y.count>=seasonGoal?'цель выполнена, подарок':'интерьер за '+seasonGoal+' билетов')+' с 1 июля '+(y.start+1)}</p></>}</div>)}
 </section>
}
