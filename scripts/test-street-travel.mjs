import assert from 'node:assert/strict'
import {avenue} from '../public/telegram/hall/avenue.js'
import {grounds} from '../public/telegram/hall/grounds.js'
import {barcelonaSeconds,castAt,cityTime,timetable,indoorSeconds} from '../public/telegram/hall/resident-travel.mjs'
import {crossing} from '../public/telegram/hall/resident-walk.js'
import {roomPath} from '../public/telegram/hall/resident-scenes.js'
import {styles,corners} from '../public/telegram/hall/resident-day.mjs'
import {createRoutes,dist} from '../public/telegram/hall/route.mjs'
import {readFileSync} from 'node:fs'

const districts=readFileSync(new URL('../components/telegram/city/calendar.ts',import.meta.url),'utf8').match(/export const districts:[^=]+=(\{[^}]+\})/)[1]
const ids=Object.values(JSON.parse(districts.replaceAll("'",'"'))).flat()
const {routes,spots}=avenue(ids.map(id=>({id})),'bar','day',()=>{})
const demo=readFileSync(new URL('./city-walk.html',import.meta.url),'utf8').split('async function journeys(){')[1].split('async function daily(){')[0]
const samples=[...demo.matchAll(/\['(\w+)','(\w+)','(\w+)',([-.\d]+),([-.\d]+)/g)]
assert.equal(samples.length,8)
const match=timetable({todayGame:true})
for(const [,id,from,to,x,z] of samples){
 assert.ok(routes.legal({x:+x,z:+z}),id+' preview starts inside a solid')
 assert.ok(match.trips.some(w=>w.id===id&&w.from===from&&w.to===to))
}
assert.equal(barcelonaSeconds(Date.parse('2026-12-16T11:59:18.500Z')),46758.5)
assert.equal(barcelonaSeconds(Date.parse('2026-07-16T10:59:18.500Z')),46758.5)
for(const room in corners){
 const world=grounds(room,[],[])
 const floor=createRoutes([...world.spots,{...world.entry,r:.73}])
 for(const side of [-1,1]){
  const path=roomPath(world,room,side)
  assert.ok(path)
  for(let i=0;i<=100;i++)assert.ok(floor.legal(path(i/100)),room+' indoor walk')
 }
}
let total=0
const rounds=['12:00','15:15','20:00'].map((time,i)=>{
 const game={kickoff:'2026-12-16T'+time+':00Z'},away=i%2===0
 const table=timetable({todayGame:true,away,game})
 const start=barcelonaSeconds(Date.parse(game.kickoff))
 for(const t of [start-1200,start,start+3600])for(const id of ['biel','marc'])assert.equal(castAt(table,t).places[id],away?'bar':'stadium')
 return table
})
for(const table of [...rounds,match,timetable({todayGame:true,away:true}),timetable({todayGame:false})]){
 const walkers=new Set()
 const visited=new Set()
 let last=0
 for(const w of table.trips){
  const {id,start,end,from,to}=w
  const label=id+' '+from+' → '+to
  const partner=table.trips.find(t=>t!==w&&t.start<=start&&start<t.end)
  if(partner){
   assert.ok(partner.pair&&w.pair&&partner.id==='biel'&&id==='marc'&&partner.to===to&&partner.from===from)
   assert.ok(end-partner.end>=1.58,label+' shared doorway')
  }else assert.ok(start>=last,label+' overlapping journeys')
  assert.ok(end<=w.until,label+' late arrival')
  last=end
  const before=castAt(table,start-.1),during=castAt(table,start),after=castAt(table,end)
  assert.equal(before.places[id],from)
  assert.equal(during.places[id],'walking')
  assert.deepEqual(during.walking,partner?[partner,w]:[w])
  assert.equal(after.places[id],to==='home'?undefined:to)
  if(from!=='avenue')assert.equal(before.indoors[from],w)
  if(to!=='avenue')assert.equal(after.indoors[to],w)
  for(const {rooms,places} of [before,during,after]){
   for(const room in corners){
    const here=Object.keys(places).filter(id=>places[id]===room)
    if(here.length>1)assert.deepEqual(here.sort(),rooms[room].ids.slice().sort())
   }
  }
  total++
  if(visited.has(label))continue
  visited.add(label)
  const sample=crossing(w,spots,routes)
  assert.ok(sample,label)
  assert.equal(sample(end),undefined)
  const doors=new Set()
 let reachedHandle=false
  let previous
  for(let t=start;t<end;t+=.04){
   const at=sample(t)
   assert.ok(Number.isFinite(at.yaw))
   if(at.door!=null){
    const p=spots[at.door]
    doors.add(p.id)
    assert.ok(Math.abs((at.x-p.x)*Math.cos(p.angle)-(at.z-p.z)*Math.sin(p.angle))<1e-5)
    if(at.reach>.94&&at.open<.05&&dist(at,p)<.58)reachedHandle=true
    if(dist(at,p)<.46&&at.visible)assert.ok(at.open>.9)
   }else assert.ok(routes.legal(at),label+' outside pavement')
   if(previous)assert.ok(dist(at,previous)<.078,label+' jumped')
   previous=at
  }
  if(to!=='avenue')assert.ok(reachedHandle,label+' did not pause at the handle')
  assert.deepEqual([...doors],[from,to].filter(p=>p!=='avenue'))
  if(doors.size===2)walkers.add(id)
 }
 assert.deepEqual([...walkers].sort(),Object.keys(styles).sort())
}
const trip=match.trips.find(w=>w.from==='kiosk'&&w.to==='bar'&&w.next)
const journey={seconds:trip.start-1},data={journey,calendar:{todayGame:true}}
const clock=cityTime(data)
assert.equal(clock(0).cast.places.quim,'kiosk')
assert.equal(clock(4).cast.places.quim,'walking')
assert.equal(clock(11,'quim').seconds,trip.start+3)
const anotherScene=cityTime(data)
assert.equal(anotherScene(0).seconds,trip.start+3)
const arrived=anotherScene(trip.end-trip.start-3+.01)
assert.equal(arrived.cast.places.quim,'bar')
assert.ok(arrived.cast.indoors.bar)
assert.equal(anotherScene(trip.end-trip.start-3+indoorSeconds+.05).cast.indoors.bar,undefined)
assert.deepEqual(cityTime({journey:{seconds:86399}})(1.25).seconds,.25)
console.log('PASS '+total+' journeys across six timetables, 7 residents, 8 previews, 16 indoor paths, doors, pause, handoff and midnight')
