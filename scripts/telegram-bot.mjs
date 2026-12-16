// Transport only. The main Next.js platform serves every Mini App screen.
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {openStore} from '../lib/telegram/runtime/store.mjs';
import {notifications} from '../lib/telegram/runtime/notifications.mjs';
import {clubWidgets} from '../lib/telegram/runtime/club-widgets.mjs';
import {matchWidgets} from '../lib/telegram/runtime/match-widgets.mjs';
import {presentTelegram,customEmojiRejected} from '../lib/telegram/runtime/telegram-presentation.mjs';
const celebrationSticker='CAACAgIAAxUAAWsitV50fOv4uo1lTEBtdtRj1MGtAAIxsQACZwJ4SAnWIGj_Lg7gPQQ';
const emojiButton={text:'Добавить эмодзи «С трибуны»',url:'https://t.me/addemoji/bv_tribuna_emoji_by_barcavisionbot'};
const privateCommands=[
 {command:'start',description:'Открыть Barcelona Vision'},
 {command:'match',description:'До матча: счёт, состав и игровые ставки'},
 {command:'ratings',description:'После матча: оценить игроков'},
 {command:'fantasy',description:'Собрать тройку и выбрать капитана'},
 {command:'friends',description:'Создать лигу или войти по коду'},
 {command:'stories',description:'Пересечения — истории из архива'},
 {command:'museum',description:'Мои рекорды и коллекция'},
 {command:'club',description:'Академия, форма игроков и трансферные планы'},
 {command:'emoji',description:'Добавить эмодзи игроков и Ханси Флика'},
 {command:'stickers',description:'Добавить стикеры «С трибуны»'},
 {command:'settings',description:'Настроить напоминания'},
 {command:'stop',description:'Отключить напоминания'}
];

export function selectWidgetMatch(games,kind,now=Date.now()){
 const byKickoff=(a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff);
 const published=games.filter(m=>m.reviewed);
 if(kind==='after')return published.filter(m=>m.status==='finished'&&m.played?.length&&!m.gradingClosed).sort(byKickoff).at(-1);
 return published.filter(m=>m.status==='upcoming'&&Date.parse(m.kickoff)>now).sort(byKickoff)[0];
}

