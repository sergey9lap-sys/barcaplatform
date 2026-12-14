// Local street traffic. Each figure stays in a clear band of the cross street.
export function passeig(t){
 const {scene,group,box,ball,disk,arch,ink,wood,stone,ivory,wine,azure,gold,height,shadow,lite}=t
 if(lite)return ()=>{}
 const skin=stone(0xce8554),denim=stone(0x35405b),grey=stone(0x8993a0)
 const actors=[]
 function passer(x,z,range,top,cycle=false){
  const g=group(scene,x,height(z),z)
  const rider=group(g,0,cycle?.14:0,0)
  shadow(g,0,0,cycle?2.3:1.36,1)
  const body=group(rider,0,.82,0)
  disk(body,top,0,.27,0,.196,.58,.241,9)
  disk(body,ivory,0,.53,0,.22,.06,.2,9)
  ball(body,skin,0,.77,0,.185,.222,.185)
  ball(body,cycle?gold:ink,-.025,.89,0,.202,.14,.19)
  box(body,top,.167,.89,0,.18,.03,.285)
  box(body,skin,.177,.74,0,.066,.062,.08)
  const arms=[],legs=[],wheels=[]
  for(const d of [-1,1]){
   const arm=group(body,0,.445,d*.217)
   disk(arm,top,0,-.076,0,.076,.23,.088,7)
   disk(arm,skin,0,-.31,0,.05,.276,.071,7)
   arms.push(arm)
   const leg=group(rider,0,0,d*.102)
   disk(leg,denim,0,-.175,0,.083,.43,.104,7)
   const shin=group(leg,0,-.39,0)
   disk(shin,denim,0,-.164,0,.056,.344,.087,7)
   ball(shin,ivory,.046,-.356,0,.135,.065,.076)
   legs.push({leg,shin,d})
  }
  if(cycle){
   for(const s of [-1,1]){
    const wheel=group(g,s*.53,.343,0)
    arch(wheel,ink,0,0,0,.311,.031,Math.PI*2)
    for(let k=0;k<3;k++)box(wheel,grey,0,0,0,.6,.012,.012).rotation.z=k*Math.PI/3
    wheels.push(wheel)
    box(g,ivory,s*.268,.39,0,.55,.046,.04).rotation.z=.18*s
    box(g,gold,s*.268,.62,0,.78,.048,.048).rotation.z=-.75*s
   }
   box(g,ink,.5,.78,0,.042,.91,.042).rotation.z=.09
   box(g,ink,.46,1.2,0,.046,.045,.52)
   box(g,ink,0,.92,0,.34,.06,.14)
   body.rotation.z=-.31
  }
  actors.push((p,time)=>{
   g.visible=p.z>z-5&&p.z<z+19&&Math.abs(p.x-x)<range+11
   if(!g.visible)return
   const phase=time*(cycle?.23:.28)+x
   const v=Math.cos(phase),at=x+range*Math.sin(phase)
   // Veer around a stationary or approaching visitor.
   const dz=z-p.z,avoid=Math.max(0,1-Math.hypot((at-p.x)*.43,dz)/1.3)
   const street=z+(dz>=0?1:-1)*avoid*avoid
   g.position.set(at,height(street),street)
   g.rotation.y=Math.atan2(Math.sin(phase)*.16,v)
   const stride=(at-x)*(cycle?4.1:5.2)
   body.position.y=.82+.024*Math.cos(2*stride)
   for(const [j,{leg,shin,d}] of legs.entries()){
    const f=d*Math.sin(stride),pedal=cycle?d*Math.cos(stride):0
    leg.position.y=body.position.y
    leg.rotation.z=cycle?.69+f*.35:.42*f
    shin.rotation.z=cycle?-1.16+.4*pedal:-.39*Math.max(0,d*Math.cos(stride))
    arms[j].rotation.z=cycle?1.03:-.4*f
   }
   for(const w of wheels)w.rotation.z=-at/.311
  })
 }
 passer(-2.3,-7.14,3.95,wine)
 passer(6,-25.15,5.65,azure,true)
 passer(-6.1,-43.14,4.12,ivory)
 for(const [x,z] of [[4.8,-8.6],[5.4,-8.2],[-4,-25.5],[-4.6,-25.8],[5,-44],[5.5,-44.3]]){
  const g=group(scene,x,height(z),z)
  shadow(g,0,0,.72,.48)
  ball(g,grey,0,.15,0,.19,.13,.13)
  ball(g,denim,.135,.275,0,.081,.096,.077)
  box(g,gold,.217,.27,0,.058,.035,.034)
  const wings=[-1,1].map(d=>ball(g,denim,-.05,.165,d*.104,.167,.056,.055))
  actors.push((p,time)=>{
   g.visible=p.z>=z-4&&p.z<z+13&&Math.abs(p.x-x)<10
   if(!g.visible)return
   const f=Math.max(0,1-Math.hypot(p.x-x,p.z-z)/2.6)
   g.position.y=height(z)+1.95*f+.085*Math.max(0,Math.sin(x+time*4))
   g.rotation.y=x+.55*Math.sin(time+x)
   wings.forEach((w,i)=>{w.rotation.x=(i?1:-1)*f*1.2*Math.sin(time*20)})
  })
 }
 return (p,time,motion)=>{for(const animate of actors)animate(p,motion?time:0)}
}
