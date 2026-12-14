export function wallet({db,getUser,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS wallet_adjustments(user_id TEXT PRIMARY KEY REFERENCES users(id),pending INTEGER NOT NULL DEFAULT 0 CHECK(pending>=0));
 CREATE TABLE IF NOT EXISTS wallet_repayments(user_id TEXT NOT NULL REFERENCES users(id),key TEXT NOT NULL,amount INTEGER NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(user_id,key));`);
 const pending=id=>db.prepare('SELECT pending FROM wallet_adjustments WHERE user_id=?').get(id)?.pending||0;
 function post(id,key,delta,note,correction=false){
  if(db.prepare('SELECT 1 FROM ledger WHERE user_id=? AND key=?').get(id,key))return false;
  const user=getUser(id);let actual=delta,debt=pending(id);
  if(delta>0&&debt){const repaid=Math.min(delta,debt);actual-=repaid;debt-=repaid;note+=` · ${repaid} монет учтено в погашение прежней корректировки`;db.prepare('INSERT INTO wallet_repayments VALUES(?,?,?,?)').run(id,key,repaid,Date.now());}
  if(user.balance+actual<0){if(!correction)fail('Недостаточно монет');debt+=-(user.balance+actual);actual=-user.balance;}
  db.prepare('UPDATE users SET balance=balance+? WHERE id=?').run(actual,id);
  db.prepare('INSERT INTO wallet_adjustments VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET pending=excluded.pending').run(id,debt);
  db.prepare('INSERT INTO ledger(user_id,key,delta,note,created) VALUES(?,?,?,?,?)').run(id,key,actual,note,Date.now());return true;
 }
 return {pending,credit:(...args)=>post(...args),adjust:(...args)=>post(...args,true)};
}
