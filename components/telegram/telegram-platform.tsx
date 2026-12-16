"use client";
import {fantasyBreakdown} from '@/lib/telegram/football-insights.mjs';
import './fan-route.css';
import {CoinCount} from './coin-count';
import dynamic from "next/dynamic";
const ClubLab=dynamic(()=>import("./club-lab"),{loading:()=> <p role="status">Открываем клуб…</p>});
import {MediaImage} from "./media-image";
import {MatchDossierLink} from "./opponent-board";
import {HomeShortcuts} from "./home-shortcuts";
import {MatchRecap} from './match-recap';
import {MatchWorkbench,FanInsights,FantasyReplay} from "./football-workbench";
import {EspnStats} from "./espn-stats";
import {SupportersHub,SupporterLinks,SupporterAdmin} from "./supporters-hub";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, Crown, Download, Ellipsis, Home, Shield, Trophy, UserRound, Wallet, X } from "lucide-react";
import lineupMedia from "@/lib/lineup-media.json";
import {showPng} from "./show-png";
import { LineupSelector } from "@/components/matches/lineup-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BARCA_BADGE_PATH, getPlayerAvatarPath } from "@/lib/assets";
import { SECTION_BACKGROUNDS, createPhotoPanelStyle } from "@/lib/backgrounds";
import { COSMETICS, KIND_NAMES, POSITION_NAMES, type Choice, type Game, type Kind, type League, type Player, type State } from "@/lib/telegram/types";
import type { LineupPredictionRecord, Match, MatchPlayer } from "@/types/database";
const CollectionProfile=dynamic(()=>import('./collection-profile').then(m=>m.CollectionProfile),{loading:()=> <p role="status">Открываем профиль…</p>});
import { loadTelegramSdk } from "@/lib/telegram/load-sdk";


import {assetPath} from '@/lib/asset-path';
import {AdminUnlock,AdminAccessControls} from './admin-access';
import {TicketHint} from './match-prints';
import { WagerPanel, QuestAdmin, ClubBadge, CalendarBrowser, CompetitionLabel } from "./collection-tools";

