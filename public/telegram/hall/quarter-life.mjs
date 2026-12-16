import {travel,cue,ease,period} from './quarter-day.mjs?v=2'

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const mix=(a,b,k)=>a+(b-a)*k
const regular={x:-4.99,z:-30.54}
const vendor={x:1.83,z:-30.42}
const till={x:.29,z:-30.27}
const stop={x:.08,z:-30.19}
const corner={x:-3.98,z:-30.48}
const join={x:-3.84,z:-31.03}
const entrance={x:-4.11,z:-26.33}

// A shuffled bag per activity keeps a new arrival from repeating the previous one.
function bag(items,random){
 let deck=[],prev
 return first=>{
  if(!deck.length){
   deck=items.slice()
   for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
   }
   if(deck.length>1&&deck.at(-1)===prev)deck.unshift(deck.pop())
  }
  const slot=deck.indexOf(first)
  prev=slot<0?deck.pop():deck.splice(slot,1)[0]
  return prev
 }
}

function approach(){
 let inside=false,remaining=0,cooldown=0
 return (dt,d)=>{
  if(d>2.65)inside=false
  if(d<1.95&&!inside){
   if(!cooldown){remaining=2.2;cooldown=6}
   inside=true
  }
  remaining=Math.max(0,remaining-dt)
  cooldown=Math.max(0,cooldown-dt)
  return cue(2.2-remaining,0,.45,1.45,2.2)
 }
}

// Separately clocked trips. A blocked cyclist gives the pedestrian time to
// pass, then chooses a clear side. Never hold up the player's own controls.
function walker(routes,cycle){
 let side=0,nx=0,nz=0,shift=0,wait=0,rate=1,previous
 return (at,next,p,dt,base)=>{
  const moving=next&&dist(at,next)>.025
  const danger=moving&&dist(next,p)<(cycle?1.14:.9)&&dist(next,p)<dist(at,p)
  if(danger)wait+=dt
  if(dist(p,at)>2.2&&!danger){wait=0;side=0}
  const pause=danger&&wait<(cycle?.64:.34)
  rate=mix(rate,pause?.06:1,1-Math.exp(-dt*9))
  const gap=dist(p,at)
  const valid=q=>routes.legal(q)&&routes.clear(at,q)
  // Keep the chosen passing direction in world coordinates through turns.
  if(!side&&gap<1.7){
   const length=next?dist(at,next):0
   nx=length?(next.z-at.z)/length:1
   nz=length?-(next.x-at.x)/length:0
   side=(at.x-p.x)*nx+(at.z-p.z)*nz>=0?1:-1
   const test=d=>valid({x:at.x+nx*d,z:at.z+nz*d})
   if(!test(side*.83)&&test(-side*.83))side=-side
  }
  const clearance=(1-ease(gap,.25,1.58))*(cycle?1.16:.86)
  shift=mix(shift,side*clearance,1-Math.exp(-dt*8))
  let goal=at
  if(Math.abs(shift)>.002){
   for(let d=shift;Math.abs(d)>.02;d*=.5){
    const q={x:at.x+nx*d,z:at.z+nz*d}
    if(valid(q)){goal=q;break}
   }
  }
  let {x,z}=goal
  if(previous){
   const k=Math.min(1,(cycle?3.35:2.15)*dt/(dist(previous,goal)||1))
   x=mix(previous.x,x,k);z=mix(previous.z,z,k)
   if(!routes.clear(previous,{x,z})){
    const step=Math.min(1,2*dt/(dist(previous,at)||1))
    x=mix(previous.x,at.x,step);z=mix(previous.z,at.z,step)
    if(!routes.clear(previous,{x,z})){x=previous.x;z=previous.z}
   }
  }
  const speed=previous&&dt>0?Math.min(cycle?4.2:2.2,dist(previous,{x,z})/dt):0
  const yaw=previous&&speed>.22&&moving?Math.atan2(x-previous.x,z-previous.z):at.yaw
  previous={x,z}
  return {x,z,yaw,speed,rate:base*rate,waiting:pause}
 }
}

