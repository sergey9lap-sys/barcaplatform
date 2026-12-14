import {useState} from 'react'
import {assetPath} from '@/lib/asset-path'
import {calculatePlan} from '@/lib/telegram/transfer-model.mjs'
import {date,fixture} from './calendar'
import type {Game,Player} from '@/lib/telegram/types'

const links:Record<string,string>={'atletic-2':'iker-rodriguez','atletic-5':'alex-campos','atletic-11':'jordi-pesquer','atletic-15':'ebrima-tunkara','atletic-20':'orian-goren','atletic-24':'alex-gonzalez','atletic-25':'hamza','atletic-27':'bisiwu'}
export function academyTrail(a:any,s:any,name:string){
 const id=links[a.id]||s.players.find((p:Player)=>p.name===name)?.id
 const games:Game[]=s.matches.filter((g:Game)=>g.reviewed&&g.status==='finished'&&id&&Date.parse(g.kickoff)>a.at).sort((a:Game,b:Game)=>Date.parse(a.kickoff)-Date.parse(b.kickoff))
 const first=games.find(g=>g.played?.includes(id)||g.starting?.includes(id)||Number(g.stats?.[id]?.minutes)>0)
 const prior=s.matches.some((g:Game)=>g.status==='finished'&&Date.parse(g.kickoff)<=a.at&&(g.played?.includes(id)||g.starting?.includes(id)||Number(g.stats?.[id]?.minutes)>0))
 const events=[['В заявке',games.find(g=>g.pool?.includes(id))],['На поле',first],['В старте',games.find(g=>g.starting?.includes(id))],['Гол',games.find(g=>Number(g.stats?.[id]?.goals)>0)]] as const
 return <div className="sq-paper"><small>С {date(a.at)}</small><h3>{name}</h3>
 {first&&!prior&&<b>★ До первого выхода в архиве</b>}
 {!id&&<p>Ждём появления в составе платформы</p>}
 {events.map(([label,g])=>g&&<p key={label}>{label} · {fixture(g)}</p>)}
 {id&&!events.some(x=>x[1])&&<p>После выбора пока нет записей</p>}</div>
}
export function Scouts({room,club,s,book,save,go,busy}:any){
 const [idx,pick]=useState(0),[chosen,choose]=useState(''),[old,show]=useState(0)
 if(!club?.catalog)return <p>Открываем картотеку…</p>
 if(room==='training'){
  const academy=club.catalog.academy.filter((p:any)=>p.dossier).sort((a:any,b:any)=>Number(b.id==='pol-bernabeu')-Number(a.id==='pol-bernabeu'))
  const p=academy[idx],a=p?.dossier,tracks=book.talents||[]
  if(!p)return <p>В картотеке пока нет досье.</p>
  const tracked=tracks.some((t:any)=>t.id===p.id)
  return <>
  <select aria-label="Воспитанник" value={idx} onChange={e=>pick(+e.target.value)}>{academy.map((x:any,i:number)=><option value={i} key={x.id}>{x.name}</option>)}</select>
  <div className="sq-feature">{a.image&&<img src={assetPath(a.image)} alt=""/>}<div><small>{a.role} · {a.foot}</small><h3>{p.name}</h3><p>{a.story||a.style||p.note}</p></div></div>
  <details><summary>Путь в первую команду</summary><p>{a.firstTeam}</p><p>{a.route}</p></details>
  <button className="hall-action" disabled={busy||!tracked&&tracks.length>=3} onClick={()=>save({cmd:'follow',key:p.id,remove:tracked})}>{tracked?'Убрать и сбросить дату выбора':'Взять под наблюдение'} · {tracks.length}/3</button>
  {tracks.map((t:any)=><div key={t.id}>{academyTrail(t,s,academy.find((x:any)=>x.id===t.id)?.name||t.id)}</div>)}
  <p>Считаем только занесённые на платформу матчи. Первая запись в архиве может отличаться от официального дебюта.</p>
  <button onClick={()=>go('/club?tab=academy')}>Все досье</button></>
 }
 const list=club.catalog.candidates.filter((p:any)=>p.dossier?.category==='rumor')
 const pair=list.map((p:any,i:number)=>[p,list.slice(i+1).find((q:any)=>q.dossier.roleKey===p.dossier.roleKey)]).filter((x:any)=>x[1])
 if(room==='street'){
  if(!pair.length)return <button onClick={()=>go('/club?tab=transfers')}>К досье</button>
  const candidates=pair[(idx+Math.floor(s.serverTime/86400000))%pair.length]
  const pick=candidates.find((p:any)=>p.id===chosen),forecast=book.forecasts?.find((p:any)=>p.id===chosen)
  const news=[...(pick?.dossier.events||[])].sort((a,b)=>b.date.localeCompare(a.date))[0]
  return <><small>{candidates[0].dossier.role} · чей профиль интереснее?</small>
  <div className="sq-pair">{candidates.map((p:any,i:number)=><button key={p.id} disabled={!!chosen} data-chosen={p.id===chosen} onClick={()=>choose(p.id)}>
  {chosen&&p.dossier.image&&<img src={assetPath(p.dossier.image)} alt=""/>}
  <b>{chosen?p.name:['Игрок А','Игрок Б'][i]}</b><span>{p.dossier.foot||'Нога неизвестна'}</span>
  <span>{p.dossier.born?.slice(0,4)||'—'} г. р.</span><span>{p.dossier.value?'≈ '+p.dossier.value+' млн €':'Оценки нет'}</span><span>Контракт · {p.dossier.contract?.slice(0,4)||'—'}</span></button>)}</div>
  {pick&&<><h3>{pick.name} · {pick.dossier.club}</h3><p>{pick.dossier.fit}</p><p>{pick.dossier.risk}</p><small>Оценка из досье · {pick.dossier.valueDate||pick.dossier.checked}</small>
  {news&&<details><summary>Источник · {news.date}</summary><p>{news.text}</p>{/^https?:/.test(news.url)&&<a target="_blank" rel="noreferrer" href={news.url}>Читать источник</a>}</details>}
  {forecast?<p>Мой прогноз · {forecast.yes?'перейдёт':'не перейдёт'}</p>:<><p>Перейдёт в ближайшее окно? Выбор фиксируется один раз.</p><div className="sq-choices">{[true,false].map(v=><button key={String(v)} disabled={busy} onClick={()=>save({cmd:'rumour',key:chosen,yes:v})}>{v?'Да':'Нет'}</button>)}</div></>}</>}
  <button onClick={()=>{pickReset()}}>Другая пара</button><button onClick={()=>go('/city?room=office')}>К Деку →</button></>
 }
 function pickReset(){choose('');pick(idx+1)}
 const plan=club.documents?.find((d:any)=>d.kind==='transfers'&&d.slot==='plan-a')
 const prev=book.plans?.[old],calc=plan&&calculatePlan(plan.data),prior=prev&&calculatePlan(prev.plan)
 return <>
 <div className="sq-paper"><small>Игровая модель · план А</small>{calc?<><h3>{calc.cash.toFixed(1)} млн € в кассе</h3><p>Запас на регистрацию · {calc.room.toFixed(1)} млн €</p><p>{plan.data.deals.map((d:any)=>d.name).join(' · ')||'Без сделок'}</p></>:<h3>Первое трансферное окно</h3>}</div>
 <button onClick={()=>go('/club?tab=transfers&plan=deco')}>Рабочий стол и расчёты</button>
 {plan&&<button disabled={busy||book.plans?.some((v:any)=>v.version===plan.version)} className="hall-action" onClick={()=>save({cmd:'plan'})}>Сохранить копию плана А</button>}
 {prev&&<><select aria-label="Архив планов" value={old} onChange={e=>show(+e.target.value)}>{book.plans.map((p:any,i:number)=><option key={p.version} value={i}>{date(p.at)} · версия {p.version}</option>)}</select>
 <div className="sq-paper"><small>В конверте · последние шесть версий</small><h3>{prior.cash.toFixed(1)} млн €</h3>
 <p>Запас · {prior.room.toFixed(1)} млн €</p>{prev.plan.deals.map((d:any,i:number)=><p key={i}>{d.type==='buy'?'+':'−'} {d.name}</p>)}</div></>}
 <h3>Мои прогнозы</h3>{!book.forecasts?.length&&<p>На улице скаутов выбери кандидата вслепую.</p>}
 {book.forecasts?.map((v:any)=>{const p=list.find((p:any)=>p.id===v.id);return <details key={v.id}><summary>{p?.name||v.id} · {v.yes?'перейдёт':'не перейдёт'}</summary><p>Записано {date(v.at)}</p>{p?.dossier?.events.filter((e:any)=>Date.parse(e.date)>v.at).map((e:any,i:number)=><p key={i}>{e.date} · {e.text}</p>)}</details>})}
 <button onClick={()=>go('/city?room=street')}>Сравнить кандидатов</button></>
}
