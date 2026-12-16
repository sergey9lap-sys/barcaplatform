import assert from 'node:assert/strict';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {welcome} from './telegram-bot.mjs';
const s=openStore(':memory:',resolve('lib/telegram/seed'));
const user=(id,referral)=>{s.session({id,name:'Участник '+id,referral});return s.state(id,true);};
const owner=user('owner'),code=owner.referral.code;
assert.equal(owner.career.level,1);assert.equal(owner.owned.filter(k=>k.startsWith('kit-')).length,5);
assert.throws(()=>s.wardrobe.buy('owner','kit-cruyff'),/уровне 12/);
assert.throws(()=>s.wardrobe.buy('owner','kit-lewandowski'),/уровне 8/);
assert.throws(()=>s.wardrobe.buy('owner','kit-coach-cruyff'),/уровне 11/);
s.wardrobe.buy('owner','kit-tunkara');assert.equal(s.state('owner').career.kit,'kit-tunkara');assert.equal(s.state('owner').user.balance,100);
const fixture=(id)=>({id,home:'Барселона',away:'Соперник',competition:'Тест',venue:'Камп Ноу',kickoff:new Date(Date.now()+86400000).toISOString(),status:'upcoming',homeScore:null,awayScore:null,reviewed:true,played:[],starting:[],pool:[],stats:{}});
const m=fixture('qa-collection');s.adminMatch('owner',m);
user('friend','r_'+code);assert.equal(s.state('owner').referral.pending,1);
s.submit('friend','prediction',m.id,{homeScore:2,awayScore:1});
let state=s.state('friend');const quest=state.quests.find(q=>q.id==='daily-prediction');assert.equal(quest.progress,1);
s.wardrobe.claim('friend',quest.key);assert.throws(()=>s.wardrobe.claim('friend',quest.key),/уже получена/);
s.submit('friend','prediction',m.id,{homeScore:2,awayScore:1});assert.equal(s.state('friend').quests.find(q=>q.id==='daily-prediction').progress,1);
s.wardrobe.wager('friend',m.id,{market:'exact',stake:25,homeScore:2,awayScore:1});
assert.throws(()=>s.wardrobe.wager('friend',m.id,{market:'outcome',stake:10,outcome:'home'}),/уже принята/);
assert.throws(()=>s.wardrobe.wager('owner',m.id,{market:'exact',stake:10,homeScore:2.2,awayScore:1}),/точный счёт/);
assert.equal(s.state('owner').user.balance,100);
s.adminMatch('owner',{...m,status:'finished',homeScore:2,awayScore:1});s.settle('owner',m.id);
state=s.state('friend');assert.equal(state.career.xp,53);assert.equal(state.wagers[0].payout,75);assert.equal(state.user.balance,215);assert.equal(s.state('owner').user.balance,150);assert.equal(s.state('owner').referral.active,1);
assert.throws(()=>s.settle('owner',m.id),/уже рассчитан/);assert.equal(s.state('friend').user.balance,215);
// Existing members cannot rebind to an inviter on another session.
user('owner','r_'+state.referral.code);assert.equal(s.db.prepare('SELECT COUNT(*) n FROM invitations WHERE invited=?').get('owner').n,0);
// Qualification and experience do not repeat on a second settled game.
const m2=fixture('qa-next');s.adminMatch('owner',m2);s.submit('friend','prediction',m2.id,{homeScore:0,awayScore:1});s.wardrobe.wager('owner',m2.id,{market:'outcome',stake:100,outcome:'away'});s.adminMatch('owner',{...m2,status:'cancelled'});s.settle('owner',m2.id);assert.equal(s.state('friend').career.xp,53);assert.equal(s.state('owner').user.balance,150);assert.equal(s.state('owner').referral.active,1);assert.equal(s.state('owner').wagers[0].payout,100);
// Level gates and coin debits are checked together; free gear is not a bypass.
const m3=fixture('qa-third');s.adminMatch('owner',m3);s.submit('friend','prediction',m3.id,{homeScore:1,awayScore:0});s.adminMatch('owner',{...m3,status:'finished',homeScore:1,awayScore:0});s.settle('owner',m3.id);assert.equal(s.state('friend').career.level,2);assert.throws(()=>s.wardrobe.buy('friend','kit-espart'),/уровне 3/);s.wardrobe.buy('friend','kit-farinas');assert.equal(s.state('friend').career.kit,'kit-farinas');const before=s.state('friend').user.balance;s.wardrobe.buy('friend','kit-farinas');assert.equal(s.state('friend').user.balance,before);
// Exact-score achievement grants once, with a unique ledger key.
s.wardrobe.claim('friend','achievement:exact-score');assert.throws(()=>s.wardrobe.claim('friend','achievement:exact-score'),/уже получена/);
// Administrative custom tasks are persistent and cannot mutate already-earned rules.
s.wardrobe.adminQuest('owner',{id:'qa-task',title:'Свой прогноз',kind:'prediction',period:'day',target:1,reward:7});assert.throws(()=>s.wardrobe.adminQuest('owner',{id:'qa-task',title:'Изменено',kind:'prediction',period:'day',target:1,reward:99}),/уже существует/);s.wardrobe.toggleQuest('owner','qa-task',false);assert.equal(s.state('friend').quests.some(q=>q.id==='qa-task'),false);
// All three active referrals open the generated frame, not just a copied link.
for(const id of ['friend2','friend3']){user(id,'r_'+code);const m=fixture('match-'+id);s.adminMatch('owner',m);s.submit(id,'prediction',m.id,{homeScore:1,awayScore:0});s.adminMatch('owner',{...m,status:'finished',homeScore:1,awayScore:0});s.settle('owner',m.id);}
assert.equal(s.state('owner').referral.active,3);s.wardrobe.buy('owner','frame-friends');assert.equal(s.state('owner').career.frame,'frame-friends');s.wardrobe.clearFrame('owner');assert.equal(s.state('owner').career.frame,'');
assert.equal(s.db.prepare('SELECT COUNT(*) n FROM users WHERE balance<0').get().n,0);
const giftKey='grant:'+randomUUID(),wallet=s.state('owner').user.balance;
assert.equal(s.wardrobe.grant('owner','owner',25,'Награда за конкурс',giftKey).added,true);
assert.equal(s.wardrobe.grant('owner','owner',25,'Награда за конкурс',giftKey).added,false);
assert.equal(s.state('owner').user.balance,wallet+25);
assert.throws(()=>s.wardrobe.grant('owner','owner',-5,'Нельзя списать', 'grant:'+randomUUID()),/1–1000/);
assert.match(welcome('https://example.com','r_'+code).reply_markup.inline_keyboard[0][0].web_app.url,/invite=r_/);
s.db.close();console.log('PASS: levels, 5 free images, purchases, 3 qualified referrals, exact wager, cancellation refund, settlement idempotency, rewards, custom tasks, frame equipment');
