"use client";
import {MediaImage} from "./media-image";
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {assetPath} from '@/lib/asset-path';
import type {State} from '@/lib/telegram/types';
export function SouvenirGallery({s,api,run,refresh,busy}:{s:State;api:(p:string,d?:any)=>Promise<any>;run:(f:()=>Promise<void>)=>void;refresh:()=>Promise<void>;busy:boolean}){
 const [preview,setPreview]=useState<string|null>(null),items=s.souvenirs?.items||[];
 const act=(item:string|null)=>run(async()=>{await api('souvenir',{item});await refresh();});
 return <section id="collection-souvenirs" className="tg-souvenir-gallery"><header><h2>Цифровые сувениры</h2><p>Выберите предмет для сцены рядом с футболистом. Новые сувениры открываются с уровнем и покупаются за монеты. Они остаются в вашей коллекции.</p></header><div className="tg-souvenir-grid">{items.map(item=>{const selected=s.souvenirs?.selected===item.id;return <article className="tg-souvenir-item" key={item.id} data-equipped={selected}><button className="tg-souvenir-art" aria-label={'Рассмотреть: '+item.name} onClick={()=>setPreview(preview===item.id?null:item.id)}><MediaImage src={assetPath(preview===item.id?item.image:item.thumb)} alt={item.name} width={240} height={240} loading="lazy"/></button><h3>{item.name}</h3><p>{item.description}</p><small>{item.owned?'В вашей коллекции':`Уровень ${item.level} · ${item.price?item.price+' монет':'бесплатно'}`}</small><Button disabled={busy||selected||!item.unlocked||!item.owned&&s.user.balance<item.price} onClick={()=>{if(!item.owned&&item.price&&!confirm(`Получить «${item.name}» за ${item.price} монет?`))return;act(item.id);}}>{selected?'В профиле':!item.unlocked?'Откроется на уровне '+item.level:item.owned?'Поставить в профиль':item.price?'Получить за '+item.price+' монет':'Забрать бесплатно'}</Button></article>;})}</div>{s.souvenirs?.selected?<Button variant="outline" disabled={busy} onClick={()=>act(null)}>Убрать сувенир из сцены</Button>:null}<p className="tg-note">Это цифровые предметы оформления. Они не добавляют спортивных достижений или очков в лиге. Выбранный сувенир будет и на скачанной карточке профиля.</p></section>;
}
