"use client";
import {MediaImage} from "./media-image";
import {useEffect,useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import type {Game,State} from '@/lib/telegram/types';
type Row={playerId:string;espnId:string;name:string;starter:boolean;position:string;values:Record<string,number|null>};
type TimelineEvent={minute:string;text:string;score?:string};
type Snapshot={timeline?:TimelineEvent[];sourceUrl:string;fetchedAt:number;home:string;away:string;homeScore:number;awayScore:number;rows:Row[];fields:Record<string,string>};
function MatchTimeline({events}:{events:TimelineEvent[]}){
 const [index,setIndex]=useState(0);
 if(!events.length)return null;
 const i=Math.min(index,events.length-1),event=events[i];
 return <section className="bv-workbench"><h3>Ход матча</h3>
 <strong>{event.minute}′ {event.score&&' · '+event.score}</strong><p>{event.text}</p>
 <label>Эпизод {i+1} из {events.length}<input type="range" min={0} max={events.length-1} value={i} disabled={events.length===1} aria-valuetext={event.minute+' минута. '+event.text} onChange={e=>setIndex(Number(e.target.value))}/></label></section>;
}
type Result={supported:boolean;automatic?:boolean;status?:{state:string;checked:number;message?:string}|null;data:Snapshot|null};
type API=<T=any>(path:string,body?:unknown)=>Promise<T>;
const value=(n:number|null|undefined)=>n??'—';
const message=(text:string)=>text.replace(/ESPN: /g,'').replace(/ESPN/g,'данные матча');
export function EspnStats({game,s,api}:{game:Game;s:State;api:API}){
 const [result,setResult]=useState<Result|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;setLoading(true);setError('');setResult(null);api<Result>('espn?matchId='+encodeURIComponent(game.id)).then(r=>{if(active)setResult(r);}).catch(e=>{if(active)setError(message(e.message));}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[api,game.id]);
 const data=result?.data,mismatch=data&&game.status==='finished'&&(data.homeScore!==game.homeScore||data.awayScore!==game.awayScore),owner=s.admin&&s.adminOwner;
 async function update(){setBusy(true);setError('');try{setResult(await api<Result>('admin/espn-refresh',{matchId:game.id}));}catch(e){setError(e instanceof Error?message(e.message):'Не удалось обновить статистику');}finally{setBusy(false);}}
 return <section className="tg-espn" aria-labelledby="espn-heading" aria-busy={loading||busy}><header><h2 id="espn-heading">Статистика</h2><p className="tg-note">Показатели игроков за этот матч. Подсчёты автора и оценки болельщиков сохраняются отдельно.</p></header>
 {loading?<p role="status">Загружаем статистику…</p>:null}{error?<p className="tg-error" role="alert">{error}</p>:null}
 {!loading&&!result?<Button variant="outline" onClick={()=>{setLoading(true);api<Result>('espn?matchId='+encodeURIComponent(game.id)).then(r=>{setResult(r);setError('');}).catch(e=>setError(message(e.message))).finally(()=>setLoading(false));}}>Повторить загрузку</Button>:null}
 {result&&!data?<p className="tg-note">{result.supported?(!result.automatic?'Старые матчи не загружаются автоматически. Здесь можно посмотреть ранее сохранённую статистику.':result.status?.state==='error'?'Загрузка задерживается. Сервер повторит попытку автоматически.':'Статистика появится автоматически после завершения матча. Проверяем каждые 15 минут.'):'Для этого турнира автоматическая статистика пока не подключена.'}</p>:null}
 {data?<><div className="tg-espn-source"><strong>{data.home} {data.homeScore} : {data.awayScore} {data.away}</strong><span>Обновлено {new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',dateStyle:'short',timeStyle:'short'}).format(data.fetchedAt)} МСК</span><a href={data.sourceUrl} target="_blank" rel="noopener noreferrer">Источник данных <ArrowUpRight size={14} aria-hidden="true"/></a></div>{mismatch?<p className="tg-error">Загруженный счёт отличается от результата в приложении. Здесь показан отдельная статистика источника.</p>:null}
 {data.timeline?.length?<MatchTimeline key={game.id} events={data.timeline}/>:null}<p className="tg-note">Нажмите на игрока, чтобы увидеть все показатели. ГП — голевые передачи. «—» — нет данных.</p>
 <div className="tg-espn-column-labels" aria-hidden="true"><span>Игрок</span><span>Голы</span><span>ГП</span><span>Удары</span></div>
 <div className="tg-espn-players">{data.rows.map(row=>{const player=s.players.find(p=>p.id===row.playerId);return <details key={row.espnId}><summary><span className="tg-espn-player">{player?.image?<MediaImage src={player.image} alt="" width={40} height={40} loading="lazy"/>:null}<span><strong>{row.name}</strong><small>{row.starter?'Стартовый состав':'Вышел на замену'}</small></span></span>{(['totalGoals','goalAssists','totalShots'] as const).map(k=><span key={k} aria-label={`${data.fields[k]}: ${value(row.values[k])}`}>{value(row.values[k])}</span>)}</summary><dl>{Object.entries(data.fields).filter(([key])=>row.position==='GK'||!['saves','goalsConceded'].includes(key)).map(([key,label])=><div key={key}><dt>{label}</dt><dd>{value(row.values[key])}</dd></div>)}</dl></details>;})}</div>
 <p className="tg-note">Голевые передачи — по данным источника. Индивидуальных оценок и предголевых передач в этом источнике нет.</p></>:null}
 {data?<p className="tg-note">{result?.automatic?'Статистика обновляется автоматически после матча. Сохранена последняя доступная статистика.':'Показана сохранённая статистика. Автообновление этого матча завершено.'}</p>:null}{owner&&result?.status?.message?<p className="tg-note">Загрузка: {message(result.status.message)}</p>:null}{owner&&result?.supported?<div className="tg-espn-admin"><Button disabled={busy} onClick={update}>{busy?'Обновляем…':data?'Обновить статистику':'Загрузить статистику'}</Button><p className="tg-note">Автоматическая загрузка включена для Ла Лиги и Лиги чемпионов. Результат, фэнтези, монеты и ваши подсчёты не меняются.</p></div>:null}
 </section>;
}

