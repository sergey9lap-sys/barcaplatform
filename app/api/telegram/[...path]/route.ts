import { NextRequest, NextResponse } from "next/server";
import { resolve } from "node:path";
import { openStore, verifyTelegram, AppError, isAppError } from "@/lib/telegram/runtime/store.mjs";
import {widgetUsage} from '@/lib/telegram/runtime/widget-usage.mjs';
import {availability} from '@/lib/telegram/runtime/availability.mjs';
import {sendCard} from '@/lib/telegram/runtime/send-card.mjs';
import { isTelegramMode } from "@/lib/telegram/mode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Store = ReturnType<typeof openStore>;
const shared = globalThis as typeof globalThis & { bvTelegramStore?: Store; bvTelegramRates?: Map<string, {count:number; until:number}>; bvDevRuntime?: typeof openStore };
function store(): Store {
  // A hot reload can replace the catalogue and handlers while the original store is still cached.
  if(process.env.NODE_ENV==="development" && shared.bvDevRuntime!==openStore){
    shared.bvTelegramStore=undefined;
    shared.bvDevRuntime=openStore;
  }
  shared.bvTelegramStore ??= openStore(resolve(process.env.BOT_DATA_DIR || "data/telegram", "miniapp.sqlite"), resolve(process.cwd(), "lib/telegram/seed"));
  return shared.bvTelegramStore;
}
const reject = (message:string, status=400):never => {throw new AppError(message,status);};
async function handle(request: NextRequest, context: {params: Promise<{path:string[]}>}) {
  try {
    if (!isTelegramMode()) return NextResponse.json({error:"Режим Telegram не включён"},{status:404});
    const action=(await context.params).path.join("/"), production=process.env.NODE_ENV==="production";
    // Let pending request-body I/O advance before a burst of synchronous SQLite reads.
    // Otherwise continuously arriving GETs can starve a user's save request under load.
    if(request.method==='GET')await new Promise<void>(done=>setImmediate(done));
    let origin=production ? process.env.MINI_APP_URL : `http://${request.headers.get("host")}`;
    if(production && (!process.env.BOT_TOKEN || !/^[1-9][0-9]{0,15}$/.test(process.env.OWNER_TELEGRAM_ID||"") || !process.env.MINI_APP_URL?.startsWith("https://"))) reject("Telegram ещё не подключён",503);
    if(production){const configured=new URL(origin!);if(configured.protocol!=="https:"||configured.username||configured.password||configured.pathname.replace(/\/$/,'')!==(process.env.APP_BASE_PATH||'')||configured.search||configured.hash)reject("Проверьте адрес мини-приложения на сервере",503);origin=configured.origin;}
    if(request.method==="POST" && request.headers.get("origin")!==origin)reject("Откройте приложение заново",403);
    const db=store(), bearer=/^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("authorization")||'')?.[1];
    // Cookie is only a reuse hint AFTER signed Telegram login, never authorization for app data.
    // This also isolates /barca from scripts on other Space pages sharing the same origin.
    const sessionToken=action==='session'?(bearer||request.cookies.get("bv_telegram")?.value):bearer;
    const id=db.userFromToken(sessionToken);
    const rates=shared.bvTelegramRates ??= new Map();const now=Date.now(),key=/^card-download\/[a-f0-9]{64}$/.test(action)?'download:'+action.split('/')[1]:id?`user:${id}`:"anonymous";
    const rate=rates.get(key)||{count:0,until:now+60000};if(now>rate.until){rate.count=0;rate.until=now+60000;}
    rates.set(key,rate);if(++rate.count>200)reject("Слишком много действий — подождите минуту",429);
    if(rates.size>10000)for(const [k,v] of rates)if(v.until<now)rates.delete(k);
    if(['card-file','animation-file'].includes(action)&&request.method==='POST'){
      if(!id)reject('Войдите через Telegram заново',401);
      const uploadKey='card-upload:'+id,upload=rates.get(uploadKey)||{count:0,until:now+60000};if(upload.until<now){upload.count=0;upload.until=now+60000;}rates.set(uploadKey,upload);if(++upload.count>6)reject('Подождите минуту перед подготовкой следующей картинки',429);
    }
    let body: Record<string, any>={};
    if(request.method==="POST") {
      if(!request.headers.get("content-type")?.startsWith("application/json"))reject("Ожидаются данные формы",415);
      const reader=request.body?.getReader(),chunks:Uint8Array[]=[];let size=0;
      if(reader){while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>(['card-file','animation-file'].includes(action)?8200000:150000)){await reader.cancel();reject("Слишком большой запрос",413);}chunks.push(part.value);}}
      let parsed:unknown;try{parsed=JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}");}catch{reject("Не удалось прочитать форму");}
      if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return NextResponse.json({error:"Проверьте данные формы"},{status:400});
      body=parsed as Record<string, any>;
    }
    const local=!production && process.env.TELEGRAM_LOCAL_DEMO==="1" && ["127.0.0.1","localhost","[::1]"].includes(request.headers.get("host")?.replace(/:\d+$/,"")||"");
    if(action==="session" && request.method==="POST") {
      const user=body.initData?verifyTelegram(body.initData,process.env.BOT_TOKEN):local?{id:"local-demo",name:"Ваш профиль"}:null;
      if(!user)return reject("Откройте приложение через @barcavisionbot",401);
      if(id===user.id)db.journey.enroll(user);
      const session=id===user.id&&sessionToken?sessionToken:db.session({...user,referral:('referral' in user&&user.referral)||body.referral}),adminAccess=body.bootstrap?db.access.status(user.id,session):null,response=NextResponse.json({session,...(body.bootstrap?{state:{...db.state(user.id,(local&&user.id==="local-demo")||!!adminAccess),local,adminOwner:user.id===process.env.OWNER_TELEGRAM_ID,adminExpires:adminAccess?.expires||null}}:{})},{headers:{"Cache-Control":"no-store"}});
      response.cookies.set("bv_telegram",session,{httpOnly:true,secure:production,sameSite:"lax",path:process.env.APP_BASE_PATH||"/",maxAge:86400});return response;
    }
    if((request.method==='GET'||request.method==='HEAD')&&/^card-download\/[a-f0-9]{64}$/.test(action)){
      const card=db.cards.get(action.split('/')[1]);
      return new NextResponse(request.method==='HEAD'?null:new Uint8Array(card.bytes),{headers:{'Content-Type':card.mime||'image/png','Content-Disposition':(request.nextUrl.searchParams.get('view')==='1'&&(!card.mime||card.mime==='image/png')?'inline':'attachment')+'; filename="'+card.filename+'"','Content-Length':String(card.bytes.length),'Cache-Control':'private, no-store','Access-Control-Allow-Origin':'https://web.telegram.org','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}});
    }
    if(!id)reject("Войдите через Telegram заново",401);
    const adminSession=db.access.status(id,sessionToken),admin=local&&id==="local-demo" || !!adminSession;
    if(action==="admin-access/unlock"&&request.method==="POST"){const result=db.access.unlock(id,sessionToken,body.code);return NextResponse.json({ok:true,result},{headers:{"Cache-Control":"no-store"}});}
    if(action.startsWith("admin/")&&!admin)reject("Доступ только для администратора",403);
    if(request.method==="GET") {
      let data;
      if(action==="state")data={...db.state(id,admin),local,adminOwner:id===process.env.OWNER_TELEGRAM_ID,adminExpires:adminSession?.expires||null};
      else if(action==="saved-entry"){
        const row=db.db.prepare('SELECT data FROM entries WHERE user_id=? AND match_id=? AND kind=?').get(id,request.nextUrl.searchParams.get('matchId'),request.nextUrl.searchParams.get('kind')) as {data:string}|undefined;
        data=row?JSON.parse(row.data):null;
      }
      else if(action==="availability")data=availability(db,request.nextUrl.searchParams.get("matchId"));
      else if(action==="espn"){const mid=request.nextUrl.searchParams.get("matchId");const feed=db.espn.read(mid,admin);data={...feed,live:feed.pulse?db.hub.live(id,db.getMatch(mid),feed.pulse):null};}
      else if(action==="archive"||action==="admin/archive")data=db.hub.archive(id,action==="admin/archive");
      else if(action==="lab")data=db.hub.lab();
      else if(action==="club")data=db.club.state(id);
      else if(action==="supporters")data=db.supporters.state(id,admin);
      else if(action==="draft")data=db.extras.draft(id,request.nextUrl.searchParams.get("matchId"),request.nextUrl.searchParams.get("kind"));
      else if(action==="league")data=db.social.leaderboard(id,Object.fromEntries(request.nextUrl.searchParams));
      else if(action==="community")data=db.social.report(request.nextUrl.searchParams.get("matchId"),admin);
      else if(action==="summary")data=db.journey.summary(id,request.nextUrl.searchParams.get("matchId"));
      else if(action==="history")data=db.journey.history(id,request.nextUrl.searchParams.get("month")||"");
      else if(action==="fan/match")data=db.fans.match(id,request.nextUrl.searchParams.get("matchId"),admin);
      else if(action==="fan/hub")data=db.fans.hub(id);
      else if(action==="fan/duel")data=db.fans.duel(id,request.nextUrl.searchParams.get("code"));
      else if(action==="fan/league")data=db.fans.league(id,request.nextUrl.searchParams.get("code"));
      else if(action==="admin/widget-usage")data=widgetUsage(db,request.nextUrl.searchParams.get("matchId"));
      else if(action==="admin/workflow")data=db.journey.workflow(request.nextUrl.searchParams.get("matchId"));
      else if(action==="admin/economy")data=db.journey.economy(Number(request.nextUrl.searchParams.get("days")||30));
      else if(action==="admin/health")data=db.journey.health();
      else if(action==="admin/audit")data=db.social.adminAudit();
      else if(action==="admin/collection-users")data=db.wardrobe.users(request.nextUrl.searchParams.get("search")||"");
      else reject("Раздел не найден",404);
      return NextResponse.json(data,{headers:{"Cache-Control":"no-store"}});
    }
    let result;
    switch(action) {
      case "hub":result=db.hub.act(id,body);break;
      case "admin/story":result=db.hub.edit(body);break;
      case "admin/availability":result=db.transaction(()=>availability(db,body.matchId,body));break;
      case "admin/espn-refresh":result=await db.espn.refresh(id,body.matchId);break;
      case "supporters/comment":result=db.supporters.comment(id,body);break;
      case "supporters/comment-remove":result=db.supporters.removeComment(id,body);break;
      case "supporters/vote":result=db.supporters.vote(id,body);break;
      case "supporters/pulse":result=db.supporters.pulse(id,body);break;
      case "supporters/forecast":result=db.supporters.forecast(id,body);break;
      case "supporters/city":result=db.supporters.city(id,body);break;
      case "admin/supporter-poll":result=db.supporters.poll(id,body);break;
      case "admin/supporter-poll-close":result=db.supporters.closePoll(id,body);break;
      case "admin/invite":result=db.access.issue(id,body.telegramId,60);break;
      case "admin/revoke":result=db.access.revoke(id,body.telegramId);break;
      case "admin/lock":result=db.access.lock(id,sessionToken);break;
      case "draft":result=db.extras.putDraft(id,body.matchId,body.kind,body.data,body.version);break;
      case "souvenir":result=db.souvenirs.equip(id,body.item??null);break;
      case "finish":result=db.extras.finish(id,body.key);break;
      case "academy-forecast":result=db.extras.academy(id,body);break;
      case "collective-claim":result=db.extras.claimGoal(id,body.id);break;
      case "cup-join":result=db.extras.joinCup(id,body.id);break;
      case "admin/collective":result=db.extras.adminGoal(id,body);break;
      case "admin/cup":result=db.extras.adminCup(id,body);break;
      case "admin/cup-start":result=db.extras.startCup(id,body.id);break;
      case "admin/cup-replace":result=db.extras.replaceCupMatch(id,body.id,body.round,body.matchId);break;
      case "club/save":result=db.club.save(id,body);break;
      case "club/answer":result=db.club.answer(id,body);break;
      case "club/vote":result=db.club.vote(id,body);break;
      case "club/reset":result=db.club.resetBracket(id,body);break;
      case "entry":result=db.submit(id,body.kind,body.matchId,body.data||{});break;
      case "fan/profile":result=db.fans.profile(id,body);break;
      case "fan/vote":result=db.fans.vote(id,body.matchId,body.phase,body.data);break;
      case "fan/claim":result=db.fans.claim(id,body.matchId);break;
      case "fan/duel-create":result=db.fans.createDuel(id,body.matchId,body.kind);break;
      case "fan/duel-accept":result=db.fans.acceptDuel(id,body.code);break;
      case "fan/league-create":result=db.fans.createLeague(id,body.name,body.kind);break;
      case "fan/league-join":result=db.fans.joinLeague(id,body.code);break;
      case "fan/league-leave":result=db.fans.leaveLeague(id,body.code);break;
      case "admin/fan-config":result=db.fans.adminConfig(id,body.matchId,body.data);break;
      case "animation-file":
      case "card-file":{const file=db.cards.create(id,body,action==='animation-file'?'gif':'png');result={token:file.token,filename:file.filename,expires:file.expires,url:new URL((process.env.APP_BASE_PATH||'')+'/api/telegram/card-download/'+file.token,origin!).href};break;}
      case "card-send":result=await sendCard(db.cards,id,body.token);break;
      case "daily":result=db.daily(id);break;
      case "quiz":result=db.wardrobe.answerQuiz(id,body);break;
      case "preferences":result=db.journey.settings(id,body);break;
      case "goal":result=db.journey.goal(id,body.itemId??null);break;
      case "shop":if(typeof body.item!=="string")reject("Выберите оформление");result=body.item.startsWith('kit-')||body.item.startsWith('frame-')||body.item.startsWith('bg-')?db.wardrobe.buy(id,body.item):db.buy(id,body.item);break;
      case "frame/clear":result=db.wardrobe.clearFrame(id);break;
      case "reward":result=db.wardrobe.claim(id,body.key);break;
      case "wager":result=db.wardrobe.wager(id,body.matchId,body);break;
      case "admin/quest":result=db.wardrobe.adminQuest(id,body);break;
      case "admin/quest-toggle":result=db.wardrobe.toggleQuest(id,body.id,body.enabled===true);break;
      case "admin/coins":result=db.wardrobe.grant(id,body.userId,body.amount,body.reason,body.key);break;
      case "challenge":result=db.social.challenge(id,body.matchId,body.kind,body.stake);break;
      case "admin/author":result=db.social.publish(id,body.matchId,body.kind);break;
      case "admin/grades":result=db.closeGrades(id,body.matchId,body.closed);break;
      case "admin/publish-match":result=db.publishMatch(id,body.matchId);break;
      case "admin/match":result=db.transaction(()=>{
        const m=db.adminMatch(id,body);
        if(m.status!=='finished'||m.starting.length!==11||!m.played.every((p:string)=>m.stats[p]?.minutes>0))return m;
        const reason='Автоматический расчёт после завершения матча';
        const plan=db.previewSettlement(m.id,{reason});
        db.settle(id,m.id,{reason,previewToken:plan.token});
        return db.getMatch(m.id);
      });break;
      case "admin/player":result=db.adminPlayer(id,body);break;
      case "admin/settings":result=db.adminSettings(id,body);break;
      case "admin/settlement-preview":result=db.previewSettlement(body.matchId,body);break;
      case "admin/settle":if(typeof body.previewToken!=="string"||!/^[a-f0-9]{64}$/.test(body.previewToken))reject("Сначала проверьте предпросмотр наград");result=db.settle(id,body.matchId,body);break;
      default:reject("Раздел не найден",404);
    }
    return NextResponse.json({ok:true,result},{headers:{"Cache-Control":"no-store"}});
  } catch(error) {
    const message=isAppError(error)?error.message:"Не удалось сохранить — попробуйте ещё раз";
    return NextResponse.json({error:message.replace(/жетонов/g,"монет").replace(/жетоны/g,"монеты")},{status:isAppError(error)?error.status:500,headers:{"Cache-Control":"no-store"}});
  }
}
export const GET=handle;
export const POST=handle;
export const HEAD=handle;

