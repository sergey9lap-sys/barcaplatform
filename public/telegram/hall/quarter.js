import {knittedScarf} from './scarf.mjs?v=2'
import {supporterFactory} from './locals.js?v=224'
import {streetStories} from './quarter-life.mjs?v=3'
import {cue,ease,counter} from './quarter-day.mjs?v=2'

const pi=Math.PI
const mix=(a,b,k)=>a+(b-a)*k
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k

function printEdition({paint,news}){
 const final=news.stage==='final',quiet=news.stage==='quiet'
 const navy='#101f3c',gold='#ffd376',paper='#f8e7bf',red='#991b3c'
 const cover=paint.canvas(320,412,c=>{
  c.fillStyle=paper;c.fillRect(0,0,320,412)
  c.fillStyle=red;c.fillRect(7,8,306,72)
  c.textAlign='center';c.fillStyle=paper;c.font='bold 49px Georgia';c.fillText('Diari 1899',160,61)
  c.fillStyle=navy;c.font='bold 30px Georgia';c.fillText(news.headline,160,118,298)
  c.fillRect(12,135,296,133)
  for(let i=0;i<5;i++){c.fillStyle=i%2?'#15427c':'#8c2242';c.fillRect(13+59*i,136,59,131)}
  c.fillStyle=paper;c.font='bold 79px Georgia';c.fillText(news.main,160,229,268)
  c.fillStyle=navy;c.font='bold 23px Georgia';c.fillText(news.match,160,298,295)
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)c.fillRect(13+100*j,314+i*9,i===8?51:92,4)
 },true)
 const board=paint.canvas(896,240,c=>{
  c.fillStyle=navy;c.fillRect(0,0,896,240)
  for(let i=0;i<4;i++){c.fillStyle=i%2?'#162f58':'#761936';c.fillRect(224*i,0,224,240)}
  c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(9,9,878,222)
  c.textAlign='center';c.fillStyle=gold;c.font='bold 34px Georgia'
  c.fillText(quiet?'PENYA   •   1899':final?'FINAL    ◆    '+news.headline.toUpperCase():'AVUI   •   ДЕНЬ МАТЧА',448,56,820)
  c.fillStyle=paper;c.font='bold 100px Georgia'
  c.fillText(quiet?'GRÀCIA':news.main,448,152,796)
  c.font='bold 45px Georgia';c.fillText(news.match,448,209,805)
 },true)
 return {cover,board}
}

export function paperPose(issue,pages,open,showing,reply,raise,stride){
 // A single rigid spine stays clear of the coat when folded. Both outer
 // edges carry their grips, even as the reader turns to show a friend.
 const carry=1-open
 issue.rotation.set(-.14-.29*open+.21*showing+.14*reply,
  .075*carry+.19*showing,carry*(.046+.041*Math.sin(stride)))
 issue.position.set(-.031*carry,.266+.128*open+.063*raise,.47-.092*open+.034*raise)
 pages[0].rotation.y=-.72+.54*open
 pages[1].rotation.y=-pages[0].rotation.y
}

