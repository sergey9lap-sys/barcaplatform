import {knittedScarf} from './scarf.mjs?v=2'
import {supporterFactory} from './locals.js?v=224'
import {streetTalk} from './neighbour-talk.js?v=224'
import {styles,corners} from './resident-day.mjs?v=3'
import {createRoutes} from './route.mjs?v=10'
import {cityTime,indoorSeconds,followPath} from './resident-travel.mjs?v=4'
import {neighbours} from './neighbours.mjs?v=224'
import {cue,ease} from './quarter-day.mjs?v=4'

const mix=(a,b,t)=>a+(b-a)*t
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const pi=Math.PI
export function roomPath(world,room,side){
 const [x,z]=corners[room]
 const from={x:side*.94,z:6.46},to={x:x+.8*side,z}
 // Leave room for the other guest and for a player at the spawn point.
 const map=createRoutes([...world.spots,{x:x-.8*side,z,r:.66},{...world.entry,r:.73}])
 return followPath(from,map.route(from,to))
}
export function residents(room,world,data,tools){
 if(tools.lite||!corners[room])return
 const tick=cityTime(data),talk=world.talk=streetTalk(tools.T,data.profile,true,{...data.story,club:room==="bar"})
 const scenes=new Map()
 let previous,active
 return (player,time,motion)=>{
  const {cast,seconds}=tick(time,talk.speaker)
  const trip=cast.indoors[room]
  if(previous!==cast){
   previous=cast
   const ids=Object.keys(cast.places).filter(id=>cast.places[id]===room)
   const meeting=cast.rooms[room]
   const sides=ids.map(id=>meeting?.ids[1]===id?1:-1)
   const episode=!trip&&meeting&&meeting.ids.every(id=>ids.includes(id))?meeting:
    ids.length?{ids,sides,kind:'waiting',title:'На минутку',lines:[]}:null
   const key=episode&&episode.title+'-'+episode.ids.join('-')+'-'+(episode.sides||'')
   if(key!==active?.key){
    active?.hide()
    talk.ambient=null
    if(key&&!scenes.has(key))scenes.set(key,{key,...stage(room,world,tools,talk,episode)})
    active=scenes.get(key)
   }
  }
  active?.update(player,time,motion,trip,seconds)
 }
}
function stage(room,world,tools,talk,episode){
 const {T,scene,track,shadow,box,disk,flat,paint,sign,blue,red,gold,ivory,wood}=tools
 const {kind,title,ids,lines}=episode
 const [cx,cz]=corners[room],make=supporterFactory(track)
 function group(parent){
  const g=new T.Group()
  parent.add(g)
  return g
 }
 const pair=ids.map((id,i)=>{
  const side=episode.sides?.[i]??(i?1:-1),body=group(scene),rig={}
  const pose=make(body,styles[id],{rig,grips:kind==='coffee'||i===0&&(kind==='paper'||kind==='sketch'||kind==='scarf')})
  shadow(body,0,0,.83,.57)
  const person=talk.add(id,body,1.84)
  person.detail=title
  body.position.set(cx+.73*side,0,cz)
  body.rotation.y=-side*.83
  return {id,person,body,pose,rig,side,stride:0,prop:group(rig.torso)}
 })
 // Pick one side on approach. Keep it until the player has passed so a
 // head-on walker cannot push a resident through a companion or a stall.
 const clear=(x,z)=>world.spots.every(p=>Math.hypot(x-p.x,z-p.z)>p.r+.03)
 function yieldToPlayer(actor,x,z,player){
  const dx=x-player.x,dz=z-player.z,dist=Math.hypot(dx,dz)
  if(dist>1.48)actor.escape=null
  if(dist<1.2&&!actor.escape){
   let score=-Infinity
   for(let j=0;j<12;j++){
    const a=j*pi/6,xx=.86*Math.sin(a),zz=.86*Math.cos(a)
    if((x+xx-cx)*actor.side<.35||!clear(x+xx,z+zz)||!clear(x+xx*.5,z+zz*.5))continue
    const merit=Math.abs(dx*zz-dz*xx)+.37*(dx*xx+dz*zz)+actor.side*xx*.17
    if(merit>score){actor.escape={xx,zz};score=merit}
   }
  }
  if(actor.escape){
   const k=1-ease(dist,.49,1.31),nx=x+actor.escape.xx*k,nz=z+actor.escape.zz*k
   if(clear(nx,nz))return [nx,nz]
  }
  return [x,z]
 }
 const [first]=pair
 const main=first.prop,holdPages=[]
 if(kind==='waiting'){
  for(const a of pair)a.path=roomPath(world,room,a.side)
 }else if(kind==='coffee'){
  for(const actor of pair){
   const {prop,side,rig}=actor
   disk(prop,ivory,0,0,0,.052,.137,.079,20)
   disk(prop,wood,0,.059,0,.074,.003,.074,20)
   disk(prop,red,0,-.013,0,.068,.021,.071,20)
   const handle=new T.Mesh(track(new T.TorusGeometry(.037,.009,6,16)),ivory)
   handle.position.set(-side*.094,.003,0)
   prop.add(handle)
   actor.grasp=rig.bindCup(prop,-side)
   actor.saucer=group(rig.torso)
   disk(actor.saucer,ivory,0,0,0,.093,.012,.119,22)
   disk(actor.saucer,red,0,-.009,0,.069,.01,.092,22)
  }
 }else if(kind==='scarf'){
  first.scarf=knittedScarf(tools,main,first.rig,blue,red,sign('BARÇA','#7a1735','#ffde88',99))
 }else if(kind==='bundle'){
  box(main,ivory,0,0,0,.4,.225,.31)
  box(main,red,0,0,0,.04,.239,.328)
  flat(main,sign('DIARI 1899'),0,.114,0,.38,.08).rotation.x=-pi/2
 }else{
  const sketch=kind==='sketch'
  const page=paint(384,288,c=>{
   c.fillStyle='#ffebc6';c.fillRect(0,0,384,288)
   c.fillStyle='#152749'
   if(room==='plaza'){
    c.fillStyle='#1a3053';c.fillRect(14,12,356,264)
    for(let a=0;a<4;a++)for(let b=0;b<3;b++){
     c.fillStyle=a===2&&b===1?'#f5b752':'#416187'
     c.fillRect(37+83*a,26+b*89,49,60)
    }
   }else if(sketch){
    c.lineWidth=9;c.strokeStyle='#172747'
    c.beginPath();c.arc(186,152,76,0,pi*2);c.stroke()
    c.fillStyle='#1c5191';c.beginPath();c.arc(186,121,91,pi,pi*2);c.fill()
    c.fillStyle='#f6b834';c.beginPath();c.arc(186,24,22,0,pi*2);c.fill()
    c.fillStyle='#152749';for(const x of [152,218])c.fillRect(x,146,13,19)
    c.beginPath();c.arc(186,166,30,.25,pi-.25);c.stroke()
    c.fillStyle='#a71a3a';c.fillRect(74,219,219,39)
   }else{
    c.font='bold 51px Georgia';c.fillText('Diari 1899',30,58)
    for(let j=0;j<6;j++){c.fillStyle=j%2?'#193f77':'#921735';c.fillRect(22+29*j,80,29,116)}
    c.fillStyle='#13213b';for(let j=0;j<11;j++)c.fillRect(219,81+16*j,131,7)
    for(let j=0;j<3;j++)c.fillRect(22,214+16*j,167,7)
   }
  })
  box(main,sketch?wood:ivory,0,0,0,.61,.455,.026)
  for(const d of [-1,1])holdPages.push(first.rig.bindPage(main,d,.305,-.046,.015))
  for(const s of [-1,1])flat(main,page,0,0,s*.015,.59,.436).rotation.y=s===1?0:pi
 }
 const captions=lines.map((text,i)=>{
  const id=ids[i%2]
  return {id,name:neighbours[id].name,detail:title,text}
 })
 let previous=0,clock=0,transfer=0
 const beat=4.15,cycle=beat*lines.length+11
 const parcel=kind==='bundle'
 // Keep the same copy in the recipient's hands after the exchange.
 if(parcel)scene.add(main)
 const target=new T.Vector3()
 function hold(actor,d,x,y,z,weight){
  if(weight<=0)return
  target.set(x,y,z)
  actor.rig.torso.worldToLocal(target)
  actor.rig[d](target.x,target.y,target.z,weight)
 }
 function hide(){
  for(const a of pair){
   a.body.visible=false
   a.body.position.set(cx+.8*a.side,0,cz)
   a.body.rotation.y=-a.side*.83
  }
  if(parcel)main.visible=false
  clock=transfer=0
 }
 return {hide,update(player,time,motion,trip,seconds){
  for(const a of pair)a.body.visible=true
  if(parcel)main.visible=true
  const dt=motion?Math.max(0,Math.min(.08,time-previous)):0
  previous=time
  // An interruption holds the shared action for both participants.
  if(!talk.speaker&&Math.hypot(player.x-cx,player.z-cz)>.9)clock+=dt
  const t=motion?clock%cycle:4.6,index=Math.floor(t/beat),u=t%beat
  const speaking=motion&&clock<beat*lines.length&&u>.22&&u<beat-.19&&index<lines.length
  const show=cue(t,1.1,3.65,11.4,14.7)
  const nod=cue(u,.62,.95,1.08,1.41)
  const lift=cue(t,4.7,6.6,11.7,13.6)
  const shared=cue(t,1.4,3.8,14.5,17.9)
  const close=Math.hypot(player.x-cx,player.z-cz)<.9
  const handing=parcel&&transfer>0&&transfer<1
  talk.ambient=speaking&&!close?captions[index]:null
  for(const [i,actor] of pair.entries()){
   const {body,rig,prop,side,pose,id}=actor
   const greeting=talk.signal(id)
   if(kind==='waiting'){
    const a=body.position
    actor.person.ready=trip?.id!==id
    if(trip?.id===id&&actor.path){
     const leaving=trip.from===room
     const along=leaving?trip.start-seconds:seconds-trip.end
     const p=actor.path(along/indoorSeconds)
     a.set(p.x,0,p.z)
     const yaw=p.yaw+(leaving?pi:0)
     body.rotation.y=actor.entered===trip?angle(body.rotation.y,yaw,Math.min(1,dt*10)):yaw
     actor.entered=trip
     pose(motion?time:0,(leaving?-1:1)*p.walked*pi/.568,motion?1:0)
     continue
    }
    const [x,z]=yieldToPlayer(actor,cx+side*.8,cz,player)
    const dx=x-a.x,dz=z-a.z,k=Math.min(1,dt*5)
    a.x+=dx*k;a.z+=dz*k
    actor.stride+=Math.hypot(dx,dz)*k*pi/.568
    body.rotation.y=angle(body.rotation.y,greeting?Math.atan2(player.x-a.x,player.z-a.z):.42,k)
    pose(motion?time:0,actor.stride,Math.min(1,Math.hypot(dx,dz)*k/(dt||1)))
    if(greeting)rig[1](.34,.79,.22,greeting.hello)
    continue
   }
   const listener=index%2!==i
   const emphasis=listener||!speaking||talk.speaker?0:cue(u,.16,.67,2.22,3.35)
   const separation=parcel&&(!close||handing)?.50+.3*(1-shared):close?.98:.88-.205*shared
   const x=cx+side*separation,z=cz+.095*side-.12*shared
   const a=body.position
   const [nx,nz]=handing?[x,z]:yieldToPlayer(actor,x,z,player)
   const step=Math.min(1,dt*5.3)
   const k=Math.min(step,1.82*dt/(Math.hypot(nx-a.x,nz-a.z)||1))
   const dx=(nx-a.x)*k,dz=(nz-a.z)*k
   const distance=Math.hypot(dx,dz)
   a.x+=dx;a.z+=dz
   actor.stride+=distance*pi/.568
   const target=parcel?-side*(.85+.72*shared):greeting?Math.atan2(player.x-a.x,player.z-a.z):-side*(.72+.22*shared)
   body.rotation.y=angle(body.rotation.y,target,step)
   pose(time*(motion?1:0)+i,actor.stride,dt?Math.min(1,distance/dt):0)
   rig.head.rotation.y+=greeting?(parcel?side*.47:0):-side*(.32+.17*shared)
   rig.head.rotation.x+=(listener?.19:-.07)*nod+.17*(greeting?.reply||0)
   rig.torso.rotation.x+=shared*(listener?.105:.055)
   const free=side
   rig[free](free*.35,.3+.19*emphasis,.37,emphasis)
   if(kind==='coffee'){
    const drink=cue(t,i?12:5,i?13:6,i?14:7,i?15:8)
    const tip=cue(t,i?12.83:5.83,i?13.32:6.32,i?13.89:6.89,i?14.2:7.2)
    const liftOff=ease(drink,0,.32)
    const x=-side*(.044-.034*drink),z=.367-.084*drink
    actor.saucer.position.set(-side*.044+side*.091*liftOff,.226-.024*liftOff,.367)
    rig[side](actor.saucer.position.x+.036*side,actor.saucer.position.y-.066,.345)
    prop.position.set(x,.301+.316*drink+.029*Math.sin(pi*drink),z)
    prop.rotation.x=-.48*tip
    actor.grasp()
    rig.head.rotation.y*=1-drink
    rig.head.rotation.x=mix(rig.head.rotation.x,.12-.19*tip,drink)
   }else if(parcel){
    rig.head.rotation.x+=.24*cue(clock,2,4,8,10)
   }else if(i===0){
    if(kind==='scarf'){
     first.scarf(greeting?0:lift,0,motion?t:0)
    }else{
     prop.position.set(.055*show,.305+.13*show,.366)
     prop.rotation.set(-.39+.18*show,.31*show,.04)
     for(const grasp of holdPages)grasp()
     rig.head.rotation.x+=.3*shared
    }
   }else if(kind==='scarf'){
    rig.head.rotation.x-=lift*.28
    const clap=cue(t,7,7.5,9.2,10.1)
    for(const d of [-1,1])rig[d](d*(.061+.11*(1+Math.cos(t*13))),.43,.4,clap)
   }else{
    rig.head.rotation.x+=.33*shared
    rig[-1](-.275,.405,.486,show)

   }
   if(greeting&&i&&!parcel&&kind!=='coffee')rig[free](free*.345,.785,.226,greeting.hello)
  }
  if(parcel){
   const a=pair[0].body.position,b=pair[1].body.position
   // Only start the handoff within reach. The giver keeps hold until
   // the receiver has both palms underneath the same bundle.
   if(!talk.speaker&&clock>=3.4&&(handing||(!close&&a.distanceTo(b)<1.09)))
    transfer=Math.min(1,transfer+dt/2.9)
   const pass=ease(transfer,0,1)
   const y=1.15+.085*Math.sin(pi*pass)
   const x=mix(a.x+.358,b.x-.358,pass),z=mix(a.z,b.z,pass)+.06
   main.position.set(x,y,z)
   for(let i=0;i<2;i++){
    const weight=i?ease(pass,.08,.42):1-ease(pass,.58,.92)
    const side=pair[i].side
    for(const d of [-1,1])hold(pair[i],d,x+side*.124,y-.155,z+d*side*.134,weight)
   }
  }
 }}
}
