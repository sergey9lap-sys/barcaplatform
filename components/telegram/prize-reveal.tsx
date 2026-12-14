'use client';
import {useEffect,useRef,useState} from 'react';
import {PrintFace,metals,printWhy,campaign,type Print} from './match-prints';
import Link from 'next/link';
import {X,Star,ChevronRight,Check,Shirt,Trophy,Flag,Medal,Lamp,Armchair,Crown} from 'lucide-react';
import {Button} from '@/components/ui/button';
import type {State,Collectible} from '@/lib/telegram/types';
import editions from '@/lib/telegram/editions.json';
import {assetPath} from '@/lib/asset-path';
import './prize-reveal.css';

type Prize={print?:Print;art?:Collectible;award?:string;delta?:string;kind:'print'|'decor'|'level'|'kit'|'album'|'room'|'series';headline:string;title:string;caption:string;serial:string;kit?:Collectible;level?:number;href?:string;link?:string};
type Props={s:State;api:(p:string,d?:unknown)=>Promise<any>;refresh:()=>Promise<void>};
const pad=(n:number)=>String(n).padStart(2,'0');
export function albumFigure(s:State,id:string){
 const [,i,j]=id.split('-'),edition=editions[+i],name=edition?.names[+j]?.replace(', тренер','');
 return s.collection.kits.find(k=>name&&k.player===name&&!k.archived)
}
function card(s:State,kit:Collectible,key?:string):Prize{
 const [,a,b]=key?.split('-')||[],ed=editions[+a];
 const serial=ed?pad(+b+1)+' / '+pad(ed.names.length):'№ '+String(s.collection.kits.filter(x=>!x.archived).findIndex(k=>k.id===kit.id)+1).padStart(3,'0');
 return {kind:ed?'album':'kit',kit,serial,title:kit.player||kit.name,headline:ed?'Карточка альбома':kit.name==='Тренеры'?'Новый тренер':'Новый образ',
 caption:ed?ed.title+' · '+s.hub.sets[+a].count+' из '+ed.names.length:kit.name+' · уровень '+kit.level}
}
const houseAwards:Record<string,string>={'level:3':'Именная футболка','level:4':'Капитанская повязка','level:9':'Кубок на полке','level:10':'Личный баннер','hall':'Пять финалов'};
function roomIcon(key?:string){
 const Symbol=key==='level:3'?Shirt:key==='level:4'?Crown:key==='level:9'?Trophy:key==='level:10'?Flag:key==='hall'?Medal:key==='sea'?Lamp:Armchair;
 return <Symbol size="50%" strokeWidth={1.45}/>
}
function matchPrize(t:Print,count=1):Prize{
 return {kind:'print',print:t,headline:count>1?'Билеты за матчи · '+count:'Матчевое издание',title:metals[t.rank],caption:printWhy[t.rank],serial:campaign(t.season),href:'/club?tab=career&ticket='+encodeURIComponent(t.id)+'#match-prints',link:count>1?'Посмотреть все билеты':'Мои билеты'}
}
export function prizeEvents(prev:State,s:State){
 if(prev.user.id!==s.user.id||!prev.hub?.ladder||!s.hub?.ladder)return [];
 const out:Prize[]=[];
 if(s.career.level>prev.career.level){
  const n=s.career.level,t=s.hub.ladder[n-1],choice=n===2&&!s.hub.star;
  out.push({kind:'level',headline:'Новый уровень',serial:pad(prev.career.level)+' → '+pad(n),level:n,title:s.career.tier,
   caption:s.career.xp+' XP · '+(t?.title||'Новый этап'),href:choice?'/club?tab=career#first-star':'/profile?tab=tasks',link:choice?'Выбрать игрока':'Мои награды'})
 }
 for(const k of s.collection.kits)if(!k.archived&&s.owned.includes(k.id)&&!prev.owned.includes(k.id))out.push(card(s,k));
 for(const key of s.hub.collected as string[])if(!prev.hub.collected.includes(key)){
  const kit=albumFigure(s,key);if(kit)out.push(card(s,kit,key));
 }
 for(const art of [...s.collection.frames,...s.collection.backgrounds]){
  if(!s.owned.includes(art.id)||prev.owned.includes(art.id))continue;
  const frame=art.id.startsWith('frame-');
  out.push({kind:'decor',art,headline:frame?'Новая рамка':'Новый фон',title:art.name,serial:'1899',caption:'Теперь можно оформить свой профиль',href:'/profile?tab=collection',link:'В коллекцию'})
 }
 if(s.hub.book&&prev.hub.book){
  const old=new Set(prev.hub.book.tickets.map((t:Print)=>t.id));
  const fresh=s.hub.book.tickets.filter((t:Print)=>!old.has(t.id)).sort((a:Print,b:Print)=>b.rank-a.rank);
  if(fresh.length)out.push(matchPrize(fresh[0],fresh.length));
  for(const y of s.hub.book.seasons)if(y.earned&&!prev.hub.book.seasons.some((v:any)=>v.start===y.start&&v.earned))
   out.push({kind:'room',award:'hall',title:'Ночь финала',headline:'Интерьер сезона',serial:campaign(y.start),caption:'За билеты сезона '+campaign(y.start),href:'/profile?tab=friends&wall=1#spotlight',link:'Выбрать интерьер'})
 }
 const newPrizes=(s.hub.prizes as string[]).filter(k=>!prev.hub.prizes.includes(k));
 for(const k of newPrizes.filter(k=>k.startsWith('set:'))){
  const i=Number(k.split(':')[1]),e=s.hub.sets[i];
  out.push({kind:'series',headline:'Серия собрана',serial:pad(i+1)+' / '+pad(editions.length),title:e.title,level:e.total,caption:'На полке появилась табличка «'+e.prize+'»',href:'/city?room=home&show=shelf',link:'Рассмотреть полку'})
 }
 const room=newPrizes.filter(k=>houseAwards[k]);
 if(room.length||s.hub.interior!==prev.hub.interior){
  const theme=s.hub.interior.startsWith('velvet:')?'Ночь финала · '+campaign(Number(s.hub.interior.slice(7))):({classic:'Классика',sea:'Средиземноморье',wine:'Гранатовый'} as Record<string,string>)[s.hub.interior];
  out.push({kind:'room',award:room[0]||s.hub.interior,headline:'Комната обновлена',serial:'1899',title:room.length?houseAwards[room[0]]:theme,caption:room.length>1?room.slice(1).map(k=>houseAwards[k]).join(' · '):room.length?'Награда уже на месте':'Вы сменили интерьер',href:'/city?room=home',link:'Войти в комнату'})
 }
 if(out.length){
  const coins=s.user.balance-prev.user.balance,xp=s.career.xp-prev.career.xp;
  out[0].delta=[coins?(coins>0?'+':'')+coins+' мон.':'',xp>0?'+'+xp+' XP':''].filter(Boolean).join('   ·   ')
 }
 return out;
}
export function replayCard(id:string,key?:string){
 window.dispatchEvent(new CustomEvent('bv:show-prize',{detail:{id,key}}))
}
export function PrizeReveal({s,api,refresh,chime}:Props&{chime:()=>void}){
 const prev=useRef(s),ref=useRef<HTMLDialogElement>(null);
 const [list,queue]=useState<Prize[]>([]),[index,choose]=useState(0),[busy,lock]=useState(false),[msg,note]=useState('');
 const current=list[index],lite=!!s.hub?.lite;
 function finish(){ref.current?.close();choose(0);queue([]);note('')}
 useEffect(()=>{
  const last=prev.current;prev.current=s;
  if(s.user.id!==last.user.id){finish();return}
  if(!s.hub?.ladder||!last.hub?.ladder)return;
  const added=prizeEvents(last,s);
  if(added.length)queue(old=>old.concat(added))
 },[s]);
 useEffect(()=>{
  function replay(ev:Event){
   const {id,key,print}=(ev as CustomEvent).detail;
   if(print){
    const ticket=s.hub.book?.tickets.find((t:Print)=>t.id===print);
    if(ticket){queue([{...matchPrize(ticket),href:undefined}]);choose(0)}
    return
   }
   const k=s.collection.kits.find(x=>x.id===id&&!x.archived);
   if(k&&(key?s.hub.collected.includes(key)&&albumFigure(s,key)?.id===id:s.owned.includes(id))){
    queue([{...card(s,k,key),headline:'Из вашей коллекции'}]);choose(0)
   }
  }
  window.addEventListener('bv:show-prize',replay);return()=>window.removeEventListener('bv:show-prize',replay)
 },[s]);
 useEffect(()=>{
  if(!current)return;
  const dialog=ref.current!;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;note('');
  const quiet=lite||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const t=setTimeout(()=>{if(s.hub.sound)chime();
   if(s.hub.haptic)try{(window as any).Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success')}catch{}
  },quiet?0:580);
  return()=>clearTimeout(t)
 },[current,lite,s.hub?.sound,s.hub?.haptic,chime]);
 if(!current)return null;
 const {kit,kind,level,art,print}=current,more=index+1<list.length,featured=kit&&s.hub.spotlight===kit.id;
 const model=s.collection.kits.find(k=>k.id===(print?print.kit:s.career.kit));
 const scene=s.collection.backgrounds.find(b=>b.id===(kind==='album'?'bg-museum':'bg-camp-nou'));
 async function hang(){
  if(!kit||busy)return;
  lock(true);try{await api('hub',{action:'spotlight',item:kit.id});await refresh()}catch(e:any){note(e.message)}finally{lock(false)}
 }
 return <dialog ref={ref} className="bv-unseal" aria-label="Открытие награды" onCancel={finish} onClose={()=>{if(!ref.current?.open)finish()}}>
 <section key={index} data-rank={print?.rank} data-event={kind} data-lite={lite}>
  <header><span>BARÇA VISION</span><i>{list.length>1?pad(index+1)+' / '+pad(list.length):'1899'}</i><button aria-label="Закрыть награды" onClick={finish}><X size={20}/></button></header>
  <div className="bv-jewel" aria-hidden="true">
   <div className="bv-beams"/>
   <div className="bv-enamel">
    {print?<>{model&&<div className="bv-print-player"><img alt="" src={assetPath(model.image)}/><b>{model.player}</b></div>}<PrintFace t={print}/></>:kit?<>{scene&&<img className="bv-stands" alt="" src={assetPath(scene.image)}/>}<div className="bv-gilt-no">{kit.number||'★'}</div><img className="bv-cutout" alt="" src={assetPath(kit.image)}/></>:
     art?<div className="bv-decor-art">{art.id.startsWith('frame-')&&<>{scene&&<img alt="" src={assetPath(scene.image)}/>}{model&&<img className="bv-decor-model" alt="" src={assetPath(model.image)}/>}</>}<img alt="" src={assetPath(art.image)}/></div>:
     kind==='room'?<div className="bv-coin-die"><div>{roomIcon(current.award)}</div></div>:
     <div className="bv-coin-die"><div><small>{kind==='level'?'УРОВЕНЬ':kind==='series'?'КАРТОЧЕК':'1899'}</small><b>{level?pad(level):'★'}</b><span>✦　✦　✦</span></div></div>}
    {!print&&<span className="bv-press">{current.serial}</span>}
    <div className="bv-seal-door"/><div className="bv-seal-door bv-right-door"/><div className="bv-wax">1899</div><div className="bv-glint"/>
   </div>
   <div className="bv-flecks">{Array.from({length:18},(_,n)=><i key={n} style={{'--a':n*20+'deg','--d':(n%3)*70+'ms'} as any}/>)}</div>
  </div>
  <div className="bv-title-prize" aria-live="polite"><small>{current.headline}</small><h2>{current.title}</h2><p>{current.caption}</p>{current.delta&&<strong>{current.delta}</strong>}</div>
  <footer>
   {print&&<span className="sr-only">{print.home} {print.h} — {print.a} {print.away}</span>}
   {kit&&!featured&&<Button disabled={busy} onClick={hang}><Star size={17}/> На стену в комнату</Button>}
   {featured&&more&&<p><Check size={16}/> Портрет в комнате</p>}
   {featured&&!more&&<Link href="/city?room=home" prefetch={false} onClick={finish}><Check size={17}/> На стене · войти в комнату</Link>}
   {current.href&&!more&&<Link href={current.href} prefetch={false} onClick={finish}>{current.link}<ChevronRight size={17}/></Link>}
   {msg&&<p role="alert">{msg}</p>}
   <Button variant={more?'default':'outline'} onClick={()=>{if(!more)return finish();ref.current?.querySelector('button')?.focus({preventScroll:true});choose(index+1)}}>{more?'Дальше · '+(index+2)+' из '+list.length:'Готово'}</Button>
  </footer>
 </section></dialog>
}