import {MatchHub} from './match-hub';
import {JourneyView} from './journey-view';
import {FanZone,FanEntry,FanAdmin,useCommunityGrades} from './fan-zone';
import {DraftContext,DraftStatus,useDurableChoice} from './durable-draft';
import {ClubGames,ClubAdmin,Finishes} from './club-games';
import {MatchSettings,KickoffFields,MatchPublication} from './match-settings';
import {FantasyResult,FantasyHistory} from './fantasy-result';
import {QuickRanking} from './quick-ranking';
import {MatchRankingList} from './match-ranking-list';
import {MascotGrades} from './mascot-grades';
import {FanHome,RewardFeedback} from './fan-home';
import {MotionDialog,openMotion} from "./motion-studio";
import {CardSaveDialog} from './card-save-dialog';
import {AdminWorkflow,SettlementPreview,EconomyAdmin} from './match-admin-tools';
type WebApp = {initData:string;ready?:()=>void;expand?:()=>void;disableVerticalSwipes?:()=>void;setHeaderColor?:(color:string)=>void;BackButton?:{show:()=>void;hide:()=>void;onClick:(fn:()=>void)=>void;offClick:(fn:()=>void)=>void}};
import {DayPanel, MatchPulse, SeasonStats, FormGuide} from "./match-day";
type API = <T = any>(path:string, data?:unknown)=>Promise<T>;
const date=(m:Game)=>new Date(m.kickoff).toLocaleString("ru",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Moscow"});
const title=(m:Game)=>`${m.home} — ${m.away}`;
const noticeText=(value:string)=>value.replace(/жетонов/g,"монет").replace(/жетоны/g,"монеты").replace(/жетона/g,"монеты");
const emptyChoice=():Choice=>({ids:[],captain:"",positions:{},homeScore:2,awayScore:1,grades:{}});
const isOpen=(m:Game,s:State)=>m.status==="upcoming"&&m.reviewed&&Date.parse(m.kickoff)>s.serverTime;

function Panel({children,className=""}:{children:ReactNode;className?:string}){return <Card className={`soft-panel ${className}`}><CardContent className="p-4 sm:p-6">{children}</CardContent></Card>;}
function Heading({title:label,text}:{title:string;text?:string}){return <div className="tg-heading"><h2>{label}</h2>{text?<p>{text}</p>:null}</div>;}
function Avatar({p}:{p:Player}){const src=getPlayerAvatarPath(p.name,p.image);return src?<MediaImage className="tg-avatar" src={src} width="52" height="58" alt="" loading="lazy"/>:<span className="tg-avatar">{p.name[0]}</span>;}
const fantasyExamples={DF:lineupMedia.players["Пау Кубарси"],MF:lineupMedia.players["Педри"],FW:lineupMedia.players["Ламин Ямаль"]} as const;
function SectionArtwork({id,className}:{id:keyof typeof lineupMedia.sections;className:string}){return <MediaImage src={assetPath(lineupMedia.sections[id])} className={className} width="418" height="418" alt="" loading="lazy"/>;}
function MatchMeta({game}:{game:Game}){return <div className="tg-match-meta"><CompetitionLabel name={game.competition}/><span><CalendarDays size={16}/>{date(game)} МСК</span><span>{game.venue}</span></div>;}
function MatchTicket({game}:{game:Game}){const collectible=game.home==='Барселона'&&game.away==='Вильярреал'&&game.kickoff>='2026-07-01'&&game.kickoff<'2027-07-01';return collectible?<div className="bv-match-ticket"><MediaImage src={assetPath('/telegram/identity-v2/ticket-villarreal.webp')} width="1280" height="427" alt={title(game)+' · коллекционный билет, сезон 2026/27'}/></div>:<div className="bv-fixture-paper"><div><ClubBadge name={game.home} size={38}/><strong>{game.home}</strong></div><span>—</span><div><ClubBadge name={game.away} size={38}/><strong>{game.away}</strong></div></div>;}
function useChoice(s:State,m:Game,kind:string){return useDurableChoice(s,m,kind,emptyChoice);}

const HomeProgress=dynamic(()=>import('./home-progress').then(m=>m.HomeProgress));
const DailyQuiz=dynamic(()=>import('./daily-quiz').then(m=>m.DailyQuiz));
const EuropeanHall=dynamic(()=>import('./city/european-hall'),{loading:()=> <p role='status'>Открываем музей…</p>});
import {cityRoom,roomPath,rooms3D} from './city/rooms';
// Sessions created before the portrait migration can still carry the previous asset URLs.
const revisedArt=new Set(["kit-cancelo","kit-gerard-martin","kit-eric-garcia","kit-bernal","kit-kounde","kit-de-jong","kit-cubarsi","kit-fermin","kit-alexis","kit-mascherano","kit-thiago"]);
function currentArt(state:State):State {
  const stale=(k:State["collection"]["kits"][number])=>/\/(poses-v8|restored-v9)\//.test(k.image)||revisedArt.has(k.id)&&k.image.includes("/matchday-v10/");
  if (!state.collection.kits.some(stale)) return state;
  const kits=state.collection.kits.map(k=>stale(k)?{...k,number:k.id==="kit-farinas"?28:k.number,image:'/telegram/collection/'+(revisedArt.has(k.id)?'matchday-v11/':'matchday-v10/')+k.id+'.webp'}:k);
  return {...state,collection:{...state.collection,kits}};
}
function inRoom(url:string,key:string){
 const dest=new URL(url,location.origin);
 dest.searchParams.set("walk",key);
 const visit=new URLSearchParams(location.search).get("visit");
 if(visit&&key==="home")dest.searchParams.set("visit",visit);
 return dest.pathname+dest.search+dest.hash
}
export function TelegramPlatform(){
  useEffect(()=>{document.body.style.setProperty('--bv-fabric',`url("${assetPath('/telegram/collection/v6/texture-fabric.webp')}")`);return()=>{document.body.style.removeProperty('--bv-fabric');};},[]);
  const pathname=usePathname()||"/",router=useRouter(),search=useSearchParams();
  const walk=pathname==="/city"?(search?.get("hall")==="1"?"hall":search?.get("room")||search?.get("place")):search?.get("walk");
  const room=cityRoom(walk)||(pathname==="/city"?"plaza":"");
  const within=!!room&&pathname!=="/city";
  const returnRoom=roomPath(room)+(room==="home"&&search?.get('visit')?'&visit='+encodeURIComponent(search.get('visit')!):'');
  const exitPanel=()=>window.history.replaceState(null,"",assetPath(returnRoom));
  const [wide,setWide]=useState(false);
  const menu=useRef<HTMLDialogElement>(null);
  // The mini app renders every section from pathname in the shared layout.
  // Recover a stalled Next transition without reloading Telegram or losing its session.
  useEffect(()=>{
    let timer:number|undefined;
    const follow=(event:MouseEvent)=>{
      window.clearTimeout(timer);
      if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;
      if(!link||link.target||link.hasAttribute('download'))return;
      const dest=new URL(link.href),start=location.href;
      const base=process.env.NEXT_PUBLIC_APP_BASE_PATH||'';
      if(dest.origin!==location.origin||!dest.pathname.startsWith(base+'/')||dest.href===start)return;
      const hall=document.querySelector<HTMLElement>('[data-city-session]')?.dataset.citySession;
      if(hall&&link.closest('.bv-in-city,.bv-hall,.bv-unseal')&&!dest.pathname.endsWith('/city')&&!link.hasAttribute('data-leave-city')&&/^\/(matches(?:\/[^/]+)?|fantasy|ratings|leaderboards|profile|shop|journey|fan-zone|community|club|admin)?$/.test(dest.pathname.slice(base.length))){
        event.preventDefault();event.stopPropagation();
        link.closest<HTMLDialogElement>('dialog.bv-unseal[open]')?.close();
        window.history.pushState(null,'',inRoom(dest.href,hall));
        document.querySelector('.bv-in-city')?.scrollTo(0,0);
        return
      }
      if(dest.hash)return;
      if(!/^\/(admin|matches(?:\/[^/]+)?|fantasy|ratings|leaderboards|profile|shop|journey|fan-zone|community|club)?$/.test(dest.pathname.slice(base.length)))return;
      if(dest.href!==start&&(link.closest('nav,.tg-more-content')||link.classList.contains('tg-admin-link')||dest.pathname===base+'/fantasy')){
        event.preventDefault();event.stopPropagation();menu.current?.close();
        window.history.pushState(null,'',dest.href);window.scrollTo(0,0);return;
      }
      timer=window.setTimeout(()=>{
        if(location.href!==start||!event.defaultPrevented||!link.isConnected)return;
        menu.current?.close();
        window.history.pushState(null,'',dest.href);
        window.scrollTo(0,0);
      },1600);
    };
    document.addEventListener('click',follow,true);
    return ()=>{window.clearTimeout(timer);document.removeEventListener('click',follow,true);};
  },[]);
  const matchContext=search?.get("match");
  const returnTab=search?.get("fromTab");
  const matchReturn=matchContext&&safelyMatchId(matchContext)&&["/club","/community","/fan-zone"].includes(pathname)
    ? `/matches/${encodeURIComponent(matchContext)}${returnTab&&matchTabs.includes(returnTab)?`?tab=${returnTab}`:""}` : null;
  const [originalState,setS]=useState<State|null>(null),[failure,setFailure]=useState(""),[notice,setNotice]=useState(""),[retry,setRetry]=useState(0);
  const s=useMemo(()=>originalState?currentArt(originalState):null,[originalState]);
  const section=search?.get("tab");
  useEffect(()=>{
    if(!s?.user.id)return;
    const category=pathname==='/club'?({transfers:"market",academy:"academy",stories:"history",lab:"numbers",career:"collection",journal:"play"} as Record<string,string>)[section||""]:
     pathname==='/shop'||pathname==='/profile'&&section==='collection'?'collection':
     pathname==='/ratings'||pathname==='/journey'?'numbers':pathname==='/fantasy'||pathname.startsWith('/matches')?'play':'';
    if(!category)return;
    // Only a short sequence of interest keys, local to this profile. Ignore accidental taps.
    const timer=setTimeout(()=>{try{
     const key='bv:recent:'+s.user.id,old=JSON.parse(localStorage.getItem(key)||'[]');
     localStorage.setItem(key,JSON.stringify([category,...(Array.isArray(old)?old:[])].slice(0,10)))
    }catch{}},2400);
    return()=>clearTimeout(timer)
  },[s?.user.id,pathname,section]);
  const scope=pathname+"?"+(search?.get("match")||"")+"#"+(search?.get("tab")||""),locks=useRef(new Set<string>());
  const [pending,setPending]=useState<string[]>([]),busy=pending.includes(scope);
  const [offline,setOffline]=useState(false);
  useEffect(()=>{
    const update=()=>setOffline(!navigator.onLine);
    update();window.addEventListener("online",update);window.addEventListener("offline",update);
    return ()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update);};
  },[]);
  const token=useRef(""),alive=useRef(true),webapp=useRef<WebApp|null>(null),session=useRef<Promise<void>|null>(null),clock=useRef(Date.now());
  const raw=useCallback(async(path:string,data?:unknown)=>{
    let response:Response;const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),["card-file","animation-file"].includes(path)?60000:15000);
    try{
    try{response=await fetch(assetPath(`/api/telegram/${path}`),{method:data===undefined?"GET":"POST",headers:{...(data===undefined?{}:{"Content-Type":"application/json"}),...(token.current?{Authorization:`Bearer ${token.current}`}:{})},body:data===undefined?undefined:JSON.stringify(data),signal:controller.signal});}
    catch{throw Error("Связь прервалась — проверьте интернет и повторите. Ваш выбор остаётся на экране");}
    let result;try{result=await response.json();}catch{throw Error("Сервер временно недоступен — попробуйте ещё раз");}
    return {response,result};}finally{clearTimeout(timeout);}
  },[]);
  const login=useCallback(async(bootstrap=false)=>{const {response,result}=await raw("session",{bootstrap,initData:webapp.current?.initData||"",referral:new URLSearchParams(window.location.search).get("invite")||""});if(!response.ok)throw Error(result.error);token.current=result.session;if(bootstrap&&result.state&&alive.current){clock.current=Date.now();setS(result.state);}},[raw]);
  const api:API=useCallback(async(path:string,data?:unknown)=>{let {response,result}=await raw(path,data).catch(async e=>{if(data!==undefined)throw e;await new Promise(r=>setTimeout(r,350));return raw(path);});if(response.status===401){session.current??=login().finally(()=>session.current=null);await session.current;({response,result}=await raw(path,data));}if(!response.ok)throw Error(result.error||"Не удалось выполнить действие");if(data!==undefined&&(path==='reward'||path==='daily'))window.dispatchEvent(new CustomEvent('bv:reward-earned'));return result;},[raw,login]);
  const stateRequest=useRef(0);const refresh=useCallback(async()=>{const seq=++stateRequest.current;const state=await api<State>("state");if(alive.current&&seq===stateRequest.current){clock.current=Date.now();setS(state);}},[api]);
  useEffect(()=>{if(!s?.adminExpires)return;const timer=setTimeout(()=>{void refresh().catch(()=>setNotice('Сеанс истёк. Откройте приложение заново'));},Math.max(100,s.adminExpires-s.serverTime+100));return()=>clearTimeout(timer);},[s?.adminExpires,s?.serverTime,refresh]);
  useEffect(()=>{if(!s?.user.id)return;let active=false;const update=()=>{if(active||document.visibilityState!=='visible'||Date.now()-clock.current<5000)return;active=true;void refresh().catch(()=>{}).finally(()=>{active=false;});};const timer=setInterval(update,s.matches.some(m=>m.status==='upcoming'&&Math.abs(Date.parse(m.kickoff)-s.serverTime)<4*3600000)?60000:240000);window.addEventListener('online',update);document.addEventListener('visibilitychange',update);window.addEventListener('focus',update);return()=>{clearInterval(timer);window.removeEventListener('online',update);document.removeEventListener('visibilitychange',update);window.removeEventListener('focus',update);};},[s,refresh]);
  useEffect(()=>{try{setWide(localStorage.getItem("bv-layout")==="wide");}catch{}},[]);
  useEffect(()=>{alive.current=true;let cancelled=false;void(async()=>{
    try{setFailure("");await Promise.resolve();if(cancelled)return;if(!(["localhost","127.0.0.1"].includes(location.hostname)&&!location.hash))await loadTelegramSdk();if(cancelled)return;webapp.current=(window as typeof window&{Telegram?:{WebApp:WebApp}}).Telegram?.WebApp||null;webapp.current?.ready?.();webapp.current?.expand?.();webapp.current?.setHeaderColor?.("#121b2a");await login(true);}
    catch(error){if(!cancelled)setFailure((error as Error).message);}
  })();return()=>{cancelled=true;alive.current=false;};},[login,refresh,retry]);
  useEffect(()=>{const back=()=>{const prize=document.querySelector<HTMLDialogElement>('dialog.bv-unseal[open]');if(prize){prize.close();return}if(menu.current?.open){menu.current.close();return;}if(document.querySelector('.tg-save-dialog,.tg-motion-dialog')){window.dispatchEvent(new Event('bv:close-card'));return;}const dialog=document.querySelector<HTMLDialogElement>('dialog.bv-picker[open]');if(dialog){dialog.close();return}if(within){exitPanel();return}if(pathname==="/city"&&!window.dispatchEvent(new Event("bv:city-back",{cancelable:true})))return;if(search?.get("fromCity")==="1"){router.push(search.get("hall")==="1"?"/city?hall=1":search.get('room')?'/city?room='+encodeURIComponent(search.get('room')!):"/city");return;}router.push(matchReturn||(pathname.startsWith("/matches/")?"/matches":"/"));};const button=webapp.current?.BackButton;if(pathname==="/")button?.hide();else button?.show();button?.onClick(back);return()=>button?.offClick(back);},[pathname,router,s?.user.id,matchReturn,search]);
  useEffect(()=>{if(!notice)return;const timeout=setTimeout(()=>setNotice(""),6500);return()=>clearTimeout(timeout);},[notice]);
  const run=async(work:()=>Promise<void>)=>{if(locks.current.has(scope))return;locks.current.add(scope);setPending([...locks.current]);try{await work();}catch(error){setNotice(noticeText((error as Error).message));}finally{locks.current.delete(scope);if(alive.current)setPending([...locks.current]);}};
  const notify=(text:string)=>setNotice(noticeText(text));
  const writes=useRef(new Set<string>());
  const save=async(kind:string,m:Game,data:Choice)=>{
    const key=m.id+":"+kind;
    if(writes.current.has(key))throw Error("Этот выбор ещё сохраняется");
    writes.current.add(key);
    try{await saveEntry(kind,m,data);}finally{writes.current.delete(key);}
  };
  const saveEntry=async(kind:string,m:Game,data:Choice)=>{let accepted:Choice;
    try{accepted=(await api<{result:Choice}>("entry",{kind,matchId:m.id,data})).result;}
    catch(error){
      if(!/Связь|временно недоступен|ответ сервера/i.test((error as Error).message))throw error;
      const found=await api<Choice|null>('saved-entry?matchId='+encodeURIComponent(m.id)+'&kind='+encodeURIComponent(kind)).catch(()=>null);
      const canonical=(x:any):any=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
      if(!found||!Object.keys(found).length||!Object.keys(found).every(k=>JSON.stringify(canonical((found as any)[k]))===JSON.stringify(canonical((data as any)[k]))))throw Error("Не удалось подтвердить сохранение. Выбор остался на устройстве. Повторите сохранение, когда появится связь.");
      accepted=found;
    }
    stateRequest.current++;
    setS(old=>old?{...old,entries:[...old.entries.filter(e=>e.match_id!==m.id||e.kind!==kind),{kind,match_id:m.id,data:accepted}]}:old);
    window.dispatchEvent(new CustomEvent('bv:submitted',{detail:{kind,id:m.id,data}}));
    void refresh().catch(()=>{});
    notify(({prediction:"Прогноз принят",lineup:"Стартовый состав сохранён",fantasy:"Тройка сохранена",grade:"Оценки игроков сохранены",rating:"Порядок игроков сохранён"} as Record<string,string>)[kind]||"Выбор сохранён");};
  if(!s)return <div className="page-shell tg-boot"><MediaImage src={BARCA_BADGE_PATH!} alt="Барселона" width="64" height="68"/><h1>1899 Barcelona Vision</h1><p>{failure||"Загружаем приложение…"}</p>{failure?<Button onClick={()=>setRetry(n=>n+1)}>Попробовать ещё раз</Button>:null}</div>;
  const now=s.serverTime+Date.now()-clock.current;
  const current={...s,serverTime:now};
  let body:ReactNode;
  if(pathname==="/")body=<HomeView s={current} run={run} busy={busy} api={api} refresh={refresh}/>;
  else if(pathname==="/city")body=null;
  else if(pathname==="/matches")body=<CalendarBrowser s={current}/>;
  else if(pathname.startsWith("/matches/")){const m=s.matches.find(m=>m.id===decodeURIComponent(pathname.split("/")[2]));body=m?<GameView key={m.id} game={m} s={current} save={save} api={api} run={run} refresh={refresh} busy={busy} notify={notify}/>:<Empty title="Матч не найден" text="Выберите игру в календаре"/>;}
  else if(pathname==="/fantasy"){const m=s.matches.find(m=>m.id===(search?.get('match')||s.activeMatch));body=m?<FantasyView key={m.id} s={current} m={m} save={save} run={run} busy={busy} api={api} refresh={refresh} notify={notify}/>:<Empty title="Выберите матч" text="Администратор скоро добавит следующую игру"/>;}
  else if(pathname==="/ratings")body=<GradesView s={current} api={api} save={save} run={run} busy={busy} notify={notify}/>;
  else if(pathname==="/fan-zone"&&search?.get("tab")==="club")body=<ClubGames s={current} api={api} run={run} refresh={refresh} busy={busy}/>;
  else if(pathname==="/fan-zone")body=<FanZone s={current} api={api} run={run} refresh={refresh} busy={busy} notify={notify}/>;
  else if(pathname==="/club")body=<ClubLab s={current} api={api} refresh={refresh} notify={notify} tab={search?.get("tab")||"index"} matchId={search?.get("match")||undefined}/>;
  else if(pathname==="/community")body=<SupportersHub key={search?.get("tab")||"voice"} s={current} api={api} tab={search?.get("tab")||"voice"}/>;
  else if(pathname==="/journey")body=<JourneyView s={current} api={api} notify={notify}/>;
  else if(pathname==="/leaderboards")body=<LeagueView key={search?.get("kind")||"prediction"} initialKind={search?.get("kind")||"prediction"} s={current} api={api}/>;
  else if(pathname==="/profile"||pathname==="/shop")body=<div className="bv-profile-flow"><CollectionProfile s={current} shopOnly={pathname==="/shop"} api={api} run={run} refresh={refresh} busy={busy} notify={notify}/>{pathname==="/profile"?<><SeasonStats s={current}/><FanInsights s={current}/></>:null}</div>;
  else if(pathname==="/admin")body=(s.adminOwner||s.local)?s.admin?<><AdminView s={current} api={api} refresh={refresh} run={run} busy={busy} notify={notify}/><SupporterAdmin api={api}/><AdminAccessControls api={api} refresh={refresh} owner={s.adminOwner} expires={s.adminExpires}/></>:<AdminUnlock api={api} refresh={refresh} owner={s.adminOwner}/>:<Panel><p>Страница недоступна</p><Link href="/">На главную</Link></Panel>;
  else body=<Empty title="Раздел пока скрыт" text="В мини-приложении доступны основные интерактивы"/>;
  if(room)return <DraftContext.Provider value={api}><div data-city-session={room} data-panel={within}>
   <CardSaveDialog api={api} pathname={pathname}/><MotionDialog api={api}/><RewardFeedback s={s} api={api} refresh={refresh}/>
   <EuropeanHall key={current.user.id+':'+room+':'+(search?.get('visit')||'')} room={room==="hall"?"":room} s={current} api={api} refresh={refresh} covered={within}
    enter={(url:string)=>{window.history.pushState(null,'',url.startsWith('/city?')?assetPath(url):inRoom(assetPath(url),room))}}/>
   {within&&<div key={pathname+search?.get("tab")} className="bv-in-city tg-platform page-shell tg-compact" data-scoreboard={room==="stadium"&&search?.get("board")==="1"&&pathname.startsWith("/matches/")} role="region" aria-label={rooms3D[room]}>
     <div className="bv-city-return"><button onClick={exitPanel}>← {rooms3D[room]}</button><Link data-leave-city="true" href="/">Главная</Link></div>
     <main>{body}</main>
   </div>}
   {notice&&<div className="tg-toast" role="status">{notice}<button onClick={()=>setNotice("")}>Закрыть</button></div>}
  </div></DraftContext.Provider>;
  const nav=[{href:"/",label:"Главная",icon:Home},{href:"/matches",label:"Матчи",icon:CalendarDays},{href:"/fantasy",label:"Фэнтези",icon:Crown},{href:"/profile",label:"Профиль",icon:UserRound}];
  return <DraftContext.Provider value={api}><><MotionDialog api={api}/><RewardFeedback s={s} api={api} refresh={refresh}/><CardSaveDialog api={api} pathname={pathname}/><div data-bv-export-style={s.extras?.decor?.style||"classic"} className={`page-shell tg-platform ${wide?"tg-wide":"tg-compact"}`}><header className="site-header tg-header"><Link href="/" className="tg-brand"><MediaImage src={BARCA_BADGE_PATH!} alt="" width="44" height="48"/><span>1899 <strong>Barcelona Vision</strong></span></Link>{s.adminOwner||s.local&&s.admin?<Link className="tg-admin-link" href="/admin">Админка</Link>:null}<Link className="tg-wallet" href="/profile"><MediaImage className="bv-coin" src={assetPath("/telegram/identity-v2/coin.webp")} width="34" height="34" alt=""/><span><CoinCount key={s.user.id} balance={s.user.balance}/><small>монет</small></span></Link><button className="tg-view-toggle" aria-label={wide?"Включить компактный вид":"Включить широкий вид"} aria-pressed={wide} onClick={()=>{setWide(!wide);try{localStorage.setItem("bv-layout",wide?"compact":"wide");}catch{}}}>{wide?"Компактно":"Шире"}</button></header>{s.local?<p className="tg-local">Предпросмотр · профиль Telegram появится при входе через бота {s.admin?<Link href="/admin">Управление</Link>:null}</p>:null}<main key={pathname}>{search?.get("fromCity")==="1"?<Link href={search?.get("room")?"/city?room="+encodeURIComponent(search.get("room")!):search?.get("hall")==="1"?"/city?hall=1":"/city"} className="tg-back">← Вернуться в город</Link>:null}{matchReturn?<Link className="tg-back tg-match-return" href={matchReturn}><ArrowLeft size={17}/>{returnTab==="lineup"?"Назад к составу":"Назад к матчу"}</Link>:null}{offline?<p role="status" className="bv-offline">Нет связи. Когда сеть вернётся, проверьте черновик и нажмите «Сохранить».</p>:null}{body}</main>{s.adminOwner&&s.admin&&!s.local?<Link className="tg-admin-link" href="/admin">Управление</Link>:null}</div><nav className="bottom-nav tg-nav" aria-label="Основная навигация">{nav.map(item=><Link key={item.href} href={item.href} aria-current={pathname===item.href?"page":undefined} className={`nav-item ${pathname===item.href?"nav-item-active":"nav-item-idle"}`}><item.icon size={20}/>{item.label}</Link>)}<button className="nav-item nav-item-idle" aria-haspopup="dialog" onClick={()=>menu.current?.showModal()}><Ellipsis size={20}/>Ещё</button></nav>
  <dialog ref={menu} className="tg-more" aria-labelledby="tg-more-title" onClick={event=>{if(event.target===event.currentTarget)menu.current?.close();}}>
    <div className="tg-more-content"><header><h2 id="tg-more-title">Все разделы</h2><button autoFocus aria-label="Закрыть меню" onClick={()=>menu.current?.close()}><X size={22}/></button></header>
    {[
      ["Матчи и игры",[["/matches","Календарь"],["/fan-zone?tab=friends","Лиги друзей"],["/club?tab=author","Выбор автора"],["/fantasy","Фэнтези"],["/ratings","Оценки игроков"],["/leaderboards","Лига"],["/fan-zone","Мини-прогнозы и разбор"]]],
      ["Клуб",[["/club?tab=career","Моя карьера"],["/club?tab=lab","Лаборатория"],["/club?tab=stories","Пересечения"],["/club?tab=cabinet","Мой музей"],["/club?tab=transfers","Трансферы"],["/club?tab=tactics","Тактическая доска"],["/club?tab=academy","Академия и аренды"],["/club?tab=rotation","План ротации"],["/club?tab=museum","Музей Барсы"],["/club?tab=tournaments","Ваш выбор"],["/club?tab=quiz","Узнай Барсу"],["/community","Сообщество"],["/fan-zone?tab=club","Игры клуба"]]],
      ["Личное",[["/profile","Профиль"],["/club?tab=album","Мой альбом"],["/club?tab=history","Моя история с Барсой"],["/club?tab=issue","Мой выпуск к матчу"],["/journey","Путь болельщика"],["/shop","Магазин"]]],
    ].map(([label,links])=><details className="bv-menu-group" name="bv-navigation" key={String(label)}><summary><span>{label as string}<small>{label==='Матчи и игры'?'Календарь, прогнозы, оценки и лига':label==='Клуб'?'Трансферы, академия и сообщество':'Коллекция, достижения и история'}</small></span><ChevronDown className="bv-menu-chevron" size={20} aria-hidden/></summary><div>{(links as string[][]).map(([href,name])=><Link key={href} href={href} onClick={()=>menu.current?.close()}>{name}<ArrowRight size={16}/></Link>)}</div></details>)}</div>
  </dialog>{notice?<div className="tg-toast" role="status">{notice}<button aria-label="Закрыть уведомление" onClick={()=>setNotice("")}><X size={18}/></button></div>:null}</></DraftContext.Provider>;
}

