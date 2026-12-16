import {strips} from './street-plan.mjs?v=5'

// Background houses must clear the *outermost* edge, including side streets.
const outer=Math.max(...strips.flatMap(([, ,...lanes])=>lanes.flatMap(([x,w,y=x,r=w])=>[Math.abs(x)+w,Math.abs(y)+r])))
export const skylineX=(center,side,k)=>side*(outer+2.2+Math.abs(center)*.35+2.45*k)

// Trace a boom through the openings behind the walker. In each strip the
// lane edges and ray are linear, so checking both ends covers the segment.
// Reserve more space around the lens than the avatar near an exposed corner.
const corridors=strips.filter(([a,b])=>a> -53).reverse()
function reach(p,slope,limit,soft){
 for(const [a,b,...lanes] of corridors){
  if(a<=p.z||b>=p.z+limit)continue
  const near=Math.max(0,b-p.z),far=Math.min(limit,a-p.z)
  let best=0
  for(const [x,w,y=x,r=w] of lanes){
   const gradient=(x-y)/(a-b),widthRate=(w-r)/(a-b)
   const h=p.z+near-b
   const offset=p.x+slope*near-y-gradient*h
   const width=w>10?w+.05:r+widthRate*h-.18
   let room=limit-near
   for(const sign of [-1,1]){
    const gap=width-sign*offset,rate=sign*(slope-gradient)-widthRate
    if(gap<0){room=0;break}
    if(rate>0&&gap<rate*(far-near))room=Math.min(room,gap/rate)
    // Begin the dolly while the corner is still off to one side.
    if(soft&&w<10){
     const mouth=b===-5||b===-23||b===-41
     room=Math.min(room,Math.max(mouth?0:2.9,2.55*gap+Math.max(0,p.z-b)*2))
     // A diagonal ray can clip the far corner even with a clear near edge.
     if(rate>0)room=Math.min(room,far-near+2.8*Math.max(0,gap-rate*(far-near)))
    }
   }
   best=Math.max(best,room)
  }
  if(best===0)limit=Math.max(0,near-.24)
  else limit=Math.min(limit,near+best)
 }
 return limit
}

// Keep the spring in metres along the boom, independent of the yaw. A turn
// should not push the player closer just because the Z component changed.
export function streetBoom(){
 let angle=0,distance=0,ready=false,lastX,lastZ,vx=0,vz=0,velocity=0,yawRate=0
 return function fit(p,length,shift,dt,steady=false,orbit=0){
  if(ready&&dt>0){
   const k=1-Math.exp(-dt*11)
   vx+=((p.x-lastX)/dt-vx)*k
   vz+=((p.z-lastZ)/dt-vz)*k
  }
  lastX=p.x;lastZ=p.z
  // Limit prediction across a turn. Sample the swept segment as well
  // as the endpoint so a narrow corner cannot be skipped in one frame.
  const pace=Math.hypot(vx,vz)
  const sprint=Math.min(1,Math.max(0,(pace-2.74)/1.13))
  const horizon=Math.min(.69,2.21/Math.max(.01,pace))
  const maxIn=4.65+1.3*sprint
  const ahead={x:p.x+vx*horizon,z:p.z+vz*horizon}
  const near={x:(p.x+ahead.x)*.5,z:(p.z+ahead.z)*.5}
  function clear(q,a,soft){
   const c=Math.cos(a)
   return reach(q,Math.tan(a),length*c,soft)/c
  }
  const preferred=orbit+Math.atan(shift/length)
  let target=preferred,best=-Infinity
  // Look for a nearby angle that keeps the same framing around a corner.
  for(let j=-11;j<=12;j++){
   const a=j===12?preferred:j*.09
   const now=clear(p,a,true)
   const free=Math.min(now,clear(near,a,true)+.55,clear(ahead,a,true)+1.15)
   const value=free-7*(a-preferred)**2-2*(a-angle)**2-9*Math.max(0,3.6-free)
   if(value>best){best=value;target=a}
  }
  // Ease into a new heading rather than inheriting an instantaneous
  // velocity every time two candidate directions trade places.
  const turnCap=1.16+.25*sprint
  const desired=Math.max(-turnCap,Math.min(turnCap,(target-angle)*(4.3+1.1*sprint)))
  yawRate+=(desired-yawRate)*(1-Math.exp(-dt*10))
  const delta=ready?yawRate*dt:0
  if(!ready)yawRate=0
  const proposed=ready?angle+delta:target
  const goal=Math.min(clear(p,proposed,true),clear(near,proposed,true)+.42,clear(ahead,proposed,true)+.94)
  if(!ready){angle=target;distance=goal}
  const min=distance-dt*maxIn
  if(ready){
   for(let j=0;j<4;j++){
    if(clear(p,angle+delta/4,false)<min)break
    angle+=delta/4
   }
  }
  // A fast sideways step can take the entire boom past a jamb at
  // once. Leave braking distance for that edge before rotating past it.
  const braking={x:p.x+.19*vx,z:p.z+.19*vz}
  function buffer(point,allowance){
   const room=clear(point,angle,false)
   const cushion=Math.max(0,Math.min(1,(3-room)*.9))
   return Math.max(.65,room+allowance-(allowance+.37)*cushion*sprint)
  }
  const intended=Math.min(goal,clear(p,angle,true),buffer(braking,.19),buffer(near,.36),buffer(ahead,.77))
  const speed=Math.max(-maxIn,Math.min(1.68,(intended-distance)*(intended<distance?7.1+2*sprint:2.85)))
  velocity+=(speed-velocity)*(1-Math.exp(-dt*(speed<velocity?12+4*sprint:7)))
  distance+=velocity*dt
  // Absolute clearance takes precedence over inertia. Slide beside the
  // obstructing corner before falling back to a shorter radius.
  let limit=clear(p,angle,false)
  if(limit<min){
   const original=angle
   for(const sign of [1,-1]){
    for(let i=1;i<=5;i++){
     const a=original+sign*i*dt*.45
     if(Math.abs(a)>1.08)break
     const room=clear(p,a,false)
     if(room<=limit)continue
     angle=a;limit=room
     if(limit>=min)break
    }
    if(limit>=min)break
   }
  }
  if(distance>limit){distance=limit;velocity=Math.min(0,velocity)}
  ready=true
  const compression=Math.max(0,1-distance/length)
  const lift=(steady?.28:.43)*compression
  const yaw=angle+orbit*.08*(1-compression)
  const pitch=Math.atan2(1.48+lift+compression*.74,distance)
  return {dx:distance*Math.sin(angle),dz:distance*Math.cos(angle),lift,yaw,pitch,
   settling:Math.abs(distance-Math.min(intended,limit))>.008||Math.abs(velocity)>.01||Math.abs(angle-target)>.002||Math.abs(yawRate)>.005}
 }
}
