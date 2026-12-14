import dossiers from '../opponents.json' with {type:'json'};
import {fantasyPlayerScore,contributionBonus} from './community.mjs';
export function exploreState(store,id,mid,kind,index){
 const {db}=store,m=store.getMatch(mid),name=pid=>{const p=db.prepare('SELECT data FROM players WHERE id=?').get(pid);return p?JSON.parse(p.data).name.split(' ').at(-1):'Игрок';};
 if(kind===0){const e=db.prepare("SELECT data FROM entries WHERE user_id=? AND match_id=? AND kind='fantasy'").get(id,mid);if(!e||m.status!=='finished')return null;const f=JSON.parse(e.data);return {visual:0,plot:f.ids.map(pid=>{const s=m.stats?.[pid],mult=f.captain===pid?2:1;return [name(pid),fantasyPlayerScore(s)*mult,mult,s?.minutes>=60?2:s?.minutes>0?1:0,(s?.goals||0)*5,(s?.assists||0)*3,contributionBonus(s),-(s?.yellow||0)-(s?.red||0)*3];}),l:[m.settledAt?'Расчёт подтверждён':'Предварительные очки'],n:f.ids.some(pid=>!m.stats?.[pid])?'Не все данные получены':'Нажмите строку: из чего сложились очки'};}
 if(kind===3){const p=db.prepare("SELECT data FROM provider_match_stats WHERE provider='espn' AND match_id=?").get(mid),events=p?JSON.parse(p.data).timeline||[]:[];if(!events.length)return null;return {visual:3,plot:['0′',...events.map(e=>e.minute+'′'),...(m.status==='finished'?['Финал']:[])],cursor:index,n:'Проведите по шкале: подтверждённые события'};}
 if(kind===5){const d=dossiers.find(d=>d.matchId===mid);if(!d)return null;let offset=1;const plot=d.players.map(p=>{const at=offset;offset+=(p.analysis.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[p.analysis]).length;return [p.name.split(' ').at(-1),p.statistics?.goals??null,p.statistics?.assists??null,p.statistics?.shots??null,at];});return {visual:5,plot,cursor:index,n:'Выборка: '+d.checked+' · сравните показатели'};}
 return null;
}
