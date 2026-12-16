// Give the player, door crossings and timed deliveries priority. Free walkers
// choose a passing side once, then ease back to their own line after the pass.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function promenade(routes){
 const occupied=[]
 function begin(player){occupied.length=0;occupied.push(player)}
 function reserve(p){occupied.push(p)}
 function place(actor,base,yaw,dt,lane=0){
  const nx=Math.cos(yaw),nz=-Math.sin(yaw)
  const at=d=>({x:base.x+nx*d,z:base.z+nz*d})
  if(!actor.p||dist(actor.p,base)>2.35||!dt){
   const q=at(lane)
   actor.p=lane&&routes.clear(base,q)?q:base
   actor.offset=0;actor.side=0
  }
  const prev=actor.p
  let nearest=Infinity,obstacle
  const anchor=at(lane)
  for(const p of occupied){
   const forward=(p.z-anchor.z)*nx-(p.x-anchor.x)*nz
   const side=(p.x-anchor.x)*nx+(p.z-anchor.z)*nz
   const gap=Math.hypot(side*1.65,forward*(forward<0?1.42:.69))
   if(gap<nearest){nearest=gap;obstacle=side}
  }
  let amount=0
  if(nearest<1.48){
   const away=actor.side||(obstacle>=0?-1:1)
   for(const sign of [away,-away]){
    if(!routes.clear(base,at(lane+sign*.79)))continue
    actor.side=sign
    amount=sign*.83*clamp((1.48-nearest)/.86,0,1)
    break
   }
  }else if(nearest>1.72)actor.side=0
  actor.offset+=(amount-actor.offset)*(1-Math.exp(-dt*(amount?9:4.8)))
  let dest=at(lane+actor.offset)
  if(!routes.clear(base,dest))dest=base
  const k=Math.min(1,dt*2.05/(dist(prev,dest)||1))
  const trial=routes.slide(prev,(dest.x-prev.x)*k,(dest.z-prev.z)*k)
  // Do not cut a corner or walk through a companion when hemmed in.
  const blocked=occupied.some(o=>dist(o,trial)<.59&&dist(o,trial)<dist(o,prev))
  actor.p=blocked?prev:trial
  const moved=dist(prev,actor.p)
  actor.travel=(actor.travel||0)+moved
  actor.waiting=blocked
  reserve(actor.p)
  return {point:actor.p,moved,blocked}
 }
 return {begin,reserve,place}
}
