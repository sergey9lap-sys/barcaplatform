import {supporterFactory} from './locals.js?v=224'
import {followPath} from './resident-travel.mjs?v=2'
import {ease} from './quarter-day.mjs?v=2'

const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
// A grey tabby crosses the cloister and springs onto its tiled orange-tree basin.
function tabby(t){
 const {group,ball,disk,scene,shadow,ivory,ink,height,stone}=t
 const fur=stone(0x917465),cat=group(scene,-10,height(-17),-16)
 const body=group(cat,0,.265,0)
 ball(body,fur,0,0,0,.105,.12,.259)
 for(let j=-2;j<=2;j++)ball(body,ink,0,.078,j*.064,.071,.047,.016)
 const head=group(body,0,.096,.196)
 ball(head,fur,0,0,0,.124,.112,.107)
 for(const s of [-1,1]){
  disk(head,fur,s*.079,.092,-.014,.06,.13,.004,5)
  ball(head,ivory,s*.029,-.035,.086,.047,.031,.027)
  ball(head,ink,s*.055,.017,.095,.014,.021,.013)
 }
 const feet=[-1,1].flatMap(d=>[-1,1].map(s=>{
  const leg=group(cat,s*.072,.269,d*.157)
  ball(leg,fur,0,-.113,0,.036,.13,.043)
  ball(leg,ivory,0,-.239,.016,.042,.033,.051)
  return {d,s,leg}
 }))
 const tail=group(body,0,0,-.2)
 for(let i=0;i<7;i++)ball(tail,i%2?ink:fur,0,i*.052,-.06-.048*Math.sin(i*.72),.033,.054,.04)
 const contact=group(scene,-10,height(-17),-16)
 shadow(contact,0,0,.68,.94)
 return (p,time)=>{
  cat.visible=contact.visible=Math.hypot(p.x+10,p.z+16)<15
  if(!cat.visible)return
  const u=time%23,forward=u<13,tick=forward?u:19-u
  const walk=clamp(tick/4.6,0,1),jump=clamp((tick-4.6)/.69,0,1)
  const arc=4*jump*(1-jump),air=.73*jump+arc*.394
  cat.position.set(-10.68-2.26*(1-walk),height(-17)+air,-14.48-walk*.74-jump*1.35)
  // Local +Z is the nose. Face the tree while ascending.
  cat.rotation.y=1.817+1.325*ease(tick,4.02,4.65)+Math.PI*(ease(u,11.6,12.99)+ease(u,20,22))
  contact.position.set(cat.position.x,height(-17)+(jump>.83?.722:0),cat.position.z)
  body.rotation.x=(forward?-.43:.33)*arc
  tail.rotation.z=.37*Math.sin(time*2)
  head.rotation.y=.48*Math.sin(time*1.4)
  for(const {d,s,leg} of feet)leg.rotation.x=d*s*.56*Math.sin(tick*13)*Number(walk>0&&walk<1)+d*arc*.77
 }
}
function particles(t){
 const {scene,T,track,height,news}=t
 const win=news.mood==='win'
 const count=win?94:38
 const geo=new T.PlaneGeometry(.062,.121,2,4)
 if(!win){
  const v=geo.attributes.position
  for(let j=0;j<v.count;j++){
   const u=geo.attributes.uv.getY(j)
   v.setX(j,v.getX(j)*(.07+Math.sin(u*Math.PI)))
   v.setZ(j,j%3===1?.011:0)
  }
 }
 const mesh=new T.InstancedMesh(track(geo),track(new T.MeshBasicMaterial({side:T.DoubleSide})),count)
 scene.add(mesh);mesh.frustumCulled=false;track(mesh)
 const temp=new T.Object3D(),color=new T.Color()
 const litter=Array.from({length:count},()=>({x:0,z:0,vx:0,vz:0,lap:-1}))
 let last
 const sources=[[-10,-17.36],[1.8,-32],[-5.91,-38],[11,-34],[4.93,-56],[-1.27,-62]]
 if(win)sources.push([-2,-31.6],[2,-67],[2,-70])
 for(let i=0;i<count;i++)mesh.setColorAt(i,color.setHex((win?[0x2569f6,0xff3761,0xffdb58]:[0xd7a74c,0x709544,0xbc6e31])[i%3]))
 return (p,time,motion)=>{
  let n=0
  const dt=motion?clamp(time-(last??time),0,.08):0
  last=time
  if(motion)for(let i=0;i<count;i++){
   const [x,z]=sources[i%sources.length]
   if(Math.hypot(p.x-x,p.z-z)>14)continue
   const a=i*41.12+time*1.4,cycle=i*.317+time*(.091+.009*(i%7)),u=cycle%1
   const fall=win?u:Math.min(1,u/.51),air=1-ease(fall,.92,1)
   const gust=win?0:Math.sin(time*.79-x*.34+z*.22)
   const dx=x+Math.sin(i*23)*1.48+fall*1.13+.34*Math.cos(a)*air
   const dz=z+Math.cos(i*3)*1.03+.32*Math.sin(a)*air
   const leaf=litter[i]
   if(leaf.lap!==Math.floor(cycle)){
    leaf.lap=Math.floor(cycle);leaf.x=leaf.z=leaf.vx=leaf.vz=0
   }
   // Once grounded, drift with the gust and keep the displacement from
   // a passing shoe. Reversing direction cannot rewind the slide.
   if(!win&&fall===1){
    const x=dx+leaf.x-p.x,z=dz+leaf.z-p.z,d=Math.max(.04,Math.hypot(x,z))
    const kick=(1-ease(d,.09,.71))*6/d
    const drag=Math.exp(-dt*4.6)
    leaf.vx=drag*(leaf.vx+dt*(x*kick+.84*ease(gust,.53,1)))
    leaf.vz=drag*(leaf.vz+dt*z*kick)
    leaf.x+=leaf.vx*dt;leaf.z+=leaf.vz*dt
   }
   const skid=Math.min(1,Math.hypot(leaf.vx,leaf.vz))
   temp.position.set(dx+leaf.x,height(dz+leaf.z)+.025+(1-fall)*(win?6.9:3.13)+skid*.09,dz+leaf.z)
   temp.scale.setScalar(Math.min(1,u*13,(1-u)*15))
   temp.rotation.set(-Math.PI/2+air*Math.sin(a)*1.67+.46*skid,air*.61*Math.cos(a),i+skid+air*Math.sin(a*2));temp.updateMatrix()
   mesh.setMatrixAt(n++,temp.matrix)
  }
  mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=n>0
 }
}
export function barrio(t){
 const {lite,track,group,routes,scene,shadow,height,news,box,ball,wood,gold,ivory,ink}=t
 if(lite)return ()=>{}
 const cat=tabby(t),leaves=particles(t)
 const make=supporterFactory(track,true),crowd=[]
 const festive=['gather','win','kickoff'].includes(news.mood)
 function person(style){
  const g=group(scene,0,0,0),rig={}
  const pose=make(g,style,{rig})
  shadow(g,0,0,1.14,.64)
  g.visible=false
  return {g,pose,rig}
 }
 // A street musician sits on the existing chair. A second listener
 // taps along on match days. The chairs are inside a solid island.
 const music=[]
 for(const d of festive?[-1,1]:[-1]){
  const artist=person(d<0?'commuter':'pedestrian')
  const {g,rig}=artist
  g.position.set(11+d*.63,height(-35)+.54,-36.03)
  g.rotation.y=-d*.43
  if(d===-1){
   const guitar=group(rig.torso,0,.233,.255,-.08)
   guitar.rotation.z=.22
   ball(guitar,wood,-.146,0,0,.189,.187,.065)
   ball(guitar,gold,.028,0,0,.132,.127,.051)
   ball(guitar,ink,-.039,0,.052,.065,.065,.01)
   box(guitar,wood,.31,0,.01,.62,.066,.055)
   for(let i=-1;i<=1;i++)box(guitar,ivory,.2,i*.016,.071,.76,.004,.006)
  }
  music.push({d,...artist})
 }
 function lane(x,z,x2,z2,seed,duo=false,windows=null){
  const a={x,z},b={x:x2,z:z2}
  const sample=followPath(a,routes.route(a,b))
  if(!sample)return
  const length=sample(1).walked
  const actors=[person('commuter')]
  if(duo)actors.push(person('pedestrian'))
  crowd.push({sample,actors,length,seed,windows,clock:seed})
 }
 // Walk only on routes validated by the player navigation graph.
 lane(-7,-8,9,-8,3,true)
 lane(9,-26,-8,-26,5,true)
 lane(7,-44,-8,-44,2)
 // From the newspaper display to the replica shirts across the street.
 lane(-4.25,-37.47,.24,-37.45,1,false,[[-5.55,-38],[1.55,-38]])
 if(festive){
  lane(1.7,-51.6,2,-71,9,true)
  lane(3.7,-61,3.6,-54,2)
 }
 let last=0
 return (player,time,motion)=>{
  const dt=motion?Math.max(0,Math.min(.08,time-last)):0;last=time
  const age=motion?time:0
  cat(player,age);leaves(player,time,motion)
  for(const {g,d,rig,pose} of music){
   g.visible=Math.hypot(player.x-11,player.z+35)<15
   if(!g.visible)continue
   pose(age)
   rig.torso.position.y=.64
   rig.torso.rotation.x=.093
   rig.head.rotation.x=.11+.081*Math.sin(age*4)
   for(const {leg,shin,shoe} of rig.limbs){
    leg.position.y=.60;leg.rotation.x=-1.42;shin.rotation.x=1.39;shoe.rotation.x=.03
   }
   if(d<0){
    rig[1](.36,.33,.316);rig[-1](-.108,.24+.085*Math.sin(age*12),.31)
   }else for(const s of [-1,1])rig[s](s*(.09+.061*Math.cos(age*8)),.324,.37)
  }
  for(const lane of crowd){
   const {sample,actors,length,seed,windows}=lane
   const speed=(news.mood==='loss'?.78:festive?1.23:1.03)+seed*.013
   const pause=windows?5.8:3,half=length/speed+pause
   if(!actors.some(a=>a.g.visible&&a.waiting))lane.clock+=dt
   const phase=lane.clock%(2*half),reverse=phase>=half
   const elapsed=phase%half
   for(const [i,a] of actors.entries()){
    const {g,pose,rig}=a
    const f=clamp(elapsed*speed/length,0,1)
    const at=sample(reverse?1-f:f)
    g.visible=Math.hypot(at.x-player.x,at.z-player.z)<16
    if(!g.visible)continue
    const facing=at.yaw+(reverse?Math.PI:0)
    const shift=actors.length===2?(i?.48:-.48)*(reverse?-1:1):0
    const {point,moved}=t.traffic.place(a,at,facing,dt,shift)
    g.position.set(point.x,height(point.z),point.z)
    const stop=actors.length===2?ease(elapsed,half-3,half-2):0
    let yaw=turn(facing,at.yaw+(i?-1:1)*Math.PI/2,stop)
    const browse=windows?ease(elapsed,half-pause-.28,half-pause+.67):0
    if(browse){
     const [x,z]=windows[reverse?0:1]
     yaw=turn(facing,Math.atan2(x-point.x,z-point.z),browse)
    }
    g.rotation.y=a.yaw=a.yaw==null?yaw:turn(a.yaw,yaw,1-Math.exp(-dt*7))
    pose(age+seed,a.travel*Math.PI/.568,Math.min(1,moved/(dt||1)))
    if(browse){
     rig.torso.rotation.x+=.092*browse
     rig.head.rotation.x-=browse*(.12+.087*Math.sin(age*1.89))
     rig[1](.18,.63,.26,browse*ease(elapsed,half-4.5,half-3.2)*(1-ease(elapsed,half-1.5,half-.7)))
    }
    const hello=stop*Math.max(0,Math.sin((elapsed-half+2-i*.48)*2.45))
    rig.head.rotation.y+=Math.sin(age*.65+seed)*(i?.41:-.37)
    rig.head.rotation.x+=news.mood==='loss'?.32:hello*.16
    if(news.win&&!windows)for(const s of [-1,1])rig[s](s*.36,.83+.084*Math.sin(age*6),.14,.88)
    else rig[1](.31,.58,.42,hello)
   }
  }
 }
}
