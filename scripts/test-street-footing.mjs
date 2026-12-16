import assert from 'node:assert/strict'
import * as T from '../public/telegram/hall/three-170.js'
import {groundStep} from '../public/telegram/hall/ground-step.mjs'
import {gait} from '../public/telegram/hall/motion.mjs'
import {height} from '../public/telegram/hall/street-plan.mjs'
import {promenade} from '../public/telegram/hall/pedestrians.mjs'
import {avenue} from '../public/telegram/hall/avenue.js'
import {supporterFactory} from '../public/telegram/hall/locals.js'

const root=new T.Group()
function part(parent,x,y){
 const g=new T.Group();g.position.set(x,y,0);parent.add(g);return g
}
const body=part(root,0,0),legs=[-1,1].map(s=>part(body,.126*s,.85))
const knees=legs.map(g=>part(g,0,-.381)),feet=knees.map(g=>part(g,0,-.388))
const plant=groundStep(T,body,legs,knees,feet,height)
let checks=0
for(const z of [-9,-26,-43,-50,-65.4,-69])for(const yaw of [0,1.24,Math.PI/2,Math.PI,5.41]){
 root.position.set(0,height(z),z);root.rotation.y=yaw
 for(let i=0;i<100;i++){
  const f=i/100,poses=[gait(f,1),gait(f+.5,1)]
  body.position.set(.032*Math.sin(2*f*Math.PI),poses[0].down+poses[0].lift+.083-.85,-.018)
  body.rotation.set(.021,.10*Math.cos(f*2*Math.PI),.031)
  plant(root.position,yaw,0,1/60,1,poses,0,false)
  root.updateMatrixWorld(true)
  const j=i<50?0:1
  for(const dz of [-.065,.14]){
   const sole=feet[j].localToWorld(new T.Vector3(0,-.083,dz))
   assert.ok(Math.abs(sole.y-height(sole.z))<.001,'Floating sole '+[z,yaw,i,dz,sole.y,height(sole.z)])
   checks++
  }
 }
}
const lifted=[0,0]
root.position.set(0,0,0);body.rotation.set(0,0,0)
for(let i=0;i<60;i++){
 body.position.set(0,-.017,0)
 plant(root.position,0,i<19?.12:0,1/60,0,[gait(0,0),gait(.5,0)],0,false)
 const h=feet.map(g=>g.localToWorld(new T.Vector3(0,-.083,0)).y)
 assert.ok(Math.abs(Math.min(...h))<.001)
 for(let j=0;j<2;j++)lifted[j]=Math.max(lifted[j],h[j])
}
assert.ok(lifted.every(h=>h>.07))
const world=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
const traffic=promenade(world.routes)
const player={x:0,z:-8},walker={},peer={}
let visited=0
for(let i=0;i<400;i++){
 traffic.begin(player)
 const base={x:-3+i*.016,z:-8}
 const a=traffic.place(walker,base,Math.PI/2,1/60)
 const b=traffic.place(peer,{x:base.x+.02,z:-8.68},Math.PI/2,1/60)
 for(const {point,moved} of [a,b]){
  assert.ok(world.routes.legal(point))
  assert.ok(Math.hypot(point.x,point.z+8)>.58)
  assert.ok(moved<.035)
 }
 assert.ok(Math.hypot(a.point.x-b.point.x,a.point.z-b.point.z)>.58)
 if(a.point.x>2&&b.point.x>2)visited++
}
assert.ok(visited>0)
assert.ok(world.routes.route({x:-4.25,z:-37.47},{x:.24,z:-37.45}).length)
const rig={},person=new T.Group(),walk=supporterFactory(m=>m)(person,'pere',{rig,grips:true})
const cup=part(rig.torso,0,0),grasp=rig.bindCup(cup,1)
for(let i=0;i<=30;i++){
 const d=i/30
 walk(i*.03,0,0)
 cup.position.set(.044-.034*d,.301+.316*d+.029*Math.sin(Math.PI*d),.367-.084*d)
 cup.rotation.x=-.48*d
 grasp()
 const grip=cup.localToWorld(new T.Vector3(.138,-.013,-.04))
 const palm=rig.limbs[1].arm.children[0].localToWorld(new T.Vector3(0,-.255,0))
 assert.ok(grip.distanceTo(palm)<.001)
}
console.log('PASS',checks,'sole contacts, two pivot steps, pedestrian passing, shop route and 31 cup grips')
