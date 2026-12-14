import {readFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {playerForm,formTotals} from '../football-insights.mjs';
import {calculatePlan} from '../transfer-model.mjs';
const html=readFileSync(new URL('./club-widget.html',import.meta.url),'utf8');
const B=(t,c,p=0)=>[t,c,p],back=[B('Клуб','home')];
export function clubWidgets(store,{api,appUrl}){
 const db=store.db;db.exec('CREATE TABLE IF NOT EXISTS club_widget_messages(user_id TEXT NOT NULL,message_id INTEGER NOT NULL,PRIMARY KEY(user_id,message_id))');
 function execute(q){
  const id=String(q.from?.id||'');if(q.chat?.type!=='private'||String(q.chat.id)!==id||!db.prepare('SELECT 1 FROM club_widget_messages WHERE user_id=? AND message_id=?').get(id,q.message_id))throw Error('Откройте /club в личном чате с ботом');
  if(typeof q.data!=='string'||Buffer.byteLength(q.data)>64||! /^(home|academy|players|plans|scout|scout:\d{1,2}|a:\d{1,2}:\d|p:\d{1,2}|plan:[0-2])$/.test(q.data))throw Error('Выберите раздел');
  const [cmd,n0,k0]=q.data.split(':'),n=Number(n0||0),k=Number(k0||0),club=store.club.state(id),academy=club.catalog.academy.filter(p=>p.team==='atletic'&&p.dossier),players=db.prepare('SELECT data FROM players ORDER BY id').all().map(r=>JSON.parse(r.data)).filter(p=>p.active!==false),r={title:'Мой клуб',lines:[],buttons:[]};
  if(cmd==='home'){r.lines=['Изучайте молодых, сравнивайте форму и возвращайтесь к своим планам.'];r.buttons=[[B('Академия','academy',1),B('Форма игроков','players')],[B('Трансферные цели','scout'),B('Мои планы','plans')]];}
  else if(cmd==='academy'||cmd==='a'){
   const at=cmd==='academy'?0:n,p=academy[at];if(!p||k>3)throw Error('Игрок не найден');const d=p.dossier,fields=[['Кто он',d.role+' · '+(d.foot||'Нога не подтверждена')],['Путь в клуб',d.route],['Стиль',d.style],['История',d.story]];
   r.title=p.name;r.lines=[`${at+1}/${academy.length} · ${fields[k][0]}`,fields[k][1]];r.buttons=[[B('‹ Игрок',`a:${(at+academy.length-1)%academy.length}:0`),B('Игрок ›',`a:${(at+1)%academy.length}:0`)],[B(k===3?'Кто он':'Подробнее',`a:${at}:${(k+1)%4}`,1)],back];r.note='Официальный профиль клуба · '+d.checked;
  }else if(cmd==='scout'){
   const list=club.catalog.candidates.filter(p=>p.dossier),p=list[n];if(!p)throw Error('Кандидат не найден');const d=p.dossier;
   r.title=p.name;r.lines=[`${n+1}/${list.length} · ${d.club}`,d.role,`Transfermarkt: ${d.value==null?'не проверено':d.value+' млн € · '+d.valueDate}`,`Контракт: ${d.contract||'не подтверждён'}`];
   r.note=({rumor:'Публикации СМИ',editorial:'Наша альтернатива',wish:'Трансферная мечта'})[d.category||p.group]+' · Полное досье — кнопка «Трансферы» под сообщением.';
   r.buttons=[[B('‹ Кандидат',`scout:${(n+list.length-1)%list.length}`),B('Кандидат ›',`scout:${(n+1)%list.length}`)],back];
  }else if(cmd==='players'||cmd==='p'){
   const at=cmd==='players'?0:n,p=players[at];if(!p)throw Error('Игрок не найден');const matches=db.prepare('SELECT data FROM matches').all().map(r=>JSON.parse(r.data)),rows=playerForm(p.id,matches),tot=formTotals(rows);r.title=p.name;r.lines=[`Последние ${rows.length} опубликованных матчей команды`,`${tot.minutes.value??'—'} минут · ${tot.goals.value??'—'} голов · ${tot.assists.value??'—'} ассистов`];r.bars=rows.map(x=>[new Date(x.kickoff).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'Europe/Moscow'})+' · '+(x.minutes===null?'нет данных':x.minutes+' мин'),(x.minutes||0)/90*100]);r.buttons=[[B('‹',`p:${(at+players.length-1)%players.length}`),B('›',`p:${(at+1)%players.length}`)],back];r.note='По данным платформы. «—» означает отсутствие сведений.';
  }else{const plans=club.documents.filter(d=>d.kind==='transfers').sort((a,b)=>a.slot.localeCompare(b.slot)),p=plans[cmd==='plans'?0:n];r.title='Мои трансферные планы';if(!p)r.lines=['Пока нет сохранённого плана. Соберите его в разделе «Трансферы» по кнопке под сообщением.'];else{const result=calculatePlan(p.data),fmt=v=>Math.round(v*100)/100;r.title=p.data.title;r.lines=[`${p.slot.replace('plan-','').toUpperCase()} · ${p.data.deals.length} сделок`,`На покупки: ${fmt(result.cash)} млн €`,`Запас расходов: ${fmt(result.room)} млн €`,result.valid?'В пределах вашего сценария':'Превышены условия сценария'];r.buttons=[plans.map((p,i)=>B('План '+p.slot.replace('plan-','').toUpperCase(),'plan:'+i))];r.note='Учебный сценарий. Не подтверждённый лимит LaLiga.';}r.buttons.push(back);}
  // Telegram query payload is limited to 1024 UTF-8 bytes. Keep complete sentences on separate pages.
  while(Buffer.byteLength(JSON.stringify(r))>1024&&r.lines.length){const i=r.lines.length-1;if(r.lines[i].length>70)r.lines[i]=r.lines[i].slice(0,r.lines[i].length-16).replace(/\s+\S*$/,'')+'…';else r.lines.pop();}
  return r;
 }
 return {execute,owns(q){return !!db.prepare('SELECT 1 FROM club_widget_messages WHERE user_id=? AND message_id=?').get(String(q.from?.id||''),q.message_id??-1);},async send(user){const id=String(user.id);store.session({id,name:String(user.first_name||'Болельщик').slice(0,70)});if(Buffer.byteLength(html)>32768||deflateSync(html,{level:9}).length>4096)throw Error('Виджет превышает размер');const result=await api('sendWidget',{chat_id:Number(id),html,height:480,allow_queries:true,caption:'Клуб · Barcelona Vision',reply_markup:{inline_keyboard:[[{text:'Академия',web_app:{url:appUrl+'/club?tab=academy'}},{text:'Трансферы',web_app:{url:appUrl+'/club?tab=transfers'}}],[{text:'Открыть платформу',web_app:{url:appUrl}}]]}});db.prepare('INSERT INTO club_widget_messages VALUES(?,?)').run(id,result.message_id);return result;},async answer(q){let r;try{r=execute(q);}catch(e){r={error:e.message};}return api('answerWidgetQuery',{widget_query_id:q.id,data:JSON.stringify(r)});}};
}
