import {AppError} from './store.mjs';
// Editorial availability is separate from match results, lineups and rewards.
export function availability(store,matchId,input){
 store.getMatch(matchId);const key='availability:'+matchId,row=store.db.prepare('SELECT value FROM settings WHERE key=?').get(key),previous=row?JSON.parse(row.value):{version:0,rows:[],updated:null};
 if(!input)return previous;
 const fail=(s,status=400)=>{throw new AppError(s,status);};
 if(input.version!==previous.version)fail('Список изменился. Обновите страницу',409);
 if(!Array.isArray(input.rows)||input.rows.length>80)fail('Проверьте список');const seen=new Set();
 const rows=input.rows.map(r=>{if(!store.db.prepare('SELECT id FROM players WHERE id=?').get(r.id)||seen.has(r.id))fail('Повторный или неизвестный игрок');seen.add(r.id);if(!['ready','doubt','out','suspended'].includes(r.status))fail('Выберите статус');if(typeof r.note!=='string'||r.note.length>280)fail('Описание до 280 символов');let url;try{url=new URL(r.source);}catch{fail('Добавьте ссылку на источник');}if(url.protocol!=='https:'||url.username||url.password||url.href.length>1000)fail('Нужна HTTPS-ссылка');if(!/^\d{4}-\d{2}-\d{2}$/.test(r.checked)||!Number.isFinite(Date.parse(r.checked))||Date.parse(r.checked)>Date.now())fail('Проверьте дату');return {id:r.id,status:r.status,note:r.note.trim(),source:url.href,checked:r.checked};});
 const value={rows,version:previous.version+1,updated:Date.now()};store.db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(value));return value;
}
