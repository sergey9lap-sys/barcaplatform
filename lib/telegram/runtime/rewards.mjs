import quizBank from '../quiz.json' with {type:'json'};

const OFFSET=10800000,DAY=86400000;
export const moscowDay=(now=Date.now())=>new Date(now+OFFSET).toISOString().slice(0,10);
export function periodStart(period='day',now=Date.now()){
 const date=new Date(now+OFFSET);date.setUTCHours(0,0,0,0);
 if(period==='week')date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+6)%7));
 if(period==='month')date.setUTCDate(1);
 return date.getTime()-OFFSET;
}
const quest=(id,title,kind,period,target,reward,xp)=>({id,title,kind,period,target,reward,xp});
export const QUEST_SEEDS=[
 quest('daily-prediction','Сохранить прогноз','prediction','day',1,5,3),
 quest('daily-fantasy','Собрать фэнтези-тройку','fantasy','day',1,5,3),
 quest('daily-grade','Оценить игроков после матча','grade','day',1,5,3),
 quest('weekly-lineup','Три состава за неделю','lineup','week',3,25,15),
 quest('daily-lineup-v6','Собрать состав','lineup','day',1,5,3),
 quest('daily-checkin-v6','Ежедневный бонус','visit','day',1,5,2),
 quest('daily-quiz-v6','Ответить на вопрос дня','quiz','day',1,8,5),
 quest('daily-pack-v6','Состав, счёт и фэнтези на матч','match-pack','day',3,10,5),
 quest('daily-grades-v6','Оценить пять игроков','graded-players','day',5,6,3),
 ...[['prediction','Два прогноза за неделю'],['lineup','Два состава за неделю'],['fantasy','Две фэнтези-тройки за неделю'],['grade','Оценки за два матча']].map(([kind,title])=>quest('weekly-'+kind+'-v6',title,kind,'week',2,18,12)),
 quest('weekly-visits-v6','Три ежедневных бонуса','visit','week',3,20,10),
 quest('weekly-quiz-v6','Три верных ответа за неделю','quiz','week',3,25,15),
 quest('weekly-quiz-seven-v6','Семь верных ответов за неделю','quiz','week',7,50,25),
 quest('weekly-pack-v6','Подготовиться к двум матчам','match-pack','week',6,25,15),
 quest('weekly-grades-v6','Оценить 20 игроков за неделю','graded-players','week',20,25,15),
 quest('weekly-versatile-v6','Попробовать четыре раздела','variety','week',4,25,15),
 ...[['prediction','Пять прогнозов за месяц'],['lineup','Пять составов за месяц'],['fantasy','Пять фэнтези-троек за месяц'],['grade','Оценки за пять матчей']].map(([kind,title])=>quest('monthly-'+kind+'-v6',title,kind,'month',5,40,25)),
 quest('monthly-quiz-v6','15 верных ответов за месяц','quiz','month',15,70,40),
 quest('monthly-visits-v6','20 ежедневных бонусов','visit','month',20,75,40),
 quest('monthly-pack-v6','Подготовиться к пяти матчам','match-pack','month',15,60,35),
];
const achievement=(id,name,text,metric,target,reward,xp,art)=>({id,name,text,metric,target,reward,xp,image:'/telegram/collection/v6/achievement-'+art+'.webp'});
export const ACHIEVEMENTS=[
 achievement('first-match','Первый матч','Участвуйте в одном рассчитанном матче','matches',1,20,8,'match'),
 achievement('exact-score','Счёт угадан','Угадайте точный счёт одного матча','exact',1,30,10,'accuracy'),
 achievement('five-matches','Пять матчей','Участвуйте в пяти рассчитанных матчах','matches',5,50,20,'match'),
 achievement('three-friends','Смотрим вместе','Пригласите трёх активных друзей','friends',3,40,15,'friends'),
 ...[[1,'Первый прогноз'],[5,'Пять прогнозов'],[10,'Десять прогнозов'],[25,'25 прогнозов']].map(([n,name])=>achievement('prediction-'+n+'-v6',name,`Сохраните прогнозы на ${n} разных матчей`,'prediction',n,n===1?10:n*4,n===1?5:n*2,'accuracy')),
 ...[['lineup','Свой тренер'],['fantasy','Фэнтези-менеджер'],['grade','Голос после матча']].flatMap(([kind,label])=>[1,5,10].map(n=>achievement(kind+'-'+n+'-v6',`${label} · ${n}`,`${kind==='lineup'?'Соберите состав':kind==='fantasy'?'Сохраните фэнтези-тройку':'Оцените сыгравших'} для ${n} разных матчей`,kind,n,n===1?10:n*5,n===1?5:n*2,kind==='lineup'?'match':kind==='fantasy'?'collection':'accuracy'))),
 ...[[1,'Первый верный ответ'],[7,'Семь дней с верными ответами'],[30,'Знаток блауграны']].map(([n,name])=>achievement('quiz-'+n+'-v6',name,`Верно ответьте на вопросы в ${n} разных дней`,'quiz',n,n===1?10:n*3,n===1?5:n*2,'knowledge')),
 ...[[3,'Снова здесь'],[7,'Каждый день рядом'],[30,'30 ежедневных бонусов']].map(([n,name])=>achievement('visits-'+n+'-v6',name,`Заберите ежедневный бонус в ${n} разных дней`,'visit',n,n===3?15:n*2,n,'loyalty')),
 achievement('variety-three-v6','Перед матчем всё готово','Сохраните прогноз, состав и фэнтези-тройку хотя бы по одному разу','prematch-variety',3,15,8,'match'),
 achievement('variety-four-v6','Все четыре раздела','Попробуйте все четыре интерактива: прогноз, состав, фэнтези и оценки','variety',4,25,12,'match'),
 ...[[1,'Первая покупка'],[5,'Личная коллекция'],[10,'Десять покупок']].map(([n,name])=>achievement('collection-'+n+'-v6',name,`Приобретите ${n} разных платных оформлений за игровые монеты`,'purchases',n,n===1?10:n*5,n===1?5:n*2,'collection')),
 ...[[1,'Первый приглашённый друг'],[5,'Своя компания'],[10,'Десять приглашённых друзей']].map(([n,name])=>achievement('friends-'+n+'-v6',name,`Пригласите ${n} активных друзей с рассчитанным прогнозом`,'friends',n,n===1?15:n*10,n===1?5:n*3,'friends')),
 achievement('five-outcomes-v6','Пять верных исходов','Угадайте исход пяти рассчитанных матчей','outcomes',5,35,20,'accuracy'),
 achievement('perfect-lineup-v6','Одиннадцать из одиннадцати','Угадайте весь стартовый состав в рассчитанном матче','perfect-lineup',1,40,25,'match'),
 achievement('personal-style-v6','Настроить профиль','Выберите персонажа, фон и рамку в коллекции','personalization',3,15,8,'collection'),
];

