import {useEffect,useMemo,useState} from 'react';
import {Lenticular} from './discoveries';
import {assetPath} from '@/lib/asset-path';
import type {Game} from '@/lib/telegram/types';
import type {CityApi} from './objects';

export function useCityShelf<T>(key:string,initial:T):[T,(value:T)=>void]{
 const [record,set]=useState<{key:string;value:T}>();
 useEffect(()=>{try{const raw=localStorage.getItem(key);set({key,value:raw?JSON.parse(raw):initial})}catch{set({key,value:initial})}},[key]);
 return [record?.key===key?record.value:initial,value=>{set({key,value});try{localStorage.setItem(key,JSON.stringify(value))}catch{}}];
}
type Clip={date:string;type:string;text:string;url?:string};
export type FileCard={id:string;name:string;position:string;group?:string;dossier?:{image?:string;category?:string;roleKey?:string;role?:string;club?:string;foot?:string;contract?:string;fit?:string;events?:Clip[]}};
function latest(p:FileCard){return (p.dossier?.events||[]).filter(e=>e.type==='media'&&e.date).sort((a,b)=>b.date.localeCompare(a.date))[0]}
function clipKey(p:FileCard){const e=latest(p);return e?[e.date,e.url,e.text].join('|'):''}
export function useScoutFiles(api:CityApi,place:string){
 const [files,setFiles]=useState<FileCard[]>([]),[failed,setFailed]=useState(false),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 useEffect(()=>{if(!['street','bureau','training'].includes(place))return;let active=true;
 setFailed(false);setLoading(true);
 api<{catalog:{candidates:FileCard[]}}>('club').then(data=>{if(active)setFiles(data.catalog.candidates)}).catch(()=>{if(active)setFailed(true)}).finally(()=>{if(active)setLoading(false)});
 return()=>{active=false};
 },[api,place,retry]);
 const newest=useMemo(()=>files.filter(p=>(p.group||p.dossier?.category)==='rumor'&&latest(p)).sort((a,b)=>latest(b)!.date.localeCompare(latest(a)!.date))[0],[files]);
 return {files,newest,failed,loading,retry:()=>setRetry(n=>n+1)};
}
export function ScoutFile({player}:{player?:FileCard}){
 const event=player&&latest(player);
 if(!player||!event)return <p>В досье пока нет датированных сообщений СМИ.</p>;
 return <section className="city-file"><small>Трансферный слух · {new Date(event.date+'T12:00:00Z').toLocaleDateString('ru-RU')}</small><h3>{player.name}</h3><b>{player.dossier?.role} · {player.dossier?.club}</b><p>{event.text}</p>{event.url&&/^https?:\/\//.test(event.url)&&<a href={event.url} rel="noreferrer" target="_blank">Источник сообщения ↗</a>}</section>
}
const role=(p:FileCard)=>p.dossier?.roleKey||p.position;
export function WorkTable({files,watched,save,notes=[]}:{files:FileCard[];notes?:string[];watched:Record<string,string>;save:(w:Record<string,string>)=>void}){
 const roles=[...new Set(files.map(role))];
 const [pos,choosePos]=useState(roles[0]||''),[first,chooseFirst]=useState(''),[second,chooseSecond]=useState('');
 const pool=files.filter(p=>role(p)===(roles.includes(pos)?pos:roles[0]));
 const a=pool.find(p=>p.id===first)||pool[0],others=pool.filter(p=>p!==a),b=others.find(p=>p.id===second)||others[0];
 if(!files.length)return null;
 function pinned(p:FileCard){return Object.hasOwn(watched,p.id)}
 return <section className="quarter-table"><h3>Рабочий стол скаута</h3>
 <label>Позиция <select value={role(a)} onChange={e=>{choosePos(e.target.value);chooseFirst('');chooseSecond('')}}>{roles.map(k=><option key={k} value={k}>{files.find(p=>role(p)===k)?.dossier?.role||k}</option>)}</select></label>
 <div className="quarter-folders">{[a,b].filter(Boolean).map((p,i)=><div key={i}><label>Папка {i+1}<select aria-label={'Игрок в папке '+(i+1)} value={p.id} onChange={e=>(i?chooseSecond:chooseFirst)(e.target.value)}>{(i?others:pool).map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
 {p.dossier?.image&&<img src={assetPath(p.dossier.image)} alt=""/>}<strong>{p.name}</strong><small>{p.dossier?.club||'Клуб не указан'} · {p.dossier?.role||p.position}</small><p>Рабочая нога · {p.dossier?.foot||'нет данных'}<br/>Контракт · {p.dossier?.contract||'нет данных'}</p>
 {notes.includes(p.id)&&<p className="scout-annotation">✎ Моё наблюдение с базы · взгляд через правое плечо до приёма.</p>}
 <button onClick={()=>{const next={...watched};if(pinned(p))delete next[p.id];else next[p.id]=clipKey(p);save(next)}}>{pinned(p)?'Снять с доски':'На доску наблюдения'}</button></div>)}</div>
 {pool.length===1&&<small>На этой позиции в каталоге одна папка.</small>}
 {files.some(p=>pinned(p))&&<section className="quarter-clips"><h4>Доска наблюдения</h4>{files.filter(p=>pinned(p)).map(p=>{const e=latest(p),fresh=!!e&&watched[p.id]!==clipKey(p);return <details key={p.id} onToggle={ev=>{if(ev.currentTarget.open&&fresh)save({...watched,[p.id]:clipKey(p)})}}><summary>{p.name}{fresh?' · Новая вырезка':''}</summary>{e?<><time>{e.date}</time><p>{e.text}</p>{e.url&&/^https?:\/\//.test(e.url)&&<a href={e.url} target="_blank" rel="noreferrer">Источник ↗</a>}</>:<p>Сообщений СМИ в досье пока нет.</p>}</details>})}</section>}</section>
}

export type Postcard={id:string;avatar:string;date:string;fixture:string;scene:string;variant?:'courtyard'|'terrace';number?:string};
export function PostcardView({card,mini=false}:{card:Postcard;mini?:boolean}){
 return <div className={'city-souvenir'+(mini?' miniature':'')}><Lenticular scene={card.scene} back={card.avatar} number={card.variant==='courtyard'?card.number:undefined} matchPrint={card.variant==='terrace'} mini={mini}/><strong>{card.fixture}</strong><small>{card.variant==='courtyard'?'Двор музея':card.variant==='terrace'?'Мозаика трибуны':'Камп Ноу'} · {card.date}</small></div>
}
export function photoCard(avatar:string,game:Game|undefined,now:number,kind:'field'|'courtyard'|'terrace'='field',number?:string):Postcard{
 const date=new Date(now).toLocaleDateString('ru-RU',{timeZone:'Europe/Madrid'});
 const id=[game?.id||'walk',date,avatar];if(kind!=='field')id.push(kind);
 return {id:id.join(':'),avatar,date,variant:kind==='field'?undefined:kind,number,fixture:kind==='courtyard'?'Мозаика двора':game?game.home+' — '+game.away:'Прогулка по Камп Ноу',scene:kind==='courtyard'?'courtyard':'field'};
}
