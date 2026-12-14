import {useRef,useState} from 'react';
import {assetPath} from '@/lib/asset-path';
import type {Game,Player} from '@/lib/telegram/types';
import {WorkTable,ScoutFile,type FileCard} from './quarter';

export type Find='cup'|'workshop'|'negative'|'darkroom'|'note'|'fence'|'window'|'cabinet';
export const findTitles:Record<Find,string>={cup:'Ночь на «Уэмбли»',workshop:'Мастерская реставратора',negative:'Полоска плёнки',darkroom:'Красная комната',note:'Блокнот скаута',fence:'Наблюдение у сетки',window:'Окно после свистка',cabinet:'Картотека трансферов'};
export type Keepsake={id:string;title:string;detail:string;image:string};
export type Discoveries={film?:boolean;restored?:boolean;assignment?:string;notes?:string[];keeps?:Keepsake[]};
type Props={find:Find;behindCup?:boolean;book:Discoveries;save:(b:Discoveries)=>void;files:FileCard[];game?:Game;players:Player[];loading:boolean;failed:boolean;retry:()=>void;watched:Record<string,string>;watch:(v:Record<string,string>)=>void;latest?:FileCard};
const pic=(name:string)=>assetPath('/city/'+name+'.webp');
export function matchFind(game:Game,players:Player[]){
 const scorer=Object.entries(game.stats||{}).filter(([,row])=>row.goals>=3).sort((a,b)=>b[1].goals-a[1].goals)[0];
 const player=players.find(p=>p.id===scorer?.[0]);
 return {player,balls:scorer?Math.min(3,scorer[1].goals):0,score:game.homeScore+' : '+game.awayScore,
 title:game.home+' — '+game.away,detail:player?'Хет-трик · '+player.name:'Финальный счёт · '+game.homeScore+' : '+game.awayScore};
}
function stage(img:string){return {backgroundImage:'url("'+pic(img)+'")'}}

