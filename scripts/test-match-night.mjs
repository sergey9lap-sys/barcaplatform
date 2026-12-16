import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {openStore} from '../lib/telegram/runtime/store.mjs'
import {calendar} from '../components/telegram/city/calendar.ts'
import {dayPlan} from '../public/telegram/hall/resident-day.mjs'

import {scarfPins} from '../public/telegram/hall/scarf.mjs'
for(let frame=0;frame<=120;frame++){
 const lift=frame/120
 for(const release of [0,.25,.5,.75,1]){
  const pins=scarfPins(lift,release,frame/30)
  assert.ok(pins[0].x<pins[1].x)
  pins.forEach(({x,y,z},i)=>{
   const wrist=x+(i?.535*release:0)
   assert.ok(Math.hypot(wrist-(i?.249:-.249),y-.009-.456,z-.032)<=.526)
  })
 }
}
const now=Date.parse('2026-12-16T13:00:00Z')
const fixture={id:'away-night',home:'Гостиная',away:'Барселона',competition:'Тест',kickoff:new Date(now+3600000).toISOString(),status:'upcoming',reviewed:true,homeScore:null,awayScore:null,played:[],starting:[],pool:[],stats:{}}
const next={...fixture,id:'next',home:'Барселона',away:'Тест',kickoff:new Date(now+86400000).toISOString()}
const games=[next,{...fixture,id:'cancel',status:'cancelled'},{...fixture,id:'not-confirmed',reviewed:false},fixture]
const away=calendar(games,now)
assert.equal(away.game.id,fixture.id)
assert.equal(away.away,true)
assert.equal(dayPlan({hour:19,calendar:away}).rooms.bar.title,'Выезд у телевизора')
assert.equal(dayPlan({hour:19,calendar:calendar([next],now+86400000)}).rooms.stadium.title,'Встреча на трибуне')
assert.equal(calendar(games,now+3900000,next.id).game.id,fixture.id)
const final=calendar([next,{...fixture,status:'finished',homeScore:0,awayScore:1}],now+3*3600000)
assert.equal(final.win,true)
assert.equal(final.next.id,next.id)
assert.equal(calendar(games,now+5*3600000).game.id,next.id)
const s=openStore(':memory:',resolve('lib/telegram/seed'))
try {
 for (const id of ['a','b']) s.session({id,name:id})
 const act=(id,action,opts)=>s.hub.act(id,{action,...opts})
 const wish={on:true,item:'frame-ten'}
 act('a','wish',wish)
 act('a','wish',wish)
 assert.deepEqual(s.state('a').hub.wishes,[wish.item])
 assert.deepEqual(s.state('b').hub.wishes,[])
 act('a','wish',{...wish,on:false})
 assert.deepEqual(s.state('a').hub.wishes,[])
 for(const id of ['a','b'])act(id,'openHouse',{open:true})
 const code=s.state('a').hub.openCode
 const visit=()=>act('b','visit',{code})
 act('a','sharing',{on:true})
 assert.equal(visit().comparison,null)
 act('b','sharing',{on:true})
 const m={...fixture,kickoff:new Date(Date.now()+3600000).toISOString()}
 s.adminMatch('owner',m)
 for(const id of ['a','b'])s.submit(id,'prediction',m.id,{homeScore:0,awayScore:id==='a'?2:1})
 assert.equal(visit().comparison[0].count,0)
 s.session({id:'c',name:'c'})
 s.wardrobe.wager('c',m.id,{market:'outcome',outcome:'home',stake:1})
 const bet=()=>s.wardrobe.wager('a',m.id,{market:'outcome',outcome:'away',stake:100})
 const balance=()=>s.state('a').user.balance
 const start=balance()
 bet()
 assert.throws(bet)
 assert.equal(balance(),start-100)
 s.adminMatch('owner',{...m,status:'finished',kickoff:new Date(Date.now()-1000).toISOString(),homeScore:0,awayScore:1})
 s.settle('owner',m.id)
 assert.equal(s.state('c').latestSummaryMatch,m.id)
 assert.equal(s.journey.history('c').rows.find(row=>row.match.id===m.id)?.hasWager,true)
 const end=balance()
 assert.throws(()=>s.settle('owner',m.id))
 assert.equal(balance(),end)
 assert.ok(s.state('a').wagers.find(w=>w.match_id===m.id).payout>100)
 const view=visit()
 assert.equal(view.comparison[0].count,1)
 assert.equal(view.comparison[0].wins,1)
 for(const field of ['balance','predictions','wagers','wishes'])assert.equal(view[field],undefined)
 act('a','sharing',{on:false})
 assert.equal(visit().comparison,null)
 act('a','openHouse',{open:false})
 assert.throws(visit)
 console.log('PASS calendar, away/home gatherings, wishlist isolation, one 100-coin debit and payout, opt-in comparisons and revocation')
}finally{s.db.close()}
