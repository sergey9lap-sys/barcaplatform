import {assetPath} from '@/lib/asset-path';
import type {Game,State} from '@/lib/telegram/types';

export type CityApi=<T=unknown>(path:string)=>Promise<T>;

export type LockerResult={matchId:string;settled:boolean;points:number;coins:number|null;rows:{
 id:string;played:boolean;captain:boolean;base:number;points:number;stats:Record<string,number>|null
}[]};
export function lastFinal(s:State){
 return s.matches.filter(m=>m.status==='finished'&&m.homeScore!=null&&m.awayScore!=null&&Date.parse(m.kickoff)<=s.serverTime)
   .sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff))[0];
}
export function MatchLockers({s,game,result,selected}:{s:State;game:Game;result?:LockerResult;selected?:string}){
 const rows=result?.rows.filter(row=>!selected||row.id===selected)||[];
 return <section className="city-result-sheet"><h3>{game.home} {game.homeScore} : {game.awayScore} {game.away}</h3>
   <p>{new Date(game.kickoff).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})} · {game.competition}</p>
   {result?<>{rows.map(row=>{const stats=row.stats;
     const name=s.players.find(p=>p.id===row.id)?.name||row.id;
     return <div className="city-locker-row" key={row.id}><strong>{name}{row.captain?' · капитан':''}</strong>
       <b>{row.points} очк.</b><small>{row.played&&stats?[
         stats.minutes+' мин',stats.goals?('Голы '+stats.goals):'',stats.assists?('Передачи '+stats.assists):'',
         stats.yellow?('ЖК '+stats.yellow):'',stats.red?('КК '+stats.red):'',
         stats.rating!=null?'Оценка '+stats.rating.toFixed(1).replace('.',','):'',row.captain?row.base+' × 2':''
       ].filter(Boolean).join(' · '):'Не выходил на поле'}</small></div>;
   })}<p>{result.settled?'Итог тройки':'Предварительный итог'} · {result.points} очк.{result.settled&&result.coins!=null?' · '+result.coins+' мон.':''}</p></>:
   <p>На этот матч у тебя не было фэнтези-тройки.</p>}</section>
}

export function lineupMagnets(s:State,game?:Game){
 const choice=s.entries.find(e=>e.kind==='lineup'&&e.match_id===game?.id)?.data;
 const squad=(choice?.ids||[]).map(id=>s.players.find(p=>p.id===id)).filter(p=>!!p);
 return squad.map(player=>{
   const row=squad.filter(v=>v.position===player.position);
   const pt=choice?.positions?.[player.id]||{x:100*(1+row.indexOf(player))/(row.length+1),y:{GK:89,DF:68,MF:43,FW:18}[player.position]};
   return {player,x:Math.max(9,Math.min(91,pt.x)),y:Math.max(8,Math.min(90,pt.y))};
 });
}

export function LineupBoard({s,game}:{s:State;game?:Game}){
 const squad=lineupMagnets(s,game);
 return <section className="city-board"><h3>Мой состав на матч</h3>{game&&<p>{game.home} — {game.away}</p>}
 {!squad.length?<p>{game?'Выбери состав на этот матч, и здесь появятся твои игроки.':'В календаре пока нет матча для выбора состава.'}</p>:<div className="city-magnets" aria-label="Расстановка на поле">{squad.map(({player:p,x,y})=>{
 return <span key={p.id} style={{left:x+'%',top:y+'%'}}><img src={assetPath(p.image)} alt=""/><small>{p.name.split(' ').at(-1)}</small></span>;
 })}</div>}</section>
}