export function createRewards({db,transaction,credit,fail}){
 if(!db.prepare('PRAGMA table_info(collection_quests)').all().some(column=>column.name==='xp'))db.exec('ALTER TABLE collection_quests ADD COLUMN xp INTEGER NOT NULL DEFAULT 0');
 db.exec(`CREATE TABLE IF NOT EXISTS collection_reward_experience(user_id TEXT NOT NULL REFERENCES users(id),key TEXT NOT NULL,xp INTEGER NOT NULL CHECK(xp>=0),created INTEGER NOT NULL,PRIMARY KEY(user_id,key));
 CREATE TABLE IF NOT EXISTS quiz_answers(user_id TEXT NOT NULL REFERENCES users(id),day TEXT NOT NULL,question_id TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,correct INTEGER NOT NULL DEFAULT 0,choice INTEGER,created INTEGER NOT NULL,PRIMARY KEY(user_id,day));
 CREATE TABLE IF NOT EXISTS personalization_actions(user_id TEXT NOT NULL REFERENCES users(id),field TEXT NOT NULL,item TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(user_id,field));
 CREATE INDEX IF NOT EXISTS quiz_user_correct ON quiz_answers(user_id,correct,created);`);
 const insert=db.prepare('INSERT OR IGNORE INTO collection_quests(id,title,kind,period,target,reward,enabled,xp) VALUES(?,?,?,?,?,?,1,?)');
 for(const q of QUEST_SEEDS)insert.run(q.id,q.title,q.kind,q.period,q.target,q.reward,q.xp);
 // Existing built-ins retain IDs, coin rewards, enabled state and prior claims.
 const oldLabels={"Счёт на табло": "Сохранить прогноз", "Три имени на матч": "Собрать фэнтези-тройку", "После финального свистка": "Оценить игроков после матча", "Три тренерских решения": "Три состава за неделю", "Моя стартовая одиннадцатка": "Собрать состав", "Сегодня с Барсой": "Ежедневный бонус", "Знаю свою Барсу": "Ответить на вопрос дня", "Готов к стартовому свистку": "Состав, счёт и фэнтези на матч", "Внимательный взгляд": "Оценить пять игроков", "Два прогноза — одна неделя": "Два прогноза за неделю", "Неделя у тренерской доски": "Два состава за неделю", "Две фэнтези-тройки": "Две фэнтези-тройки за неделю", "Разбор двух матчей": "Оценки за два матча", "Своя привычка": "Три ежедневных бонуса", "Три вопроса о главном": "Три верных ответа за неделю", "Неделя клубных знаний": "Семь верных ответов за неделю", "Дважды готов к матчу": "Подготовиться к двум матчам", "Ни один эпизод не потерян": "Оценить 20 игроков за неделю", "Вся игра целиком": "Попробовать четыре раздела", "Месяц точных ожиданий": "Пять прогнозов за месяц", "Пять стартовых идей": "Пять составов за месяц", "Месяц фэнтези-решений": "Пять фэнтези-троек за месяц", "Пять послематчевых разборов": "Оценки за пять матчей", "Память блауграны": "15 верных ответов за месяц", "Двадцать дней с Барсой": "20 ежедневных бонусов", "Пять полных приготовлений": "Подготовиться к пяти матчам", "Первый свисток": "Первый матч", "Пять матчей на связи": "Пять матчей", "Вижу следующий матч": "Пять прогнозов", "Десять ожиданий": "Десять прогнозов", "Четверть сотни прогнозов": "25 прогнозов", "Первая разгадка": "Первый верный ответ", "Неделя в голове": "Семь дней с верными ответами", "Месяц на своей стороне": "30 ежедневных бонусов", "Собираю историю": "Десять покупок", "Первый на трибуне": "Первый приглашённый друг", "Полный ряд друзей": "Десять приглашённых друзей", "Читаю ход матча": "Пять верных исходов", "От первого до последнего свистка": "Все четыре раздела", "Это моя Барса": "Настроить профиль"};
 for(const q of QUEST_SEEDS){const oldTitle=Object.keys(oldLabels).find(k=>oldLabels[k]===q.title);if(oldTitle)db.prepare('UPDATE collection_quests SET title=? WHERE id=? AND title=? AND kind=? AND period=? AND target=? AND reward=?').run(q.title,q.id,oldTitle,q.kind,q.period,q.target,q.reward);}
 for(const q of QUEST_SEEDS.slice(0,4))db.prepare('UPDATE collection_quests SET xp=? WHERE id=? AND kind=? AND period=? AND target=? AND reward=?').run(q.xp,q.id,q.kind,q.period,q.target,q.reward);
 const earned=id=>new Set(db.prepare('SELECT key FROM collection_claims WHERE user_id=?').all(id).map(row=>row.key));
 const rewardXP=(id,key,amount)=>{if(amount)db.prepare('INSERT OR IGNORE INTO collection_reward_experience VALUES(?,?,?,?)').run(id,key,amount,Date.now());};
 function snapshot(id){
  const ledger=db.prepare('SELECT key,delta,created FROM ledger WHERE user_id=?').all(id);
  const entries=db.prepare(`SELECT e.match_id,e.kind,e.data,l.created FROM entries e JOIN ledger l ON l.user_id=e.user_id AND l.key=('entry:'||e.match_id||':'||CASE WHEN e.kind='grade' THEN 'rating' ELSE e.kind END) WHERE e.user_id=?`).all(id).map(row=>({...row,kind:row.kind==='rating'?'grade':row.kind,data:JSON.parse(row.data)}));
  const quizzes=db.prepare('SELECT created FROM quiz_answers WHERE user_id=? AND correct=1').all(id);
  const league=db.prepare('SELECT match_id,kind,points FROM league_points WHERE user_id=?').all(id);
  const friends=db.prepare('SELECT COUNT(*) n FROM invitations WHERE inviter=? AND qualified IS NOT NULL').get(id).n;
  const personalized=db.prepare('SELECT COUNT(*) n FROM personalization_actions WHERE user_id=?').get(id).n;
  return {ledger,entries,quizzes,league,friends,personalized};
 }
 function metrics(s,since=0){
  const entries=s.entries.filter(e=>e.created>=since),unique=new Map(entries.map(e=>[e.match_id+':'+e.kind,e]));
  const rows=[...unique.values()],counts=Object.fromEntries(['prediction','lineup','fantasy','grade'].map(kind=>[kind,rows.filter(e=>e.kind===kind).length]));
  const grouped=new Map(),graded=new Set();for(const entry of rows){if(['prediction','lineup','fantasy'].includes(entry.kind)){const kinds=grouped.get(entry.match_id)||new Set();kinds.add(entry.kind);grouped.set(entry.match_id,kinds);}if(entry.kind==='grade')for(const pid of entry.data.ids||Object.keys(entry.data.grades||{}))graded.add(entry.match_id+':'+pid);}
  return {...counts,visit:s.ledger.filter(row=>row.key.startsWith('daily:')&&row.created>=since).length,quiz:s.quizzes.filter(row=>row.created>=since).length,'match-pack':[...grouped.values()].filter(set=>set.size===3).length*3+Math.max(0,...[...grouped.values()].filter(set=>set.size<3).map(set=>set.size)),'graded-players':graded.size,variety:Object.values(counts).filter(n=>n>0).length,'prematch-variety':['prediction','lineup','fantasy'].filter(kind=>counts[kind]>0).length,matches:new Set(s.league.map(row=>row.match_id)).size,exact:s.league.filter(row=>row.kind==='prediction'&&row.points===30).length,outcomes:s.league.filter(row=>row.kind==='prediction'&&row.points>=10).length,'perfect-lineup':s.league.filter(row=>row.kind==='lineup'&&row.points===22).length,purchases:s.ledger.filter(row=>row.key.startsWith('shop:')&&row.delta<0).length,friends:s.friends,personalization:s.personalized};
 }
 function quests(id,s=snapshot(id)){
  const claims=earned(id),cache=new Map();return db.prepare('SELECT * FROM collection_quests WHERE enabled=1').all().map(q=>{if(!cache.has(q.period))cache.set(q.period,metrics(s,periodStart(q.period)));const key=`quest:${q.id}:${moscowDay(periodStart(q.period))}`;return {...q,progress:Math.min(q.target,cache.get(q.period)[q.kind]||0),key,claimed:claims.has(key)};});
 }
 function achievements(id,s=snapshot(id)){const values=metrics(s),claims=earned(id);return ACHIEVEMENTS.map(a=>({...a,progress:Math.min(a.target,values[a.metric]||0),claimed:claims.has('achievement:'+a.id)}));}
 function quizState(id){
  const day=moscowDay(),row=db.prepare('SELECT * FROM quiz_answers WHERE user_id=? AND day=?').get(id,day),q=quizBank.questions.find(q=>q.id===row?.question_id)||quizBank.questions[Math.floor((Date.now()+OFFSET)/DAY)%quizBank.questions.length],closed=!!row?.correct||(row?.attempts||0)>=3;
  return {id:q.id,day,question:q.question,options:q.options,attempts:row?.attempts||0,remaining:Math.max(0,3-(row?.attempts||0)),correct:!!row?.correct,closed,choice:row?.choice??null,reward:10,xp:5,...(closed?{answer:q.answer,explanation:q.explanation,source:q.source}:{})};
 }
 return {
  quests,achievements,quizState,
  state(id){const s=snapshot(id);return {quests:quests(id,s),achievements:achievements(id,s),quiz:quizState(id)};},
  personalize(id,field,item){db.prepare('INSERT OR IGNORE INTO personalization_actions VALUES(?,?,?,?)').run(id,field,item,Date.now());},
  claim(id,key){return transaction(()=>{const q=quests(id).find(q=>q.key===key),a=achievements(id).find(a=>'achievement:'+a.id===key),r=q||a;if(!r)fail('Награда не найдена');if(r.claimed)fail('Награда уже получена');if(r.progress<r.target)fail('Сначала выполните условие');db.prepare('INSERT INTO collection_claims VALUES(?,?,?)').run(id,key,Date.now());credit(id,key,r.reward,'Награда: '+(r.title||r.name));rewardXP(id,key,r.xp||0);});},
  answerQuiz(id,input){return transaction(()=>{const current=quizState(id);if(current.closed)fail('Вопрос на сегодня уже завершён');if(input.questionId!==current.id)fail('Вопрос сменился — обновите страницу');if(!Number.isInteger(input.option)||input.option<0||input.option>3)fail('Выберите один ответ');const q=quizBank.questions.find(q=>q.id===current.id),correct=input.option===q.answer;db.prepare(`INSERT INTO quiz_answers VALUES(?,?,?,?,?,?,?) ON CONFLICT(user_id,day) DO UPDATE SET attempts=quiz_answers.attempts+1,correct=excluded.correct,choice=excluded.choice`).run(id,current.day,current.id,1,correct?1:0,input.option,Date.now());if(correct){credit(id,'quiz:'+current.day,10,'Верный ответ: вопрос дня');rewardXP(id,'quiz:'+current.day,5);}return quizState(id);});},
 };
}
