import {useState,useRef} from 'react'
import type {State,Game,Player} from '@/lib/telegram/types'
import {assetPath} from '@/lib/asset-path'
import {fixture,date} from './calendar'

const roles=['ВР','ЛЗ','ЦЗ','ЦЗ','ПЗ','ЦП','ЦП','АП','ЛФ','ЦФ','ПФ']
const positions=[[50,89],[17,68],[39,72],[61,72],[83,68],[35,51],[65,51],[50,35],[18,21],[50,13],[82,21]]
function fits(p:Player,i:number){
 const role=i===0?'GK':i<5?'DF':i<8?'MF':'FW'
 return p.position===role||(role==='DF'&&['brian-farinas','de-jong'].includes(p.id))||
  (role==='MF'&&['eric-garcia','christensen','raphinha'].includes(p.id))
}
export function Lockers({s,g,api,refresh,go}:{s:State;g:Game;api:(key:string,b?:any)=>Promise<any>;refresh:()=>Promise<void>;go:(url:string)=>void}){
 const saved=s.entries.find(e=>e.match_id===g.id&&e.kind==='lineup')?.data
 const [ids,set]=useState(()=>{
  const order=Array<string>(11).fill('')
  for(const id of saved?.ids||[]){
   const p=s.players.find(p=>p.id===id),loc=saved?.positions?.[id]
   const open=order.map((v,i)=>i).filter(i=>!order[i]&&p&&(i===0)===(p.position==='GK'))
   const score=(i:number)=>loc?Math.hypot(positions[i][0]-loc.x,positions[i][1]-loc.y):fits(p!,i)?0:100
   if(open.length)order[open.sort((i,j)=>score(i)-score(j))[0]]=id
  }
  return order
 })
 const [current,select]=useState(-1),[busy,wait]=useState(false),[notice,message]=useState(''),[dirty,edit]=useState(false)
 const ref=useRef<HTMLDivElement>(null)
 const allowed=g.reviewed&&g.status==='upcoming'&&Date.parse(g.kickoff)>s.serverTime
 const pool=s.players.filter(p=>p.active!==false&&(!g.pool?.length||g.pool.includes(p.id)))
 const count=ids.filter(Boolean).length
 const game='/matches/'+encodeURIComponent(g.id)
 function choose(i:number){if(!allowed||busy)return;select(i);requestAnimationFrame(()=>ref.current?.scrollIntoView({block:'nearest'}))}
 function swap(i:number,j:number){
  if(!allowed||busy||i<1||j<1||i>10||j>10||i===j)return
  const next=ids.slice();[next[i],next[j]]=[ids[j],ids[i]];set(next);edit(true);message('');select(-1)
 }
 async function submit(){
  if(!allowed||busy||count!==11)return
  wait(true);message('')
  try{
   await api('entry',{kind:'lineup',matchId:g.id,data:{ids,positions:Object.fromEntries(ids.map((id,i)=>[id,{x:positions[i][0],y:positions[i][1]}]))}})
   edit(false);message('Состав сохранён. Футболки на местах.')
   await refresh().catch(()=>message('Состав принят. Для обновления сцены зайдите снова.'))
  }catch(e:any){message(e.message||'Не удалось сохранить состав. Попробуйте ещё раз.')}finally{wait(false)}
 }
 const known=g.starting?.length===11
 return <>
 <p>{fixture(g)} · {known?ids.filter(id=>g.starting.includes(id)).length+' из 11 в старте':count+' / 11'}</p>
 <div className="sq-locks">{ids.map((id,i)=>{
 const p=s.players.find(p=>p.id===id)
 return <button key={i} disabled={busy||!allowed} aria-label={'Шкафчик '+(i+1)+' '+roles[i]} aria-pressed={i===current} draggable={!!p&&i>0&&allowed}
 onDragStart={e=>e.dataTransfer.setData('text/plain',String(i))} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();swap(Number(e.dataTransfer.getData('text/plain')),i)}}
 onClick={()=>choose(current===i?-1:i)}>
 <small>{roles[i]} {known&&id?(g.starting.includes(id)?'✓':'×'):''}</small><b>{p?p.number||'★':'+'}</b><span>{p?.name.split(' ').at(-1)||'Свободно'}</span></button>
 })}</div>
 {current>=0&&<div className="sq-pick" ref={ref}><small>{roles[current]} · замена или обмен</small>{pool.filter(p=>fits(p,current)&&p.id!==ids[current]).map(p=><button key={p.id} onClick={()=>{
 const j=ids.indexOf(p.id);if(j>=0){swap(j,current);return}
 set(ids.map((v,i)=>i===current?p.id:v));edit(true);select(-1);message('')
 }}><img src={assetPath(p.image)} alt=""/>{p.name}{ids.includes(p.id)&&' ⇄ '+roles[ids.indexOf(p.id)]}</button>)}</div>}
 {allowed&&<button className="hall-action" disabled={busy||count!==11||!dirty} onClick={submit}>{busy?'Сохраняем…':!dirty&&count===11?'Состав сохранён':'Сохранить состав'}</button>}
 {notice&&<p role="status">{notice}</p>}
 {!allowed&&!known&&<p>Редактирование закрыто. Сверка появится после публикации стартовых 11.</p>}
 {known&&<details><summary>Стартовый состав клуба</summary>{g.starting.map(id=><p key={id}>{ids.includes(id)?'✓ ':''}{s.players.find(p=>p.id===id)?.name||id}</p>)}</details>}
 <div className="sq-choices"><button onClick={()=>go(game+'?tab=lineup')}>На поле</button><button onClick={()=>go('/fantasy?match='+g.id)}>Фэнтези</button></div>
 </>
}
export function Seat({g,book,s,save,busy,go}:any){
 const seat=book.seat-1,here=g&&book.tickets?.some((k:any)=>k.id===g.id)
 const mosaic=book.mosaic?.find((m:any)=>m.id===g?.id)
 return <><div className="sq-pass"><small>ABONAMENT · 1899 · № {String(book.seat).padStart(5,'0')}</small><h3>{s.user.name}</h3>
 <div>Сектор {101+Math.floor(seat/360)}　 Ряд {1+Math.floor(seat/18)%20}　 Место {1+seat%18}</div>
 <strong>{g?fixture(g):'Матчи сезона'}</strong><small>{g?date(g.kickoff):''}</small></div>
 {g&&<><button className="hall-action" disabled={busy||here} onClick={()=>save({cmd:'seat',key:g.id})}>{here?'✓ Посещение отмечено':'Занять место'}</button>
 <button onClick={()=>go('/matches/'+g.id+(g.status==='upcoming'&&Date.parse(g.kickoff)>s.serverTime?'?board=1':''))}>К матчу</button></>}
 {!g&&<p>Отметить посещение можно в день игры по Москве.</p>}
 {here&&<><small>Мозаика сектора · {mosaic?.colors.length||0} / 96</small>
 <div className="sq-mosaic" aria-label="Цвета болельщиков">{Array.from({length:96},(_,i)=><span key={i} data-color={mosaic?.colors[i]?.color}/>)}</div>
 {mosaic?.mine?<p>Твоя часть мозаики сохранена.</p>:mosaic?.colors.length<96&&<div className="sq-choices">{Object.entries({blue:'Синий',garnet:'Гранатовый',gold:'Золотой'}).map(([color,label])=><button key={color} disabled={busy} onClick={()=>save({cmd:'tile',key:g.id,color})}>{label}</button>)}</div>}</>}
 <small>На трибуне · {book.tickets?.length||0}</small>{book.tickets?.map(({id}:any)=>s.matches.find((m:Game)=>m.id===id)).filter(Boolean).map((m:Game)=><button key={m.id} onClick={()=>go('/matches/'+m.id)}>{date(m.kickoff)} · {fixture(m)}</button>)}
 <button onClick={()=>go('/fan-zone?tab=friends')}>Мои друзья</button></>
}
