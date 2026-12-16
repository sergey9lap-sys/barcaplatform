'use client'
import {useEffect,useRef,useState} from 'react'
import type {State,Game} from '@/lib/telegram/types'
import {debate} from '@/lib/telegram/city-debate.mjs'
import {assetPath} from '@/lib/asset-path'
import {WalkMoments} from './moments'
import {actions,people,date,decor,fixture} from './calendar'
import {rooms3D,roomPath} from './rooms'
import {Lockers,Seat} from './season-match'
import {Desk,Archive} from './season-history'
import {Scouts} from './season-scout'
import './season.css'

export default function Season({perform,room,s,api,go,refresh,cal,visit,layout,items,issue,tune,showBook,exitPitch,vantage,wear,openWalk}:any){
 const [book,read]=useState<any>(null),[club,files]=useState<any>(null)
 const [busy,wait]=useState(false),[notice,report]=useState(''),[again,retry]=useState(0)
 const [slot,choose]=useState(0),[tab,pick]=useState(0),[camera,change]=useState(-1)
 const [look,preview]=useState(s.career.kit)
 const [furniture,place]=useState<string[]>([])
 const [finds,collect]=useState<string[]>([])
 const id='bv:city:snap:'+s.user.id
 const lock=useRef(false)
 const [now,setNow]=useState(s.serverTime)
 const {game:g,latest}=cal
 const who=people[room],match=cal.game||cal.next
 const game=tab&&latest?latest:match||g||latest
 const [failed,fail]=useState(false)
 useEffect(()=>{
  let ended=false
  const start=Date.now(),timer=room==='plaza'?setInterval(()=>setNow(s.serverTime+Date.now()-start),1000):null
  try{const v=JSON.parse(localStorage.getItem(id)||'[]');if(Array.isArray(v))collect(v.filter(x=>typeof x==='string'))}catch{}
  const extra=['training','street','office'].includes(room)
  fail(false)
  Promise.all([api('hub',visit?{action:'visit',code:visit}:{action:'city'}),extra?api('club'):null]).then(([r,c])=>{
   if(ended)return
   read(r.result);place(r.result.decor?.length?r.result.decor:['empty','empty','empty']);files(c)
  }).catch(()=>{if(!ended)fail(true)})
  return()=>{ended=true;if(timer)clearInterval(timer)}
 },[again,room,id,visit])
 async function save(p:any){
  if(lock.current)return
  lock.current=true;wait(true);report('')
  try{
   const r=await api('hub',visit?{action:'applaud',code:visit}:{action:'city',...p})
   read(r.result)
   if(p.cmd==='decor'){layout(r.result.decor);report('Сохранено. Выйди из редактора, чтобы увидеть комнату.')}
   else report(visit?'Аплодисменты переданы':'Готово')
   tune(0)
  }catch(e:any){report(e.message||'Не удалось сохранить. Повтори действие.')}
  finally{lock.current=false;wait(false)}
 }
 function remember(k:string){
  const vals=[...finds.filter(x=>x.split('@')[0]!==k.split('@')[0]),k]
  try{localStorage.setItem(id,JSON.stringify(vals));collect(vals);report('Сохранено на этом устройстве');tune(0)}catch{report('Нет места для снимка')}
 }
 const common={s,book,busy,go,save,room}
 function Body(){
  if(room==='plaza'){
   const left=g?Math.max(0,Math.floor((Date.parse(g.kickoff)-now)/1000)):0
   return <><div className="sq-poster"><small>{cal.label} · {g?.competition||'1899'}</small><h3>{g?fixture(g):'Барселона'}</h3>
   {g&&<p>{date(g.kickoff)} · {new Date(g.kickoff).toLocaleTimeString('ru',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'})} МСК</p>}
   {left>0&&<b>{Math.floor(left/86400)} дн. {new Date((left%86400)*1000).toISOString().slice(11,19)}</b>}</div>
   <button className="hall-action" onClick={()=>go(cal.todayGame?roomPath('stadium'):roomPath('locker'))}>{cal.todayGame?'Занять место на трибуне':'Собрать состав в раздевалке'}</button>
   <button onClick={()=>go('/matches')}>Календарь</button></>
  }
  if(room==='locker'||room==='bar'){
   const bar=room==='bar',v=book.votes?.find((x:any)=>x.game===game?.id)
   const topic=game&&debate(game)
   const canVote=game?.reviewed&&game.status==='upcoming'&&!game.starting?.length&&Date.parse(game.kickoff)>s.serverTime
   return <>{latest&&match&&latest.id!==match.id&&<div className="sq-choices">{['Ближайшая игра','Последняя игра'].map((n,i)=><button key={n} aria-pressed={tab===i} onClick={()=>pick(i)}>{n}</button>)}</div>}
   {!game?<p>Пока нет доступных матчей</p>:bar?<><small>{fixture(game)}</small><h3>{topic?.[0]||'Состав пока не даёт пар для сравнения'}</h3>
   {topic?.slice(1).map((player:string)=><button key={player} aria-pressed={v?.choice===player} disabled={!canVote||busy||!!v} onClick={()=>save({cmd:'vote',key:game.id,player})}>
   {s.players.find((p:any)=>p.id===player)?.name||player} {v?' · '+(v.counts.find((c:any)=>c.choice===player)?.n||0):''}
   {game.starting?.includes(player)?' · в старте':''}</button>)}
   {v&&<p>Твой выбор отмечен золотом. Числа показывают голоса за твоим столом.</p>}
   {!canVote&&<p>Голосование закрыто. Проверяем попадание в старт, без догадок о позиции.</p>}
   <button onClick={()=>go('/fan-zone?tab=friends')}>К прогнозам друзей</button></>:<Lockers key={game.id} s={s} g={game} go={go} api={api} refresh={refresh}/>}</>
  }
  if(room==='stadium')return <Seat {...common} g={cal.todayGame?g:null}/>
  if(room==='tunnel')return <><div className="sq-poster"><small>{game?.competition||'1899'}</small><h3>{game?fixture(game):'Камп Ноу'}</h3></div>
   <button className="hall-action" onClick={exitPitch}>Выйти под шум трибун</button><button onClick={()=>go(roomPath('locker'))}>Вернуться в раздевалку</button></>
  if(room==='field')return <><p>Выбери ракурс. Чтобы вернуться к прогулке, коснись кнопки под камерой.</p>{['У кромки','У углового флажка','Слева от ворот'].map((label,j)=><button key={label} onClick={()=>{change(j);vantage(j)}} aria-pressed={camera===j}>{label}</button>)}<button onClick={()=>go(roomPath('stadium'))}>На трибуну</button></>
  if(room==='home'){
   if(visit)return <><h3>В гостях · уровень {book.level}</h3><p>Аплодисментов · {book.applause}</p><button disabled={book.self||book.liked||busy} onClick={()=>save({})}>{book.liked?'Уже аплодировали':'Аплодировать'}</button><button onClick={()=>go(roomPath('home'))}>В свою комнату</button></>
   const owned=(s as State).souvenirs?.items.filter(v=>v.owned)||[]
   const earned={...(book.tickets?.length?{'visit-pass':'Мой абонемент'}:{}),...(book.scout?{'scout-book':'Блокнот скаута'}:{})}
   const furnishings:Record<string,string|undefined>={...decor,...earned,...Object.fromEntries(owned.map(x=>[x.id,x.name]))}
   return <><div className="sq-choices">{['У окна','Справа','У двери'].map((k,i)=><button key={i} aria-pressed={i===slot} onClick={()=>choose(i)}>{k}</button>)}</div>
   <div className="sq-choices">{Object.entries(decor).map(([k,v])=><button key={k} aria-pressed={furniture[slot]===k} onClick={()=>place(furniture.map((x,i)=>i===slot?k:x))}>{v}</button>)}</div>
   <details><summary>Только за достижения · {Object.keys(earned).length}/2</summary>
   {!book.tickets?.length&&<p>Абонемент в рамке — отметь первое посещение на трибуне.</p>}
   {!book.scout&&<p>Блокнот скаута — выбери трёх воспитанников на базе.</p>}
   <div className="sq-choices">{Object.entries(earned).map(([k,v])=><button key={k} aria-pressed={furniture[slot]===k} onClick={()=>place(furniture.map((x,i)=>i===slot?k:x===k?'empty':x))}>{v}</button>)}</div></details>
   {owned.length>0&&<details><summary>Мои сувениры · {owned.length}</summary><div className="sq-pick">{owned.map(v=><button key={v.id} aria-pressed={furniture[slot]===v.id} onClick={()=>place(furniture.map((k,i)=>i===slot?v.id:k===v.id?'empty':k))}><img src={assetPath(v.thumb)} alt=""/>{v.name}</button>)}</div></details>}
   <small>{furniture.map(k=>furnishings[k]).join(' · ')}</small>
   <button className="hall-action" disabled={busy} onClick={()=>save({cmd:'decor',items:furniture})}>Расставить в комнате</button>
   <button onClick={()=>go('/profile?tab=friends')}>Выставить награды и пригласить гостей</button>
   <small>Моя история · {book.tickets?.length||0} посещений</small>
   {book.tickets?.slice(0,3).map((t:any)=>s.matches.find((g:Game)=>g.id===t.id)).filter(Boolean).map((g:Game)=><button key={g.id} onClick={()=>go('/matches/'+g.id)}>{fixture(g)} · {date(g.kickoff)}</button>)}
   {book.talents?.length>0&&<button onClick={()=>go(roomPath('training'))}>Мои воспитанники · {book.talents.length}/3</button>}
   {finds.map(key=>{const year=Number(key.split('@')[0].slice(4)),item=items.find((e:any)=>e.year===year);return item&&<button className="sq-wall" key={key} style={{backgroundImage:'url('+assetPath('/telegram/hall/'+year+'.jpg')+')',backgroundPosition:(key.split('@')[1]||50)+'% center'}} onClick={()=>go(roomPath('hall')+'&year='+year)}><b>{key.startsWith('clue')?'Загадка':'Мурал'} · {year}</b></button>})}
   <button onClick={()=>go(roomPath('alley'))}>Снять мурал в переулке</button></>
  }
  if(room==='shop'){
   const kits=(s as State).collection.kits.filter(k=>k.kind==='model'&&!k.archived),k=kits.find(x=>x.id===look)||kits[0]
   return <>{k&&<><div className="sq-mirror"><img src={assetPath(k.image)} alt={k.player||k.name}/></div>
   <select aria-label="Форма для примерки" value={k.id} onChange={e=>preview(e.target.value)}>{kits.map(x=><option key={x.id} value={x.id}>{x.player||x.name}</option>)}</select>
   <button className="hall-action" onClick={()=>wear(k.id)}>Примерить в городе</button><p>Примерка не меняет коллекцию и не списывает монеты.</p></>}
   <button onClick={()=>go('/shop')}>К покупке и условиям открытия</button></>
  }
  if(['office','training','street'].includes(room))return <Scouts {...common} club={club}/>
  if(room==='news')return <Desk {...common} g={match||g} latest={latest}/>
  return <Archive {...common} items={items} issue={issue} tune={tune} showBook={showBook} remember={remember} finds={finds}/>
 }
 return <div className="sq-season">
 <small>1899　/　{rooms3D[room]}</small><h2>{visit?'В гостях':actions[room]}</h2>
 {who&&<div className="sq-quote"><strong>{who[0]}</strong><p>{who[1]}</p></div>}
 {failed?<button onClick={()=>retry(again+1)}>Не удалось открыть дневник. Повторить</button>:!book?<p>Открываем дневник…</p>:Body()}
 {notice&&<p role="status">{notice}</p>}
 {!visit&&perform&&<WalkMoments room={room} user={s.user.id} day={cal.today} perform={perform} go={go}/>}
 <button className="sq-walk" onClick={openWalk}>Пройти по кварталу →</button>
 </div>
}
