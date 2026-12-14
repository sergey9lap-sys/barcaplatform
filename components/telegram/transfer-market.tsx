"use client";
import {useEffect,useId,useRef,useState} from 'react';
import {X,ArrowUpRight,Search} from 'lucide-react';
import {AcademyOptions} from './club-archive';
import {useClub} from './club-context';
import {MediaImage} from './media-image';

const groups:Record<string,string>={rumor:'Слухи СМИ',editorial:'Кого ещё рассмотреть',wish:'Кого хочется увидеть'};
const roles:Record<string,string>={CB:'Центр защиты',FB:'Фланги защиты',ST:'Центр атаки',LW:'Край атаки'};
const money=(n:number,currency='EUR')=>n.toLocaleString('ru-RU',{maximumFractionDigits:1})+(currency==='GBP'?' млн £':' млн €');
const date=(s:string)=>s?new Date(s+'T12:00:00Z').toLocaleDateString('ru-RU'):'Дата не указана';
const age=(born:string)=>{if(!born)return null;const now=new Date(),b=new Date(born+'T12:00:00Z');return now.getUTCFullYear()-b.getUTCFullYear()-(now.getUTCMonth()<b.getUTCMonth()||now.getUTCMonth()===b.getUTCMonth()&&now.getUTCDate()<b.getUTCDate()?1:0);};
function Source({url,children}:{url:string;children:React.ReactNode}){return <a href={url} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={15} aria-hidden="true"/></a>;}

