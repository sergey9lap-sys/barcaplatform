import {supporterFactory} from './locals.js?v=224'
import {styles} from './resident-day.mjs?v=3'
import {cityTime,followPath} from './resident-travel.mjs?v=4'
import {ease} from './quarter-day.mjs?v=4'

const labels={bar:'в клуб',kiosk:'к киоску',news:'в редакцию',shop:'в магазин',courtyard:'во двор',
 plaza:'на площадь',alley:'в переулок',stadium:'на стадион',avenue:'на прогулку',home:'домой'}
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
// The only exemption from the paving graph is the centre of an open door.
// Stay on its normal until clear of both hinges.
export function crossing(trip,spots,routes){
 const {a,b,from,to,start,end}=trip
 const source=spots.findIndex(p=>p.id===from),target=spots.findIndex(p=>p.id===to)
 const follow=followPath(a,routes.route(a,b))
 if(!follow)return
 const exit=source<0?0:1.58,entry=target<0?0:1.58
 function threshold(index,age,leaving){
  const door=spots[index]
  // Pause at arm's length on the way in. Cross the threshold only
  // after the hinges have cleared the shoulders.
  const along=leaving?1.4*Math.max(0,(age-.39)/1.19)-.36:
   age>1.05?.49+.55*(age-1.05)/.53:-.36+.85*Math.min(1,Math.max(0,(age-.30)/.51))
  const reach=leaving?0:ease(age,.86,1.09)*(1-ease(age,1.19,1.53))
  return {x:door.x+Math.sin(door.angle)*along,z:door.z+Math.cos(door.angle)*along,
   yaw:door.angle+(leaving?0:Math.PI),walked:leaving?along-1.04:follow(1).walked+1.04-along,
   door:index,reach,open:ease(age,0,leaving?.51:.30)*(1-ease(age,leaving?1.08:.81,leaving?1.58:1.08)),
   step:.098*(1-ease(along,.27,.75)),visible:along>-.32}
 }
 return seconds=>{
  if(seconds<start||seconds>=end)return
  if(seconds<start+exit)return threshold(source,seconds-start,true)
  if(seconds>end-entry)return threshold(target,end-seconds,false)
  const t=seconds-start-exit
  const pause=trip.pair&&trip.id==='biel'?1.65:0
  const wait=Math.min(pause,Math.max(0,t-1.05))
  const at=follow((t-wait)/(end-start-exit-entry-pause))
  if(wait>0&&wait<pause)at.yaw+=1.28*Math.sin(Math.PI*wait/pause)
  return at
 }
}

