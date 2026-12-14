"use client";
import {MediaImage} from "./media-image";
import {useEffect,useState} from 'react';
import {Button} from '@/components/ui/button';
import {assetPath} from '@/lib/asset-path';
import type {QuizState} from '@/lib/telegram/types';

export function DailyQuiz({quiz,api,run,refresh,busy}:{quiz?:QuizState;api:(path:string,data?:unknown)=>Promise<any>;run:(fn:()=>Promise<void>)=>void;refresh:()=>Promise<void>;busy:boolean}){
 const [choice,setChoice]=useState<number|null>(null),[message,setMessage]=useState('');
 useEffect(()=>{setChoice(null);setMessage('');},[quiz?.day]);
 if(!quiz)return null;
 return <section id="daily-quiz" className="tg-daily-quiz"><div className="tg-quiz-heading"><MediaImage src={assetPath('/telegram/collection/v6/achievement-knowledge.webp')} alt="" width="88" height="88" loading="lazy"/><div><h2>Вопрос дня о Барсе</h2><p>{quiz.correct?'Верный ответ сохранён':quiz.closed?'Сегодняшний вопрос завершён':`За верный ответ: ${quiz.reward} монет и ${quiz.xp} опыта`}</p></div></div><h3>{quiz.question}</h3><form onSubmit={event=>{event.preventDefault();if(choice===null)return;run(async()=>{const result=await api('quiz',{questionId:quiz.id,option:choice});setMessage(result.result.correct?'Верно! Награда уже в профиле':result.result.closed?'Попытки закончились. Завтра будет новый вопрос':'Пока не угадали — попробуйте ещё');setChoice(null);await refresh();});}}><fieldset disabled={busy||quiz.closed}><legend className="sr-only">Выберите ответ на вопрос дня</legend><div className="tg-quiz-options">{quiz.options.map((option,index)=><label className={`tg-quiz-option${choice===index?' is-selected':''}${quiz.closed&&quiz.answer===index?' is-correct':''}`} key={option}><input type="radio" name="daily-quiz-answer" value={index} checked={choice===index} onChange={()=>setChoice(index)}/><span>{option}</span></label>)}</div></fieldset>{!quiz.closed?<><p className="tg-note">Осталось попыток: {quiz.remaining} из 3</p><Button disabled={busy||choice===null}>{busy?'Проверяем ответ…':'Ответить'}</Button></>:<div className="tg-quiz-explanation"><p>{quiz.explanation}</p>{quiz.source?<a href={quiz.source} target="_blank" rel="noreferrer">Источник: официальный сайт клуба</a>:null}<p className="tg-note">Новый вопрос появится завтра</p></div>}{message?<p role="status">{message}</p>:null}</form></section>;
}