function Empty({title:label,text}:{title:string;text:string}){return <Panel><Heading title={label} text={text}/><Button asChild variant="outline"><Link href="/matches">Открыть календарь</Link></Button></Panel>;}
function LazyPanel({title,children}:{title:string;children:ReactNode}){
  const [opened,setOpened]=useState(false);
  return <details className="bv-fold" onToggle={e=>{if(e.currentTarget.open)setOpened(true);}}><summary>{title}</summary>{opened?children:null}</details>;
}
function HomeView({s,run,busy,api,refresh}:{s:State;run:(fn:()=>Promise<void>)=>void;busy:boolean;api:API;refresh:()=>Promise<void>}){
  const m=s.matches.find(m=>m.id===s.activeMatch),last=s.matches.find(m=>m.id===s.ratingMatch);
  const [expanded,expand]=useState(false);
  useEffect(()=>{
   function anchor(){
    if(['#daily-progress','#daily-quiz'].includes(location.hash)){
     expand(true);
     requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}))
    }
   }
   anchor();window.addEventListener('hashchange',anchor);return()=>window.removeEventListener('hashchange',anchor)
  },[]);
  return <div className="tg-stack bv-start"><DayPanel s={s} api={api} photo={assetPath(lineupMedia.sections.home)}/>
  <FanHome s={s} api={api} refresh={refresh}/>
  <nav className="bv-hops" aria-label="У болельщиков"><Link href="/fan-zone?tab=friends">Лиги друзей</Link><Link href="/city" prefetch={false}>В город</Link><Link href="/club?tab=cabinet">Мой музей</Link></nav>
  <details className="bv-more-home" open={expanded} onToggle={e=>expand(e.currentTarget.open)}><summary>Ещё на трибуне · игры, бонусы и клуб</summary>{expanded&&<div className="tg-stack"><LazyPanel title="Мой матч и вызов автору"><MatchHub s={s}/></LazyPanel><LazyPanel title="Афиша и памятка болельщика"><Card className="hero-panel tg-home-hero border-0"><div className="tg-home-team"><MediaImage src={assetPath(lineupMedia.sections.home)} width="1200" height="978" alt="Команда «Барселоны» перед матчем" fetchPriority="high"/></div><CardContent className="tg-home-copy"><h1>Барселона.<br/>Прогнозы болельщиков</h1><p>Выберите стартовый состав, дайте прогноз и соберите фэнтези-тройку к следующему матчу</p>{m?<><div className="tg-fixture"><MatchTicket game={m}/><MatchMeta game={m}/><Button variant="outline" onClick={()=>openMotion({mode:"ticket",title:"СЛЕДУЮЩИЙ МАТЧ",match:title(m),subtitle:date(m),detail:m.competition,stamp:"BARCELONA VISION",item:"/telegram/souvenirs/ticket-thumb.webp"})}>Афиша матча</Button></div><div className="tg-editor-actions"><Button asChild><Link href={`/matches/${m.id}`}>{isOpen(m,s)?"Прогноз счёта":"Открыть матч"}<ArrowRight size={18}/></Link></Button><Button asChild variant="outline"><Link href={`/matches/${m.id}?tab=lineup`}>Собрать состав<ArrowRight size={18}/></Link></Button></div></>:<Link href="/matches">Открыть календарь</Link>}</CardContent></Card>
    </LazyPanel><Link className="bv-club-entry" prefetch={false} href="/city"><strong>Войти в город →</strong><span>Карта Барселоны и прогулка по клубному кварталу</span></Link><HomeShortcuts id={s.user.id}/><Link className="bv-club-entry" href="/club"><strong>Клуб →</strong><span>Трансферы, тактическая доска, академия, турниры и музей</span></Link><SupporterLinks/><Button asChild variant="outline"><Link href="/fan-zone?tab=club">Кубок Блауграны и общие задания<ArrowRight size={18}/></Link></Button><FanEntry s={s}/><div id="daily-progress"><HomeProgress s={s} busy={busy} claim={key=>run(async()=>{await api("reward",{key});await refresh();})}/></div><div id="daily-quiz"><DailyQuiz quiz={s.quiz} api={api} run={run} refresh={refresh} busy={busy}/></div><LazyPanel title="Все действия перед матчем"><div className="tg-actions-gallery">{[{href:m?`/matches/${m.id}?tab=lineup`:"/matches",art:"matches" as const,label:"Собрать состав",text:"Выберите 11 игроков и расставьте их на поле"},{href:m?`/matches/${m.id}`:"/matches",art:"prediction" as const,label:"Прогноз счёта",text:"Выберите исход и точный счёт"},{href:"/fantasy",art:"fantasy" as const,label:"Фэнтези-тройка",text:"Вратарь или защитник, полузащитник, нападающий и капитан ×2"},{href:"/ratings",art:"analytics" as const,label:"Оценить игроков",text:last?title(last):"После матча — оценки игроков с шагом 0,5"}].map(item=><Link key={item.href} className="tg-action-art" href={item.href}><span className="tg-action-media">{item.art==="analytics"?<MediaImage src={assetPath("/season-2026/raphinha.webp")} className="tg-action-image" alt="" width="512" height="485"/>:<SectionArtwork id={item.art} className="tg-action-image"/>}</span><div><h3>{item.label}</h3><p>{item.text}</p></div><ArrowRight size={20}/></Link>)}</div>
    </LazyPanel><div className="tg-return"><div><h3>Заходите каждый день</h3><p>10 монет на коллекцию и игровые прогнозы</p></div><Button disabled={busy||!s.dailyAvailable} onClick={()=>run(async()=>{await api("daily",{});await refresh();})}>{s.dailyAvailable?"Забрать 10 монет":"Бонус получен"}</Button></div>
    <Link href="/leaderboards" className="tg-league-promo"><Trophy size={30}/><div><h2>Лига болельщиков</h2><p>Чей прогноз точнее? Сравните результаты после матча</p></div><ArrowRight size={22}/></Link></div>}</details>
  </div>;
}

