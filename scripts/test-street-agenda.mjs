import assert from 'node:assert/strict'
import {dayPlan,corners,styles} from '../public/telegram/hall/resident-day.mjs'
import {grounds} from '../public/telegram/hall/grounds.js'
import {acquaintance,neighbours} from '../public/telegram/hall/neighbours.mjs'
import {createRoutes,approach,dist} from '../public/telegram/hall/route.mjs'
const residents=Object.keys(neighbours)
assert.deepEqual(Object.keys(styles).sort(),residents.sort())
const visits=new Map(residents.map(id=>[id,new Set()]))
const episodes=new Set()
for(const todayGame of [true,false])for(let hour=0;hour<24;hour++){
 const plan=dayPlan({calendar:{todayGame},hour})
 const seen=new Set()
 function add(id,where){
  assert.ok(!seen.has(id),id+' appears twice at '+hour)
  seen.add(id)
  visits.get(id).add(where)
 }
 plan.outside.forEach(id=>add(id,'avenue'))
 for(const {room,ids,title,lines} of Object.values(plan.rooms)){
  assert.equal(ids.length,2)
  assert.equal(lines.length,4)
  assert.ok(corners[room])
  ids.forEach(id=>add(id,room))
  episodes.add(title)
 }
 if(hour>=5&&hour<23)assert.equal(seen.size,7)
 if(hour>=1&&hour<5)assert.equal(seen.size,0)
 if(hour>=19&&hour<23)assert.equal(!!plan.rooms.stadium,todayGame)
 for(const group of [['quim','nil','pau'],['biel','marc']]){
  const n=group.filter(id=>plan.outside.includes(id)).length
  assert.ok(!n||n===group.length)
 }
}
for(const [id,rooms] of visits)assert.ok(rooms.size>=3,id+' must move between locations')
for(const [iso,slot] of [['2026-12-16T03:59:00Z',1],['2026-12-16T04:00:00Z',5],
 ['2026-07-01T03:00:00Z',5],['2026-07-01T17:00:00Z',19],['2026-12-16T23:50:00Z',23]]){
 assert.equal(dayPlan({now:Date.parse(iso)}).slot,slot)
}
for(const [room,[x,z]] of Object.entries(corners)){
 const {spots,entry}=grounds(room,[],[])
 const {legal,route}=createRoutes(spots)
 const stops=spots.map(approach)
 for(const point of stops)assert.ok(route(entry,point).length)
 for(const side of [-1,1])for(let j=0;j<=20;j++)for(let k=0;k<=10;k++){
  const p={x:x+side*(.665+.315*j/20),z:z+.095*side-.12*(1-j/20)-.065*k}
  assert.ok(legal(p),room+' prop collision')
  for(const stop of stops)assert.ok(dist(p,stop)>.72,room+' blocks a stop')
 }
}
const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
acquaintance('walk',storage)('quim').reply(1)
assert.equal(acquaintance('walk',storage)('quim').choice,1)
assert.equal(acquaintance('other',storage)('quim').known,false)
console.log('PASS 48 hourly rosters, Madrid winter/summer times, '+episodes.size+' pair scenes, '+Object.keys(corners).length+' room layouts')
