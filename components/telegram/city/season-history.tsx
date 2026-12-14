import {useState} from 'react'
import {useSearchParams} from 'next/navigation'
import {assetPath} from '@/lib/asset-path'
import {showPng} from '../show-png'
import {Films} from '../club-archive'
import {date,fixture} from './calendar'
import type {Game,State,Player} from '@/lib/telegram/types'

const photo=(year:number)=>assetPath('/telegram/hall/'+year+'.jpg')
export type Exhibit={year:number;place:string;score:string;story:string;name:string}
export function Archive({room,items,s,go,tune,showBook,issue,remember,finds}:any){
 const year=Number(useSearchParams()?.get('year'))
 const [i,set]=useState(room==='hall'?Math.max(0,items.findIndex((e:Exhibit)=>e.year===year)):0),[film,play]=useState(-1),[flip,turn]=useState(false),[zoom,crop]=useState(50)
 const [hints,reveal]=useState<number[]>([]),[answer,guess]=useState(0)
 const [printed,notify]=useState('')
 const theme=items[Math.floor(s.serverTime/604800000)%items.length] as Exhibit
 const item:Exhibit=room==='hall'?items[i]:theme
 const shot=photo(item.year)
 if(room==='courtyard'){
  const solved=finds.includes('clue'+item.year)
  return <><small>На этой неделе · {hints.length} / 3</small>
  <div className="sq-clues" style={{backgroundImage:'url('+shot+')'}}>{['Окно','Скамья','Фонарь'].map((k,j)=><button key={k} data-found={hints.includes(j)} onClick={()=>reveal([...new Set([...hints,j])])}>{hints.includes(j)?[item.place,item.name,item.score.split(' ').slice(2).join(' ')][j]:k}</button>)}</div>
  {solved?<><h3>✓ {item.place} · {item.year}</h3><p>{item.story}</p><button onClick={()=>go('/city?hall=1&year='+item.year)}>В зал к кубку</button></>:hints.length===3?<><p>Какой это финал?</p><div className="sq-choices">{items.map((e:Exhibit)=><button key={e.year} onClick={()=>{guess(e.year);if(e.year===item.year)remember('clue'+item.year)}}>{e.year}</button>)}</div>{answer!==0&&answer!==item.year&&<p>Посмотри ещё раз на соперника.</p>}</>:<p>Коснись трёх мест на фотографии. В каждом спрятана подсказка.</p>}</>
 }
 if(room==='alley'){
  const id='wall'+item.year
  return <><div className="sq-wall" style={{backgroundImage:'url('+shot+')',backgroundPosition:zoom+'% center'}}><b>{item.place} · {item.year}</b></div>
  <label>Кадрирование<input type="range" value={zoom} onChange={e=>crop(+e.target.value)}/></label>
  <button className="hall-action" onClick={()=>remember(id+'@'+zoom)}>{finds.some((v:string)=>v.startsWith(id+'@'))?'Обновить кадр в комнате':'Забрать снимок домой'}</button>
  <button onClick={()=>go('/city?room=courtyard')}>Загадка об этом финале</button><button onClick={()=>go('/city?room=home')}>К моим фотографиям</button></>
 }
 if(room==='kiosk'){
  const paper=([issue,...s.matches.filter((g:Game)=>g.status==='finished'&&g.reviewed).sort((a:Game,b:Game)=>Date.parse(b.kickoff)-Date.parse(a.kickoff))] as Game[]).filter((g,i,a)=>g&&a.findIndex(k=>k?.id===g.id)===i).slice(0,12)
  const game=paper[i]
  return <>{game&&<><div className="sq-paper"><small>DIARI 1899　·　{date(game.kickoff)}</small><h3>{fixture(game)}</h3><p>{game.competition} · {game.venue}</p>
  {game.status==='finished'?<p>{(game.starting||[]).map(id=>s.players.find((p:Player)=>p.id===id)?.name).filter(Boolean).join(' · ')||'Выпуск после финального свистка'}</p>:<p>{new Date(game.kickoff).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})} МСК</p>}</div>
  <div className="sq-choices"><button disabled={!i} onClick={()=>set(i-1)}>← Новее</button><button disabled={i+1>=paper.length} onClick={()=>set(i+1)}>Раньше →</button></div>
  <button onClick={()=>go('/matches/'+game.id)}>Развернуть матч</button>
  {game.status==='finished'&&<button className="hall-action" onClick={()=>{if(printed===game.id)go('/city?room=home&show=newspaper');else if(showBook(game.id))notify(game.id);else notify('error')}}>{printed===game.id?'Проверить в альбоме':printed==='error'?'Не сохранилось. Повторить':'Вырезать в альбом'}</button>}</>}
  <button onClick={()=>go('/club?tab=stories')}>Истории и репортажи</button><button onClick={()=>go('/city?room=news')}>В редакцию</button></>
 }
 return <>
 <div className="sq-tv"><button aria-label="Перевернуть фотографию" onClick={()=>turn(!flip)}>{flip?<p>{item.story}</p>:<img src={shot} alt={item.place}/>}<small>{item.place} · {item.year}</small></button></div>
 <div className="sq-choices">{items.map((e:Exhibit,j:number)=><button key={e.year} aria-pressed={i===j} onClick={()=>{set(j);play(-1);turn(false);tune(e.year)}}>{e.year}</button>)}</div>
 <h3>{item.name}</h3><p>{item.score}</p><button onClick={()=>turn(!flip)}>{flip?'К фотографии':'Прочитать оборот'}</button>
 {film<0?<div className="sq-choices">{['Кулес','Таксисты','Фермин'].map((name,j)=><button key={name} onClick={()=>play(j)}>{name} ▷</button>)}</div>:<Films start={film}/>}
 <button onClick={()=>go('/city?room=courtyard')}>Найти подсказки во дворе</button></>
}

