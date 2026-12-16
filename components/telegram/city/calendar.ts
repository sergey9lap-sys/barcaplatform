import type {Game} from '@/lib/telegram/types'
export const day=(t:number|string)=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})
export const date=(t:number|string)=>new Date(t).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})
export const fixture=(g:Game)=>g.home+(g.status==='finished'&&g.homeScore!=null&&g.awayScore!=null?' '+g.homeScore+' : '+g.awayScore+' ':' — ')+g.away
export function calendar(games:Game[],now:number,active?:string){
 const today=day(now),hour=Number(new Date(now).toLocaleTimeString('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}))
 const phase=hour<7||hour>=21?'night':hour>=17?'gold':hour<10?'dawn':'day'
 const valid=games.filter(g=>g.reviewed&&g.status!=='cancelled'&&Number.isFinite(Date.parse(g.kickoff))).sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff))
 const latest=valid.filter(g=>g.status==='finished'&&g.homeScore!=null&&g.awayScore!=null&&Date.parse(g.kickoff)<=now).at(-1)
 const live=valid.find(g=>g.status==='upcoming'&&Date.parse(g.kickoff)<=now&&now-Date.parse(g.kickoff)<180*60000)
 const future=valid.filter(g=>g.status==='upcoming'&&Date.parse(g.kickoff)>now)
 const next=future.find(g=>g.id===active)||future[0]
 const recent=latest&&(day(latest.kickoff)===today||now-Date.parse(latest.kickoff)<8*3600000)
 const game=live||(recent&&(!next||day(next.kickoff)!==today)?latest:next)
 const away=!!game&&game.away==='Барселона'
 const todayGame=!!game&&day(game.kickoff)===today
 const tomorrow=!!game&&day(game.kickoff)===day(now+86400000)
 const final=game?.status==='finished'
 const diff=final?(Number(game.homeScore)-Number(game.awayScore))*(game.home==='Барселона'?1:-1):0
 const clasico=!!game&&/реал мадрид|real madrid/i.test(game.home+' '+game.away)
 const label=final?(game.museumTitle?'Парад чемпионов':diff>0?'Вечер победы':diff===0?'Ничья':'После матча'):todayGame?(clasico?'Эль-Класико':'День матча'):tomorrow?'Накануне матча':'Прогулка по городу'
 return {phase,label,latest,game,live,next,away,todayGame,tomorrow,clasico,parade:final&&!!game.museumTitle,festive:todayGame||tomorrow,win:diff>0,quiet:diff<0,today}
}
export const actions:Record<string,string>={plaza:'Афиша площади',stadium:'Мой абонемент',locker:'Открыть шкафчики',tunnel:'Выход на газон',field:'Взгляд с поля',home:'Обставить комнату',hall:'Телевизор из архива',courtyard:'Загадка смотрителя',training:'Мои воспитанники',street:'Сравнение вслепую',office:'Конверт Деку',bar:'Спор за столом',news:'Стол редактора',kiosk:'Листать газету',alley:'Снять мурал',shop:'Примерочная'}
export const people:Record<string,string[]>={
 plaza:['Мерсе · хозяйка площади','Часы на площади идут по Барселоне. Время начала игры на билете указано по Москве.'],
 stadium:['Тони · контролёр','Место закреплено за тобой. Пропустишь игру — прошлые билеты останутся.'],
 locker:['Рамон · хранитель формы','Выбери футболку. После объявления состава сверим твою команду со стартовой.'],
 training:['Ориоль · скаут','Запиши троих. Потом проверим, кто сыграл за основу после твоего выбора.'],
 street:['Ориоль · скаут','На минуту закроем имена. Посмотрим, кого выберешь без громкой фамилии.'],
 office:['Ориоль · скаут','Сохрани план до закрытия окна. Здесь останется копия, даже если ты передумаешь.'],
 bar:['Пау · хозяин бара','Выбирай до объявления состава. За столом считаем только настоящие голоса.'],
 kiosk:['Нурия · газетчица','Отложить для тебя выпуск? Вырезки остаются в домашнем альбоме.'],
 hall:['Жоан · смотритель','Крути ручку приёмника. У каждого финала свой канал.'],
 courtyard:['Жоан · смотритель','За тремя фрагментами спрятан один финал. Узнаёшь?'],
 alley:['Лайя · художница','Выбери фрагмент стены и забери снимок домой.']
}
export const decor:Record<string,string>={flag:'Флаг',scarf:'Шарф',clock:'Часы',print:'Постер',lamp:'Торшер',palm:'Пальма',seat:'Кресло',empty:'Свободно'}
export const districts:Record<string,string[]>={ 'Стадион':['locker','tunnel','field','stadium'],'Исторический квартал':['plaza','courtyard','hall','alley'],'Квартал кулес':['bar','kiosk','news','shop','home'],'Спортивный квартал':['training','street','office']}
