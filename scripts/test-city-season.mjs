import {debate} from '../lib/telegram/city-debate.mjs';
import assert from 'node:assert/strict';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {resolve} from 'node:path';
import {defaultPlan} from '../lib/telegram/transfer-model.mjs';
import {stops as corners,rowEntry,rowAt,height} from '../public/telegram/hall/street-plan.mjs';
import {avenue} from '../public/telegram/hall/avenue.js';
import {approach} from '../public/telegram/hall/route.mjs';
const s=openStore(':memory:',resolve('lib/telegram/seed'));
for(const id of ['visitor','host'])s.session({id,name:id});
const request=(cmd,values={},id='host')=>s.hub.act(id,{action:'city',cmd,...values});
assert.throws(()=>request('decor',{items:['scout-book','visit-pass','flag']}));
const snapshot=()=>[s.state('host').career.xp,s.state('host').user.balance];
const start=snapshot();
const key='season-01';
const fixture={...s.state('host').matches[0],id:key,status:'upcoming',kickoff:new Date(Date.now()+3600000).toISOString(),reviewed:true,starting:[],pool:[]};
const update=()=>s.db.prepare('INSERT OR REPLACE INTO matches VALUES(?,?)').run(key,JSON.stringify(fixture));
update();
assert.notEqual(request('read').seat,request('read',{},'visitor').seat);
request('capsule',{key,text:'Первая'});
assert.equal(request('capsule',{key,text:'Попытка переписать'}).letters[0].text,undefined);
assert.deepEqual(request('read',{},'visitor').letters,[]);
const [,one,two]=debate(fixture);request('vote',{key,player:one});
assert.equal(request('vote',{key,player:two}).votes[0].choice,one);
request('vote',{key,player:one},'visitor');
assert.equal(request('read').votes[0].counts[0].n,2);
fixture.status='finished';fixture.kickoff=new Date().toISOString();update();
assert.throws(()=>request('capsule',{key,text:'Поздно'}));
assert.throws(()=>request('vote',{key,player:'kounde'}));
assert.equal(request('read').letters[0].text,'Первая');
assert.throws(()=>request('tile',{key,color:'blue'}));
request('seat',{key});request('tile',{key,color:'blue'});
assert.equal(request('tile',{key,color:'gold'}).mosaic[0].mine,'blue');
assert.equal(request('seat',{key}).tickets.length,1);
fixture.status='cancelled';update();assert.throws(()=>request('seat',{key}));
for(const key of ['pol-bernabeu','atletic-5','atletic-15'])request('follow',{key});
assert.throws(()=>request('follow',{key:'atletic-12'}));
assert.throws(()=>request('decor',{items:['clock','flag','xyz']}));
assert.throws(()=>request('decor',{items:['scarf','seat','souvenir:pennant']}));
s.db.prepare('INSERT OR IGNORE INTO owned VALUES(?,?)').run('visitor','souvenir:pennant');
request('decor',{items:['scarf','seat','souvenir:pennant']},'visitor');
assert.throws(()=>request('decor',{items:['scarf','souvenir:pennant','souvenir:pennant']},'visitor'));
assert.deepEqual(request('decor',{items:['scout-book','visit-pass','flag']}).decor,['scout-book','visit-pass','flag']);
const items=['seat','clock','print'];request('decor',{items});
s.hub.act('host',{action:'openHouse',open:true});
const code=s.state('host').hub.openCode;
const guest=s.hub.act('visitor',{action:'visit',code});
assert.deepEqual(guest.decor,items);assert.equal(guest.letters,undefined);
s.hub.act('host',{action:'openHouse',open:false});assert.throws(()=>s.hub.act('visitor',{action:'visit',code}));
request('rumour',{key:'bastoni',yes:true});assert.equal(request('rumour',{key:'bastoni',yes:false}).forecasts[0].yes,true);
assert.throws(()=>request('plan'));
s.club.save('host',{kind:'transfers',slot:'plan-a',data:defaultPlan(),version:0});
request('plan');assert.equal(request('plan').plans.length,1);
assert.deepEqual(snapshot(),start);
const {spots,stations,routes}=avenue(Array.from({length:16},(_,i)=>({id:i})),0,'day',()=>{});
assert.equal(stations.length,8);
assert(height(-56)>height(-47)&&height(-47)>height(-41))
assert(!routes.clear({x:-10,z:-17},{x:3,z:-17}))
assert(!routes.clear({x:0,z:0},{x:0,z:-60}))
const stops=[...[...spots,...stations].map(approach),...Object.values(corners),...rowsOfEntries()];
function rowsOfEntries(){return Array.from({length:8},(_,i)=>rowEntry(i))}
for(const [i,p] of stations.entries()){
 const end=approach(p,i);
 assert.equal(rowAt(end.z),i);
 assert(routes.legal(end))
}
for(const start of stops)for(const end of stops){
 const path=routes.route(start,end);
 assert.deepEqual(path.at(-1),end,JSON.stringify({start,end}))
 path.forEach((p,j)=>assert(routes.clear(j?path[j-1]:start,p)))
}
for(const [i,p] of spots.entries()){
 const end=approach(p,i);
 assert(routes.legal(end));
 for(const start of rowsOfEntries())assert(routes.route(start,end).length)
}
s.db.close();console.log('City OK: '+stops.length**2+' door/object/side street routes, seats, predictions, privacy, display, shortlists, plans and balance');
