import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {welcome} from './telegram-bot.mjs';
const db=openStore(':memory:',resolve('lib/telegram/seed')),realNow=Date.now;let now=realNow();Date.now=()=>now;
try{
 for(const id of ['owner','a','b','outsider'])db.session({id,name:id});
 const players=db.state('a').players,start=[players.find(p=>p.position==='GK').id,...players.filter(p=>p.position!=='GK').slice(0,10).map(p=>p.id)],sub=players.find(p=>!start.includes(p.id)).id;
 const m={id:'fan-test',home:'Барселона',away:'Алавес',competition:'Ла Лига',venue:'Камп Ноу',kickoff:new Date(now+3600000).toISOString(),status:'upcoming',reviewed:true,starting:[],played:[],stats:{},homeScore:null,awayScore:null};db.adminMatch('owner',m);
 const config={opponents:['Соперник А','Соперник Б'],moments:['Первый гол','Замена'],question:'Барса забьёт два?',options:['Да','Нет'],results:{}};
 db.fans.adminConfig('owner',m.id,config);
 db.fans.vote('a',m.id,'before',{firstGoal:start[1],firstSub:sub,threat:'Соперник А',tactic:'Контроль мяча',bold:'Да'});
 assert.throws(()=>db.fans.vote('a',m.id,'before',{firstGoal:'forged'}));
 assert.throws(()=>db.fans.adminConfig('owner',m.id,{...config,options:['Другое','Нет']}));
 assert.throws(()=>db.fans.vote('a',m.id,'after',{surprise:start[0]}));
 for(const id of ['a','b']){db.submit(id,'prediction',m.id,{homeScore:2,awayScore:0});db.submit(id,'lineup',m.id,{ids:start});}
 const trio=['GK','MF','FW'].map(pos=>players.filter(p=>p.position===pos&&p.active!==false).sort((a,b)=>a.fantasyCost-b.fantasyCost)[0].id);
 for(const id of ['a','b'])db.submit(id,'fantasy',m.id,{ids:trio,captain:id==='a'?trio[0]:trio[1]});
 const contest=db.fans.createDuel('a',m.id,'fantasy');db.fans.acceptDuel('b',contest.code);
 assert.equal(db.fans.duel('a',contest.code).contributions,undefined);
 const duel=db.fans.createDuel('a',m.id,'prediction');assert.equal(duel.owner,null);assert.equal(duel.hidden,true);assert.throws(()=>db.fans.acceptDuel('a',duel.code));
 db.fans.acceptDuel('b',duel.code);db.submit('a','prediction',m.id,{homeScore:4,awayScore:0});assert.equal(db.fans.duel('a',duel.code).owner,null);assert.equal(db.fans.duel('outsider',duel.code).owner,null);
 const league=db.fans.createLeague('a','Мои друзья','prediction');db.fans.joinLeague('b',league.code);assert.equal(db.fans.league('outsider',league.code).rows,undefined);assert.equal(db.fans.league('a',league.code).rows.length,2);
 db.fans.profile('a',{academy:'xavi-espart'});assert.equal(db.fans.state('a').academy.playerId,'xavi-espart');assert.throws(()=>db.fans.profile('a',{academy:'messi'}));assert.throws(()=>db.fans.profile('a',{title:'coach'}));
 const wish=db.state('a').collection.frames[0].id;db.fans.profile('a',{wishlist:[wish]});assert.deepEqual(db.fans.state('a').wishlist,[wish]);assert.throws(()=>db.fans.profile('a',{wishlist:['not-an-item']}));
 now+=3600001;assert.throws(()=>db.fans.vote('a',m.id,'before',{firstGoal:sub}));assert.throws(()=>db.fans.createDuel('b',m.id,'prediction'));assert.deepEqual(db.fans.duel('b',duel.code).owner,{homeScore:2,awayScore:0});assert.equal(db.fans.duel('outsider',duel.code).owner,null);
 const played=[...start,sub,'xavi-espart'].filter((x,i,a)=>a.indexOf(x)===i),stats=Object.fromEntries(played.map(pid=>[pid,{minutes:60,goals:pid===start[1]?2:0,assists:0,yellow:0,red:0}]));db.adminMatch('owner',{...m,status:'finished',played,starting:start,homeScore:2,awayScore:0,stats});db.settle('owner',m.id);
 const verdict=db.fans.duel('b',contest.code);
 assert.equal(db.fans.duel('outsider',contest.code).contributions,undefined);
 for(const [i,key] of ['ownerPoints','guestPoints'].entries())assert.equal(Object.values(verdict.contributions).reduce((acc,row)=>acc+row[i],0),verdict[key]);
 db.fans.adminConfig('owner',m.id,{...config,results:{firstGoal:start[1],firstSub:sub,bold:'Да'}});
 const balance=db.state('a').user.balance;assert.ok(db.state('a').hub.ready.some(a=>a.key==='fan'&&a.coins===20));assert.equal(db.fans.claim('a',m.id).delta,20);assert.ok(!db.state('a').hub.ready.some(a=>a.key==='fan'&&a.ref===m.id));assert.equal(db.fans.claim('a',m.id).delta,0);assert.equal(db.state('a').user.balance,balance+20);
 assert.throws(()=>db.fans.adminConfig('owner',m.id,{...config,results:{bold:'Нет'}}));
 db.fans.adminConfig('owner',m.id,{...config,results:{bold:'Нет'},reason:'Исправлен протокол матча'});assert.equal(db.state('a').user.balance,balance);assert.equal(db.fans.claim('a',m.id).delta,0);
 assert.equal(db.fans.match('a',m.id).comparison.official.matches,11);assert.equal(db.fans.state('a').stats.perfect,1);assert.equal(db.fans.state('a').academy.appearances,1);assert.equal(db.fans.state('a').academy.minutes,60);assert.equal(db.fans.state('a').stats.memories.length,1);assert.equal(db.fans.state('outsider').stats.memories.length,0);assert.deepEqual(db.fans.state('a').stats.observations,[]);
 db.fans.profile('a',{title:'coach'});assert.equal(db.fans.state('a').title,'Читаю Флика');
 db.fans.vote('a',m.id,'after',{surprise:start[0],hidden:start[1],chance:sub,moment:'Первый гол',verdict:'Победа по игре',coach:{start:4.5,subs:5,plan:4},comment:'Мой матч'});assert.equal(db.fans.match('a',m.id).votes.after.coach.start,4.5);db.closeGrades('owner',m.id,true);assert.throws(()=>db.fans.vote('a',m.id,'after',{surprise:start[1]}));db.closeGrades('owner',m.id,false);
 for(let i=0;i<100;i++){const id='grade-'+i;db.session({id,name:id});db.submit(id,'grade',m.id,{grades:{[start[0]]:i<55?4.5:4}});}
 let report=db.social.report(m.id);assert.equal(report.grades.rows[0].count,100);assert.equal(report.grades.rows[0].average,4.28);db.submit('grade-0','grade',m.id,{grades:{[start[0]]:2}});report=db.social.report(m.id);assert.equal(report.grades.rows[0].count,100);assert.equal(report.grades.rows[0].average,4.25);
 const second={...m,id:'retro',kickoff:new Date(now-86400000).toISOString(),status:'finished',played:start,starting:start,homeScore:2,awayScore:0,stats};db.adminMatch('owner',second);db.db.prepare('INSERT INTO league_points VALUES(?,?,?,?)').run('a','retro','prediction',999);assert.equal(db.fans.league('a',league.code).rows.find(x=>x.self).points,10,'no retroactive league farming');
 for(const [prefix,key] of [['q','invite'],['g','league']]){const message=welcome('https://space.lpsflow.ru/barca',prefix+'_'+duel.code),u=new URL(message.reply_markup.inline_keyboard[0][0].web_app.url);assert.equal(u.pathname,'/barca/fan-zone');assert.equal(u.searchParams.get(key),duel.code);}
 console.log('PASS fan update: 100-voter mean, vote replacement, academy real stats, private snapshots, cutoff, private leagues/no retroactive points, mini rewards/idempotency/correction, after-match moderation, wishlist, mastery, memories, bot links');
}finally{Date.now=realNow;db.db.close();}
