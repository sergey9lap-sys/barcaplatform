import assert from 'node:assert/strict'
import {edition} from '../public/telegram/hall/quarter-day.mjs'
import {acoustics} from '../public/telegram/hall/street-audio.js'
import {gait} from '../public/telegram/hall/motion.mjs'

const p={x:0,z:0}
const left=acoustics(p,-4,0,0,10)
const right=acoustics(p,4,0,0,10)
assert.equal(left.pan,-right.pan)
assert.ok(left.pan<0 && right.pan>0)
assert.equal(left.volume,right.volume)
assert.ok(acoustics(p,0,-3,0,10).volume>left.volume)
assert.equal(acoustics(p,0,10,0,10).volume,0)
assert.ok(acoustics(p,4,0,Math.PI,10).pan<0)

const now=Date.UTC(2026,11,16,16)
function sample(hours,score,todayGame=true){
 const game={home:'Соперник',away:'Барселона',reviewed:true,
  kickoff:new Date(now+hours*3600000).toISOString(),status:score?'finished':'upcoming',
  homeScore:score?.[0],awayScore:score?.[1]}
 return edition({game,todayGame},now).mood
}
assert.equal(sample(24,null,false),'ordinary')
assert.equal(sample(3),'morning')
assert.equal(sample(1),'gather')
assert.equal(sample(0),'kickoff')
assert.equal(sample(-3,[0,1]),'win')
assert.equal(sample(-3,[1,1]),'draw')
assert.equal(sample(-3,[1,0]),'loss')
assert.equal(sample(-3,[null,1]),'ordinary')

for(const speed of [0,.3,.65,1]){
 let last
 for(let j=0;j<=1000;j++){
  const pose=gait(j/1000,1,speed)
  for(const n of Object.values(pose))assert.ok(Number.isFinite(n))
  if(last)assert.ok(Math.abs(pose.forward-last.forward)<.003)
  last=pose
 }
}
console.log('PASS spatial sound, seven match moods including away results, 4004 walk and sprint poses')