const matchTabs=["wager","lineup","prediction","grade","rating","espn"];
const safelyMatchId=(id:string)=>/^[a-zA-Z0-9_-]{1,100}$/.test(id);

function GameView({game:m,s,save,api,run,refresh,busy,notify}:{game:Game;s:State;save:(kind:string,m:Game,d:Choice)=>Promise<void>;api:API;run:(fn:()=>Promise<void>)=>void;refresh:()=>Promise<void>;busy:boolean;notify:(text:string)=>void}){
  const router=useRouter(),search=useSearchParams();
  const requested=search?.get("tab");
  const hasReport=m.status==="finished"&&s.entries.some(e=>e.match_id===m.id&&["lineup","fantasy","prediction"].includes(e.kind));
  const tab=requested&&(matchTabs.includes(requested)||(m.status==='finished'&&requested==='recap'))?requested:m.status==="finished"?(hasReport?'recap':'grade'):Date.parse(m.kickoff)<=s.serverTime?"espn":"prediction";
  const setTab=(next:string)=>search?.get('walk')?window.history.replaceState(null,"",inRoom(assetPath('/matches/'+encodeURIComponent(m.id)+'?tab='+next),search.get('walk')!)):router.replace(`/matches/${encodeURIComponent(m.id)}?tab=${next}`,{scroll:false});
  useEffect(()=>{
    if(tab!=="lineup"||location.hash)return;
    const frame=requestAnimationFrame(()=>{
      const editor=document.querySelector<HTMLElement>(".bv-lineup-editor");
      if(editor&&!editor.closest(".bv-in-city")&&editor.getBoundingClientRect().top>window.innerHeight*.29)
        (editor.querySelector(".bv-pick-top")||editor).scrollIntoView({block:"start",behavior:"instant"});
    });
    return ()=>cancelAnimationFrame(frame);
  },[tab,m.id]);
  const matchQuery=`match=${encodeURIComponent(m.id)}&fromTab=${tab}`;
  const [availability,setAvailability]=useState<{match:string;rows:import("./match-preparation").PlayerAvailability[]}>({match:"",rows:[]});
  const receiveAvailability=useCallback((match:string,rows:import("./match-preparation").PlayerAvailability[])=>setAvailability({match,rows}),[]);
  const [lineupDraft,setLineupDraft,lineupDraftState]=useChoice(s,m,"lineup");
  const players:MatchPlayer[]=s.players.filter(p=>p.active!==false&&(!m.pool?.length||m.pool.includes(p.id))).map(p=>({id:p.id,match_id:m.id,player_id:p.id,player_name:p.name,position:p.position,player_number:p.number??null,created_at:""}));
  const saved=s.entries.find(e=>e.match_id===m.id&&e.kind==="lineup");
  const record=useMemo(()=>toLineup(s.user.id,m.id,lineupDraft),[JSON.stringify(lineupDraft),s.user.id,m.id]);
  const match:Match={id:m.id,home_team:m.home,away_team:m.away,competition:m.competition,venue:m.venue,kickoff_at:m.kickoff,home_score:m.homeScore,away_score:m.awayScore,status:m.status==="upcoming"?"upcoming":"finished",created_at:""};
  const finished=m.status==='finished',live=!finished&&Date.parse(m.kickoff)<=s.serverTime;
  const receipt=s.wagers.find(w=>w.match_id===m.id);
  const options=[["prediction","Прогноз"],["lineup","Состав"],["grade","Оценки"],["rating","Рейтинг"],["espn","Статистика"]];
  if(finished)options.unshift(['recap','Итоги']);
  const main=finished?['recap','grade','rating']:live?['espn','lineup','prediction']:['prediction','lineup'];
  const tabs=options.filter(([id])=>main.includes(id)||id===tab);
  if(tab==="prediction"&&search?.get("walk")==="stadium"&&search.get("board")==="1"&&isOpen(m,s))
    return <PredictionView m={m} s={s} save={save} run={run} busy={busy} api={api} refresh={refresh} notify={notify}/>;
  return <div className="tg-stack bv-game" data-field={tab==="lineup"}><Link className="tg-back" href="/matches"><ArrowLeft size={17}/>Календарь</Link><section className="bv-program"><small>{finished?'После матча':live?'Матч-центр':'До матча'}</small><Heading title={title(m)}/>
  {finished&&<strong>{m.homeScore} — {m.awayScore}</strong>}
  <MatchMeta game={m}/></section>
  <MatchPulse s={s} m={m} api={api}/>
  {tab!=="lineup"&&tab!=="prediction"&&<TicketHint s={s} game={m}/>}
  {finished&&m.settledAt&&s.entries.some(e=>e.match_id===m.id)&&<Link className="bv-club-entry" href={'/journey?match='+m.id}>Мои итоги и награды →</Link>}
  <nav className="bv-game-nav bv-match-tabs" aria-label="Разделы матча">{tabs.map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}{s.entries.some(e=>e.match_id===m.id&&e.kind===id)?' ✓':''}</button>)}<Link href={'/fantasy?match='+m.id}>Фэнтези{s.entries.some(e=>e.match_id===m.id&&e.kind==='fantasy')?' ✓':''}</Link>{(!finished||receipt||tab==="wager")&&<button aria-pressed={tab==="wager"} onClick={()=>setTab("wager")}>{receipt?"Моя ставка":"Ставка"}</button>}</nav>
  <details className="bv-extra"><summary>Журнал, статистика и материалы{ s.admin?' · Админка':''}</summary><div className="tg-stack">
  <nav className="bv-game-nav">{options.filter(([id])=>!tabs.some(([t])=>t===id)).map(([id,label])=><button key={id} onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');setTab(id)}}>{label}</button>)}</nav>
  {s.admin?<div className="tg-editor-actions"><Button asChild variant="outline"><Link href={`/admin?match=${encodeURIComponent(m.id)}`}>Редактировать матч</Link></Button>{m.status==="upcoming"&&!m.reviewed?<Button disabled={busy} onClick={()=>run(async()=>{await api("admin/publish-match",{matchId:m.id});await refresh();notify("Матч опубликован");})}>Открыть прогнозы на матч</Button>:null}</div>:null}<div className="tg-fixture-badges"><ClubBadge name={m.home} size={76}/><span>—</span><ClubBadge name={m.away} size={76}/></div><Link className="bv-club-entry" href={"/club?tab=journal&match="+encodeURIComponent(m.id)}>Журнал матча · соперник и истории →</Link>{!m.reviewed&&m.status==="upcoming"?<p className="tg-note">Прогнозы пока закрыты: автор ещё не опубликовал этот матч. Собрать и скачать карточку можно уже сейчас</p>:null}<details className="tg-match-extras"><summary>Материалы к матчу</summary><div><MatchDossierLink matchId={m.id} returnTab={tab}/><Button asChild variant="outline"><Link href={`/fan-zone?${matchQuery}`}>Мини-прогнозы и разбор<ArrowRight size={18}/></Link></Button><Button asChild variant="outline"><Link href={`/club?tab=issue&${matchQuery}`}>Собрать мой выпуск<ArrowRight size={18}/></Link></Button></div></details><MatchWorkbench onAvailability={receiveAvailability} s={s} m={m} api={api}/></div></details>
  {!m.reviewed&&!finished&&<p className="tg-note">Приём закрыт. Можно подготовить карточку.</p>}{tab==="recap"?<MatchRecap key={m.id} s={s} m={m}/>:tab==="espn"?<EspnStats key={m.id} game={m} s={s} api={api}/>:tab==="lineup"?<><DraftStatus draft={lineupDraftState}/><LineupSelector availability={availability.match===m.id?availability.rows:[]} match={match} players={players} initialLineup={record} initialIsDraft={lineupDraftState.status!=="Выбор сохранён"} onDraft={(ids,layout)=>setLineupDraft({...lineupDraft,ids,positions:Object.fromEntries(layout.map(p=>[p.player_id,{x:p.x,y:p.y}]))})} userId={s.user.id} backendEnabled saveAllowed={isOpen(m,s)} onSave={async(ids,layout)=>{const d={ids,positions:Object.fromEntries(layout.map(p=>[p.player_id,{x:p.x,y:p.y}]))};await save("lineup",m,d);return toLineup(s.user.id,m.id,d);}}/><ContinueMatch s={s} m={m} kind="lineup"/><AuthorPanel kind="lineup" m={m} s={s} api={api} run={run} refresh={refresh} busy={busy}/></>:tab==="wager"?<WagerPanel key={m.id} m={m} s={s} choice={s.entries.find(e=>e.match_id===m.id&&e.kind==="prediction")?.data||{}} api={api} run={run} refresh={refresh} busy={busy}/>:tab==="prediction"?<PredictionView m={m} s={s} save={save} run={run} busy={busy} api={api} refresh={refresh} notify={notify}/>:tab==="rating"?<RankingEditor key={m.id} m={m} s={s} save={save} run={run} busy={busy} notify={notify}/>:<GradesEditor key={m.id} m={m} s={s} api={api} save={save} run={run} busy={busy} notify={notify}/>}</div>;
}
function toLineup(user:string,match:string,d:Choice):LineupPredictionRecord{return {id:`tg-${user}-${match}`,user_id:user,match_id:match,selected_player_ids:d.ids||[],player_layout:Object.entries(d.positions||{}).map(([player_id,p])=>({player_id,...p})),created_at:new Date().toISOString(),updated_at:new Date().toISOString()};}

async function downloadCard(kind:string,m:Game,d:Choice,players:Player[],market?:{prices:Record<string,number>;budget:number}){
  const exporterPath=assetPath("/telegram/export.js?v=matchday-print-1");
  const limit=<T,>(job:Promise<T>)=>Promise.race([job,new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("Не удалось подготовить PNG. Повторите загрузку.")),18000))]);
  const module=await limit(import(/* webpackIgnore: true */ exporterPath));
  const blob:Blob=await limit<Blob>(module.exportCard(kind,m,market?{...d,...market}:d,players.map(p=>({...p,image:getPlayerAvatarPath(p.name,p.image)||p.image}))));
  await showPng(blob,`barcelona-vision-${kind}-${m.id}-${Date.now()}.png`);
}
function EditorActions({label,ready,open,busy,onSave,onDownload}:{label:string;ready:boolean;open:boolean;busy:boolean;onSave:()=>void;onDownload:()=>void}){return <div className="tg-editor-actions"><Button disabled={busy||!ready||!open} onClick={onSave}>{busy?"Сохраняем…":open?label:"Приём закрыт"}</Button><Button variant="outline" disabled={busy||!ready} onClick={onDownload}><Download size={18}/>Скачать карточку</Button></div>;}
function PredictionView({m,s,save,run,busy,api,refresh,notify}:{m:Game;s:State;save:(k:string,m:Game,d:Choice)=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;api:API;refresh:()=>Promise<void>;notify:(text:string)=>void}){
  const [d,setD,draft]=useChoice(s,m,"prediction"),[exporting,setExporting]=useState(false);
  const setScore=(key:"homeScore"|"awayScore",value:string)=>{if(value!==""&&!/^\d+$/.test(value))return;setD({...d,[key]:value===""?undefined:Math.min(20,Number(value))});};
  const scoreReady=Number.isInteger(d.homeScore)&&Number.isInteger(d.awayScore);
  const query=useSearchParams(),board=query?.get("board")==="1";
  const stakeUrl="/matches/"+m.id+"?tab=wager";
  if(board&&isOpen(m,s)){
    const saved=s.entries.find(e=>e.match_id===m.id&&e.kind==="prediction")?.data;
    const same=!!saved&&saved.homeScore===d.homeScore&&saved.awayScore===d.awayScore;
    return <section className="bv-counter">
      <h2>Табло · ваш прогноз</h2>
      <div>{(["homeScore","awayScore"] as const).map(key=>{
        const club=key==="homeScore"?m.home:m.away,goals=d[key];
        return <div key={key}><strong>{club}</strong><div>
          <button aria-label={"Минус гол · "+club} disabled={busy||!goals} onClick={()=>setScore(key,String(Math.max(0,(goals??0)-1)))}>−</button>
          <output aria-label={club}>{goals??0}</output>
          <button aria-label={"Плюс гол · "+club} disabled={busy||goals===20} onClick={()=>setScore(key,String((goals??0)+1))}>+</button>
        </div></div>
      })}</div>
      <Button disabled={busy||same} onClick={()=>run(()=>save("prediction",m,{...d,homeScore:d.homeScore??0,awayScore:d.awayScore??0}))}>{same?"Прогноз принят":"Отправить прогноз · "+(d.homeScore??0)+" : "+(d.awayScore??0)}</Button>
      {same?<ContinueMatch s={s} m={m} kind="prediction"/>:<DraftStatus draft={draft}/>}
      <Link className="bv-stake-link" href={stakeUrl}>{s.wagers.some(w=>w.match_id===m.id)?"Моя ставка":"Ставка на монеты"} →</Link>
      <Link href={"/matches/"+m.id+"?tab=prediction"}>Все действия матча →</Link>
    </section>
  }
  return <><Panel className="bv-score-card"><Heading title="Ваш прогноз на матч"/><div className="tg-score"><label>{m.home}<input aria-label={`Голы: ${m.home}`} type="text" pattern="[0-9]*" maxLength={2} inputMode="numeric" autoComplete="off" onFocus={e=>e.currentTarget.select()} value={d.homeScore??""} onChange={e=>setScore("homeScore",e.target.value)}/></label><span>:</span><label>{m.away}<input aria-label={`Голы: ${m.away}`} type="text" pattern="[0-9]*" maxLength={2} inputMode="numeric" autoComplete="off" onFocus={e=>e.currentTarget.select()} value={d.awayScore??""} onChange={e=>setScore("awayScore",e.target.value)}/></label></div><EditorActions label="Отправить прогноз" ready={scoreReady} open={isOpen(m,s)} busy={busy||exporting} onSave={()=>run(()=>save("prediction",m,d))} onDownload={()=>{setExporting(true);downloadCard("prediction",m,d,s.players).catch(e=>notify(e.message)).finally(()=>setExporting(false));}}/><ContinueMatch s={s} m={m} kind="prediction"/><DraftStatus draft={draft}/><p className="tg-note">Точный счёт — 30 очков в лиге, верный исход — 10. В карточке остаётся подпись канала</p></Panel><TicketHint s={s} game={m}/><Link className="bv-stake-link" href={stakeUrl}>Игровые ставки на матч →</Link><AuthorPanel kind="prediction" m={m} s={s} api={api} run={run} refresh={refresh} busy={busy}/></>;
}
function ContinueMatch({s,m,kind}:{s:State;m:Game;kind:string}){
 const done=(k:string)=>s.entries.some(e=>e.match_id===m.id&&e.kind===k);
 if(!done(kind)||!isOpen(m,s))return null;
 const target=!done("prediction")?["Дать прогноз","/matches/"+m.id+"?tab=prediction"]:
 !done("lineup")?["Собрать состав","/matches/"+m.id+"?tab=lineup"]:
 !done("fantasy")?["Выбрать тройку","/fantasy?match="+m.id]:
 s.hub&&!s.hub.star&&(s.hub.first||s.hub.eligible||s.career.level>=2)?["Выбрать первого игрока","/club?tab=career#first-star"]:
 ["К моей трибуне","/"];
 return <Link className="bv-continue" href={target[1]}><span>✓ {["prediction","lineup","fantasy"].filter(done).length} из 3 принято</span><strong>{target[0]} →</strong></Link>
}
function FantasyView({s,m,save,run,busy,api,refresh,notify}:{s:State;m:Game;save:(k:string,m:Game,d:Choice)=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;api:API;refresh:()=>Promise<void>;notify:(text:string)=>void}){
  const drawer=useRef<HTMLDialogElement>(null);
  const [showForm,toggleForm]=useState(false);
  const sample=s.matches.filter(g=>g.status==='finished'&&g.reviewed&&g.settledAt&&Date.parse(g.kickoff)<Date.parse(m.kickoff)&&Object.keys(g.stats||{}).length).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff)).slice(0,5);
  function form(id:string){
    const values=sample.map(g=>fantasyBreakdown(g.stats?.[id])?.base);
    const played=values.filter((v):v is number=>typeof v==='number');
    return <small className="bv-pick-form">{played.length?values.map(v=>v??'—').join(' · ')+'  /  среднее '+(played.reduce((a,b)=>a+b,0)/played.length).toFixed(1).replace('.',','):'Нет выходов с данными'}</small>
  }
  const [d,setD,draft]=useChoice(s,m,"fantasy"),[role,setRole]=useState("DF"),[exporting,setExporting]=useState(false);
  const rotation=s.fantasyMeta?.restrictions.find((r:any)=>r.matchId===m.id),blocked=[...(rotation?.previousIds||[]),...(rotation?.nextIds||[])],previous=s.matches.find(x=>x.id===rotation?.previousMatch),saved=s.entries.find(e=>e.match_id===m.id&&e.kind==='fantasy')?.data,unchanged=JSON.stringify(d.ids)===JSON.stringify(saved?.ids)&&d.captain===saved?.captain,restricted=(d.ids||[]).some(id=>blocked.includes(id));
  const market=s.fantasyMeta?.markets?.find((q:any)=>q.matchId===m.id),budget=market?.budget??1000,price=(p:Player)=>market?.prices?.[p.id]??Math.round(p.fantasyCost*100/3);
  const selected=(d.ids||[]).map(id=>s.players.find(p=>p.id===id)).filter((p):p is Player=>!!p),cost=selected.reduce((n,p)=>n+price(p),0),ready=(cost<=budget||unchanged)&&selected.length===3&&selected.some(p=>p.id===d.captain)&&(!restricted||unchanged);
  const group=(position:string)=>position==="GK"||position==="DF"?"defence":position;
  const replacing=selected.find(p=>group(p.position)===group(role));
  const choose=(p:Player)=>{const ids=selected.filter(x=>group(x.position)!==group(p.position)).map(x=>x.id).concat(p.id);setD({...d,ids,captain:ids.includes(d.captain||"")?d.captain:""});const next=["DF","MF","FW"].find(position=>!ids.some(id=>group(s.players.find(x=>x.id===id)?.position||"")===group(position)));if(next)setRole(next);};
  return <div className="tg-stack bv-fantasy-flow"><Card className="hero-panel border-0 bv-fantasy-intro"><MediaImage className="bv-fantasy-photo" src={assetPath(lineupMedia.sections.fantasy)} width="418" height="418" alt="Игроки Барселоны"/><CardContent className="bv-match-compact"><h2>{saved?"Ваша тройка на матч":"Соберите тройку"}</h2><p>{title(m)}</p><small>Три позиции · капитан получает ×2</small></CardContent></Card><FantasyResult s={s} m={m}/><Panel><DraftStatus draft={draft}/><div className="tg-budget"><h3>Ваша тройка</h3><strong>{cost} из {budget} кредитов</strong></div><div className="tg-fantasy-slots">{(["DF","MF","FW"] as const).map(position=>{const p=selected.find(p=>group(p.position)===group(position));return <button key={position} className={p?"is-filled":""} aria-pressed={group(role)===group(position)} disabled={!isOpen(m,s)} onClick={()=>{setRole(p?.position||position);drawer.current?.showModal();drawer.current?.scrollTo(0,0)}}>
  <span className="bv-trio-portrait" aria-hidden="true">
    {p?<Avatar p={p}/>:<MediaImage className="tg-avatar" src={assetPath(fantasyExamples[position])} width="44" height="44" alt=""/>}
  </span>
  <span className="bv-trio-label"><small>{p?POSITION_NAMES[p.position]:position==="DF"?"Вратарь или защитник":POSITION_NAMES[position]}</small><strong>{p?.name||"Выбрать игрока"}</strong>{p?<small>Стоимость: {price(p)}{d.captain===p.id?" · капитан ×2":""}</small>:null}</span></button>;})}</div>{rotation?.previousIds?.length?<div className="tg-fantasy-rotation"><h3>Игроки пропускают один матч</h3><p>На предыдущий матч{previous?` (${title(previous)})`:''} вы выбрали: {rotation.previousIds.map((id:string)=>s.players.find(p=>p.id===id)?.name).join(', ')}. В этой игре они недоступны, через матч снова можно.</p>{restricted&&unchanged?<p>Ваш ранее принятый вариант сохранён. Если меняете его, новая тройка должна соблюдать ротацию.</p>:null}</div>:null}{rotation?.nextIds?.length?<p className="tg-note">Есть заранее сохранённая тройка на следующую игру. Её игроки тоже отмечены недоступными, чтобы два соседних матча не повторялись.</p>:null}<dialog ref={drawer} className="bv-picker" aria-label="Выбор в фэнтези" onClick={e=>{if(e.target===e.currentTarget)drawer.current?.close()}}><section><header><strong>Остаток · {budget-cost}{replacing&&<small className="bv-replace">Вместо {replacing.name} · {price(replacing)}</small>}</strong><button type="button" onClick={()=>drawer.current?.close()}>Закрыть</button></header>
  {sample.length>0&&<div className="bv-toggle-form"><button className="tg-text-link" type="button" aria-pressed={showForm} onClick={()=>toggleForm(v=>!v)}>{showForm?"Скрыть форму":"Показать форму"} · матчей с данными {sample.length}</button>{showForm&&<small>Очки без капитанского бонуса. Слева свежий матч. Прочерк не влияет на среднее.</small>}</div>}
  <div className="tg-tabs">{(["GK","DF","MF","FW"] as const).map(position=><button key={position} aria-pressed={role===position} onClick={()=>setRole(position)}>{POSITION_NAMES[position]}</button>)}</div><div className="tg-player-grid">{s.players.filter(p=>p.position===role&&p.active!==false&&(!m.pool?.length||m.pool.includes(p.id))).map(p=>{const others=selected.filter(x=>group(x.position)!==group(p.position)).reduce((n,x)=>n+price(x),0);return <button key={p.id} className="tg-player-option" aria-pressed={d.ids?.includes(p.id)||false} disabled={!isOpen(m,s)||blocked.includes(p.id)} onClick={()=>{d.ids?.includes(p.id)?setD({...d,ids:d.ids.filter(id=>id!==p.id),captain:d.captain===p.id?"":d.captain}):choose(p);drawer.current?.close()}}><Avatar p={p}/><span><strong>{p.name}</strong><small>{blocked.includes(p.id)?"Недоступен на этот матч":`Цена ${price(p)}${replacing&&replacing.id!==p.id?" ("+(price(p)>price(replacing)?"+":"")+(price(p)-price(replacing))+")":""} · ${others+price(p)>budget?"не хватает ":"останется "}${Math.abs(budget-others-price(p))}`}</small>{showForm&&form(p.id)}</span>{d.ids?.includes(p.id)?<Check size={18}/>:null}</button>;})}</div></section></dialog>{selected.length?<><h3 className="tg-subheading">Кто будет капитаном?</h3><div className="tg-tabs">{selected.map(p=><button key={p.id} aria-pressed={d.captain===p.id} disabled={!isOpen(m,s)} onClick={()=>setD({...d,captain:p.id})}>{p.name}</button>)}</div></>:null}{cost>budget&&!unchanged?<p role="alert" className="tg-error">Превышение бюджета на {cost-budget}. Замените игрока перед сохранением.</p>:null}<div className="bv-trio-save">{selected.length>0&&<div className="bv-team-mini">{selected.map(p=><span key={p.id} title={p.name}><Avatar p={p}/>{p.id===d.captain&&<b>×2</b>}</span>)}<strong>{selected.length}/3 · Осталось {budget-cost}</strong></div>}<EditorActions label="Сохранить тройку" ready={ready} open={isOpen(m,s)} busy={busy||exporting} onSave={()=>run(()=>save("fantasy",m,d))} onDownload={()=>{setExporting(true);downloadCard("fantasy",m,d,s.players,{prices:Object.fromEntries(selected.map(p=>[p.id,price(p)])),budget}).catch(e=>notify(e.message)).finally(()=>setExporting(false));}}/></div><ContinueMatch s={s} m={m} kind="fantasy"/><details className="bv-extra"><summary>Правила, форма и бюджет</summary><Heading title={saved?"Ваша тройка на матч":"Соберите тройку"} text="Один вратарь или защитник, один полузащитник и один нападающий. Назначьте капитана — его очки удвоятся"/><MatchMeta game={m}/><details className="bv-extra"><summary>Форма игроков и правила ротации</summary><FormGuide s={s} m={m}/><p className="tg-note">Футболисты вашей тройки отдыхают следующую игру. Ещё через матч их снова можно выбрать.</p></details><details className="bv-extra"><summary>Как менять игроков и считать бюджет</summary><p className="tg-note">Нажмите на другого игрока для замены или повторно на выбранного, чтобы убрать его. Цена указана в кредитах фэнтези. Монеты профиля не списываются. После расчёта матча изменение стоимости выбранной тройки меняет ваш бюджет следующей игры.</p></details>{market?.support>0?<p className="tg-note">Помощь на этот матч: +{market.support} кредитов, чтобы хватило на допустимую тройку. Она не увеличивает капитал.</p>:null}<details className="tg-rules"><summary>Цены и мой бюджет</summary><p>Старт — 1 000 кредитов. Цена меняется максимум на 33 за матч и остаётся в пределах 60–140% стартовой. Капитал — от 800 до 1 400.</p><p>По оценке источника: от 8,0 — +33; от 7,5 — +23; от 7,0 — +13; от 6,5 — без изменения; от 6,0 — −13; ниже — −23. Если оценки нет, используем очки фэнтези: от 10 — +33, от 6 — +20, от 3 — +7, 2 — без изменения, меньше 2 — −10. Не играл — цена прежняя.</p><p>Например, тройка подорожала на 33, 13 и 0 — следующий бюджет вырастет на 46. Неиспользованный бюджет сохраняется. Прошлые матчи до запуска рынка не пересчитываются.</p>{market?.history?.slice(-5).map((h:any)=><p key={h.matchId}>{s.matches.find(g=>g.id===h.matchId)?.away}: {h.before} → {h.after} ({h.delta>0?"+":""}{h.delta})</p>)}</details></details><details className="tg-rules"><summary>Как считаются очки</summary><p>Дополнительно за оценку источника: 6,7–6,9 — 1 очко; 7,0–7,4 — 2; от 7,5 — 3. Бонус не суммируется по диапазонам. Капитан удваивает весь результат. Без оценки бонус не начисляется.</p><p>Гол +5, голевой пас +3, от 60 минут +2, выход меньше чем на 60 минут +1. Жёлтая −1, красная −3. Минимум 0 на игрока, капитан ×2. Капитан удваивает очки, но не изменение цены. Кредиты фэнтези не расходуют монеты профиля</p></details></Panel><AuthorPanel kind="fantasy" m={m} s={s} api={api} run={run} refresh={refresh} busy={busy}/><FantasyReplay s={s}/><FantasyHistory s={s} current={m.id}/></div>;
}

