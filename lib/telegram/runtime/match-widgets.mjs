import {widgetScenes} from './widget-scenes.mjs';
import {createRequire} from 'node:module';
const {minify}=createRequire(import.meta.url)('next/dist/compiled/terser');
import {readFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {MARKETS,normalizeWager} from './markets.mjs';
import {widgetFlow} from './widget-flow.mjs';

const template=readFileSync(new URL('./match-widget.html',import.meta.url),'utf8');
const crests=JSON.parse(readFileSync(new URL('./widget-crests.json',import.meta.url),'utf8'));
const reactions=JSON.parse(readFileSync(new URL('./cat-reactions.json',import.meta.url),'utf8'));
const cats=readFileSync(new URL('./widget-cat.txt',import.meta.url),'utf8').trim();
const parse=row=>row?JSON.parse(row.data):null;
const encode=value=>JSON.stringify(value).replaceAll('<','\\u003c');


export function matchWidgets(store,{api,appUrl}){
 const {db}=store;
 const flow=widgetFlow(store);
 db.exec('CREATE TABLE IF NOT EXISTS widget_phases(user_id TEXT NOT NULL,message_id INTEGER NOT NULL,phase TEXT NOT NULL,PRIMARY KEY(user_id,message_id))');
 const scenes=widgetScenes(store,{api,appUrl});
 db.exec('CREATE TABLE IF NOT EXISTS match_widget_messages(chat_id TEXT NOT NULL,message_id INTEGER NOT NULL,match_id TEXT NOT NULL,kind TEXT NOT NULL,roster TEXT NOT NULL,PRIMARY KEY(chat_id,message_id))');
 const players=()=>db.prepare('SELECT data FROM players ORDER BY id').all().map(parse);
 const entry=(id,match,kind)=>parse(db.prepare('SELECT data FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(id,match,kind));
 const balance=id=>db.prepare('SELECT balance FROM users WHERE id=?').get(id)?.balance??0;
 const hasWager=(id,match)=>!!(db.prepare('SELECT 1 FROM forecast_wagers WHERE user_id=? AND match_id=?').get(id,match)||db.prepare('SELECT 1 FROM bets WHERE user_id=? AND match_id=?').get(id,match));

 async function send(item,message){
  const m=store.getMatch(item.matchId),after=item.kind==='after';
  if(!m.reviewed||(after?(m.status!=='finished'||!m.played?.length||m.gradingClosed):(m.status!=='upcoming'||Date.parse(m.kickoff)<=Date.now())))return null;
  const roster=players().filter(p=>after?m.played.includes(p.id):p.active!==false&&(!m.pool?.length||m.pool.includes(p.id)));
  if(roster.length>(after?60:64)||!roster.length)return null;
  const options=MARKETS.map(x=>[x.name,x.options.map(([id,label])=>x.id==='outcome'&&id!=='draw'?(id==='home'?m.home:m.away):label)]);
  const config={home:m.home,away:m.away,crest:'',time:new Date(m.kickoff).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' МСК',cat:''};
  const variant=after?template.replace(/function prediction\(\)\{[\s\S]*?(?=function grade\()/,''):template.replace(/function grade\(\)\{[\s\S]*?(?=render\(\);tg\.ready\(\);)/,'');
  const specialized=after?variant.replace(/function keypad\(\)[\s\S]*?(?=tg.onEvent)/,''):variant;
  const source=specialized.replaceAll('__AFTER__',String(after)).replace('__EXPLORE_ENGINE__',()=>readFileSync(new URL('./widget-explore.js',import.meta.url),'utf8').replaceAll('__AFTER__',String(after))).replace('__FIELD_ENGINE__',()=>readFileSync(new URL('./widget-field.js',import.meta.url),'utf8').replaceAll('r.field===2',after?'false':'r.field===2')).replace('__MATCH_CONFIG__',()=>encode(config));
  const script=source.match(/<script>([\s\S]*?)<\/script>/)[1];
  const html=source.replace(script,(await minify(script,{mangle:{toplevel:true},compress:{passes:2}})).code);
  if(process.env.WIDGET_SIZE_DEBUG)console.log("widget bytes",after,deflateSync(html,{level:9}).length);if(Buffer.byteLength(html)>32768||deflateSync(html,{level:9}).length>4096)return null;
  const url=appUrl+'/matches/'+encodeURIComponent(m.id);
  const reply_markup=after?{inline_keyboard:[[{text:'Карточка оценок',web_app:{url:url+'?tab=grade'}},{text:'Закончить рейтинг',web_app:{url:url+'?tab=rating&quick=1'}}],[{text:'Скачать итог',web_app:{url:appUrl+'/journey?match='+encodeURIComponent(m.id)}}]]}:{inline_keyboard:[
    [{text:'Карточка прогноза',web_app:{url:url+'?tab=prediction'}},{text:'Поле и состав',web_app:{url:url+'?tab=lineup'}}],
    [{text:'Открыть матч',style:'danger',web_app:{url}}],...message.reply_markup.inline_keyboard.slice(1)
  ]};
  for(const row of reply_markup.inline_keyboard)for(const button of row)delete button.style;
  const result=await api('sendWidget',{chat_id:message.chat_id,html,height:520,allow_queries:true,disable_notification:message.disable_notification,caption:after?'Оценки и ваш итог матча':'Ваш матч · Barcelona Vision',reply_markup});
  db.prepare('INSERT INTO match_widget_messages VALUES(?,?,?,?,?)').run(item.userId,result.message_id,m.id,item.kind,JSON.stringify(roster.map(p=>p.id)));
  flow.begin(item.userId,result.message_id,{kind:item.kind,match_id:m.id,roster:JSON.stringify(roster.map(p=>p.id))});
  return result;
 }

 function execute(q){
  const id=String(q.from?.id??'');
  if(q.chat?.type!=='private'||String(q.chat.id)!==id||!Number.isSafeInteger(q.message_id)||typeof q.data!=='string'||Buffer.byteLength(q.data)>64)throw Error('Откройте виджет в личном чате с ботом');
  const context=db.prepare('SELECT * FROM match_widget_messages WHERE chat_id=? AND message_id=?').get(id,q.message_id);
  if(!context)throw Error('Карточка недоступна. Откройте матч в приложении');
  if(q.data.startsWith('asset:reaction:')&&reactions[q.data.slice(15)])return {image:reactions[q.data.slice(15)]};if(q.data==='asset:cat')return {image:cats};if(q.data==='asset:crest'){const m=store.getMatch(context.match_id);return {image:crests[m.home+'|'+m.away]||''};}const next=flow.execute(id,context,q.data);if(next)return next;
  const mid=context.match_id,roster=JSON.parse(context.roster),m=store.getMatch(mid),after=context.kind==='after';
  const [action,...parts]=q.data.split(':');
  const open=after?m.reviewed&&m.status==='finished'&&!!m.played?.length&&!m.gradingClosed:m.reviewed&&m.status==='upcoming'&&Date.parse(m.kickoff)>Date.now();
  if(action==='s'){
   const lineup=entry(id,mid,'lineup'),grades=entry(id,mid,'grade')?.grades||{};
   const result={open,p:entry(id,mid,'prediction'),l:lineup?.ids.map(pid=>roster.indexOf(pid)).filter(i=>i>=0)||[],g:roster.map(pid=>grades[pid]||0),b:balance(id),w:hasWager(id,mid)};
   if(!after){result.g=[];const c=crests[m.home+'|'+m.away];if(c&&Buffer.byteLength(JSON.stringify({...result,c}))<=1024)result.c=c;}return result;
  }
  if(!open)throw Error('Приём уже закрыт. Ваш сохранённый выбор доступен в приложении');
  if(!after&&action==='p'&&parts.length===2&&parts.every(x=>/^\d{1,2}$/.test(x))){
   return {p:store.submit(id,'prediction',mid,{homeScore:Number(parts[0]),awayScore:Number(parts[1])}),b:balance(id)};
  }
  if(!after&&action==='l'&&parts.length===1&&/^[0-9a-z]{22}$/.test(parts[0])){
   const ids=parts[0].match(/../g).map(code=>roster[parseInt(code,36)]);
   const positions=entry(id,mid,'lineup')?.positions||{};
   store.submit(id,'lineup',mid,{ids,positions});return {b:balance(id)};
  }
  if(after&&action==='g'&&parts.length===1&&parts[0].length===roster.length&&/^[0-9a]+$/.test(parts[0])){
   const grades=Object.fromEntries([...parts[0]].flatMap((v,i)=>v==='0'?[]:[[roster[i],parseInt(v,36)/2]]));
   store.submit(id,'grade',mid,{grades});return {};
  }
  if(!after&&['q','w'].includes(action)&&parts.length===2&&/^\d{1,15}$/.test(parts[0])){
   const stake=Number(parts[0]),spec=parts[1],decode=code=>{
    if(!/^\d\d$/.test(code))throw Error('Выберите событие');
    const market=MARKETS[Number(code[0])],outcome=market?.options[Number(code[1])]?.[0];
    if(!market||!outcome)throw Error('Выберите событие');
    return {market:market.id,outcome};
   };
   let input;
   if(/^x\d{4}$/.test(spec))input={market:'exact',homeScore:Number(spec.slice(1,3)),awayScore:Number(spec.slice(3))};
   else{if(!/^(?:\d{2}){1,4}$/.test(spec))throw Error('Выберите события');const selections=spec.match(/../g).map(decode);input=selections.length===1?selections[0]:{market:'combo',selections};}
   const normalized=normalizeWager(input,m);
   if(hasWager(id,mid))throw Error('Ставка на этот матч уже принята');
   if(stake<1||stake>balance(id))throw Error('Укажите сумму в пределах баланса');
   if(action==='w'){store.wardrobe.wager(id,mid,{...input,stake});return {b:balance(id),w:true};}
   return {b:balance(id),multiplier:normalized.multiplier,payout:Math.floor(stake*normalized.multiplier)};
  }
  throw Error('Действие не распознано. Откройте матч в приложении');
 }

 return {send,async refreshSummaries(){
  for(const w of db.prepare("SELECT w.* FROM match_widget_messages w JOIN bot_contacts c ON c.user_id=w.chat_id AND c.enabled=1 ORDER BY w.message_id DESC LIMIT 200").all()){
   const m=store.getMatch(w.match_id),phase=JSON.stringify([m.status,Date.parse(m.kickoff)>Date.now(),m.reviewed,m.played?.length||0,!!m.gradingClosed,!!m.settledAt]);
   const prior=db.prepare('SELECT phase FROM widget_phases WHERE user_id=? AND message_id=?').get(w.chat_id,w.message_id);if(prior?.phase===phase||prior?.phase==='disabled')continue;
   if(prior){try{await api('editMessageWidgetData',{chat_id:Number(w.chat_id),message_id:w.message_id,chat_data:JSON.stringify({phase:true})});}catch(e){if([400,403].includes(e.code)){db.prepare('UPDATE widget_phases SET phase=? WHERE user_id=? AND message_id=?').run('disabled',w.chat_id,w.message_id);continue;}throw e;}}
   db.prepare('INSERT INTO widget_phases VALUES(?,?,?) ON CONFLICT(user_id,message_id) DO UPDATE SET phase=excluded.phase').run(w.chat_id,w.message_id,phase);
  }

  const rows=db.prepare(`SELECT w.*,f.summary_revision FROM match_widget_messages w JOIN widget_flows f ON f.user_id=w.chat_id AND f.message_id=w.message_id JOIN notification_deliveries n ON n.user_id=w.chat_id AND n.match_id=w.match_id AND n.message_id=w.message_id AND n.kind='after' AND n.status='sent' JOIN bot_contacts c ON c.user_id=w.chat_id AND c.enabled=1 WHERE w.kind='after' AND f.summary_revision>=-1`).all();
  for(const row of rows){
   const m=store.getMatch(row.match_id),revision=m.settlementRevision||0;
   if(!m.settledAt||row.summary_revision===revision)continue;
   const summary=store.journey.summary(row.chat_id,m.id),lines=['Результат: '+m.homeScore+' : '+m.awayScore];
   for(const item of summary.items){if(item.kind==='prediction')lines.push('Ваш прогноз '+item.data.homeScore+' : '+item.data.awayScore+' · '+item.points+' очков');if(item.kind==='lineup')lines.push('Состав: '+item.data.ids.filter(p=>m.starting?.includes(p)).length+' из 11');if(item.kind==='fantasy')lines.push('Фэнтези: '+item.points+' очков');}
   const wager=db.prepare('SELECT settled,payout FROM forecast_wagers WHERE user_id=? AND match_id=?').get(row.chat_id,m.id)||db.prepare('SELECT settled,payout FROM bets WHERE user_id=? AND match_id=?').get(row.chat_id,m.id);if(wager)lines.push(wager.settled?'Ставка: возврат '+(wager.payout||0)+' монет':'Ставка: ждём расчёт');
   try{await api('editMessageWidgetData',{chat_id:Number(row.chat_id),message_id:row.message_id,chat_data:JSON.stringify({summary:lines,revision})});db.prepare('UPDATE widget_flows SET summary_revision=? WHERE user_id=? AND message_id=?').run(revision,row.chat_id,row.message_id);}
   catch(error){if([400,403].includes(error.code))db.prepare('UPDATE widget_flows SET summary_revision=-2 WHERE user_id=? AND message_id=?').run(row.chat_id,row.message_id);else throw error;}
  }
 },async answer(q){
  let response;
  try{response=scenes.execute(q)||execute(q);if(response?.scene!==undefined){const k=response.scene;delete response.scene;await scenes.send(String(q.from.id),q.message_id,response.v,k);}}catch(error){response={error:String(error.message).slice(0,220)};}
  await api('answerWidgetQuery',{widget_query_id:q.id,data:JSON.stringify(response)});
 }};
}
