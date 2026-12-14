'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useClub} from './club-context';
const blank=()=>({title:'',text:'',question:'',options:['','',''],answer:0,ending:'',image:'',video:'',source:'',player:'',match:'',published:0});
const stamp=(date:number)=>new Date(date+10800000).toISOString().slice(0,16);
function Sheet({story:t,preview,choose,locked}:{story:any;preview?:boolean;choose?:(n:number)=>void;locked?:boolean}){
 const opened=preview||t.choice!=null;
 return <article className="bv-path"><small>Архив 1899 · {opened?t.player||'Истории клуба':'До развязки один вопрос'}</small><h2>{t.title||'Обложка истории'}</h2>
 {t.image&&/^https:\/\//i.test(t.image)&&<img referrerPolicy="no-referrer" loading="lazy" src={t.image} alt={t.player||t.title}/>}
 <p>{t.text}</p><strong>{t.question}</strong>
 {t.options.map((a:string,i:number)=><button key={i} disabled={locked||opened} aria-pressed={opened&&i===t.answer} onClick={()=>choose?.(i)}>{opened&&i===t.answer?'✓ ':t.choice===i?'Ваш ответ · ':''}{a||'…'}</button>)}
 {opened?<><p>{t.ending}</p>{!preview&&<small>{t.correct?'Верно · 10 монет, 5 XP и выбор карточки':'Ответ сохранён'}</small>}
 <div className="bv-choice">{[t.source,t.video].map((u,i)=>u&&/^https:\/\//i.test(u)?<a key={i} href={u} target="_blank" rel="noreferrer">{i?'Смотреть видео':'Источник'} ↗</a>:null)}
 {t.match&&<Link href={'/matches/'+encodeURIComponent(t.match)}>Матч →</Link>}{!preview&&<Link href="/club?tab=career">Моя коллекция →</Link>}</div></>:<p>За верный ответ с первой попытки откроется карточка на выбор.</p>}
 </article>
}
export function EditionRoom({editor=false,match}:{editor?:boolean;match?:string}){
 const c=useClub(),[all,setAll]=useState<any[]>([]),[draft,set]=useState<any>(blank),[search,filter]=useState(''),[busy,lock]=useState(false),[error,warn]=useState(''),[date,plan]=useState(''),[revision,reload]=useState(0),[loaded,ready]=useState(false);
 const mode=editor&&c.s.admin;
 useEffect(()=>{let live=true;c.api(mode?'admin/archive':'archive').then(r=>{if(live){setAll(r);ready(true)}}).catch(e=>{if(live)warn(e.message)});return()=>{live=false}},[mode,c.api,revision]);
 if(editor&&!mode)return <p>Нужен вход администратора</p>;
 const list=all.filter(x=>(!match||x.match===match)&&(x.title+' '+x.text+' '+x.player).toLowerCase().includes(search.toLowerCase()));
 function open(x:any){set({...blank(),...x});plan(x.published>Date.now()?stamp(x.published):'');warn('')}
 async function submit(published:number){
  if(!Number.isSafeInteger(published)||published<0)return warn('Проверьте время');
  lock(true);warn('');
  try{await c.api('admin/story',{...draft,published});open(blank());reload(i=>i+1);c.notify(!published?'Черновик сохранён':published>Date.now()?'Запланировано':'Опубликовано в архиве')}catch(e:any){warn(e.message)}finally{lock(false)}
 }
 async function choose(x:any,choice:number){
  if(busy)return;lock(true);warn('');
  try{await c.api('hub',{action:'answer',story:x.id,rev:x.rev,choice});reload(i=>i+1);await c.refresh()}catch(e:any){warn(e.message)}finally{lock(false)}
 }
 const errorBox=error&&<p role="alert">{error}</p>;
 if(!editor)return <>{!match&&<div className="bv-path"><label>Поиск в архиве<input placeholder="Герой или событие" value={search} onChange={e=>filter(e.target.value)}/></label>{c.s.admin&&<Link href="/club?tab=studio">Редактор историй →</Link>}</div>}
 {errorBox}{loaded&&!list.length&&!match&&<p>По запросу ничего не найдено</p>}
 {list.map(x=><Sheet key={x.id} story={x} locked={busy} choose={i=>choose(x,i)}/>)}</>;
 const field=(key:string,label:string,max:number)=>{const props={value:draft[key]||'',maxLength:max,onChange:(e:any)=>set({...draft,[key]:e.target.value})};return <label>{label}{max>=1000?<textarea rows={6} {...props}/>:<input {...props}/>}</label>};
 return <><div className="bv-path"><small>Редакция · 1899</small><button disabled={busy} onClick={()=>open(blank())}>＋ Новая история</button>{list.map(x=><button disabled={busy} key={x.id} onClick={()=>open(x)}>{!x.published?'Черновик':x.published>c.s.serverTime?'Запланировано':'В архиве'} · {x.title}</button>)}</div>
 <div className="bv-path">{field('title','Заголовок',100)}{field('text','Завязка',5000)}{field('player','Герой',100)}
 <label>Матч<select value={draft.match} onChange={e=>set({...draft,match:e.target.value})}><option value="">Вне календаря</option>{c.s.matches.map(m=><option key={m.id} value={m.id}>{m.kickoff.slice(0,10)} · {m.home} — {m.away}</option>)}</select></label>
 {field('image','Фото · https',900)}{field('video','Видео · https',900)}{field('source','Источник · https',900)}
 {field('question','Вопрос',240)}{draft.options.map((a:string,i:number)=><label key={i}>Ответ {i+1}<input value={a} maxLength={120} onChange={e=>set({...draft,options:draft.options.map((v:string,n:number)=>i===n?e.target.value:v)})}/></label>)}
 <label>Верный вариант<select value={draft.answer} onChange={e=>set({...draft,answer:Number(e.target.value)})}>{[0,1,2].map(n=><option value={n} key={n}>{n+1}</option>)}</select></label>
 {field('ending','Развязка',3000)}</div>
 <small>Так увидят читатели после ответа</small><Sheet story={draft} preview/>
 <div className="bv-path"><label>Публикация по Москве · пусто для немедленной<input type="datetime-local" value={date} onChange={e=>plan(e.target.value)}/></label>{errorBox}
 <button disabled={busy} onClick={()=>submit(0)}>{draft.published?'Убрать в черновики':'Сохранить черновик'}</button>
 <button className="bv-yes" disabled={busy} onClick={()=>submit(date?Date.parse(date+':00+03:00'):Date.now())}>{date?'Запланировать':'Опубликовать в архиве'}</button></div></>
}
