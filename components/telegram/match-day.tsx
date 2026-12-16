"use client";
import {calendar} from './city/calendar';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import type {State,Game} from '@/lib/telegram/types';
import {fantasyBreakdown} from '@/lib/telegram/football-insights.mjs';
import {ClubBadge} from './collection-tools';
import {MediaImage} from './media-image';
import {Button} from '@/components/ui/button';

type Props={s:State;api:(path:string)=>Promise<any>};
const time=(m:Game)=>Date.parse(m.kickoff);
const name=(s:State,id:string)=>s.players.find(p=>p.id===id)?.name||id;
const stamp=(n:number)=>new Date(n).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'});
const recent=(s:State)=>s.matches.filter(m=>m.status==='finished').sort((a,b)=>time(b)-time(a));

export function DayPanel({s,api,photo}:Props&{photo:string}){
 const now=s.serverTime,last=recent(s)[0];
 const {live,next,game}=calendar(s.matches,now,s.activeMatch)
 const m=game||last
 const wager=s.wagers.find(w=>w.match_id===m?.id)
 const picks=s.entries.filter(e=>e.match_id===m?.id),saved=(k:string)=>picks.some(e=>e.kind===k);
 const steps=[['prediction','Дать прогноз'],['lineup','Собрать состав'],['fantasy','Выбрать тройку']];
 const todo=steps.filter(([k])=>!saved(k)),done=m?.status==='finished',url='/matches/'+m?.id;
 const [drafts,remember]=useState<Record<string,string>>({});
 useEffect(()=>{
  const progress:Record<string,string>={};
  for(const kind of ['prediction','lineup','fantasy']){
   try{
    const draft=JSON.parse(localStorage.getItem('bv-draft:'+s.user.id+':'+m?.id+':'+kind)||'null');
    if(!draft?.dirty&&!draft?.updated)continue;
    const choice=draft.data;
    if(choice?.ids?.length)progress[kind]=choice.ids.length+' из '+(kind==='lineup'?11:3);
    if(kind==='prediction'&&choice?.homeScore!=null&&choice?.awayScore!=null)progress[kind]=choice.homeScore+':'+choice.awayScore
   }catch{}
  }
  remember(progress)
 },[m?.id,s.user.id]);
 const nextAction=todo.find(([k])=>drafts[k])||todo[0];
 const entry=picks.find(e=>e.kind==='prediction')?.data;
 const firstStar=!!s.hub&&!s.hub.star&&(s.hub.first||s.hub.eligible||s.career.level>=2);
 const complete=!!m&&!done&&!live&&!todo.length;
 const bonus=firstStar?['/club?tab=career#first-star','Выбрать первого игрока']:
 s.hub?.book?.pending?.length?['/club?tab=career#match-prints','Забрать билет']:
 s.hub?.ready?.length?['/profile?tab=tasks','Забрать награды']:
 s.hub?.free>0&&s.hub.collected.length<82?['/club?tab=career#bv-album','Выбрать карточку']:null;
 const [path,label]=!m?['/matches','Календарь']:done?(m.settledAt&&(picks.length||wager)?['/journey?match='+m.id,'Мои итоги']:m.id===s.ratingMatch&&!m.gradingClosed?['/ratings','Оценить игроков']:[url,'Разбор матча']):complete&&bonus?bonus:live||!todo.length?[url,'Открыть матч']:nextAction[0]==='fantasy'?['/fantasy?match='+m.id,nextAction[1]]:[url+'?tab='+nextAction[0],nextAction[1]];
 return <><section className="bv-day">
 {!s.hub?.lite&&<MediaImage className="bv-day-photo" src={photo} alt="" width="1200" height="978" fetchPriority="high"/>}
 <div><small>{live?'Матч-центр':done?'После свистка':m?'Ближайший матч':'Клуб'} · {m?.competition||'1899'}</small>
 {m?<><h1>{[m.home,m.away].map((team,i)=><span key={team}><ClubBadge name={team} size={32}/>{team}{done?<b>{i?m.awayScore:m.homeScore}</b>:null}</span>)}</h1>
 <p>{new Date(m.kickoff).toLocaleDateString('ru',{day:'numeric',month:'long',timeZone:'Europe/Moscow'})} · {stamp(time(m))} МСК {m.venue?' · '+m.venue:''}</p>
 {!live&&!done?<nav className="bv-pick-path" aria-label="Ваши прогнозы">{steps.map(([k],i)=>
 <Link key={k} href={i===2?'/fantasy?match='+m.id:url+'?tab='+k} data-saved={saved(k)}>
 <b>{['Счёт','Состав','Фэнтези'][i]}</b><span>{saved(k)?'✓ '+(i===0&&entry?entry.homeScore+':'+entry.awayScore:'Принято'):drafts[k]?'Черновик '+drafts[k]:'Выбрать'}</span></Link>)}</nav>:null}
 {complete&&<p className="bv-earned">Все три прогноза приняты. После расчёта — серебряный билет. За точный счёт — бриллиантовый.</p>}
 {done&&picks.length>0&&<p>{m.settledAt?'Ваши результаты готовы':'Ждём расчёта'} · {picks.filter(p=>steps.some(([k])=>p.kind===k)).length} из 3 прогнозов</p>}</>:<h1>Барселона</h1>}
 <Button asChild><Link href={path}>{!done&&!live&&nextAction&&drafts[nextAction[0]]?["Продолжить прогноз","Продолжить состав","Продолжить фэнтези"][steps.indexOf(nextAction)]:label} →</Link></Button>
 {m&&(wager||!live&&!done)&&<Link className="bv-stake-link" href={url+'?tab=wager'}>{wager?'Моя ставка · '+wager.stake+(wager.settled?' · выплата '+wager.payout:' монет'):'Ставка на монеты'} →</Link>}
 {(live||done)&&next&&<Link className="bv-stake-link" href={'/matches/'+next.id}>Далее · {next.home} — {next.away} →</Link>}
 </div></section>
 {live?<MatchPulse m={live} s={s} api={api}/>:null}
 </>;
}

