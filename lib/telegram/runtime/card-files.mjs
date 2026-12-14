import {validAnimation} from './animation-file.mjs';
import {createHash,randomBytes} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
const digest=value=>createHash('sha256').update(value).digest('hex');
export function cardFiles({db,transaction,fail,directory}){
 const root=resolve(directory),fromPublic=relative(resolve('public'),root);
 if(!fromPublic||!fromPublic.startsWith('..')&&!isAbsolute(fromPublic))throw Error('Card downloads must be private');
 db.exec('CREATE TABLE IF NOT EXISTS card_downloads(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),filename TEXT NOT NULL,size INTEGER NOT NULL,expires INTEGER NOT NULL,created INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS card_download_expiry ON card_downloads(expires);');
 db.exec("CREATE TABLE IF NOT EXISTS card_deliveries(hash TEXT PRIMARY KEY REFERENCES card_downloads(hash) ON DELETE CASCADE,status TEXT NOT NULL,message_id INTEGER)");
 const path=hash=>resolve(root,hash+'.png');
 function clean(){for(const r of db.prepare('SELECT hash FROM card_downloads WHERE expires<=?').all(Date.now())){if(!/^[a-f0-9]{64}$/.test(r.hash))continue;try{unlinkSync(path(r.hash));}catch(e){if(e.code!=='ENOENT')throw e;}db.prepare('DELETE FROM card_downloads WHERE hash=?').run(r.hash);}}
 return {
  create(id,{filename,data},format="png"){return transaction(()=>{
   clean();if(typeof data!=='string'||data.length>8100000||!/^[A-Za-z0-9+/]+={0,2}$/.test(data))fail('PNG слишком большой или повреждён');
   const bytes=Buffer.from(data,'base64');
   if(format==="gif"){if(!validAnimation(bytes))fail("Ожидается короткая GIF-анимация до 6 МБ");}else{
   if(bytes.length>6000000||bytes.length<33||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.toString('ascii',12,16)!=='IHDR')fail('Ожидается PNG-картинка до 6 МБ');
   const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);if(!width||!height||width>4096||height>4096||width*height>12000000)fail('Неподдерживаемый размер картинки');}
   if(db.prepare('SELECT COUNT(*) n FROM card_downloads WHERE user_id=?').get(id).n>=10)fail('Десять картинок уже готовы. Сохраните их или повторите через 10 минут',429);
   if(db.prepare('SELECT COALESCE(SUM(size),0) n FROM card_downloads').get().n+bytes.length>256000000)fail('Сохранение временно занято — попробуйте позже',503);
   filename=typeof filename==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,149}\.png$/.test(filename)?filename:'barca-card.png';
   if(format==='gif')filename='barca-vision-animation.gif';
   const token=randomBytes(32).toString('hex'),hash=digest(token),expires=Date.now()+600000;
   mkdirSync(root,{recursive:true,mode:0o700});writeFileSync(path(hash),bytes,{mode:0o600,flag:'wx'});
   try{db.prepare('INSERT INTO card_downloads VALUES(?,?,?,?,?,?)').run(hash,id,filename,bytes.length,expires,Date.now());}catch(e){unlinkSync(path(hash));throw e;}
   return {token,filename,expires};
  });},
  get(token){
   if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))fail('Ссылка на картинку недействительна',404);
   clean();const r=db.prepare('SELECT * FROM card_downloads WHERE hash=? AND expires>?').get(digest(token),Date.now());if(!r)fail('Ссылка истекла — подготовьте картинку ещё раз',404);
   try{return {bytes:readFileSync(path(r.hash)),filename:r.filename,mime:r.filename.endsWith(".gif")?"image/gif":"image/png"};}catch{fail('Картинка недоступна — подготовьте её ещё раз',404);}
  },
  claimSend(id,token){return transaction(()=>{
   const card=this.get(token),hash=digest(token),r=db.prepare('SELECT user_id FROM card_downloads WHERE hash=?').get(hash);if(r?.user_id!==id)fail('Эта карточка недоступна',403);
   const sent=db.prepare('SELECT status FROM card_deliveries WHERE hash=?').get(hash);if(sent?.status==='sent')return {alreadySent:true};if(['sending','unknown'].includes(sent?.status))fail('Отправка уже начата. Проверьте личный чат с ботом перед повтором',409);
   db.prepare("INSERT INTO card_deliveries VALUES(?,'sending',NULL) ON CONFLICT(hash) DO UPDATE SET status='sending'").run(hash);return {...card,hash};
  });},
  finishSend(hash,status,messageId=null){db.prepare('UPDATE card_deliveries SET status=?,message_id=? WHERE hash=?').run(status,messageId,hash);
  }
 };
}
