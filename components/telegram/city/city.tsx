'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {State} from '@/lib/telegram/types';
import {lastFinal,MatchLockers,type LockerResult,type CityApi} from './objects';
import {useCityShelf,useScoutFiles,PostcardView,photoCard,type Postcard} from './quarter';
import {Passing} from './passing';
import {MemoryGlass} from './discoveries';
import {NightWalk,findTitles,type Find,type Discoveries} from './night-walk';
import {cityRoom,rooms3D,roomPath} from './rooms';
import walking from './walking-sprites.json';
import {places,destination} from './places';
import './quarter.css';
import './discoveries.css';
import './night-walk.css';

const titles:Record<string,string>={...findTitles,training:'Пасы на точность',result:'После матча',exhibit:'Витрина памяти',photo:'Снять открытку',album:'Мои открытки'};
const nearby:Record<string,string[]>={
 hall:['cup','workshop','exhibit'],home:['album'],news:['darkroom'],training:['training','fence'],
 street:['note'],office:['cabinet'],stadium:['photo'],tunnel:['photo'],field:['photo'],locker:['result'],
 courtyard:['photo'],alley:['negative'],kiosk:['negative'],bar:['window']
};
export function CityMap({room,user,open,game}:{room:string;user:string;game?:State['matches'][number];open:(id:string)=>void}){
 const [pins,pin]=useCityShelf<string[]>('bv:city:1:'+user+':pins',[]);
 const saved=Array.from(new Set((Array.isArray(pins)?pins:[]).map(cityRoom).filter(Boolean))).slice(0,3);
 const here=places.find(p=>cityRoom(p.id)===room);
 const next=Array.from(new Set([...saved,...(here?.neighbors||[]).map(cityRoom)])).filter(k=>k&&k!==room);
 const rest=Object.keys(rooms3D).filter(k=>k!==room&&!next.includes(k));
 return <>
  {nearby[room]?.length>0&&<div className="bv-room-links">{nearby[room].map(id=><button key={id} onClick={()=>open(id)}>{titles[id]}</button>)}</div>}
  {!!here?.links.length&&<details className="bv-city-all"><summary>Действия в этом месте</summary><div className="bv-room-links">{here.links.map(([label,path])=><Link key={path} prefetch={false} href={destination(path,game)}>{label}</Link>)}</div></details>}
  <small>Рядом и в избранном</small>
  {[next,rest].map((keys,n)=><div className="bv-streets" key={n}>
    {n===1&&<small>Другие места</small>}
    {keys.map(k=><div key={k}><Link prefetch={false} href={roomPath(k)}>{rooms3D[k]}</Link>
    <button aria-label={'Закрепить · '+rooms3D[k]} aria-pressed={saved.includes(k)} disabled={saved.length>=3&&!saved.includes(k)} onClick={()=>pin(saved.includes(k)?saved.filter(id=>id!==k):[...saved,k])}>{saved.includes(k)?'★':'＋'}</button></div>)}
  </div>)}
  <small>Можно закрепить до трёх мест</small>
  <Link data-leave-city="true" prefetch={false} href="/">В обычное меню →</Link>
 </>
}

export function Activities({room,action,api,s,player}:{room:string;action:string;api:CityApi;s:State;player?:{id:string;number?:number|null}}){
 const key='bv:city:1:'+s.user.id,panel=action in findTitles?'find':action,find=action as Find;
 const lastGame=lastFinal(s);
 const lockerResult:LockerResult|undefined=s.fantasyMeta?.results?.find((r:LockerResult)=>r.matchId===lastGame?.id);
 const scout=useScoutFiles(api,room==='office'?'bureau':room);
 const [book,saveBook]=useCityShelf<Discoveries>(key+':discoveries',{});
 const [watched,setWatched]=useCityShelf<Record<string,string>>(key+':watch',{});
 const [album,saveAlbum]=useCityShelf<{cards:Postcard[];wall:string}>(key+':photos',{cards:[],wall:''});
 const [best,saveBest]=useCityShelf<number>(key+':passing',0);
 const [,holdMemory]=useState(false);
 const card=photoCard(player&&walking.includes(player.id)?(player.id==='kit-gavi'?'gavi-back':'walk-depth/'+player.id+'-back'):'fan2',lastGame,s.serverTime,room==='courtyard'?'courtyard':room==='field'||room==='stadium'?'terrace':'field',String(player?.number||'BV'));
 const already=album.cards.some(c=>c.id===card.id);
 return <div className="bv-find"><h2>{titles[action]}</h2>
   {!lastGame&&(action==='result'||action==='window')?<p>Здесь появится итог первого завершённого матча.</p>:<>
   {panel==='find'&&<NightWalk key={find} find={find} book={book} save={saveBook} files={scout.files} loading={scout.loading} failed={scout.failed} retry={scout.retry} latest={scout.newest} watched={watched} watch={setWatched} game={lastGame} players={s.players}/>}
   {panel==='result'&&lastGame&&<MatchLockers s={s} game={lastGame} result={lockerResult}/>}
   {panel==='training'&&<Passing best={best} save={saveBest}/>}
   {panel==='exhibit'&&<MemoryGlass listen={holdMemory}/>}
   {panel==='photo'&&<><PostcardView card={card}/><button disabled={already} onClick={()=>saveAlbum({cards:[card,...album.cards],wall:album.wall||card.id})}>{already?'Открытка в альбоме':'Сохранить открытку'}</button></>}
   {panel==='album'&&<>{!!book.keeps?.length&&<div className="city-keeps">{book.keeps.map(k=><figure key={k.id}><img src={k.image} alt=""/><figcaption><b>{k.title}</b><small>{k.detail}</small></figcaption></figure>)}</div>}{album.cards.length?album.cards.map(c=><section className="wall-choice" key={c.id}><PostcardView card={c}/><button disabled={c.id===album.wall} onClick={()=>saveAlbum({...album,wall:c.id})}>{c.id===album.wall?'Висит над столом':'Повесить над столом'}</button></section>):!book.keeps?.length&&<p>Первую открытку можно снять в тоннеле у выхода на поле.</p>}</>}
   </>}
 </div>
}
