// These are local, fictional neighbours. Store only a meeting count and a
// fixed answer code, chapter index and last episode day per resident. No account names, locations or chat history.
export const neighbours={
 biel:{name:'Бьель',detail:'У клуба',intro:'Обычно собираемся здесь. А ты где смотришь?',
  again:'Знакомое лицо! Сегодня с нами?',regular:'Как раз тебя ждали. Шарф взял?',
  choices:[
   ['В клубе','Тогда держу тебе место у окна.','Твоё место у окна свободно. Заходи!','Как обычно, у окна? Я подвинусь.'],
   ['Дома','Тогда кричи погромче. Услышим!','Снова дома смотришь? Давай с нами!','Как всегда, дома? Заходи после свистка!']]},
 quim:{name:'Ким',detail:'Газетный киоск',intro:'Каждое утро откладываю один выпуск. С чего начинаешь?',
  again:'А, снова ты! С какой страницы начнём?',regular:'Для своих всегда найдётся экземпляр.',
  choices:[
   ['С обложки','Держи. Только из печати!','Тебе с обложки, помню. Вот свежий номер.','Как обычно, первую полосу тебе.'],
   ['С конца','Ха! Я тоже начинаю с конца.','Уже знаю, тебе последнюю полосу!','Последнюю страницу тебе оставил.']]},
 nil:{name:'Нил',detail:'Курьер',intro:'Утром везу газеты, вечером сам за них в очереди.',
  again:'Снова встретились! Я на второй круг.',regular:'Узнал тебя ещё с перекрёстка!',
  choices:[['Доброго пути!','Спасибо! До встречи у киоска.','И тебе доброго пути, как ты говоришь!','Спасибо за удачу в дороге. Ещё круг?']]},
 pau:{name:'Пау',detail:'С газетой',intro:'Один выпуск на двоих. Хочешь, покажу?',
  again:'Привет! Опять читаем вместе?',regular:'Для тебя я эту страницу и придержал.',
  choices:[['Показывай','Смотри, вот тут, под заголовком.','Как в прошлый раз, читаем вдвоём?','Не начинаю читать без тебя!']]},
 marc:{name:'Марк',detail:'В синей шапке',intro:'Я по шарфу Бьеля в любой толпе найду.',
  again:'А, привет! Видишь наш шарф?',regular:'Свои идут! Бьель, подвинься.',
  choices:[['Махни мне!','Видишь синюю шапку? Я здесь!','Машу тебе, как в прошлый раз!','Снова ты! Видишь меня?']]},
 pere:{name:'Пере',detail:'Лес-Кортс',intro:'Я хожу здесь с тех пор, как дед водил меня на матчи.',
  again:'Вот и ты. По старому маршруту?',regular:'Хорошо, что наши прогулки совпадают.',
  choices:[['А дед где сидел?','Высоко за воротами. Я с тех пор тоже.','Помнишь, я рассказывал про деда? Всё там же сижу.','Привет! С верхнего яруса город как на ладони.']]},
 ona:{name:'Она',detail:'На пути к стадиону',intro:'Я рисую трибуны. Что оставить на первом плане?',
  again:'Узнаю тебя! Поможешь с рисунком?',regular:'Привет! Опять ищу сюжет по дороге на стадион.',
  choices:[
   ['Шарфы','Согласна. Чтобы как волна!','Помнишь те шарфы? Я нарисовала целую трибуну.','Видишь шарфы? Вспомнила твой совет.'],
   ['Лица','Точно. За секунду до гола.','Ты советовал рисовать лица. Теперь ищу знакомые!','Опять рисую лица по твоему совету.']]}
}

// On return the familiar answer gets a different follow-up. A different
// choice replaces the preference instead of permanently locking it in.
const followUps={
 biel:[['Уже иду!','Тогда встречаемся у окна.'],['Загляну позже','До встречи после игры!']],
 quim:[['Спасибо, Ким!','Завтра ещё один отложу.'],['Как всегда!','Тогда начнём с конца, вдвоём.']],
 pere:[['А почему так высоко?','Дед говорил, оттуда видно, как рождается гол.']],
 marc:[['Вижу тебя!','Вот и договорились. Ищи меня по шапке.']],
 nil:[['Как дорога?','До киоска под горку. Обратно труднее!']],
 pau:[['Что пишут?','Сначала фотографии. Потом спорим о тексте!']],
 ona:[['А дальше?','Теперь хочу поймать момент, когда шарфы опускают.'],['Кого рисуешь?','Того, кто первым вскочит с места!']]
}

