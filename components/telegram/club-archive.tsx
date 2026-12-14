"use client";
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {useEffect,useState} from 'react';
import {useClub} from './club-context';
import {MediaImage} from './media-image';
import {assetPath} from '@/lib/asset-path';
import {KIND_NAMES} from '@/lib/telegram/types';
import {SeasonStats} from './match-day';

const stories=[
 {id:'rosaleda',title:'Один пас до Берлина',photos:['balde','olmo'],lead:'25 марта 2023-го. Малага. Идёт 13-я минута первой игры сборной Испании при Луисе де ла Фуэнте. На левом фланге подключается 19-летний Бальде. Прострел низом…',
 question:'Кто пяткой переправил мяч в ворота Норвегии?',answers:['Дани Ольмо','Альваро Мората','Гави'],correct:0,
 end:'Дани Ольмо. Первый гол Испании при де ла Фуэнте родился на «Ла Росаледе». Ольмо ещё играл за «Лейпциг». До их первого совместного матча за «Барсу» оставалось почти полтора года. За это время Испания успела выиграть Евро.'},
 {id:'friends',title:'Друзья по разные стороны',photos:['aznou','yamal'],lead:'На детском фото из Ла Масии Адам Азну и Ламин Ямаль стоят плечом к плечу. Май 2025-го. Азну выходит слева в защите. Ямаль пока на скамейке «Барсы».',
 question:'За какой клуб тогда играл Адам?',answers:['«Малага»','«Вальядолид»','«Вильярреал»'],correct:1,
 end:'«Вальядолид». Ещё до перерыва Флик выпустил Ламина справа, прямо на фланг Адама. Вчерашнему товарищу по академии пришлось останавливать его один в один. После игры Азну сказал о Ламине «Любит он меня подколоть».'}
];
const films=[
 ["cules","Почему болельщиков «Барсы» называют кулес?"],
 ["taxi","Зачем тренеры «Барсы» раз в месяц собирали таксистов?"],
 ["fermin","Как болельщик «Реала» помог раскрыться Фермину"]
];
export function Films({start=0}:{start?:number}){
 const params=useSearchParams(),walk=params?.get("walk");
 const [current,setFilm]=useState(walk==='training'||params?.get("film")==="fermin"?2:start);
 const [id,title]=films[current];
 const src=assetPath("/telegram/stories-1899/reels/"+id);
 return <section className="bv-reels" id="films"><small>Архив 1899 · Авторские видео</small>
 <h2>{title}</h2>
 <video key={src} aria-label={title} controls playsInline preload="none" poster={src+".jpg"} src={src+".mp4"}/>
 {films.map(([key,label],i)=><button key={key} aria-pressed={current===i} onClick={e=>{setFilm(i);e.currentTarget.closest('section')?.scrollIntoView({block:'start'})}}>0{i+1}　{label}</button>)}
 {id==="fermin"?<Link href="/club?tab=academy">К воспитанникам Ла Масии →</Link>:<Link href="/club?tab=career#bv-album">Посмотреть исторические карточки →</Link>}
 </section>
}
export function Stories(){
 const {s}=useClub(),key='bv:stories:'+s.user.id;
 const [index,setIndex]=useState(0),[answers,setAnswers]=useState<Record<string,number>>({});
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object')setAnswers(saved);}catch{}},[key]);
 const story=stories[index],answer=answers[story.id],seen=Number.isInteger(answer);
 return <section className="bv-sheet"><small>Пересечения · {index+1} / {stories.length}</small>
 <h2>{story.title}</h2><p>{story.lead}</p>
 <MediaImage className="bv-story-photo" alt={index?'Азну и Ямаль в академии':'Передача Бальде'} width={1080} height={1350} src={assetPath('/telegram/stories-1899/'+story.photos[0]+'.jpg')}/>
 <h3>{story.question}</h3>
 {seen?<div aria-live="polite"><b>{answer===story.correct?'Верно!':'Ваш ответ — '+story.answers[answer]+'.'}</b><p>{story.end}</p>
 <MediaImage className="bv-story-photo" alt={index?'Дуэль друзей':'Удар Ольмо'} width={1080} height={1350} src={assetPath('/telegram/stories-1899/'+story.photos[1]+'.jpg')}/></div>:
 story.answers.map((text,i)=><button className="bv-option" type="button" key={text} onClick={()=>{const next={...answers,[story.id]:i};setAnswers(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{}}}>{text}</button>)}
 <div className="bv-hops">{stories.map((st,i)=><button key={st.id} aria-pressed={index===i} onClick={e=>{setIndex(i);e.currentTarget.closest('section')?.scrollIntoView({block:'start'});}}>{answers[st.id]!=null?'✓ ':''}{st.title}</button>)}</div></section>;
}

export function Cabinet(){
 const {s}=useClub();
 const awards=s.achievements.filter(a=>a.claimed);
 return <><SeasonStats s={s} museum/><section className="bv-sheet"><small>Зал достижений · {awards.length} / {s.achievements.length}</small><h2>Уровень {s.career.level} · {s.career.xp} опыта</h2>
 {awards.map(a=><details key={a.id}><summary>{a.name}</summary><p>{a.text}</p></details>)}
 {!awards.length?<p>Ваши полученные награды появятся здесь.</p>:null}<Link href="/profile">Проверить достижения →</Link></section>
 {([['Фигурки',s.collection.kits],['Рамки',s.collection.frames],['Фоны',s.collection.backgrounds]] as const).map(([label,items])=>{
 const all=items.filter(i=>!i.archived||s.owned.includes(i.id)),owned=all.filter(i=>s.owned.includes(i.id)),next=all.find(i=>!s.owned.includes(i.id));
 return <section className="bv-sheet" key={label}><h2>{label} · {owned.length} / {all.length}</h2>
 <div className="bv-series">{owned.map(i=><figure key={i.id}><MediaImage src={assetPath(i.image)} loading="lazy" width={120} height={120} alt=""/><figcaption>{i.player||i.name}</figcaption></figure>)}</div>
 {next?<Link href="/shop">В коллекции ещё нет «{next.player||next.name}» →</Link>:<p>Серия собрана</p>}</section>;
 })}</>;
}

export function AuthorRoom(){
 const {s}=useClub(),picks=s.authorPicks.filter(p=>p.published).sort((a,b)=>b.published-a.published);
 return <><section className="bv-sheet"><small>Против автора</small><h2>Ваши победы · {s.authorWins}</h2>
 {!picks.length?<p>Когда автор опубликует выбор, здесь можно будет сравнить его со своим.</p>:null}
 <Link href="/matches">Перейти к матчам →</Link></section>
 {picks.map(p=>{
 const m=s.matches.find(g=>g.id===p.match_id);if(!m)return null;
 const own=s.entries.find(e=>e.match_id===m.id&&e.kind===p.kind)?.data;
 const describe=(d:typeof p.data)=>p.kind==='prediction'?d.homeScore+' : '+d.awayScore:d.ids?.map(id=>(s.players.find(pl=>pl.id===id)?.name||id)+(id===d.captain?' ×2':'')).join(', ');
 return <section className="bv-sheet" key={m.id+p.kind}><small>{KIND_NAMES[p.kind]} · {new Date(m.kickoff).toLocaleDateString('ru',{timeZone:'Europe/Moscow'})}</small><h2>{m.home} — {m.away}</h2>
 <p>Автор · {describe(p.data)}</p>{own?<p>Вы · {describe(own)}</p>:null}
 <Link href={p.kind==='fantasy'?'/fantasy?match='+m.id:'/matches/'+m.id+'?tab='+p.kind}>Открыть выбор →</Link></section>;
 })}</>;
}

export function AcademyOptions({role}:{role:string}){
 const {data}=useClub();
 const filter:Record<string,RegExp>={CB:/центральн.*защит/i,FB:/(крайн|лев|прав).*защит/i,LW:/вингер|крайн.*напад/i,ST:/центр.*напад|форвард|^нападающий$/i};
 if(!filter[role])return null;
 const options=data.catalog.academy.filter((p:any)=>filter[role].test(p.dossier?.role||''));
 return options.length?<details className="bv-fold"><summary>Кто есть в академии · {options.length}</summary>
 {options.map((p:any)=><p key={p.id}><Link href={'/club?tab=academy&player='+p.id+'#'+p.id}>{p.name} · {p.dossier.role} →</Link></p>)}</details>:null;
}
