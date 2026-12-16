'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter,useSearchParams} from 'next/navigation';
import {ArrowLeft,BookOpen,Shirt,Scan,Ticket,Volume2,VolumeX,X} from 'lucide-react';
import {calculatePlan,defaultPlan} from '@/lib/telegram/transfer-model.mjs';
import {assetPath} from '@/lib/asset-path';
import {hallTicket} from './hall-ticket';
import {FinalArchive} from '../final-archive';
import {hallAudio} from './hall-audio';
import type {State,Collectible} from '@/lib/telegram/types';
import './european-hall.css';

const exhibits=[
 {year:1992,place:'Лондон',name:'Первый кубок',score:'Барселона 1–0 Сампдория',story:'В дополнительное время на «Уэмбли» к мячу подошёл Рональд Куман. Удар со штрафного принёс «Барсе» первый Кубок европейских чемпионов. Почти через два десятилетия за четвёртым команда вернётся на «Уэмбли».',href:'history',link:'Записать своё воспоминание'},
 {year:2006,place:'Париж',name:'Кто остался в запасе',score:'Барселона 2–1 Арсенал',story:'На 76-й минуте «Барса» ещё уступала. Оба гола организовал Хенрик Ларссон, вышедший на замену. Победный мяч забил другой запасной — Жулиано Беллетти. За все официальные матчи в клубе у него так и остался этот единственный гол.',href:'stories',link:'Открыть истории из архива'},
 {year:2009,place:'Рим',name:'Удар головой',score:'Барселона 2–0 Манчестер Юнайтед',story:'Счёт открыл Самуэль Это’О. Во втором тайме Хави подал в штрафную, а Месси завис в воздухе и головой отправил мяч в дальний угол. Этот кубок стал частью первого требла «Барсы».',href:'tactics',link:'К тактической доске'},
 {year:2011,place:'Лондон',name:'Повязка Пуйоля',score:'Барселона 3–1 Манчестер Юнайтед',story:'На том же «Уэмбли», где началась эта коллекция, поднимать кубок вышел Эрик Абидаль. Капитанскую повязку ему передал Карлес Пуйоль. Позже Эрик вспоминал, что в памяти остался сам момент с кубком в руках, а шум стадиона словно исчез.',href:'stories',link:'Читать «Пересечения»'},
 {year:2015,place:'Берлин',name:'Последний штрих',score:'Барселона 3–1 Ювентус',story:'Ракитич открыл счёт в самом начале, а после гола Мораты Суарес вновь вывел «Барсу» вперёд. Последнее слово осталось за Неймаром уже в добавленное время. Через шесть лет после Рима «Барса» снова взяла требл.',href:'career',link:'Собрать свою коллекцию'}
];
interface Look{tone:number;style:number}
type Place={x:number;z:number;yaw:number};
interface Engine{moment:(kind:string,done:()=>void)=>void;follow:(on:boolean)=>void;art:(i:number)=>void;waypoint:(id:string)=>void;interact:(i:number)=>void;stroll:(d:number)=>void;vantage:(n:number)=>void;turnTicket:(t:unknown)=>void;position:()=>Place;tunnel:()=>void;gallery:(on:boolean,shelf:boolean,showPrint:boolean)=>void;spinPortrait:(target:HTMLCanvasElement)=>()=>void;portrait:(target:HTMLCanvasElement,yaw?:number,full?:boolean)=>void;customize:(look:Look)=>void;inspect:(active:boolean)=>void;dress:(kit?:Collectible)=>void;photo:()=>HTMLCanvasElement;dispose:()=>void;go:(i:number)=>void;resume:()=>void;pause:()=>void;mark:(years:number[])=>void}
import {rooms3D as rooms,roomPath} from './rooms';
import {calendar,actions,districts} from './calendar';
import Season from './season';
const streetArt=[
 {title:'Crazy Error',x:-5.72,z:-10.27,offset:1.4,slug:'crazy-error'},
 {title:'Força Barça!',x:10.14,z:-10.42,offset:-1.4,slug:'forca'},
 {title:'Absolute Cinema',x:6.64,z:-28.27,offset:-1.4,slug:'cinema'},
 {title:'Mr. Joga',x:-2.55,z:-47.23,offset:1.4,slug:'mr-joga'},
 {title:'Mr who???',x:15.45,z:-47.23,offset:-1.4,slug:'mr-who'}
].map(work=>({...work,src:assetPath('/telegram/hall/art/'+work.slug+'.png')}))
const streetPlaces:Record<string,string>={cloister:'Апельсиновый двор',patio:'Двор музыки',east:'Переулок Рек',west:'Улица Солнца',hill:'К «Камп Ноу»',cross0:'У стадиона',cross1:'У старого города',cross2:'Путь к стадиону',camp:'Вход на стадион'}
const branches:Record<string,string[]>={cloister:['cross0','cross1'],east:['cross0','cross1'],patio:['cross1','cross2'],west:['cross1','cross2'],hill:['cross2']}
const walks=['Les Corts','Barri Gòtic','Vila de Gràcia','Camp Nou']
const streetActions=[
 ['Повернуть турникет','Повернуть турникет'],['Поднять флаг','Спустить флаг'],
 ['Включить фонтан','Выключить фонтан'],['Зажечь фонарь','Погасить фонарь'],
 ['Раскрыть зонт','Сложить зонт'],['Перевернуть газету','Вернуть обложку'],
 ['Повернуть мозаику','Повернуть мозаику'],['Рассмотреть «Камп Ноу»','Отойти от подзорной трубы']
]
const promenade=Object.entries(districts).flatMap(([area,ids],block)=>ids.map(id=>({area,id,name:rooms[id],block})))
const signNames:Record<string,string>={plaza:'Площадь',hall:'Музей',home:'Дом',office:'Деку',kiosk:'Киоск',training:'База',stadium:'Трибуна',courtyard:'Двор',locker:'Раздевалка',tunnel:'Тоннель',field:'Поле',bar:'Клуб',alley:'Переулок',news:'Пресса',shop:'Магазин',street:'Скауты'}
import {CityMap,Activities} from './city';
export default function EuropeanHall(props:Omit<HallProps,'avenue'|'origin'>){
 const params=useSearchParams()
 const avenue=params?.get('avenue')==='1'
 return <HallScene key={String(avenue)} {...props} avenue={avenue} origin={props.room||'hall'} room={avenue?'avenue':props.room}/>
}
type HallProps={avenue:boolean;origin:string;covered:boolean;enter:(url:string)=>void;room:string;s:State;api:(key:string,data?:unknown)=>Promise<any>;refresh:()=>Promise<void>}
function HallScene({s,api,refresh,room,covered,enter,avenue,origin}:HallProps){
 const chart=useRef<SVGSVGElement>(null)
 const [artIndex,showArt]=useState(-1)
 const [artNear,setArtNear]=useState(-1)
 const artDialog=useRef<HTMLDialogElement>(null)
 const work=streetArt[artIndex]
 const [showPlan,togglePlan]=useState(false)
 const [area,setArea]=useState("main")
 const [switches,setSwitches]=useState<number[]>([])
 const [row,streetRow]=useState(Math.max(0,Math.floor(promenade.findIndex(x=>x.id===origin)/2)))
 const atEntrance=area==="camp",outsideGate=area==="esplanade"||atEntrance
 const forks=row===7?["hill","camp"]:branches[area]??(area==="cross1"?["cloister","patio"]:area==="cross0"||row<=3?["cloister","east"]:["west","patio"])
 const onSide=!!branches[area]
 const [angle,setAngle]=useState(-1)
 const [furniture,layout]=useState<string[]|null>(null)
 const [elapsed,tick]=useState(0)
 const journey=useRef({offset:0,delay:0})
 useEffect(()=>{journey.current.offset=s.serverTime-Date.now()},[s.serverTime])
 useEffect(()=>{const start=Date.now();tick(0);const id=setInterval(()=>tick(Date.now()-start),60000);return()=>clearInterval(id)},[s.serverTime])
 const cal=calendar(s.matches,s.serverTime+elapsed,s.activeMatch)
 const mural=exhibits[Math.floor(s.serverTime/604800000)%5].year
 const portrait=useRef<HTMLCanvasElement>(null);
 const router=useRouter(),canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Engine|null>(null);
 const match=cal.game,previous=cal.latest;
 const dateKey=(t:number)=>new Date(t).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'});
 const wager=s.wagers.find(w=>w.match_id===match?.id);
 const previousPick=s.entries.find(e=>e.match_id===previous?.id&&e.kind==='prediction')?.data;
 const story={today:cal.today,game:match?.id,matchday:cal.todayGame&&match?.status==='upcoming',away:cal.away,finished:previous?.id,exact:!!previousPick&&previous?.homeScore===previousPick.homeScore&&previous?.awayScore===previousPick.awayScore,score:previous?previous.homeScore+' : '+previous.awayScore:''};
 const matchday=!!match&&cal.todayGame&&match.status==='upcoming';
 const afterGame=match?.status==='finished';
 const issue=match;
 const final=!!issue&&issue.status==='finished'&&issue.homeScore!=null&&issue.awayScore!=null;
 const difference=final?(Number(issue.homeScore)-Number(issue.awayScore))*(issue.home==='Барселона'?1:-1):0;
 const headline=final?(difference>=3?'Крупная победа':difference>0?'Победа «Барсы»':difference===0?'Ничья':'После матча'):matchday?'Сегодня играем':'Ближайший матч';
 const fixture=issue?issue.home+' '+(final?issue.homeScore+' : '+issue.awayScore:'—')+' '+issue.away:'BARÇA · 1899';
 const honours=s.matches.filter(g=>g.status==='finished'&&g.museumTitle&&g.reviewed&&g.homeScore!==null&&g.awayScore!==null).sort((a,b)=>Date.parse(b.kickoff)-Date.parse(a.kickoff));
 const shelfKey='bv:clippings:'+s.user.id;
 const [clips,keep]=useState<string[]>([]),[clipError,clipWarn]=useState(false);
 useEffect(()=>{try{const items=JSON.parse(localStorage.getItem(shelfKey)||'[]');keep(Array.isArray(items)?items.filter(k=>typeof k==='string').slice(0,24):[])}catch{keep([])}},[shelfKey]);
 const clippings=clips.map(id=>s.matches.find(g=>g.id===id&&g.status==='finished')).filter(Boolean);
 function saveIssue(id:string){
  const items=[id,...clips.filter(x=>x!==id)].slice(0,24);
  try{localStorage.setItem(shelfKey,JSON.stringify(items));keep(items);clipWarn(false);return true}catch{clipWarn(true);return false}
 }
 const path=match?'/matches/'+match.id:'/matches';
 const visit=useSearchParams()?.get('visit'),friends='/profile?tab=friends'+(visit?'&visit='+encodeURIComponent(visit):'');
 const links:Record<string,string[][]>={
  avenue:promenade.map(p=>[signNames[p.id],p.name,roomPath(p.id)]),
  street:[['Деку','Войти в кабинет Деку','/city?room=office'],['Блокнот','Блокнот скаута',':note'],['Слухи','Трансферный рынок','/club?tab=transfers'],['Магазин','Клубный магазин','/city?room=shop'],['Переулок','К болельщикам','/city?room=alley']],
  alley:[['Клуб','Клуб болельщиков','/city?room=bar'],['Плёнка','Рассмотреть негатив',':negative'],['Альбом','Альбом болельщика',':album'],['Киоск','За свежим выпуском','/city?room=kiosk'],['Улица','К скаутам','/city?room=street']],
  kiosk:[['Выпуск','Мой выпуск','/club?tab=issue'],['Матчи','Календарь','/matches'],['Истории','Архив 1899','/club?tab=stories'],['Плёнка','Взять негатив',':negative'],['Пресса','В редакцию','/city?room=news']],
  news:[['Оценки','Оценить игроков','/ratings'],['Выпуск','Собрать выпуск','/club?tab=issue'],['Проявка','Проявить плёнку',':darkroom'],['Итоги','Рейтинг','/leaderboards'],['Трибуна','На трибуну','/city?room=stadium']],
  courtyard:[['Музей','К витринам музея','/city?hall=1'],['Снимок','Открытка из двора',':photo'],['Память','Заглянуть за стекло',':exhibit'],['Клуб','К болельщикам','/city?room=bar'],['Площадь','К площади','/city?room=plaza']],
  bar:[['Ставка','Ставка и прогноз счёта',match?path+'?tab=wager':path],['Друзья','Встретить друзей','/fan-zone?tab=friends'],['Игры','Игры клуба','/fan-zone?tab=club'],['Итоги','После свистка',':window'],['Двор','К музею','/city?room=courtyard']],
  shop:[['Форма','Магазин','/shop'],['Карточки','Моя коллекция','/profile?tab=collection'],['Шарфы','Моя полка','/profile?tab=souvenirs'],['Награды','Карьера','/club?tab=career'],['Домой','В свою комнату','/city?room=home']],
  tunnel:[['Поле','Выйти на поле','/city?room=field'],['Состав','Собрать состав',match?path+'?tab=lineup':path],['Кадр','Сделать открытку',':photo'],['Итоги','После матча',':result'],['Назад','В раздевалку','/city?room=locker']],
  field:[['Матч','Центр матча',path],['Цифры','Статистика',match?path+'?tab=espn':path],['Мозаика','Снять трибуну',':photo'],['Трибуна','К трибуне','/city?room=stadium'],['Тоннель','Обратно в тоннель','/city?room=tunnel']],
  plaza:[['Стадион','Вход на трибуны','/city?room=stadium'],['Музей','Экскурсия по залу','/city?hall=1'],['Кафе','Клуб болельщиков','/city?room=bar'],['Офис','На встречу с Деку','/city?room=office'],['Домой','Моя комната','/city?room=home']],
  home:[['Форма','Переодеться','/shop'],['Полка','Награды и сувениры','/profile?tab=souvenirs'],['Эфир','Центр матча',path],['Альбом','Моя история','/club?tab=career'],['Друзья','Интерьер и гости',friends]],
  office:[['Рынок','Скаутский каталог','/club?tab=transfers'],['Бюджет','Финансовый план Деку','/club?tab=transfers&plan=deco'],['Планы','Сравнить варианты','/club?tab=transfers&plan=deco&compare=yes#compare-plans'],['Скаут','Академия','/club?tab=academy'],['Улица','На улицу скаутов','/city?room=street']],
  locker:[['Состав','Выбрать стартовые 11',match?path+'?tab=lineup':path],['Форма','Коллекция игроков','/shop'],['Музей','Зал пяти кубков','/city?hall=1'],['Тройка','Собрать фэнтези',match?'/fantasy?match='+match.id:'/fantasy'],['База','На тренировочное поле','/city?room=training']],
  training:[['Состав','Собрать состав на поле',match?path+'?tab=lineup':path],['Истории','Архив 1899','/club?tab=stories'],['Школа','Академия клуба','/club?tab=academy'],['Матч','Открыть матч',path],['Стадион','Выйти на стадион','/city?room=stadium']],
  stadium:[['Счёт','Прогноз на матч',match?.reviewed&&match.status==='upcoming'&&Date.parse(match.kickoff)>s.serverTime?path+'?board=1':path],['Журнал','Досье соперника',match?'/club?tab=journal&match='+match.id:path],['Музей','Зал пяти кубков','/city?hall=1'],['Лига','Лига болельщиков','/leaderboards'],['Тоннель','Войти в тоннель','/city?room=tunnel']]
 };
 const stops=links[room],title=avenue?(streetPlaces[area]||walks[row>>1]):rooms[room]||'Зал пяти кубков';
 const peek=useSearchParams()?.get('show');
 useEffect(()=>{if(room==='home'&&peek==='newspaper'&&!visit){showActivity('pressBook');panel(true)}},[peek,room,visit])
 const [shelf,switchWall]=useState(false),[gallery,examine]=useState(false),[featuredName,describe]=useState('');
 const [hasPrint,setPrint]=useState(false),[showPrint,inspectPrint]=useState(false);
 function wall(on:boolean,cabinet=false,ticket=false){engine.current?.gallery(on,cabinet,ticket);inspectPrint(ticket);switchWall(cabinet);examine(on);audio.current?.cue(on?'page':'close');if(!on)canvas.current?.focus({preventScroll:true})}
 const [archive,showArchive]=useState(false);
 const [index,setIndex]=useState(-1),[sheet,panel]=useState(false),[ready,show]=useState(false),[error,fail]=useState(false),[cycle,retry]=useState(0);
 const [performing,perform]=useState(false)
 const [activity,showActivity]=useState('');
 const [finance,setFinance]=useState(''),[trophies,display]=useState<string[]>([]);
 const [seen,mark]=useState<number[]>(s.hub?.hall||[]),[note,report]=useState(''),[saving,setSaving]=useState(false);
 const [follow,setFollow]=useState(true)
 const followRef=useRef(true)
 function changeFollow(value:boolean){
  followRef.current=value;setFollow(value);engine.current?.follow(value)
  try{localStorage.setItem(key+':follow',value?'1':'0')}catch{}
 }
 const [sound,mute]=useState(!!s.hub?.sound),audio=useRef<ReturnType<typeof hallAudio>|null>(null),opened=useRef(-1);
 const [wardrobe,changing]=useState(false),[inspect,zoom]=useState(false),[query,search]=useState(''),[choice,select]=useState('profile');
 const [appearance,changeAppearance]=useState<Look>({tone:0,style:0});
 const key='bv:city:1:'+s.user.id;
 const cast=s.collection.kits.filter(k=>k.kind==='model'&&!k.archived);
 const profile=cast.find(k=>k.id===s.career.kit);
 const kit=choice==='profile'?profile:cast.find(k=>k.id===choice);
 const [viewpoint,setViewpoint]=useState(0)
 const captainOn=kit?.id==='kit-raphinha';
 const lite=!!s.hub?.lite,active=exhibits[index],blocked=!!work||angle>=0||gallery||sheet||!!active||wardrobe;
 const settings=useRef({sound,seen,api,refresh,kit,appearance});settings.current={sound,seen,api,refresh,kit,appearance};
 useEffect(()=>{
  try{
   const style=JSON.parse(localStorage.getItem(key+':hall-avatar')||'null');
   if(style&&[0,1,2,3].includes(style.tone)&&[0,1,2].includes(style.style))changeAppearance(style);
   const stored=localStorage.getItem(key+':shirt');
   const city=JSON.parse(localStorage.getItem(key)||'null')?.avatar;
   const id=stored||(city&&city!=='fan'?city:'profile');
   if(id==='profile'||id==='fan'||cast.some(k=>k.id===id))select(id);
   followRef.current=localStorage.getItem(key+':follow')!=='0';setFollow(followRef.current)
   const enabled=localStorage.getItem(key+':hall-sound');
   if(enabled!==null)mute(enabled==='1')
  }catch{}
 },[key]);
 useEffect(()=>{engine.current?.dress(kit)},[kit?.id]);
 useEffect(()=>{engine.current?.customize(appearance)},[appearance]);
 useEffect(()=>{
  if(ready&&wardrobe&&portrait.current){
   const frame=captainOn?viewpoint:0
   engine.current?.portrait(portrait.current,captainOn?[-.12,.64,1.51,-.14,1.47,Math.PI][frame]:.23,frame>=3)
   if(captainOn)return engine.current?.spinPortrait(portrait.current)
  }
 },[ready,wardrobe,appearance,kit?.id,captainOn,viewpoint]);
 function customize(next:Look){
  changeAppearance(next);
  try{localStorage.setItem(key+':hall-avatar',JSON.stringify(next))}catch{}
  audio.current?.cue('kit')
 }
 function prime(){
  try{
   audio.current??=hallAudio();
   if(audio.current.ctx.state!=='running')void audio.current.ctx.resume().catch(()=>{})
  }catch{}
 }
 function toggle(){
  if(!sound){prime();audio.current?.cue('on')}else{audio.current?.destroy();audio.current=null}
  try{localStorage.setItem(key+':hall-sound',sound?'0':'1')}catch{}
  mute(!sound)
 }
 function choose(id:string){
  select(id);try{localStorage.setItem(key+':shirt',id)}catch{}
  close('kit')
 }
 function look(on:boolean){
  engine.current?.inspect(on);zoom(on);audio.current?.cue('page')
 }
 function history(on:boolean){
  showArchive(on);audio.current?.hush();
  if(on&&active)audio.current?.crowd(active.year);else audio.current?.cue('page')
 }
 const savedPlace=useRef<Place|undefined>(undefined);
 const wasCovered=useRef(false);
 useEffect(()=>{
   if(room==="office"&&wasCovered.current&&!covered)retry(n=>n+1);
   wasCovered.current=covered;
 },[covered,room]);
 const currentRoute=useRef({stops,enter,covered});currentRoute.current={stops,enter,covered};
 const [near,showNear]=useState(-1);
 function exitPitch(){
  close()
  if(!engine.current||error){enter(roomPath('field'));return}
  if(sound){prime();audio.current?.crowd(2015)}
  engine.current.tunnel()
 }
 function fromStand(){
  try{sessionStorage.setItem(key+':stand','camp')}catch{}
  enter(roomPath("stadium"))
 }
 function openWalk(){
  try{
   const from=origin==='stadium'&&sessionStorage.getItem(key+':stand')==='camp'?'camp':origin
   sessionStorage.removeItem(key+':stand')
   sessionStorage.setItem(key+':outside',from)
  }catch{}
  close();enter(roomPath(origin)+'&avenue=1')}
 function arrive(i:number,explicit=true){
   const now=currentRoute.current;
   if(now.covered)return;
   if(now.stops){
     if(!explicit){showNear(i);engine.current?.resume();return}
     showNear(-1);audio.current?.cue('arrive');
     if(room==='home'&&i===1&&engine.current){wall(true,true);return}
     const url=now.stops[i][2];
     if(room==='bar'&&i===0){showActivity('table');panel(true);return}
     if(room==='tunnel'&&i===0&&!error&&engine.current){exitPitch();return}
     if(room==='locker'&&i===0){showActivity('season');panel(true);return}
     if(avenue){try{sessionStorage.removeItem(key+':stand')}catch{}}
     if(avenue&&promenade[i].id===origin){enter(roomPath(origin));return}
     if((room==='kiosk'&&i===0)||(room==='home'&&i===3&&!visit)||(room==='news'&&i===1)){
       showActivity("pressBook");panel(true);return
     }
     if(url.startsWith(':')){showActivity(url.slice(1));panel(true);return}
     now.enter(url);return
   }
   opened.current=i;setIndex(i);report('');audio.current?.cue('arrive')
 }
 useEffect(()=>{
  if(work){engine.current?.pause();if(!artDialog.current?.open)artDialog.current?.showModal();return}
  if(covered){perform(false);setIndex(-1);showActivity('');panel(false);engine.current?.pause();audio.current?.hush()}
  else if(!blocked)engine.current?.resume()
 },[covered,ready,blocked,work]);
 const lineup=s.entries.find(e=>e.match_id===match?.id&&e.kind==="lineup")?.data;
 const selection=lineup?.ids||[];
 const [pageTicket,turnTicket]=useState(0);
 const privateTickets:string[]=!visit&&room==="home"?(s.hub?.book?.memories||[]):[];
 const onWall:string[]=Array.from(new Set([...(peek==='print'&&!visit&&s.hub?.book?.framed?[s.hub.book.framed]:[]),...privateTickets,...(!visit&&s.hub?.book?.framed?[s.hub.book.framed]:[])]));
 const activeTicket=onWall[pageTicket%Math.max(onWall.length,1)];
 const selectedTicket=s.hub?.book?.tickets.find((t:any)=>t.id===activeTicket);
 const eleven=selection.map(id=>s.players.find(p=>p.id===id)).filter(Boolean);
 const pick=s.entries.find(e=>e.match_id===match?.id&&e.kind==='prediction')?.data;

 const score=pick?'Мой прогноз   '+pick.homeScore+' : '+pick.awayScore:'';
 const trio=s.entries.find(e=>e.match_id===match?.id&&e.kind==='fantasy')?.data;
 const fantasy=trio?.ids?.map(id=>({name:s.players.find(p=>p.id===id)?.name.split(" ").pop()||"★",captain:id===trio.captain}));
 useEffect(()=>{if(room==='home'&&!visit&&selectedTicket)engine.current?.turnTicket?.(selectedTicket)},[room,visit,selectedTicket,ready]);
 const editionKey=avenue?[cal.game?.id,cal.game?.kickoff,cal.game?.status,cal.game?.homeScore,cal.game?.awayScore,
  cal.latest?.id,cal.latest?.homeScore,cal.latest?.awayScore,cal.latest&&s.serverTime+elapsed-Date.parse(cal.latest.kickoff)<8*3600000,
  cal.game&&s.serverTime+elapsed>=Date.parse(cal.game.kickoff)-7200000,cal.game&&s.serverTime+elapsed>=Date.parse(cal.game.kickoff)]:null;
 const gameKey=JSON.stringify([s.user.id,story.finished,story.exact,s.hub?.prizes,cal.away,wager?.stake,wager?.payout,pick?.homeScore,pick?.awayScore,editionKey,cal.phase,cal.label,cal.parade,mural,furniture,issue?.id,fixture,headline,match?.kickoff,matchday,room==='home'?s.hub?.displaySigns:null])+ (room==='locker'?JSON.stringify([lineup,fantasy]):room==='stadium'?JSON.stringify([match?.id,score,lineup,match?.status]):room==='home'?[onWall.join(','),s.hub?.spotlight,s.hub?.interior,s.career.kit].join(':'):"");
 async function stamp(i:number){
  if(saving)return;setSaving(true);report('');
  const year=exhibits[i].year;
  try{
   await settings.current.api('hub',{action:'hall',year});
   const years=[...new Set([...settings.current.seen,year])];mark(years);engine.current?.mark(years);audio.current?.cue('stamp');
   void settings.current.refresh().catch(()=>{});
  }catch(e:any){report(e.message)}finally{setSaving(false)}
 }
 function close(cue:'close'|'kit'='close'){
  perform(false)
  if(opened.current>=0||sheet||wardrobe)audio.current?.cue(cue);
  setAngle(-1);showActivity("");showArchive(false);audio.current?.hush();changing(false);zoom(false);search('');
  panel(false);setIndex(-1);report('');opened.current=-1;engine.current?.resume();canvas.current?.focus({preventScroll:true})
 }
 function go(i:number){
  if(sound)prime();close();
  if(error)arrive(i);else engine.current?.go(i)
 }
 useEffect(()=>{
  let done=false;
  const broken=()=>{if(!done){show(false);fail(true);examine(false);zoom(false);engine.current?.dispose();engine.current=null}};
  void Promise.all([import(/* webpackIgnore: true */ assetPath('/telegram/hall/engine.js?v=224')),
   avenue?import(/* webpackIgnore: true */ assetPath('/telegram/hall/avenue.js?v=224')):stops?import(/* webpackIgnore: true */ assetPath('/telegram/hall/grounds.js?v=224')):null,
   visit&&room==='home'?api('hub',{action:'visit',code:visit}).then(r=>r.result):null,
   room==='office'?api('club').catch(()=>null):null,
   room==='home'&&!visit&&!furniture?api('hub',{action:'city'}).then(r=>r.result.decor).catch(()=>null):null]).then(([m,mod,guest,club,interior])=>{
   if(done||!canvas.current)return;
   const names=(room==='locker'||room==='stadium')&&eleven.length?eleven.map(p=>({point:lineup?.positions?.[p!.id],label:p!.name.split(" ").pop()!,num:String(p!.number||'★')})):cast.filter(k=>k.number&&k.level<=4).map(k=>({label:k.surname||k.player||k.name,num:String(k.number)}));
   const resident=guest?cast.find(k=>k.id===guest.kit):profile;
   const p=guest||s.hub;
   const ticket=room==='home'&&(guest?guest.displayTicket:selectedTicket);
   setPrint(!!ticket);
   const hero=cast.find(k=>k.id===p?.spotlight)||resident;
   if(room==='home'&&hero)describe(hero.player||hero.name);
   const plan=club?.documents?.find((d:any)=>d.kind==='transfers'&&d.slot==='plan-a')?.data||null;
   const planA=room==='office'?calculatePlan(plan||defaultPlan()):null;
   const latest=(v:any)=>(v.dossier.events||[]).reduce((date:string,e:any)=>e.date>date?e.date:date,v.date||'');
   const rumours=(club?.catalog?.candidates||[]).filter((c:any)=>c.dossier&&(c.dossier.category||c.group)==='rumor').sort((a:any,b:any)=>latest(b).localeCompare(latest(a))).slice(0,4).map((c:any)=>c.name);
   if(planA)setFinance('Игровой план А · бюджет '+planA.cash.toFixed(1)+' млн € · запас по расходам '+planA.room.toFixed(1)+' млн €. Расчёт по сохранённому плану или стартовым условиям.');
   if(room==='home')display((p?.prizes||[]).filter((k:string)=>k.startsWith('set:')).map((k:string)=>s.hub.sets[Number(k.slice(4))]?.prize));
   const kickoff=match?Date.parse(match.kickoff):0;
   let returning=''
   if(avenue)try{
    returning=sessionStorage.getItem(key+':outside')||''
    sessionStorage.removeItem(key+':outside')
   }catch{}
   const world=avenue?mod.avenue(promenade.map(p=>({...p,short:signNames[p.id]})),origin,cal.phase,streetRow,{
    returning,works:streetArt,onArtNear:setArtNear,onArt:(i:number)=>{togglePlan(false);showArt(i);audio.current?.cue('page')},
    onDoor:(i:number)=>{if(settings.current.sound){audio.current?.cue('page');if(promenade[i].id==='bar')audio.current?.crowd(2015)}},
    journey:journey.current,profile:s.user.id,story,fixture,headline,calendar:cal,now:s.serverTime+elapsed,chart:chart.current,onArea:setArea,onInit:setSwitches,
    onAction:(i:number,v:number,silent=false)=>{
     setSwitches(prev=>prev.map((n,j)=>i===j?v:n))
     if(!silent&&settings.current.sound)audio.current?.street(i,!!v)
    }
   }):mod?.grounds(room,names.length?names:[{label:'1899',num:'★'}],stops?.map(a=>a[0]),{
    journey:journey.current,profile:s.user.id,story,now:s.serverTime+elapsed,slip:wager?(wager.settled?'Выплата '+wager.payout:'Ставка '+wager.stake)+' мон.':score,
    hero:room==='home'&&hero?{image:assetPath(hero.image),label:hero.player||hero.name}:undefined,
    score:match?.status==="finished"?match.homeScore+" : "+match.awayScore:score,fantasy,scouts:[...(plan?.deals||[]).filter((d:any)=>d.type==='buy').map((d:any)=>d.name),...rumours],selected:eleven.length,
    budget:planA?planA.room.toFixed(1)+' M €':'PLAN A',kit:resident?.surname||resident?.player||'1899',number:resident?.number||'★',owner:guest?'1899':s.local?'CULER':s.user.name.slice(0,18),
    prizes:p?.prizes||[],medals:guest?guest.medals:p?.medals?.length||0,theme:p?.interior,level:guest?.level||s.career.level,
    ticket,progress:guest?null:s.hub?.sets,plaques:s.hub?.sets?.map((v:any)=>v.prize),game:match?match.home+' — '+match.away:'BARÇA  •  1899',
    time:match?new Date(kickoff).toLocaleString('ru',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})+' МСК':'C A M P   N O U',
    keepsakes:room==='home'?Object.fromEntries((s.souvenirs?.items||[]).map(x=>[x.id,assetPath(x.image)])):null,
    calendar:cal,cat:['plaza','alley','courtyard','kiosk','street','training','bar'][Math.floor(s.serverTime/86400000)%7]===room,decor:guest?guest.decor:furniture||interior,mural,matchday,afterGame,issue:fixture,headline,celebrate:afterGame&&difference>0,displaySigns:p?.displaySigns||[]
   });
   engine.current=m.start(canvas.current,{restore:savedPlace.current,world,lite,mixer:()=>settings.current.sound?audio.current:null,look:settings.current.appearance,kit:settings.current.kit,footstep:(soft:boolean,z:number)=>audio.current?.step(soft,room,z),initial:settings.current.seen,meet:()=>{if(!currentRoute.current.covered){audio.current?.cue('page');engine.current?.pause();showActivity('season');panel(true)}},open:arrive,passage:()=>currentRoute.current.enter(roomPath(room==='tunnel'?'field':'tunnel')),leave:()=>showNear(-1),failed:broken});engine.current?.follow(followRef.current);if(currentRoute.current.covered)engine.current?.pause();show(true);if(room==='home'&&peek==='shelf')wall(true,true);else if(ticket&&(showPrint||peek==='print'||peek==='memories'))wall(true,false,true)
  }).catch(e=>{console.warn('Museum WebGL',e);broken()});
  return()=>{done=true;savedPlace.current=engine.current?.position?.();engine.current?.dispose();engine.current=null}
 },[cycle,lite,gameKey]);
 useEffect(()=>{
  const onBack=(e:Event)=>{if(work){e.preventDefault();showArt(-1);return}if(showPlan&&!blocked){e.preventDefault();togglePlan(false);return}if(covered){if(e.type==="keydown"&&!document.querySelector("dialog[open]"))document.querySelector<HTMLButtonElement>(".bv-city-return button")?.click();return}e.preventDefault();if(angle>=0)close();else if(gallery)wall(false);else if(archive)history(false);else if(inspect)look(false);else if(wardrobe||sheet||opened.current>=0)close();else router.replace(room==='plaza'?'/':'/city')};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onBack(e)};
  window.addEventListener('bv:city-back',onBack);window.addEventListener('keydown',escape);
  return()=>{window.removeEventListener('bv:city-back',onBack);window.removeEventListener('keydown',escape)}
 },[sheet,router,angle,inspect,wardrobe,archive,gallery,covered,room,showPlan,blocked,work]);
 useEffect(()=>{
  function change(){const a=audio.current?.ctx;if(a)void (document.hidden?a.suspend():a.resume()).catch(()=>{})}
  function unlock(){if(settings.current.sound&&!document.hidden)prime()}
  window.addEventListener('keydown',unlock);document.addEventListener('visibilitychange',change);
  return()=>{window.removeEventListener('keydown',unlock);document.removeEventListener('visibilitychange',change);audio.current?.destroy();audio.current=null}
 },[]);
 async function save(){
  try{await hallTicket(s.user.name,exhibits,engine.current?.photo())}catch(e:any){report(e.message)}
 }
 return <section inert={covered} className="bv-hall" data-lite={lite} aria-label={stops?title:'Музей после закрытия'} onPointerDown={()=>{if(sound)prime()}}>
  {work&&<dialog ref={artDialog} className="bv-pasteup" aria-label={work.title} onCancel={()=>showArt(-1)} onPointerDown={e=>{if(e.target===e.currentTarget){e.preventDefault();showArt(-1)}}}>
    <img alt={work.title} src={work.src}/>
    <button type="button" aria-label="Закрыть рисунок" onClick={()=>showArt(-1)}><X/></button>
   </dialog>}
  <header inert={blocked}><Link data-leave-city="true" href={room==="plaza"?"/":"/city"} replace aria-label={room==="plaza"?"В обычное меню":"На площадь"}><ArrowLeft/></Link><div><small>{stops?'Барселона':'Музей'} · 1899</small><h1>{title}</h1></div>
   {!stops&&<Link prefetch={false} href="/city?room=locker" aria-label="В раздевалку"><Shirt/></Link>}<button onClick={toggle} aria-label="Звук в зале" aria-pressed={sound}>{sound?<Volume2/>:<VolumeX/>}</button>
   <button className="hall-ticket" disabled={!ready&&!error} onClick={()=>{engine.current?.pause();audio.current?.cue('page');panel(true)}} aria-label={stops?"Другие локации":"Мой билет"}><Ticket/> {stops?"Карта":seen.length+"/5"}</button>
  </header>
  <div data-gallery={!!featuredName} className="hall-space" inert={blocked&&!inspect&&!shelf} data-loaded={ready}>
   <canvas key={cycle+":"+lite+":"+gameKey} ref={canvas} tabIndex={0} aria-label={stops?"Нажмите на пол или на предмет, используйте стрелки или кнопки внизу":"Коснитесь кубка, нажмите на пол или используйте стрелки. Для выбора с клавиатуры доступны кнопки годов."}/>
   {avenue&&<aside className="sq-atlas" hidden={!ready||blocked||!!switches[7]} data-open={showPlan}>
    <button type="button" className="sq-outline" aria-expanded={showPlan} aria-label={showPlan?"Свернуть схему":"Схема улиц"} onClick={()=>togglePlan(!showPlan)}>
     <svg ref={chart} viewBox="-20 -79 42 89" aria-hidden="true">
      <path data-floor="" fill="#cfaa74" fillOpacity=".73" stroke="#ffdfa9" strokeWidth=".28"/>
      <path data-trail="" stroke="#fff5db" strokeWidth="1.34" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      {Object.keys(streetPlaces).map((k,i)=><g key={k} data-pin={k}><circle r={showPlan?2.62:1.29} fill="#8c2140" stroke="#fed391" strokeWidth=".46"/>{showPlan&&<text textAnchor="middle" y="1.23" fontSize="3.8" fill="#fff4e1">{i+1}</text>}</g>)}
      {showPlan&&streetArt.map(a=><path key={a.slug} d="M0 -2 2 0 0 2 -2 0Z" fill="#fbd37e" stroke="#331421" strokeWidth=".5" transform={'translate('+a.x+' '+a.z+')'}/>)}
      <g data-dot=""><circle r="2.63" fill="#ffbf50" stroke="#190d25" strokeWidth=".8"/><circle r="1.22" fill="white"/></g>
     </svg>
     {showPlan&&<span>Свернуть</span>}
    </button>
    {showPlan&&<div><b>Куда пойдём?</b>{Object.entries(streetPlaces).map(([k,label],i)=><button key={k} type="button" onClick={()=>{togglePlan(false);engine.current?.waypoint(k)}}><span>{i+1}</span>{label}</button>)}<b>Рисунки на стенах</b>{streetArt.map((a,i)=><button key={a.slug} type="button" onClick={()=>{togglePlan(false);engine.current?.art(i)}}><span aria-hidden="true">◆</span>{a.title}</button>)}</div>}
   </aside>}
   {gallery&&shelf&&<nav className="hall-series" aria-label="Открыть серию альбома">{s.hub.sets.map((e:any,i:number)=><Link aria-label={e.title} key={i} prefetch={false} href={'/club?tab=career&series='+i+'#bv-album'}/>)}</nav>}
   {ready&&avenue&&!blocked&&artNear>=0&&!showPlan&&<button className="bv-near" onClick={()=>engine.current?.art(artNear)}>Рассмотреть · {streetArt[artNear].title}</button>}
   {ready&&!blocked&&near>=0&&artNear<0&&stops&&<button className="bv-near" onClick={()=>avenue?go(near):arrive(near)}>{stops[near][1]} →</button>}
   {!room&&ready&&!blocked&&honours.length>0&&<button className="bv-tunnel" onClick={()=>{engine.current?.pause();showActivity("honours");panel(true)}}>★ Трофеи · {honours.length}</button>}
   {ready&&!blocked&&near<0&&room==="locker"&&<button className="bv-tunnel" onClick={()=>{if(sound)prime();engine.current?.tunnel()}}>Через тоннель →</button>}
   {ready&&!blocked&&!(avenue&&switches[7])&&<button className="hall-kit" aria-label="Выбрать форму" onClick={()=>{engine.current?.pause();report('');setViewpoint(0);changing(true);audio.current?.cue('page')}}><Shirt/><span>{kit?(kit.player||kit.name)+(kit.number?' · '+kit.number:''):'Болельщик'}</span></button>}
   {ready&&hasPrint&&!blocked&&<button className="hall-kit hall-wall hall-print" onClick={()=>wall(true,false,true)}><Ticket/>Билет</button>}
   {ready&&featuredName&&!blocked&&<button className="hall-kit hall-wall" onClick={()=>wall(true)}><Scan/>Портрет</button>}
   {!ready&&<div className="hall-status" role="status">{error?<><h2>Режим без 3D</h2><p>{visit?'Комната недоступна. Проверьте ссылку или откройте свою комнату.':'Браузер не открыл WebGL. Выберите раздел внизу.'}</p><button onClick={()=>{fail(false);retry(cycle+1)}}>Повторить</button></>:<><small>1899</small><p>Открываем двери…</p></>}</div>}
  </div>
  {angle>=0&&<aside className="hall-orbit sq-camera"><button autoFocus onClick={()=>close()}>Вернуться к прогулке</button></aside>}
  <footer inert={blocked}>
  {avenue?<>{ready&&<nav className="sq-forks" style={{visibility:switches[7]?"hidden":"visible"}} aria-label="Прогулка по кварталу">{outsideGate?<><button onClick={()=>engine.current?.stroll(1)}>↓ К улице</button><button onClick={()=>engine.current?.waypoint("hill")}>К спуску</button></>:forks.map((key,i)=><button key={key} onClick={()=>engine.current?.waypoint(key)}><span aria-hidden="true">{onSide?i?'↑':'↓':i?'↗':'↖'}</span>{row===7&&key==="hill"?"К спуску":streetPlaces[key]}</button>)}</nav>}{outsideGate?<button className="sq-object" onClick={()=>atEntrance?fromStand():engine.current?.waypoint("camp")}><span aria-hidden="true">◆</span>{atEntrance?"На трибуну":"К ступеням стадиона"}<small aria-hidden="true">↑</small></button>:<button className="sq-object" aria-label={streetActions[row][switches[row]||0]} disabled={!ready} data-state={switches[row]} onClick={()=>engine.current?.interact(row)}><span aria-hidden="true">◆</span>{onSide?"К улице · ":""}{streetActions[row][switches[row]||0]}<small>{row+1} / 8</small></button>}<div className="sq-street">
  <button disabled={!ready||row===0} aria-label="Назад по улице" onClick={()=>engine.current?.stroll(1)}>↓</button>
  {promenade.slice(row*2,row*2+2).map((p,i)=><button key={p.id} onClick={()=>go(row*2+i)}>{signNames[p.id]}</button>)}
  <button disabled={!ready||atEntrance} aria-label="Вперёд по улице" onClick={()=>engine.current?.stroll(-1)}>↑</button>
  </div></>:<><div className="sq-toolbar"><button disabled={!ready&&!error} onClick={()=>{engine.current?.pause();showActivity('season');panel(true)}}>{visit?'В гостях':actions[origin]} →</button>
  <button aria-label="Пройти по кварталу" onClick={openWalk}>На улицу</button></div>{stops?<><p>{issue&&["plaza","kiosk","news","bar"].includes(room)?headline+" · "+fixture:room==="locker"&&eleven.length?"На вешалках ваш состав · "+eleven.length+"/11":room==="office"&&finance?finance.split(" · ").slice(0,2).join(' · '):room==="training"?"Воспитанники и истории Ла Масии":room==="stadium"?"Коснитесь мяча, чтобы дать прогноз":"Идите к предмету или выберите действие"}</p><nav className="bv-ports" aria-label="Подойти к предмету">{stops.map(([name],i)=><button key={name} disabled={!ready&&!error} onClick={()=>go(i)}>{name}</button>)}</nav></>:<><p>{error?'Каталог музея':seen.length===5?'Пять отметок собраны. Откройте билет.':'Коснитесь кубка или ведите пальцем по полу'}</p>
   <nav aria-label="Подойти к кубку">{exhibits.map((x,i)=><button key={x.year} disabled={!ready&&!error} onClick={()=>go(i)} data-stamp={seen.includes(x.year)} aria-label={'Кубок '+x.year}>{x.year}</button>)}</nav></>}</>}
  </footer>
  {gallery&&<aside className="hall-orbit hall-gallery"><p>{showPrint&&selectedTicket?selectedTicket.home+' '+selectedTicket.h+' — '+selectedTicket.a+' '+selectedTicket.away:showPrint?'Памятный матч':shelf?'Собрано серий · '+trophies.length+' из '+s.hub.sets.length+' · выберите серию':featuredName}</p><div><button autoFocus onClick={()=>wall(false)}>Назад</button>{showPrint&&onWall.length>1&&<button onClick={()=>turnTicket(n=>n+1)}>Далее · {pageTicket%onWall.length+1}/{onWall.length}</button>}{!visit&&(showPrint?<Link href={activeTicket?"/journey?match="+activeTicket:"/club?tab=career#match-prints"}>Итоги матча</Link>:shelf?<Link href="/club?tab=career#bv-album">В альбом</Link>:<Link href={friends+'&wall=1#spotlight'}>Сменить портрет</Link>)}</div></aside>}
  {inspect&&<aside className="hall-orbit"><p>Ведите пальцем влево или вправо</p><button autoFocus onClick={()=>look(false)}>К истории · {active?.year}</button></aside>}
  {(wardrobe||sheet||active)&&!inspect&&<div data-kind={archive?'archive':wardrobe?'kits':active&&ready&&!stops?'exhibit':'ticket'}  className="hall-veil" style={performing?{display:"none"}:undefined} onClick={e=>{if(e.target===e.currentTarget)close()}}><article role="dialog" aria-modal="true" key={archive?'archive':'reading'} aria-label={archive?'Архив финала':wardrobe?'Гардероб':stops?title:active?.name||'Мой билет'}>
   <div className="hall-dismiss"><button className="hall-x" autoFocus onClick={()=>archive?history(false):close()} aria-label="Закрыть"><X/></button></div>
   {avenue&&sheet&&!activity&&!lite&&<><button aria-pressed={follow} className="hall-action" onClick={()=>changeFollow(!follow)}>Камера · {follow?'Следует за поворотом':'Фиксированная'}</button><p>Проведи вбок вверху экрана, чтобы осмотреться. Дважды коснись мостовой для бега.</p></>}
   {activity==='season'?<Season perform={ready?(kind:string,done:()=>void)=>{
     const e=engine.current;if(!e)return
     perform(true);e.resume();e.moment(kind,()=>{if(engine.current!==e)return;e.pause();done();perform(false)})
    }:null} room={origin} s={s} visit={room==='home'?visit:null} api={api} refresh={refresh} go={(url:string)=>{close();enter(url)}} cal={cal} issue={issue} items={exhibits} layout={layout} showBook={saveIssue}
    tune={(year:number)=>{if(sound){prime();year?audio.current?.crowd(year):audio.current?.cue('stamp')}}}
    exitPitch={exitPitch} openWalk={openWalk} wear={choose} vantage={(i:number)=>{panel(false);showActivity('');setAngle(i);engine.current?.vantage(i)}}/>:activity==='table'?<>
    <small>Клуб болельщиков · у окна</small>
    <h2>{fixture}</h2>
    {score&&<p>{score}</p>}
    {wager&&<p>Ставка · {wager.stake} монет · {wager.labels?.join(' · ')} {wager.settled?' · выплата '+wager.payout:' · принята'}</p>}
    {match&&<button className="hall-action" onClick={()=>currentRoute.current.enter(path+'?tab=wager')}>{wager?'Моя ставка':match.status==='upcoming'&&!cal.live?'Поставить монеты':'Приём закрыт'}</button>}
    <button onClick={()=>currentRoute.current.enter(match?path+'?tab=prediction':path)}>Прогноз счёта →</button>
    {cal.next&&cal.next.id!==match?.id&&<button onClick={()=>currentRoute.current.enter('/matches/'+cal.next!.id+'?tab=wager')}>Следующий матч · {cal.next.home} — {cal.next.away}</button>}
    <button onClick={()=>close()}>Вернуться к столику</button>
    </>:activity==='honours'?<><small>Музей · Новые экспонаты</small><h2>Трофеи «Барсы»</h2>
    {honours.map(g=><section className="bv-press-cut" key={g.id}><small>{dateKey(Date.parse(g.kickoff))}</small><h2>★ {g.museumTitle}</h2><p>{g.home} {g.homeScore} – {g.awayScore} {g.away}</p><Link href={'/matches/'+g.id+'?tab=recap'}>К матчу →</Link></section>)}
    <button onClick={()=>close()}>Вернуться в зал</button></>:activity==='pressBook'?<>
    <small>DIARI 1899 · {room==='home'?'Моя комната':'Пресс-служба'}</small>
    {room==='home'?<><h2>Газетные вырезки</h2>
    {clippings.length?clippings.map(g=>g&&<Link className="hall-action" key={g.id} href={'/matches/'+g.id+'?tab=recap'}>{dateKey(Date.parse(g.kickoff))} · {g.home} {g.homeScore} – {g.awayScore} {g.away} →</Link>):<p>После матча заберите первую полосу в киоске. Последние 24 выпуска останутся на этом устройстве.</p>}
    <Link prefetch={false} href="/city?room=kiosk">Зайти в киоск →</Link>
    <Link className="hall-action" href="/club?tab=career">Моя история и билеты →</Link></>:<>
    {[issue,previous?.id!==issue?.id?previous:null].map(g=>g&&<section className="bv-press-cut" key={g.id}>
     <small>{dateKey(Date.parse(g.kickoff))} · {g.competition}</small>
     <h2>{g===issue?headline:'Итог матча'}</h2>
     <strong>{g.home} {g.status==='finished'?g.homeScore+' : '+g.awayScore:'—'} {g.away}</strong>
     {g.status==='finished'?clips.includes(g.id)?<Link href="/city?room=home">Вырезка сохранена · в комнату →</Link>:<button onClick={()=>saveIssue(g.id)}>Забрать вырезку в комнату</button>:<Link href={'/club?tab=journal&match='+g.id}>Журнал матча →</Link>}
    </section>)}
    {clipError&&<p role="alert">Не удалось сохранить выпуск на устройстве</p>}
    <Link className="hall-action" href="/club?tab=issue">{room==='news'?'Собрать выпуск':'Мой выпуск'} →</Link>
    <Link prefetch={false} href={room==='news'?'/city?room=stadium':'/city?room=news'}>{room==='news'?'На трибуну':'В редакцию'} →</Link>
    </>}
    <button onClick={()=>close()}>Продолжить прогулку</button>
    </>:activity?<><Activities room={room||'hall'} action={activity} s={s} api={api} player={kit}/><button onClick={()=>close()}>Продолжить прогулку</button></>:stops&&!wardrobe?<><small>1899 · {title}</small>
    {index>=0?<><h2>{stops[index][1]}</h2>{index===0&&match&&(room==='bar'||room==='stadium')&&<Link className="hall-action" href={path+'?tab='+(room==='bar'?'prediction':'wager')+'&walk='+room}>{room==='bar'?'Прогноз счёта':wager?'Моя ставка':'Ставка на матч'}</Link>}{index===1&&room==='office'&&<p>{finance||'Цифры плана временно недоступны'}</p>}{index===1&&room==='home'&&ready&&<button onClick={()=>{close();wall(true,true)}}>Рассмотреть полку</button>}{index===1&&room==='home'&&<p>{trophies.length?trophies.join(' · '):'Закройте серию клубного альбома и заберите памятную табличку в карьере.'}</p>}{match&&stops[index][2].includes(match.id)&&<p>{match.home} — {match.away}</p>}<Link className="hall-action" prefetch={false} href={stops[index][2].startsWith('/city?')?stops[index][2]:stops[index][2]+(stops[index][2].includes('?')?'&':'?')+'fromCity=1&room='+room}>Перейти →</Link><button onClick={()=>close()}>Продолжить прогулку</button></>:<h2>Куда дальше?</h2>}
    <RoomLinks room={room} user={s.user.id} game={match} open={showActivity}/></>:archive&&active?<><FinalArchive key={active.year} year={active.year} onSound={()=>audio.current?.cue('stamp')}/>
    <button onClick={()=>{if(!sound){toggle()}audio.current?.crowd(active.year)}}><Volume2/>Трибуны · реконструкция звука</button>
    <button className="hall-action" onClick={()=>history(false)}>Вернуться к кубку</button></>:wardrobe?<><small>Гардероб · {cast.length} образов</small><h2>В чём пойдём?</h2>
    <p>{captainOn?'Рафинья · 11. Проведи по портрету, чтобы повернуть модель.':'У Рафиньи есть свой 3D-персонаж. У остальных пока можно примерить форму.'} Образ в профиле сохранится.</p>
    <div className="hall-fitting" data-captain={captainOn}>
     <canvas className="hall-portrait" ref={portrait} width={320} height={320} aria-label={captainOn?'Рафинья крупным планом':'Мой болельщик крупным планом'}/>
    {captainOn?<>{[['Лицо','Три четверти'],['Профиль','Спереди'],['Сбоку','Со спины']].map((row,i)=><div className="hall-look" role="group" aria-label="Ракурс" key={i}>
     {row.map((label,j)=><button key={label} aria-pressed={viewpoint===2*i+j} onClick={()=>setViewpoint(2*i+j)}>{label}</button>)}
    </div>)}</>:<>
    <div className="hall-look" role="group" aria-label="Причёска болельщика">
     {['Кудри','Короткая','Шапка'].map((label,style)=><button key={label} aria-pressed={appearance.style===style} onClick={()=>customize({...appearance,style})}>{label}</button>)}
    </div>
    <div className="hall-look" role="group" aria-label="Тон кожи">
     {['#e89c6f','#935538','#5b3023','#ffc393'].map((color,tone)=><button key={color} aria-label={'Тон кожи '+(tone+1)} aria-pressed={appearance.tone===tone} onClick={()=>customize({...appearance,tone})}><i style={{background:color}}/></button>)}
    </div></>}
    </div>
    <input type="search" placeholder="Игрок, тренер или номер" aria-label="Игрок, тренер или номер" value={query} onChange={e=>search(e.target.value)}/>
    {query.trim()===''&&<>
     <button aria-pressed={choice==='profile'} onClick={()=>choose('profile')}>Как в профиле · {profile?.player||'Болельщик'}</button>
     {cast.some(k=>k.id==='kit-raphinha')&&<button aria-pressed={captainOn} onClick={()=>choose('kit-raphinha')}>Рафинья · 11 · 3D</button>}
     <button aria-pressed={choice==='fan'} onClick={()=>choose('fan')}>Болельщик в шарфе</button></>}
    <div className="hall-kits" tabIndex={0} aria-label="Формы игроков и тренеров">{cast.filter(k=>[k.surname,k.player,k.name,k.number,k.id.slice(4)].join(' ').toLowerCase().includes(query.toLowerCase().trim())).map(k=>
     <button key={k.id} onClick={()=>choose(k.id)} aria-pressed={choice===k.id}>{k.image&&<img loading="lazy" src={assetPath(k.image)} alt=""/>}<span>{k.player||k.name}</span><b>{k.name==='Тренеры'?'Тренер':k.number||'★'}</b></button>)}</div>
    </>:active?<><small>{active.place} · {active.year}</small><h2>{active.name}</h2><strong>{active.score}</strong>
    <div className="hall-extras"><button onClick={()=>history(true)}><BookOpen/>Архив финала</button>{ready&&<button className="hall-study" onClick={()=>look(true)}><Scan/>Рассмотреть кубок</button>}</div><p>{active.story}</p>
    {!seen.includes(active.year)?<button disabled={saving} className="hall-action" onClick={()=>stamp(index)}>{saving?'Сохраняем…':'Поставить отметку в билет'}</button>:<button className="hall-action" onClick={()=>{if(seen.length===5){engine.current?.pause();audio.current?.cue('page');opened.current=-1;setIndex(-1);panel(true)}else go(exhibits.findIndex(x=>!seen.includes(x.year)))}}>{seen.length===5?'Открыть билет · 5/5':'К следующему кубку →'}</button>}
    <Link prefetch={false} href={'/club?tab='+active.href+'&fromCity=1&hall=1'}>{active.link} ↗</Link></>:<>
    <small>Барселона · {seen.length} из 5</small><h2>Пять вечеров Европы</h2><strong>{s.user.name}</strong>
    {honours.length>0&&<button onClick={()=>showActivity("honours")}>Трофеи · {honours.length}</button>}
    <p>Подойдите к каждому кубку и соберите пять отметок. На память останется именной билет.</p>
    {exhibits.map((x,i)=><button key={i} onClick={()=>go(i)}>{seen.includes(x.year)?'★':'○'} {x.year} · {x.place}</button>)}
    {seen.length===5&&<button className="hall-action" onClick={save}>Скачать билет · PNG</button>}
    <Link prefetch={false} href="/profile?tab=souvenirs">Моя полка · выбрать любимый финал →</Link>
    <RoomLinks room="hall" user={s.user.id} game={match} open={showActivity}/></>}
    {note&&<p role="alert">{note}</p>}
   </article></div>}
 </section>
}

function RoomLinks(props:Parameters<typeof CityMap>[0]){
 return <><CityMap {...props}/>
  <details className="bv-city-all"><summary>Все действия в городе</summary>
 <div className="bv-room-links">{Object.entries({"/":"Главная","/matches":"Матчи","/fantasy":"Фэнтези","/profile":"Паспорт","/shop":"Коллекция","/journey":"Мои итоги","/club":"Клуб","/club?tab=stories":"Истории","/club?tab=academy":"Академия","/club?tab=transfers":"Трансферы","/fan-zone":"Фан-зона","/leaderboards":"Рейтинг"}).map(([href,name])=>
 <Link key={href} prefetch={false} href={href}>{name}</Link>)}</div></details></>
}