export function quarter(tools){
 const {scene,root,track,group,box,ball,flat,disk,arch,ivory,brass,light,iron,wine,azure,gold,wood,ink,
  height,shadow,watch,lite,news,routes}=tools
 const {cover,board}=printEdition(tools)
 const gather=news.stage!=='quiet'
 const ground=height(-32)
 // A suspended enamel fixture, with a clear sight line below the festoon.
 const overhead=group(root,-2,ground,-35.53)
 overhead.userData.overStreet=true
 watch(overhead)
 box(overhead,iron,0,4.16,0,4.54,1.24,.085)
 flat(overhead,board,0,4.16,.05,4.48,1.2)
 for(const side of [-1,1]){
  box(overhead,brass,1.98*side,5.25,0,.038,1.13,.04)
  box(overhead,brass,0,4.16+side*.62,0,4.58,.054,.083)
 }
 if(!lite)for(let i=-6;i<=6;i++)ball(overhead,light,i*.347,3.51,0,.038)
 // The counter occupies the blind return of the kiosk, inside its solid footprint.
 const stand=watch(group(root,counter.x,ground,counter.z,-1.32))
 box(stand,iron,0,.44,0,1.21,.88,.64)
 box(stand,wood,0,.9,0,1.3,.095,.79)
 box(stand,brass,0,.831,.333,1.23,.039,.044)
 for(let j=-3;j<=3;j++)box(stand,j%2?azure:wine,j*.165,.412,.324,.151,.693,.026)
 for(const s of [-1,1]){
  box(stand,brass,s*.57,1.54,-.238,.035,1.26,.038)
  ball(stand,light,s*.57,2.2,-.238,.071)
 }
 box(stand,iron,0,1.99,-.21,1.16,.32,.06)
 flat(stand,tools.paint.sign('DIARI 1899','#8b1533'),0,1.99,-.168,1.13,.27)
 flat(stand,cover,-.29,.412,.351,.485,.64)
 flat(stand,cover,.29,.412,.351,.485,.64)
 for(let j=-3;j<=3;j++)box(stand,j%2?ivory:wine,j*.19,2.235,-.06,.19,.058,.79).rotation.x=.14
 box(stand,ivory,-.31,.99,0,.42,.087,.46)
 flat(stand,cover,-.31,1.037,0,.415,.456).rotation.x=-pi/2
 // Match the end panel to the street-facing shopfront.
 flat(stand,tools.paint.sign('1899','#77172f'),.61,.49,0,.54,.21).rotation.y=pi/2
 for(const y of [.084,.794])box(stand,brass,.61,y,0,.026,.03,.64)
 const targets=[]
 function target(x,z,w,h,y,id){
  const hit=group(scene,x,ground+y,z)
  const mesh=box(hit,ink,0,0,0,w,h,.66);mesh.visible=false;mesh.userData.door=id
  hit.updateMatrixWorld(true);targets.push(mesh)
 }
 target(counter.x,counter.z,.89,2.2,1.1,9)
 function pick(ray,pos){
  if(Math.abs(pos.z+32)>7||Math.abs(pos.x+2)>6)return -1
  const hit=ray.intersectObjects(targets,false)[0]
  return hit&&(hit.object.userData.door!==8||tools.outside.includes('biel'))&&hit.point.z<pos.z+.25?hit.object.userData.door:-1
 }
 if(lite)return {cover,pick,update(){}}

 const make=supporterFactory(track)
 function citizen(style,cycle=false){
  const body=group(scene,0,0,0),actor=group(body,0,cycle?.16:0,0),rig={}
  const pose=make(actor,style,{cycle,rig,grips:style==='reader'||style==='member'})
  shadow(body,0,0,cycle?1.16:1.06,cycle?2.12:.74)
  let angle,dist=0
  function draw(p,t,dt,at){
   const {x,z,yaw,speed}=at
   const dx=x-p.x,dz=z-p.z
   body.visible=dz<4.1&&dz> -17&&Math.abs(dx)<10&&!(Math.abs(dx)<.63&&dz>2.5)
   angle=angle==null||!dt?yaw:turn(angle,yaw,1-Math.exp(-dt*8))
   if(dt>0)dist+=dt*speed
   body.position.set(x,height(z),z);body.rotation.y=angle
   if(!body.visible)return
   tools.traffic?.reserve(body.position)
   pose(t,dist*(cycle?4.1:pi/.568),Math.min(1,speed/.82))
  }
  return {body,rig,draw,distance:()=>dist}
 }
 const courier=citizen('courier',true),reader=citizen('reader'),seller=citizen('local')
 const bicycle=courier.body
 const wheels=[]
 for(const s of [-1,1]){
  const wheel=group(bicycle,0,.343,.53*s,pi/2)
  arch(wheel,ink,0,0,0,.311,.035,pi*2)
  for(let j=0;j<4;j++)box(wheel,ivory,0,0,0,.61,.012,.012).rotation.z=j*pi/4
  wheels.push(wheel)
  box(bicycle,gold,0,.4,s*.265,.045,.041,.56).rotation.x=s*.2
  box(bicycle,gold,0,.656,s*.25,.044,.048,.726).rotation.x=s*.81
 }
 box(bicycle,iron,0,.81,.51,.05,.94,.048).rotation.x=-.083
 box(bicycle,iron,0,1.25,.465,.55,.039,.04)
 box(bicycle,ink,0,.92,-.05,.14,.06,.31)
 box(bicycle,wine,0,.89,-.58,.5,.35,.41)
 box(bicycle,brass,0,1.067,-.58,.51,.037,.42)
 flat(bicycle,tools.paint.sign('1899'),0,.91,-.791,.44,.177).rotation.y=pi

 const parcel=group(scene,0,0,0)
 box(parcel,ivory,0,0,0,.42,.164,.47)
 flat(parcel,cover,0,.085,0,.42,.47).rotation.x=-pi/2
 box(parcel,wine,0,0,0,.031,.173,.481)
 box(parcel,wine,0,0,0,.428,.175,.025)
 // A distinct back page keeps the spread readable when held up.
 const back=tools.paint.canvas(320,412,c=>{
  c.fillStyle='#f5e5bf';c.fillRect(0,0,320,412)
  c.fillStyle='#162942';c.fillRect(13,19,294,4)
  c.font='bold 29px Georgia';c.fillText('BARCELONA',14,57)
  c.fillStyle='#8e1e40';c.fillRect(14,73,292,101)
  c.fillStyle='#fff0c9';c.font='bold 32px Georgia'
  c.fillText(news.match,24,134,268)
  c.fillStyle='#162942'
  for(let j=0;j<3;j++)for(let k=0;k<20;k++)if(k!==9)c.fillRect(15+j*99,192+k*10,k%10===8?56:90,4)
 },true)
 const issue=group(reader.rig.torso,0,.314,.439)
 const pages=[-1,1].map(s=>{
  const page=group(issue,0,0,0)
  box(page,ivory,.165*s,0,0,.329,.427,.012)
  flat(page,s===1?cover:back,.165*s,0,.009,.322,.421)
  flat(page,s===1?back:cover,.165*s,0,-.009,.322,.421).rotation.y=pi
  return page
 })
 const holdPages=pages.map((page,i)=>reader.rig.bindPage(page,i?1:-1,.33,-.043))
 let spread
 const coin=disk(scene,light,0,0,0,.061,.019,.061,12)
 coin.rotation.z=.13
 const member=citizen('member')
 const friend=citizen('visitor')
 const {talk}=tools
 const biel=talk.add('biel',member.body,2.24)
 const marc=talk.add('marc',friend.body,1.62)
 const quim=talk.add('quim',seller.body,2.31)
 const nil=talk.add('nil',courier.body,1.66)
 const pau=talk.add('pau',reader.body,1.66)
 const scarf=group(member.rig.torso,0,0,0)
 const dressScarf=knittedScarf(tools,scarf,member.rig,azure,wine,tools.paint.sign('BARÇA','#781c39'))
 if(gather)target(-4.99,-30.54,.8,2,.99,8)
 let advance,clubActive
 const hand=new tools.T.Vector3()
 function meet(actor,d,other,weight){
  // Both rigs aim at the same point in the street, even during a turn.
  if(!weight)return
  const u=actor.body.position,v=other.body.position
  hand.set((u.x+v.x)*.5,ground+1.57,(u.z+v.z)*.5+.17)
  actor.rig.torso.worldToLocal(hand)
  actor.rig[d](hand.x,hand.y,hand.z,weight)
 }
 function look(actor,other,amount,dt){
  const a=actor.body,b=other.body||other
  const target=Math.atan2(b.position.x-a.position.x,b.position.z-a.position.z)
  const yaw=turn(0,target-a.rotation.y-actor.rig.torso.rotation.y,1)
  const desired=mix(actor.rig.head.rotation.y,Math.max(-.83,Math.min(.83,yaw)),amount)
  actor.gaze=dt?mix(actor.gaze??desired,desired,1-Math.exp(-dt*9)):desired
  actor.rig.head.rotation.y=actor.gaze
 }
 const avatar={position:null}
 const snapshot=streetStories(routes,news,{random:()=>.5,preview:'static'})(0,{x:-2,z:-29.5})
 let last
 function update(p,time,motion){
  const dt=Math.max(0,Math.min(.08,time-(last??time)));last=time
  if(p.z>=-18||p.z<=-49||!tools.outside.length){
   for(const actor of [courier,seller,reader,member,friend])actor.body.visible=false
   parcel.visible=coin.visible=false
   return
  }
  const present=id=>tools.outside.includes(id)
  const kioskOpen=present('quim'),atClub=present('biel')&&present('marc')
  const sale=kioskOpen&&present('pau'),dropOff=kioskOpen&&present('nil')
  if(clubActive!==atClub){
   clubActive=atClub
   advance=streetStories(routes,news,{preview:tools.preview,atClub})
  }
  const s=motion?advance(dt,p,talk.speaker):snapshot
  if(atClub&&talk&&!talk.speaker&&s.approaching>.8){
   const phase=Math.floor(time/5)%7
   const pair={
    win:['Слышишь? Даже на соседней улице поют!','У меня уже голос сел. Давай ещё раз!'],
    loss:['Посидим ещё немного?','Давай. Пока не хочется идти домой.'],
    draw:['Так и осталось вничью…','Зато до конца не расходились.'],
    kickoff:['Зайдём? Там у окна ещё видно экран.','Иду, только шарф поправлю.'],
    gather:['Ты через площадь к стадиону?','Да. Догонишь у фонтана?'],
    morning:['До игры ещё целый день.','А шарф ты уже надел!'],
    ordinary:['Твой обычный столик у окна?','Да, и кофе на двоих.']
   }[news.mood]
   if(phase===3||phase===4){
    const b=phase===3
    if(talk.ambient?.text!==pair?.[phase-3]&&pair)talk.ambient={id:b?'biel':'marc',name:b?'Бьель':'Марк',detail:'У клуба',text:pair[phase-3]}
   }else talk.ambient=null
  }else talk.ambient=null
  const {age,ride,buyer,visitor,regular,vendor,paperTime:t,bikeTime:b,reading,delivery,
   seen,shop,approaching,meeting,five,answer,notice,follow,agree,lift}=s
  const handoff=sale&&s.handoff,delivering=dropOff&&s.delivering
  const showing=sale&&atClub?s.showing:0
  const delta=motion?dt:0
  avatar.position=p
  const selling=sale?cue(t,10.76,11.28,13.92,14.74):0
  const pay=handoff?cue(t,11.42,11.89,12.17,12.54):0
  const reach=handoff?cue(t,12.24,12.67,13,13.53):0
  const fanTalk=talk.signal('biel'),palTalk=talk.signal('marc')
  const saleTalk=talk.signal('quim'),bikeTalk=talk.signal('nil'),paperTalk=talk.signal('pau')
  const read=cue(t,12.43,13.31,reading==='brief'?17:25.25,reading==='brief'?18:26.5)
  const unfolding=paperTalk?1:(reading==='brief'?0:cue(t,13.4,14,14.8,15.62)+cue(t,19.9,20.96,24.8,25.8))
  spread=spread==null||!motion?unfolding:mix(spread,unfolding,1-Math.exp(-delta*10))
  const open=spread*read
  const nod=s.trip==='express'?0:cue(b,5.1,5.53,5.78,6.46)
  const unload=delivering?cue(b,4.72,5.19,6.42,7.21):0
  const drop=ease(b,5.17,6.27)
  const exchange=dropOff?cue(b,4,4.7,7.2,8.5):0
  const salute=s.trip==='wave'?cue(b,4.63,5.47,6.46,7.64):0
  courier.draw(p,age,delta,ride)
  seller.draw(p,age,delta,{...vendor,yaw:-1.28-.28*selling,speed:0})
  const facePlayer=actor=>Math.atan2(p.x-actor.x,p.z-actor.z)
  reader.draw(p,age,delta,{...buyer,yaw:paperTalk?facePlayer(buyer):mix(buyer.yaw,-.76,showing)})
  member.draw(p,age,delta,{...regular,yaw:.57+.28*approaching+.43*showing-.36*five,speed:0})
  friend.draw(p,age,delta,palTalk?{...visitor,yaw:facePlayer(visitor)}:visitor)

  for(const person of [quim,nil,pau,biel,marc])if(!tools.outside.includes(person.id))person.body.visible=false
  biel.ready=!atClub||!(five||answer)
  marc.ready=approaching>.92&&!showing&&!five&&!answer&&(!kioskOpen||t<18)
  quim.ready=!selling&&!delivering
  nil.ready=ride.speed<.32&&b>=3.5&&b<8.2&&!unload
  pau.ready=read>.9&&buyer.speed<.28&&t>18
  if(courier.body.visible){
   for(const wheel of wheels)wheel.rotation.z=courier.distance()/.311
   const rig=courier.rig
   rig.torso.rotation.y=-.51*unload
   look(courier,bikeTalk||ride.waiting||s.blocked?avatar:seller,bikeTalk||ride.waiting||s.blocked?1:exchange,delta)
   rig.head.rotation.x+=.21*nod+.21*(bikeTalk?.hello||0)
   rig[1](.24,.26,.47)
   rig[-1](-.24-unload*(.12+.26*drop),.26-.165*unload,.47-unload*(.94-.77*drop))
   rig[-1](-.45,.81,.24,Math.max(salute,!unload&&bikeTalk?.known?bikeTalk.hello:0))
  }
  parcel.visible=dropOff&&(b>=29?s.nextTrip==='delivery':delivery&&b<26.8)
  if(b<5.17||b>=29){
   if(parcel.parent!==bicycle)bicycle.add(parcel)
   parcel.position.set(0,1.17,-.58);parcel.rotation.set(0,0,0)
  }else{
   if(parcel.parent!==scene)scene.add(parcel)
   const start=courier.body.position,arc=Math.sin(pi*drop)
   parcel.position.set(mix(start.x-.32,1.17,drop),ground+mix(1.17,1.035,drop)+.24*arc,mix(start.z+.483,-30.06,drop)+.24*arc)
   parcel.rotation.y=turn(2.55,1.82,drop)
  }
  // The reader puts the coin down before the vendor slides it away.
  const take=handoff?cue(t,11.93,12.35,12.53,13.04):0
  coin.visible=handoff&&t>11.68&&t<12.93
  if(coin.visible){
   const pass=ease(t,11.68,12.12),sweep=ease(t,12.32,12.93)
   coin.position.set(.68+.38*pass+.39*sweep,ground+.97+.12*(1-pass)+.11*sweep,-30.51)
   coin.rotation.z=(1-pass)*1.33
  }
  if(seller.body.visible){
   const rig=seller.rig
   const accept=Math.max(delivering?cue(b,5.55,6.17,6.54,7.31):0,take)
   const response=!dropOff||s.trip==='express'?0:cue(b,5.1+s.reply,5.56+s.reply,5.7+s.reply,6.57+s.reply)
   const free=1-Math.max(exchange,selling)
   look(seller,exchange>.1?courier:selling>.1?reader:avatar,Math.max(saleTalk?.face||shop*free,exchange,selling),delta)
   rig.head.rotation.x+=.21*cue(t,13.64+s.reply,14.04+s.reply,14.17+s.reply,14.54+s.reply)+.28*accept+.15*response+.18*cue(t,12.72,13.06,13.22,13.57)
   rig[-1](-.17,.246,.286+.236*accept)
   rig[1](.185,.21,.363)
   rig[1](.32+.104*Math.sin(age*8),.81,.247,Math.max(shop*free,response*(s.trip==='wave'?1:0)))
   rig[1](.23,.225,.5,reach)
   if(saleTalk){
    rig.head.rotation.x+=.16*saleTalk.hello
    rig[1](.29,.74,.25,saleTalk.known?saleTalk.hello*free:0)
    rig[-1](-.25,.23,.48,saleTalk.reply*free)
   }
  }
  if(reader.body.visible){
   const rig=reader.rig
   if(paperTalk)look(reader,avatar,paperTalk.face,delta)
   else if(buyer.waiting||s.waiting||s.stalled)look(reader,buyer.waiting||s.stalled?avatar:courier,.91,delta)
   else look(reader,showing>.1?friend:seller,Math.max(.88*selling,.64*showing),delta)
   rig.head.rotation.x+=.16*cue(t,11.27,11.63,11.81,12.04)+.18*cue(t,13.36,13.8,13.95,14.27)
   rig[1](.2,.27,.51,pay)
   rig[-1](-.19,.22,.51,reach)
   issue.visible=read>.01
   if(issue.visible){
    rig.head.rotation.x+=read*(.19+.28*open-.22*showing)
    paperPose(issue,pages,open,showing,paperTalk?.reply||0,cue(t,12.37,12.9,13.06,13.8),reader.distance()*pi/.568)
    for(const grasp of holdPages)grasp()
   }
  }
  if(!member.body.visible&&!friend.body.visible)return
  if(!atClub){
   scarf.visible=false
   for(const [actor,social] of [[member,fanTalk],[friend,palTalk]])if(actor.body.visible&&social){
    look(actor,avatar,social.face,delta)
    actor.rig[1](.34,.79,.22,social.hello)
   }
   return
  }
  const hi=Math.max(five,answer)
  const welcome=fanTalk?.face||seen
  const nodBack=s.close?cue(meeting,.66,1.1,1.22,1.72):0
  const clap=s.greeting==='applause'?s.cheer:0
  const pointing=s.point
  const replyNod=s.close?cue(meeting,1.1+s.reply,1.36+s.reply,1.46+s.reply,1.91+s.reply):0
  const speak=s.talking*(.5+.5*Math.sin((meeting-2.56)*6.2))
  const chatty=s.greeting==='talk'
  const active=chatty?s.talking:0
  const animated=motion?Math.sin(age*3.1):0
  const fan=member.rig,pal=friend.rig
  look(member,hi>.1?friend:welcome>.1?avatar:showing>.2?reader:friend,Math.max(welcome,approaching*.86),delta)
  look(friend,palTalk?avatar:showing>.06?reader:visitor.waiting?avatar:member,Math.max(approaching,visitor.waiting||palTalk?1:0),delta)
  fan.head.rotation.y+=.48*notice*(1-seen)
  pal.head.rotation.y+=.84*follow
  fan.head.rotation.x+=.24*s.byeBack+.15*nodBack-.32*pointing+.22*showing+.13*seen+.075*speak
  pal.head.rotation.x+=.39*showing+(pointing?-.25:.2)*agree+.11*s.wave+.21*replyNod
  pal.torso.rotation.x+=.11*showing+.06*agree
  fan.torso.rotation.y+=.1*speak+.16*notice
  pal.torso.rotation.y+=.35*follow-.29*s.bye
  fan.head.rotation.x+=.19*(fanTalk?.reply||0)
  pal.head.rotation.x+=.16*(palTalk?.hello||0)
  scarf.visible=gather
  if(gather){
   const raise=lift*(1-active)*(1-(fanTalk?.face||0))
   dressScarf(raise,Math.max(five,pointing),motion?age:0)
  }else fan[-1](-.35,.78,.26,Math.max(seen,fanTalk?.hello||0))
  // Initiator, reply, then a shared contact. Cancel contact when separated.
  meet(member,1,friend,five)
  meet(friend,-1,member,answer)
  pal[1](.36+.085*animated,.82,.25,s.wave)
  pal[-1](-.32+.074*animated,.78,.26,s.bye)
  fan[1](.24,.48,.48,pointing)
  pal[1](.28,.41+.085*speak,.38,agree*(1-clap))
  if(chatty)pal[-1](-.29,.33+.09*speak,.39,active*(1-agree))
  if(clap){
   const spread=.061+.217*(1-Math.cos((meeting-3.3)*12))*.5
   for(const d of [-1,1])pal[d](d*spread,.465,.407,clap)
  }
  if(palTalk)pal[1](.36+.09*animated,.79,.28,Math.max(palTalk.reply,palTalk.known?palTalk.hello:0)*(1-clap))
  pal[1](.21,.38,.49,showing*cue(t,21,21.47,22.54,23.1))
 }
 return {cover,pick,update,bike:courier.body}
}
