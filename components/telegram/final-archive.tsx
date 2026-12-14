'use client';
import {useState} from 'react';
import {assetPath} from '@/lib/asset-path';
import './final-archive.css';

// Photographs from the matching FC Barcelona archive pages, kept local.
export const finals=[
 {year:1992,date:'20 мая',site:'Уэмбли',source:1670167,alt:'Празднование на поле с первым Кубком европейских чемпионов',question:'Как был забит единственный мяч?',answers:['С пенальти','Со штрафного','После углового'],correct:1,story:'Основное время закончилось без голов. В дополнительное Куман пробил со штрафного. На этом снимке с «Уэмбли» у команды уже есть то, за чем она ехала в Лондон.'},
 {year:2006,date:'17 мая',site:'Стад де Франс',source:2142175,alt:'Команда после победы над «Арсеналом» в Париже',question:'Кто отдал обе голевые передачи?',answers:['Роналдиньо','Иньеста','Ларссон'],correct:2,story:'Ещё за четверть часа до конца «Барса» проигрывала. Вышедший со скамейки Ларссон сначала нашёл Это’О, а затем вывел Беллетти к воротам.'},
 {year:2009,date:'27 мая',site:'Олимпико',source:1649933,alt:'Месси целует голубую бутсу после гола в Риме',question:'Чем Месси забил тот самый гол?',answers:['Головой','Левой ногой','Правой ногой'],correct:0,story:'На фото Лео целует бутсу. А мяч, после которого сделан этот снимок, он отправил в ворота головой. Хави навесил справа, и счёт стал 2:0.'},
 {year:2011,date:'28 мая',site:'Уэмбли',source:2160925,alt:'Эрик Абидаль с капитанской повязкой поднимает кубок',question:'Кто передал капитанскую повязку Абидалю?',answers:['Хави','Пуйоль','Вальдес'],correct:1,story:'Посмотри на левую руку Эрика. Пуйоль уступил ему право первым поднять трофей. На общей фотографии этот маленький кусочек ткани рассказывает целую историю.'},
 {year:2015,date:'6 июня',site:'Олимпиаштадион',source:4277675,alt:'Игроки «Барселоны» с кубком в Берлине',question:'Кто забил победный гол при счёте 1:1?',answers:['Ракитич','Неймар','Суарес'],correct:2,story:'Ракитич открыл счёт, Мората сравнял. После удара Месси Буффон отбил мяч перед собой, а Суарес оказался первым на добивании. Неймар поставил точку уже в добавленное время.'}
];
export function FinalArchive({year,onSound}:{year:number;onSound?:()=>void}){
 const item=finals.find(x=>x.year===year)!;
 const [answer,pick]=useState<number|null>(null);
 return <section className="bv-final-print">
  <small>{item.site} · {item.date} {year}</small>
  <figure><img src={assetPath('/telegram/hall/'+year+'.jpg')} alt={answer===null?'Фотография с финала · '+item.year:item.alt}/><figcaption>{answer===null?'Архив «Барселоны» · финал '+item.year:item.alt}</figcaption></figure>
  <h3>{item.question}</h3>
  <div className="bv-final-options">{item.answers.map((v,i)=><button key={v} aria-pressed={answer===i} data-right={answer!==null&&i===item.correct} onClick={()=>{if(answer===null){pick(i);onSound?.()}}} aria-disabled={answer!==null}>{answer!==null&&i===item.correct?'✓ ':''}{v}</button>)}</div>
  {answer!==null&&<p role="status"><b>{answer===item.correct?'Верно! ':'Ответ — '+item.answers[item.correct]+'. '}</b>{item.story}</p>}
  <a href={'https://www.fcbarcelona.com/en/news/'+item.source} target="_blank" rel="noopener noreferrer">Фото и история · FC Barcelona ↗</a>
 </section>
}