function GradesView({s,...props}:{s:State;api:API;save:(k:string,m:Game,d:Choice)=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;notify:(text:string)=>void}){const [mode,setMode]=useState(()=>typeof location!=="undefined"&&new URLSearchParams(location.search).get("mode")==="ranking"?"ranking":"grade"),[id,setId]=useState(()=>new URLSearchParams(typeof location==='undefined'?'':location.search).get('match')||s.ratingMatch||[...s.matches].reverse().find(m=>m.status==='finished'&&m.played.length)?.id||''),games=s.matches.filter(m=>m.status==="finished"),m=games.find(m=>m.id===id);return <div className="tg-stack"><Heading title="Оценки после матча" text={mode==="ranking"?"Расставьте сыгравших футболистов от лучшего к худшему и скачайте свой итог матча":"Оцените каждого игрока по шкале с маскотами: от 0,5 до 5"}/><div className="tg-tabs" aria-label="Способ оценки">{[["grade","Оценки игроков"],["ranking","От лучшего к худшему"]].map(([value,label])=><button key={value} aria-pressed={mode===value} onClick={()=>setMode(value)}>{label}</button>)}</div><label className="tg-field">Матч<select value={id} onChange={e=>setId(e.target.value)}><option value="">Выберите матч</option>{games.map(m=><option key={m.id} value={m.id}>{title(m)} · {date(m)}</option>)}</select></label>{m?mode==="ranking"?<RankingEditor key={m.id} m={m} s={s} {...props}/>:<GradesEditor key={m.id} m={m} s={s} {...props}/>:<Empty title="Выберите завершённый матч" text="Список сыгравших публикует администратор"/>}</div>;}
function RankingEditor({m,s,save,run,busy,notify}:{m:Game;s:State;save:(k:string,m:Game,d:Choice)=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;notify:(text:string)=>void}){
 const [d,setD,draft]=useChoice(s,m,"rating"),[exporting,setExporting]=useState(false),[quick,setQuick]=useState(()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('quick')==='1');
 if(m.status!=="finished"||!m.played.length)return <Panel><Heading title="Рейтинг откроется после матча" text="Отметьте сыгравших в админке — они появятся в списке"/></Panel>;
 const imported=s.seasonRanking?.ballots?.find(b=>b.matchId===m.id),source=d.ids?.length?d.ids:imported?.ids||[],ids=[...new Set([...source.filter(id=>m.played.includes(id)),...m.played])],missing=ids.some(id=>!s.players.some(p=>p.id===id)),ready=!missing&&ids.length===m.played.length;
 return <Panel><DraftStatus draft={draft}/><Heading title="От лучшего к худшему" text={`Сыгравших: ${m.played.length}. Этот порядок учитывается в вашем сезонном рейтинге. Оценки игроков сохраняются отдельно.`}/>{(s.entries.some(e=>e.match_id===m.id&&e.kind==="rating")||imported)?<p className="tg-note">Ваш сохранённый порядок загружен. Измените его и сохраните снова при необходимости.</p>:<p className="tg-note">Начальный порядок — список сыгравших из протокола. Расставьте игроков по своему мнению.</p>}{missing?<p role="alert">У одного из сыгравших нет карточки игрока. Обновите состав в админке.</p>:<><div className="tg-tabs"><button aria-pressed={!quick} onClick={()=>setQuick(false)}>Переставлять список</button><button aria-pressed={quick} disabled={!!m.gradingClosed} onClick={()=>setQuick(true)}>Быстрый выбор по фото</button></div>{quick?<QuickRanking players={s.players} ids={ids} picked={d.quickIds||[]} onPick={quickIds=>setD({...d,quickIds})} onComplete={ids=>{setD({...d,ids,quickIds:[]});setQuick(false);}}/>:<MatchRankingList players={s.players} ids={ids} disabled={!!m.gradingClosed||busy} onChange={ids=>setD({...d,ids})}/>}</>}<EditorActions label="Сохранить порядок" ready={ready&&!quick} open={!m.gradingClosed} busy={busy||exporting} onSave={()=>run(()=>save("rating",m,{ids}))} onDownload={()=>{setExporting(true);downloadCard("rating",m,{ids},s.players).catch(e=>notify(e.message)).finally(()=>setExporting(false));}}/>{m.gradingClosed?<p className="tg-note">Приём завершён. Сохранённый рейтинг можно скачать.</p>:null}</Panel>;
}

