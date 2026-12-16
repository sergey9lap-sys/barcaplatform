'use client';
import {type Print,metals} from './match-prints';
import {replayCard,albumFigure} from './prize-reveal';
import {createPortal} from 'react-dom';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useSearchParams} from 'next/navigation';
import {Gift,ChevronRight,X,Ticket,Star} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {assetPath} from '@/lib/asset-path';
import type {State,Collectible} from '@/lib/telegram/types';
import {CollectionScene} from './collection-scene';
import editions from '@/lib/telegram/editions.json';
import archive from '@/lib/telegram/album-dossiers.json';

type Props={s:State;api:(key:string,data?:unknown)=>Promise<any>;refresh:()=>Promise<void>};
const milestones=[[3,'Бронзовый кант'],[10,'Портрет крупным планом'],[25,'Ретроиздание'],[50,'Серебряная фольга'],[100,'Именное золото']] as const;
export function RewardDesk({s,api,refresh,full=false,insideCareer=false}:Props&{full?:boolean;insideCareer?:boolean}){
 const [busy,lock]=useState(false),[msg,report]=useState(''),[receipt,setReceipt]=useState<string[]>([]);
 const h=s.hub,ready=h?.ready||[],choice=h?.ladder?.filter((a:any)=>a.choices.length)||[];
 const next=h?.ladder?.[s.career.level];
 const target=s.collection.kits.find(k=>k.id===s.preferences?.goal&&!s.owned.includes(k.id));
 const closest=h?.sets?.map((set:any,i:number)=>({...set,i})).filter((a:any)=>a.count>0&&a.total>a.count).sort((a:any,b:any)=>a.total-a.count-b.total+b.count)[0];
 const first=(h?.first||s.career.level>=2)&&!h?.star;
 async function take(data:any){
  if(busy)return;lock(true);report('');setReceipt([]);
  try{const r=await api('hub',data);await refresh();
   if(data.action==='collect'){const {items,coins,xp}=r.result;setReceipt(items);report(items.length?['Получено',coins?'+'+coins+' монет':'',xp?'+'+xp+' XP':''].filter(Boolean).join(' · '):'Всё уже получено')}
   else report('Подарок получен')
  }catch(e:any){report(e.message)}finally{lock(false)}
 }
 if(!h?.ready||!full&&!ready.length&&!msg&&!choice.length&&!first)return null;
 return <section className="bv-desk" aria-label="Центр наград">
 <header><Gift size={22}/><div><strong>{ready.length?'Награды · '+ready.length:choice.length||first?'Выберите подарок':'Мои награды'}</strong>
 {ready.length>0&&<p>Сейчас · {ready[0].title}{ready[0].coins?' · +'+ready[0].coins+' монет':''}{ready[0].xp?' · +'+ready[0].xp+' XP':''}{ready.length>1?' и ещё '+(ready.length-1):''}</p>}</div></header>
 {!!ready.length&&<><p>В доступных наградах · {ready.reduce((n:number,a:any)=>n+(a.coins||0),0)} монет · {ready.reduce((n:number,a:any)=>n+(a.xp||0),0)} XP</p><Button disabled={busy} onClick={()=>take({action:'collect'})}>{busy?'Получаем…':'Забрать всё'}</Button>
 <details><summary>Что внутри</summary>{ready.map((a:any,i:number)=><p key={i}>{a.title}{a.coins?' · +'+a.coins+' мон.':''}{a.xp?' · +'+a.xp+' XP':''}</p>)}</details></>}
 {msg&&<div role="status">{msg}{!!receipt.length&&<details><summary>Получено · {receipt.length}</summary>{receipt.map((t,i)=><p key={i}>{t}</p>)}</details>}</div>}
 {first&&<Link href="/club?tab=career#first-star">Первый вызов · выбрать игрока →</Link>}
 {choice.map((a:any)=>{const fresh=a.choices.filter((k:string)=>!s.owned.includes(k));
 return <details key={a.level}><summary>{a.title} · бесплатно</summary><div className="bv-presents">{(fresh.length?fresh:a.choices.slice(0,1)).map((id:string)=>{
 const k=s.collection.kits.find(v=>v.id===id)!;return <button key={id} disabled={busy} onClick={()=>take({action:'selectGift',level:a.level,item:id})}><img loading="lazy" src={k.image} alt=""/>{fresh.length?k.player:'Все собраны · +35 монет'}</button>
 })}</div></details>})}
 {next&&s.career.next&&<div className="bv-next-reward"><small>Уровень {next.level} · ещё {s.career.next.xp-s.career.xp} XP</small><b>{next.title}</b>
 {full&&<div>{s.collection.kits.filter(k=>!k.archived&&k.level===next.level).slice(0,3).map(k=><img key={k.id} src={assetPath(k.image)} loading="lazy" alt={k.player||k.name}/>)}<span>Откроются образы уровня</span></div>}</div>}
 {full&&target&&<Link href={'/shop?player='+encodeURIComponent(target.player||target.name)}>Цель · {target.player} · {target.level>s.career.level?'уровень '+target.level:target.price>s.user.balance?'ещё '+(target.price-s.user.balance)+' монет':'уже доступен'} →</Link>}
 {full&&closest&&<Link href={'/club?tab=career&series='+closest.i+'#bv-album'}>До серии «{closest.title}» осталось {closest.total-closest.count} · {closest.prize} →</Link>}
 {full?<><progress aria-label="Опыт уровня" value={s.career.next?s.career.xp-s.collection.tiers[s.career.level-1].xp:1} max={s.career.next?s.career.next.xp-s.collection.tiers[s.career.level-1].xp:1}/>
 <p>{s.career.xp} XP · {s.career.tier}</p>
 {s.career.xp<5400&&<p>Ближайшие 10 монет через {100-s.career.xp%100} XP</p>}
 {h.book&&(!full||!insideCareer)&&<Link href="/club?tab=career#match-prints">Мои билеты · {h.book.tickets.length}{h.book.pending.length?' · можно забрать '+h.book.pending.length:''} →</Link>}
 {h.prizes.length>0&&<details><summary>Моя витрина</summary><div className="bv-medallions">
 {h.ladder.filter((a:any)=>[3,4,9,10].includes(a.level)&&a.claimed).map((a:any)=><span key={a.level}>★ {a.title}</span>)}
 {h.sets.filter((a:any)=>a.claimed).map((a:any)=><span key={a.title}>◆ {a.prize}</span>)}
 {h.prizes.includes('hall')&&<span>★ Пять финалов</span>}</div><p>В комнате можно увидеть заработанные знаки и награды.</p></details>}
 <details><summary>Все уровни и подарки</summary>
 <p>За каждые 100 XP до 5400 получаете ещё 10 монет. Уже есть подарочный предмет? Он принесёт 35 монет.</p>
 {h.ladder.map((a:any,i:number)=><div className="bv-rung" data-current={a.level===s.career.level} key={a.level}><b>{a.level}</b><div>{a.title}<p>{s.collection.tiers[i].xp} XP · {s.collection.kits.filter(k=>!k.archived&&k.level===a.level).length} образов</p></div><span>{a.choices.length?'Выбор':a.claimed?'✓':a.level===2&&a.open?'Выбор':a.open?'Готово':''}</span></div>)}</details>
 <details><summary>Карточки истории · {h.collected.length}/82</summary><p>За каждую серию получите 25 монет и памятную табличку в комнату. Пять отметок в музее дают 15 монет и 10 XP.</p>
 {h.sets.map((a:any,i:number)=><Link className="bv-rung" key={i} href={'/club?tab=career&series='+i+'#bv-album'}><Ticket size={18}/><div>{a.title}<p>{a.count}/{a.total} · {a.prize}</p></div>{a.claimed?'✓':<ChevronRight size={16}/>}</Link>)}</details>
 <Link prefetch={false} href="/city?room=home">Открыть свою комнату в 3D →</Link></>:<Link href="/profile?tab=tasks">Уровни и награды →</Link>}
 </section>
}

