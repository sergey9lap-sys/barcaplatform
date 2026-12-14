"use client";
import {useEffect,useState} from 'react';
import {fantasyBreakdown} from '@/lib/telegram/football-insights.mjs';
import type {State,Game} from '@/lib/telegram/types';
export function FantasyExplanation({s,m}:{s:State;m:Game}){
 const result=s.fantasyMeta?.results?.find((r:any)=>r.matchId===m.id),[position,setStep]=useState<number|null>(null),[playing,setPlaying]=useState(false);
 const rows=(result?.rows||[]).map((r:any)=>({...r,detail:fantasyBreakdown(r.stats,r.captain)}));
 const steps=Math.max(5,...rows.map((r:any)=>r.detail?.rows.length||0));
 const step=Math.min(steps,position??steps);
 useEffect(()=>{if(!playing)return;if(step>=steps){setPlaying(false);return;}const timer=setTimeout(()=>setStep(step+1),320);return()=>clearTimeout(timer);},[playing,step,steps]);
 if(!result?.settled)return null;
 const history=s.fantasyMeta?.markets?.flatMap((q:any)=>q.history||[]).find((h:any)=>h.matchId===m.id);
 return <details className="bv-workbench"><summary>Разобрать очки и изменение капитала</summary><p>Двигайте ползунок: он показывает, из каких действий сложился результат тройки. Капитан удваивает очки, но не изменение стоимости.</p><button onClick={()=>{if(playing){setPlaying(false);}else if(!matchMedia("(prefers-reduced-motion: reduce)").matches){setStep(0);setPlaying(true);}else setStep(null);}}>{playing?"Пауза":"Показать начисление"}</button><label>Этап начисления · {step} из {steps}<input type="range" min="0" max={steps} value={step} onChange={e=>{setPlaying(false);setStep(Number(e.target.value));}}/></label><div className="bv-trio-reveal">{rows.map((r:any)=><article key={r.id}><h3>{s.players.find(p=>p.id===r.id)?.name}{r.captain?' · ×2':''}</h3>{r.detail?r.detail.rows.slice(0,step).map(([label,n]:any)=><div className="bv-score-step" key={label}><span>{label}</span><strong>{n>0?'+':''}{n}</strong></div>):<p>Нет выхода: 0 очков.</p>}<p>{r.captain?'С капитаном ×2 · ':'Итого · '}{r.points} очк.</p></article>)}</div><button onClick={()=>{setPlaying(false);setStep(null);}}>Весь расчёт</button><h3>Капитал — отдельно от очков</h3>{history?<><p>{history.before} → {history.after} кредитов ({history.delta>0?'+':''}{history.delta}).</p>{history.players.map((p:any)=><p key={p.id}>{s.players.find(pl=>pl.id===p.id)?.name}: {p.before} → {p.after} ({p.delta>0?'+':''}{p.delta} кр.)</p>)}</>:<p>Для этого матча в доступной истории рынка нет изменения капитала. Старые игры до запуска рынка не получают прибыль задним числом.</p>}<p>Монеты за Fantasy и капитал для покупки тройки — разные балансы. Изменение капитала ограничено правилами рынка, а капитан влияет только на очки.</p></details>;
}

