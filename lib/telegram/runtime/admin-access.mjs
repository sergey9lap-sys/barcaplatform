import {createHash,randomBytes} from 'node:crypto';
const hash=value=>createHash('sha256').update(value).digest('hex');
export function adminAccess({db,transaction,fail,audit,owner=()=>process.env.OWNER_TELEGRAM_ID||''}){
 db.exec(`CREATE TABLE IF NOT EXISTS admin_invites(code_hash TEXT PRIMARY KEY,target TEXT NOT NULL,issuer TEXT NOT NULL,expires INTEGER NOT NULL,used INTEGER,revoked INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS admin_access(session_hash TEXT PRIMARY KEY REFERENCES sessions(token) ON DELETE CASCADE,user_id TEXT NOT NULL,expires INTEGER NOT NULL,invite_hash TEXT NOT NULL REFERENCES admin_invites(code_hash));
 CREATE TABLE IF NOT EXISTS admin_attempts(user_id TEXT PRIMARY KEY,count INTEGER NOT NULL,until INTEGER NOT NULL);`);
 const validOwner=()=>/^[1-9][0-9]{0,15}$/.test(owner());
 if(validOwner())transaction(()=>{db.prepare('UPDATE admin_invites SET revoked=1 WHERE target<>?').run(owner());db.prepare('DELETE FROM admin_access WHERE user_id<>?').run(owner());});
 const status=(id,token,now=Date.now())=>{
  if(id!==owner()||!validOwner()||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;
  // A used owner-bound code approves the account, not a one-hour browser tab.
  // Every request still requires a live session obtained through verified Telegram identity.
  const live=db.prepare('SELECT 1 FROM sessions WHERE token=? AND user_id=? AND expires>?').get(hash(token),id,now);
  if(!live)return null;
  const approved=db.prepare('SELECT 1 FROM admin_invites WHERE target=? AND issuer=? AND used IS NOT NULL AND revoked=0 LIMIT 1').get(id,owner());
  return approved?{expires:null,remembered:true}:null;
 };
 const issue=(actor,target,minutes=60)=>{
  if(!validOwner()||actor!==owner())fail('Приглашения выдаёт только владелец',403);
  if(target!==owner())fail('Доступ только владельцу',403);
  if(typeof target!=='string'||!/^[1-9][0-9]{0,15}$/.test(target)||!Number.isInteger(minutes)||minutes<1||minutes>60)fail('Укажите Telegram ID и срок от 1 до 60 минут');
  return transaction(()=>{const code=randomBytes(24).toString('base64url'),expires=Date.now()+minutes*60000;db.prepare('INSERT INTO admin_invites(code_hash,target,issuer,expires) VALUES(?,?,?,?)').run(hash(code),target,actor,expires);audit(actor,'admin.invite',{target,expires});return {code,target,expires};});
 };
 return {status,issue,
  unlock(id,token,code,now=Date.now()){
   // Attempts are committed even for rejected codes; a failed transaction must not reset throttling.
   const row=db.prepare('SELECT * FROM admin_attempts WHERE user_id=?').get(id);
   if(row&&row.until>now&&row.count>=5)fail('Слишком много попыток. Подождите 15 минут',429);
   db.prepare('INSERT INTO admin_attempts VALUES(?,1,?) ON CONFLICT(user_id) DO UPDATE SET count=CASE WHEN until>? THEN count+1 ELSE 1 END,until=CASE WHEN until>? THEN until ELSE excluded.until END').run(id,now+900000,now,now);
   return transaction(()=>{const invite=typeof code==='string'&&code.length===32?db.prepare('SELECT * FROM admin_invites WHERE code_hash=?').get(hash(code)):null;
    if(id!==owner()||!validOwner()||!invite||invite.target!==id||invite.issuer!==owner()||invite.expires<=now||invite.used||invite.revoked)fail('Код недействителен или истёк',403);
    const session=typeof token==='string'?db.prepare('SELECT * FROM sessions WHERE token=? AND user_id=? AND expires>?').get(hash(token),id,now):null;if(!session)fail('Войдите через Telegram заново',401);
    db.prepare('UPDATE admin_invites SET used=? WHERE code_hash=?').run(now,hash(code));
    const expires=session.expires;db.prepare('INSERT INTO admin_access VALUES(?,?,?,?) ON CONFLICT(session_hash) DO UPDATE SET expires=excluded.expires,invite_hash=excluded.invite_hash').run(hash(token),id,expires,hash(code));db.prepare('DELETE FROM admin_attempts WHERE user_id=?').run(id);audit(id,'admin.unlock',{remembered:true});return {expires:null,remembered:true};});
  },
  lock(id,token){if(id!==owner()||!status(id,token))fail('Доступ только владельцу',403);return transaction(()=>{db.prepare('UPDATE admin_invites SET revoked=1 WHERE target=? AND issuer=?').run(id,owner());db.prepare('DELETE FROM admin_access WHERE user_id=?').run(id);audit(id,'admin.lock',{allDevices:true});});},
  revoke(actor,target){if(actor!==owner()||!validOwner())fail('Доступ только владельцу',403);return transaction(()=>{db.prepare('UPDATE admin_invites SET revoked=1 WHERE target=? AND issuer=?').run(String(target),actor);audit(actor,'admin.revoke',{target:String(target)});});}
 };
}
