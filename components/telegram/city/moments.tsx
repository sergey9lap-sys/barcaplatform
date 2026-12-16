'use client'
import {useEffect,useState} from 'react'
import {roomPath,rooms3D} from './rooms'

type Stop=[string,string,string,string]
const stops:Record<string,Stop>={
 plaza:['Посидеть с кофе','coffee','За кофе хорошо читать свежий выпуск. Найди киоск Кима.','kiosk'],
 kiosk:['Развернуть свежую газету','paper','На обороте снимок верхней трибуны. Пере просил отнести его в редакцию.','news'],
 news:['Снять кадр для выпуска','camera','Она ищет место для рисунка. Загляни в переулок.','alley'],
 alley:['Сфотографировать улицу','phone','На стене остался след старой афиши. Её оригинал во дворе.','courtyard'],
 courtyard:['Рассмотреть старый билет','ticket','Пере сохранил отрывной корешок. В музее можно проверить год финала.','hall'],
 hall:['Рассмотреть гравировку','lens','Кто из воспитанников однажды поднимет такой кубок? Загляни на базу.','training'],
 training:['Открыть блокнот воспитанников','book','У Ориоля готовы наблюдения. Он оставил их у скаутов.','street'],
 street:['Сверить список скаута','board','В кабинете Деку ждут список кандидатов.','office'],
 office:['Развернуть папку Деку','book','А теперь представь фамилию новичка на футболке.','shop'],
 shop:['Рассмотреть футболку','shirt','В раздевалке можно собрать свою стартовую одиннадцатку.','locker'],
 locker:['Показать доску состава','board','За стеной уже слышны трибуны.','tunnel'],
 tunnel:['Достать пропуск','ticket','Из тоннеля открывается вид на поле.','field'],
 field:['Снять панораму трибун','camera','С поля видны все трибуны. А как отсюда выглядит твой сектор?','stadium'],
 stadium:['Поднять шарф','scarf','Марк зовёт всех в клуб к телевизору.','bar'],
 bar:['Присесть за кофе','coffee','После свистка можно заглянуть домой и полистать альбом.','home'],
 home:['Полистать альбом','book','Новый круг начинается у фонтана на площади.','plaza']
}
export function WalkMoments({room,user,perform,go,day}:{room:string;user:string;perform:(kind:string,done:()=>void)=>void;go:(to:string)=>void;day:string}){
 const id='bv:walk:journal:'+user
 const [records,set]=useState<Record<string,string>>({})
 const [blocked,fail]=useState(false)
 useEffect(()=>{try{const r=JSON.parse(localStorage.getItem(id)||'{}');if(r&&typeof r==='object')set(Object.fromEntries(Object.keys(stops).filter(k=>typeof r[k]==='string'&&/^\d{4}-\d\d-\d\d$/.test(r[k])).map(k=>[k,r[k]])))}catch{fail(true)}},[id])
 const item=stops[room]
 if(!item)return null
 const [label,kind,line,next]=item
 const places=Object.keys(stops)
 const count=places.filter(k=>records[k]).length
 const unseen=places.find(k=>!records[k])
 const destination=records[next]&&unseen?unseen:next
 function start(){
  perform(kind,()=>{
   const copy={...records,[room]:day}
   set(copy)
   try{localStorage.setItem(id,JSON.stringify(copy))}catch{fail(true)}
  })
 }
 return <section className="bv-visit-note">
  <small>Прогулка по городу · {count} из 16</small>
  <button className="hall-action" onClick={start}>{label}{records[room]?' ↻':''}</button>
  {records[room]&&<><p>{line}</p>{count===places.length?<><b>Весь город в дневнике</b>{room!=="home"&&<button onClick={()=>go(roomPath("home"))}>Полистать дневник дома →</button>}</>:<button onClick={()=>go(roomPath(destination))}>{destination===next?"Дальше":"Ещё не были"} · {rooms3D[destination]} →</button>}</>}
  {room==='home'&&<details><summary>Мои воспоминания · {count}</summary>
   {Object.keys(stops).filter(k=>records[k]).sort((a,b)=>records[b].localeCompare(records[a])).map(k=><button key={k} onClick={()=>go(roomPath(k))}>{rooms3D[k]} · {records[k].split('-').reverse().join('.')}</button>)}
   {!count&&<p>Начните прогулку на площади. Здесь останутся даты ваших встреч с городом.</p>}
   </details>}
  <small>{blocked?'Сохранение на этом устройстве недоступно':'Дневник хранится на этом устройстве'}</small>
 </section>
}
