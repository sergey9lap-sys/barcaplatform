'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Trophy,Star,BookOpen} from 'lucide-react';
import type {State} from '@/lib/telegram/types';
import {FinalArchive,finals} from './final-archive';

export default function FanShelf({s,api,refresh}:{s:State;api:(p:string,d?:any)=>Promise<any>;refresh:()=>Promise<void>}){
 const seen:number[]=s.hub?.hall??[],favorite:number|null=s.hub?.favoriteFinal??null;
 const [year,set]=useState(favorite??seen[0]??1992),[busy,saving]=useState(false),[error,report]=useState('');
 const votes:Record<number,number>=s.hub?.finalVotes??{};
 const total=finals.reduce((sum,e)=>sum+(votes[e.year]||0),0);
 const player=s.collection.kits.find(k=>k.id===s.career.kit);
 const souvenir=s.souvenirs?.items.find(i=>i.id===s.souvenirs?.selected);
 async function vote(){
  if(busy)return;
  saving(true);report('');
  try{await api('hub',{action:'favorite-final',year:favorite===year?null:year});await refresh()}
  catch(e){report(e instanceof Error?e.message:'Не удалось сохранить выбор')}
  finally{saving(false)}
 }
 return <section className="bv-path bv-shelf">
  <small>Личная полка · {s.career.tier}</small>
  <h2>Пять финалов Европы</h2>
  <p>{player?.player||'Болельщик'}{souvenir?' · '+souvenir.name:''} · комплектов за сезон — {s.hub?.season||0}</p>
  <div className="bv-cup-row" role="group" aria-label="Финалы Европы">{finals.map(x=><button key={x.year} data-visited={seen.includes(x.year)} aria-pressed={year===x.year} aria-label={'Финал '+x.year} onClick={()=>set(x.year)}>
   {favorite===x.year&&<Star size={13} fill="currentColor"/>}<Trophy size={25}/>{x.year}
  </button>)}</div>
  <p>Отметки в музее · {seen.length}/5. {seen.length===5?'Именной билет готов.':'Золотые кубки отмечают посещённые витрины.'}</p>
  <Link prefetch={false} href="/city?hall=1">{seen.length===5?'Открыть зал и забрать билет':'Зайти в 3D-музей'} →</Link>
  <FinalArchive key={year} year={year}/>
  <button className="bv-yes" onClick={vote} disabled={busy}>{busy?'Сохраняем…':favorite===year?'Снять голос за '+year:'★ Мой любимый финал · '+year}</button>
  {error&&<p role="alert">{error}</p>}
  <details><summary>Выбор трибуны · {total} {{one:"голос",few:"голоса",many:"голосов",other:"голосов",zero:"голосов",two:"голоса"}[new Intl.PluralRules("ru").select(total)]}</summary>
   <p>У каждого один голос. Его можно изменить. Имена участников скрыты.</p>
   {total?finals.map(f=><div className="bv-poll" key={f.year}><b>{f.year}</b><progress max={total} value={votes[f.year]||0}/><span>{votes[f.year]||0} · {Math.round(100*(votes[f.year]||0)/total)}%</span></div>):<p>Пока никто не проголосовал.</p>}
  </details>
  <Link href="/club?tab=stories"><BookOpen size={17}/> Все истории клуба →</Link>
 </section>
}
