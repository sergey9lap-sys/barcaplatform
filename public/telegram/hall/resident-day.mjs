// Appointments in Barcelona time. resident-travel layers the journeys and
// temporary absences over this base schedule.
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'})
export const styles={quim:'local',nil:'courier',pau:'reader',biel:'member',marc:'visitor',ona:'ona',pere:'pere'}
export const hours=[
 [1,'Ночь'],[5,'Раннее утро'],[10,'До обеда'],[13,'Обед'],[16,'После обеда'],[19,'Вечер'],[23,'Поздний вечер']
]
// Positions in metres, reserved clear of the five stops and the host.
// Each pair has a separate pocket of space next to their shared activity.
export const corners={
 plaza:[-1.45,.64],alley:[1.81,1.72],kiosk:[-1.65,-.64],news:[.47,.56],
 bar:[-1.37,1.08],shop:[1.4,1.46],courtyard:[2.47,2.26],stadium:[-.23,1.51]
}
export function dayPlan({now=Date.now(),hour,calendar={}}={}){
 const local=hour??Number(clock.format(now))
 const slot=hours.filter(([h])=>h<=local).at(-1)?.[0]??23
 const game=calendar.todayGame
 const rooms={},outside=[]
 function pair(room,kind,ids,title,...lines){
  rooms[room]={room,kind,ids,title,lines}
 }
 const kiosk=['quim','nil','pau'],club=['biel','marc']
 switch(slot){
  case 5:
   outside.push(...kiosk)
   pair('plaza','coffee',['pere','biel'],'Первый кофе',
    'Бьель, дед всегда приводил меня сюда до открытия касс.','И где вы стояли?','На этом самом месте. Только кофе мне ещё не давали.','Завтра я первый займу очередь!')
   pair('alley','sketch',['ona','marc'],'Портрет на стене',
    'Марк, замри. Осталось дорисовать шапку.','А если я её сниму?','Тогда тебя даже Бьель не узнает.','Ладно, оставлю!')
   break
  case 10:
   outside.push(...club,'pere')
   pair('kiosk','paper',['pau','quim'],'Спор о первой полосе',
    'Ким, а где обещанный портрет Марка?','Переверни. На первой полосе весь квартал.','Ага! Узнал синюю шапку.','Я знал, что найдёшь.')
   pair('news','sketch',['ona','nil'],'В редакции',
    'Видел мой рисунок в утреннем выпуске?','Видел. А можно автограф?','Тогда давай свой экземпляр.','Вот. А Марку я сам отнесу!')
   break
  case 13:
   outside.push('ona')
   pair('bar','coffee',['pere','quim'],'Перерыв у окна',
    'Ким, на фото в газете я совсем седой.','Пере, ты такой и есть!','Зато с трибуны ещё вижу лучше тебя.','За это и выпьем кофе.')
   pair('shop','scarf',club,'Выбирают шарф',
    'Марк, этот видно с верхнего яруса?','Подними повыше!','Так?','Теперь и с Монжуика видно.')
   pair('plaza','paper',['pau','nil'],'Газета на двоих',
    'Нил, ты развёз весь тираж. Себе оставил?','Опять забыл. Дашь почитать?','Бери половину. Мне только спорт.','Так тут же всё про спорт!')
   break
  case 16:
   outside.push(...kiosk,...club,'pere','ona')
   break
  case 19:
   outside.push('ona')
   if(game&&calendar.away){
    pair('bar',calendar.quiet?'paper':'scarf',club,'Выезд у телевизора','Марк, отсюда экран видно?','Да. Только шарф на угловых опускай!','Ещё кому-нибудь место оставить?','У окна есть свободный стул.')
   }else if(game){
    pair('stadium',calendar.quiet?'paper':'scarf',club,'Встреча на трибуне',
     'Марк, я здесь! У самого прохода.','Я тебя по шарфу нашёл.','Вон Пере ходил на тот верхний ярус.','В следующий раз возьмём его с собой.')
   }else{
    pair('bar','scarf',club,'В клубе болельщиков',
     'Узнал этот шарф?','Тот самый, с первого выезда?','Мама связала. Каждый год добавляет полосу.','Скоро на весь сектор хватит!')
   }
   pair('courtyard','paper',['pau','pere'],'Старый снимок',
    'Пере, посмотри, кто тут на трибуне?','Вон у ограды мой дед. А рядом я.','Вот этот малыш на плечах?','А как ещё я мог увидеть поле?')
   pair('kiosk','bundle',['nil','quim'],'Последняя доставка',
    'Ким, последняя пачка!','Давай сюда. Один экземпляр для тебя.','Можно с автографом художницы?','Тогда завтра приходи пораньше.')
   break
  case 23:
   pair('bar','coffee',['quim','pere'],'После закрытия киоска',
    'Всё, Пере. Тираж разошёлся.','А мне ты оставил?','Конечно. Вон там, за стойкой.','Тогда кофе сегодня за мной.')
   pair('plaza','sketch',['ona','pau'],'Вечерний набросок',
    'Пау, свет вон в том окне ещё горит?','Да. Ким опять забыл выключить.','Подожди, я добавлю его на рисунок.','А я пока позвоню Киму.')
 }
 return {slot,rooms,outside}
}
