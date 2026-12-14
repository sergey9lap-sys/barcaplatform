"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {Award,Diamond,Star,Trophy,Flag,CalendarCheck} from "lucide-react";
import type {State} from "@/lib/telegram/types";
import type {Print} from "./match-prints";

export function FanPassport({s,api,refresh}:{s:State;api:(k:string,b?:unknown)=>Promise<any>;refresh:()=>Promise<void>}){
 const [saving,lock]=useState(false),[message,report]=useState('');
 const published:string[]=s.hub?.displaySigns||[];
 async function share(items:string[]){
  if(saving)return;
  lock(true);report('');
  try{await api('hub',{action:'displaySigns',items});await refresh();report(items.length?'Витрина в комнате обновлена':'Знаки скрыты от гостей')}
  catch(e){report((e as Error).message)}finally{lock(false)}
 }
 const tickets:Print[]=s.hub?.book?.tickets||[];
 const home=tickets.filter(t=>t.home==="Барселона").length;
 const exact=tickets.filter(t=>t.rank>=2).length;
 const counts=new Map<string,number>();
 for(const t of tickets){const key=new Date(t.kickoff).toLocaleDateString("ru",{month:"long",year:"numeric",timeZone:"Europe/Moscow"});counts.set(key,(counts.get(key)||0)+1)}
 const awards=[
  {id:"first",name:"Дебют",label:"Забрать билет за матч",value:tickets.length,n:1,Icon:Flag},
  {id:"sniper",name:"Точно в цель",label:"Угадать точный счёт",value:exact,n:1,Icon:Star},
  {id:"home",name:"Своя трибуна",label:"Собрать 10 билетов домашних матчей",value:home,n:10,Icon:Trophy},
  {id:"diamond",name:"Бриллиант",label:"Угадать счёт и сделать все три прогноза",value:tickets.filter(t=>t.rank===3).length,n:1,Icon:Diamond},
  {id:"month",name:"В ритме клуба",label:"Собрать 5 билетов за один календарный месяц",value:Math.max(0,...counts.values()),n:5,Icon:CalendarCheck},
  {id:"clasico",name:"Я знал!",label:"Угадать точный счёт победы в класико",value:tickets.filter(t=>t.rank>=2&&(t.home==="Барселона"&&t.h>t.a&&/^реал мадрид$/i.test(t.away)||t.away==="Барселона"&&t.a>t.h&&/^реал мадрид$/i.test(t.home))).length,n:1,Icon:Award}
 ];
 const key='bv:pass:'+s.user.id;
 const [pins,pin]=useState<string[]|null>(null);
 useEffect(()=>{try{const ids=JSON.parse(localStorage.getItem(key)||"null");pin(Array.isArray(ids)?ids.slice(0,3):null)}catch{pin(null)}},[key]);
 const earned=awards.filter(a=>a.value>=a.n),shown=pins?.filter(id=>earned.some(a=>a.id===id))??(published.length?published:earned.slice(0,3).map(a=>a.id));
 function toggle(id:string){
   const next=shown.includes(id)?shown.filter(v=>v!==id):[id,...shown].slice(0,3);
   pin(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{}
 }
 return <section className="bv-medals">
 <div className="bv-pass-line"><b>Мои знаки · {earned.length}/{awards.length}</b><span>В комнате · {published.length}/3</span></div>
 {shown.length>0&&<div className="bv-stamps">{shown.map(id=>{const a=earned.find(x=>x.id===id)!;return <button key={id} aria-pressed="true" title="Снять с витрины" onClick={()=>toggle(id)}><a.Icon/>{a.name}</button>})}</div>}
 <details><summary>{earned.length?"Выставить до трёх знаков":"Как заработать первый знак"}</summary>
 <p>Знаки открываются только за собранные билеты. Выбор хранится на устройстве. В комнате гости увидят только те знаки, которые вы выставите. Четвёртый знак заменит последний.</p>
 <ul>{awards.map(a=><li key={a.id}><b>{a.name}</b> · {Math.min(a.value,a.n)}/{a.n}<p>{a.label}</p>{a.value>=a.n&&<button className="bv-try" aria-pressed={shown.includes(a.id)} onClick={()=>toggle(a.id)}>{shown.includes(a.id)?"Снять":"На витрину"}</button>}</li>)}</ul>
 {shown.length>0&&<button className="bv-try" disabled={saving||JSON.stringify(shown)===JSON.stringify(published)} onClick={()=>share(shown)}>Выставить в комнате · {shown.length}/3</button>}
 {published.length>0&&<button className="bv-try" disabled={saving} onClick={()=>share([])}>Скрыть от гостей</button>}
 {message&&<p role="status">{message}</p>}
 <Link href="/profile?tab=friends">Управлять гостевой ссылкой →</Link></details>
 <nav className="bv-pass-index" aria-label="Моя коллекция">
 <Link href="/profile?tab=collection"><strong>Персонажи</strong><span>{s.collection.kits.filter(k=>!k.archived&&s.owned.includes(k.id)).length} из {s.collection.kits.filter(k=>!k.archived).length} →</span></Link>
 <Link href="/club?tab=career#bv-album"><strong>История клуба</strong><span>{s.hub?.collected?.length||0} карточек →</span></Link>
 <Link href="/club?tab=career#match-prints"><strong>Мои матчи</strong><span>{s.hub?.book?.pending?.length?"Забрать · "+s.hub.book.pending.length:"Билеты · "+tickets.length} →</span></Link>
 <Link prefetch={false} href="/city?room=home"><strong>Моя комната</strong><span>Войти →</span></Link></nav>
 </section>
}
