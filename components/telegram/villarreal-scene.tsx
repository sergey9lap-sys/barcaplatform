import {useEffect,useState} from 'react';
import Link from 'next/link';

const phases=[
  {title:'Подача',actor:'Молейро',note:'Молейро направляет мяч с правого фланга в штрафную.'},
  {title:'Касание',actor:'Моуриньо',note:'Моуриньо меняет направление мяча. Защитнику важно видеть и подающего, и набегающего игрока.'},
  {title:'Сейв',actor:'Сория',note:'Сория останавливает удар. Момент закончился сейвом.'}
];
const points=[[84,24],[54,56],[30,75]];
export function VillarrealScene(){
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false);
 useEffect(()=>{
   if(!playing)return;
   const start=performance.now()-step*36;
   let frame=0;
   const advance=(now:number)=>{
     const value=Math.min(100,(now-start)/36);
     setStep(value);
     if(value<100)frame=requestAnimationFrame(advance);else setPlaying(false);
   };
   frame=requestAnimationFrame(advance);
   return ()=>cancelAnimationFrame(frame);
 // The starting position is captured once when playback starts.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[playing]);
 const segment=step<50?0:1,fraction=(step-segment*50)/50;
 const [x,y]=points[segment].map((n,i)=>n+(points[segment+1][i]-n)*fraction);
 const phase=phases[step<50?0:step<100?1:2];
 return <section className="bv-workbench"><h3>Как «Вильярреал» создал момент с фланга</h3>
 <p>Перед перерывом против «Хетафе» подача справа закончилась ударом. Проследите за первым касанием в штрафной.</p>
 <div className="bv-phase-pitch bv-cross-replay" aria-hidden="true">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 32 H28 V94 H0 M0 48 H11 V80 H0" fill="none" stroke="#d5c19b" strokeWidth=".65"/><path d="M84 24 L54 56 L30 75" fill="none" stroke="#ffdb96" strokeWidth="1" strokeDasharray="2 2"/></svg>
 {phases.map((p,i)=><span key={p.actor} style={{left:points[i][0]+'%',top:(points[i][1]-9)+'%'}}>{p.actor}</span>)}<span style={{left:x+'%',top:y+'%'}}>⚽</span></div>
 <nav aria-label="Управление эпизодом"><button onClick={()=>{if(step>=100)setStep(0);setPlaying(!playing);}}>{playing?'Пауза':step>=100?'Повторить эпизод':'Проиграть эпизод'}</button>{phases.map((p,i)=><button key={p.title} aria-pressed={phase===p} onClick={()=>{setPlaying(false);setStep(i*50);}}>{p.title}</button>)}</nav>
 <label>Ход эпизода<input type="range" min="0" max="100" value={step} aria-valuetext={phase.title} onChange={e=>{setPlaying(false);setStep(Number(e.target.value));}}/></label><p>{phase.note}</p>
 <p>Схема передаёт последовательность эпизода. Позиции игроков приблизительные. <a href="https://villarrealcf.es/es/el-villarreal-abre-el-cerrojo-y-se-lleva-un-merecido-botin-2-0/" target="_blank" rel="noreferrer">Отчёт «Вильярреала»</a></p>
 <Link href="/club?tab=tactics&scenario=villarreal">Попробовать расстановку защиты →</Link></section>;
}