function GradesEditor({m,s,api,save,run,busy,notify}:{m:Game;s:State;api:API;save:(k:string,m:Game,d:Choice)=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;notify:(text:string)=>void}){
  const [d,setD,draft]=useChoice(s,m,"grade"),[exporting,setExporting]=useState(false),community=useCommunityGrades(api,m,s);
  if(m.status!=="finished"||!m.played.length)return <Panel><Heading title="Оценки откроются после матча" text="Администратор добавит сыгравших, и здесь появятся их карточки"/></Panel>;
  const grades=Object.fromEntries(Object.entries(d.grades||{}).filter(([id])=>m.played.includes(id))),values=Object.values(grades),average=values.length?values.reduce((a,b)=>a+b,0)/values.length:0;
  const change=(id:string,v?:number)=>{const next={...grades};if(v===undefined)delete next[id];else next[id]=Math.max(.5,Math.min(5,v));setD({...d,grades:next});};
  return <><DraftStatus draft={draft}/><div className="tg-grade-summary"><strong>{values.length} из {m.played.length} оценено</strong><span>Ваша средняя: {average?average.toFixed(2).replace(".",","):"—"} / 5</span></div><MascotGrades players={m.played.map(id=>s.players.find(p=>p.id===id)).filter((p):p is Player=>!!p)} grades={grades} closed={!!m.gradingClosed} community={community.rows} onChange={change}/><EditorActions label="Сохранить оценки" ready={values.length>0} open={!m.gradingClosed} busy={busy||exporting} onSave={()=>run(()=>save("grade",m,{grades}))} onDownload={()=>{setExporting(true);downloadCard("grade",m,{grades},s.players).catch(e=>notify(e.message)).finally(()=>setExporting(false));}}/><details className="tg-cat-help"><summary>Как выставлять оценки и смотреть среднее</summary><div className="tg-fan-grade-info"><p>Общая оценка — среднее всех участников, до сотых. У каждого игрока своё число голосов. Повторное сохранение заменяет ваш голос.</p><Button variant="outline" onClick={community.reload}>Обновить общие оценки</Button></div>{community.error?<p role="alert" className="tg-error">{community.error}</p>:null}<p className="tg-note">Половина Кэта — полбалла. 0,5 — очень слабый матч · 2,5 — средний · 5 — выдающийся. Можно пропустить игрока</p></details></>;
}