export function streetStories(routes,news,{random=Math.random,preview,atClub=true}={}){
 const upbeat=news.win||news.stage==='gather'
 const greetings=bag(upbeat?['five','applause','talk']:['talk','nod'],random)
 const papers=bag(['share','browse','brief'],random)
 const rides=bag(['delivery','express','wave'],random)
 const drive=walker(routes,true),walk=walker(routes,false),guest=walker(routes,false)
 const hello=approach(),welcome=approach()
 let interest=0,after=9,secondLook=0
 let bike=0,reader=0,chat=0,age=0,meeting=0,visit=0
 let trip,nextTrip,reading,greeting,pace,leisure,reply,arrival,departure
 function plan(first){
  trip=first?rides('delivery'):nextTrip
  nextTrip=rides()
  reading=papers(first&&preview?'share':null)
  greeting=greetings(first?({friends:'five',chat:'talk',clap:'applause'})[preview]:null)
  interest=0;after=8+random()*3;secondLook=0
  pace=.91+random()*.18;leisure=.89+random()*.22;reply=.25+random()*.39
  arrival=.3+random()*1.35;departure=24+random()*1.5
 }
 plan(true)
 // Only used by the standalone viewer. No preview state is persisted.
 if(preview==='paper'){bike=reader=chat=10.85;age=11;meeting=5}
 if(preview==='reader'){bike=reader=chat=age=21;meeting=14}
 if(preview==='share'){bike=reader=chat=17.9;age=18;meeting=12}
 if(preview==='friends'){chat=4.35}
 if(preview==='chat'||preview==='clap'){chat=7;meeting=1.45}
 if(preview==='static'){bike=reader=chat=age=14.2;meeting=8}
 function step(dt,p,speaking){
  age+=dt
  if(bike>=period&&reader>=period&&chat>=32){
   bike=reader=chat=meeting=0;visit++;plan(false)
  }
  const cycling=travel(true,bike,reading,trip)
  const ride=drive(cycling,travel(true,Math.min(period,bike+.43),reading,trip),p,dt,pace)
  const buyer=walk(travel(false,reader,reading),travel(false,Math.min(period,reader+.43),reading),p,dt,leisure)
  const arrived=dist(ride,stop)<.24&&dist(p,stop)>.65
  const delivery=trip==='delivery'
  const delivering=delivery&&bike>=4.7&&bike<=8.2&&arrived
  const handoff=dist(buyer,till)<.24&&dist(p,till)>.63&&reader>=11.2&&reader<14.7
  const waiting=reader>=5.9&&reader<6.1&&bike<6.5
  const stalled=reader>=10.13&&reader<=13.54&&(dist(p,till)<.64||reader>=11.2&&!handoff)
  const blocked=delivery&&bike>=3.71&&bike<6.3&&(dist(p,stop)<.66||bike>=4.7&&!arrived)
  const rate=trip==='express'?3.2:trip==='wave'?2.1:1
  // A visitor may stay at the counter indefinitely. Let the queue wait
  // beside them instead of running the sale through their avatar.
  const bikeTime=bike,paperTime=reader
  if(!blocked&&!(speaking==='nil'&&ride.speed<.32)){
   bike=Math.min(period,bike+dt*ride.rate*(bike>=4.7&&bike<8.2?rate:1))
  }
  if(!waiting&&!stalled&&!(speaking==='pau'&&reader>18)){
   const linger=reader>=13.6&&reader<14.7?(reading==='browse'?.41:reading==='brief'?1.6:1):1
   reader=Math.min(period,reader+dt*buyer.rate*linger)
  }
  const shared=atClub&&reading==='share'
  const approaching=cue(chat,arrival,arrival+4.9,departure,departure+4.9)
  const together=shared?cue(paperTime,17.4,20.2,24.7,26.6):0
  const spot={x:mix(entrance.x,mix(corner.x,join.x,together),approaching),
   z:mix(entrance.z,mix(corner.z,join.z,together),approaching)}
  const toward=chat<departure?Math.PI:0
  // When the pavement is full, let the newspaper reader keep their space.
  if(together&&dist(spot,buyer)<.79)spot.x=buyer.x-.79
  const visitor=guest({...spot,yaw:mix(toward,shared&&together>.5?.56:-.54,approaching)},
   approaching<1&&chat>arrival?{x:spot.x,z:spot.z+(chat<departure?-.36:.36)}:null,p,dt,1)
  const between=(a,b)=>dist(p,{x:(a.x+b.x)/2,z:(a.z+b.z)/2})<.55
  const close=dist(regular,visitor)<1.21&&approaching>.99&&!between(regular,visitor)
  // After the welcome, something in the street catches one supporter's
  // attention. Their companion follows a moment later, then turns back.
  if(meeting>after){
   after=meeting+5+random()*5
   interest=age
   secondLook=.4+random()*.57
  }
  const watch=delay=>interest&&close&&!together?cue(age-interest-delay,0,.44,1.37,2.05):0
  const notice=watch(0),follow=watch(secondLook)
  if(close)meeting+=dt
  if(speaking!=='marc'&&(!shared||chat<departure-.2||paperTime>24.65))chat+=dt*visitor.rate
  const nearby=dist(regular,p),seen=hello(dt,nearby)
  const shop=welcome(dt,dist(vendor,p))
  const five=greeting==='five'&&close?cue(meeting,.48,1.34,1.67,2.4):0
  const answer=greeting==='five'&&close?cue(meeting,.48+reply*.65,1.34,1.67,2.52):0
  const showing=between(buyer,visitor)?0:together*ease(1.45-dist(buyer,visitor),0,.54)
  const wave=cue(chat,arrival+2.7,arrival+3.56,arrival+4,arrival+4.8)
  const talking=close&&meeting>2.55?cue(meeting,2.56,3.14,7.1,7.55):0
  const glance=close?cue(meeting,2.8,3.55,5.29,6.04):0
  const agree=close?cue(meeting,3.6+reply,4.24+reply,5.12+reply,5.65+reply):0
  const cheer=upbeat&&greeting!=='talk'&&close&&!showing?cue(meeting,2.7,3.42,5.95,6.78):0
  const lift=upbeat?Math.max(cheer,seen*(1-five),news.win?wave:0):0
  // A quick goodbye as the guest turns away. Leave space for a shared read.
  const bye=cue(chat,departure-.15,departure+.57,departure+1.03,departure+1.87)*(1-together)
  const byeBack=cue(chat,departure+reply,departure+.94+reply,departure+1.23+reply,departure+1.98+reply)*(1-together)
  const point=greeting==='talk'?glance:0
  return {age,visit,trip,nextTrip,blocked,reading,greeting,bikeTime,paperTime,ride,buyer,visitor,delivering,delivery,
   handoff,waiting,stalled,arrived,five,answer,showing,nearby,seen,shop,wave,talking,glance,agree,
   cheer,lift,point,reply,bye,byeBack,notice,follow,close,approaching,meeting,regular,vendor}
 }
 return step
}
