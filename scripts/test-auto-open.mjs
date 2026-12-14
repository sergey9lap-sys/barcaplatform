import assert from 'node:assert/strict';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {notifications} from '../lib/telegram/runtime/notifications.mjs';
process.env.OWNER_TELEGRAM_ID='owner';
const s=openStore(':memory:','lib/telegram/seed');
s.session({id:'owner',name:'Owner'});
const m={id:'auto-check',home:'Барселона',away:'Сельта',competition:'Лига',venue:'Камп Ноу',kickoff:'2035-05-06T20:00:00Z',status:'upcoming',reviewed:false};
assert.equal(s.adminMatch('owner',m).reviewed,true);
s.db.prepare('UPDATE matches SET data=? WHERE id=?').run(JSON.stringify(m),m.id);
assert.equal(s.getMatch(m.id).reviewed,true);
for(const widget of [false,true]){
 let now=Date.parse('2035-05-06T09:59:00Z'),count=0;
 const send=async()=>({message_id:++count});
 const n=notifications(s,{now:()=>now,appUrl:'https://example.org/barca',send,deliver:widget?send:undefined});
 const id=widget?'12341':'12342';n.contact({id,name:'Test'});
 const due=()=>n.candidates().filter(x=>x.userId===id&&x.matchId===m.id);
 assert.equal(due().length,0);now+=60000;assert.equal(due().length,1);
 s.journey.settings(id,{afterMatch:true,beforeMatch:false});assert.equal(due().length,0);
 s.journey.settings(id,{afterMatch:true,beforeMatch:true});await n.tick();await n.tick();assert.equal(count,1);
}
s.submit('12341','prediction',m.id,{homeScore:2,awayScore:1});
s.adminMatch('owner',{...m,kickoff:'2020-01-01T12:00:00Z'});
assert.throws(()=>s.submit('12341','prediction',m.id,{homeScore:1,awayScore:1}),/начался/);
s.db.close();console.log('PASS auto publication, deadline, notifications, opt-out and deduplication');

