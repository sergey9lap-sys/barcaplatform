import assert from 'node:assert/strict'
import {avenue} from '../public/telegram/hall/avenue.js'
import {stops,strips} from '../public/telegram/hall/street-plan.mjs'
import {streetBoom,skylineX} from '../public/telegram/hall/street-boom.mjs'

const {routes}=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
for(const center of [-1,1,4])for(const side of [-1,1])for(let k=0;k<6;k++){
 const x=skylineX(center,side,k)
 for(const [,,...lanes] of strips)for(const [u,w,v=u,r=w] of lanes){
  assert.ok(Math.min(Math.abs(x-u)-w,Math.abs(x-v)-r)>1.39,'Rooftop on the pavement')
 }
}
assert.equal(routes.clear({x:11,z:-8.55},{x:11,z:-12}),false)
const paths=[['cross0','east'],['east','cross1'],['cross0','cloister'],['cross1','patio'],
 ['cross1','west'],['cross2','camp'],['camp','cross0'],['east','cross0'],
 ['cloister','cross0'],['patio','cross1'],['west','cross1']]
let count=0
for(const orbit of [0,.53,-.53,.94,-.94,'turn'])for(const [a,b] of paths){
 const boom=streetBoom()
 let start=stops[a],prev
 const path=routes.route(start,stops[b])
 assert.ok(path.length)
 for(const dest of path){
  const n=Math.ceil(Math.hypot(dest.x-start.x,dest.z-start.z)*24)
  for(let i=0;i<=n;i++){
   const p={x:start.x+(dest.x-start.x)*i/n,z:start.z+(dest.z-start.z)*i/n}
   const rig=boom(p,7.87,0,1/60,false,orbit==='turn'?.53*Math.sin(count*.017):orbit)
   assert.ok(rig.dz>=0&&rig.dz<=7.87&&Number.isFinite(rig.pitch))
   if(prev)assert.ok(Math.hypot(rig.dx-prev.dx,rig.dz-prev.dz)<.5,'Lens jump '+a+' to '+b+' at '+JSON.stringify({p,orbit,rig,prev}))
   if(prev){
    const radial=Math.hypot(rig.dx,rig.dz)-Math.hypot(prev.dx,prev.dz)
    assert.ok(Math.abs(radial)<=.105,'Fast zoom '+a+' to '+b+' orbit '+orbit)
   }
   for(let j=1;j<=25;j++){
    const x=p.x+rig.dx*j/25,z=p.z+rig.dz*j/25
    if(z<=-53||z>6.6)continue
    const inside=strips.some(([u,v,...lanes])=>z<=u&&z>=v&&lanes.some(([l,w,r=l,h=w])=>{
     const f=(u-z)/(u-v)
     return Math.abs(x-l-(r-l)*f)<=w+(h-w)*f+.051
    }))
    assert.ok(inside,'Obstructed view at '+x+', '+z)
   }
   prev=rig;count++
  }
  start=dest
 }
}
// At sprint speed a single frame used to carry the lens past a jamb
// near the eastern arcade. Keep the zoom bounded even when looking away.
for(const fps of [30,60]){
 const fit=streetBoom()
 let start=stops.east,previous
 for(const dest of routes.route(start,stops.cross1)){
  const n=Math.ceil(Math.hypot(dest.x-start.x,dest.z-start.z)*fps/4.18)
  for(let i=0;i<=n;i++){
   const pos={x:start.x+(dest.x-start.x)*i/n,z:start.z+(dest.z-start.z)*i/n}
   const rig=fit(pos,7.87,0,1/fps,false,-.94)
   const distance=Math.hypot(rig.dx,rig.dz)
   if(previous!==undefined)assert.ok(Math.abs(previous-distance)*fps<6.3,'Sprint zoom at '+JSON.stringify(pos))
   previous=distance
  }
  start=dest
 }
}
console.log('PASS',paths.length,'routes,',count,'camera positions, sprint at 30/60 fps and skyline clearance')
