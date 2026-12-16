'use client';
import {PrizeReveal,prizeEvents} from './prize-reveal';
import {RewardDesk} from './tribune';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import type {State} from '@/lib/telegram/types';

const areas=[
 ['play','Прогнозы','/matches','Выбрать матч и состав'],
 ['numbers','Аналитика','/club?tab=lab','Мои решения и стартовый состав'],
 ['history','Истории','/club?tab=stories','Открыть архив 1899'],
 ['market','Трансферы','/club?tab=transfers','Собрать план на зиму'],
 ['collection','Коллекции','/club?tab=career','Продолжить сезон'],
 ['academy','Академия','/club?tab=academy','Следить за молодёжью']
];
let audio:AudioContext|undefined;
function prime(){
 try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume().catch(()=>{})}catch{}
}
function flourish(){ping(true)}
function ping(big=false){
 if(!audio||audio.state!=='running')return;
 try{const a=audio;
 (big?[392,494,587,784,1175]:[659,988]).forEach((hz,i)=>{const t=a.currentTime+i*(big?.092:.07),o=a.createOscillator(),v=a.createGain();o.frequency.value=hz;v.gain.setValueAtTime(.026,t);v.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(v).connect(a.destination);o.start(t);o.stop(t+.18)})}catch{}
}
type Props={s:State;api:(p:string,d?:unknown)=>Promise<any>;refresh:()=>Promise<void>;profile?:boolean};
export function FanHome({s,api,refresh,profile}:Props){
 const last=s.matches.filter(m=>m.settledAt&&(s.entries.some(e=>e.match_id===m.id)||s.wagers.some(w=>w.match_id===m.id))).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff))[0];
 const h=s.hub||{},[show,open]=useState(false),[choices,set]=useState<string[]>(h.interests||[]),[opts,options]=useState<Record<string,boolean>>({sound:!!h.sound,lite:!!h.lite,haptic:!!h.haptic}),[busy,lock]=useState(false),[error,warn]=useState('');
 const future=s.matches.find(m=>m.id===s.activeMatch&&m.reviewed&&m.status==='upcoming'&&Date.parse(m.kickoff)>s.serverTime);
 const [recent,setRecent]=useState<string[]>([]);
 useEffect(()=>{try{const a=JSON.parse(localStorage.getItem('bv:recent:'+s.user.id)||'[]');setRecent(Array.isArray(a)?a.slice(0,10):[])}catch{setRecent([])}},[s.user.id]);
 const played=s.matches.filter(m=>m.settledAt&&s.entries.some(e=>e.match_id===m.id)).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff)).slice(0,6)
 const featured=areas.map(([key,title,url,subtitle])=>{
  const order=(h.interests||[]).indexOf(key);
  let rank=order<0?0:100-order;
  if(key==='numbers'||key==='play')rank+=played.filter(m=>s.entries.some(e=>e.match_id===m.id&&(key==='numbers'?e.kind==='grade':['prediction','fantasy','lineup'].includes(e.kind)))).length*3
  rank+=recent.reduce((sum,id,i)=>sum+(key===id?10-i:0),0);
  if(key==='play'&&future){
   const count=s.entries.filter(e=>e.match_id===future.id&&['prediction','lineup','fantasy'].includes(e.kind)).length;
   url='/club?tab=journal&match='+future.id;title='Журнал матча';
   subtitle=(future.home==='Барселона'?future.away:future.home)+' · досье и истории';rank+=count===3?24:7;
   if(count===3){url='/club?tab=stories#films';title='Пока ждём матч';subtitle='Почему нас называют кулес? · Видео'}
  }
  if(key==='collection'){
   const items=[...s.collection.kits,...s.collection.frames,...s.collection.backgrounds].filter(k=>!s.owned.includes(k.id)),target=items.find(k=>k.id===s.preferences?.goal)||items.filter(k=>h.wishes?.includes(k.id)).sort((a,b)=>Math.max(0,a.level-s.career.level)-Math.max(0,b.level-s.career.level)||a.price-b.price)[0],next=s.career.next;
   if(target){title=target.player||target.name;subtitle=(target.level>s.career.level?'Нужен уровень '+target.level:target.price>s.user.balance?'Не хватает '+(target.price-s.user.balance)+' монет':'Можно забрать')+' · в коллекцию';url=s.collection.kits.some(k=>k.id===target.id)?'/shop?player='+encodeURIComponent(target.player||target.name):'/profile?tab=collection#bv-wishes';rank+=target.level<=s.career.level&&target.price<=s.user.balance?80:26}
   else if(next){url='/shop';subtitle='Ещё '+Math.max(0,next.xp-s.career.xp)+' XP до уровня «'+next.name+'»';rank+=4}
  }
  if(key==='collection'&&h.free>0&&!s.preferences?.goal&&!h.wishes?.length&&h.collected.length<82){
    const nearly=h.sets?.map((e:any,i:number)=>({...e,i})).filter((e:any)=>e.count<e.total).sort((a:any,b:any)=>a.total-a.count-b.total+b.count)[0];
    if(nearly){title=nearly.title;subtitle='Выбрать карточку бесплатно · до серии '+(nearly.total-nearly.count);url='/club?tab=career&series='+nearly.i+'#bv-album';rank+=18}
   }
   if(key==='history'){rank+=h.routes?.[4]?14:6;subtitle=h.routes?.[4]?'Архив 1899 · угадано '+h.routes[4]:'Истории из архива «Барсы»'}
  if(key==='numbers'&&s.seasonRanking?.rows?.length){rank+=12;subtitle='Ваш лидер · '+s.seasonRanking.rows[0].name}
  if(key==='market'){subtitle='Слухи и планы на трансферное окно'}
  if(key==='numbers'&&last){url='/journey?match='+last.id;title='Разбор вашего матча';subtitle=last.home+' — '+last.away+' · результаты и награды';rank+=16}
  if(key==='academy'&&future){
   const academy=s.collection.kits.filter(k=>k.level===1&&!k.archived&&k.player);
   const pick=academy.find(k=>k.id===s.career.kit);
   if(pick){subtitle=pick.player+' и другие воспитанники';rank+=3}
  }
  return {key,title,url,subtitle,rank}
 }).sort((a,b)=>b.rank-a.rank);
 const cards=[...featured]
 if(future){
  const chosen=s.entries.filter(e=>e.match_id===future.id)
  if(!chosen.some(e=>e.kind==='fantasy')){
   let draft:any
   try{draft=typeof window!=='undefined'&&JSON.parse(localStorage.getItem('bv-draft:'+s.user.id+':'+future.id+':fantasy')||'null')?.data}catch{}
   if(draft?.ids?.length)cards.unshift({key:'draft',url:'/fantasy?match='+future.id,title:draft.ids.length===3&&!draft.captain?'Назначить капитана':'Продолжить фэнтези',subtitle:draft.ids.length+' из 3 · черновик',rank:160})
  }
 }
 const target=[...s.collection.kits,...s.collection.frames,...s.collection.backgrounds].find(t=>t.id===s.preferences?.goal&&!s.owned.includes(t.id))
 if(target&&s.user.balance>=target.price&&s.career.level>=target.level)cards.unshift({key:'goal',title:target.player||target.name,url:'/profile?tab=collection',subtitle:'Нужный уровень открыт · хватает монет',rank:170})
 const top=cards.filter((c,i)=>cards.findIndex(t=>t.url===c.url&&t.title===c.title)===i&&!(c.key==='collection'&&cards.some(t=>t.key==='goal'))).slice(0,2)
 async function save(list:string[]){
  if(busy)return;lock(true);warn('');
  try{await api('hub',{action:'settings',interests:list,...opts});await refresh();set(list);open(false)}catch(e:any){warn(e.message)}finally{lock(false)}
 }
 return <section className="bv-path bv-intro">
 {show?<><small>1899 · Ваша трибуна</small><h2>Что вам интересно?</h2><p>Выберите главное для первого экрана. Остальные разделы останутся в меню.</p>
 <div className="bv-choice">{areas.map(([key,title])=><button key={key} aria-pressed={choices.includes(key)} onClick={()=>set(choices.includes(key)?choices.filter(x=>x!==key):[...choices,key])}>{choices.includes(key)?'✓ ':''}{title}</button>)}</div>
 <details open={!!profile}><summary>Звук и эффекты</summary>{[['sound','Звуки наград'],['haptic','Вибрация в Telegram'],['lite','Облегчённый режим']].map(([k,v])=><label key={k} className="bv-toggle">{v}<input type="checkbox" role="switch" checked={opts[k]} onChange={()=>{if(k==='sound'&&!opts.sound){prime();ping()}options({...opts,[k]:!opts[k]})}}/></label>)}<p>Облегчённый режим убирает движение, тяжёлые эффекты и обложку дня.</p></details>
 {recent.length>0&&<p>Часто открываемые темы поднимаются выше. <button type="button" onClick={()=>{try{localStorage.removeItem('bv:recent:'+s.user.id)}catch{}setRecent([])}}>Сбросить историю</button></p>}
 <div className="bv-choice"><button className="bv-yes" disabled={busy} onClick={()=>save(choices)}>{busy?'Сохраняем…':'Сохранить'}</button><button disabled={busy} onClick={()=>{if(!h.interests)void save([]);else{set(h.interests);options({sound:!!h.sound,lite:!!h.lite,haptic:!!h.haptic});open(false)}}}>{h.interests?'Отмена':'Пропустить'}</button></div>{error&&<p role="alert">{error}</p>}</>:<>
 <div className="bv-pair"><small>{profile?'Профиль · 1899':'Моя трибуна'}</small><button onClick={()=>open(true)}>{profile?'Интересы и эффекты':'Настроить'}</button></div>
 {profile?<Link href="/club?tab=career">Моя карьера · {s.career.xp} XP →</Link>:<div className="bv-personal">{top.map(a=><Link key={a.key} href={a.url} prefetch={false}><b>{a.title}</b><span>{a.subtitle}</span><i>→</i></Link>)}
 {h.interests?.length>2&&<details><summary>Другие интересы</summary>{featured.filter(a=>!top.includes(a)&&h.interests.includes(a.key)).map(a=><Link key={a.key} href={a.url} prefetch={false}>{a.title} →</Link>)}</details>}</div>}
 </>}
 {!profile&&!show&&h.interests?.some((k:string)=>k==='history'||k==='collection')&&<Link href="/profile?tab=souvenirs" prefetch={false}>{h.favoriteFinal?'★ Мой финал · '+h.favoriteFinal:'Моя полка · пять финалов Европы'} · {h.hall?.length??0}/5 →</Link>}
 {!profile&&!show&&last&&!top.some(a=>a.key==='numbers')&&<Link href={'/journey?match='+last.id}>Мои итоги · {last.home} — {last.away} →</Link>}
 {!profile&&!show&&<RewardDesk s={s} api={api} refresh={refresh}/>} 
 {!profile&&!show&&!h.eligible&&!h.star&&s.career.level<2&&<p>Счёт, состав и фэнтези на один матч откроют второй уровень и игрока на выбор.</p>}
 </section>
}
export function RewardFeedback({s,api,refresh}:Pick<Props,'s'|'api'|'refresh'>){
 const prev=useRef(s),[receipt,put]=useState<any>(null);
 const {lite,sound,haptic}=s.hub||{};
 useEffect(()=>{document.documentElement.toggleAttribute('data-bv-lite',!!lite);if(sound)window.addEventListener('pointerdown',prime,{passive:true});return()=>{document.documentElement.removeAttribute('data-bv-lite');window.removeEventListener('pointerdown',prime)}},[lite,sound]);
 useEffect(()=>{
 const last=prev.current;prev.current=s;
 if(last.user.id!==s.user.id||prizeEvents(last,s).length){put(null);return}
 const coins=s.user.balance-last.user.balance,xp=s.career.xp-last.career.xp;
 if(!coins&&!xp)return;
 if(coins>0&&!lite&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const wallet=document.querySelector('.tg-wallet')?.getBoundingClientRect();
 if(wallet&&wallet.bottom>0)for(let i=0;i<4;i++){
 const node=document.createElement('span');node.className='bv-flight';document.body.append(node);
 const dx=wallet.left+18-innerWidth/2,dy=wallet.top+18-innerHeight*.6;
 node.animate([{opacity:0},{opacity:1,transform:'translate('+((i-2)*32)+'px,-42px)'},{opacity:.8,transform:'translate('+dx+'px,'+dy+'px) scale(.6)'}],{duration:625,delay:i*60,easing:'ease-in-out'}).finished.then(()=>node.remove(),()=>node.remove())
 }
 }
 if(sound&&(coins>0||xp>0))ping();
 try{if(haptic&&(coins>0||xp>0))(window as any).Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success')}catch{}
 const floor=s.collection.tiers[s.career.level-1]?.xp||0;
 const total=s.career.xp-floor,to=(s.career.next?.xp||s.career.xp)-floor;
 put({id:Date.now(),coins,xp,total,to,balance:s.user.balance,target:s.hub?.ladder?.[s.career.level]?.title});
 },[s,sound,haptic]);
 useEffect(()=>{if(receipt){const t=setTimeout(()=>put(null),3200);return()=>clearTimeout(t)}},[receipt]);
 return <><PrizeReveal s={s} api={api} refresh={refresh} chime={flourish}/>{receipt?<div role="status" key={receipt.id} className="bv-receipt"><div>{!!receipt.coins&&<b>◉ {receipt.coins>0?'+':''}{receipt.coins} · баланс {receipt.balance}</b>}{!!receipt.xp&&<b>{receipt.xp>0?'+':''}{receipt.xp} XP</b>}</div>
 {receipt.xp>0&&receipt.target&&<>
  <div className="bv-receipt-track"><i style={{width:receipt.total/Math.max(1,receipt.to)*100+'%',transformOrigin:'left','--begin':Math.max(0,receipt.total-receipt.xp)/Math.max(1,receipt.total)} as any}/></div>
  <span>Ещё {receipt.to-receipt.total} XP · {receipt.target}</span>
 </>}</div>:null}</>
}
