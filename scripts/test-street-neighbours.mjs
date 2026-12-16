import assert from 'node:assert/strict'
import {acquaintance,encounters,neighbours} from '../public/telegram/hall/neighbours.mjs'
import {avenue} from '../public/telegram/hall/avenue.js'
import {streetStories} from '../public/telegram/hall/quarter-life.mjs'

const db=new Map()
const storage={getItem:key=>db.get(key),setItem:(key,data)=>db.set(key,data)}
const persona=id=>acquaintance(id,storage)
assert.equal(Object.keys(neighbours).length,7)
for(const [id,person] of Object.entries(neighbours)){
 const meet=persona(11)
 const first=meet(id)
 assert.equal(first.known,false)
 assert.equal(first.text,person.intro)
 assert.equal(first.reply(99),undefined)
 assert.equal(first.reply(0),person.choices[0][1])
 assert.equal(first.reply(0),undefined)
 const second=persona(11)(id)
 assert.equal(second.known,true)
 assert.equal(second.choice,0)
 assert.equal(second.text,person.choices[0][2])
 assert.notEqual(second.options[0],first.options[0])
 assert.equal(persona(22)(id).known,false)
 if(person.choices.length>1){
  second.reply(1)
  assert.equal(persona(11)(id).choice,1)
 }else assert.ok(second.reply(0))
}
for(const value of db.values())assert.deepEqual(Object.keys(JSON.parse(value)),['count','choice'])
for(const bad of ['bad','null','{}','{"count":-4,"choice":0}','{"count":"200","choice":4}']){
 assert.equal(acquaintance(1,{getItem:()=>bad})('quim').known,false)
}
const blocked=acquaintance(34,{getItem(){throw Error()},setItem(){throw Error()}})
blocked('ona').reply(1)
assert.equal(blocked('ona').choice,1)
const events=encounters(persona(42))
const actor={id:'biel',radius:2,ready:true,distance:1.55,visible:true}
const friend={...actor,id:'marc',distance:1.86}
let time=0
function steps(n,walking=false){
 let s
 for(let i=0;i<n;i++)s=events.step([friend,actor],time+=.05,.05,walking)
 return s
}
assert.ok(!steps(20,true),'walking through must not introduce strangers')
assert.ok(!steps(9))
assert.equal(steps(4).id,'biel')
assert.equal(events.answer(1,time).choice,1)
assert.equal(events.answer(1,time),undefined)
assert.ok(!steps(340),'no spam while standing in a group')
actor.distance=5;friend.distance=6
steps(30)
actor.distance=1.55
const known=steps(14)
assert.equal(known.id,'biel')
assert.ok(known.known&&known.choice===1)
actor.visible=false;assert.ok(!steps(2))
const {routes}=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
const next=streetStories(routes,{stage:'gather'},{preview:'reader'})
const p={x:-2.21,z:-30.29}
for(let i=0;i<120;i++)assert.equal(next(.05,p,'pau').paperTime,21)
for(let i=0;i<160;i++)next(.05,p)
assert.ok(next(.05,p).paperTime>27)
console.log('PASS seven residents, answer changes, profile isolation, invalid or blocked storage, dwell, return and release')
