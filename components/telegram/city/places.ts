import type {Game} from '@/lib/telegram/types';

export interface Place {
  id:string; name:string; object:string; art:string; district:string;
  pin:[number,number]; neighbors:string[]; links:[string,string][];
}
export const places:Place[]=[
  {id:'plaza',name:'Площадь «Камп Ноу»',object:'Матчевая афиша',art:'plaza',district:'Les Corts',pin:[28,32],neighbors:['arena','street','kiosk','courtyard','training'],links:[['Ближайший матч','@match'],['Календарь','/matches'],['Разделы клуба','/club']]},
  {id:'arena',name:'Трибуна «Камп Ноу»',object:'Вход на трибуну',art:'arena',district:'Spotify Camp Nou',pin:[22,13],neighbors:['plaza','news','field'],links:[['Матч-центр','@match'],['Состав на матч','@lineup'],['Прогноз счёта','@prediction'],['Статистика','@espn'],['Лига болельщиков','/leaderboards']]},
  {id:'street',name:'Улица скаутов',object:'Дверь бюро',art:'street',district:'Les Corts',pin:[51,48],neighbors:['bureau','alley','plaza','shop'],links:[]},
  {id:'bureau',name:'Бюро скаутов',object:'Последнее трансферное досье',art:'bureau',district:'Les Corts',pin:[52,32],neighbors:['street'],links:[['Трансферы и сравнение игроков','/club?tab=transfers'],['Доска соперника','/community?tab=dossier']]},
  {id:'training',name:'База Жоана Гампера',object:'У кромки поля',art:'training',district:'Sant Joan Despí',pin:[85,15],neighbors:['locker','plaza'],links:[['Академия и аренды','/club?tab=academy'],['Фэнтези-тройка','@fantasy']]},
  {id:'locker',name:'Раздевалка и штаб',object:'Тренерская доска',art:'locker',district:'Командная зона',pin:[78,26],neighbors:['training','tunnel'],links:[['Тактическая доска','/club?tab=tactics'],['План ротации','/club?tab=rotation'],['Выбрать состав','@lineup']]},
  {id:'tunnel',name:'Тоннель к полю',object:'Выход на газон',art:'tunnel',district:'Камп Ноу',pin:[35,21],neighbors:['locker','field'],links:[]},
  {id:'field',name:'Поле «Камп Ноу»',object:'Матч у кромки поля',art:'field',district:'Камп Ноу',pin:[10,32],neighbors:['tunnel','arena'],links:[['Открыть матч','@match'],['Статистика матча','@espn']]},
  {id:'bar',name:'Клуб болельщиков',object:'Стол болельщиков',art:'bar',district:'Les Corts',pin:[10,75],neighbors:['alley','courtyard'],links:[['Прогноз счёта и игровые ставки','@prediction'],['Мини-прогнозы и разбор','/fan-zone'],['Игры клуба','/fan-zone?tab=club'],['Обсуждения','/community'],['Настроение после матча','/community?tab=pulse'],['Прогноз на сезон','/community?tab=season'],['Карта болельщиков','/community?tab=map']]},
  {id:'museum',name:'Музей «Барсы»',object:'Витрина трофеев',art:'museum',district:'Les Corts',pin:[26,52],neighbors:['courtyard','shop'],links:[['Музей клуба','/club?tab=museum'],['Узнай Барсу','/club?tab=quiz'],['Вопрос дня','/#daily-quiz'],['Ваш выбор','/club?tab=tournaments']]},
  {id:'shop',name:'Клубный магазин',object:'Витрина шарфов',art:'shop',district:'Les Corts',pin:[69,55],neighbors:['street','museum','home'],links:[['Магазин и покупки','/shop']]},
  {id:'home',name:'Дом болельщика',object:'Шкафчик и альбом',art:'home',district:'Les Corts',pin:[85,81],neighbors:['shop','kiosk'],links:[['Мой профиль и коллекция','/profile'],['Мой прогресс и награды','/#daily-progress'],['Альбом','/club?tab=album'],['Моя история','/club?tab=history'],['Путь болельщика','/journey']]},
  {id:'kiosk',name:'Газетный киоск',object:'Свежий выпуск',art:'kiosk',district:'Les Corts',pin:[29,84],neighbors:['home','plaza','news'],links:[['Расписание матчей','/matches'],['Мой выпуск к матчу','/club?tab=issue']]},
  {id:'news',name:'Пресс-центр',object:'Стол редактора',art:'news',district:'Spotify Camp Nou',pin:[51,20],neighbors:['arena','kiosk'],links:[['Оценить игроков','/ratings'],['Мой выпуск','/club?tab=issue'],['Итоги и таблица лиги','/leaderboards']]} ,
  {id:'alley',name:'Переулок болельщиков',object:'Окно клуба',art:'alley',district:'Les Corts',pin:[30,61],neighbors:['street','bar'],links:[]},
  {id:'courtyard',name:'Двор у музея',object:'Арка музея',art:'courtyard',district:'Les Corts',pin:[18,64],neighbors:['bar','museum','plaza'],links:[]}
];
export function destination(link:string,game?:Game){
  if(!link.startsWith('@'))return link;
  if(link==='@fantasy')return game?'/fantasy?match='+encodeURIComponent(game.id):'/fantasy';
  if(!game)return '/matches';
  return '/matches/'+encodeURIComponent(game.id)+(link==='@match'?'':'?tab='+link.slice(1));
}
export function cityFixture(matches:Game[],now:number){
  const day=(ms:number)=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Europe/Madrid'});
  const ordered=matches.filter(m=>m.status!=='cancelled').sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff));
  const today=ordered.find(m=>day(Date.parse(m.kickoff))===day(now));
  return {game:today||ordered.find(m=>m.status==='upcoming'&&Date.parse(m.kickoff)>=now),matchday:!!today};
}
