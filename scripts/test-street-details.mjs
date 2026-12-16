import assert from 'node:assert/strict'
import * as T from '../public/telegram/hall/three-170.js'
import {supporterFactory} from '../public/telegram/hall/locals.js'
import {paperPose} from '../public/telegram/hall/quarter.js'
import {pigeon} from '../public/telegram/hall/pigeon.mjs'

const rig={},model=new T.Group()
const walk=supporterFactory(m=>m)(model,'reader',{rig,grips:true})
const issue=new T.Group(),pages=[new T.Group(),new T.Group()]
rig.torso.add(issue);issue.add(...pages)
const grips=pages.map((p,i)=>rig.bindPage(p,i?1:-1,.33,-.043))
let count=0
for(let j=0;j<=60;j++)for(const [show,reply,raise] of [[0,0,0],[1,0,0],[0,1,0],[0,0,1]]){
 const stride=j*.21
 walk(j/10,stride,1)
 paperPose(issue,pages,j/60,show,reply,raise,stride)
 for(const apply of grips)apply()
 model.updateMatrixWorld(true)
 for(const [i,{d,arm}] of rig.limbs.entries()){
  const grip=pages[i].children[0]
  const palm=grip.localToWorld(new T.Vector3(d*.042,-.012,-.053))
  const wrist=arm.children[0].localToWorld(new T.Vector3(0,-.255,0))
  assert.ok(palm.distanceTo(wrist)<.001,'Wrist lost the newspaper '+[j,i,show,reply,raise,palm.distanceTo(wrist)])
  count++
 }
}
for(const fps of [20,30,60,120])for(let i=0;i<6;i++){
 const step=pigeon(4.8,-8,i)
 const p={x:4.8,z:-8}
 let max=0,last=0,landed=false
 for(let f=0;f<fps*5;f++){
  // Walk backwards after takeoff. The bird must finish its flight.
  if(f===Math.round(fps*.6))p.x=-1
  const s=step(p,1/fps)
  assert.ok(Math.abs(s.lift-last)<10/fps)
  if(max>1&&s.lift===0)landed=true
  if(landed)assert.equal(s.lift,0)
  last=s.lift;max=Math.max(max,s.lift)
  assert.ok(s.lift>=0&&Number.isFinite(s.yaw)&&s.spread<=1)
  if(f===fps*5-1)assert.ok(Math.abs(s.x-4.8)>3&&s.spread===0)
 }
 assert.ok(landed)
 assert.equal(step(p,.02,false).lift,0)
}
console.log('PASS',count,'two-hand contacts and 24 independent pigeon flights')
