"use client";
import {useEffect,useState} from 'react';
import {MediaImage} from "./media-image";
import {MatchDossierLink} from "./opponent-board";
import Link from 'next/link';
import {Check,ArrowRight,Lock,Trophy} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {assetPath} from '@/lib/asset-path';
import type {State,Kind} from '@/lib/telegram/types';
import {KIND_NAMES} from '@/lib/telegram/types';
export function CollectionGoal({s}:{s:State}){
 const item=[...s.collection.kits,...s.collection.backgrounds,...s.collection.frames].find(i=>i.id===s.preferences?.goal);if(!item)return null;
 const owned=s.owned.includes(item.id),tier=s.collection.tiers.find(t=>t.level===item.level),xp=Math.max(0,(tier?.xp||0)-s.career.xp),coins=Math.max(0,item.price-s.user.balance);
 const figurine=s.collection.kits.some(i=>i.id===item.id),frame=s.collection.frames.some(i=>i.id===item.id);
 const object=figurine?(owned?"Фигурка":"фигурку"):frame?(owned?"Рамка":"рамку"):(owned?"Фон":"фон");
 return <section className="tg-collection-goal"><MediaImage src={assetPath(item.image)} alt="" width="100" height="100" loading="lazy"/><div><h3>{owned?'':'Хочу '}{object} «{item.player||item.name}»{owned?' в коллекции':''}</h3><p>{owned?'Можно установить в профиле':`${xp?`Ещё ${xp} опыта`:'Нужный уровень открыт'} · Цена: ${item.price} монет · ${coins?`не хватает ${coins} монет`:'Монет достаточно'}`}</p>{item.authorWins&&!owned?<p>Нужно {item.authorWins} победы над автором · у вас {s.authorWins}</p>:null}{!owned&&xp>0?<Link href="/profile?tab=tasks">К заданиям <ArrowRight size={16}/></Link>:<Link href="/profile?tab=collection">В коллекцию <ArrowRight size={16}/></Link>}</div></section>;
}
export function MatchHub({s}:{s:State}){
 const next=s.matches.find(m=>m.id===s.activeMatch&&m.reviewed&&m.status==='upcoming'&&Date.parse(m.kickoff)>s.serverTime),last=s.matches.find(m=>m.id===s.ratingMatch&&m.status==='finished'&&m.played.length),summary=s.latestSummaryMatch;
 const [drafts,setDrafts]=useState<Record<string,any>>({});
 useEffect(()=>{
   const local:Record<string,any>={};
   for(const kind of ['prediction','lineup','fantasy']){
     try{local[kind]=JSON.parse(localStorage.getItem(`bv-draft:${s.user.id}:${next?.id}:${kind}`)||'null')?.data;}catch{}
   }
   setDrafts(local);
 },[s.user.id,next?.id]);
 const actions=next?(['prediction','lineup','fantasy'] as Kind[]).map(kind=>{
   const entry=s.entries.find(e=>e.match_id===next.id&&e.kind===kind);
   const choice=entry?.data||drafts[kind];
   const label={prediction:'Дать прогноз счёта',lineup:'Угадать стартовые 11',fantasy:'Собрать тройку'}[kind];
   const score=choice?.homeScore!=null&&choice?.awayScore!=null;
   const count=choice?.ids?.length||0;
   const progress=kind==='prediction'&&score?`Мой счёт ${choice.homeScore}:${choice.awayScore}`:count?`${count} из ${kind==='lineup'?11:3}`:'';
   return {kind,saved:!!entry,progress,label,href:kind==='fantasy'?`/fantasy?match=${next.id}`:`/matches/${next.id}?tab=${kind}`};
 }):[];
 const remaining=actions.find(a=>!a.saved),picks=s.authorPicks.filter(p=>p.match_id===next?.id),duels=s.challenges.filter(c=>c.result),won=duels.filter(c=>c.result==='win').length,lost=duels.filter(c=>c.result==='loss').length;
 return <><section className="tg-match-hub"><h2>Мой матч</h2>{s.returningAfterBreak?<p className="tg-note">С возвращением. Коллекция, опыт и ваши выборы сохранены — продолжайте с ближайшего матча.</p>:null}{next?<><p className="tg-hub-fixture">{next.home} — {next.away}</p><MatchDossierLink matchId={next.id}/><ul className="tg-match-checklist">{actions.map(a=><li key={a.kind} className={remaining?.kind===a.kind?"bv-next-stub":undefined}><span>{a.saved?<Check size={20}/>:<span className="tg-check-empty"/>}{KIND_NAMES[a.kind]}<small>{[a.progress,a.saved?'Принято':a.progress?'Черновик':'Ещё не заполнено'].filter(Boolean).join(' · ')}</small></span><Link href={a.href}>{a.saved?'Изменить':a.label}<ArrowRight size={16}/></Link></li>)}</ul><Link className="tg-hub-next" href="/club?tab=author">Прогнозы автора <ArrowRight size={18}/></Link><p className="tg-note">Выборы можно менять до начала матча. Опубликованный выбор автора и принятый вызов фиксируются отдельно.</p></>:<p className="tg-note">Следующий матч появится после публикации. Пока доступны вопрос дня и задания.</p>}{last&&!last.gradingClosed?<Link className="tg-hub-next" href={`/ratings?match=${last.id}`}>Оценить игроков: {last.home} — {last.away}<ArrowRight size={18}/></Link>:null}{summary?<Link className="tg-hub-next" href={`/journey?match=${summary}`}>Мой итог последнего матча<ArrowRight size={18}/></Link>:null}<Link className="tg-hub-next" href="/journey?tab=history">Все мои матчи и лучшие результаты<ArrowRight size={18}/></Link></section><section className="tg-author-feature"><div><Trophy size={25}/><h2>Сыграйте против автора</h2></div><p>Вы {won} : {lost} Автор · {duels.filter(c=>c.result==='draw').length} ничьих</p>{picks.length?<><p className="tg-note"><Lock size={15}/>Выбор автора опубликован заранее и больше не меняется. Победа возвращает ×2,5 вместе со ставкой; ничья — ставку.</p><div className="tg-tabs">{picks.map(p=><Link key={p.kind} href={p.kind==='fantasy'?`/fantasy?match=${next!.id}`:`/matches/${next!.id}${p.kind==='lineup'?'?tab=lineup':''}`}>{KIND_NAMES[p.kind]} <ArrowRight size={15}/></Link>)}</div></>:<p className="tg-note">Автор пока не опубликовал прогноз на ближайший матч. Вы уже можете сохранить свой.</p>}<p className="tg-note">За три победы — коллекционная рамка «Точнее автора». Прогресс: {Math.min(3,s.authorWins)} из 3.</p><Link className="tg-text-link" href="/journey?tab=history">История соревнования</Link></section><CollectionGoal s={s}/></>;
}