export function MatchPulse({s,m,api}:Props&{m:Game}){
 const [feed,setFeed]=useState<any>(),[failed,setFailed]=useState(false);
 const age=s.serverTime-time(m),active=m.reviewed&&m.status==='upcoming'&&age>=-90*60000&&age<180*60000;
 useEffect(()=>{
   if(!active)return;
   let stopped=false,loading=false;
   setFeed(null);setFailed(false);
   async function load(){
    if(document.hidden||loading||stopped)return;
    loading=true;
    try{const data=await api('espn?matchId='+encodeURIComponent(m.id));if(!stopped){setFeed({...data,id:m.id});setFailed(false);}}
    catch{if(!stopped)setFailed(true);}finally{loading=false;}
   }
   void load();const id=setInterval(load,60000);document.addEventListener('visibilitychange',load);
   return ()=>{stopped=true;clearInterval(id);document.removeEventListener('visibilitychange',load);};
 },[api,m.id,m.kickoff,active]);
 if(!active)return null;
 const data=feed?.id===m.id?feed:null;
 const final=data?.data;
 const completed=final&&final.home===m.home&&final.away===m.away&&Date.parse(final.kickoff)===time(m);
 const p=completed?final:data?.pulse;
 const official:string[]=m.starting.length===11?m.starting:data?.lineup?.rows?.map((r:any)=>r.playerId)||[];
 const selected=s.entries.find(e=>e.match_id===m.id&&e.kind==='lineup')?.data.ids||[];
 if(age<0&&!official.length)return null;
 const missed=official.filter(id=>!selected.includes(id));
 return <section className="bv-sheet" aria-label="Ход матча">
 {p?<><small>ESPN · {completed?'финальный счёт':'срез на '+stamp(p.fetchedAt)+' МСК'}{!completed&&(failed||s.serverTime-p.fetchedAt>5*60000)?' · данные устарели':''}</small>
 <h2>{p.homeScore} : {p.awayScore} {p.clock?' · '+p.clock:''}</h2>
 {p.timeline?.length?<details><summary>Последние события · ESPN</summary>{p.timeline.map((e:any,i:number)=><p key={i}><b>{e.minute}′</b> {e.text}</p>)}</details>:null}</>:age>=0?<p>{failed?'Не удалось обновить счёт':data?.supported===false?'Для этого матча нет онлайн-данных':'Ожидаем обновления счёта'}</p>:null}
 {p?.involvements?.length?<p>«Барса» · {p.involvements.map((r:any)=>name(s,r.playerId)+' '+r.goals+'+'+r.assists).join(' · ')} (голы + передачи)</p>:null}
 {data?.live&&p&&s.serverTime-p.fetchedAt<=300000&&<details><summary>Фэнтези в игре · {data.live.rank?'вы на '+data.live.rank+' месте из '+data.live.count:data.live.count+' участников'}</summary><p>Топ по голам и передачам с удвоением капитана. Без начислений.</p>{data.live.top.map((v:number,i:number)=><div className="bv-pair" key={i}>{data.live.top.indexOf(v)+1} место<b>{v} очк.</b></div>)}</details>}
 {p?.involvements?.length&&s.entries.some(x=>x.match_id===m.id&&x.kind==='fantasy')?<details open><summary>Моя тройка · только голы и передачи</summary>
 {s.entries.find(x=>x.match_id===m.id&&x.kind==='fantasy')?.data.ids?.map(id=>{const r=p.involvements.find((v:any)=>v.playerId===id),cap=s.entries.find(x=>x.match_id===m.id&&x.kind==='fantasy')?.data.captain===id;return <p key={id}>{name(s,id)} {cap?'×2':''} · {r?((r.goals||0)*5+(r.assists||0)*3)*(cap?2:1):'—'}</p>})}<small>Предварительно. Остальные очки и награды после расчёта матча.</small></details>:null}
 {official.length===11?<details><summary>{selected.length?'В старте угадано '+(11-missed.length)+' из 11':'Стартовый состав'}</summary>
 <p>{official.map(id=>name(s,id)).join(' · ')}</p>
 {selected.length&&missed.length?<><p>Вышли с первых минут — {missed.map(id=>name(s,id)).join(', ')}</p><p>Остались вне старта — {selected.filter(id=>!official.includes(id)).map(id=>name(s,id)).join(', ')}</p></>:null}</details>:null}
 </section>;
}