// Only advance a chapter after the visitor replies. Separate from the
// greeting counter so walking in circles cannot unlock the whole story.
const chapters={
 pere:[['В кармане старого пальто я нашёл наш первый билет. Уголок оторван. Помнишь, куда мы с дедом ходили?','За ворота?','Точно! Схожу к Киму, у него могут быть газеты с той игры.'],['Ким нашёл снимок нашей трибуны. Там мальчишка на плечах у деда, видишь?','Это ты?','Да. Она обещала перерисовать снимок. Спроси её про верхний ряд.']],
 quim:[['Пере попросил найти старый снимок. Я перелистал целую зиму!','Нашёл?','Да, между отчётом о матче и объявлением о продаже велосипеда.'],['Хочешь, буду откладывать тебе по утрам номер?','Договорились','Твой экземпляр под прилавком. Начнём с любимой страницы.']],
 ona:[['Я рисую верхний ряд. Там дед держит мальчика на плечах.','Это же Пере!','Узнал! Только не рассказывай ему. Хочу подарить на следующей игре.'],['Вчера вручила Пере рисунок. Он заметил одну ошибку.','Какую?','Говорит, дед никогда не носил шляпу. Теперь рисую кепку.']],
 marc:[['Как мы с Бьелем познакомились, знаешь?','Как?','Сели на одно место. На моём билете оказалась вчерашняя дата.'],['С тех пор Бьель всегда проверяет наши билеты.','А ты?','А я проверяю, чтобы он не забыл шарф.']],
 nil:[['Сегодня проехал мимо киоска дважды.','Забыл газеты?','Нет, Пау забыл забрать свой номер. Пришлось догонять!']],
 pau:[['Получил газету прямо на ходу. Нил догнал меня возле клуба.','И что на обложке?','Шарф Бьеля на всю полосу. Сам он в кадр не попал.']],
 biel:[['Знаешь, почему мой шарф такой длинный?','Почему?','Мама довязывает по полосе за каждый наш выезд.'],['На первом выезде я потерял этот шарф.','Как нашёл?','Марк пробежал два квартала за автобусом. Так что теперь держу крепче.']]
}
export function acquaintance(profile,storage,story={},indoors=false){
 const key=profile!=null&&profile!==''?'bv:neighbours:1:'+profile+':':null
 const memory=new Map()
 function read(id){
  if(memory.has(id))return memory.get(id)
  let record
  try{if(key)record=JSON.parse((storage??globalThis.localStorage).getItem(key+id))}catch{}
  const count=Number.isSafeInteger(record?.count)&&record.count>0?Math.min(record.count,999):0
  const choice=count&&Number.isInteger(record?.choice)&&neighbours[id].choices[record.choice]?record.choice:-1
  return {count,choice}
 }
 function save(id,data){
  memory.set(id,data)
  try{if(key)(storage??globalThis.localStorage).setItem(key+id,JSON.stringify(data))}catch{}
 }
 return id=>{
  const person=neighbours[id],{count,choice}=read(id)
  const remembered=person.choices[choice]
  let resultReply=false
  let text=remembered?remembered[2+(count+1)%2]:!count?person.intro:count%2?person.again:person.regular
  const matchKey=key&&key+'club-night'
  if(matchKey&&id==='biel'){
   try{
    const book=storage??globalThis.localStorage
    const prior=JSON.parse(book.getItem(matchKey)||'{}')
    if(story.finished&&prior.id===story.finished&&!prior.noted){
     text=story.exact?'Ты угадал '+story.score+'! Марк до сих пор спрашивает, как ты это сделал.':prior.stadium?'Как тебе игра? Мы с Марком до сих пор без голоса.':prior.choice===1?'Как тебе концовка? У нас за столиком всё ещё спорят.':'Спасибо за компанию! В следующий раз опять у окна?'
     resultReply=true
     book.setItem(matchKey,JSON.stringify({...prior,noted:true}))
    }else if(story.game&&prior.id===story.game&&prior.choice===0&&indoors&&story.club)text='А вот и ты! Я придержал тебе стул у окна. Отсюда видно весь экран.'
    else if(story.away&&story.matchday&&!indoors)text='Сегодня выезд. Марк уже ищет столик у экрана. Ты с нами?'
   }catch{}
  }
  const homeGame=id==='biel'&&story.matchday&&!story.away&&!indoors
  if(homeGame)text='Мы с Марком идём на стадион. Ты сегодня с нами?'
  const chapterKey=key&&key+'chapter:'+id
  const today=story.today
  let part=0,episode=null,days=0,lastDay=null
  if(chapterKey&&today&&choice>=0){
   try{
    const record=JSON.parse((storage??globalThis.localStorage).getItem(chapterKey)||'{}')
    part=Number.isInteger(record.part)?record.part:0
    days=Number.isSafeInteger(record.days)?Math.max(0,Math.min(record.days,999)):0
    lastDay=record.day
    if(lastDay!==today&&!homeGame&&!resultReply&&!(id==='biel'&&story.matchday))episode=chapters[id]?.[part]
   }catch{}
  }
  if(episode)text=episode[0]
  const bond=choice<0?'':days>=5?'Друг квартала':days>=3?'Приятель':'Знакомый'
  const current={count:Math.min(999,count+1),choice}
  save(id,current)
  let answered=false
  return {id,bond,name:person.name,detail:person.detail,known:!!count,text,choice,
   options:episode?[episode[1]]:homeGame?['На трибуну','Смотрю дома']:person.choices.map((c,i)=>i===choice?followUps[id][i][0]:c[0]),
   reply(index){
    if(answered||(episode&&index!==0)||!Number.isInteger(index)||!person.choices[index])return
    answered=true
    if(chapterKey&&today&&lastDay!==today){
     try{(storage??globalThis.localStorage).setItem(chapterKey,JSON.stringify({part:part+Number(!!episode),day:today,days:days+1}))}catch{}
    }
    if(episode)return episode[2]
    if(matchKey&&id==='biel'&&story.game&&story.game!==story.finished){
     try{(storage??globalThis.localStorage).setItem(matchKey,JSON.stringify({id:story.game,choice:index,stadium:homeGame}))}catch{}
    }
    save(id,{...current,choice:index})
    if(homeGame)return index===0?'Ищи нас по полосатому шарфу!':'Тогда услышим тебя с трибуны!'
    return index===choice?followUps[id][index][1]:person.choices[index][1]
   }}
 }
}