export function Desk({s,g,latest,busy,book,save,go}:{s:State;g?:Game;latest?:Game;busy:boolean;book:any;save:(p:any)=>void;go:(url:string)=>void}){
 const [text,type]=useState(''),[title,write]=useState(''),[msg,notify]=useState('')
 const active=g?.status==='upcoming'&&Date.parse(g.kickoff)>s.serverTime
 const sealed=book.letters?.some((x:any)=>x.id===g?.id)
 const ratings=s.entries.find(e=>e.match_id===latest?.id&&e.kind==='grade')?.data.grades||{}
 const roster=s.players.filter(p=>latest?.played?.includes(p.id)||latest?.starting?.includes(p.id)||p.id in ratings).sort((a,b)=>(ratings[b.id]||0)-(ratings[a.id]||0))
 const [hero,choose]=useState(roster[0]?.id)
 const player=roster.find(p=>p.id===hero)
 async function print(){
  if(!latest)return
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350
  const c=canvas.getContext('2d')!
  c.fillStyle='#0b172d';c.fillRect(0,0,1080,1350);c.fillStyle='#671934';c.fillRect(44,44,992,1262)
  c.fillStyle='#101d38';c.fillRect(60,60,960,1230);c.strokeStyle='#ccaa70';c.lineWidth=3;c.setLineDash([10,8]);c.strokeRect(74,74,932,1200)
  function line(txt:string,y:number,size:number,tint='#fff2d8'){c.fillStyle=tint;c.font='bold '+size+'px Georgia';c.textAlign='center';c.fillText(txt,540,y,868)}
  line('D I A R I   ·   1 8 9 9',205,72,'#efc47c');line(date(latest.kickoff),287,36);line(latest.home+' — '+latest.away,411,69)
  if(player?.image){const im=new Image();im.src=assetPath(player.image);await im.decode();const r=Math.min(480/im.width,440/im.height);c.drawImage(im,540-im.width*r/2,705-im.height*r/2,im.width*r,im.height*r)}
  if(!player?.image){
   c.save();c.translate(540,690)
   for(let i=0;i<32;i++){
    c.rotate(Math.PI/16);c.fillStyle=i%2?'#7c243f':'#1d3f6c';c.fillRect(-14,202,28,46)
   }
   c.strokeStyle='#d6a662';c.lineWidth=3;c.beginPath();c.arc(0,0,192,0,Math.PI*2);c.stroke()
   c.restore();line(latest.homeScore+' : '+latest.awayScore,734,132,'#ffd086')
  }
  line(title||'После финального свистка',1012,63);line(player?player.name+(ratings[player.id]?'  ·  '+ratings[player.id]+'/5':''):latest.competition,1101,48,'#efc47c')
  line('BARÇA VISION    /    '+s.user.name,1212,30)
  const blob=await new Promise<Blob>((res,rej)=>canvas.toBlob(v=>v?res(v):rej()))
  await showPng(blob,'diari-1899.png')
 }
 return <>
 {active&&<><small>До игры · {g.home} — {g.away}</small>{sealed?<p>Письмо запечатано до финального свистка.</p>:<><textarea maxLength={240} placeholder="Как пройдёт матч?" aria-label="Письмо до матча" value={text} onChange={e=>type(e.target.value)}/><button disabled={!text.trim()||busy} onClick={()=>save({cmd:'capsule',key:g.id,text})}>Запечатать до свистка</button></>}</>}
 {book.letters?.map((l:any)=>{const m=s.matches.find(g=>g.id===l.id&&g.status==='finished');return m?<details key={m.id}><summary>{fixture(m)} · вскрыть письмо</summary><p>{l.text}</p></details>:null})}
 {latest&&<><div className="sq-paper"><small>Мой выпуск · {date(latest.kickoff)}</small><h3>{fixture(latest)}</h3><p>{title||'После финального свистка'}</p>{player&&<strong>{player.name}{ratings[player.id]?' · '+ratings[player.id]+'/5':''}</strong>}</div>
 <input aria-label="Заголовок" maxLength={52} value={title} onChange={e=>write(e.target.value)} placeholder="Свой заголовок"/>
 {!!roster.length&&<label>Герой матча<select value={hero} onChange={e=>choose(e.target.value)}>{roster.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
 <button className="hall-action" onClick={()=>print().catch(()=>notify('Не удалось собрать обложку. Попробуй ещё раз.'))}>Сохранить обложку PNG</button>{msg&&<p>{msg}</p>}
 {latest.played?.length>0&&!latest.gradingClosed?<button onClick={()=>go('/matches/'+latest.id+'?tab=grade')}>Выставить оценки</button>:<button onClick={()=>go('/matches/'+latest.id+'?tab=recap')}>Итоги матча</button>}</>}
 {!latest&&!active&&<p>Первый выпуск появится после игры.</p>}<button onClick={()=>go('/club?tab=issue')}>Полный выпуск</button></>
}
