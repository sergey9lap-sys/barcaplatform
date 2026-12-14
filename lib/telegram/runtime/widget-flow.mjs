import {exploreState} from './widget-explore.mjs';
import {widgetScenes} from './widget-scenes.mjs';
import {fieldState} from './widget-field.mjs';
import {fantasyPlayerScore,contributionBonus} from './community.mjs';
import {MARKETS,normalizeWager} from './markets.mjs';
const parse=r=>r?JSON.parse(r.data):null;
const B=(t,c,p=0,disabled=0)=>[t,c,p,disabled];
const group=items=>Array.from({length:Math.ceil(items.length/2)},(_,i)=>items.slice(i*2,i*2+2));
const roles=['GK','DF','MF','FW'],labels=['Вратари','Защита','Центр','Атака'];
export function widgetFlow(store){
 const {db}=store;const scenes=widgetScenes(store,{});
 db.exec('CREATE TABLE IF NOT EXISTS widget_usage(user_id TEXT NOT NULL,match_id TEXT NOT NULL,step TEXT NOT NULL,first_seen INTEGER NOT NULL,last_seen INTEGER NOT NULL,PRIMARY KEY(user_id,match_id,step))');
 db.exec('CREATE TABLE IF NOT EXISTS widget_flows(user_id TEXT NOT NULL,message_id INTEGER NOT NULL,data TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 0,summary_revision INTEGER NOT NULL DEFAULT -1,PRIMARY KEY(user_id,message_id))');
 const entry=(id,mid,kind)=>parse(db.prepare('SELECT data FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(id,mid,kind));
 const cash=id=>db.prepare('SELECT balance FROM users WHERE id=?').get(id).balance;
 const bet=(id,mid)=>db.prepare('SELECT * FROM forecast_wagers WHERE user_id=? AND match_id=?').get(id,mid)||db.prepare('SELECT * FROM bets WHERE user_id=? AND match_id=?').get(id,mid);
 function fresh(id,ctx){const s={screen:ctx.kind==='after'||store.getMatch(ctx.match_id).status==='finished'?'after':'home',role:'GK',page:0,index:0,versions:{},choices:{},amount:10,legs:[],market:0};for(const k of ['prediction','lineup','fantasy','grade','rating']){const draft=store.extras.draft(id,ctx.match_id,k);s.versions[k]=draft.version;s.choices[k]=draft.data||entry(id,ctx.match_id,k)||({prediction:{homeScore:0,awayScore:0},lineup:{ids:[],positions:{}},fantasy:{ids:[]},grade:{grades:{}},rating:{ids:[],quickIds:[]}}[k]);}const roster=JSON.parse(ctx.roster);s.index=Math.max(0,roster.findIndex(pid=>!s.choices.grade.grades?.[pid]));return s;}
 function begin(id,messageId,ctx){db.prepare('INSERT INTO widget_flows(user_id,message_id,data) VALUES(?,?,?)').run(id,messageId,JSON.stringify(fresh(id,ctx)));}
 function execute(id,ctx,command){return store.transaction(()=>{
  const row=db.prepare('SELECT * FROM widget_flows WHERE user_id=? AND message_id=?').get(id,ctx.message_id);if(!row)return null;
  let s=parse(row);const m=store.getMatch(ctx.match_id),mid=m.id,roster=JSON.parse(ctx.roster).filter(pid=>m.status!=='finished'||m.played?.includes(pid)),all=db.prepare('SELECT data FROM players ORDER BY id').all().map(parse),players=roster.map(pid=>all.find(p=>p.id===pid)).filter(Boolean),byId=Object.fromEntries(all.map(p=>[p.id,p]));
  const name=pid=>(byId[pid]?.name||'Игрок').slice(0,23),short=pid=>name(pid).split(' ').slice(-2).join(' ').slice(0,19);
  const market=store.fantasy.quote(id,mid),price=pid=>market.prices[pid]||0,budget=market.budget;
  const open=m.reviewed&&m.status==='upcoming'&&Date.parse(m.kickoff)>Date.now(),after=m.reviewed&&m.status==='finished'&&m.played?.length&&!m.gradingClosed;
  let cmd=command,note='';
  if(command==='s')s=fresh(id,ctx);else{const cut=command.indexOf('|');if(cut<1||Number(command.slice(0,cut))!==row.revision)throw Error('Выбор уже изменился. Нажмите «Обновить»');cmd=command.slice(cut+1);if(!s.allowed?.includes(cmd)&&!(s.screen==='inline'&&[3,5].includes(s.scene)&&/^frame:\d+$/.test(cmd)&&Number(cmd.split(':')[1])<scenes.frames(id,mid,s.scene).length)&&!(/^amount:\d{1,12}$/.test(cmd)&&s.allowed?.includes('keypad')))throw Error('Обновите экран перед выбором');}
  const [a,b,c]=cmd.split(':'),kind=()=>s.screen.startsWith('f')?'fantasy':s.screen==='rank'?'rating':s.screen.startsWith('g')?'grade':s.screen==='prediction'?'prediction':'lineup';
  const saveDraft=k=>{const saved=store.extras.putDraft(id,mid,k,s.choices[k],s.versions[k]);s.versions[k]=saved.version;};
  const submit=k=>{if(store.extras.draft(id,mid,k).version!==s.versions[k])throw Error('Выбор изменён в приложении. Нажмите «Обновить»');store.submit(id,k,mid,s.choices[k]);s.versions[k]=store.extras.draft(id,mid,k).version;s.screen='done';s.done=k;note='Сохранено в аккаунте';};
  if(a==='go'){s.screen=b==='scenes'?'info':b;s.page=0;if(b!=='lineup')delete s.replacing;if(b==='grade')s.index=Math.max(0,roster.findIndex(pid=>!s.choices.grade.grades?.[pid]));}
  else if(a==='scene'){s.screen='inline';s.scene=Number(b);s.frame=0;}
  else if(a==='frame')s.frame=Number(b);
  else if(a==='deco'){s.scenario={years:Number(b),salary:Number(c)};}
  else if(a==='field'){s.screen='field';s.field=Number(b);s.phase=Number(c);}
  else if(a==='role'){s.role=b;s.page=0;}
  else if(a==='page')s.page=Number(b);
  else if(a==='score'){s.choices.prediction[b]=Math.max(0,Math.min(20,s.choices.prediction[b]+Number(c)));saveDraft('prediction');}
  else if(a==='pick'){
   const k=kind(),pid=roster[Number(b)],d=s.choices[k];if(!pid)throw Error('Игрок недоступен');
   if(k==='rating'){d.quickIds||=[];d.quickIds=d.quickIds.includes(pid)?d.quickIds.filter(x=>x!==pid):[...d.quickIds,pid].slice(0,3);}
   else{d.ids||=[];if(d.ids.includes(pid))d.ids=d.ids.filter(x=>x!==pid);else if(k==='lineup'){if(byId[pid].position==='GK'&&!s.replacing)d.ids=d.ids.filter(x=>byId[x]?.position!=='GK');if(s.replacing&&s.replacing!==pid){const at=d.ids.indexOf(s.replacing);if(at>=0){d.ids[at]=pid;if(d.positions?.[s.replacing]){d.positions[pid]=d.positions[s.replacing];delete d.positions[s.replacing];}}delete s.replacing;}else if(d.ids.length<11)d.ids.push(pid);}else{const r=store.fantasy.state(id).restrictions.find(r=>r.matchId===mid);if([...(r?.previousIds||[]),...(r?.nextIds||[])].includes(pid))throw Error('Игрок отдыхает: выбран на соседний матч');const slot=p=>['GK','DF'].includes(byId[p]?.position)?'DF':byId[p]?.position;d.ids=d.ids.filter(x=>slot(x)!==slot(pid));d.ids.push(pid);if(!d.ids.includes(d.captain))d.captain=pid;}}
   saveDraft(k);if(k==='fantasy'){const last=store.fantasy.state(id).results.find(r=>r.settled&&r.rows.some(x=>x.id===pid)),row=last?.rows.find(x=>x.id===pid);note=short(pid)+': стоимость '+price(pid)+(row?' · прошлый выбор: '+row.base+' очк.':'');}
  }
  else if(a==='replace'){s.replacing=roster[Number(b)];s.screen='lineup';s.role=byId[roster[Number(b)]]?.position||'GK';s.page=0;}
  else if(a==='captain'){s.choices.fantasy.captain=roster[Number(b)];saveDraft('fantasy');}
  else if(a==='save')submit(b);
  else if(a==='index'){s.index=Number(b);s.screen='grade';}
  else if(a==='ungraded'){s.screen='grade';s.index=Math.max(0,roster.findIndex(pid=>!s.choices.grade.grades?.[pid]));}
  else if(a==='detail'){s.screen='fdetail';s.index=Number(b);}
  else if(a==='grade'){const pid=roster[s.index],v=Number(b);s.choices.grade.grades||={};if(v===0)delete s.choices.grade.grades[pid];else s.choices.grade.grades[pid]=v;saveDraft('grade');}
  else if(a==='market'){s.market=Number(b);s.screen='wager';}
  else if(a==='leg'){const code=b;s.legs=s.legs.includes(code)?s.legs.filter(x=>x!==code):[...s.legs.filter(x=>x[0]!==code[0]),code];s.exact=false;}
  else if(a==='exact'){s.exact=true;s.legs=[];}
  else if(a==='amount'){s.amount=Number(b);s.screen='wager';}
  else if(a==='quote'||a==='wager'){
   const input=s.exact?{market:'exact',...s.choices.prediction}:s.legs.length===1?decode(s.legs[0]):{market:'combo',selections:s.legs.map(decode)};
   const normalized=normalizeWager(input,m);if(!open)throw Error('Приём закрыт');if(bet(id,mid))throw Error('Ставка уже принята');if(!Number.isSafeInteger(s.amount)||s.amount<1||s.amount>cash(id))throw Error('Введите сумму от 1 до вашего баланса');
   s.quote={...input,stake:s.amount};s.payout=Math.floor(s.amount*normalized.multiplier);s.screen='quote';
   if(a==='wager'){store.wardrobe.wager(id,mid,s.quote);s.screen='done';s.done='wager';}
  }
  function decode(code){const market=MARKETS[+code[0]],outcome=market?.options[+code[1]]?.[0];if(!outcome)throw Error('Выберите событие');return {market:market.id,outcome};}
  const v={t:'Ваш матч',l:[],r:[],v:row.revision+1},go=B('К матчу','go:home');
  const route=(text,dest,primary=0)=>B(text,'go:'+dest,primary);
  const choice=s.choices,has=k=>!!entry(id,mid,k);
  const scoreText=p=>p.homeScore+' : '+p.awayScore;
  const overview=()=>{const count=choice.lineup.ids?.length||0,next=!has('prediction')?'prediction':!has('lineup')?'preview':!has('fantasy')?'fantasy':'compare';v.t='Мой матч';v.l=[has('prediction')?'✓ Счёт '+scoreText(entry(id,mid,'prediction')):'Счёт ещё не сохранён',has('lineup')?'✓ Состав сохранён':'Состав: '+count+' из 11',has('fantasy')?'✓ Фэнтези сохранено':'Фэнтези: '+(choice.fantasy.ids?.length||0)+' из 3'];v.r=[[route('Прогноз счёта','prediction',next==='prediction'),route(count&&count<11?'Дособрать состав':'Мои 11','preview',next==='preview')],[route('Фэнтези','fantasy',next==='fantasy'),route('Ставка','wager')],[route('Сравнить со мной','compare',next==='compare'),route('О матче','info')]];};
  if(['home','done'].includes(s.screen)){
   overview();if(s.screen==='done'){v.react='cheer';v.t=({lineup:'Состав сохранён · 11 игроков',prediction:'Прогноз принят',fantasy:'Тройка сохранена',grade:'Оценки сохранены'})[s.done]||'Выбор сохранён';if(s.done==='prediction')v.l=['Сохранил ваш счёт: '+scoreText(entry(id,mid,'prediction')),'Можно изменить до начала игры.'];const next=s.done==='prediction'?'preview':s.done==='lineup'?'fantasy':'home';v.r=[[route(next==='preview'?'Собрать состав':next==='fantasy'?'Выбрать фэнтези':'Все мои выборы',next,1)],[route('Изменить',s.done==='lineup'?'preview':s.done==='fantasy'?'fantasy':s.done==='wager'?'wager':'prediction'),route('Ставка','wager')],[route('К матчу','home')]];if(['grade','rating'].includes(s.done)){v.l=['Оценки доступны в приложении. Карточку можно скачать по кнопке под сообщением.'];v.r=[[route('Мой итог','after',1),route('Оценки','review')]];}
    const quests=store.wardrobe.state(id).quests.filter(q=>!q.claimed&&[s.done,'match-pack','variety'].includes(q.kind)).sort((a,b)=>b.progress/b.target-a.progress/a.target);if(quests[0])v.n=quests[0].title+': '+quests[0].progress+'/'+quests[0].target+(quests[0].progress===quests[0].target?' · награда в заданиях':'');
   }
  }else if(s.screen==='prediction'){
   const p=choice.prediction;v.react='think';v.t='Ваш прогноз счёта';v.l=[has('prediction')?'Сохранено: '+scoreText(entry(id,mid,'prediction')):'Выберите счёт'];for(const [i,k] of ['homeScore','awayScore'].entries()){v.l.push((i?m.away:m.home)+': '+p[k]);v.r.push([B('−','score:'+k+':-1',0,p[k]===0),B('+','score:'+k+':1',0,p[k]===20)]);}v.r.push([B('Сохранить прогноз','save:prediction',1)],[go]);
  }else if(['lineup','fantasy','rank'].includes(s.screen)){
   const k=kind(),d=choice[k],selected=k==='rating'?d.quickIds||[]:d.ids||[],isFantasy=k==='fantasy';v.t=k==='rating'?'Три лучших · черновик':isFantasy?'Фэнтези · '+selected.length+'/3':'Состав · '+selected.length+'/11';
   let list=players;if(k!=='rating'){list=list.filter(p=>p.position===s.role);v.r.push(roles.map((r,i)=>B((r===s.role?'✓ ':'')+labels[i],'role:'+r)));}
   if(isFantasy){v.l=['Бюджет тройки: '+selected.reduce((n,p)=>n+price(p),0)+'/'+budget,'У имени — цена в кредитах.'+(market.support?' Помощь: +'+market.support:'')];v.n='Кредиты отдельно от монет. Цены меняются после расчёта.';}
   if(s.replacing&&k==='lineup')v.l=['Заменяем: '+short(s.replacing)];
   if(k==='rating')v.l=[selected.map((pid,i)=>(i+1)+'. '+short(pid)).join(' · ')||'Выберите по порядку. Без сезонных очков.'];
   const restriction=isFantasy?store.fantasy.state(id).restrictions.find(r=>r.matchId===mid):null,blocked=[...(restriction?.previousIds||[]),...(restriction?.nextIds||[])];
   const choices=list.slice(s.page*6,s.page*6+6).map(p=>B((selected.includes(p.id)?'✓ ':'')+short(p.id)+(isFantasy?' · '+price(p.id):'')+(blocked.includes(p.id)?' · отдых':''),'pick:'+roster.indexOf(p.id),0,blocked.includes(p.id)||k==='rating'&&selected.length===3&&!selected.includes(p.id)||k==='lineup'&&selected.length===11&&!selected.includes(p.id)&&p.position!=='GK'&&!s.replacing));
   v.r.push(...group(choices));if(isFantasy&&blocked.length)v.n='Отдых: выбран на соседний матч. Нужна игра перерыва.';if(list.length>6)v.r.push([B('‹','page:'+(s.page-1),0,s.page===0),B('›','page:'+(s.page+1),0,(s.page+1)*6>=list.length)]);
   v.r.push([route(isFantasy?'Капитан и сохранение':k==='rating'?'Итог':'Мои 11',isFantasy?'fcaptain':k==='rating'?'after':'preview',1),go]);
  }else if(s.screen==='preview'){
   const ids=choice.lineup.ids||[];v.t='Мои 11 · '+ids.length+'/11';v.compact=1;v.r=group([...ids].sort((a,b)=>roles.indexOf(byId[a]?.position)-roles.indexOf(byId[b]?.position)).map(pid=>B(({'GK':'ВР','DF':'ЗЩ','MF':'ПЗ','FW':'НП'}[byId[pid]?.position]||'')+' · '+short(pid),'replace:'+roster.indexOf(pid))));v.r.push([route('Выбрать игроков','lineup'),B('Сохранить состав','save:lineup',1,ids.length!==11)],[go]);v.r.splice(v.r.length-1,0,[B('На поле','field:0:0'),B('Перестроение','field:2:0')]);v.n='Нажмите игрока для замены.';
  }else if(s.screen==='fcaptain'){
   const f=choice.fantasy,saved=entry(id,mid,'fantasy'),same=JSON.stringify(f.ids)===JSON.stringify(saved?.ids)&&f.captain===saved?.captain;v.t='Выберите капитана';v.l=['Бюджет тройки: '+f.ids.reduce((n,p)=>n+price(p),0)+'/'+budget,'×2 — очки капитана удваиваются.'];const over=f.ids.reduce((n,p)=>n+price(p),0)-budget;if(over>0&&!same)v.n='Освободите ещё '+over+' бюджета';else if(f.ids.length<3)v.n='Нужны: вратарь или защитник, полузащитник, нападающий.';v.r=f.ids.map(pid=>[B((pid===f.captain?'✓ ':'')+name(pid),'captain:'+roster.indexOf(pid))]);v.r.push([B('Сохранить тройку','save:fantasy',1,f.ids.length!==3||(!same&&f.ids.reduce((n,p)=>n+price(p),0)>budget)),route('Изменить','fantasy')],[go]);
  }else if(s.screen==='wager'){
   v.t='Ставка · '+cash(id)+' монет';if(bet(id,mid)){v.l=['Ставка принята: '+bet(id,mid).stake+' монет'];v.r=[[go]];}else{v.l=['Сумма '+s.amount+' · событий '+(s.exact?1:s.legs.length)];v.r=group(MARKETS.map((x,i)=>B((s.market===i?'✓ ':'')+x.name,'market:'+i)));const market=MARKETS[s.market];v.r.push(market.id==='exact'?[B('Счёт '+scoreText(choice.prediction),'exact')]:market.options.map(([id,label],i)=>B((s.legs.includes(''+s.market+i)?'✓ ':'')+(market.id==='outcome'&&id!=='draw'?(id==='home'?m.home:m.away):label),'leg:'+s.market+i)));v.r.push([B('10','amount:10'),B('50','amount:50'),B('Всё','amount:'+cash(id)),B('Своя','keypad')],[B('Проверить ставку','quote',1),go]);}
  }else if(s.screen==='quote'){
   v.t='Проверьте ставку';v.l=[s.exact?'Точный счёт '+scoreText(choice.prediction):s.legs.map(code=>{const x=decode(code);return x.market==='outcome'?({home:m.home,away:m.away,draw:'Ничья'}[x.outcome]):MARKETS[+code[0]].name+': '+MARKETS[+code[0]].options[+code[1]][1];}).join(' + '),'Ставите '+s.amount+' · вернётся '+s.payout,'Сумма спишется при подтверждении. Выигрыш включает ставку. Проигрыш — потеря всей ставки без возврата. Отмена матча — полный возврат.'];v.r=[[B('Подтвердить ставку','wager',1),route('Изменить','wager')],[go]];
  }else if(s.screen==='compare'){
   v.t='Сравним наши выборы';const p=parse(db.prepare("SELECT data FROM author_picks WHERE match_id=? AND kind='prediction'").get(mid)),l=parse(db.prepare("SELECT data FROM author_picks WHERE match_id=? AND kind='lineup'").get(mid));v.l=[p?'Мой прогноз: '+scoreText(p):'Я ещё не опубликовал прогноз',has('prediction')?'Ваш прогноз: '+scoreText(entry(id,mid,'prediction')):'Вы ещё не сохранили счёт'];const mine=entry(id,mid,'lineup');if(l&&mine)v.l.push('Совпало '+mine.ids.filter(p=>l.ids.includes(p)).length+' из 11','У вас иначе: '+mine.ids.filter(p=>!l.ids.includes(p)).slice(0,3).map(short).join(', '));if(p&&has('prediction')){const yours=entry(id,mid,'prediction');v.l.push(Math.sign(p.homeScore-p.awayScore)===Math.sign(yours.homeScore-yours.awayScore)?'Мы ждём одинаковый исход':'Наши прогнозы на исход отличаются');}if(m.starting?.length===11&&mine){const missed=mine.ids.filter(p=>!m.starting.includes(p));v.l.push('Ваш состав: '+(11-missed.length)+' из 11 в старте',missed.length?'Вне старта: '+missed.map(short).join(', '):'Все 11 в старте');}v.r=[[B('Сравнить на поле','field:1:0',1)],[go]];
  }else if(s.screen==='after'){
   const summary=store.journey.summary(id,mid);const prediction=entry(id,mid,'prediction');if(summary.settled&&prediction&&prediction.homeScore===m.homeScore&&prediction.awayScore===m.awayScore)v.react='cheer';v.t='Ваш итог матча';v.l=['Результат: '+m.homeScore+' : '+m.awayScore];for(const item of summary.items){v.l.push(item.kind==='prediction'?'Ваш прогноз '+scoreText(item.data)+(summary.settled?' · '+item.points+' очков':''):item.kind==='lineup'?'Состав: '+item.data.ids.filter(p=>m.starting?.includes(p)).length+' из 11':item.kind==='fantasy'?'Фэнтези: '+(summary.settled?item.points+' очков':'ждём расчёт'):null);}v.l=v.l.filter(Boolean);const w=bet(id,mid);if(w)v.l.push('Ставка: '+(w.settled?'возврат '+(w.payout||0):'ждём расчёт')+' монет');if(!summary.settled)v.l.push('Итог предварительный. Расчёт ещё не подтверждён.');v.r=[...(after?[[route('Оценить игроков','grade',1),route('Три лучших','rank')]]:[]),[route('Моя тройка: очки','fresult',!after),route('О матче','info')],[route('Сравнить со мной','compare')]];
  }else if(['grade','review'].includes(s.screen)){
   const g=choice.grade.grades||{},count=Object.keys(g).length;v.t='Оценки · '+count+'/'+players.length;if(s.screen==='review'){v.l=[];v.r=group(players.slice(s.page*6,s.page*6+6).map(p=>B(short(p.id)+': '+(g[p.id]||'—'),'index:'+roster.indexOf(p.id))));v.r.push([B('‹','page:'+(s.page-1),0,s.page===0),B('›','page:'+(s.page+1),0,(s.page+1)*6>=players.length)],[B('Сохранить оценки','save:grade',1,!count),route('Изменить','grade')],[B('Без оценки','ungraded',0,count===players.length),route('К итогу','after')]);}else{const pid=roster[s.index],value=g[pid]||0;v.l=[name(pid),value?value+' / 5':'Пока без оценки'];v.cat=value;v.r=[[B('−0,5','grade:'+Math.max(0,value-.5),0,value===0),B('+0,5','grade:'+Math.min(5,value+.5),0,value===5)],[B('Назад','index:'+Math.max(0,s.index-1),0,s.index===0),B('Пропустить','index:'+Math.min(roster.length-1,s.index+1),0,s.index===roster.length-1)],[s.index===roster.length-1?route('Проверить оценки','review',1):B('Дальше','index:'+(s.index+1),1),route('Все оценки','review')]];}
  }
  if(s.screen==='info'){v.t='О матче';v.r=[[B('Досье соперника','scene:5'),B('Ход матча','scene:3')],[B('На месте Деку','scene:4'),B('Мой сезон','scene:6')],[go]];}
  if(s.screen==='field'){const f=fieldState({mode:s.field,phase:s.phase,choice:choice.lineup,author:parse(db.prepare("SELECT data FROM author_picks WHERE match_id=? AND kind='lineup'").get(mid)),players:all});v.t=f.title||'Состав';v.l=[];v.n=f.text;v.nodes=f.nodes;v.field=s.field;v.phase=s.phase;v.r=s.field===1?[[B('Мой','field:1:0',s.phase!==0),B('Ваш','field:1:1',s.phase!==1)]]:s.field===2?[[B('Оборона','field:2:0',s.phase===2),B('Выход','field:2:1',s.phase===0),B('Атака','field:2:2',s.phase===1)]]:[];v.r.push([route(s.field===1?'К сравнению':'К составу',s.field===1?'compare':'preview')]);}
  if(s.screen==='inline'){const f=scenes.frame({user_id:id,match_id:mid,kind:s.scene,data:JSON.stringify(s.scenario||{})},s.frame);v.t=f.label||['Моя тройка','','','Ход матча','На месте Деку','Досье','Мой сезон'][s.scene];v.l=[f.score,f.text,f.note].filter(Boolean);v.bars=f.bars;v.total=f.total;v.r=[];if(s.scene===4){v.r=[[B('− год','deco:'+Math.max(1,f.years-1)+':'+f.salary),B('+ год','deco:'+Math.min(8,f.years+1)+':'+f.salary)],[B('− зарплата','deco:'+f.years+':'+Math.max(0,f.salary-1)),B('+ зарплата','deco:'+f.years+':'+Math.min(30,f.salary+1))]];v.l=['Контракт '+f.years+' лет · '+f.salary+' млн/год','Модель. Остаток лимита — внизу.'];}else v.r=[[B('Назад','frame:'+Math.max(0,f.i-1),0,f.i===0),B('Дальше','frame:'+Math.min(f.n-1,f.i+1),1,f.i===f.n-1),B('Итог','frame:'+(f.n-1),0,f.i===f.n-1)]];v.r.push([route('К матчу',m.status==='finished'?'after':'home')]);} 
  if(s.screen==='inline'){const extra=exploreState(store,id,mid,s.scene,s.frame);if(extra&&(ctx.kind==='after'||s.scene===5)){Object.assign(v,extra);delete v.bars;delete v.total;if(s.scene===0){v.t='Как сыграла тройка';v.r=[[route('К итогу','after')]];}}}
  if(s.screen==='fresult'||s.screen==='fdetail'){const f=entry(id,mid,'fantasy');v.t='Моя тройка: очки';v.l=[m.settledAt?'Подтверждённый расчёт':'Предварительно, награды ещё не выданы'];v.r=[];if(!f)v.l=['На этот матч тройка не сохранена'];else if(s.screen==='fresult')v.r=f.ids.map((pid,i)=>[B(short(pid)+': '+fantasyPlayerScore(m.stats?.[pid])*(f.captain===pid?2:1),'detail:'+i)]);else{const pid=f.ids[s.index],st=m.stats?.[pid];if(st){v.t=short(pid);v.l=[(m.settledAt?'Итог':'Предварительно')+': '+fantasyPlayerScore(st)*(f.captain===pid?2:1),'Участие +'+(st.minutes>=60?2:st.minutes>0?1:0),'Голы +'+(st.goals||0)*5+' · ассисты +'+(st.assists||0)*3,'Вклад +'+contributionBonus(st)+' · карточки −'+((st.yellow||0)+(st.red||0)*3),'Сумма не ниже 0'+(f.captain===pid?', затем капитан ×2':'')];}else v.l=['Статистика игрока ещё не подтверждена'];v.r=[[route('Вся тройка','fresult')]];}v.r.push([B('Показать расчёт','scene:0'),B('Мой сезон','scene:6')],[route('К итогу','after')]);}
  if(!open&&['home','prediction','lineup','preview','fantasy','fcaptain','wager','quote','done'].includes(s.screen)){delete v.react;v.t='Приём закрыт';v.l=['Сохранённые выборы остаются в аккаунте.',has('prediction')?'Ваш счёт: '+scoreText(entry(id,mid,'prediction')):'Прогноз не сохранён'];v.r=[[route('Сравнить со мной','compare'),route('О матче','info')],...(m.status==='finished'?[[route('Мой итог','after',1)]]:[])];}
  if(!after&&['grade','review','rank'].includes(s.screen)){v.t='Оценки пока недоступны';v.l=['Они откроются после публикации сыгравших игроков.'];v.r=[[route('К итогу','after')]];}
  db.prepare('INSERT INTO widget_usage VALUES(?,?,?,?,?) ON CONFLICT(user_id,match_id,step) DO UPDATE SET last_seen=excluded.last_seen').run(id,mid,(a==='save'?'saved:'+b:'screen:'+s.screen),Date.now(),Date.now());
  s.allowed=v.r.flat().filter(b=>!b[3]).map(b=>b[1]);if(v.cat!==undefined)s.allowed.push(...[1,2,3,4,5].map(n=>'grade:'+n));
  if(note)v.n=note;
  if(Buffer.byteLength(JSON.stringify(v))>1024){delete v.n;if(Buffer.byteLength(JSON.stringify(v))>1024)throw Error('Этот экран откройте в приложении');}
  db.prepare('UPDATE widget_flows SET data=?,revision=? WHERE user_id=? AND message_id=?').run(JSON.stringify(s),v.v,id,ctx.message_id);return v;
 });}
 return {begin,execute};
}