// An actual encounter requires a short stop. Re-arm only after walking away.
// One speaker at a time, even when several friends share a doorway.
export function encounters(meet){
 const greeted=new Set()
 let candidate,wait=0,active,until=0,next=0,leave=null
 function step(people,time,dt,walking){
  for(const id of greeted)if(!people.some(p=>p.id===id&&p.body?.visible!==false&&p.distance<4.35))greeted.delete(id)
  if(active){
   const here=people.find(p=>p.id===active.id&&p.visible)
   if(time<until&&here?.visible&&here.distance<3.32)return active
   leave=active.id;next=time+1.4;active=null
  }
  const nearest=walking||time<next?null:people.filter(p=>p.visible&&p.ready&&p.distance<p.radius&&!greeted.has(p.id))
   .sort((a,b)=>a.distance-b.distance)[0]
  if(!nearest||candidate!==nearest.id){candidate=nearest?.id;wait=0}
  if(nearest&&(wait+=dt)>=.52){
   greeted.add(candidate)
   active=meet(candidate)
   if(nearest.detail)active.detail=nearest.detail
   active.began=time
   until=time+8
   wait=0
  }
  return active
 }
 function answer(index,time){
  if(!active||time>=until)return
  const text=active.reply(index)
  if(!text)return
  active.text=text;active.choice=index;active.answered=time;until=time+3.6
  return active
 }
 return {step,answer}
}
