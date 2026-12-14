export function widgetUsage(store,matchId){
 store.getMatch(matchId);const db=store.db;if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='widget_usage'").get())return {users:0,steps:[]};
 const users=db.prepare('SELECT COUNT(DISTINCT user_id) n FROM widget_usage WHERE match_id=?').get(matchId).n;
 const steps=[['prediction','Прогноз счёта'],['lineup','Состав'],['fantasy','Fantasy'],['grade','Оценки']].map(([kind,title])=>{
  const screens=kind==='lineup'?['screen:lineup','screen:preview']:kind==='grade'?['screen:grade','screen:review']:['screen:'+kind];
  const opened=db.prepare('SELECT COUNT(DISTINCT user_id) n FROM widget_usage WHERE match_id=? AND step IN ('+screens.map(()=>'?').join(',')+')').get(matchId,...screens).n;
  const saved=db.prepare("SELECT COUNT(DISTINCT user_id) n FROM widget_usage WHERE match_id=? AND step=?").get(matchId,'saved:'+kind).n;return {kind,title,opened,saved};
 });return {users,steps};
}
