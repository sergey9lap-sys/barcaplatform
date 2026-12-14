import assert from 'node:assert/strict'
import {avenue} from '../public/telegram/hall/avenue.js'
import {approach} from '../public/telegram/hall/route.mjs'
import {crossingEdges,gate,inStreet} from '../public/telegram/hall/street-plan.mjs'
import {streetPath} from '../public/telegram/hall/street-tap.mjs'

const world=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
const {guide,stations,spots,routes,rowEntry}=world
const starts=[...Array.from({length:8},(_,i)=>rowEntry(i)),...spots.map(approach),...stations.map(approach)]
let runs=0
for(const d of [-1,1]){
 const end=d<0?gate.steps:6.6
 for(const start of starts){
  const path=streetPath(routes,start,{x:start.x,z:start.z+d*3},null,d*70)
  assert(path.length>0)
  let previous=start
  for(const p of path){
   assert(routes.clear(previous,p))
   assert((p.z-previous.z)*d>=-.081)
   previous=p
  }
  for(const speed of [.034,.072,.094,.14,.15]){
   guide.reset()
   let p=start
   for(let n=0;n<3500&&Math.abs(p.z-end)>.22;n++){
    const q=guide.step(p,0,speed*d)
    assert(routes.clear(p,q),'step through a wall')
    assert(Math.hypot(q.x-p.x,q.z-p.z)<=speed+.00001)
    p=q
   }
   assert(Math.abs(p.z-end)<.24,JSON.stringify({start,p,d,speed}))
   runs++
  }
 }
}
// Pocket between the club entrance and the cafe table, looking toward the camera.
guide.reset()
let at={x:-5.55,z:-34.03}
for(let i=0;i<105;i++){
 const step=guide.step(at,0,.08)
 assert(routes.clear(at,step))
 assert(step.z>=-34.87)
 at=step
}
assert(at.z> -31)
// A change of input must release the existing detour immediately.
const s=stations[3],p={x:s.x,z:s.z-s.r-.34}
guide.reset()
const q=guide.step(p,0,.08)
assert(guide.guiding)
assert(guide.step(q,0,-.08).z<q.z)
for(const {from,to,z,dir} of crossingEdges()){
 const x=(from+to)/2
 assert(inStreet({x,z:z-dir*.01}))
 assert(!inStreet({x,z:z+dir*.01}))
}
console.log(runs,'continuous walks, 64 taps, turn cancellation and junction edges OK')
