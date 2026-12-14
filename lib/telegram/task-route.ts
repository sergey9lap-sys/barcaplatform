import type {State} from './types';
export function taskRoute(kind:string,s:State){
 if(kind==='quiz')return '/profile?tab=tasks#daily-quiz';
 if(kind==='visit')return '/profile?tab=tasks#daily-bonus';
 if(kind==='fantasy')return '/fantasy';
 if(['grade','rating','graded-players'].includes(kind))return '/ratings';
 return s.activeMatch?`/matches/${s.activeMatch}${kind==='lineup'?'?tab=lineup':''}`:'/matches';
}
export function taskAvailable(kind:string,s:State){
 if(kind==='quiz'||kind==='visit')return true;
 if(['grade','rating','graded-players'].includes(kind))return s.matches.some(m=>m.id===s.ratingMatch&&m.status==='finished'&&m.played?.length&&!m.gradingClosed);
 return s.matches.some(m=>m.id===s.activeMatch&&m.status==='upcoming'&&m.reviewed&&Date.parse(m.kickoff)>s.serverTime);
}
