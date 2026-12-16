import assert from 'node:assert/strict'
import {streetStories} from '../public/telegram/hall/quarter-life.mjs'
import {avenue} from '../public/telegram/hall/avenue.js'

const {routes}=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const start=(n,preview,stage='gather',win=false)=>streetStories(routes,{stage,win},{random:seed(n),preview})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const street={x:-2,z:-29.47}
const till={x:.29,z:-30.27}
const entrance={x:-4.51,z:-30.52}
const dt=.05
function run(step,p,seconds){
 return Array.from({length:Math.round(seconds/dt)},()=>step(dt,p))
}

for(const [n,stage,win] of [[31,'gather',false],[82,'quiet',false],[22,'final',true],[115,'final',false]]){
 const advance=start(n,undefined,stage,win)
 const festive=stage==='gather'||win
 let prev
 const visits=[]
 for(const s of run(advance,street,290)){
  const frame=visits[s.visit]??={...s,actions:new Set()}
  for(const key of ['handoff','delivering','showing','five','answer','point','notice','follow','cheer']){
   if(s[key]>.92)frame.actions.add(key)
  }
  for(const key of ['ride','buyer','visitor']){
   const actor=s[key]
   assert.ok(routes.legal(actor)&&Number.isFinite(actor.yaw)&&Number.isFinite(actor.speed),key+' left the street')
   if(prev)assert.ok(dist(actor,prev[key])<dt*(key==='ride'?3.36:2.16),key+' jumped')
  }
  assert.ok(dist(s.ride,s.buyer)>1.1,'courier crossed the queue')
  assert.ok(dist(s.visitor,s.buyer)>.69)
  if(s.five||s.answer)assert.ok(s.close)
  if(s.answer)assert.ok(frame.actions.has('five')||s.five>0)
  if(s.showing)assert.equal(s.reading,'share')
  if(!festive)assert.ok(!s.five&&!s.lift&&!s.cheer)
  prev=s
 }
 visits.pop() // Partial final encounter.
 assert.ok(visits.length>=6)
 for(const key of ['trip','reading','greeting']){
  const size=key==='greeting'&&!festive?2:3
  for(let i=0;i<6;i+=size)assert.equal(new Set(visits.slice(i,i+size).map(v=>v[key])).size,size)
  for(let i=1;i<visits.length;i++)assert.notEqual(visits[i][key],visits[i-1][key])
 }
 for(const v of visits){
  assert.ok(v.actions.has('handoff'))
  assert.equal(v.actions.has('delivering'),v.trip==='delivery')
  assert.equal(v.actions.has('showing'),v.reading==='share')
  assert.equal(v.actions.has('answer'),v.greeting==='five')
  assert.equal(v.actions.has('point'),v.greeting==='talk')
 }
}
// Stop both sides of a transaction, then release without a restart.
for(const [preview,flag,event] of [[undefined,'blocked','delivering'],['paper','stalled','handoff']]){
 const next=start(5,preview)
 const held=run(next,till,16)
 assert.ok(held.at(-1)[flag]&&!held.some(s=>s[event]))
 assert.ok(held.some(s=>s.shop>.9))
 assert.ok(run(next,street,6).some(s=>s[event]))
}
const greet=start(18,'friends')
const interrupted=run(greet,entrance,6)
assert.ok(!interrupted.some(s=>s.five||s.answer))
assert.ok(interrupted.some(s=>s.seen>.99))
assert.ok(!interrupted.slice(-40).some(s=>s.seen))
const meeting=run(greet,street,6)
assert.ok(meeting.findIndex(s=>s.five>0)<meeting.findIndex(s=>s.answer>0))
assert.ok(meeting.some(s=>s.five===1&&s.answer===1))
assert.ok(run(greet,entrance,2).some(s=>s.seen>.9))
console.log('PASS four match states, shuffled encounters, traffic, interrupted handoffs and delayed replies')
