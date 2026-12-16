import assert from 'node:assert/strict';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {matchWidgets} from '../lib/telegram/runtime/match-widgets.mjs';
import {resolve} from 'node:path';
import {deflateSync} from 'node:zlib';
import {mkdirSync,writeFileSync} from 'node:fs';
const store=openStore(':memory:',resolve('lib/telegram/seed'));const id='123456';store.session({id,name:'QA'});
const mid='flow-qa',m={id:mid,home:'Барселона',away:'Вильярреал',competition:'Ла Лига',venue:'Камп Ноу',kickoff:new Date(Date.now()+86400000).toISOString(),status:'upcoming',reviewed:true,homeScore:null,awayScore:null,played:[],starting:[],pool:[],stats:{}};store.adminMatch('qa',m);
let sent,answer;const widgets=matchWidgets(store,{appUrl:'https://space.lpsflow.ru/barca',api:async(method,data)=>{if(method==='sendWidget'){sent=data;return {message_id:1};}answer=JSON.parse(data.data);return true;}});
assert.ok(await widgets.send({userId:id,matchId:mid,kind:'before'},{chat_id:Number(id),reply_markup:{inline_keyboard:[]}}),'widget fits');
console.log('compressed',deflateSync(sent.html,{level:9}).length);mkdirSync('.impeccable/review/widget-flow',{recursive:true});writeFileSync('.impeccable/review/widget-flow/before.html',sent.html);
let v;const screens=[];
async function ask(c,expect=true){await widgets.answer({id:'q',from:{id:Number(id)},chat:{id:Number(id),type:'private'},message_id:1,data:c==='s'?'s':v.v+'|'+c});if(expect)assert.ok(!answer.error,JSON.stringify({c,answer}));if(!answer.error){v=answer;screens.push(v);assert.ok(Buffer.byteLength(JSON.stringify(v))<=1024);assert.ok(v.r.flat().filter(b=>b[2]).length<=1);}return answer;}
await ask('s');await ask('go:prediction');await ask('score:homeScore:1');await ask('save:prediction');assert.equal(JSON.parse(store.db.prepare("SELECT data FROM entries WHERE kind='prediction'").get().data).homeScore,1);
await ask('go:preview');await ask('go:lineup');const players=store.db.prepare('SELECT data FROM players ORDER BY id').all().map(r=>JSON.parse(r.data));
const chosen=[];
for(const [role,count] of [['GK',1],['DF',4],['MF',3],['FW',3]]){await ask('role:'+role);for(let n=0;n<count;n++){const b=v.r.flat().find(b=>b[1].startsWith('pick:')&&!b[0].startsWith('✓'));assert.ok(b);chosen.push(players[+b[1].split(':')[1]].id);await ask(b[1]);}}
await ask('go:preview');
for(const role of ['GK','DF']){const old=chosen.find(pid=>players.find(p=>p.id===pid)?.position===role);await ask('replace:'+players.findIndex(p=>p.id===old));const option=v.r.flat().find(b=>b[1].startsWith('pick:')&&!b[0].startsWith('✓')&&!b[3]);assert.ok(option);const pid=players[+option[1].split(':')[1]].id;await ask(option[1]);const draft=store.extras.draft(id,mid,'lineup').data;assert.equal(draft.ids.length,11);assert.ok(draft.ids.includes(pid)&&!draft.ids.includes(old));chosen[chosen.indexOf(old)]=pid;await ask('go:preview');}
await ask('save:lineup');await ask('go:fantasy');
for(const role of ['GK','MF','FW']){await ask('role:'+role);const available=v.r.flat().filter(b=>b[1].startsWith('pick:')&&!b[3]);available.sort((a,b)=>players[+a[1].split(':')[1]].fantasyCost-players[+b[1].split(':')[1]].fantasyCost);await ask(available[0][1]);}
await ask('go:fcaptain');await ask('save:fantasy');await ask('go:wager');await ask('leg:00');await ask('amount:9');await ask('quote');await ask('wager');assert.equal(store.db.prepare('SELECT stake FROM forecast_wagers').get().stake,9);
await ask('s');assert.match(v.l.join(),/Состав сохранён/);await ask('go:preview');await ask('field:0:0');assert.equal(v.nodes.length,11);await ask('go:preview');await ask('field:2:0');const defensive=v.nodes;await ask('field:2:1');await ask('field:2:2');assert.ok(v.nodes.filter((n,i)=>n[1]!==defensive[i][1]||n[2]!==defensive[i][2]).length>=8);await ask('go:preview');await ask('go:home');
const author=[...chosen];author[0]=players.find(p=>p.position==='GK'&&!chosen.includes(p.id)).id;store.db.prepare("INSERT OR REPLACE INTO author_picks(match_id,kind,data,published) VALUES(?,'lineup',?,?)").run(mid,JSON.stringify({ids:author,positions:{}}),Date.now());
await ask('go:compare');await ask('field:1:0');assert.equal(v.nodes.filter(n=>n[4]).length,10);await ask('field:1:1');assert.equal(v.nodes.filter(n=>!n[4]).length,1);await ask('go:compare');await ask('go:home');await ask('go:info');await ask('scene:4');await ask(v.r[0][1][1]);assert.ok(v.total!==undefined);await ask('go:home');
store.adminMatch('qa',{...m,status:'finished',kickoff:new Date(Date.now()-3600000).toISOString(),played:chosen,starting:chosen,homeScore:2,awayScore:1});
await ask('s');assert.equal(v.t,'Ваш итог матча');await ask('go:grade');await ask('grade:4');await ask('grade:4.5');await ask('go:review');await ask('save:grade');await ask('go:after');await ask('go:rank');for(let i=0;i<3;i++){await ask(v.r.flat().find(b=>b[1].startsWith('pick:')&&!b[0].startsWith('✓'))[1]);}
assert.equal(store.extras.draft(id,mid,'rating').data.quickIds.length,3);assert.equal(store.db.prepare("SELECT count(*) n FROM entries WHERE kind='rating'").get().n,0);
writeFileSync('.impeccable/review/widget-flow/screens.json',JSON.stringify(screens));console.log('flows passed',screens.length);store.db.close();
