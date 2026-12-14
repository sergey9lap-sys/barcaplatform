const moscow=stamp=>new Date(stamp+10800000);
const hour=stamp=>moscow(stamp).getUTCHours();
const day=stamp=>moscow(stamp).toISOString().slice(0,10);
export function notifications(store,{send,deliver,appUrl,now=()=>Date.now()}){
 const db=store.db;
 function contact(user,enabled=true){if(enabled){store.session({id:String(user.id),name:String(user.name||'Болельщик').slice(0,70),referral:user.referral});db.prepare('INSERT INTO bot_contacts VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled,updated=excluded.updated').run(String(user.id),1,now());}else{db.prepare('UPDATE bot_contacts SET enabled=0,updated=? WHERE user_id=?').run(now(),String(user.id));if(db.prepare('SELECT 1 FROM users WHERE id=?').get(String(user.id)))store.journey.settings(String(user.id),{beforeMatch:false,afterMatch:false});}}
 function candidates(){const stamp=now();if(hour(stamp)<9||hour(stamp)>=22)return [];
  const games=db.prepare('SELECT data FROM matches').all().map(r=>JSON.parse(r.data)),fans=db.prepare('SELECT c.user_id,p.before_match,p.after_match FROM bot_contacts c JOIN fan_preferences p ON p.user_id=c.user_id WHERE c.enabled=1').all(),result=[];
  for(const m of games){const distance=Date.parse(m.kickoff)-stamp;
   if(!m.reviewed)continue;
   const matchday=distance>0&&hour(stamp)>=13&&day(stamp)===day(Date.parse(m.kickoff));
   const before=m.status==='upcoming'&&distance>0&&(distance<=2*3600000||matchday),after=m.status==='finished'&&m.played?.length&&!m.gradingClosed&&distance<0&&distance>=-36*3600000;
   if(!before&&!after)continue;
   for(const fan of fans){const kind=before?'before':'after';if(before&&!fan.before_match||after&&!fan.after_match)continue;
    const entries=db.prepare('SELECT kind FROM entries WHERE user_id=? AND match_id=?').all(fan.user_id,m.id).map(e=>e.kind);
    const missing=['lineup','prediction','fantasy'].filter(k=>!entries.includes(k));if(before&&!missing.length||after&&entries.includes('grade'))continue;
    const delivery=db.prepare('SELECT status,next_attempt FROM notification_deliveries WHERE user_id=? AND match_id=? AND kind=?').get(fan.user_id,m.id,kind);if(delivery&&(delivery.status!=='pending'||delivery.next_attempt>stamp))continue;
    const url=new URL(appUrl);url.pathname=url.pathname.replace(/\/$/,'')+(before?'/matches/'+encodeURIComponent(m.id):'/ratings');if(after)url.searchParams.set('match',m.id);
    result.push({userId:fan.user_id,matchId:m.id,kind,text:before?`${m.home} — ${m.away}: начало в ${moscow(Date.parse(m.kickoff)).toISOString().slice(11,16)} МСК.\n\nЕщё можно ${missing.map(k=>({lineup:'собрать состав',prediction:'дать прогноз счёта',fantasy:'выбрать фэнтези-тройку'}[k])).join(', ')}. Ваши сохранённые выборы на месте.`:`${m.home} — ${m.away}: оценки игроков открыты.\n\nОцените сыгравших футболистов${m.settledAt?' и посмотрите личный итог матча':''}.`,url:url.href});
   }
  }return result.slice(0,20);
 }
 async function tick(){let sent=0;for(const item of candidates()){
   // Claim before the network call: a crashed/ambiguous delivery is never resent.
   const claimed=store.transaction(()=>{const stamp=now();db.prepare('INSERT OR IGNORE INTO notification_deliveries VALUES(?,?,?,\'pending\',0,0,NULL,?,?)').run(item.userId,item.matchId,item.kind,stamp,stamp);return db.prepare("UPDATE notification_deliveries SET status='sending',attempts=attempts+1,updated=? WHERE user_id=? AND match_id=? AND kind=? AND status='pending' AND next_attempt<=?").run(stamp,item.userId,item.matchId,item.kind,stamp).changes===1;});if(!claimed)continue;
   try{const message={chat_id:Number(item.userId),text:item.text,disable_notification:true,reply_markup:{inline_keyboard:[[{text:item.kind==='before'?'Открыть мой матч':'Оценить игроков',style:'danger',web_app:{url:item.url}}],[{text:'Настроить напоминания',web_app:{url:appUrl.replace(/\/$/,'')+'/profile?tab=notifications'}}]]}};const result=deliver?await deliver(item,message):await send(message);db.prepare("UPDATE notification_deliveries SET status='sent',message_id=?,updated=? WHERE user_id=? AND match_id=? AND kind=?").run(result?.message_id??null,now(),item.userId,item.matchId,item.kind);sent++;}
   catch(error){const blocked=error.code===403,retry=error.code===429&&Number.isFinite(error.retry)&&error.retry>0,status=blocked?'blocked':retry?'pending':'unknown';db.prepare('UPDATE notification_deliveries SET status=?,next_attempt=?,updated=? WHERE user_id=? AND match_id=? AND kind=?').run(status,retry?now()+Math.max(1,error.retry)*1000:0,now(),item.userId,item.matchId,item.kind);if(blocked)db.prepare('UPDATE bot_contacts SET enabled=0 WHERE user_id=?').run(item.userId);}
  }return {sent};}
 return {contact,candidates,tick};
}
