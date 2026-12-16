import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {periodStart,moscowDay} from '../lib/telegram/runtime/rewards.mjs';
const catalog=JSON.parse(readFileSync('lib/telegram/collection.json')),plan=JSON.parse(readFileSync('scripts/fixtures/collection-v6-roster.json')),bank=JSON.parse(readFileSync('lib/telegram/quiz.json'));
const active=catalog.kits.filter(k=>!k.archived);
assert.equal(active.length,151);
assert.equal(active.filter(k=>k.name==='Тренеры').length,12);
assert.equal(active.find(k=>k.id==='kit-guardiola').number,null);
assert.equal(new Set(active.map(k=>k.image)).size,active.length);
for(const k of active)assert.equal(readFileSync('public'+k.image).toString('ascii',8,12),'WEBP');
for(const dossier of JSON.parse(readFileSync('lib/telegram/album-dossiers.json')))assert.ok(active.some(k=>k.player===dossier.name.replace(', тренер','')),dossier.name);
assert.ok(active.some(k=>k.id==='kit-alex-campos'));assert.equal(new Set(active.map(k=>k.id)).size,active.length);assert.equal(catalog.tiers.length,12);
for(const id of JSON.parse(readFileSync('components/telegram/city/walking-sprites.json'))){
 const prefix=id==='kit-gavi'?'gavi':'walk-depth/'+id;
 for(const file of [prefix+'-front',prefix+'-back','walk-left/'+id,'walk-v3/'+id])assert.equal(readFileSync('public/city/'+file+'.webp').toString('ascii',8,12),'WEBP');
}
for(const p of plan.officialRoster)assert.ok(active.some(k=>k.player===p.name&&k.number===p.number&&k.level<=4),p.name);
assert.equal(active.find(k=>k.id==='kit-messi').level,12);
assert.equal(active.find(k=>k.id==='kit-lewandowski').level,8);
assert.equal(active.find(k=>k.id==='kit-cruyff').level,12);
assert.equal(active.find(k=>k.id==='kit-coach-cruyff').level,11);
assert.equal(active.filter(k=>k.image.includes('/matchday-v11/')).length,11);
for(let l=3;l<=12;l++){
 const count=active.filter(k=>k.level===l).length;
 if(l===8)assert.equal(count,17);
 else assert.ok(count>=10&&count<=16);
}
assert.equal(active.find(k=>k.id==='kit-cruyff').number,14);
assert.equal(catalog.backgrounds.length,10);assert.equal(catalog.backgrounds.filter(b=>b.level===1&&b.price===0).length,2);assert.equal(catalog.frames.length,11);
mkdirSync('tmp',{recursive:true});const file=resolve(mkdtempSync(resolve('tmp/collection-v6-')),'test.sqlite'),seed=resolve('lib/telegram/seed');
let store=openStore(file,seed);store.session({id:'v6',name:'QA'});let state=store.state('v6');
assert.equal(state.career.xp,5);assert.equal(state.owned.filter(x=>x.startsWith('kit-')).length,5);assert.equal(state.owned.filter(x=>x.startsWith('bg-')).length,2);assert.ok(state.owned.includes('frame-blaugrana'));assert.ok(state.achievements.every(a=>a.progress===0));assert.equal(state.quests.length,26);assert.equal(state.achievements.length,34);
assert.throws(()=>store.wardrobe.buy('v6','kit-messi'),/уровне 12/);assert.throws(()=>store.wardrobe.claim('v6','achievement:exact-score'),/условие/);
store.daily('v6');state=store.state('v6');let quest=state.quests.find(q=>q.kind==='visit'&&q.period==='day');assert.equal(quest.progress,1);store.wardrobe.claim('v6',quest.key);assert.equal(store.state('v6').career.xp,7);assert.throws(()=>store.wardrobe.claim('v6',quest.key),/уже/);
let quiz=store.state('v6').quiz;assert.equal(quiz.answer,undefined);const answer=bank.questions.find(q=>q.id===quiz.id).answer;
assert.throws(()=>store.wardrobe.answerQuiz('v6',{questionId:'stale',option:answer}),/сменился/);assert.throws(()=>store.wardrobe.answerQuiz('v6',{questionId:quiz.id,option:4}),/Выберите/);
store.wardrobe.answerQuiz('v6',{questionId:quiz.id,option:(answer+1)%4});quiz=store.state('v6').quiz;assert.equal(quiz.attempts,1);assert.equal(quiz.answer,undefined);const wallet=store.state('v6').user.balance;
store.wardrobe.answerQuiz('v6',{questionId:quiz.id,option:answer});state=store.state('v6');assert.equal(state.quiz.correct,true);assert.equal(state.user.balance,wallet+10);assert.equal(state.career.xp,12);assert.throws(()=>store.wardrobe.answerQuiz('v6',{questionId:quiz.id,option:answer}),/завершён/);
quest=state.quests.find(q=>q.kind==='quiz'&&q.period==='day');store.wardrobe.claim('v6',quest.key);assert.equal(store.state('v6').career.xp,17);
assert.equal(store.wardrobe.users('QA')[0].xp,17);
store.session({id:'wrong',name:'Wrong'});quiz=store.state('wrong').quiz;const wrong=(bank.questions.find(q=>q.id===quiz.id).answer+1)%4;for(let i=0;i<3;i++)store.wardrobe.answerQuiz('wrong',{questionId:quiz.id,option:wrong});assert.equal(store.state('wrong').quiz.closed,true);assert.equal(store.state('wrong').user.balance,100);assert.equal(store.state('wrong').career.xp,5);
const fixture=id=>({id,home:'Барселона',away:'Тест',competition:'Тест',venue:'Камп Ноу',kickoff:new Date(Date.now()+86400000).toISOString(),status:'upcoming',homeScore:null,awayScore:null,reviewed:true,played:[],starting:[],pool:[],stats:{}});
store.adminMatch('v6',fixture('v6-match'));store.submit('v6','prediction','v6-match',{homeScore:2,awayScore:0});assert.equal(store.state('v6').quests.find(q=>q.id==='daily-prediction').progress,1);
store.db.prepare("UPDATE ledger SET created=? WHERE user_id=? AND key=?").run(Date.now()-9*86400000,'v6','entry:v6-match:prediction');store.submit('v6','prediction','v6-match',{homeScore:3,awayScore:0});assert.equal(store.state('v6').quests.find(q=>q.id==='daily-prediction').progress,0);assert.equal(store.state('v6').achievements.find(a=>a.id==='prediction-1-v6').progress,1);
store.wardrobe.adminQuest('v6',{id:'custom-v6',title:'Месячный вопрос',kind:'quiz',period:'month',target:1,reward:9,xp:7});quest=store.state('v6').quests.find(q=>q.id==='custom-v6');store.wardrobe.claim('v6',quest.key);assert.equal(store.state('v6').career.xp,29); // first prediction +5, custom reward +7
assert.throws(()=>store.wardrobe.adminQuest('v6',{id:'bad',title:'Bad',kind:'quiz',period:'year',target:1,reward:9,xp:7}));
// Old owned tunnel and its selected state survive the new gate; no second debit.
store.db.prepare('INSERT INTO owned VALUES(?,?)').run('v6','bg-tunnel');store.db.prepare("UPDATE careers SET background='bg-tunnel' WHERE user_id='v6'").run();const balance=store.state('v6').user.balance;store.db.close();
store=openStore(file,seed);store.session({id:'v6',name:'QA'});store.wardrobe.buy('v6','bg-tunnel');assert.equal(store.state('v6').user.balance,balance);assert.equal(store.state('v6').career.background,'bg-tunnel');assert.equal(store.state('v6').career.xp,29);assert.equal(store.state('v6').quiz.correct,true);
// Exercise metric aggregation using explicit saved-action fixtures: two partial packs
// must not masquerade as two complete matches; individual grades count real players.
store.session({id:'packs',name:'Packs'});
const record=(match,kind,data)=>{store.db.prepare('INSERT INTO entries VALUES(?,?,?,?,?)').run('packs',match,kind,JSON.stringify(data),Date.now());store.db.prepare('INSERT INTO ledger(user_id,key,delta,note,created) VALUES(?,?,?,?,?)').run('packs','entry:'+match+':'+(kind==='grade'?'rating':kind),5,'QA first saved action',Date.now());};
for(const id of ['pack1','pack2']){store.adminMatch('v6',fixture(id));record(id,'prediction',{homeScore:1,awayScore:0});record(id,'lineup',{ids:['p1']});}
assert.equal(store.state('packs').quests.find(q=>q.id==='weekly-pack-v6').progress,2);
record('pack1','fantasy',{ids:['a','b','c']});assert.equal(store.state('packs').quests.find(q=>q.id==='weekly-pack-v6').progress,5);
record('pack2','fantasy',{ids:['a','b','c']});assert.equal(store.state('packs').quests.find(q=>q.id==='weekly-pack-v6').progress,6);
record('pack1','grade',{grades:{a:4,b:3.5,c:5,d:2,e:4}});assert.equal(store.state('packs').quests.find(q=>q.id==='daily-grades-v6').progress,5);
// A genuine pre-v6 task schema is upgraded without changing historical claims.
const oldClaim=store.db.prepare('SELECT COUNT(*) n FROM collection_claims WHERE user_id=?').get('v6').n;
store.db.exec('ALTER TABLE collection_quests DROP COLUMN xp');store.db.close();store=openStore(file,seed);assert.equal(store.db.prepare('SELECT COUNT(*) n FROM collection_claims WHERE user_id=?').get('v6').n,oldClaim);assert.equal(store.state('v6').career.xp,29);assert.ok(store.state('v6').quests.find(q=>q.id==='daily-prediction').xp===3);
assert.equal(moscowDay(Date.parse('2026-10-31T21:00:00Z')),'2026-11-01');assert.equal(new Date(periodStart('month',Date.parse('2026-10-31T21:00:00Z'))).toISOString(),'2026-10-31T21:00:00.000Z');assert.equal(new Date(periodStart('week',Date.parse('2026-11-01T21:00:00Z'))).toISOString(),'2026-11-01T21:00:00.000Z');
store.session({id:'coach',name:'Coach'});
store.db.prepare('INSERT INTO owned VALUES(?,?)').run('coach','kit-guardiola');
const money=store.state('coach').user.balance;
store.wardrobe.buy('coach','kit-guardiola');
assert.equal(store.state('coach').career.kit,'kit-guardiola');
assert.equal(store.state('coach').user.balance,money);
assert.throws(()=>store.wardrobe.buy('coach','kit-flick'),/уровне 7/);
store.db.close();console.log('PASS v8: 151 identities, official27, 12 tiers, 2 starter scenes, 11 frames, quests26/achievements34, real first actions, quiz attempts and no answer leak, one-time coin+XP, legacy owned persistence, no edit farming, admin XP and month boundaries');
