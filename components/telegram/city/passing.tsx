import {useEffect,useRef,useState} from 'react';
import {assetPath} from '@/lib/asset-path';

type Pass={open:number;choice:number|null};
const sides=['слева','справа'];
const shirt=(id:string)=>({backgroundImage:'url('+assetPath(id==='gavi'?'/city/gavi-front.webp':'/city/walk-depth/kit-'+id+'-front.webp')+')'});
export function Passing({best,save}:{best:number;save:(v:number)=>void}){
 const [phase,setPhase]=useState<'ready'|'incoming'|'flight'|'done'>('ready'),[plays,setPlays]=useState<Pass[]>([]),[open,setOpen]=useState(0),[practice,setPractice]=useState(false);
 const choice=useRef<number|null>(null),[picked,setPicked]=useState(false),limit=practice?6500:3000;
 const total=plays.filter(p=>p.choice===p.open).length,last=plays.at(-1);
 function serve(){choice.current=null;setPicked(false);setOpen(Math.random()<.5?0:1);setPhase('incoming')}
 function pick(side:number){if(choice.current!==null)return;choice.current=side;setPicked(true)}
 useEffect(()=>{
   if(phase==='incoming'){const timer=setTimeout(()=>{const pass={open,choice:choice.current};setPlays(v=>[...v,pass]);setPhase('flight')},limit);return()=>clearTimeout(timer)}
   if(phase==='flight'){const timer=setTimeout(()=>{if(plays.length===5){setPhase('done');if(total>best)save(total)}else serve()},1200);return()=>clearTimeout(timer)}
 },[phase,plays.length,limit]);
 return <section className="city-drill"><h3>Пас в касание</h3><p>Мяч идёт от партнёра. До приёма выбери игрока у свободных ворот. Защитник в синей манишке перекрывает второй пас.</p>
 <div className={'pass-field '+phase} style={{'--arrival':limit+'ms'} as React.CSSProperties}>
 {[0,1].map(i=><div key={i} className={'pass-lane lane-'+i}><span className="small-goal"/><i style={shirt(i?'fermin':'pedri')}/>{i!==open&&<b className="defender">×</b>}</div>)}
 <i className="pass-feeder" style={shirt('gavi')}/><i className="pass-self" style={shirt('de-jong')}/>
 {(phase==='incoming'||phase==='flight')&&<b key={plays.length+phase} className={'pass-ball '+(phase==='flight'?(last?.choice==null?'lost':'to-'+last.choice):'')}>⚽</b>}</div>
 <p role="status">{phase==='ready'?'Серия из пяти передач':phase==='done'?'Точных передач: '+total+' из 5':phase==='flight'?(last?.choice==null?'Мяч ушёл из-под контроля':last.choice===last.open?'Точно в ноги!':'Защитник перехватил мяч'):'Пас '+(plays.length+1)+' из 5 · Открыт игрок '+sides[open]}</p>
 {phase==='ready'||phase==='done'?<><label><input type="checkbox" checked={practice} onChange={e=>setPractice(e.target.checked)}/> Больше времени на выбор</label><button onClick={()=>{setPlays([]);serve()}}>{phase==='done'?'Сыграть ещё раз':'Начать серию'}</button><small>Личный рекорд · {best} из 5</small></>:
 <div className="pass-controls">{['Педри слева','Фермин справа'].map((name,i)=><button key={name} aria-pressed={phase==='incoming'&&picked&&choice.current===i} disabled={phase!=='incoming'||picked} onClick={()=>pick(i)}>{name}</button>)}</div>}</section>
}
