import assert from 'node:assert/strict'
import {avenue} from '../public/telegram/hall/avenue.js'
import {gate,height,rowEntry,stops} from '../public/telegram/hall/street-plan.mjs'
import {streetPath} from '../public/telegram/hall/street-tap.mjs'
import {approach} from '../public/telegram/hall/route.mjs'

const {routes,stations,obstacles}=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
const start=rowEntry(7)
const inside=p=>Math.abs(p.z-gate.z)<gate.edge+.455
const safe=p=>{
 assert.ok(routes.legal(p),JSON.stringify(p))
 if(inside(p))assert.ok(Math.abs(p.x-gate.x)<gate.half-.455)
}
assert.equal(height(gate.z),3.48)
assert.ok(Math.abs(height(gate.rampEnd)-3.125)<1e-6)
assert.ok(routes.clear(start,stops.camp))
assert.ok(!routes.legal({x:gate.x,z:gate.steps-.01}))
for(const side of [-1,1]){
 const x=gate.x+side*.93
 const near={x,z:gate.z+1.5},far={x,z:gate.z-1.5}
 assert.ok(!routes.clear(near,far))
 for(const [p,q,d] of [[near,far,-1],[far,near,1]]){
  let at=p
  for(let j=0;j<32;j++){
   at=routes.slide(at,0,d*.15)
   safe(at);assert.ok(!inside(at))
  }
  const path=routes.route(p,q)
  assert.deepEqual(path.at(-1),q)
  let from=p
  for(const to of path){
   for(let n=0;n<=30;n++)safe({x:from.x+(to.x-from.x)*n/30,z:from.z+(to.z-from.z)*n/30})
   from=to
  }
 }
}
for(const [i,p] of stations.entries()){
 assert.ok(routes.legal(approach(p,i)))
 assert.ok(p.r>=[1.1,.88,1.18,.84,1,1.13,1.12,.87][i])
}
for(const p of obstacles)assert.equal(routes.legal(p),false)
let pos=start
for(let k=0;k<100;k++){
 const next=routes.slide(pos,0,-.148);safe(next);pos=next
}
assert.ok(pos.z< -74.2)
for(let k=0;k<100;k++){
 const next=routes.slide(pos,0,.148);safe(next);pos=next
}
assert.ok(pos.z> -60.8)
const path=streetPath(routes,start,null,{origin:{x:2,z:-52},direction:{x:0,z:-1}},-100)
assert.ok(path.at(-1).z<gate.z)
console.log('Gate, two-way clearance, stadium approach and',obstacles.length,'solid objects OK')
