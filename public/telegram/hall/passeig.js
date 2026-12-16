import {supporterFactory} from './locals.js?v=224'
import {pigeon} from './pigeon.mjs?v=1'
// Local street traffic. Each figure stays in a clear band of the cross street.
export function passeig(t){
 const {scene,group,box,ball,disk,arch,ink,wood,stone,ivory,wine,azure,gold,height,shadow,lite}=t
 if(lite)return ()=>{}
 const supporter=supporterFactory(t.track),denim=stone(0x35405b),grey=stone(0x8993a0)
 const actors=[]
 function passer(x,z,range,style){
  const g=group(scene,x,height(z),z)
  const rider=group(g,0,0,0)
  shadow(g,0,0,1.36,1)
  rider.rotation.y=Math.PI/2
  const rig={}
  const walk=supporter(rider,style,{rig})
  t.talk.add(style,g,2.18)
  let clock=0,last=0,turn=0
  const actor={}
  actors.push((p,time)=>{
   g.visible=t.outside.includes(style)&&p.z>z-5&&p.z<z+19&&Math.abs(p.x-x)<range+11
   if(!g.visible)return
   const social=t.talk.signal(style)
   const dt=Math.max(0,Math.min(.08,time-last));last=time
   const tempo=style==='pere'?.215:.286
   // Pere pauses at the end of his walk. Ona lingers to sketch.
   const phase=clock*tempo+x+(style==='pere'?1.9:1.04)
   const habit=style==='pere'?Math.max(0,-Math.sin(phase)*5-4):Math.max(0,Math.sin(phase)*6-5)
   const rate=social?0:1-.86*habit
   if(!actor.waiting)clock+=dt*rate
   const v=Math.cos(phase),at=x+range*Math.sin(phase)
   // Veer around a stationary or approaching visitor.
   const {point,moved}=t.traffic.place(actor,{x:at,z},v<0?-Math.PI/2:Math.PI/2,dt)
   const street=point.z
   g.position.set(point.x,height(street),street)
   const target=social?Math.atan2(p.x-point.x,p.z-street)-Math.PI/2:Math.atan2(Math.sin(phase)*.16,v)
   turn+=Math.atan2(Math.sin(target-turn),Math.cos(target-turn))*(dt?1-Math.exp(-dt*8):1)
   g.rotation.y=turn
   // Integrate distance in the direction of travel so return trips keep a forward gait.
   walk(time,actor.travel*Math.PI/.568,Math.min(1,moved/(dt||1)))
   const nod=social?.reply||0
   const hello=social?.hello||0
   if(style==='pere'){
    rig.torso.rotation.x+=.095
    rig.head.rotation.x+=.19*nod-.18*habit
    rig[1](.205,.972,.214,Math.max(social?.known?hello:0,nod))
    rig[-1](-.182,.31,.243,social?.known?0:hello)
   }else{
    rig.head.rotation.x+=.22*nod-.22*habit
    rig[-1](-.217,.147,.26)
    rig[1](.32+.086*Math.sin(time*8),.787,.249,Math.max(hello,nod))
    if(!social)rig[1](.223,.521,.4,habit)
   }
  })
 }
 passer(-2.3,-7.14,3.95,'pere')
 passer(-6.1,-43.14,4.12,'ona')
 const plum=stone(0x665075),teal=stone(0x23615d),feet=stone(0xb85b4c)
 const flock=[[4.8,-8.7],[5.55,-7.77],[-4,-26.45],[-4.85,-25.52],[5,-44.48],[5.76,-43.55]]
 for(const [j,[x,z]] of flock.entries()){
  const fly=pigeon(x,z,j),root=group(scene,x,height(z),z)
  const shade=group(root,0,0,0)
  shadow(shade,0,0,.69,.44)
  const body=group(root,0,.175,0)
  ball(body,grey,0,0,0,.179,.114,.106)
  ball(body,teal,.105,.063,0,.084,.104,.077)
  const head=group(body,.106,.063,0)
  ball(head,plum,.02,.04,0,.078,.076,.071)
  ball(head,denim,.04,.092,0,.076,.071,.067)
  box(head,gold,.124,.084,0,.071,.026,.029).rotation.z=-.15
  const tail=ball(body,denim,-.184,.003,0,.117,.027,.079)
  const wings=[],legs=[]
  for(const d of [-1,1]){
   ball(head,gold,.071,.102,d*.057,.016)
   ball(head,ink,.073,.102,d*.063,.011)
   const leg=group(body,0,-.081,d*.044)
   box(leg,feet,0,-.043,0,.016,.088,.016)
   box(leg,feet,.018,-.083,0,.061,.014,.021)
   legs.push(leg)
   const shoulder=group(body,.041,.042,d*.064)
   const wing=group(shoulder,0,0,0)
   ball(wing,grey,-.036,0,d*.104,.096,.037,.132)
   ball(wing,denim,-.076,-.004,d*.225,.073,.024,.119)
   ball(wing,ink,-.05,.019,d*.164,.085,.015,.016)
   wings.push({shoulder,wing,d})
  }
  let last
  actors.push((p,time,motion)=>{
   const dt=time-(last??time);last=time
   root.visible=p.z>=z-5&&p.z<z+15&&Math.abs(p.x-x)<15
   // Finish a takeoff even if the player runs out of sight.
   const s=fly(p,dt,motion)
   if(!root.visible)return
   const slope=(height(s.z+.1)-height(s.z-.1))*5
   root.position.set(s.x,height(s.z),s.z)
   shade.rotation.x=-Math.atan(slope)
   shade.scale.setScalar(1-.59*Math.min(1,s.lift/2))
   body.position.y=.175+s.lift-.01*s.peck
   body.rotation.set(s.bank,s.yaw,s.pitch-.48*s.peck,'YZX')
   head.rotation.z=-.91*s.peck-.52*s.pitch
   tail.rotation.z=-.12-.29*s.spread+.12*s.peck
   for(const leg of legs){
    leg.position.x=.081*Math.sin(body.rotation.z)*-1
    leg.rotation.z=-1.32*Math.min(1,s.lift*2)-body.rotation.z
   }
   for(const {shoulder,wing,d} of wings){
    shoulder.rotation.x=-d*s.flap
    wing.rotation.y=-d*(1.3-1.26*s.spread)
    wing.scale.z=.76+.24*s.spread
   }
  })
 }
 return (p,time,motion)=>{for(const animate of actors)animate(p,motion?time:0,motion)}
}