export function walkers({T,traffic,scene,track,talk,group,height,shadow,spots,routes,fronts,options,outside}){
 if(!talk)return ()=>{}
 const tick=cityTime(options),make=supporterFactory(track),actors=new Map(),grip=new T.Vector3()
 function create(id){
  const body=group(scene,0,0,0),rig={}
  const pose=make(body,styles[id],{rig})
  shadow(body,0,0,1.05,.73)
  const actor={body,rig,pose,person:talk.add(id,body,2.24)}
  actors.set(id,actor)
  return actor
 }
 let last,previous
 const sharing=[]
 return (player,time,motion)=>{
  const dt=Math.min(.08,Math.max(0,time-(last??time)))
  last=time
  const {cast,seconds}=tick(time,talk.speaker)
  if(previous!==cast){
   previous=cast
   outside.length=0
   for(const id in cast.places)if(cast.places[id]==='avenue')outside.push(id)
  }
  sharing.length=0
  fronts.resetGuests()
  for(const {body} of actors.values())body.visible=false
  for(const trip of cast.walking){
   const {id}=trip,actor=actors.get(id)??create(id)
   const {body,rig,person,pose}=actor
   if(actor.trip!==trip){
    actor.trip=trip;actor.sample=crossing(trip,spots,routes)
    person.detail=trip.pair?(id==='biel'?'Жду Марка':'Вместе на матч'):'Иду '+labels[trip.to]
    actor.yaw=actor.previous=actor.side=actor.shifting=undefined
   }
   const at=actor.sample?.(seconds)
   if(!at)continue
   if(at.door!=null)fronts.guest(at.door,at.open)
   if(!at.visible||Math.abs(at.z-player.z)>24||Math.abs(at.x-player.x)>16)continue
   const social=talk.signal(id)
   person.ready=!!at.canStop
   body.visible=true
   // Choose the unoccupied side once. Check the lateral move as well
   // as the last step, so a detour cannot cut through a planter.
   // Yield to the leader in a pair. Both walkers still arrive on schedule.
   const partner=sharing.find(q=>distance(at,q)<1.7)
   const avoid=partner&&distance(at,partner)<distance(at,player)?partner:player
   const gap=distance(at,avoid)
   if(gap>1.65)actor.side=undefined
   const x=Math.cos(at.yaw),z=-Math.sin(at.yaw)
   const aside=s=>({x:at.x+x*s,z:at.z+z*s})
   if(at.canStop&&actor.side==null&&gap<1.44){
    const side=(at.x-avoid.x)*x+(at.z-avoid.z)*z>=0?1:-1
    actor.side=[side,-side].find(d=>routes.clear(at,aside(.74*d)))??0
   }
   const give=at.canStop?(actor.side||0)*.75*(1-ease(gap,.47,1.56)):0
   actor.shifting=(actor.shifting||0)+(give-(actor.shifting||0))*(1-Math.exp(-dt*12))
   const shift=at.canStop?actor.shifting:0
   const offset=aside(shift),prev=actor.previous
   const p=shift&&routes.clear(at,offset)&&(!prev||routes.clear(prev,offset))?offset:at
   const travel=prev?distance(p,prev):0
   actor.previous=p
   sharing.push(p);traffic?.reserve(p)
   body.position.set(p.x,height(p.z)+(at.step||0),p.z)
   const desired=social?Math.atan2(player.x-p.x,player.z-p.z):at.yaw
   actor.yaw=actor.yaw==null||!motion?desired:actor.yaw+turn(actor.yaw,desired)*(1-Math.exp(-dt*11))
   body.rotation.y=actor.yaw
   const stride={pere:.495,biel:.55,marc:.593,nil:.635,quim:.523,ona:.565,pau:.578}[id]
   const step=at.walked*Math.PI/stride
   const walking=motion&&dt?Math.min(1,travel/dt):0
   pose(motion?time:0,step,walking)
   rig.torso.rotation.x+=id==='pere'?.09:id==='nil'?.052:0
   rig.torso.rotation.z+=.034*Math.cos(step)*walking
   if(partner&&!social&&at.canStop){
    const look=Math.atan2(partner.x-p.x,partner.z-p.z)
    rig.head.rotation.y+=Math.max(-.63,Math.min(.63,turn(actor.yaw,look)))*.82
   }
   if(motion&&at.canStop&&!social){
    const beat=.5+.5*Math.sin(time*1.65+stride*100)
    if(id==='nil')rig.head.rotation.y+=.27*Math.sin(time*2.5)
    if(id==='pere'){rig.head.rotation.x+=.12;rig.torso.rotation.z+=.027*Math.cos(step)}
    if(id==='marc')rig.torso.rotation.x-=.052
    if(id==='quim')rig.head.rotation.y+=.18*Math.sin(time*.7)
    if(id==='biel'&&!partner)rig[1](.15,.53,.261,beat**6*.84)
    if(id==='ona')rig.head.rotation.x-=.23*beat
    if(id==='pau')rig.head.rotation.x+=.14*beat
   }
   if(id==='ona'||id==='pau')rig[-1](-.189,.21,.26,.69)
   if(at.reach>0){
    fronts.handle(at.door,1,grip)
    rig.torso.worldToLocal(grip)
    const accessible=1-ease(Math.hypot(grip.x+.249,grip.y-.456,grip.z),.496,.63)
    rig[-1](grip.x,grip.y,grip.z,at.reach*accessible)
    rig.head.rotation.x+=.23*at.reach
   }
   if(talk.peer(id,body,2.4)&&!social&&at.canStop)rig[1](.36,.77,.223,.85*(.5+.5*Math.sin(time*5)))
   if(social){
    rig.head.rotation.x+=.14*social.reply
    rig[1](.34,.79,.22,social.hello)
   }else if(gap<2.8&&at.canStop){
    rig.head.rotation.y+=Math.max(-.58,Math.min(.58,turn(actor.yaw,Math.atan2(player.x-p.x,player.z-p.z))))*(1-ease(gap,1.5,2.8))
   }
  }
 }
}