let token,username,app,premium=false;
async function api(method,data){const shown=presentTelegram(method,data,{premium});try{return await rawApi(method,shown);}catch(e){if(shown!==data&&premium&&customEmojiRejected(e)){premium=false;return rawApi(method,data);}throw e;}}
async function rawApi(method,data){const r=await fetch(`https://api.telegram.org/bot${token}/${method}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(35000)});let d;try{d=await r.json();}catch{throw Error('Telegram временно недоступен');}if(!d.ok){const e=Error('Telegram: '+String(d.description||'не удалось выполнить запрос').replaceAll(token,'[скрыто]'));e.code=d.error_code;e.retry=d.parameters?.retry_after;throw e;}return d.result;}
export function welcome(origin,referral=''){const url=new URL(origin);if(/^r_[a-f0-9]{20}$/.test(referral))url.searchParams.set('invite',referral);if(/^[qg]_[a-f0-9]{24}$/.test(referral)){url.pathname=url.pathname.replace(/\/$/,'')+'/fan-zone';url.searchParams.set(referral[0]==='q'?'invite':'league',referral.slice(2));}return {text:'Привет! Это бот канала 1899 Barcelona Vision 🔵🔴\n\nДо матча здесь можно собрать состав, оставить прогноз счёта и выбрать трёх игроков в фэнтези. После игры — оценить футболистов и расставить их от лучшего к худшему.\n\n📊 Личный рейтинг игроков складывается из ваших выборов за сезон.\n🖼 Составы, прогнозы и рейтинги можно скачать карточкой и отправить друзьям.\n\nЗа задания и удачные прогнозы вы получаете игровые монеты. На них можно открыть оформление профиля и сувениры.\n\n⚽ /match — прогноз счёта, состав и игровые ставки до матча.\n⭐ /ratings — оценки игроков после матча.\n🏆 /fantasy — тройка на матч.\n👥 /friends — лиги друзей.\n📷 /stories — архивные истории.\n🏅 /museum — ваши достижения.\n🔎 /club — академия, форма игроков и мои трансферные планы.\n/emoji — добавить эмодзи игроков и Флика.\n\nОткрывайте приложение по кнопке ниже 👇',reply_markup:{inline_keyboard:[[{text:'Открыть Barcelona Vision',style:'danger',web_app:{url:url.href}}]]}};}
export async function handleCommand(m,{username,app,scheduler,send,ownerId,issueAdminCode,sendMatchWidget,sendClubWidget,sendSticker}){
 if(m?.chat?.type!=='private'||m.from?.id!==m.chat.id||m.from?.is_bot||typeof m.text!=='string')return;
 const command=m.text.trim().match(/^\/(start|stop|settings|admin|match|ratings|club|fantasy|friends|stories|museum|stickers|emoji)(?:@(\w+))?(?:\s+(r_[a-f0-9]{20}|[qg]_[a-f0-9]{24}|notifications|admin|after|stickers|emoji))?$/);if(!command||command[2]&&command[2].toLowerCase()!==username.toLowerCase())return;
 if(command[1]==='emoji'||(command[1]==='start'&&command[3]==='emoji')){
   await send({chat_id:m.chat.id,text:'Эмодзи игроков и Ханси Флика. Открой набор по кнопке и нажми «Добавить эмодзи». Потом ищи его во вкладке эмодзи рядом с полем сообщения.',reply_markup:{inline_keyboard:[[emojiButton]]}});
   return;
 }
 if(command[1]==='stickers'||(command[1]==='start'&&command[3]==='stickers')){
   const reply_markup={inline_keyboard:[[{text:'Добавить набор «С трибуны»',url:'https://t.me/addstickers/bv_match_reactions_by_barcavisionbot'}],[emojiButton]]};
   try{await sendSticker({chat_id:m.chat.id,sticker:celebrationSticker,reply_markup});}
   catch(error){if(error.code!==400)throw error;await send({chat_id:m.chat.id,text:'Стикер Рафиньи и Ямаля в наборе «С трибуны»',reply_markup});}
   return;
 }
 const destination={
   fantasy:['/fantasy','Собрать тройку','Посмотри форму игроков и выбери капитана. Его очки удваиваются.'],
   friends:['/fan-zone?tab=friends','Мои лиги','Создай лигу с друзьями или войди по коду.'],
   stories:['/club?tab=stories','Читать истории','Два архивных кадра. Узнаешь, что их связывает?'],
   museum:['/club?tab=cabinet','Открыть музей','Твои достижения, лучшие матчи и коллекция.']
 }[command[1]];
 if(destination){
   const [path,text,description]=destination;
   await send({chat_id:m.chat.id,text:description,reply_markup:{inline_keyboard:[[{text,web_app:{url:app.replace(/\/$/,'')+path}}]]}});return;
 }
 if(command[1]==='club'){if(sendClubWidget)await sendClubWidget(m.from);return;}
 if(command[1]==='match'||command[1]==='ratings'){
  if(command[1]==='match'&&command[3]==='after'){
   await send({chat_id:m.chat.id,text:'Оценки игроков теперь открываются командой /ratings. /match — счёт, состав и ставки до игры.'});
   return;
  }
  if(!command[3]&&sendMatchWidget)await sendMatchWidget(m.from,command[1]==='ratings'?'after':'before');
  return;
 }
 if(command[1]==='admin'||command[1]==='start'&&command[3]==='admin'){
  if(!ownerId||String(m.from.id)!==ownerId||typeof issueAdminCode!=='function'){await send({chat_id:m.chat.id,text:'Новый код управления может получить только владелец приложения.'});return;}
  const invite=issueAdminCode(String(m.from.id));await send({chat_id:m.chat.id,parse_mode:'HTML',text:'Новый одноразовый код управления:\n\n<code>'+invite.code+'</code>\n\nНажмите на код, чтобы скопировать. Он действует до '+new Date(invite.expires).toLocaleTimeString('ru',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'})+' по Москве. Откройте управление и вставьте его. Обычные прогнозы не требуют админки.',reply_markup:{inline_keyboard:[[{text:'Открыть управление',web_app:{url:app.replace(/\/$/,'')+'/admin'}}]]}});return;
 }
 if(command[1]==='start'){scheduler.contact({id:m.from.id,name:m.from.first_name,referral:command[3]});await send({chat_id:m.chat.id,...welcome(app,command[3])});}
 else if(command[1]==='stop'){scheduler.contact({id:m.from.id},false);await send({chat_id:m.chat.id,text:'Напоминания отключены. Ваш профиль, опыт и коллекция сохранены. Включить их снова можно в настройках приложения.',reply_markup:{inline_keyboard:[[{text:'Настройки напоминаний',web_app:{url:app.replace(/\/$/,'')+'/profile?tab=notifications'}}]]}});}
 else await send({chat_id:m.chat.id,text:'До одного напоминания перед матчем и одного после. Ночью не отправляем. Каждый тип можно отключить отдельно.',reply_markup:{inline_keyboard:[[{text:'Настроить напоминания',web_app:{url:app.replace(/\/$/,'')+'/profile?tab=notifications'}}]]}});
}
async function start(){createRequire(createRequire(import.meta.url).resolve('next/package.json'))('@next/env').loadEnvConfig(process.cwd());token=process.env.BOT_TOKEN;username=process.env.TELEGRAM_BOT_USERNAME||'barcavisionbot';try{app=new URL(process.env.MINI_APP_URL);}catch{throw Error('Укажите MINI_APP_URL в закрытом окружении сервера');}if(!token||!/^\d+:[\w-]+$/.test(token)||!/^\w{5,32}$/.test(username)||app.protocol!=='https:'||app.username||app.password||app.pathname.replace(/\/$/,'')!==(process.env.APP_BASE_PATH||'')||app.search||app.hash)throw Error('Нужны BOT_TOKEN, имя бота и HTTPS MINI_APP_URL с правильным путём');const me=await api('getMe',{});if(me.username.toLowerCase()!==username.toLowerCase())throw Error('Имя бота не совпадает с TELEGRAM_BOT_USERNAME');try{const member=await rawApi('getChatMember',{chat_id:process.env.OWNER_TELEGRAM_ID,user_id:process.env.OWNER_TELEGRAM_ID});premium=!!member.user?.is_premium;}catch{premium=false;}console.log('Premium emoji: '+(premium?'enabled':'plain fallback'));const hook=await api('getWebhookInfo',{});if(hook.url)throw Error('Для бота уже настроен webhook. Проверьте прежнее подключение перед запуском polling');await api('setChatMenuButton',{menu_button:{type:'web_app',text:'Barcelona Vision',web_app:{url:app.href}}});const store=openStore(resolve(process.env.BOT_DATA_DIR||'data/telegram','miniapp.sqlite'),resolve('lib/telegram/seed')),appUrl=app.href.replace(/\/$/,''),widgets=matchWidgets(store,{appUrl,api});
 try{await api('setMyCommands',{scope:{type:'all_private_chats'},commands:privateCommands});}
 catch(error){console.error('Не удалось обновить список команд Telegram: '+error.message);}
 const send=data=>api('sendMessage',data);
 async function deliver(item,message){
  try{const widget=await widgets.send(item,message);if(widget)return widget;}
  catch(error){if(error.code!==400)throw error;}
  return send(message);
 }
 const clubCards=clubWidgets(store,{appUrl,api});
 const scheduler=notifications(store,{appUrl,send,deliver:process.env.TELEGRAM_MATCH_WIDGETS==='1'?deliver:undefined});
 async function sendMatchWidget(user,kind){
  const id=String(user.id);
  store.session({id,name:String(user.first_name||'Болельщик').slice(0,70)});
  const games=store.db.prepare('SELECT data FROM matches').all().map(row=>JSON.parse(row.data));
  const m=selectWidgetMatch(games,kind);
  const before=kind==='before';
  if(!m)return send({
   chat_id:Number(id),
   text:before?'Прогнозы на ближайший матч пока не открыты. Расписание доступно в приложении.':'Сейчас нет матчей с открытыми оценками.',
   reply_markup:{inline_keyboard:[[{text:'Открыть Barcelona Vision',style:'danger',web_app:{url:appUrl+'/matches'}}]]}
  });
  const url=appUrl+'/matches/'+encodeURIComponent(m.id)+(before?'?tab=prediction':'?tab=grade');
  return deliver({userId:id,matchId:m.id,kind},{
   chat_id:Number(id),text:m.home+' — '+m.away,
   reply_markup:{inline_keyboard:[[{text:before?'Открыть матч':'Оценить игроков',style:'danger',web_app:{url}}]]}
  });
 }
let offset=Number(store.db.prepare("SELECT value FROM settings WHERE key='botOffset'").get()?.value||0),stopped=false;for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stopped=true);console.log('Бот запущен. Мини-приложение: '+app.href);
 while(!stopped){try{await scheduler.tick();await widgets.refreshSummaries();const updates=await api('getUpdates',{offset,timeout:25,allowed_updates:['message','widget_query']});for(const update of updates){try{if(update.widget_query){try{await (clubCards.owns(update.widget_query)?clubCards:widgets).answer(update.widget_query);}catch(error){if(error.code!==400)throw error;}}else await handleCommand(update.message,{username,app:app.href.replace(/\/$/,''),scheduler,sendSticker:data=>api('sendSticker',data),sendMatchWidget,sendClubWidget:user=>clubCards.send(user),ownerId:process.env.OWNER_TELEGRAM_ID,issueAdminCode:id=>store.access.issue(process.env.OWNER_TELEGRAM_ID,id),send:data=>api('sendMessage',data)});}catch(e){if(e.code!==403)throw e;}offset=update.update_id+1;store.db.prepare("INSERT INTO settings VALUES('botOffset',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(offset));}}catch(e){console.error(String(e.message).replaceAll(token,'[скрыто]'));await new Promise(r=>setTimeout(r,Math.min(60000,(e.retry||3)*1000)));}}store.db.close();
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await start();


