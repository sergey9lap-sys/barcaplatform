import assert from 'node:assert/strict'
import * as T from '../public/telegram/hall/three-170.js'
import {avenue} from '../public/telegram/hall/avenue.js'
import {streetPath,streetEntrance} from '../public/telegram/hall/street-tap.mjs'
const world=avenue(Array.from({length:16},(_,i)=>({id:i})),0,'day',()=>{})
const {routes,height,spots,rowEntry}=world
import {panels} from '../public/telegram/hall/frontages.js'
import {approach} from '../public/telegram/hall/route.mjs'
const areas=spots.flatMap(({x,z,angle},i)=>panels.map(panel=>{
 const points=[]
 for(const u of [-1,1])for(const v of [-1,1]){
  const p=new T.Vector3(panel.w*u*.5,panel.h*v*.5,panel.z)
  p.applyAxisAngle(new T.Vector3(0,1,0),angle)
  points.push(p.add(new T.Vector3(x,height(z)+panel.y,z)))
 }
 return {x,z,i,points,sign:panel.sign}
}))
let hits=0,steps=0
for(const [width,h] of [[390,611],[360,532],[768,700]]){
 const rect={width,height:h}
 for(const area of areas)for(const offset of [1.44,0,-.85,3.3]){
  const pos={...rowEntry(area.i>>1),z:Math.min(6.5,area.z+offset)}
  const cam=new T.PerspectiveCamera(Math.max(51,Math.min(83,2*Math.atan(.529*h/width)*180/Math.PI)),width/h,.15,50)
  cam.position.set(pos.x,height(pos.z)+3.69,pos.z+7.87)
  cam.rotation.x=-.185;cam.updateMatrixWorld()
  const ndc=area.points.reduce((v,p)=>v.add(p),new T.Vector3()).multiplyScalar(.25).project(cam)
  const point={x:(ndc.x+1)*width/2,y:(1-ndc.y)*h/2}
  assert.equal(streetEntrance(areas,cam,rect,point,pos,()=>1),area.i)
  assert.equal(streetEntrance(areas,cam,rect,point,pos,()=>0),-1)
  const end=approach(spots[area.i],area.i)
  assert.deepEqual(routes.route(pos,end).at(-1),end)
  hits++
 }
}
for(const pos of [...Array.from({length:7},(_,k)=>rowEntry(k)),...Object.values(world.stops),{x:-2.17,z:-45.86}]){
 for(const dx of [-4,-2,-.5,0,.5,2,4])for(const dz of [1,2,4,6,9,13,25]){
  const path=streetPath(routes,pos,{x:pos.x+dx,z:pos.z-dz},null,-50)
  if(!dx)assert.ok(path.length,'centre blocked '+JSON.stringify({pos,dz}))
  let prev=pos
  for(const p of path){
   assert.ok(routes.clear(prev,p))
   assert.ok(p.z<=prev.z+.08,'unexpected reversal')
   prev=p
  }
  if(path.length)steps++
 }
}
const pos=rowEntry(5)
assert.ok(streetPath(routes,pos,{x:pos.x,z:pos.z+3},null,90).at(-1).z>pos.z)
console.log('Touch targets OK:',hits,'door and sign hits on 3 viewports,',steps,'forward walks, deliberate retreat')