export function FormGuide({s,m}:{s:State;m:Game}){
 const games=recent(s).filter(g=>g.settledAt&&time(g)<time(m)&&Object.keys(g.stats||{}).length).slice(0,5);
 const [role,setRole]=useState('MF');
 if(!games.length)return null;
 const rows=s.players.filter(p=>p.position===role&&p.active!==false).map(p=>{
 const form=games.map(g=>fantasyBreakdown(g.stats?.[p.id])?.base);
 return {p,form,sum:form.reduce((a:number,v)=>a+(v??0),0)};
 }).filter(r=>r.form.some(v=>v!=null)).sort((a,b)=>b.sum-a.sum);
 return <details className="bv-fold"><summary>Форма по позициям</summary>
 <p>Последние матчи с расчётом, свежие слева. Без удвоения. Прочерк означает, что нет данных об игре.</p>
 <div className="bv-hops">{Object.entries({GK:'ВР',DF:'ЗЩ',MF:'ПЗ',FW:'НП'}).map(([id,label])=><button key={id} type="button" aria-pressed={role===id} onClick={()=>setRole(id)}>{label}</button>)}</div>
 {rows.map(({p,form,sum})=><p key={p.id}>{p.name} · {form.map(v=>v??'–').join(' / ')} <b> = {sum}</b></p>)}{!rows.length?<p>Нет данных по позиции</p>:null}</details>;
}
export function CaptainReview({s,result}:{s:State;result:any}){
 const captain=result.rows.find((r:any)=>r.captain);
 if(!captain)return null;
 return <details className="bv-fold"><summary>А если бы капитаном был другой?</summary>
 {result.rows.map((r:any)=><p key={r.id}>{name(s,r.id)} {r.captain?'· ваш капитан':''} — <b>{result.points-captain.base+r.base} очк.</b></p>)}<small>Сравнение не меняет начисления.</small></details>;
}
export function SeasonStats({s,museum=false}:{s:State;museum?:boolean}){
 const games=recent(s).filter(g=>g.settledAt);
 const predictions=games.flatMap(g=>{const d=s.entries.find(e=>e.kind==='prediction'&&g.id===e.match_id)?.data;return d&&g.homeScore!=null&&g.awayScore!=null?[{exact:d.homeScore===g.homeScore&&d.awayScore===g.awayScore,outcome:Math.sign(d.homeScore!-d.awayScore!)===Math.sign(g.homeScore-g.awayScore)}]:[];});
 const best=(s.fantasyMeta?.results||[]).filter((r:any)=>r.settled).sort((a:any,b:any)=>b.points-a.points)[0],game=games.find(g=>g.id===best?.matchId);
 return <section className="bv-sheet"><small>Моя статистика · рассчитанные игры</small><h2>Точность прогнозов</h2>
 {predictions.length?<p>Угадано исходов {predictions.filter(p=>p.outcome).length} из {predictions.length} · точных счетов {predictions.filter(p=>p.exact).length}</p>:<p>Здесь появится результат первого прогноза.</p>}
 {game?<Link href={'/journey?match='+game.id}>Рекорд тройки · {best.points} очк. · {game.home} — {game.away} →</Link>:null}
 <div className="bv-hops">{museum?<Link href="/journey?tab=history">Все мои матчи</Link>:<Link href="/club?tab=cabinet">Мой музей</Link>}<Link href="/fan-zone?tab=friends">Лиги друзей</Link></div></section>;
}
