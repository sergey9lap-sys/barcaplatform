// Les Corts. Each itinerary is ordered like its five interactions in EuropeanHall.
// Each stop is [object, x, z, physical clearance, approach and facing angle].
import {garden} from './gardens.js?v=224'
import {panot,border} from './modernisme.js?v=1'
export const districts={
 street:{camera:[-1.6,7.6,.54,-.39,-.11],title:'CARRER DELS CAÇATALENTS',objects:[
 ['office',.8,-5.4,1.5,-.17],['notebook',-3.7,-2.8,1.28,.72],['press',3.6,-.1,1.28,-1.1],['scarf',-3.36,2.5,1.3,1.1],['arrow',3.6,4.3,1.21,-1.54]]},
 alley:{camera:[1.65,6.8,.81,-.34,.12],title:'PENYA  ·  1899',objects:[
 ['cafe',-2.16,-5.1,1.61,.33],['records',3.5,-4.35,1.36,-.63],['scarf',-.74,-.87,1.25,.9],['press',-3.74,3.21,1.22,1.18],['arrow',3.68,2.74,1.17,-.88]]},
 courtyard:{camera:[2.33,8.88,.7,-.454,.16],title:'PATI DEL MUSEU',objects:[
 ['arch',.14,-5.24,1.55,0],['camera',3.54,-2.74,1.28,-.74],['fountain',-.8,.1,1.67,1.22],['scarf',-3.75,3.76,1.31,1.26],['arrow',3.96,4.15,1.1,-1.53]]},
 kiosk:{camera:[-2.04,7.99,.79,-.425,-.141],title:'DIARI  ·  1899',objects:[
 ['kiosk',-2.3,-4.21,1.91,.5],['calendar',2.96,-5.01,1.34,-.63],['records',3.65,-.19,1.37,-1.11],['camera',.1,1.46,1.14,.61],['arrow',-3.76,3.79,1.11,.91]]},
 field:{camera:[0,6.93,.72,-.326,0],title:'CAMP NOU',objects:[
 ['ball',0,-1.5,1.04,0],['goal',-3.5,-4.91,1.41,.48],['camera',3.52,-4.45,1.18,-.68],['flag',-3.24,2.2,1.07,.85],['arrow',3.85,3.86,1.1,-1.43]]},
 tunnel:{camera:[0,6.42,1.16,-.322,0],title:'SORTIDA AL CAMP',inside:true,objects:[
 ['ball',0,-5.76,1.03,0],['kit',-3.72,-3.19,1.33,1.2],['camera',3.76,-1.31,1.32,-1.16],['records',-3.75,1.49,1.31,1.16],['arrow',3.74,4.21,1.1,-1.31]]},
 shop:{camera:[1.66,8.27,.51,-.424,.12],title:'BOTIGA  ·  1899',inside:true,objects:[
 ['kit',-3.32,-4.47,1.5,.49],['cards',1.34,-4.79,1.44,-.31],['scarf',3.67,-.84,1.39,-1.16],['parcel',-1.68,.78,1.48,.56],['arrow',3.74,3.97,1.23,-1.49]]},
 bar:{camera:[-2.18,7.75,.72,-.392,-.15],title:'LA PENYA DELS CULERS',inside:true,objects:[
 ['tv',.28,-4.25,1.46,-.09],['cafe',3.58,-2.02,1.41,-1.08],['table',-3.33,-1.53,1.46,1.03],['records',1.08,1.85,1.21,-.87],['arrow',-3.82,4.22,1.14,1.4]]},
 news:{camera:[1.78,8.58,.57,-.45,.109],title:'SALA DE PREMSA',inside:true,objects:[
 ['mics',.28,-3.96,1.68,-.08],['press',-3.8,-2.68,1.29,.94],['film',3.63,-.8,1.22,-.98],['tv',-2.91,2.12,1.41,.98],['arrow',3.61,3.9,1.14,-1.25]]}
};