export function CollectibleFile({s,item,api,refresh}:Props&{item:Collectible}){
 const ref=useRef<HTMLDialogElement>(null),[pending,lock]=useState(false),[error,set]=useState(''),[open,show]=useState(false);
 useEffect(()=>{if(open)ref.current?.showModal()},[open]);
 const h=s.hub,games=h?.games[item.id]||0;
 const [version,setVersion]=useState('');
 const prints:Print[]=open?h?.book?.tickets.filter((t:Print)=>t.kit===item.id)||[]:[];
 const chosen=prints.find(t=>t.id===version);
 const coach=item.name==='Тренеры',name=item.player+(coach?', тренер':'');
 const docs=archive.find(d=>d.name===name)||archive.find(d=>d.name===item.player);
 const cards=editions.flatMap((e,i)=>e.names.flatMap((n,j)=>n===docs?.name?[{...e,key:'v1-'+i+'-'+j}]:[]));
 const style=milestones.filter(([n])=>h?.medals.includes('badge:'+item.id+':'+n)).at(-1)?.[0]||0;
 async function unlock(key:string){
  lock(true);set('');try{await api('hub',{action:'card',item:key});await refresh()}catch(e:any){set(e.message)}finally{lock(false)}
 }
 return <><button className="bv-open-file" onClick={()=>{show(true)}}>Досье · {games} {games%100>=11&&games%100<=14?'игр':games%10===1?'игра':games%10>=2&&games%10<=4?'игры':'игр'}{h?.book?.tickets.some((t:Print)=>t.kit===item.id)?' ✦':''}</button>
 {open&&createPortal(<dialog className="bv-file" ref={ref} onClose={()=>show(false)} aria-label={item.player} onClick={e=>{if(e.target===e.currentTarget)ref.current?.close()}}>
 {open&&<article><button aria-label="Закрыть" onClick={()=>ref.current?.close()}><X/></button>
 {prints.length>0&&<label className="bv-version-select">Матчевые издания · {prints.length}
 <select value={chosen?.id||''} onChange={e=>setVersion(e.target.value)} aria-label="Издание персонажа"><option value="">Основная карточка</option>
 {prints.map(t=><option value={t.id} key={t.id}>{new Date(t.kickoff).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'})} · {metals[t.rank]}</option>)}</select></label>}
 <div className="bv-edition" data-foil={chosen?.rank} data-rank={chosen?0:style}><CollectionScene kit={item} background={s.collection.backgrounds?.find(b=>b.id===s.career.background)} square/>{chosen?<><span className="bv-metal-tag">{'✦'.repeat(chosen.rank+1)} · {metals[chosen.rank]}</span><b>{chosen.home}　{chosen.h}–{chosen.a}　{chosen.away}</b></>:style>0&&<b>{style===100?(s.local?'1899':s.user.name):milestones.find(([n])=>n===style)?.[1]}</b>}</div>
 <h2>{item.player}</h2><p>{coach?'Тренер':item.name} · {s.owned.includes(item.id)?'В коллекции':item.price+' монет · уровень '+item.level}</p>
 {chosen?<Button variant="outline" onClick={()=>window.dispatchEvent(new CustomEvent('bv:show-prize',{detail:{print:chosen.id}}))}>Открыть издание</Button>:s.owned.includes(item.id)&&<Button variant="outline" onClick={()=>replayCard(item.id)}>Повторить открытие</Button>}
 {docs?.games!=null&&<p>В архиве клуба · {docs.games} матчей{docs.goals!=null?' · '+docs.goals+' голов':''}</p>}
 {docs&&<><strong>{docs.years}</strong><p>{docs.story}</p><a href={docs.url} target="_blank" rel="noreferrer">Архив клуба ↗</a></>}
 {cards.map(c=><div key={c.key}>{c.title} · {h.collected.includes(c.key)?'В альбоме':h.free?<Button disabled={pending} onClick={()=>unlock(c.key)}>В альбом бесплатно · {h.free}</Button>:<Link href="/club?tab=career#bv-album">Открыть в альбоме →</Link>}</div>)}
 {error&&<p role="alert">{error}</p>}
 <strong>Вместе на матчах · {games}</strong><p>Засчитывается первый прогноз счёта, состава или фэнтези на каждый матч в этом образе. Заберите награду в карьере, чтобы изменить оформление досье.</p>
 {milestones.map(([n,t])=><div className="bv-rung" key={n}><Star size={15}/>{t}<span>{h.medals.includes('badge:'+item.id+':'+n)?'✓':Math.min(games,n)+'/'+n}</span></div>)}
 </article>}</dialog>,document.body)}</>
}

const signTitles:Record<string,string>={first:'Дебют',sniper:'Точно в цель',home:'Своя трибуна',diamond:'Бриллиант',month:'В ритме клуба',clasico:'Я знал!'};
export function House({s,api,refresh}:Props){
 const params=useSearchParams(),code=params?.get('visit'),h=s.hub;
 const [guest,visit]=useState<any>(),[msg,report]=useState(''),[busy,lock]=useState(false);
 const [url,link]=useState('');
 const portraits=new Set(h.collected.map((id:string)=>albumFigure(s,id)?.id));
 const editWall=params?.get('wall')==='1';
 useEffect(()=>{
  if(!editWall)return;
  const frame=requestAnimationFrame(()=>document.getElementById('spotlight')?.scrollIntoView({block:'start'}));
  return()=>cancelAnimationFrame(frame)
 },[editWall]);
 useEffect(()=>{link(h.openCode?location.origin+assetPath('/profile')+'?tab=friends&visit='+h.openCode:'')},[h.openCode]);
 useEffect(()=>{let alive=true;visit(null);report('');if(code)api('hub',{action:'visit',code}).then(r=>{if(alive)visit(r.result)}).catch(e=>{if(alive)report(e.message)});return()=>{alive=false}},[code,api,h.sharing]);
 async function act(data:any){
  lock(true);report('');
  try{const r=await api('hub',data);if(data.action==='applaud')visit(r.result);else {await refresh();if(data.action==='openHouse'&&!data.open&&guest?.self)visit(null)}}
  catch(e:any){report(e.message)}finally{lock(false)}
 }
 return <section className="bv-desk">
 {guest&&<><h2>{guest.self?'Так вас видят гости':'В гостях у болельщика'}</h2>
 <strong>{s.collection.kits.find(k=>k.id===guest.kit)?.player}</strong>
 <div className="bv-compare">{[['Уровень',guest.level,s.career.level],['В альбоме',guest.cards,h.collected.length],['Награды',guest.medals,h.medals.length]].map(([title,a,b])=><div key={title}>{title}<p>Хозяин {a} · вы {b}</p></div>)}</div>
 {guest.displaySigns?.length>0&&<div className="bv-medallions">{guest.displaySigns.map((k:string)=><span key={k}>★ {signTitles[k]}{h.displaySigns?.includes(k)?' · тоже на вашей витрине':''}</span>)}</div>}
 {!!guest.xi.length&&<p>Сборная мечты · {guest.xi.map((id:string)=>s.collection.kits.find(k=>k.id===id)?.player).join(', ')}</p>}
 <Link prefetch={false} href={'/city?room=home&visit='+encodeURIComponent(code!)}>Войти в комнату друга →</Link>
 <Button disabled={busy||guest.self||guest.liked} onClick={()=>act({action:'applaud',code})}>{guest.self?'Аплодисменты':guest.liked?'Аплодисменты отправлены':'Аплодировать'} · {guest.applause}</Button>
 {!guest.self&&(guest.comparison?<div className="bv-slip"><b>Личные встречи за сезон</b>
 {guest.comparison.map((a:any)=><details key={a.kind}><summary>{a.kind==='prediction'?'Счёт':'Фэнтези'} · {a.count?('В '+a.wins+' · Н '+a.draws+' · П '+(a.count-a.wins-a.draws)):'Нет общих результатов'}</summary>
 {a.last.length>0&&<p>За последние {a.last.length} · вы {a.last.reduce((n:number,g:any)=>n+g.me,0)}, друг {a.last.reduce((n:number,g:any)=>n+g.friend,0)} очков</p>}
 {a.last.map((g:any)=>{const m=s.matches.find(v=>v.id===g.match);return m?<p key={m.id}>{m.home} — {m.away} · вы {g.me}, друг {g.friend} очков</p>:null})}</details>)}</div>:<p>Для сравнения оба болельщика должны открыть свои комнаты и разрешить сравнение результатов.</p>)}
 <Link href="/fan-zone?tab=friends">Создать дуэль на матч →</Link></>}
 <h2>Моя комната</h2>
 {url&&<label className="bv-slip"><span><input type="checkbox" disabled={busy} checked={!!h.sharing} onChange={e=>act({action:'sharing',on:e.target.checked})}/> Сравнивать сезон с гостями</span><small>Гости по ссылке с таким же разрешением увидят очки за общие завершённые матчи и фэнтези. Кошелёк и сами прогнозы скрыты.</small></label>}
 {h.displaySigns?.length>0&&<div className="bv-medallions">{h.displaySigns.map((k:string)=><span key={k}>★ {signTitles[k]}</span>)}</div>}
 {url&&<Link href={'/profile?tab=friends&visit='+encodeURIComponent(h.openCode)}>Посмотреть глазами гостя →</Link>}<p>Аплодисменты · {h.applause}. По ссылке видны образ, портрет, выставленный билет и его редкость, уровень, награды, сборная мечты и оформление. Закрытие комнаты отменяет старую ссылку.</p>
 {url&&<><input aria-label="Ссылка на комнату" readOnly value={url} onFocus={e=>e.target.select()}/><Button onClick={async()=>{try{await navigator.clipboard.writeText(url);report('Ссылка скопирована')}catch{report('Выделите ссылку и скопируйте её')}}}>Скопировать ссылку на комнату</Button></>}
 <Button variant="outline" disabled={busy} onClick={()=>act({action:'openHouse',open:!url})}>{url?'Закрыть комнату':'Открыть комнату по ссылке'}</Button>
 {msg&&<p role="status">{msg}</p>}
 <details id="spotlight" open={editWall||undefined}><summary>Портрет на стене · {s.collection.kits.find(k=>k.id===h.spotlight)?.player||'Автоматически'}</summary>
 <p>Повесьте любимый образ или карточку из альбома. Портрет виден гостям. Выбранная форма останется прежней.</p>
 <select aria-label="Портрет на стене" disabled={busy} value={h.spotlight||''} onChange={e=>act({action:'spotlight',item:e.target.value||null})}>
 <option value="">Текущий образ</option>
 {s.collection.kits.filter(k=>!k.archived&&(s.owned.includes(k.id)||portraits.has(k.id))).map(k=><option value={k.id} key={k.id}>{k.player}</option>)}
 </select></details>
 {h.book?.seasons.filter((y:any)=>y.earned).map((y:any)=><Button key={y.start} variant="outline" disabled={busy||h.interior==='velvet:'+y.start} onClick={()=>act({action:'interior',theme:'velvet:'+y.start})}>Ночь финала · {y.start}/{String(y.start+1).slice(-2)} {h.interior==='velvet:'+y.start?'✓':'· выбрать'}</Button>)}
 <details><summary>Интерьер · {h.interior.startsWith('velvet:')?'Ночь финала':({classic:'Классика',sea:'Средиземноморье',wine:'Гранатовый'} as Record<string,string>)[h.interior]}</summary>
 <div className="bv-presents">{[['classic','Классика'],['sea','Средиземноморье'],['wine','Гранатовый']].map(([theme,title])=>{
 const pay=theme!=='classic'&&!s.owned.includes('interior:'+theme);
 return <button key={theme} data-theme={theme} disabled={busy||theme===h.interior} onClick={()=>{if(!pay||confirm('Купить интерьер «'+title+'» за 60 монет?'))void act({action:'interior',theme,purchase:pay})}}>{title} · {pay?'60 монет':theme===h.interior?'Выбран':'Выбрать'}</button>
 })}</div></details>
 <Link prefetch={false} href="/city?room=home">Домой в 3D →</Link>
 </section>
}