export function NightWalk({find,behindCup,book,save,files,game,players,latest,loading,failed,retry,watched,watch}:Props){
 const [angle,turn]=useState(behindCup?100:0),[flip,setFlip]=useState(false),[amount,setAmount]=useState(0),[wrong,setWrong]=useState(''),[tab,setTab]=useState('rumor'),[played,play]=useState(false);
 const [viewed,look]=useState(false),[replay,cue]=useState(0);
 const rub=useRef<number|null>(null);
 const keeps=book.keeps||[],notes=book.notes||[];
 const has=(id:string)=>keeps.some(k=>k.id===id);
 function keep(k:Keepsake){if(!has(k.id))save({...book,keeps:[k,...keeps]})}
 if(find==='cup')return <div className="night-find">
  <div className="museum-orbit night-stage" style={{...stage('museum-night'),backgroundPosition:(40+angle*.22)+'% center'}}><span className="cup-reflection" style={{...stage('arena'),opacity:Math.sin(angle/100*Math.PI)*.8}}/>{angle>=75&&<button className="ticket-corner" onClick={()=>setFlip(!flip)}>WEMBLEY · 92</button>}</div>
  <label>Обойти витрину <input type="range" min="0" max="100" value={angle} onChange={e=>turn(+e.target.value)}/></label>
  {angle<75?<p>В чаше отражается трибуна. За постаментом виден край бумаги.</p>:<><button className="archive-ticket" aria-label="Перевернуть музейный билет" onClick={()=>setFlip(!flip)}>{flip?<><b>Гол Роналда Кумана</b><small>«Барса» обыграла «Сампдорию» в дополнительное время и взяла свой первый Кубок европейских чемпионов.</small></>:<><small>WEMBLEY STADIUM · ЛОНДОН</small><b>20 мая 1992</b><small>Финал · коллекционная копия билета ↻</small></>}</button>{flip&&<button disabled={has('wembley')} onClick={()=>keep({id:'wembley',title:'Билет на «Уэмбли»',detail:'20 мая 1992 · «Барселона» — «Сампдория»',image:pic('museum-night')})}>{has('wembley')?'Билет в альбоме':'Забрать копию билета'}</button>}</>}
 </div>;
 if(find==='workshop'){
  const progress=book.restored?100:amount;
  function stitch(n:number){setAmount(n);if(n>=100&&!book.restored)save({...book,restored:true})}
  return <div className="night-find"><div role="img" aria-label="Нашивка на клубной футболке" className="night-stage restore-stage" style={stage('workshop')} onPointerDown={e=>{rub.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(rub.current===null)return;const dx=Math.abs(e.clientX-rub.current);if(dx<3)return;rub.current=e.clientX;stitch(Math.min(100,progress+dx*.48))}} onLostPointerCapture={()=>{rub.current=null}}><i style={{...stage('workshop'),opacity:1-progress/100}}/></div>
   <label>Проявить вышивку <input type="range" value={progress} disabled={book.restored} onChange={e=>stitch(+e.target.value)}/></label><p>{book.restored?'Футболка готова. В главном зале она уже висит за стеклом.':'Проведи пальцем по ткани или передвинь ползунок, чтобы восстановить герб.'}</p></div>
 }
 if(find==='negative')return <div className="night-find"><div className="film-strip" aria-hidden="true">{[0,1,2].map(n=><i key={n} style={{backgroundImage:'url('+assetPath('/players/raphinha-2026.jpg')+')',backgroundPosition:n*50+'% 38%'}}/>)}</div><p>На полях кадра карандашом написано «в красную комнату». Вход в лабораторию — в пресс-центре.</p><button disabled={book.film} onClick={()=>save({...book,film:true})}>{book.film?'Плёнка в кармане':'Подобрать плёнку'}</button></div>;
 if(find==='darkroom')return <div className="night-find"><div className="night-stage dark-tray" style={stage('darkroom')}>{book.film&&<img alt={amount>=80?'Проявленный портрет Рафиньи':'Кадр постепенно проявляется'} src={assetPath('/players/raphinha-2026.jpg')} style={{opacity:.06+amount*.0094,filter:'grayscale(1) contrast('+(1.9-amount*.009)+')',objectPosition:'50% '+(20+amount*.2)+'%'}}/>}</div>
  {book.film?<><label>Проявитель <input type="range" value={amount} onChange={e=>setAmount(+e.target.value)}/></label>{!viewed&&<><p>Кто попал в кадр?</p><div className="find-choices">{['Кунде','Рафинья','Гави'].map(n=><button key={n} onClick={()=>{setWrong(n==='Рафинья'?'Узнал! Это Рафинья.':'Посмотри ещё раз на причёску.');if(n==='Рафинья')look(true)}}>{n}</button>)}</div></>}<p role="status">{wrong}</p>{amount>=85&&<button disabled={has('print-11')} onClick={()=>keep({id:'print-11',title:'Отпечаток № 11',detail:'Рафинья · фотолаборатория',image:assetPath('/players/raphinha-2026.jpg')})}>{has('print-11')?'Снимок в альбоме':'Высушить снимок и забрать'}</button>}</>:<p>Для ванночки нужен негатив. Загляни к газетчику на площади.</p>}</div>;
 if(find==='window'&&game){
  const m=matchFind(game,players),id='evening-'+game.id;
  return <div className="night-find"><div className="evening-print" style={stage('alley')}><b>{m.score}</b>{m.player&&<img src={assetPath(m.player.image)} alt={m.player.name}/>}</div><h3>{m.title}</h3><p>{m.detail} · {new Date(game.kickoff).toLocaleDateString('ru-RU',{timeZone:'Europe/Madrid'})}</p><button disabled={has(id)} onClick={()=>keep({id,title:m.title,detail:m.detail,image:pic('alley')})}>{has(id)?'Открытка в альбоме':'Сохранить этот вечер'}</button></div>
 }
 if(loading)return <p role="status">Открываем картотеку…</p>;
 if(failed)return <button onClick={retry}>Загрузить досье повторно</button>;
 const target=files.find(c=>c.id===book.assignment)||files.find(c=>/^лев/i.test(c.dossier?.foot||'')&&c.dossier?.club);
 if(find==='note')return <div className="night-find scout-note"><small>ЛИЧНЫЙ БЛОКНОТ СКАУТА</small><h3>До первого паса</h3>{target?<><p>Левша. Клуб — {target.dossier?.club}. Посмотри у сетки, через какое плечо он проверяет поле перед приёмом.</p><button disabled={book.assignment===target.id} onClick={()=>save({...book,assignment:target.id})}>{notes.includes(target.id)?'Наблюдение подшито':book.assignment===target.id?'Записка у тебя · иди на базу':'Взять задание на базу'}</button></>:<p>Пока нет подходящего досье для наблюдения.</p>}</div>;
 if(find==='fence'){
  if(!book.assignment||!target)return <p>На сетке висит конверт со знаком скаута. В бюро на столе лежит его блокнот.</p>;
  const options=[...files.filter(c=>c.id!==target.id).slice(0,2),target].sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  return <div className="night-find"><div key={replay} className={'scout-drill '+(played?'running':'')}><span className="passer"/><span className="receiver"/><i className="drill-ball"/><em className="scan-arrow">↶</em></div><button onClick={()=>{play(true);look(true);cue(replay+1)}}>{played?'Повторить розыгрыш':'Посмотреть розыгрыш'}</button>{viewed&&<><p>Приём левой, взгляд через правое плечо, передача между линиями. Кто подходит под описание из блокнота? Клуб — {target.dossier?.club}.</p><div className="find-choices">{options.map(p=><button key={p.id} disabled={notes.includes(target.id)} onClick={()=>{if(p.id===target.id){save({...book,notes:[...new Set([...notes,p.id])]});setWrong('')}else setWrong('Проверь клуб в записке скаута.')}}>{p.name}</button>)}</div></>}{notes.includes(target.id)?<p role="status">В папке {target.name} появилась твоя пометка о розыгрыше.</p>:<p role="status">{wrong}</p>}</div>
 }
 if(find==='cabinet'){
  const list=files.filter(p=>tab==='rumor'?(p.group||p.dossier?.category)==='rumor':(p.group||p.dossier?.category)!=='rumor');
  return <div className="night-find"><div className="cabinet-banner" style={stage('scout-room')}/><div className="find-choices">{[['rumor','Газетные вырезки'],['scout','Папки скаутов']].map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>{tab==='rumor'&&<ScoutFile player={latest}/>}<WorkTable key={tab} files={list} notes={notes} watched={watched} save={watch}/>{!list.length&&<p>В этом ящике пока нет папок.</p>}{notes.map(id=><p key={id} className="scout-annotation">✎ {files.find(p=>p.id===id)?.name||id} · Перед приёмом проверил правое плечо. Учебный розыгрыш.</p>)}</div>
 }
 return null;
}
