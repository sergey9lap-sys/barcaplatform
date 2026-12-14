import {useState} from 'react';
import Link from 'next/link';
import type {Game,State} from '@/lib/telegram/types';
import {fantasyBreakdown,lineupComparison} from '@/lib/telegram/football-insights.mjs';
import {assetPath} from '@/lib/asset-path';
import {renderClubCard} from './club-export';

export function MatchRecap({s,m}:{s:State;m:Game}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const entry=(kind:string)=>s.entries.find(e=>e.match_id===m.id&&e.kind===kind)?.data;
 const prediction=entry('prediction'),selection=entry('lineup'),trio=entry('fantasy');
 const comparison=selection&&m.reviewed?lineupComparison(selection.ids||[],m.starting):null;
 const result=s.fantasyMeta?.results?.find((r:any)=>r.matchId===m.id&&r.settled);
 const players=(trio?.ids||[]).map(id=>({id,name:s.players.find(p=>p.id===id)?.name||id,
   awarded:result?.rows.find((r:any)=>r.id===id)?.points,points:result?fantasyBreakdown(m.stats?.[id],id===trio?.captain):null}));
 const total=result?.points??null;
 const blocks=[{title:'Мой прогноз',lines:[prediction?prediction.homeScore+' : '+prediction.awayScore:'Прогноз не сохранён']},
 {title:'Мои 11',lines:[comparison?'Угадано '+comparison.hits.length+' из 11':selection?'Ожидаем подтверждённый старт':'Состав не сохранён']},
 {title:'Моя тройка Fantasy',lines:players.length?players.map(p=>p.name+(p.id===trio?.captain?' · капитан':'')+' · '+(p.awarded!=null?p.awarded+' очк.':p.points?p.points.total+' очк.':'ожидаем расчёт')):['Тройка не сохранена']}];
 if(total!==null)blocks[2].lines.push('Итого · '+total);
 async function share(){
  setBusy(true);setError('');
  try{
   const blob=await renderClubCard(m.home+' — '+m.away,(m.homeScore??'—')+' : '+(m.awayScore??'—'),blocks);
   const image=await createImageBitmap(blob),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
   const ctx=canvas.getContext('2d')!,fabric=new Image();fabric.src=assetPath('/telegram/identity-dark/fabric.webp');await fabric.decode();
   ctx.fillStyle=ctx.createPattern(fabric,'repeat')!;ctx.fillRect(0,0,1080,1920);ctx.fillStyle='#111b29ba';ctx.fillRect(0,0,1080,1920);
   const scale=Math.min(984/image.width,1740/image.height),w=image.width*scale,h=image.height*scale;ctx.drawImage(image,(1080-w)/2,(1920-h)/2,w,h);image.close();
   const result=await new Promise<Blob>((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('PNG')),'image/png'));
   const saver=await import(/* webpackIgnore: true */assetPath('/telegram/save-card.js?v=stories1'));await saver.saveCard(result,'barca-story-'+m.id+'.png',{preserveLayout:true});
  }catch{setError('Не удалось подготовить карточку. Попробуйте ещё раз.');}finally{setBusy(false);}
 }
 return <section className="bv-workbench"><h2>Мой итог матча</h2><strong>{m.home} {m.homeScore??'—'} : {m.awayScore??'—'} {m.away}</strong>
 {blocks.map(b=><div key={b.title}><h3>{b.title}</h3>{b.lines.map(l=><p key={l}>{l}</p>)}</div>)}
 {players.some(p=>p.points)&&<div className="bv-awards">{players.map(p=>p.points?<details key={p.id}>
  <summary><span>За что получил очки {p.name}</span><b>{p.awarded??p.points.total} очк.</b></summary>
  {p.points.rows.map(([k,v]:any)=><div className="bv-score-step" key={k}><span>{k}</span><b>{v>0?'+':''}{v}</b></div>)}
  {p.points.multiplier===2&&<p>Капитан · {p.points.base} × 2</p>}</details>:null)}</div>}
 <Link href={'/matches/'+m.id+'?tab=grade'}>Мои оценки игроков →</Link>
 <button onClick={share} disabled={busy}>{busy?'Готовим карточку…':'Сохранить для Stories · 9:16'}</button>{error&&<p role="alert">{error}</p>}</section>;
}


