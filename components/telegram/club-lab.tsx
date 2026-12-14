"use client";
import {Films} from "./club-archive";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import type {State} from '@/lib/telegram/types';
import {ClubContext} from './club-context';
import {RotationPlanner} from './rotation-planner';
import {ClubTransfers} from './club-transfers';
import {ClubTactics} from './club-tactics';
import {ClubAcademy,ClubAlbum,ClubHistory,ClubMuseum,ClubQuiz,ClubTournaments,ClubIssue} from './club-culture';
import {Stories,Cabinet,AuthorRoom} from './club-archive';
import {FanLab,Journal} from './fan-lab';
import {SeasonRoom} from './season-room';
import {EditionRoom} from './edition-room';
const sections=[['career','Моя карьера','Специализации, серии и свой состав из коллекции.',''],['lab','Лаборатория','Сравните свой выбор с трибуной и реальным стартом.',''],['journal','Журнал матча','Соперник, история встреч и последние старты.',''],['studio','Редактор историй','Публикации, вопросы и расписание.',''],['stories','Архив 1899','Авторские видео, истории и вопросы о клубе.',''],['cabinet','Мой музей','Личные рекорды, достижения и собранные серии.',''],['author','Выбор автора','Сравните свои прогнозы с опубликованными.',''],['rotation','План ротации','Ближайшие пять матчей: старт, запас, отдых.',''],['transfers','Мои трансферы','Продать, купить и проверить план на месте Деку.','01'],['tactics','Тактическая доска','Три фазы игры. Игроки, стрелки и ваши объяснения.','02'],['academy','Академия и аренды','Barça Atlètic, Juvenil A и игроки в других клубах.','03'],['tournaments','Ваш выбор','Капитаны, легенды, трансферы и любимая форма.','04'],['museum','Музей Барсы','Предметы и истории, которые хочется сохранить.','05'],['quiz','Узнай Барсу','Короткие вопросы о клубе и монеты за верные ответы.','06'],['album','Мой альбом','Персонажи, фоны, рамки и сувениры в одном месте.','07'],['history','Моя история с Барсой','Первый матч, любимый игрок и ваше воспоминание.','08'],['issue','Мой выпуск к матчу','Все ваши выборы одним файлом.','09']];
export default function ClubLab({s,api,refresh,notify,tab='index',matchId}:{s:State;api:<T=any>(path:string,data?:unknown)=>Promise<T>;refresh:()=>Promise<void>;notify:(m:string)=>void;tab?:string;matchId?:string}){
 const [data,setData]=useState<any>(null),[error,setError]=useState('');async function reload(){const r=await api('club');setData(r);}
 const needsCatalog=!['index','studio','lab','journal','career','stories','cabinet','author'].includes(tab);
 useEffect(()=>{
   if(!needsCatalog)return;
   let live=true;
   const timer=setTimeout(()=>{
     api('club').then(r=>{if(live){setData(r);setError('');}}).catch(e=>{if(live)setError(e.message);});
   },0);
   return()=>{live=false;clearTimeout(timer);};
 },[api,needsCatalog]);
 if(needsCatalog&&error)return <section className="bv-club"><h1>Клуб</h1><p role="alert">{error}</p><button onClick={()=>{setError('');reload().catch(e=>setError(e.message));}}>Попробовать снова</button></section>;
 if(needsCatalog&&!data)return <section className="bv-club" aria-busy="true"><h1>Клуб</h1><p role="status">Открываем разделы…</p></section>;
 const section=sections.find(x=>x[0]===tab),views:Record<string,React.ReactNode>={career:<SeasonRoom/>,lab:<FanLab/>,journal:<Journal match={matchId}/>,studio:<EditionRoom editor/>,stories:<><Films/><EditionRoom/><Stories/></>,cabinet:<Cabinet/>,author:<AuthorRoom/>,rotation:<RotationPlanner/>,transfers:<ClubTransfers/>,tactics:<ClubTactics/>,academy:<ClubAcademy/>,tournaments:<ClubTournaments/>,museum:<ClubMuseum/>,quiz:<ClubQuiz/>,album:<ClubAlbum/>,history:<ClubHistory/>,issue:<ClubIssue matchId={matchId}/>};
 return <ClubContext.Provider value={{s,data,api,reload,refresh,notify}}><section className="bv-club"><header className="bv-club-heading"><Link href={section?'/club':'/'}>{section?'← Все разделы клуба':'← На главную'}</Link><h1>{section?.[1]||'Клуб'}</h1>{!section?<p>Соберите свою «Барсу», узнайте клуб ближе и сохраните то, что важно вам.</p>:null}</header>{section?<div key={tab} className="bv-club-stack">{views[tab]}</div>:<div className="bv-club-directory">{sections.filter(x=>s.admin||x[0]!=="studio").map(([id,title,text,n])=><Link href={`/club?tab=${id}`} key={id}><div><h2>{title}</h2><p>{text}</p></div><span aria-hidden="true">↗</span></Link>)}</div>}</section></ClubContext.Provider>;
}
