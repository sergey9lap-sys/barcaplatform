import assert from 'node:assert/strict';import {openStore} from '../lib/telegram/runtime/store.mjs';import {resolve} from 'node:path';
const s=openStore(':memory:',resolve('lib/telegram/seed'));s.session({id:'1001',name:'One'});s.session({id:'1002',name:'Two'});
const ps=s.db.prepare('SELECT data FROM players').all().map(r=>JSON.parse(r.data));const ids=['DF','MF','FW'].map(role=>ps.filter(p=>p.position===role).sort((a,b)=>a.fantasyCost-b.fantasyCost)[0].id);
const seed=(i,status='finished')=>{const m={id:'market-'+i,home:'Барселона',away:'Test',kickoff:new Date(Date.now()+(i+1)*86400000).toISOString(),status,settledAt:Date.now(),reviewed:true,stats:Object.fromEntries(ids.map(id=>[id,{minutes:90,rating:8}])),played:ids};s.db.prepare('INSERT OR REPLACE INTO matches VALUES(?,?)').run(m.id,JSON.stringify(m));return m;};
const start=seed(0),next=seed(1);const q=s.fantasy.quote('1001',start.id);assert.equal(q.capital,1000);assert.equal(q.prices[ids[0]],Math.round(ps.find(p=>p.id===ids[0]).fantasyCost*100/3));
s.db.prepare("INSERT INTO entries VALUES(?,?,'fantasy',?,?)").run('1001',start.id,JSON.stringify({ids,captain:ids[0]}),Date.now());
const coins=s.db.prepare('SELECT balance FROM users WHERE id=?').get('1001').balance;
s.fantasy.settle(start.id);const gain=s.fantasy.quote('1001',next.id);assert.equal(gain.capital,1099);assert.equal(s.fantasy.quote('1002',next.id).capital,1000);s.fantasy.settle(start.id);assert.equal(s.fantasy.quote('1001',next.id).capital,1099);
// Corrections replace the prior market result, not add a second one.
start.stats=Object.fromEntries(ids.map(id=>[id,{minutes:90,rating:6.1}]));s.db.prepare('UPDATE matches SET data=? WHERE id=?').run(JSON.stringify(start),start.id);s.fantasy.settle(start.id);assert.equal(s.fantasy.quote('1001',next.id).capital,961);
for(let i=1;i<=60;i++){const m=seed(i);s.db.prepare("INSERT INTO entries VALUES(?,?,'fantasy',?,?)").run('1001',m.id,JSON.stringify({ids,captain:ids[0]}),Date.now());s.fantasy.settle(m.id);}
const final=seed(61);const end=s.fantasy.quote('1001',final.id);assert.ok(end.capital<=1400);for(const p of ps){assert.ok(end.prices[p.id]<=Math.round(Math.round(p.fantasyCost*100/3)*1.4));assert.ok(end.prices[p.id]>=Math.round(Math.round(p.fantasyCost*100/3)*.6));}
assert.equal(s.db.prepare('SELECT balance FROM users WHERE id=?').get('1001').balance,coins);
const old=seed(-2);s.fantasy.settle(old.id);assert.equal(s.db.prepare('SELECT 1 FROM fantasy_market_rounds WHERE match_id=?').get(old.id),undefined);
const pending=seed(70,'upcoming');s.fantasy.settle(pending.id);assert.equal(s.db.prepare('SELECT 1 FROM fantasy_market_rounds WHERE match_id=?').get(pending.id),undefined);
// Explicitly absent player data cannot reduce a market price.
const missing=seed(71);missing.stats={};s.db.prepare('UPDATE matches SET data=? WHERE id=?').run(JSON.stringify(missing),missing.id);s.fantasy.settle(missing.id);const journal=JSON.parse(s.db.prepare('SELECT data FROM fantasy_market_rounds WHERE match_id=?').get(missing.id).data);assert.ok(Object.values(journal.changes).every(p=>p.delta===0));
console.log('PASS scaled prices, gains, losses, isolation, correction, idempotence, 60 rounds/caps, unchanged coins, no legacy gains');s.db.close();