export function CandidateDossier({candidate,onChoose}:{candidate:any;onChoose?:(c:any)=>void}){
 const [open,setOpen]=useState(false),dialog=useRef<HTMLDialogElement>(null),title=useId(),d=candidate.dossier;
 useEffect(()=>{if(!open)return;const node=dialog.current;if(!node)return;const active=document.activeElement as HTMLElement,old=document.body.style.overflow;node.showModal();node.scrollTop=0;document.body.style.overflow='hidden';return()=>{node.close();document.body.style.overflow=old;active?.focus();};},[open]);
 if(!d)return <p>Учебный профиль. Имя и условия можно указать в плане.</p>;
 return <><button type="button" className="bv-dossier-open" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-label={`Открыть досье: ${candidate.name}`}>Открыть досье</button>{open?<dialog ref={dialog} className="bv-transfer-dialog" aria-labelledby={title} onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
 <header><div><h2 id={title}>{candidate.name}</h2><p>{d.club} · {d.role}</p></div><button type="button" className="bv-transfer-close" onClick={()=>setOpen(false)} aria-label="Закрыть досье"><X size={22}/></button></header>
 <div className="bv-transfer-dossier-body">
 <p className="bv-market-category">{groups[d.category||candidate.group]} · проверено {date(d.checked)}</p>
 {d.image?<MediaImage src={d.image} alt={candidate.name} width={120} height={120} loading="lazy"/>:null}
 <dl className="bv-transfer-facts">{[['Возраст',d.born?`${age(d.born)} · ${date(d.born)}`:'Не проверен'],['Рабочая нога',d.foot||'Не проверена'],['Контракт до',d.contract?date(d.contract):'Не подтверждён'],['Роль',d.role]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 {d.footSource?<Source url={d.footSource}>Источник рабочей ноги</Source>:null}{d.contractNote?<p>{d.contractNote}</p>:null}{d.contractSource?<Source url={d.contractSource}>{d.contractSourceLabel||'Источник сведений о контракте'}</Source>:null}
 <section><h3>Сколько стоит</h3><dl className="bv-transfer-prices"><div><dt>Оценка Transfermarkt</dt><dd>{d.value==null?'Пока не проверена':money(d.value)}</dd><small>{d.valueDate?`Снимок на ${date(d.valueDate)}. Не сегодняшняя цена продажи.`:'Пропуск означает отсутствие проверки, а не нулевую стоимость.'}</small></div><div><dt>Цена сделки в публикациях</dt><dd>{d.asking?d.asking.min===d.asking.max?money(d.asking.min,d.asking.currency):`${d.asking.min}–${money(d.asking.max,d.asking.currency)}`:'Не подтверждена'}</dd>{d.asking?<><small>{date(d.asking.date)} · {d.asking.note}</small><Source url={d.asking.source}>Откуда сумма</Source></>:null}</div><div><dt>Моя оценка цены · автор канала</dt><dd>{d.ownerFee==null?'Ещё не добавлена':money(d.ownerFee)}</dd></div></dl>{d.valueSource?<Source url={d.valueSource}>{d.valueSourceLabel||'Открыть Transfermarkt'}</Source>:null}<p className="bv-market-note">В своём плане вы задаёте цену сами. Это отдельная игровая сумма; она не меняет рыночную оценку в досье.</p></section>
 {d.story?<section><h3>Кто он и откуда</h3><p>{d.story}</p>{d.profileSource?<Source url={d.profileSource}>Источник профиля</Source>:null}</section>:null}
 <section><h3>Зачем он Барсе</h3><p>{d.fit}</p><h3>Что может помешать</h3><p>{d.risk}</p><small>Наш разбор профиля, а не заключение скаутов клуба. Проценты вероятности без основания не назначаем.</small></section>
 <section><h3>Что известно об интересе</h3>{d.interestNote?<p>{d.interestNote}</p>:null}{d.events?.length?<ol className="bv-transfer-timeline">{[...d.events].sort((a,b)=>b.date.localeCompare(a.date)).map((e:any,i:number)=><li key={i}><strong>{date(e.date)} · {e.type==='official'?'Объявление клуба':'Публикация СМИ'}</strong><p>{e.text}</p><Source url={e.url}>Прочитать источник</Source></li>)}</ol>:<p>Свежая публикация об интересе Барсы пока не добавлена.</p>}<small>Дата публикации важна: летний интерес не подтверждает переговоры зимой. Повтор статьи другим изданием не становится новым подтверждением.</small></section>
 {onChoose?<button type="button" className="bv-market-primary" onClick={()=>{setOpen(false);onChoose(candidate);}}>Рассмотреть в моём плане</button>:null}
 </div></dialog>:null}</>;
}

export function TransferMarket({onChoose}:{onChoose:(c:any)=>void}){
 const c=useClub(),[query,setQuery]=useState(''),[group,setGroup]=useState('all'),[role,setRole]=useState('all'),[sort,setSort]=useState('news');
 const [limit,more]=useState(6);
 useEffect(()=>more(6),[query,group,role,sort]);
 const newest=(v:any):string=>(v.dossier.events||[]).reduce((d:string,e:any)=>e.date>d?e.date:d,v.date||'');
 const [pair,setPair]=useState<string[]>([]);
 const [lastVisit,setLastVisit]=useState("");
 useEffect(()=>{const key="bv-market-last:"+c.s.user.id;try{setLastVisit(localStorage.getItem(key)||"");localStorage.setItem(key,new Date().toISOString().slice(0,10));}catch{setLastVisit("");}},[c.s.user.id]);
 const all=c.data.catalog.candidates.filter((x:any)=>x.dossier),q=query.trim().toLocaleLowerCase('ru');
 const list=all.filter((x:any)=>(group==='all'||(x.dossier.category||x.group)===group)&&(role==='all'||x.dossier.roleKey===role)&&(!q||`${x.name} ${x.dossier.club} ${x.dossier.role}`.toLocaleLowerCase('ru').includes(q))).sort((a:any,b:any)=>sort==='value'?(a.dossier.value??Infinity)-(b.dossier.value??Infinity):sort==='name'?a.name.localeCompare(b.name,'ru'):newest(b).localeCompare(newest(a)));
 return <section className="bv-transfer-market" aria-label="Каталог трансферных целей">
 <label className="bv-market-search"><span><Search size={18} aria-hidden="true"/>Найти игрока или клуб</span><input aria-label="Найти игрока или клуб" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Игрок или клуб"/></label>
 <details className="bv-fold"><summary>Фильтры и порядок · {group==="all"?"все источники":groups[group as keyof typeof groups]}{role!=="all"?" · "+roles[role as keyof typeof roles]:""}</summary><div className="bv-club-tabs" role="group" aria-label="Тип интереса">
 {Object.entries({all:'Все игроки',...groups}).map(([key,label])=><button type="button" key={key} aria-pressed={group===key} onClick={()=>setGroup(key)}>{label}</button>)}
 </div><div className="bv-market-filters"><label>Где нужен игрок<select aria-label="Где нужен игрок" value={role} onChange={e=>setRole(e.target.value)}><option value="all">Все роли</option>{Object.entries(roles).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><label>Порядок<select aria-label="Порядок" value={sort} onChange={e=>setSort(e.target.value)}><option value="news">Последние обновления</option><option value="value">Оценка рынка: от меньшей</option><option value="name">По имени</option></select></label></div>
 <h2>Кого обсуждаем для Барсы</h2><p>Выберите игроков из публикаций СМИ или из скаутской подборки канала.</p><details className="bv-extra"><summary>Альтернативы из академии</summary><AcademyOptions role={role}/></details></details>{pair.length>0?<section className="bv-workbench"><h3>Сравнение кандидатов</h3>{pair.length===1?<p>Выберите второго игрока в каталоге.</p>:null}<div className="bv-pair">{pair.map(id=>{const x=all.find((v:any)=>v.id===id);if(!x)return null;const d=x.dossier;return <article key={id}>{d.image?<MediaImage src={d.image} alt="" width={72} height={80}/>:null}<h4>{x.name}</h4><p>{d.club}</p><dl>{[['Рабочая нога',d.foot],['Возраст',age(d.born)],['Контракт',d.contract?date(d.contract):'Не подтверждён'],['Оценка рынка',d.value==null?'Нет проверки':money(d.value)+' · '+date(d.valueDate)]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><button onClick={()=>setPair(pair.filter(i=>i!==id))}>Убрать из сравнения</button></article>})}</div></section>:null}
 <p role="status" className="bv-market-note">Игроки · {list.length} из {all.length} · млн € на дату оценки</p>
 {!list.length?<div className="bv-market-empty"><h3>Под эти условия никого нет</h3><p>Попробуйте другую роль или уберите ограничения.</p><button onClick={()=>{setQuery('');setGroup('all');setRole('all');}}>Сбросить поиск и фильтры</button></div>:<div className="bv-market-grid">{list.slice(0,limit).map((x:any)=>{const d=x.dossier,latest=[...(d.events||[])].sort((a,b)=>b.date.localeCompare(a.date))[0];return <article key={x.id} className="bv-market-player"><div className="bv-market-player-heading">{d.image?<MediaImage src={d.image} alt="" width={64} height={72} loading="lazy"/>:null}<h3>{x.name}</h3><p>{d.club} · {d.born?`${age(d.born)} лет`:'Возраст не проверен'}</p></div><p className="bv-market-category">{groups[d.category||x.group]}</p>{latest&&lastVisit&&latest.date>lastVisit?<p><b>С прошлого визита</b> · {date(latest.date)} · {latest.text}</p>:null}<p>{d.role}</p>{latest&&!(lastVisit&&latest.date>lastVisit)&&<p className="bv-news-date">Обновлено {date(latest.date)}</p>}<details className="bv-extra"><summary>Роль, стоимость и контракт</summary><p className="bv-market-fit">{d.fit}</p><dl><div><dt>Transfermarkt · {d.valueDate?date(d.valueDate):'нет проверки'}</dt><dd>{d.value==null?'—':money(d.value)}</dd></div><div><dt>Контракт до</dt><dd>{d.contract?date(d.contract):'Не подтверждён'}</dd></div></dl></details><button className="bv-dossier-open" aria-pressed={pair.includes(x.id)} disabled={pair.length===2&&!pair.includes(x.id)} onClick={()=>setPair(pair.includes(x.id)?pair.filter(id=>id!==x.id):[...pair,x.id])}>{pair.includes(x.id)?'В сравнении':'Сравнить'}</button><CandidateDossier candidate={x} onChoose={onChoose}/></article>;})}</div>}
 {limit<list.length&&<button className="bv-market-primary" onClick={()=>more(n=>n+6)}>Показать ещё · осталось {list.length-limit}</button>}
 </section>;
}