export function district(room,data,tools){
 const {T,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,amber,brass,wood,ink,red,blue,light,gold,wall,marble,art,sky,
  ivory,black,grass,white,steel,teal,wine,sand,terra,leaf,pine,random,group,sign,paint,lamp,picture,shadow,blocks,palm,shirt,football,screen,band,pennant}=tools;
 const spec=districts[room],{title,inside}=spec,field=room==='field',tunnel=room==='tunnel',cafe=room==='bar',kiosk=room==='kiosk',alley=room==='alley',shop=room==='shop',court=room==='courtyard',news=room==='news';
 const half=Math.PI/2;
 const tile=paint(1024,1536,(c,w,h)=>{
  c.fillStyle='#201c2a';c.fillRect(0,0,w,h);
  const palette=field?['#358349','#3a8b4d']:tunnel?['#192439','#182539']:shop?['#c19d77','#a8886f']:cafe?['#66392d','#72432f']:news?['#2b3447','#303548']:court?['#bf886a','#c79568']:kiosk?['#87605a','#986b5c']:alley?['#574358','#614459']:['#a97766','#986058'];
  const dx=field?w:cafe?128:tunnel?256:64,dy=field?128:cafe?32:tunnel?128:64;
  for(let j=0;j<h/dy;j++)for(let i=-1;i<w/dx;i++){
   const x=i*dx-(!inside&&!court&&!field||cafe?(j%2)*dx/2:0),y=j*dy;
   c.fillStyle=palette[field?j%2:court||shop?(j+i+2)%2:Number(random()>.5)];
   c.fillRect(x,y,dx-(field?0:1),dy-(field?0:2));
   if(!lite&&(court||alley||kiosk))panot(c,x,y,dx,dy,court)
   if(!lite&&cafe){
    c.fillStyle='#f3ba8121'
    for(let n=0;n<4;n++)c.fillRect(x+n*21,y+6*n+4,46+13*n,1)
   }
   if(court||shop){c.fillStyle=court?'#374869':'#643538';c.beginPath();c.moveTo(x-8,y);c.lineTo(x,y-8);c.lineTo(x+8,y);c.lineTo(x,y+8);c.fill()}
  }
  if(field){c.strokeStyle='#fffbe3';c.lineWidth=7;c.strokeRect(153,0,718,541);c.strokeRect(325,0,374,186);c.beginPath();c.arc(512,442,198,.52,Math.PI-.52);c.stroke();c.fillStyle='#fff';c.fillRect(504,437,16,16)}
  else if(tunnel||shop||news){
   const x=shop?389:343;c.fillStyle=shop?'#841d36':news?'#171d32':'#761536';c.fillRect(x,0,w-x*2,h);
   for(const side of [x+9,w-x-15]){c.fillStyle='#dbad61';c.fillRect(side,0,6,h)}
   if(tunnel)for(let j=1;j<7;j++){c.strokeStyle='#cca365';c.lineWidth=7;c.beginPath();c.moveTo(463,j*219);c.lineTo(512,j*219-25);c.lineTo(561,j*219);c.stroke()}
  }
  for(let j=0;j<38000;j++){c.fillStyle=random()>.5?'#fff5c41e':'#0e112330';c.fillRect(random()*w,random()*h,2,field?5:2)}
  if(!field){
   const inset=shop?320:tunnel||news?278:cafe?137:court?106:80
   const width=cafe?48:42
   const palette=court?['#193a52','#eaa76f']:alley?['#392533','#af8871']:cafe?['#311c25','#bd804b']:['#2a3041','#d39e63']
   for(const x of [inset,w-inset-width])border(c,x,0,width,h,...palette)
  }
  const shade=c.createLinearGradient(0,0,w,0);
  shade.addColorStop(0,'#0c0828b0');shade.addColorStop(.42,'#301b0b00');shade.addColorStop(1,'#0b092296');c.fillStyle=shade;c.fillRect(0,0,w,h)
 });
 flat(root,tile,0,0,2.45,12,20.9).rotation.x=-half;
 if(!inside){if(!field)flat(root,sky,0,5,-24,62,28);}
 else{
  // Visible rear gallery above the cutaway, without a roof between the camera and the player.
  const back=tunnel?-8.65:-8.24,base=tunnel?5.06:6.28;
  box(root,ink,0,base+6,back,36,12,.48);
  for(let side of [-1,1]){
   const g=group(5.96*side,0,-side*half);
   box(g,ink,0,base+6,-.1,16,12.6,.26);
   for(let y of [base-.27,base+.05])box(g,brass,0,y,.3,16,.071,.19);
  }
  for(let n=-5;n<=5;n++){
   const x=2.15*n;
   box(root,news||tunnel?blue:wood,x,base+2,back+.4,.16,4.18,.26);
   if(n<5){
    const a=x+1.075;
    box(root,cafe?wine:blue,a,base+1.22,back+.32,1.85,1.86,.1);
    for(let j=-1;j<=1;j++)box(root,cafe?light:ivory,a+j*.54,base+1.26,back+.43,.39,1.46,.068);
    box(root,brass,a,base+1.55,back+.48,1.84,.076,.074)
   }
  }
  for(let y of [base+.08,base+2.41]){
   box(root,news||tunnel?steel:wood,0,y,back+.64,24,.32,.55);
   box(root,brass,0,y-.1,back+.97,24,.068,.12)
  }
  if(tunnel)for(let i=-2;i<=2;i++){box(root,steel,2.2*i,5.29,-7.16,2.15,.57,.24);box(root,white,2.2*i,5.27,-7.01,1.87,.27,.09);glow(2.2*i,5.29,-6.87,1.27)}
 }
 function canopy(g,x,y,z,w){
  for(let i=0;i<11;i++){
   const a=x+w*(i-5)/11,m=i%2?wine:ivory;
   box(g,m,a,y,z,w/11,.08,1.32).rotation.x=.25;
   box(g,m,a,y-.24,z+.625,w/11,.22,.056)
  }
 }
 function pillar(g,x,z,h){
  disk(g,marble,x,h/2,z,.167,h,.14,12);
  for(const y of [.17,h-.17]){disk(g,brass,x,y,z,.21,.1);box(g,marble,x,y<1?.07:h-.06,z,.51,.13,.49)}
 }
 function arch(g,x,z,r,h){
  for(let s of [-1,1])pillar(g,x+s*r,z,h);
  put(g,new T.TorusGeometry(r,.16,8,30,Math.PI),marble,x,h,z);
  put(g,new T.TorusGeometry(r-.119,.031,6,30,Math.PI),brass,x,h,z+.11)
 }
 const citrus=garden(tools)
 function orange(g,x,z){
  disk(g,terra,x,.35,z,.38,.7,.53,12);disk(g,brass,x,.68,z,.55,.064);
  citrus(g,x,.7,z,1.38,.92,Math.round(x*17));
 }
 function lamps(g,x,z){
  disk(g,black,x,1.49,z,.084,3,.045);
  disk(g,brass,x,.33,z,.18,.65,.1);
  disk(g,light,x,3.25,z,.18,.54,.27,6);
  disk(g,black,x,3.62,z,.367,.27,.05,6);ball(g,brass,x,3.76,z,.067)
 }
 if(field||tunnel){
  const back=tunnel?-14:-8.5;
  flat(root,grass,0,-.045,1,42,26).rotation.x=-half;
  flat(root,grass,0,-.04,-12,45,11).rotation.x=-half;
  for(let j=0;j<16;j++){
   const z=back-j*.47,y=.21+.33*j;
   box(root,ink,0,y-.1,z,38,.31,.58);
   for(let n=-19;n<=19;n++)box(root,(Math.abs(n)+Math.floor(j/3))%7<3?red:blue,n*.91,y+.12,z,.84,.24,.22);
  }
  box(root,ink,0,5.83,back-7.68,41,.52,2.18);box(root,white,0,5.68,back-6.5,38,.12,.13);
  for(let i=-2;i<=2;i++){flat(root,band,i*7,2.4,back-2.54,7,.57);glow(i*6,5.59,back-6.55,3.8)}
  flat(root,sign('MÉS QUE UN CLUB','#5f1232','#ffdc6e',98),0,4.28,back-4.66,12,.93);
  if(field){
   for(let x of [-3.42,3.42])box(root,white,x,1.49,-7.06,.11,3,.11);
   box(root,white,0,2.98,-7.06,6.99,.117,.11);
   for(let i=-15;i<=15;i++)box(root,ivory,.225*i,1.46,-7.87,.013,2.92,.015);
   for(let i=1;i<=13;i++)box(root,ivory,0,.225*i,-7.86,6.8,.016,.016);
   for(let side of [-1,1])for(let i=0;i<5;i++)flat(group(side*5.54,i*3.3-5,-side*half),i%2?band:sign('BARÇA'),0,.44,0,3.3,.88)
  }else{
   for(let side of [-1,1]){
    const g=group(side*5.49,0,-side*half);
    box(g,ink,0,2.64,0,16,5.33,.25);box(g,red,0,.79,.14,16,.97,.04);
    for(let i=-3;i<=3;i++){
     box(g,blue,i*2,2.93,.14,1.71,3.14,.12);box(g,white,i*2,2.95,.23,.074,3.85,.074);
     flat(g,pennant,i*2+.86,2.68,.24,.91,1.42);
    }
    box(g,brass,0,1.06,.36,16,.067,.069);box(g,light,0,.17,.2,16,.074,.092)
   }
   for(const x of [-4.18,4.18])box(root,wall,x,2.56,-7.6,2.94,5.12,.5);
   box(root,ink,0,4.58,-7.6,9,1.4,.65);flat(root,sign(title),0,4.51,-7.24,6,.91)
  }
 }else if(!inside){
  blocks(group(0,-12.2),9);
  flat(root,tile,0,-.03,-9,34,3.48).rotation.x=-half;
  if(!court)for(const side of [-1,1]){
   const x=side*3.65;
   orange(root,x,-7.69);lamps(root,side*2.5,-7.9);
   box(root,brass,side*2.5,2,-7.84,.07,4.07,.07)
  }
  for(const side of [-1,1]){
   const g=group(6.66*side,0,-side*half);
   if(!court&&(!kiosk||side===-1))blocks(g,5);
   else for(let i=-3;i<=3;i++)arch(g,i*2.4,1,1.14,2.66);
   if(court||kiosk){palm(side*5.4,-6.4,4.2);orange(g,2.15,1.2)}
   if(!court)canopy(g,-3,3.11,1.66,4.9);
   lamps(g,-4.7,1.52);lamps(g,1.1,1.52)
  }
  if(court){
   box(root,wine,0,2.71,-8.4,14,5.54,.68);
   for(let i=-2;i<=2;i++){arch(root,i*2.6,-7.76,1.21,2.77);flat(root,i===0?wall:pennant,i*2.6,1.62,-7.99,1.77,2.9)}
   for(let x of [-4.34,4.34])orange(root,x,-5.8)
  }
  if(alley||kiosk){
   for(let n=0;n<3;n++){
    const z=-7.1+n*3.26;
    tube(root,black,[[-6,5.61,z],[0,4.54,z],[6,5.61,z]],.019);
    for(let i=-9;i<=9;i++){
     const x=i*.59,y=4.54+.03*x*x;
     if(i%2)ball(root,light,x,y-.095,z,.08,.112,.08);
     else if(alley)disk(root,i%4?blue:red,x,y-.38,z,.01,.71,.35,3).rotation.y=half
    }
   }
  }
  flat(root,sign(title,alley?'#741a36':'#173748'),0,court?4.77:3.22,-7.42,6.12,.9)
 }else{
  box(root,cafe?wood:news?blue:wall,0,3.28,-7.69,12,6.56,.38);
  for(let side of [-1,1]){
   const g=group(side*5.62,0,-side*half);
   box(g,cafe?wine:ink,0,3.06,0,15.8,6.16,.32);
   box(g,wood,0,.81,.19,15.8,1.62,.1);box(g,brass,0,1.61,.26,15.8,.067,.07);
   for(let j=-2;j<=2;j++){
    const x=j*2.88;
    box(g,brass,x+1.39,2.77,.2,.077,5.54,.08);lamp(g,x,4.78,.68);
    if(shop){shirt(g,x,2.93,.29,j===1);box(g,wood,x,1.94,.33,2.47,.12,.45)}
    else picture(g,x,3,.3,1.98,1.47,news?band:j%2?sky:pennant)
   }
  }
  if(cafe){
   for(let j=0;j<3;j++){
    box(root,wood,0,1.62+j*.84,-7.08,11,.11,.65);
    for(let i=-14;i<=14;i++){const x=i*.348,y=1.89+j*.84,m=[teal,wine,gold,leaf][(i+j+15)%4];disk(root,m,x,y,-7,.103,.46,.113,8);disk(root,m,x,y+.26,-7,.07,.18,.047,8);disk(root,ivory,x,y,-7,.116,.123,.116,8)}
   }
   box(root,wood,0,.59,-6.48,11,1.17,.87);box(root,brass,0,1.22,-6.48,11.2,.096,1.08);
   for(let x of [-4,0,4])lamp(root,x,4.3,-5.61);
   if(data.celebrate||data.matchday){
    for(let side of [-1,1])for(let i=0;i<5;i++){
     const x=side*(2.5+.55*i);
     box(root,(i%2?red:blue),x,3.32,-5.9,.55,1.39,.06);
     if(data.celebrate)ball(root,gold,x,4.21,-5.9,.105)
    }
   }
  }else if(news){
   for(let i=-4;i<=4;i++)for(let j=0;j<5;j++)flat(root,(i+j)%2?band:sign('1899'),i*1.18,1.37+j*.62,-7.47,1.15,.59)
   box(root,wood,0,.5,-6.85,8,1,.7);
  }else{
   for(let i=-2;i<=2;i++){shirt(root,i*2.16,2.75,-7.11,i===0);lamp(root,i*2.16,4.06,-6.45)}
   box(root,wood,0,1.56,-7.27,11,.18,.56);
  }
  picture(root,0,5.16,-7.3,7,.95,sign(title,cafe?'#7d1833':'#122237'))
  if((news||cafe)&&data.issue)picture(root,0,3.75,-6.75,5.08,.87,sign(data.issue,data.celebrate?'#992547':'#132e48','#ffedc6',81))
 }

 const litWater=lit(0x90d5de);
 const paper=paint(256,356,(c,w,h)=>{
  c.fillStyle='#f4dfb1';c.fillRect(0,0,w,h);c.fillStyle='#84223b';c.font='bold 40px Georgia';c.fillText('DIARI 1899',9,49,235);
  c.fillStyle='#152742';c.fillRect(10,65,236,109);c.fillStyle='#ffe7bc';c.font='bold 72px Georgia';c.textAlign='center';c.font='bold 25px Georgia';c.fillText(data.headline||'FCB',128,103,221);
  c.font='bold 28px Georgia';c.fillText(data.issue||'1899',128,149,219);
  c.fillStyle='#45332c';for(let j=0;j<16;j++)for(let i=0;i<2;i++)c.fillRect(11+121*i,190+j*10,95+random()*17,4)
 });
 function counter(g,m=wood){
  box(g,m,0,.51,0,1.7,1,.87);box(g,brass,0,.98,0,1.88,.07,1.02);box(g,wood,0,1.06,0,1.93,.105,1.05)
 }
 function tripod(g){
  for(let i=0;i<3;i++)tube(g,steel,[[0,1.41,0],[.32*Math.sin(i*2.094),.7,.32*Math.cos(i*2.094)],[.62*Math.sin(i*2.094),.03,.62*Math.cos(i*2.094)]],.042,4)
 }
 return (g,i)=>{
  const kind=spec.objects[i][0];
  if(!inside&&['arrow','camera','film','press','records','flag','office','kiosk'].includes(kind)){
   const m=flat(g,tools.ao,.43,.026,.52,2.09,3.18);m.rotation.order='YXZ';m.rotation.y=-g.rotation.y+.56;m.rotation.x=-half;
  }
  switch(kind){
   case 'arch':
    arch(g,0,0,1.06,1.87);flat(g,pennant,0,1.59,.08,1.22,1.86);break;
   case 'fountain':
    for(let j=0;j<3;j++){
     const r=1.21-.42*j,h=.24+j*.59;
     disk(g,marble,0,h,0,r*.56,.26,r,24);disk(g,brass,0,h+.155,0,r,.066);disk(g,teal,0,h+.197,0,r*.95,.022);
     if(j)for(let n=0;n<8;n++){const a=Math.sin(n*.7854),b=Math.cos(n*.7854);tube(g,litWater,[[r*a,h+.2,r*b],[(r+.16)*a,h+.17,(r+.16)*b],[(r+.24)*a,h-.42,(r+.24)*b]],.02,8)}
     disk(g,marble,0,h+.33,0,.17,.51,.101)
    }
    ball(g,brass,0,2.07,0,.18);break;
   case 'arrow':
    disk(g,ink,0,1.05,0,.07,2.1);disk(g,brass,0,.14,0,.38,.28,.25);ball(g,brass,0,2.14,0,.105);
    picture(g,0,1.62,0,1.5,.53,sign('→','#831f36','#ffefc3',118));break;
   case 'office':case 'kit':
    box(g,wood,0,1.41,-.16,2.02,2.82,.31);box(g,ink,0,1.48,.015,1.85,2.44,.1);
    if(kind==='kit')shirt(g,0,1.64,.12);
    else{picture(g,0,1.8,.16,1.6,.51,sign('DECO'));ball(g,gold,.7,1.14,.19,.097);canopy(g,0,2.95,.16,2.46)}
    break;
   case 'camera':case 'film':
    tripod(g);box(g,black,0,1.57,0,.72,.53,.63);
    disk(g,steel,0,1.59,.46,.21,.38,.21).rotation.x=half;
    disk(g,ink,0,1.59,.664,.18,.054).rotation.x=half;ball(g,white,.09,1.68,.699,.037);
    if(kind==='film')for(const x of [-.32,.32]){disk(g,steel,x,2.09,0,.31,.22).rotation.x=half;disk(g,black,x,2.09,.12,.12,.02).rotation.x=half}
    else box(g,white,0,1.93,0,.39,.18,.18);break;
   case 'scarf':
    for(let side of [-1,1])disk(g,brass,.74*side,1.08,0,.053,2.16);
    box(g,wood,0,2.13,0,1.84,.088,.12);
    for(let n=-2;n<=2;n++){const x=n*.286;for(let j=0;j<7;j++)box(g,(n+j)%2?red:blue,x,2.01-j*.19,.06,.255,.19,.14);box(g,gold,x,.79,.06,.248,.076,.167)}
    break;
   case 'ball':football(g,0,.425,0,.425);break;
   case 'flag':case 'goal':
    disk(g,ivory,0,1.24,0,.044,2.48);flat(g,kind==='goal'?pennant:band,.39,1.96,0,.78,kind==='goal'?1.08:.61);break;
   case 'cafe':case 'table':
    disk(g,ink,0,.54,0,.21,1.06,.098);disk(g,brass,0,.09,0,.64,.18,.45);disk(g,wood,0,1.08,0,.94,.16);
    for(const x of [-.39,.41]){disk(g,ivory,x,1.19,0,.23,.061);disk(g,ivory,x,1.34,0,.116,.24,.16);disk(g,wood,x,1.46,0,.134,.014);put(g,new T.TorusGeometry(.078,.024,6,12),ivory,x+.153,1.34,0)}
    disk(g,brass,0,1.086,0,.948,.038)
      if(!lite){
       disk(g,teal,0,1.299,-.439,.088,.29,.115)
       for(const d of [-1,0,1]){
        const stem=box(g,leaf,d*.063,1.545,-.439,.022,.306,.02);stem.rotation.z=-d*.34
        ball(g,d?red:gold,d*.109,1.71-Math.abs(d)*.068,-.44,.077,.104,.073)
       }
      }
      if(kind==='cafe'&&!cafe){disk(g,brass,0,1.44,-.52,.037,2.87);disk(g,wine,0,2.8,-.52,1.27,.55,.118,12);disk(g,ivory,0,2.52,-.52,1.27,.082,1.27,12)}
    else if(cafe&&data.slip){
     const ticket=paint(384,204,c=>{
      c.fillStyle='#fae9c4';c.fillRect(0,0,384,204)
      c.fillStyle='#901a39';c.fillRect(0,0,384,49)
      c.textAlign='center';c.fillStyle='#fff3d1';c.font='bold 32px Georgia';c.fillText('PENYA  •  1899',192,36)
      c.fillStyle='#14203a';c.font='bold 32px Arial';c.fillText(data.game,192,101,358)
      c.fillText(data.slip,192,163,360)
     })
     flat(g,ticket,0,1.177,.494,.71,.38).rotation.x=-half
    }else flat(g,paper,0,1.17,.31,.46,.63).rotation.x=-half;
    break;
   default:
    counter(g,kind==='mics'?blue:wood);
    if(kind==='tv')screen(g,0,1.82,0,2.18);
    if(kind==='kiosk'||kind==='press'||kind==='records'){
     box(g,teal,0,1.78,-.26,1.85,1.35,.12);
     for(let j=0;j<2;j++)for(let n=-1;n<=1;n++)flat(g,kind==='records'?[pennant,paper,band][n+1]:paper,.54*n,1.46+j*.618,-.17,.456,.583);
     if(kind==='kiosk'){canopy(g,0,2.83,.08,2.93);picture(g,0,2.395,.57,2.42,.46,sign(data.headline||'DIARI 1899',data.celebrate?'#91213e':'#185349'))}
    }
    if(kind==='calendar'||kind==='notebook'){
     picture(g,0,1.78,-.29,1.62,1.16,kind==='calendar'?sign(data.time):paper);
     for(let j=0;j<3;j++)box(g,[wine,ivory,ink][j],.13,1.175+j*.1,.12,.83,.086,.48).rotation.y=.12*j
    }
    if(kind==='cards'||kind==='parcel')for(let n=-1;n<=1;n++){
     const h=n?.34:.63,x=n*.6;box(g,[red,blue,teal][n+1],x,1.13+h*.5,.04,.534,h,.51);
     box(g,brass,x,1.135+h*.5,.04,.08,h+.025,.515);if(kind==='cards')picture(g,x,1.85+h,-.14,.42,.63,pennant)
    }
    if(kind==='mics')for(let x of [-.57,0,.57]){tube(g,black,[[x,1.08,0],[x,1.41,0],[x,1.56,.19]],.026);ball(g,x?red:blue,x,1.56,.22,.112);box(g,ivory,x,1.414,.06,.205,.142,.15)}
  }
 }
}