function describe(kind:Kind,d:Choice,s:State){return kind==="prediction"?`${d.homeScore} : ${d.awayScore}`:(d.ids||[]).map(id=>s.players.find(p=>p.id===id)?.name||id).join(", ");}
function AuthorPanel({kind,m,s,api,run,refresh,busy}:{kind:Kind;m:Game;s:State;api:API;run:(fn:()=>Promise<void>)=>void;refresh:()=>Promise<void>;busy:boolean}){const [stake,setStake]=useState(10),pick=s.authorPicks.find(p=>p.match_id===m.id&&p.kind===kind),challenge=s.challenges.find(c=>c.match_id===m.id&&c.kind===kind),saved=s.entries.some(e=>e.match_id===m.id&&e.kind===kind);if(!pick&&!challenge)return null;return <Panel className="tg-author"><div className="tg-budget"><h3>Сыграть против меня</h3><strong>×2,5</strong></div>{pick?<><p className="tg-note">{kind==="prediction"?"Мой прогноз":kind==="lineup"?"Мой состав":"Моя тройка"}: {describe(kind,pick.data,s)}</p>{challenge?<p>{challenge.result?`${{win:"Вы победили",loss:"Мой выбор оказался точнее",draw:"Ничья",cancelled:"Матч отменён"}[challenge.result]} · возвращено ${challenge.payout} монет`:`Вызов принят · ${challenge.stake} монет · ждём результат`}</p>:<><div className="tg-tabs">{[10,20,50].map(n=><button key={n} aria-pressed={stake===n} onClick={()=>setStake(n)}>{n} монет</button>)}</div><Button disabled={busy||!saved||!isOpen(m,s)||pick.own} onClick={()=>{if(confirm(`Подтвердить вызов за ${stake} монет? Победа вернёт ${stake*2.5}, ничья — ${stake}, поражение — 0. Выбор фиксируется`))run(async()=>{await api("challenge",{kind,matchId:m.id,stake});await refresh();});}}>{pick.own?"Ваш выбор опубликован":saved?"Принять вызов":"Сначала сохраните выбор"}</Button></>}</>:<p className="tg-note">Я ещё не опубликовал прогноз. Вы можете сохранить свой заранее</p>}<p className="tg-note">Победа возвращает ×2,5 вместе со ставкой, ничья или отмена — ставку. При поражении монеты списываются. Вызов использует выбор, сохранённый при его принятии: дальнейшие изменения вашего или моего выбора его не меняют. Это игровая валюта без обмена на деньги</p></Panel>;}
function LeagueView({s,api,initialKind="prediction"}:{s:State;api:API;initialKind?:string}){const [kind,setKind]=useState<Kind>(initialKind==='lineup'||initialKind==='fantasy'?initialKind:'prediction'),[period,setPeriod]=useState("season"),[id,setId]=useState(s.ratingMatch||s.activeMatch),[data,setData]=useState<League|null>(null),[error,setError]=useState("");useEffect(()=>{let cancelled=false;setData(null);setError("");if(id)api<League>(`league?kind=${kind}&period=${period}&matchId=${encodeURIComponent(id)}`).then(d=>{if(!cancelled)setData(d);}).catch(e=>{if(!cancelled)setError(e.message);});return()=>{cancelled=true;};},[api,id,kind,period]);return <div className="tg-stack"><Card className="hero-panel border-0" style={createPhotoPanelStyle(SECTION_BACKGROUNDS.leaderboardHero,{overlay:"medium"})}><CardContent className="p-5 sm:p-8"><Heading title="Лига болельщиков" text="Точность прогноза, состав и фэнтези — три отдельных рейтинга. Покупки и ежедневные бонусы не влияют на место"/></CardContent></Card><div className="tg-tabs">{(Object.keys(KIND_NAMES) as Kind[]).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>setKind(k)}>{KIND_NAMES[k]}</button>)}</div><div className="tg-form-grid"><label className="tg-field">Период<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="match">Матч</option><option value="month">Месяц матча</option><option value="season">Сезон матча</option></select></label><label className="tg-field">Матч для отсчёта<select value={id} onChange={e=>setId(e.target.value)}><option value="">Выберите матч</option>{s.matches.map(m=><option key={m.id} value={m.id}>{title(m)} · {date(m)}</option>)}</select></label></div>{error?<Panel><p role="alert">{error}</p></Panel>:data?<Panel><Heading title={`${KIND_NAMES[kind]} · ${data.label}`} text={`Участников: ${data.total}`}/>{data.me?<div className="tg-personal-place">Ваше место — {data.me.rank}<span>{data.me.points} очков · матчей: {data.me.matches}</span></div>:<p className="tg-note">Место появится после расчёта вашего первого матча</p>}{data.rows.length?<div className="tg-league-list">{data.rows.map((row,i)=><div className={row.self?"is-me":""} key={i}><strong>{row.rank}</strong><MediaImage className="tg-league-kit" src={s.collection.kits.find(k=>k.id===row.kit)?.image||s.collection.kits[0].image} alt="" width="68" height="46"/><span>{row.name}<small>{row.matches} матчей</small></span><strong>{row.points}<small>очков</small></strong></div>)}</div>:<p>Результаты появятся после расчёта матча</p>}</Panel>:<p role="status">{id?"Загружаем результаты…":"Выберите матч"}</p>}<p className="tg-note">Прогноз: точный счёт 30, исход 10. Состав: по 2 за игрока старта. Фэнтези: очки тройки, капитан ×2. Равные суммы делят место</p></div>;}



