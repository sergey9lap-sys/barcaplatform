'use client';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {replayCard} from './prize-reveal';
import {MatchPrints} from './match-prints';
import {RewardDesk} from './tribune';
import {useEffect,useState} from 'react';
import {useClub} from './club-context';
import {exportClubCard} from './club-export';
import dossiers from '@/lib/telegram/album-dossiers.json';
import {assetPath} from '@/lib/asset-path';
import editions from '@/lib/telegram/editions.json';
const paths=['Прогнозист · счёт','Тренер · состав','Менеджер · фэнтези','Обозреватель · оценки','Историк · верные ответы','Коллекционер · карточки'];
const facts:Record<string,[string,string]>={
 'Клаудио Браво':['В 2010 году вратарь забил со штрафного «Химнастику» из Таррагоны.','https://www.fcbarcelona.com/en/football/first-team/news/1123265/ten-things-you-should-know-about-claudio-bravo'],
 'Хенрик Ларссон':['В финале в Париже обе голевые передачи сделал вышедший на замену Ларссон. Между голами прошло четыре минуты.',editions[0].source],
 'Жулиано Беллетти':['Победный гол в парижском финале оказался единственным за «Барсу» в официальных матчах.','https://www.fcbarcelona.com/en/news/4255165/jules-kounde-another-heroic-defender/amp'],
 'Эрик Абидаль':['Вспоминая церемонию на «Уэмбли», Эрик мог описать, как поднимал кубок, а вот атмосфера стадиона стёрлась из памяти.','https://www.fcbarcelona.com/en/news/752680/video-eric-abidal-on-life-before-during-and-after-his-time-as-a-barca-player'],
 'Педро Родригес':['В 2009 году Педро успел забить в каждом из шести официальных турниров клуба.','https://www.fcbarcelona.com/en/football/first-team/news/1122526/pedro-ten-years-at-fc-barcelona'],
 'Эрнесто Вальверде':['У тренера есть ещё одно ремесло — фотография. Когда Вальверде возглавил «Барсу», клуб спросил его и о следующей фотокниге.','https://www.fcbarcelona.com/en/news/755601/in-the-car-with-ernesto-valverde']
};
export function SeasonRoom(){
 const {s,api,refresh,notify}=useClub(),h=s.hub;
 const start=Number(useSearchParams()?.get('series'));
 const [busy,lock]=useState(false),[series,pick]=useState(Number.isInteger(start)&&editions[start]?start:0),[person,select]=useState(0),[xi,team]=useState<string[]>(h?.xi||[]),[error,warn]=useState('');
 const kits=s.collection.kits.filter(k=>!k.archived&&k.player),available=kits.filter(k=>s.owned.includes(k.id)),stars=kits.filter(k=>k.level===2&&!s.owned.includes(k.id));
 const label=(id:string)=>kits.find(k=>k.id===id)?.player||id;
 const [search,filter]=useState('');
 useEffect(()=>{if(!Number.isInteger(start)||!editions[start])return;pick(start);select(0)},[start]);
 // This tab is loaded after the router has already tried to follow the anchor.
 useEffect(()=>{
  const id=location.hash.slice(1);
  if(id!=='bv-album'&&id!=='first-star')return;
  const frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));
  return()=>cancelAnimationFrame(frame)
 },[start]);
 const current=editions[series],key='v1-'+series+'-'+person,name=current.names[person],fact=facts[name],doc=dossiers.find(d=>d.name===name);
 const figure=kits.find(k=>k.player===name.replace(", тренер","")&&(!name.includes('тренер')||k.name==='Тренеры'));
 const results=editions.flatMap((volume,i)=>volume.names.map((n,j)=>({n,i,j}))).filter(x=>x.n.toLowerCase().replaceAll('ё','е').includes(search.trim().toLowerCase().replaceAll('ё','е')));
 const other=doc?.games?dossiers.filter(d=>d.name!==name&&d.games).sort((a,b)=>Math.abs(a.games!-doc.games!)-Math.abs(b.games!-doc.games!))[0]:null;
 async function act(action:string,params:any={}){
  if(busy)return;lock(true);warn('');
  try{await api('hub',{action,...params});await refresh();notify(action==='card'?'Карточка в альбоме':action==='xi'?'Состав сохранён':'Готово')}catch(e:any){warn(e.message);notify(e.message)}finally{lock(false)}
 }
 function medals(route:string|number,count:number,title:string){
  return <div key={route}><b>{title} · {count}</b><div className="bv-choice">{(typeof route==='string'&&route.startsWith('kit-')?[3,10,25,50,100]:[3,10,25]).map(n=>{const ok=h.medals.includes('badge:'+route+':'+n);return <button key={n} disabled={busy||ok||n>count} onClick={()=>act('badge',{route,goal:n})}>{ok?'★ '+n:count>=n?'Забрать +'+n:count+'/'+n}</button>})}</div></div>
 }
 if(!h)return null;
 return <><RewardDesk s={s} api={api} refresh={refresh} full insideCareer/><MatchPrints s={s} api={api} refresh={refresh}/><section className="bv-path">
 <small>Карьера · Уровень {s.career.level}</small><h2>{s.career.tier}</h2>
 <progress max={s.career.next?.xp||s.career.xp} value={s.career.xp}/><strong>{s.career.xp} XP {s.career.next?' · ещё '+(s.career.next.xp-s.career.xp)+' до уровня '+s.career.next.level:' · высший уровень'}</strong>
 <p>Комплекты прогнозов · {h.packs} · Карточки истории · {h.collected.length}/82 · Награды · {h.medals.length}</p>
 {!h.eligible&&s.career.level<2?<Link href={s.activeMatch?'/matches/'+s.activeMatch:'/matches'}>Соберите счёт, состав и фэнтези на один матч и выберите игрока →</Link>:!h.first&&h.eligible?<button id="first-star" disabled={busy} onClick={()=>act('first')}>Забрать награду за первый комплект</button>:!h.star?<><h3 id="first-star">Первый вызов</h3><p>За второй уровень выберите игрока бесплатно. Он появится в паспорте и в городе.</p><div className="bv-grid">{(stars.length?stars:kits.filter(k=>k.level===2).slice(0,1)).map(k=><button key={k.id} disabled={busy} onClick={()=>act('star',{item:k.id})}><img loading="lazy" alt="" src={k.image}/>{stars.length?k.player:'Все собраны · +35 монет и '+k.player}</button>)}</div></>:<Link href="/profile">Первый вызов · {label(h.star)} · в паспорт →</Link>}
 {error&&<p role="alert">{error}</p>}
 <details><summary>Абонемент 2026/27 · {h.season} матчей</summary><p>Собирайте полный комплект к матчам сезона. За 3, 10 и 25 игр на абонементе появятся памятные отметки. Нажмите на доступный рубеж, чтобы получить монеты и опыт.</p>{medals('season-26',h.season,'Все три прогноза')}{['У своей трибуны','Завсегдатай','Сезон с Барсой'].map((title,i)=>h.medals.includes('badge:season-26:'+[3,10,25][i])?<strong key={title}>★ {title}</strong>:null)}</details>
 <details><summary>Шесть специализаций · {h.medals.length} наград</summary><p>Каждый рубеж приносит столько же монет и XP. Можно развивать все направления.</p>{paths.map((title,i)=>medals(i,h.routes[i],title))}</details>
 <details><summary>С кем я ходил на матчи</summary><p>При первом выборе на каждый матч запоминаем вашего активного персонажа. История начинается с обновления.</p>{Object.keys(h.games).map(k=>medals(k,h.games[k],label(k)))}<Link href="/shop">Выбрать персонажа →</Link></details>
 <details><summary>Автографы · Гави и Педри</summary><p>Фотографии подписанных футболок сезона 2025/26 и сведения о сертификатах доступны в каталоге клуба.</p>{['gavi','pedri'].map(slug=><a key={slug} href={'https://store.fcbarcelona.com/products/'+slug+'-signed-fcb-25-26-home-shirt-frame'} target="_blank" rel="noreferrer">{label('kit-'+slug)} · посмотреть оригинал ↗</a>)}</details>
 </section>
 <section className="bv-path" id="bv-album"><small>Девять серий · 1899</small><h2>Клубный альбом</h2>
 <p>За каждый полный комплект прогнозов, верный ответ в архиве или две встречи с оценками можно выбрать одну карточку.</p>
 <label>Найти игрока или тренера<input type="search" placeholder="Например, Вальверде" value={search} onChange={e=>filter(e.target.value)}/></label>
 {search.trim()&&<div className="bv-choice">{results.length?results.slice(0,8).map(x=><button key={x.n} onClick={()=>{pick(x.i);select(x.j);filter('')}}>{x.n}</button>):<p>В этих сериях такого имени пока нет.</p>}</div>}
 <label>Серия<select value={series} onChange={e=>{pick(+e.target.value);select(0)}}>{editions.map((e,i)=><option value={i} key={i}>{e.title} · {e.names.filter((_,j)=>h.collected.includes('v1-'+i+'-'+j)).length}/{e.names.length}</option>)}</select></label>
 <div className={'bv-print bv-ed-'+series%3} data-figure={!!figure}>{figure&&<img className="bv-archive-figure" src={assetPath(figure.image)} alt={figure.player} loading="lazy"/>}<small>{series===2||name.includes('тренер')?'Тренер':'Игрок'} · {String(person+1).padStart(2,'0')} / {current.names.length}</small><b>{name.replace(', тренер','')}</b><span>{current.title}{doc?.years?' · '+doc.years:''}</span></div>
 {figure&&<Link href={'/shop?player='+encodeURIComponent(figure.player!)}>Образ для профиля · {s.owned.includes(figure.id)?'уже в коллекции':'уровень '+figure.level+' · '+figure.price+' монет'} →</Link>}
 {name==='Ханси Флик'&&<img src={assetPath('/players/hansi-flick-2026.jpg')} loading="lazy" alt="Ханси Флик"/>}
 {doc?.games!=null&&<><div className="bv-pair"><strong>{doc.games} матчей</strong><strong>Голы · {doc.goals}</strong></div>
 <small>Официальные встречи · срез из архива клуба</small></>}
 {doc?.story&&<p>{doc.story}</p>}
 {doc?.url&&<a href={doc.url} target="_blank" rel="noreferrer">Материал клуба ↗</a>}
 {other&&<details><summary>У кого похожее число матчей?</summary><p>{other.name} · {other.games} официальных встреч по данным архива.</p>
 <button onClick={()=>{const i=editions.findIndex(e=>e.names.includes(other.name));pick(i);select(editions[i].names.indexOf(other.name))}}>Открыть карточку →</button></details>}
 {fact&&<p>{fact[0]} <a href={fact[1]} target="_blank" rel="noreferrer">Источник ↗</a></p>}
 {h.collected.includes(key)?<><b>✓ В альбоме</b>{figure&&<button onClick={()=>replayCard(figure.id,key)}>Повторить открытие</button>}</>:<button className="bv-yes" disabled={busy||(!h.free&&s.user.balance<30)} onClick={()=>act('card',{item:key,purchase:!h.free})}>{h.free?'Выбрать бесплатно · доступно '+h.free:'В альбом за 30 монет · у вас '+s.user.balance}</button>}
 <div className="bv-choice">{current.names.map((n,i)=><button key={i} aria-pressed={person===i} onClick={()=>select(i)}>{h.collected.includes('v1-'+series+'-'+i)?'★ ':''}{n}</button>)}</div>
 <Link href="/club?tab=stories">За карточками в архив →</Link></section>
 <section className="bv-path"><h2>Моя одиннадцатка</h2><p>Выбирайте по порядку от вратаря до нападения. Собрано {xi.length}/11.</p>
 <div className="bv-choice">{available.map(k=><button key={k.id} aria-pressed={xi.includes(k.id)} onClick={()=>team(xi.includes(k.id)?xi.filter(x=>x!==k.id):[...xi,k.id].slice(0,11))}>{xi.includes(k.id)?(xi.indexOf(k.id)+1)+'. ':''}{k.player}</button>)}</div>
 <button disabled={busy} onClick={()=>act('xi',{items:xi})}>Сохранить состав коллекции</button>
 <button disabled={busy||xi.length!==11} onClick={()=>exportClubCard('Моя одиннадцатка',s.user.name+' · 4–3–3',['Вратарь','Защита','Полузащита','Нападение'].map((title,i)=>({title,lines:xi.slice([0,1,5,8][i],[1,5,8,11][i]).map(label)})),'xi').catch(e=>notify(e.message))}>Скачать XI · PNG</button><Link href="/shop">Открыть ещё игроков →</Link></section></>
}
