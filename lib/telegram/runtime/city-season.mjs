import {debate} from '../city-debate.mjs';
import souvenirs from '../souvenirs.json' with {type:'json'};
import players from '../seed/players.json' with {type:'json'};
import academy from '../academy-dossiers.json' with {type:'json'};
import market from '../transfer-dossiers.json' with {type:'json'};

const day=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'});
const known=(list,id)=>list.some(p=>p.id===id);
const slots=['flag','scarf','print','clock','lamp','palm','seat','empty'];
export function citySeason({db,get,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS city_diary(
 seat INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT NOT NULL UNIQUE REFERENCES users(id),book TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS city_mosaic(
 owner TEXT NOT NULL REFERENCES users(id),game TEXT NOT NULL,color TEXT NOT NULL,PRIMARY KEY(owner,game));
 CREATE INDEX IF NOT EXISTS city_mosaic_game ON city_mosaic(game);
 CREATE TABLE IF NOT EXISTS city_ballots(
 owner TEXT NOT NULL REFERENCES users(id),game TEXT NOT NULL,choice TEXT NOT NULL, PRIMARY KEY(owner,game));
 CREATE INDEX IF NOT EXISTS city_ballots_game ON city_ballots(game);`);
 function room(id){return JSON.parse(get('SELECT book FROM city_diary WHERE owner=?',id)?.book||'{}').decor||[]}
 function run(id,b){
  const now=Date.now();
  db.prepare("INSERT INTO city_diary(owner,book) SELECT ?, '{}' WHERE NOT EXISTS(SELECT 1 FROM city_diary WHERE owner=?)").run(id,id);
  const row=get('SELECT seat,book FROM city_diary WHERE owner=?',id);
  const d=JSON.parse(row.book);
  const cmd=b.cmd||'read',key=b.key;
  const game=typeof key==='string'?JSON.parse(get('SELECT data FROM matches WHERE id=?',key)?.data||'null'):null;
  const before=game?.reviewed&&game.status==='upcoming'&&Date.parse(game.kickoff)>now;
  function stamp(name,value){
   const list=d[name]??=[];
   if(!list.some(x=>x.id===key))list.unshift({id:key,at:now,...value});
  }
  if(cmd==='seat'){
   if(!game?.reviewed||game.status==='cancelled'||day(game.kickoff)!==day(now))fail('Занять место можно в день подтверждённого матча по Москве');
   stamp('tickets',{});
  }else if(cmd==='tile'){
   if(!game?.reviewed||game.status==='cancelled'||day(game.kickoff)!==day(now)||!d.tickets?.some(t=>t.id===key)||!['blue','gold','garnet'].includes(b.color))fail('Сначала отметьте посещение');
   if(!get('SELECT 1 FROM city_mosaic WHERE owner=? AND game=?',id,key)&&get('SELECT COUNT(*) n FROM city_mosaic WHERE game=?',key).n>=96)fail('Мозаика уже собрана');
   db.prepare('INSERT OR IGNORE INTO city_mosaic VALUES(?,?,?)').run(id,key,b.color);
  }else if(cmd==='capsule'){
   if(!before||typeof b.text!=='string'||!b.text.trim()||b.text.length>240)fail('Оставьте до 240 символов до начала игры');
   stamp('letters',{text:b.text.trim()});
  }else if(cmd==='vote'){
   if(!before||game.starting?.length||!known(players,b.player)||!debate(game)?.slice(1).includes(b.player))fail('Голосование закрыто или игрок недоступен');
   db.prepare('INSERT OR IGNORE INTO city_ballots VALUES(?,?,?)').run(id,key,b.player);
  }else if(cmd==='decor'){
   const prizes=new Set([...(d.tickets?.length?['visit-pass']:[]),...(d.scout?['scout-book']:[])]);
   if(!Array.isArray(b.items)||b.items.length!==3||b.items.some(x=>!slots.includes(x)&&!prizes.has(x)&&!(known(souvenirs,x)&&get('SELECT 1 FROM owned WHERE user_id=? AND item=?',id,x))))fail('Выберите три места в комнате');
   if(new Set(b.items.filter(k=>k.startsWith('souvenir:'))).size!==b.items.filter(k=>k.startsWith('souvenir:')).length)fail('Один сувенир можно поставить только в одном месте');
   d.decor=b.items;
  }else if(cmd==='follow'){
   if(!known(academy,key))fail('Нет такого досье');
   d.talents??=[];
   if(b.remove===true)d.talents=d.talents.filter(x=>x.id!==key);
   else if(!d.talents.some(x=>x.id===key)){
    if(d.talents.length>=3)fail('В блокноте три места');
    stamp('talents',{});if(d.talents.length===3)d.scout=true;
   }
  }else if(cmd==='plan'){
   const r=get("SELECT data, version FROM club_documents WHERE user_id=? AND kind='transfers' AND slot='plan-a'",id);
   if(!r)fail('Сначала сохраните план А');
   const plans=d.plans??=[];
   if(!plans.some(p=>p.version===r.version))plans.unshift({at:now,version:r.version,plan:JSON.parse(r.data)});
   d.plans=plans.slice(0,6);
  }else if(cmd==='rumour'){
   if(!market.some(x=>x.id===key&&x.category==='rumor')||typeof b.yes!=='boolean')fail('Проверьте кандидата');
   stamp('forecasts',{yes:b.yes});
  }else if(cmd!=='read')fail('Неизвестное действие города');
  if(cmd!=='read')db.prepare('UPDATE city_diary SET book=? WHERE owner=?').run(JSON.stringify(d),id);
  const counts=new Map();
  for(const r of db.prepare('SELECT v.game,v.choice,COUNT(*) n FROM city_ballots v JOIN city_ballots mine ON mine.owner=? AND mine.game=v.game GROUP BY v.game,v.choice').all(id)){
   if(!counts.has(r.game))counts.set(r.game,[]);
   counts.get(r.game).push({choice:r.choice,n:r.n});
  }
  const votes=db.prepare('SELECT game,choice FROM city_ballots WHERE owner=?').all(id).map(r=>({...r,counts:counts.get(r.game)}));
  const done=new Set(d.letters?.length?db.prepare("SELECT id FROM matches WHERE json_extract(data,'$.status')='finished'").all().map(v=>v.id):[]);
  const letters=(d.letters||[]).map(l=>done.has(l.id)?l:{id:l.id,at:l.at});
  const mosaic=d.tickets?.slice(0,3).map(t=>({id:t.id,colors:db.prepare('SELECT color, owner=? AS mine FROM city_mosaic WHERE game=? ORDER BY rowid LIMIT 96').all(id,t.id),mine:get('SELECT color FROM city_mosaic WHERE game=? AND owner=?',t.id,id)?.color}))||[];
  return {...d,letters,seat:row.seat,votes,mosaic};
 }
 return {run,room};
}