function AdminView({s,api,refresh,run,busy,notify}:{s:State;api:API;refresh:()=>Promise<void>;run:(fn:()=>Promise<void>)=>void;busy:boolean;notify:(text:string)=>void}){
  const [tab,setTab]=useState("matches"),[id,setId]=useState(()=>{const requested=typeof window!=="undefined"?new URLSearchParams(window.location.search).get("match"):null;return s.matches.some(m=>m.id===requested)?requested!:s.activeMatch;}),[dirty,setDirty]=useState(false),[newMatch,setNewMatch]=useState(false);
  const [playerId,setPlayerId]=useState(s.players[0]?.id||""),[report,setReport]=useState<any>(null),[audit,setAudit]=useState<any[]>([]),[error,setError]=useState("");
  const m=s.matches.find(m=>m.id===id),p=s.players.find(p=>p.id===playerId);
  useEffect(()=>{let cancelled=false;setError("");if(tab==="reports"){setReport(null);if(id)api(`community?matchId=${encodeURIComponent(id)}`).then(r=>{if(!cancelled)setReport(r);}).catch(e=>{if(!cancelled)setError(e.message);});}if(tab==="journal")api<any[]>("admin/audit").then(r=>{if(!cancelled)setAudit(r);}).catch(e=>{if(!cancelled)setError(e.message);});return()=>{cancelled=true;};},[api,id,tab]);
  const changeTab=(next:string)=>{if(dirty&&!confirm("В форме есть несохранённые изменения. Перейти без сохранения?"))return;setDirty(false);setTab(next);};
  useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue="";}};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
  return <div className="tg-stack"><Heading title="Управление платформой" text="Календарь, участники матча, фэнтези и публикация результатов"/><Link className="bv-club-entry" href="/club?tab=studio">Редактор историй · Архив 1899 →</Link><LazyPanel title="Настройки клуба и материалы"><ClubAdmin s={s} api={api} run={run} refresh={refresh} busy={busy}/></LazyPanel><Button asChild variant="outline"><Link href="/matches">Открыть календарь</Link></Button><div className="tg-tabs">{[["matches","Матчи"],["players","Игроки"],["author","Против автора"],["reports","Для канала"],["quests","Задания"],["economy","Экономика и работа"],["journal","Журнал"]].map(([key,label])=><button key={key} aria-pressed={tab===key} onClick={()=>changeTab(key)}>{label}</button>)}</div>{error?<p className="tg-error" role="alert">{error}</p>:null}
    {tab==="matches"?<><LazyPanel title="Выбор активного матча и оценок"><MatchSettings s={s} api={api} run={run} refresh={refresh} busy={busy} notify={notify}/></LazyPanel><label className="tg-field">Редактировать матч<select value={newMatch?"new":id} onChange={e=>{if(dirty&&!confirm("Перейти к другому матчу без сохранения изменений?"))return;setDirty(false);setNewMatch(e.target.value==="new");setId(e.target.value);}}><option value="">Выберите матч</option><option value="new">+ Добавить матч</option>{s.matches.map(m=><option key={m.id} value={m.id}>{title(m)} · {date(m)} · {m.status==="finished"?"завершён":"ожидается"}</option>)}</select></label>{m||newMatch?<AdminMatch key={newMatch?"new":id} m={newMatch?undefined:m} s={s} api={api} run={run} busy={busy} dirty={dirty} setDirty={setDirty} onSaved={async(id,message)=>{setNewMatch(false);setId(id);setDirty(false);await refresh();notify(message||"Матч сохранён");}}/>:null}{m&&!newMatch?<FanAdmin s={s} m={m} api={api} run={run} refresh={refresh} busy={busy} notify={notify}/>:null}</>:null}
    {tab==="players"?<><label className="tg-field">Игрок<select value={playerId} onChange={e=>setPlayerId(e.target.value)}><option value="new">+ Новый игрок</option>{s.players.map(p=><option key={p.id} value={p.id}>{p.name}{p.active===false?" · скрыт":""}</option>)}</select></label><Panel><form key={playerId} className="tg-stack" onSubmit={e=>{e.preventDefault();const values=new FormData(e.currentTarget),data=Object.fromEntries(values);run(async()=>{await api("admin/player",{...data,number:data.number?Number(data.number):null,fantasyCost:Number(data.fantasyCost),active:values.has("active")});await refresh();setPlayerId(String(data.id));notify("Игрок сохранён");});}}><div className="tg-form-grid"><label className="tg-field">ID латиницей<input name="id" required pattern="[a-z0-9-]{2,60}" readOnly={!!p} defaultValue={p?.id||""}/></label><label className="tg-field">Имя<input name="name" required defaultValue={p?.name||""}/></label><label className="tg-field">Позиция<select name="position" defaultValue={p?.position||"DF"}>{Object.entries(POSITION_NAMES).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label className="tg-field">Номер<input name="number" type="number" min="1" max="99" defaultValue={p?.number||""}/></label><label className="tg-field">Базовый уровень цены (1–30)<input name="fantasyCost" type="number" min="1" max="30" defaultValue={p?.fantasyCost||6}/></label><label className="tg-field">Путь к фото<input name="image" defaultValue={p?.image||""} placeholder="/players/name.jpg"/></label></div><label className="tg-check"><input name="active" type="checkbox" defaultChecked={p?.active!==false}/>Доступен для нового выбора</label><Button disabled={busy}>Сохранить игрока</Button></form></Panel></>:null}
    {tab==="author"?<Panel><Heading title="Выбор автора" text="Ваш прогноз, состав и фэнтези публикуются автоматически при сохранении. До начала матча их можно обновить. Уже принятые вызовы сохраняют прежние варианты"/>{s.activeMatch?(Object.keys(KIND_NAMES) as Kind[]).map(kind=>{const pick=s.authorPicks.find(p=>p.match_id===s.activeMatch&&p.kind===kind),entry=s.entries.find(e=>e.match_id===s.activeMatch&&e.kind===kind);return <div className="tg-publish" key={kind}><h3>{KIND_NAMES[kind]}</h3><p>{pick||entry?describe(kind,(pick||entry)!.data,s):"Выбор ещё не сохранён"}</p><Button variant="outline" disabled={busy||!!pick||!entry} onClick={()=>run(async()=>{await api("admin/author",{matchId:s.activeMatch,kind});await refresh();notify("Выбор автора зафиксирован");})}>{pick?"Уже опубликован":"Опубликовать"}</Button></div>;}):<p>Сначала выберите активный матч</p>}</Panel>:null}
    {tab==="reports"?<><label className="tg-field">Матч для поста<select value={id} onChange={e=>setId(e.target.value)}>{s.matches.map(m=><option key={m.id} value={m.id}>{title(m)} · {date(m)}</option>)}</select></label>{report&&m?<div className="tg-report-grid">{["lineup","prediction","fantasy","grades"].map(kind=><Panel key={kind}><h3>{kind==="grades"?"Оценки подписчиков":KIND_NAMES[kind as Kind]+" подписчиков"}</h3><p className="tg-note">Участников: {report[kind]?.total||0}</p><Button variant="outline" disabled={busy||!report[kind]?.total} onClick={()=>run(async()=>{await downloadCard("community",m,{kind,report} as unknown as Choice,s.players);})}><Download size={18}/>Скачать для канала</Button></Panel>)}</div>:!error?<p>Загружаем сохранённые выборы…</p>:null}</>:null}
    {tab==="economy"?<EconomyAdmin api={api}/>:null}
    {tab==="quests"?<QuestAdmin s={s} api={api} run={run} refresh={refresh} busy={busy}/>:null}
    {tab==="journal"?<Panel><Heading title="Журнал действий"/>{audit.map((row,i)=><div className="tg-ledger" key={i}><div>{{"match.save":"Матч сохранён","player.save":"Игрок сохранён","settings.save":"Активные матчи изменены","author.publish":"Выбор автора опубликован","challenge.join":"Принят вызов автору","grades.close":"Приём оценок изменён","match.settle":"Награды рассчитаны","match.correct":"Исправлен результат матча","quest.create":"Задание создано","quest.toggle":"Доступность задания изменена","wager.place":"Игровая ставка принята"}[row.action as string]||"Действие сохранено"}<small>{new Date(row.created).toLocaleString("ru")}</small></div></div>)}{!audit.length?<p>Действий пока нет</p>:null}</Panel>:null}
  </div>;
}
function AdminMatch({m,s,api,run,busy,dirty,setDirty,onSaved}:{m?:Game;s:State;api:API;run:(fn:()=>Promise<void>)=>void;busy:boolean;dirty:boolean;setDirty:(d:boolean)=>void;onSaved:(id:string,message?:string)=>Promise<void>}){
  const [played,setPlayed]=useState(m?.played||[]),[starting,setStarting]=useState(m?.starting||[]),[onlyPlayed,setOnlyPlayed]=useState(true),[error,setError]=useState("");
  const [correcting,setCorrecting]=useState(false),[reason,setReason]=useState(''),[preview,setPreview]=useState<any>(null),[candidate,setCandidate]=useState<any>(null);
  const locked=!!m?.settledAt&&!correcting;
  const confirmSettlement=()=>run(async()=>{await api('admin/settle',{matchId:m!.id,previewToken:preview.token,...(correcting?{correction:candidate,reason}:{})});setPreview(null);setCorrecting(false);setCandidate(null);await onSaved(m!.id,correcting?'Результат исправлен, разница наград учтена':'Награды рассчитаны');});
  return <Panel className="tg-admin-match"><Heading title={m?title(m):"Новый матч"}/>{m?<><MatchPublication m={m} now={s.serverTime} busy={busy} dirty={dirty} onOpen={()=>run(async()=>{await api("admin/publish-match",{matchId:m.id});await onSaved(m.id,"Прогнозы открыты");})}/><AdminWorkflow m={m} api={api}/></>:null}<form onInvalidCapture={e=>{const group=(e.target as HTMLElement).closest("details");if(group)group.open=true}} key={`${m?.id}:${correcting}:${m?.settledAt||0}:${m?.reviewed}`} onChange={()=>{setDirty(true);setPreview(null);}} onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget),raw=Object.fromEntries(form),stats:Game["stats"]={};s.players.forEach(p=>{stats[p.id]=Object.fromEntries(["goals","assists","preAssists","influences","minutes","yellow","red"].map(k=>[k,Number(form.get(`stat:${p.id}:${k}`)||0)]));stats[p.id].impactBonus=form.has(`impact:${p.id}`)?2:0;const rating=form.get(`stat:${p.id}:rating`);if(rating!==null&&rating!=="" )stats[p.id].rating=Number(rating);});run(async()=>{setError("");try{const candidate={...raw,homeScore:raw.homeScore===""?null:Number(raw.homeScore),awayScore:raw.awayScore===""?null:Number(raw.awayScore),kickoff:new Date(raw.kickoffDate+'T'+raw.kickoffTime+':00+03:00').toISOString(),reviewed:m?.reviewed??false,played:form.getAll("played"),starting:form.getAll("starting"),pool:form.getAll("pool"),stats};if(correcting){setCandidate(candidate);const result=await api('admin/settlement-preview',{matchId:m!.id,correction:candidate,reason});setPreview(result.result);}else{const result=await api('admin/match',candidate);await onSaved(result.result.id,result.result.settledAt?"Матч рассчитан, награды начислены":undefined);}}catch(e){setError((e as Error).message);throw e;}});}}>
    {dirty?<p className="tg-error" role="status">Есть несохранённые изменения</p>:null}{error?<p className="tg-error" role="alert">{error}</p>:null}{correcting?<label className="tg-field">Комментарий для участников (по желанию)<input value={reason} maxLength={300} onChange={e=>{setReason(e.target.value);setPreview(null);}} placeholder="Например: исправлена голевая передача игрока"/></label>:null}<fieldset id="admin-fixture" disabled={locked||busy} className="tg-stack"><div className="tg-form-grid">{[["id","ID матча",m?.id||""],["home","Хозяева",m?.home||"Барселона"],["away","Гости",m?.away||""],["competition","Турнир",m?.competition||"Ла Лига"],["venue","Стадион",m?.venue||"Камп Ноу"]].map(([name,label,value])=><label className="tg-field" key={name}>{label}<input name={name} defaultValue={value} required readOnly={name==="id"&&!!m}/></label>)}<KickoffFields key={m?.kickoff||"new"} kickoff={m?.kickoff}/><label className="tg-field">Статус<select name="status" defaultValue={m?.status||"upcoming"}><option value="upcoming">Предстоящий</option><option value="finished">Завершён</option><option value="cancelled">Отменён</option></select></label><label className="tg-field">Голы хозяев<input name="homeScore" type="number" min="0" max="30" defaultValue={m?.homeScore??""}/></label><label className="tg-field">Голы гостей<input name="awayScore" type="number" min="0" max="30" defaultValue={m?.awayScore??""}/></label><label className="tg-field">Трофей для музея · необязательно<input name="museumTitle" defaultValue={m?.museumTitle||""} maxLength={80} placeholder="Только если выиграли титул"/><small>Только для завершённой игры. Пустое поле оставит матч без экспоната.</small></label></div><p className="tg-note">На предстоящие матчи прогнозы открываются автоматически после сохранения. В день игры бот напомнит участникам, которые ещё не сделали все выборы.</p>
    <details className="bv-plan-tools" open={correcting||m?.status==="finished"}><summary id="admin-participants">В игре · старт и замены ({played.length})</summary><h3>Кто вышел на поле</h3><p className="tg-note">Отметьте всех сыгравших, включая замену из-за травмы головы. Стартовых игроков отметьте отдельно</p><div className="tg-participants">{s.players.map(p=><div key={p.id}><Avatar p={p}/><strong>{p.name}</strong><label><input name="played" value={p.id} type="checkbox" checked={played.includes(p.id)} onChange={e=>{setPlayed(e.target.checked?[...played,p.id]:played.filter(id=>id!==p.id));if(!e.target.checked)setStarting(starting.filter(id=>id!==p.id));}}/>Играл</label><label><input name="starting" value={p.id} type="checkbox" checked={starting.includes(p.id)} onChange={e=>{setStarting(e.target.checked?[...starting,p.id]:starting.filter(id=>id!==p.id));if(e.target.checked&&!played.includes(p.id))setPlayed([...played,p.id]);}}/>Старт</label></div>)}</div>
    </details><details className="tg-rules"><summary>Ограничить доступную заявку на матч</summary><p>Если никто не отмечен, доступен весь активный состав</p><div className="tg-pool">{s.players.map(p=><label className="tg-check" key={p.id}><input name="pool" type="checkbox" value={p.id} defaultChecked={m?.pool?.includes(p.id)}/>{p.name}</label>)}</div></details>
    <details className="bv-plan-tools" open={correcting||m?.status==="finished"}><summary id="admin-statistics">После игры · статистика и бонусы</summary><h3>Статистика игроков</h3><p className="tg-note">Для расчёта фэнтези отметьте сыгравших и минуты каждого, заполните голы, голевые передачи и карточки. Для бонуса укажите оценки одного источника по шкале 0–10 для всех сыгравших. Пустая оценка означает отсутствие бонуса, а не плохую игру. Отметьте «За игру +2» за выдающийся вклад. Бонус действует один раз. При сохранении завершённого матча со стартовыми 11 и минутами всех сыгравших сразу начисляются награды за счёт, состав, фэнтези и ставки. Если статистики ещё нет, дождитесь автоматической загрузки. Участники получат очки лиги и столько же монет; капитан ×2.</p><label className="tg-check"><input type="checkbox" checked={onlyPlayed} onChange={e=>setOnlyPlayed(e.target.checked)}/>Только сыгравшие</label><p className="tg-note">Таблицу можно прокрутить вправо: после голов идут голевые, предголевые и остальные показатели.</p><div className="tg-table-scroll"><table className="tg-stat-table" aria-label="Показатели игроков за матч"><thead><tr><th>Игрок</th><th>За игру +2</th>{["Голы","Голевые","Предголевые","Влияние на гол","Минуты","Жёлтые","Красные","Оценка источника"].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{s.players.map(p=><tr hidden={onlyPlayed&&!played.includes(p.id)} key={p.id}><th>{p.name}</th><td><input type="checkbox" aria-label={p.name+" — бонус за игру +2"} name={`impact:${p.id}`} defaultChecked={m?.stats?.[p.id]?.impactBonus===2}/></td>{["goals","assists","preAssists","influences","minutes","yellow","red","rating"].map(k=><td key={k}><input aria-label={`${p.name}: ${{goals:"голы",assists:"голевые",preAssists:"предголевые",influences:"влияние на гол",minutes:"минуты",yellow:"жёлтые",red:"красные",rating:"оценка источника"}[k]}`} name={`stat:${p.id}:${k}`} type="number" inputMode={k==="rating"?"decimal":"numeric"} step={k==="rating"?"0.1":"1"} min="0" max={k==="rating"?10:k==="minutes"?150:k==="yellow"||k==="red"?2:20} defaultValue={m?.stats?.[p.id]?.[k]??(k==="rating"?"":0)}/></td>)}</tr>)}</tbody></table></div>{onlyPlayed&&!played.length?<p className="tg-note">Выберите сыгравших выше — здесь появятся их строки</p>:null}</details><Button className="bv-admin-save" type="submit" disabled={busy||locked}>{correcting?"Проверить исправленный результат":"Сохранить матч"}</Button></fieldset></form>
    <section id="admin-settlement" className="tg-stack">{m?.settledAt?<><p className="tg-note">Результат рассчитан. Для изменения используйте отдельное исправление с предпросмотром разницы.</p><Button variant="outline" disabled={busy} onClick={()=>{setCorrecting(!correcting);setPlayed(m?.played||[]);setStarting(m?.starting||[]);setPreview(null);setCandidate(null);setDirty(false);}}>{correcting?'Закончить исправление без применения':'Исправить рассчитанный результат'}</Button></>:m&&['finished','cancelled'].includes(m.status)?<Button variant="outline" disabled={dirty||busy} onClick={()=>run(async()=>{const result=await api('admin/settlement-preview',{matchId:m.id});setPreview(result.result);})}>Проверить награды перед расчётом</Button>:<p className="tg-note">После финального свистка статистика и награды рассчитываются автоматически.</p>}{preview?<SettlementPreview data={preview} busy={busy} onConfirm={confirmSettlement}/>:null}</section>
    {m?<div className="tg-grading-toggle"><h3>Приём оценок: {m.gradingClosed?"закрыт":"открыт"}</h3><Button variant="outline" disabled={busy||dirty} onClick={()=>run(async()=>{await api("admin/grades",{matchId:m.id,closed:!m.gradingClosed});await onSaved(m.id);})}>{m.gradingClosed?"Открыть оценки":"Закрыть оценки"}</Button></div>:null}
  </Panel>;
}





