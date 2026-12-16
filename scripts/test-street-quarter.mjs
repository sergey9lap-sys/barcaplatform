import assert from 'node:assert/strict'
import {avenue} from '../public/telegram/hall/avenue.js'
import {approach} from '../public/telegram/hall/route.mjs'
import {counter,edition,period,travel} from '../public/telegram/hall/quarter-day.mjs'
const now=Date.UTC(2026,11,16,21,30)
const game={reviewed:true,home:'Барселона',away:'Сельта',status:'upcoming',kickoff:'2026-12-16T20:00:00Z'}
const news=(g,t=now)=>edition({game:g,todayGame:true},t)
assert.equal(edition({},now).stage,'quiet')
assert.equal(news({...game,reviewed:false}).stage,'quiet')
assert.equal(news({...game,status:'cancelled'}).stage,'quiet')
assert.equal(news(game,now-7200000).main,'23:00 МСК')
assert.equal(news({...game,homeScore:3,awayScore:1}).main,'ДЕНЬ МАТЧА')
const final={...game,status:'finished',homeScore:0,awayScore:2}
assert.equal(news({...final,homeScore:null}).stage,'quiet')
assert.equal(news(final,now-7200000).stage,'quiet')
assert.equal(news({...final,awayScore:0}).headline,'Ничья')
assert.equal(news(final).win,false)
assert.equal(news({...final,home:'Сельта',away:'Барселона'}).win,true)
assert.equal(edition({latest:final},now).main,'0 : 2')
assert.equal(edition({latest:final},now+8*3600000).stage,'quiet')
const {spots,routes}=avenue(Array.from({length:16},(_,id)=>({id})),0,'day',()=>{})
assert.ok(!routes.legal(counter))
for(const i of [8,9])assert.ok(routes.route({x:-2,z:-29.47},approach(spots[i],i)).length)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let last
for(let i=0;i<=period*100;i++){
 const t=i/100
 const poses=[true,false].map(cycle=>travel(cycle,t))
 for(const [j,p] of poses.entries()){
  assert.ok(Number.isFinite(p.yaw)&&Number.isFinite(p.speed))
  assert.ok(routes.legal(p),'obstacle at '+t)
  if(last)assert.ok(distance(p,last[j])<.06,'jump at '+t)
 }
 assert.ok(distance(...poses)>1.1)
 last=poses
}
assert.equal(travel(true,6).speed,0)
assert.equal(travel(false,12).speed,0)
assert.equal(travel(false,21).speed,0)
console.log('PASS overnight issues, score validity, 7202 street positions, delivery and sale stops')
