import catalogue from '../souvenirs.json' with {type:'json'};
export const SOUVENIRS=catalogue;
export function souvenirs({db,transaction,fail,wallet,getLevel,audit}){
 db.exec('CREATE TABLE IF NOT EXISTS souvenir_equipment(user_id TEXT PRIMARY KEY REFERENCES users(id),item TEXT)');
 const owned=(id,key)=>!!db.prepare('SELECT 1 FROM owned WHERE user_id=? AND item=?').get(id,key);
 const state=id=>{const level=getLevel(id),selected=db.prepare('SELECT item FROM souvenir_equipment WHERE user_id=?').get(id)?.item||null;return {selected,items:SOUVENIRS.map(p=>({...p,owned:owned(id,p.id),unlocked:owned(id,p.id)||level>=p.level})),level};};
 return {state,equip(id,key){return transaction(()=>{
  if(key===null){db.prepare('INSERT INTO souvenir_equipment VALUES(?,NULL) ON CONFLICT(user_id) DO UPDATE SET item=NULL').run(id);return state(id);}
  const p=SOUVENIRS.find(p=>p.id===key);if(!p)fail('Сувенир не найден');
  if(!owned(id,key)){if(getLevel(id)<p.level)fail('Этот сувенир откроется на уровне '+p.level,403);if(p.price)wallet.credit(id,'souvenir:'+key,-p.price,'Сувенир: '+p.name);db.prepare('INSERT INTO owned VALUES(?,?)').run(id,key);}
  db.prepare('INSERT INTO souvenir_equipment VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET item=excluded.item').run(id,key);audit(id,'souvenir.equip',{item:key});return state(id);
 });}};
}
