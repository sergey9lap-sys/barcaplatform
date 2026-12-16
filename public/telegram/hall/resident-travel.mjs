import {dayPlan,hours,styles} from './resident-day.mjs?v=3'
import {approach,dist} from './route.mjs?v=10'
import {rows,centreAt} from './street-plan.mjs?v=5'
import {doorstep} from './frontages.js?v=10'

// Barcelona wall time is shared across scenes. A local walk can instead drive
// the very same timetable with its pausable simulation clock.
const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
export function barcelonaSeconds(ms){
 const [h,m,s]=local.format(ms).split(':').map(Number)
 return h*3600+m*60+s+(ms%1000)/1000
}
const pace={quim:1.1,pere:.93,biel:1.16,marc:1.35,ona:1.26,pau:1.15,nil:1.53}
const meeting={
 biel:[-4.99,-30.54],marc:[-3.98,-30.48],quim:[.29,-30.27],nil:[.08,-30.19],
 pau:[-2.21,-30.29],pere:[-2.3,-7.14],ona:[-6.1,-43.14]
}
const indices={stadium:3,plaza:4,courtyard:5,alley:7,bar:8,kiosk:9,news:10,shop:11,home:12}
function endpoint(room,id){
 if(room==='avenue'){
  const [x,z]=meeting[id]
  return {x,z}
 }
 const i=indices[room]
 return approach(doorstep(i,centreAt(i>>1),rows[i>>1]),i)
}
function leg(id,from,to,start){
 const a=endpoint(from,id),b=endpoint(to,id)
 const distance=Math.hypot(a.x-b.x,a.z-b.z)
 const duration=1.58*((from!=='avenue')+(to!=='avenue'))+(distance+Math.min(.5,distance*.15))/pace[id]
 return {id,from,to,start,end:start+duration,a,b}
}
function occupants(plan){
 const places={}
 for(const id of plan.outside)places[id]='avenue'
 for(const {ids,room} of Object.values(plan.rooms))for(const id of ids)places[id]=room
 return places
}
// Short visits are to otherwise empty venues. Never take both participants
// away together. The original partner stays behind and can still say hello.
const errands={
 5:[['biel','courtyard'],['ona','news'],['pere','bar'],['marc','shop']],
 10:[['quim','bar'],['nil','shop'],['pau','plaza'],['ona','alley']],
 13:[['marc','news'],['quim','kiosk'],['nil','news'],['biel','alley'],['pau','courtyard'],['pere','kiosk']],
 16:[['nil','news','shop'],['marc','shop','news'],['biel','alley','courtyard'],['pau','plaza','alley']],
 19:[['nil','news'],['pere','plaza'],['marc','shop'],['quim','alley'],['biel','plaza'],['pau','news']],
 23:[['quim','kiosk'],['ona','alley'],['pere','courtyard'],['pau','kiosk']]
}
export function timetable(calendar={}){
 // Keep walking speed fixed. Move the appointments, not the simulation clock.
 const kickoff=calendar.todayGame&&!calendar.demo?Date.parse(calendar.game?.kickoff):NaN
 const matchHour=Number.isFinite(kickoff)?barcelonaSeconds(kickoff)/3600:null
 const meet=matchHour===null?19:Math.min(22,Math.max(12,matchHour-.5))
 const timeOf=h=>h===19?meet:h===16?Math.min(h,meet-1):h===13?Math.min(h,meet-2):h===10?Math.min(h,meet-3):h
 const slots=hours.map(([hour])=>{
  const plan=dayPlan({hour,calendar})
  return {hour:timeOf(hour),period:hour,plan,places:occupants(plan)}
 })
 const trips=[]
 const weekday=calendar.today?new Date(calendar.today+'T12:00:00Z').getUTCDay():0
 for(const [n,slot] of slots.entries()){
  const {period:hour,hour:atHour,places}=slot,prev=slots.at(n-1)
  // Stagger departures ahead of each appointment. The first arrival waits
  // at their own side of the table until the second actually gets there.
  const spacing=hour===23?55:42
  let offset=spacing
  // The two fans clear the club before the late coffee crowd arrives.
  const order=hour===23?['quim','pau','ona','pere','biel','marc','nil']:Object.keys(styles)
  for(const id of order){
   const from=prev.places[id],to=places[id]??(hour===23?'home':undefined)
   if(!from||!to||from===to)continue
   const together=hour===19&&calendar.todayGame&&(id==='marc'||id==='biel')
   const start=atHour*3600-offset+(together&&id==='marc'?spacing+2.25:0)
   const walk=leg(id,from,to,start)
   if(together){
    walk.pair=true
    if(id==='biel')walk.end+=2.2
    else walk.end=Math.max(walk.end,trips.find(t=>t.id==='biel'&&t.pair)?.end+indoorSeconds+.1||walk.end)
   }
   trips.push({...walk,until:atHour*3600,next:slot.plan})
   offset+=spacing
  }
  const list=errands[hour]
  if(!list)continue
  const stop=slots[n+1]?.hour??25
  let k=weekday||0
  for(let minute=Math.ceil(atHour*60)+2;minute<stop*60-9;minute+=4){
   const [id,...stops]=list[k++%list.length]
   if(hour===19&&matchHour!==null&&(id==='marc'||id==='biel')&&minute<matchHour*60+125)continue
   let at=places[id],start=minute*60
   for(const to of [...stops,at]){
    const walk=leg(id,at,to,start)
    // While everybody is outdoors, link two errands before returning.
    start=Math.ceil(walk.end)+(stops.length>1?28:36+(k%4)*8)
    const until=to===places[id]?walk.end:start
    const shift=walk.start>=86400?86400:0
    trips.push({...walk,start:walk.start-shift,end:walk.end-shift,until:until-shift})
    at=to
   }
  }
 }
 trips.sort((a,b)=>a.start-b.start)
 return {slots,trips}
}
// Measure the entire path once, so a short segment around an obstacle
// takes proportionally less time than a long straight stretch.
export function followPath(a,path){
 if(!path.length)return
 const points=[a,...path],lengths=[0]
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]))
 const length=lengths.at(-1)
 return fraction=>{
  const walked=length*Math.min(1,Math.max(0,fraction))
  let i=1
  while(i<lengths.length-1&&lengths[i]<walked)i++
  const p=points[i-1],q=points[i],u=(walked-lengths[i-1])/(lengths[i]-lengths[i-1]||1)
  return {x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u,yaw:Math.atan2(q.x-p.x,q.z-p.z),
   walked,visible:true,canStop:walked>.22&&length-walked>.22}
 }
}
export const indoorSeconds=5
export function castAt(table,seconds){
 const {slots,trips}=table
 let slot=slots.at(-1)
 for(const s of slots)if(s.hour*3600<=seconds)slot=s
 const places={...slot.places},rooms={...slot.plan.rooms},walking=[],indoors={}
 for(const trip of trips){
  if(trip.start>seconds+indoorSeconds)break
  if(trip.start>seconds){
   if(trip.from!=='avenue')indoors[trip.from]=trip
   continue
  }
  if(seconds>=trip.end&&seconds<trip.end+indoorSeconds&&trip.to!=='avenue')indoors[trip.to]=trip
  if(seconds>=trip.until)continue
  if(seconds<trip.end){
   places[trip.id]='walking'
   walking.push(trip)
  }else{
   if(trip.to==='home'){delete places[trip.id];continue}
   places[trip.id]=trip.to
   if(trip.next&&trip.to!=='avenue')rooms[trip.to]=trip.next.rooms[trip.to]
  }
 }
 return {places,rooms,walking,indoors,slot:slot.hour}
}
// Immutable plans are shared by the street and rooms. Only the clock and
// conversation state belong to this visit.
const plans=new Map()
export function cityTime(data){
 const key=(data.calendar?.demo?'demo':data.calendar?.game?.kickoff||'')+(data.calendar?.away?'away':'home')+(data.calendar?.todayGame?(data.calendar.quiet?'quiet':'match'):'ordinary')+(data.calendar?.today?new Date(data.calendar.today+'T12:00:00Z').getUTCDay():0)
 if(!plans.has(key)){if(plans.size>=32)plans.delete(plans.keys().next().value);plans.set(key,timetable(data.calendar))}
 const table=plans.get(key)
 const clock=data.journey??(data.hour==null?{}:{seconds:data.hour*3600})
 let previous=0,stamp,cast,base,refresh=0,wall=Date.now()
 return (time,speaker)=>{
  const dt=Math.max(0,time-previous)
  previous=time
  const preview=clock.seconds!=null
  const now=Date.now()
  const paused=speaker&&(cast?.walking.some(t=>t.id===speaker)||Object.values(cast?.indoors||{}).some(t=>t.id===speaker&&t.start>=base))
  if(preview){
   if(!paused)clock.seconds=(clock.seconds+dt)%86400
  }else if(paused)clock.delay=(clock.delay||0)+Math.min(1,Math.max(0,now-wall)/1000)
  wall=now
  const ms=now+(clock.offset||0)-(clock.delay||0)*1000
  const second=preview?Math.floor(clock.seconds):Math.floor(ms/1000)
  if(second!==stamp){
   stamp=second
   base=preview?second:Math.floor(barcelonaSeconds(ms))
   refresh=0
  }
  const seconds=preview?clock.seconds:base+(ms%1000)/1000
  if(seconds>=refresh){
   cast=castAt(table,seconds)
   refresh=base+1
   for(const w of cast.walking)refresh=Math.min(refresh,w.end)
   for(const w of Object.values(cast.indoors))refresh=Math.min(refresh,w.end+indoorSeconds)
  }
  return {cast,seconds}
 }
}
