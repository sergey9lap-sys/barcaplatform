import {residents} from './resident-scenes.js?v=224'
import {palmCrown} from './gardens.js?v=224'
import {panot,border,shades,stainedGlass} from './modernisme.js?v=1'
import {supporterFactory} from './locals.js?v=224'
import {season} from './season.js?v=224';
import {districts,district} from './districts.mjs?v=224';
// Door order matches the five destinations in EuropeanHall. Metres, Y up.
// x, z, walking radius (including shoulders), approach angle, prop yaw.
const layouts={
 home:[[-3.69,-4.53,1.42,.81,.55],[3.91,-2.46,1.36,-.84,-.72],[.6,-4.56,1.39,0,0],[-1.48,1.5,1.39,.8,.31],[3.51,3.12,1.29,-1.16,-.89]],
 office:[[-3.65,-2.3,1.47,.64,.49],[.36,-.3,1.53,-.15,-.11],[2.8,-5,1.48,-.68,-.3],[-3.31,3.88,1.43,1.36,.82],[3.96,2.17,1.18,-1,-.98]],
 plaza:[[.25,-5.05,1.36,.064,0],[-3.41,-3.82,1.28,.71,.58],[-3.78,2.29,1.51,1.22,.8],[3.25,-1.16,1.24,-.94,-.66],[3.37,4.13,1.3,-1.38,-.91]],
 locker:[[2.72,-4.82,1.54,-.4,-.32],[-3.79,-3.9,1.27,.98,.89],[-3.12,2.5,1.3,1.3,1.04],[-.11,-.58,1.42,.5,-.28],[3.81,3.28,1.23,-1.2,-1.05]],
 training:[[-2.92,-4.58,1.5,.31,.42],[2.54,-2.61,1.26,-1.45,-.1],[-.56,1.02,1.26,-.57,-.69],[-3.33,4.22,1.29,1.25,.72],[3.26,4.29,1.26,-1.36,-.54]],
 stadium:[[.3,-2.86,1.42,.11,0],[-3.05,-4.52,1.52,.61,.58],[3.09,-4.75,1.36,-.47,-.59],[3.54,.9,1.22,-1.4,-1.17],[-2.9,2.12,1.34,.9,.62]]
};
const pi=Math.PI;
export function grounds(room,names,labels,data={}){
 const area=districts[room];
 const locker=room==='locker',training=room==='training',stadium=room==='stadium';
 function build({T,scene,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,ao,amber,brass,wood,ink,red,blue,light,gold,wall,marble,art,sky,cups,targets,stamps,mark}){
  const ivory=stone(0xf6e9cc),black=stone(0x0b1322),grass=stone(0x347749),white=lit(0xfffce8),steel=stone(0x858994);
  const {random}=art;
  function photo(url){
   const tex=track(new T.TextureLoader().load(url,v=>{
    if(v.repeat.x!==1&&v.image.width&&v.image.height){
      const ratio=v.image.height/v.image.width;
      v.repeat.set(Math.max(1,ratio),Math.max(1,1/ratio));v.offset.set((1-v.repeat.x)/2,(1-v.repeat.y)/2);
    }
    build.invalidate?.()
   }));
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?1:4;
   return tex
  }
  const velvetYear=houseYear(data.theme);
  function houseYear(theme){
   if(!/^velvet:\d{4}$/.test(theme))return '';
   const year=Number(theme.slice(7));return year+'/'+String(year+1).slice(-2)
  }
  function souvenir(t){
   const draw=(c,w,h,t)=>{
    c.setLineDash([]);
    const metal=['#f0b079','#d8e4f9','#ffe17a','#96fff4'][t.rank];
    const bg=c.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,'#781739');bg.addColorStop(.55,'#111932');bg.addColorStop(1,t.rank===3?'#136970':'#164579');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.save();c.translate(512,323);
    for(let n=0;n<28;n++){
     c.rotate(pi/14);c.fillStyle='#ffedc908';c.beginPath();c.moveTo(0,0);c.lineTo(800,0);c.lineTo(800,71);c.fill()
    }
    c.restore();c.strokeStyle=metal;c.lineWidth=9;c.strokeRect(12,12,w-24,h-24);c.lineWidth=2;c.strokeRect(27,27,w-54,h-54);
    c.fillStyle=metal;c.textAlign='center';c.font='bold 38px Georgia';c.fillText('B A R Ç A    •    V I S I O N',512,91);
    c.font='bold 48px Georgia';c.fillText('✦ '.repeat(t.rank+1).trim(),512,169);
    c.fillStyle='#fff1d3';c.font='bold 67px Georgia';c.fillText(t.home+'   —   '+t.away,512,268,900);
    c.font='bold 182px Georgia';c.fillText(t.h+' – '+t.a,512,452);
    c.strokeStyle=metal;c.setLineDash([13,10]);c.beginPath();c.moveTo(32,506);c.lineTo(992,506);c.stroke();
    c.fillStyle=metal;c.font='bold 44px Georgia';c.fillText(['Бронза','Серебро','Золото','Бриллиант'][t.rank]+'   ·   '+new Date(t.kickoff).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow'}),512,606)
   };
   const mat=paint(1024,690,(c,w,h)=>draw(c,w,h,t));
   build.turnTicket=next=>{
    if(!next)return;
    draw(mat.map.image.getContext('2d'),1024,690,next);mat.map.needsUpdate=true;build.invalidate?.()
   };
   return mat
  }
  function showcase(g,hero){
   const velvet=paint(768,768,(c,w,h)=>{
    c.fillStyle='#101936';c.fillRect(0,0,w,h);
    for(let x=-320;x<980;x+=210){
     c.fillStyle='#65132e';c.beginPath();c.moveTo(x,0);c.lineTo(x+100,0);c.lineTo(x+360,h);c.lineTo(x+260,h);c.fill()
    }
    const shade=c.createRadialGradient(384,320,30,384,320,473);
    shade.addColorStop(0,'#ffd68555');shade.addColorStop(1,'#080e24c9');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    c.strokeStyle='#edc785';c.lineWidth=5;c.strokeRect(12,12,744,744);
    c.lineWidth=2;c.setLineDash([8,6]);c.strokeRect(23,23,722,722);
    c.setLineDash([]);for(const r of [282,292]){c.beginPath();c.arc(384,364,r,0,2*pi);c.stroke()}
    c.fillStyle='#ffe1aa';c.textAlign='center';c.font='bold 30px Georgia';c.fillText('B A R Ç A    •    V I S I O N',384,62);
   });
   picture(g,0,7.92,.61,3.19,3.19,velvet);
   const portrait=track(new T.MeshBasicMaterial({map:photo(hero.image),alphaTest:.45}));
   // Preserve the portrait aspect ratio after static meshes have been batched.
   portrait.map.repeat.set(1.60,1);portrait.map.offset.set(-.30,0);
   flat(g,portrait,0,8.04,.77,2.32,2.32);
   picture(g,0,6.58,.8,2.67,.4,sign(hero.label,'#0b1730','#ffe7ab',83));
   for(const d of [-1,1]){
    box(g,brass,d*1.8,7.9,.7,.036,3.06,.04);
    box(g,gold,d*1.8,7.9,.74,.14,.14,.033).rotation.z=pi/4
   }
   glow(0,9.43,-6.77,3.02)
  }
  function paint(w,h,draw){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const c=el.getContext('2d');draw(c,w,h);
   const tex=track(new T.CanvasTexture(el));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?1:4;
   return lit(0xffffff,tex)
  }
  function sign(text,bg='#101e39',fg='#ffe3a5',size=75){
   return paint(768,128,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#d3a660';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
    c.fillStyle=fg;c.textAlign='center';c.font='bold '+size+'px Georgia';c.fillText(text,384,89,708)
   })
  }
  function shadow(g,x,z,w,d){
   flat(g,ao,x,.023,z,w,d).rotation.x=-pi/2
  }
  function group(x,z,turn=0){
   const g=new T.Group();root.add(g);g.position.set(x,0,z);g.rotation.y=turn;return g
  }
  const floor=paint(1024,1536,(c,w,h)=>{
   const top=locker?'#252334':'#39734e',alt=locker?'#383142':'#438256';
   for(let j=0;j<16;j++){
    c.fillStyle=j%2?top:alt;c.fillRect(0,j*96,w,96);
    if(locker)for(let i=0;i<w;i+=88){c.fillStyle='#110f2055';c.fillRect(i,96*j,2,96)}
   }
   c.strokeStyle=locker?'#ba8e57':'#f3f7d1ca';c.lineWidth=5;
   if(training){
    c.fillStyle='#524642';c.fillRect(614,0,196,h);
    for(let n=0;n<3;n++){c.fillStyle='#a94e34';c.fillRect(618+n*64,0,60,h);c.fillStyle='#f3ded1';c.fillRect(618+n*64,0,3,h);
     c.font='bold 38px Arial';c.fillText(String(n+1),636+n*64,1002)}
    c.fillRect(617,940,190,6);c.fillRect(617,216,190,6);
    c.strokeRect(27,38,510,1280);
    c.save();c.translate(180,630);c.rotate(.39);
    c.strokeStyle='#edbd45';c.lineWidth=4;c.strokeRect(-39,-202,78,400);
    for(let n=-4;n<=4;n++){c.fillStyle='#edbd45';c.fillRect(-39,n*40,78,5)}
    c.restore();
    for(let i=0;i<35000;i++){c.fillStyle=random()<.5?'#061b2760':'#fffbdc26';c.fillRect(random()*w,random()*h,1,4)}
    return
   }
   c.strokeRect(53,95,w-106,1160);
   if(!locker){c.strokeRect(260,95,504,247);c.strokeRect(390,95,244,111);c.fillStyle='#fdf9d7';c.fillRect(53,674,918,4)}
   else{
    for(let n=0;n<5;n++){c.strokeStyle='#927053';c.lineWidth=2;c.strokeRect(75+6*n,120+6*n,w-150-12*n,1110-12*n)}
   }
   for(let i=0;i<42000;i++){
    c.fillStyle=random()<.5?'#04112721':'#fff6b514';c.fillRect(random()*w,random()*h,1+random()*2,3)
   }
   c.translate(locker?507:512,locker?1075:678);if(locker)c.scale(.66,.66);c.scale(1,.96);
   c.beginPath();c.arc(0,0,190,0,pi*2);
   if(locker){c.fillStyle='#102343';c.fill()}
   c.stroke();c.beginPath();c.arc(0,0,175,0,pi*2);if(locker)c.stroke();
   c.fillStyle=locker?'#ecc581':'#ffffff55';c.font='bold 102px Georgia';c.textAlign='center';c.fillText('1899',0,35);
   if(locker){c.font='bold 24px Arial';c.fillText('B A R Ç A   V I S I O N',0,83)}
  });
  if(locker||stadium||training)flat(root,floor,0,0,1.6,12.8,19.2).rotation.x=-pi/2;
  const pennant=paint(160,256,(c,w,h)=>{
   c.fillStyle='#7c1436';c.fillRect(0,0,w,h);
   for(let x of [20,70,120]){c.fillStyle='#193a70';c.fillRect(x,0,22,h)}
   c.strokeStyle='#eac17c';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10);
   c.fillStyle='#e9bf73';c.beginPath();
   for(let i=0;i<16;i++){const a=i*pi/8,r=i%2?29:57;c.lineTo(80+r*Math.cos(a),96+r*Math.sin(a))}c.closePath();c.fill();
   c.font='bold 48px Georgia';c.textAlign='center';c.fillText('1899',80,214)
  });
  pennant.userData.flag=true;
  const slogan=sign('MÉS QUE UN CLUB','#751c37','#ffdd8e',62);
  const band=paint(512,128,c=>{
   for(let k=0;k<12;k++){c.fillStyle=k%2?'#9e1538':'#183877';c.fillRect(k*43,0,43,128)}
   c.fillStyle='#eda650';c.fillRect(0,8,512,4);c.fillRect(0,116,512,4)
  });
  function football(g,x,y,z,r){
   // Inset flush pentagons on the sphere instead of bumps on the front.
   ball(g,ivory,x,y,z,r);
   const panel=(a,b)=>{
    const geo=new T.CircleGeometry(.285*r,5)
    geo.attributes.position.setZ(0,.04*r)
    geo.computeVertexNormals()
    const patch=put(g,geo,black,x,y,z);
    const n=new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
    patch.position.addScaledVector(n,r*.965);
    patch.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)
   };
   panel(0,0);panel(pi,0);
   for(let k=0;k<5;k++){
    const a=k*2*pi/5;
    const b=Math.asin(.894*Math.cos(a));
    panel(Math.atan2(.894*Math.sin(a),.447),b);
    panel(pi+Math.atan2(.894*Math.sin(a),.447),-b)
   }

  }
  const board=paint(384,256,(c,w,h)=>{
   c.fillStyle='#14564f';c.fillRect(0,0,w,h);c.strokeStyle='#ddf5ca';c.lineWidth=3;
   c.strokeRect(9,9,366,238);c.strokeRect(9,65,56,126);c.strokeRect(319,65,56,126);c.fillStyle='#d5e7cc';c.fillRect(191,10,2,236);
   c.beginPath();c.arc(192,128,39,0,pi*2);c.stroke();
   if((locker||stadium)&&data.selected&&names.every(n=>n.point)){
    for(const n of names){
     const x=15+(100-n.point.y)*3.53,y=17+n.point.x*2.22;
     c.beginPath();c.arc(x,y,14,0,pi*2);c.fillStyle='#791e38';c.fill();c.stroke();
     c.fillStyle='#fff5d7';c.textAlign='center';c.font='bold 16px Arial';c.fillText(n.num,x,y+6,24)
    }
    return
   }
   for(const [x,y] of [[35,128],[96,38],[102,94],[102,162],[96,218],[164,71],[164,188],[251,36],[225,128],[251,220],[301,128]]){
    c.beginPath();c.arc(x,y,10,0,pi*2);c.fillStyle=x===35?'#ffc967':'#ca2346';c.fill();c.stroke()
   }
  });
  function tactics(g){
   for(let s of [-1,1])box(g,brass,s*.62,1,0,.069,2,.09);
   box(g,wood,0,1.77,0,2.08,1.57,.15);flat(g,board,0,1.77,.081,1.94,1.42);
   box(g,brass,0,1,0,2.06,.077,.19)
  }
  const house=room==='home',square=room==='plaza',office=room==='office',extra=house||square||office;
  const extras=data.prizes||[],has=n=>extras.includes('level:'+n);
  const teal=stone(0x244e55),wine=stone(0x641838),sand=stone(0xd69160),terra=stone(0xac4935);
  const leaf=stone(0x23664e),pine=stone(0x163f36);
  const roomColor=office?teal:velvetYear?stone(0x37204e):data.theme==='wine'?wine:data.theme==='sea'?teal:ink;
  function palm(x,z,h){
   const g=group(x,z,random()*6);
   disk(g,wood,0,h/2,0,.16,h,.086,8);
   palmCrown({T,put,lite},g,0,h,0,1.66,pine,leaf)
  }
  const stonePipe=stone(0x74534b);
  const streetFlag=paint(160,240,(c,w,h)=>{
    for(let i=0;i<5;i++){c.fillStyle=i%2?'#a11841':'#133672';c.fillRect(i*32,0,32,h)}
    c.fillStyle='#ffd181';c.font='bold 50px Georgia';c.textAlign='center';c.fillText('1899',80,135);
    c.fillRect(0,231,160,5)
  });
  streetFlag.userData.flag=true;
  let glassPanes;
  function blocks(g,count){
   if(!lite&&!glassPanes)glassPanes=[0,1].map(state=>paint(96,144,(c,w,h)=>shades(c,w,h,state)));
   for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*3.4,h=3+Math.floor(random()*4);
    box(g,[terra,sand,ivory,wood][i%4],x,h*.55,0,3.38,h*1.1,2);
    box(g,wood,x,h*1.1,0,3.51,.14,2.3);
    if(!lite){
     // Step the attic silhouette, cornice teeth and glazed rooftop pots.
     const top=h*1.1;
     for(let j=-3;j<=3;j++)box(g,ivory,x+j*.49,top-.214,1.128,.124,.123,.19);
     if(i%3===1){
      box(g,teal,x+.36,top+.371,.06,1.79,.61,1.62);
      box(g,ivory,x+.36,top+.713,.06,1.98,.125,1.84);
      for(const j of [-1,0,1])box(g,light,x+.36+j*.47,top+.36,.88,.33,.38,.041)
     }else{
      for(const j of [-1,1]){
       disk(g,i%2?teal:terra,x+j,top+.264,.713,.203,.357,.25,8);
       disk(g,gold,x+j,top+.507,.713,.264,.216,.017,8)
      }
     }
    }
    if(!lite){
     box(g,ivory,x,h*1.1-.13,1.07,3.39,.09,.18);
     box(g,stonePipe,x+1.54,h*.55,1.06,.055,h*1.1,.06);
     box(g,sand,x-.64,h*1.1+.32,0,.46,.56,.45);
     box(g,terra,x-.64,h*1.1+.63,0,.56,.09,.55);
     for(let k of [-1,1]){
      box(g,teal,x+k+.33,1.68,1.07,.14,.8,.07);
      box(g,teal,x+k-.33,1.68,1.07,.14,.8,.07);
      box(g,terra,x+k,1.32,1.29,.46,.18,.19);
      for(let j=-1;j<=1;j++)box(g,j?leaf:pine,x+k+.14*j,1.45,1.31,.15,j?.17:.29,.15);
     }
     box(g,ivory,x,2.68,1.14,.68,.32,.23);
     disk(g,steel,x,2.68,1.27,.12,.033,.12,10).rotation.x=pi/2;
    }
    if(data.matchday||data.celebrate)flat(g,streetFlag,x,2.07,1.4,.8,1.08);
    for(let j=0;j<h;j++)for(let k=-1;k<=1;k++){
     const y=.58+j*1.1;
     const sunny=random()<.42;
     if(lite)box(g,sunny?light:ink,x+k,y,1.02,.53,.78,.08);
     else{
      flat(g,glassPanes[+sunny],x+k,y,1.058,.56,.79);
      if((i+k+j)%3===0){
       box(g,ivory,x+k,y+.414,1.064,.72,.066,.122);
       for(const side of [-1,1])box(g,(i+j)%2?pine:teal,x+k+side*.351,y,1.042,.13,.8,.074)
      }
     }
     box(g,wood,x+k,y-.43,1.12,.82,.066,.36);
     box(g,black,x+k,y-.17,1.29,.79,.043,.03);
     if(!lite)for(let n=-1;n<=1;n++)box(g,black,x+k+n*.34,y-.3,1.29,.028,.27,.03)
    }
   }
  }
  function picture(g,x,y,z,w,h,mat){
   box(g,wood,x,y,z,w+.19,h+.19,.13);box(g,brass,x,y,z+.08,w+.07,h+.07,.06);flat(g,mat,x,y,z+.12,w,h)
  }
  function lamp(g,x,y,z){
   disk(g,brass,x,y,z,.35,.38,.16,12);
   if(!lite){disk(g,ink,x,y+.208,z,.126,.075,.113,12);disk(g,ink,x,y-.149,z,.345,.039,.335,12)}
   disk(g,light,x,y-.19,z,.32,.04);flat(g,amber,x,y-.38,z,1.4,1.25)
  }
  function shelves(g,x,y,z){
   box(g,black,x,y,z,2.6,3.3,.1);
   for(let side of [-1,1])box(g,wood,x+side*1.29,y,z+.16,.12,3.38,.6);
   for(let j=0;j<4;j++){
    box(g,wood,x,y+1.08*j-1.61,z+.16,2.59,.1,.61);
    if(j===3)break;
    for(let i=0;i<13;i++){
     const h=.38+.46*random(),a=x-1.08+i*.174,b=y+1.08*j-1.54;
     box(g,[teal,red,ink,sand,blue][(i+j)%5],a,b+h/2,z+.2,.166,h,.39);
     box(g,brass,a,b+.15,z+.4,.112,.03,.01)
     if(!lite&&i%3!==0){box(g,ivory,a,b+h-.108,z+.405,.104,.042,.016);box(g,brass,a,b+h-.18,z+.405,.082,.013,.017)}
    }
   }
  }
  function shirt(g,x,y,z,custom=false){
   const fabric=paint(320,400,(c,w,h)=>{
    for(let i=0;i<5;i++){c.fillStyle=i%2?'#a80e36':'#184986';c.fillRect(64*i,0,64,h)}
    c.textAlign='center';c.fillStyle='#ffdc8b';c.font='bold 42px Arial';c.fillText(custom?data.owner:data.kit,160,85,297);
    c.font='bold 212px Arial';c.fillText(custom?String(data.level):String(data.number),160,301,275)
   });
   flat(g,fabric,x,y,z,1.28,1.6);
   for(let d of [-1,1])box(g,d>0?wine:blue,x+d*.755,y+.44,z-.06,.37,.66,.12).rotation.z=d*.38;
   if(has(4))box(g,gold,x+.824,y+.337,z+.015,.36,.168,.074).rotation.z=.38
  }
  function screen(g,x,y,z,w){
   box(g,black,x,y,z,w,.56*w,.18);
   flat(g,sign(data.game,'#0b162c','#ffdc94',70),x,y+.07*w,z+.1,w*.96,w*.259);
   flat(g,sign(data.time,'#811b36','#fff5d2',66),x,y-.13*w,z+.11,w*.96,w*.154)
  }
  if(extra){
   flat(root,sky,0,4,-23,55,26);
   flat(root,track(new T.MeshBasicMaterial({map:art.skyline,alphaTest:.32})),0,4,-17,43,16);
   const paving=paint(1024,1536,(c,w,h)=>{
    c.fillStyle='#382836';c.fillRect(0,0,w,h);
    for(let j=0;j<40;j++)for(let i=-1;i<20;i++){
     const x=i*64-(j%2)*32,y=j*40;
     c.fillStyle=square?['#a27258','#905d51','#a97766','#af846d'][Math.floor(random()*4)]:office?'#4a3330':'#76503a';
     c.fillRect(x,y,63,39);
     for(let n=0;n<20;n++){c.fillStyle=random()<.5?'#26152933':'#fff6d313';c.fillRect(x+random()*45,y+random()*39,19,1)}
    }
    if(!square){
     c.fillStyle=office?'#0a3039':velvetYear?'#27123e':data.theme==='sea'?'#224e68':'#741a38';c.fillRect(188,236,648,1064);
     for(let i of [0,8,25,29]){c.strokeStyle='#d9a56b';c.lineWidth=2;c.strokeRect(197+i,245+i,630-i*2,1046-i*2)}
    }
    if(velvetYear){
     for(let d of [-1,1]){
      c.textAlign='center';c.fillStyle='#eac379';c.font='bold 29px Georgia';
      c.fillText('✦    '+velvetYear+'    ✦',512,765+d*420);
      for(let i=0;i<11;i++)c.fillText('✧',512+d*242,417+72*i)
     }
    }
    if(square){
    for(const x of [130,830])border(c,x,0,64,h,'#402d36','#dba359')
    for(let j=0;j<40;j++)for(let i=0;i<17;i++){
     const x=i*64-(j%2)*32
     if(x>183&&x<775)panot(c,x,j*40,64,40)
    }
    const light=c.createRadialGradient(512,765,70,512,765,690)
    light.addColorStop(0,'#ffda921c');light.addColorStop(1,'#1b0b2552')
    c.fillStyle=light;c.fillRect(0,0,w,h)
   }else{
    for(const x of [239,753])border(c,x,298,32,928,office?'#163139':'#541a32','#d2a160')
   }
   c.translate(512,765);c.strokeStyle='#dbb376';c.lineWidth=4;
    for(let j=0;j<16;j++){c.rotate(pi/8);c.strokeRect(-93,-93,186,186)}
    c.fillStyle='#162038';c.beginPath();c.arc(0,0,89,0,pi*2);c.fill();c.fillStyle='#e9be79';c.textAlign='center';c.font='bold 52px Georgia';c.fillText(velvetYear?'★':'1899',0,16)
   });
   flat(root,paving,0,0,.85,14,20).rotation.x=-pi/2;
   if(square){
    blocks(group(-9,-12,.45),4);blocks(group(10,-11,-.66),4);
    // Curved stadium facade, street-facing glass, colonnade and illuminated eaves.
    for(let j=-7;j<=7;j++){
     const a=j*.104,g=group(Math.sin(a)*13,-8.68+(Math.cos(a)-1)*13,a);
     box(g,ink,0,2.7,0,1.47,5.4,.6);
     for(let k=0;k<3;k++){
      const y=k*1.67+1.48;
      box(g,ivory,0,y,.47,1.48,.2,1.58);
      box(g,j%3===0?red:blue,0,y-.24,.54,1.45,.23,.25);
      for(let x of [-.44,0,.44])box(g,j%4?teal:light,x,y-.91,.35,.4,.95,.05);
      box(g,light,0,y-.116,1.15,1.44,.034,.062)
     }
     box(g,steel,.65,2.45,.67,.082,5.1,.093).rotation.x=-.11;
     box(g,ivory,0,5.39,.27,1.55,.17,2.15)
    }
    picture(root,0,4.17,-7.22,7.12,.97,sign('S P O T I F Y   C A M P   N O U'));
    if(data.issue){
     picture(root,0,3.17,-7.17,6.35,.81,sign(data.issue,data.celebrate?'#812841':'#152c51','#fff3cf',78));
    }
    for(const side of [-1,1]){
     for(let i=0;i<11;i++)box(root,i%2?ivory:sand,side*5.32,.036,-7.6+i*1.4,.16,.072,1.37);
     if(!lite)for(let i=0;i<3;i++){
      const x=side*4.75,z=-4.9+i*4.6;
      flat(root,amber,x,.017,z,2.22,2.88).rotation.x=-pi/2;
     }
    }
    for(let side of [-1,1]){
     const facade=group(side*7.28,.3,-side*pi/2);blocks(facade,5);
     for(let k=-1;k<=1;k++){
      const z=k*4.83; palm(side*5.52,z,3.86+random());
      disk(root,ink,side*5.48,1.58,z-1,.067,3.2);
      lamp(root,side*5.48,3.38,z-1);glow(side*5.48,3.18,z-1,1.34);
     }
     for(let j=-3;j<=3;j++)box(facade,j%2?red:ivory,j*.61,2.26,1.37,.61,.14,1.38).rotation.x=.32;
    }
    for(let i=-6;i<=6;i++){
     const x=i*.86,y=5.54+.031*x*x;
     box(root,ink,x,y,-4.65,.91,.032,.045).rotation.z=.062*x;
     ball(root,light,x,y-.127,-4.65,.071,.105,.071)
    }
   }else{
    const rear=group(0,-7.66),centre=house?.92:-1.03;
    for(let d of [-1,1]){
     const edge=d*6.7,inner=centre+d*3.24;
     box(rear,roomColor,(edge+inner)/2,3,0,Math.abs(edge-inner),6,.34);
     const side=group(d*6.1,.2,-d*pi/2);
     box(side,roomColor,0,5.9,0,16.25,11.8,.35);
     for(let k=-2;k<=2;k++){
      box(side,wood,k*3.16-1.54,7.97,.225,.14,4.48,.21);
      if(office)picture(side,k*3.16,7.82,.26,2.55,1.33,band);
      else if(data.ticket&&k===2&&d===1)picture(side,k*3.16,7.82,.26,2.71,1.9,lit(0xffffff,photo(new URL('./2015.jpg',import.meta.url).href)));
      else if(data.hero&&k===-2&&d===-1)picture(side,k*3.16,7.82,.26,2.71,1.9,lit(0xffffff,photo(new URL('./2009.jpg',import.meta.url).href)));
      else put(side,new T.TorusGeometry(.86,.047,6,24),brass,k*3.16,7.72,.25);
     }
     box(side,brass,0,6.2,.22,16,.07,.27);
     for(let y of [.23,1,4.78,5.54])box(side,wood,0,y,.24,16,.15,.37);
     for(let j=-2;j<=2;j++){
      if(office&&j%2===0){
       for(let n=-3;n<=3;n++)box(side,n%2?teal:ink,j*3.16+n*.378,2.81,.25,.33,3.56,.28);
       if(j===0)picture(side,0,2.86,.48,2.44,1.71,board)
      }else if(j%2)shelves(side,j*3.16,2.81,.25);
      else picture(side,j*3.18,2.81,.28,1.46,2.38,pennant);
      lamp(side,j*3.18,4.59,.67)
     }
     box(rear,wood,centre+3.3*d,3,.14,.26,6.14,.34);
     for(let j=0;j<9;j++)box(rear,house?wine:wood,centre+d*(3.11-j*.073),3,.27,.09+random()*.065,5.94,.268+random()*.2)
    }
    for(let j=-2;j<=2;j++)box(rear,brass,centre+j*1.14,3,0,.05,6,.08);
    for(let y of [1,4.8,5.84])box(rear,wood,0,y,.17,13,.122,.29);
    box(rear,wood,0,.5,0,13,1,.25);
    for(let n=-3;n<=3;n++)box(rear,wood,2*n,6,0,.19,.24,1.23);
    box(rear,roomColor,0,9.15,0,13.61,6.36,.37);
    for(let j=0;j<4;j++)box(rear,wood,0,10.45,j*1.34,12.6,.24,.37);
    for(let i=-5;i<=5;i++)box(rear,wood,i,8.26,.33,.114,4.52,.44);
    for(let y of [6.04,6.19,9.66])box(rear,brass,0,y,.41,13.32,.084,.29);
    if(house){
     if(velvetYear){
      picture(rear,centre,5.52,.59,4.6,.59,sign('✦   Ночь финала   ·   '+velvetYear+'   ✦','#381839'));
      for(const d of [-1,1])for(let k=0;k<5;k++){
       box(rear,brass,centre+d*(2.79+.08*k),3,.77,.034,5.57,.016)
      }
     }
     for(let i=0;i<3;i++){
      if(i===2&&data.ticket){picture(rear,3.84,7.92,.6,3.37,2.3,souvenir(data.ticket));glow(3.84,9.24,-6.91,2.61);continue}
      if(i===1&&data.hero){showcase(rear,data.hero);continue}
      const texture=photo(new URL('./'+[1992,2009,2015][i]+'.jpg',import.meta.url).href);
      picture(rear,3.84*(i-1),7.92,.6,3.37,2.3,lit(0xffffff,texture));
      glow(3.84*(i-1),9.24,-6.91,2.61)
     }
     picture(rear,-4.18,3.56,.36,2.72,3.02,band);
     has(3)?shirt(rear,-4.18,3.53,.55,true):picture(rear,-4.18,3.53,.55,2.39,.91,sign('1899'));shelves(rear,5.18,2.68,.23);
     if(has(10))picture(rear,centre,4.83,.67,4,.77,sign(data.owner));
     if(data.medals){
      box(rear,brass,-4.18,1.88,.46,2.56,.055,.07);
      for(let k=0;k<Math.min(8,data.medals);k++){
       const x=-5.23+.3*k;
       box(rear,k%2?red:blue,x,1.69,.47,.156,.38,.043);
       disk(rear,gold,x,1.45,.51,.126,.06).rotation.x=pi/2
      }
     }
     if(extras.includes('hall')){
      picture(rear,5.01,5.1,.58,1.67,.39,sign('★  ★  ★  ★  ★','#73112b'));
     }
    }else{
     box(rear,teal,0,3,.34,12.4,6.08,.17);
     // Scouting wall with map, strings and index cards
     const cork=paint(800,490,(c,w,h)=>{
      c.fillStyle='#996146';c.fillRect(0,0,w,h);
      for(let j=0;j<9000;j++){c.fillStyle=random()<.5?'#623824':'#bf845a';c.fillRect(random()*w,random()*h,2.4,1.5)}
      for(let j=0;j<8;j++){
       const x=46+j%4*188,y=42+Math.floor(j/4)*217;
       c.fillStyle='#f5dfae';c.fillRect(x,y,138,168);
       c.fillStyle='#1d2f48';c.fillRect(x+12,y+12,113,73);c.fillStyle='#ddbb7d';
       c.font='bold 38px Georgia';c.fillText(data.scouts?.[j]?.split(' ').pop()||['GK','DF','MF','FW'][j%4],x+18,y+62,100);
       for(let k=0;k<4;k++){c.fillStyle='#947762';c.fillRect(x+12,y+99+k*15,98-k*11,5)}
       c.fillStyle='#b81a39';c.beginPath();c.arc(x+71,y+7,10,0,pi*2);c.fill()
      }
      c.strokeStyle='#841735';c.lineWidth=4;c.beginPath();c.moveTo(117,49);c.lineTo(492,266);c.lineTo(682,49);c.lineTo(306,266);c.stroke()
     });
     picture(rear,-.98,3.21,.61,5.38,3.42,cork);
     picture(rear,-.98,5.54,.67,5.29,.66,sign('S C O U T I N G   •   1 8 9 9'));
     for(let i=-2;i<=2;i++){disk(rear,black,i*2.36,8,1,.025,3.7);lamp(rear,i*2.36,6.39,1);glow(i*2.36,6.17,-6.46,1.88)}
     picture(rear,0,8,.68,6.64,1.61,slogan);
     picture(rear,4.08,3.41,.57,2.91,2.03,band);shelves(rear,-5.16,2.93,.58);
     picture(rear,4.06,1.86,.58,2.98,.54,sign('DIRECCIÓ ESPORTIVA'));
    }
   }
  }
  function furnish(g,i){
   if(square){
    if(i===2){
     disk(g,wood,0,1,0,.76,.11);disk(g,ink,0,.52,0,.11,1);
     disk(g,brass,0,1.026,0,.78,.027);
     for(const x of [-.31,.31]){
      disk(g,ivory,x,1.09,.08,.23,.046);
      disk(g,ivory,x,1.224,.08,.105,.226,.156);
      disk(g,wood,x,1.34,.08,.134,.012);
      put(g,new T.TorusGeometry(.074,.023,5,12),ivory,x+Math.sign(x)*.153,1.235,.08)
     }
     disk(g,brass,0,1.44,-.4,.027,2.88);disk(g,red,0,2.62,-.4,1.12,.48,.15,12);
     for(let j=0;j<12;j++){
      const a=(j+.5)*pi/6;
      box(g,j%2?ivory:wine,1.075*Math.sin(a),2.3,1.075*Math.cos(a)-.4,.58,.187,.035).rotation.y=a
     }
     disk(g,brass,0,2.87,-.4,.08,.11);
    }else if(i===1){
     box(g,marble,0,1.54,-.25,2.36,3.08,.49);box(g,wood,0,1.23,.05,1.54,2.46,.13);
     for(const d of [-1,1]){box(g,brass,d*.826,1.23,.17,.12,2.5,.27);flat(g,amber,d*.39,1.45,.153,.64,1.6);disk(g,brass,d*.14,.99,.2,.055,.32)}
     flat(g,sign('MUSEU','#57162c'),0,2.74,.14,2.05,.43);
     box(g,brass,0,3.08,0,2.55,.14,1.06)
    }else if(i===0||i===4){
     for(let x of [-.79,.79])box(g,wood,x,1.43,0,.21,2.85,.36);
     box(g,brass,0,2.94,0,1.84,.15,.39);
     picture(g,0,2.41,0,1.4,.43,sign(i?'CASA':'PORTA 6'));
     box(g,ink,0,1.1,-.08,1.45,2.2,.16);
     const pane=paint(128,288,(c,w,h)=>stainedGlass(c,w,h,i?2:1));
     for(const d of [-1,1]){
      box(g,i?teal:wine,d*.34,1.05,.02,.667,2.1,.059);
      flat(g,pane,d*.341,1.32,.065,.567,1.39);
      box(g,brass,d*.074,.87,.121,.041,.37,.069);
      box(g,brass,d*.342,.29,.067,.46,.035,.022)
     }
     box(g,brass,0,.036,.13,1.63,.072,.35);
     flat(g,amber,0,.048,.538,1.72,1.21).rotation.x=-pi/2
    }else{
     disk(g,marble,0,1,0,.64,2,.64,10);disk(g,brass,0,2.11,0,.69,.21);
     flat(g,i===1?pennant:board,0,1.27,.646,1.05,1.64);lamp(g,0,2.64,0)
    }
   }else if(house&&i===0){
    box(g,wood,0,1.45,-.12,2.07,2.88,.48);shirt(g,0,1.64,.18);
    box(g,brass,0,.52,.22,2.09,.074,.33)
   }else if(house&&i===1){
    box(g,wood,0,1.29,-.32,1.82,2.52,.18);
    for(let d of [-1,1]){
     box(g,wood,d*.94,1.54,0,.095,2.08,.71);
     box(g,brass,d*.94,1.54,.36,.035,2.08,.032)
    }
    for(let j=0;j<4;j++){
     box(g,wood,0,.6+.63*j,0,2.06,.09,.74);
     box(g,brass,0,.6+.63*j,.38,1.99,.024,.028)
    }
    for(let j=0;j<(data.displaySigns||[]).length;j++){
     const x=(j-(data.displaySigns.length-1)/2)*.56;
     disk(g,brass,x,2.77,.3,.216,.05,.216,12).rotation.x=pi/2;
     flat(g,sign(({first:'I',sniper:'◎',home:'10',diamond:'◆',month:'V',clasico:'★'})[data.displaySigns[j]]||'★','#80223c','#ffdc94',103),x,2.77,.336,.38,.2)
    }
    for(let j=0;j<9;j++){
     const x=(j%3-1)*.59,y=2.17-.63*Math.floor(j/3),won=extras.includes('set:'+j);
     const plate=paint(256,222,(c,w,h)=>{
      c.fillStyle=won?(j%2?'#70122b':'#153360'):'#10172b';c.fillRect(0,0,w,h);
      c.strokeStyle=c.fillStyle=won?'#ffe3a0':'#bbac95';
      c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.textAlign='center';
      c.font='bold 37px Georgia';c.fillText(won?'✦  ★  ✦':'1899',128,53);
      c.font='bold 54px Georgia';c.fillText(['Париж','Уэмбли','Тренеры','Ретро','Ронни','Ла Масия','Вратари','Сегодня','Легенды'][j],128,133,224);
      const prog=data.progress?.[j];
      c.font='bold 38px Arial';c.fillText(won?(data.plaques?.[j]||'★'):prog?prog.count+' / '+prog.total:'—',128,191,218)
     });
     box(g,won?brass:ink,x,y,.11,.532,.47,.077);
     flat(g,plate,x,y,.153,.504,.44);
     if(won)disk(g,gold,x,y-.25,.11,.192,.062)
    }
    // Nine different souvenirs on the wooden display, each earned once.
    for(let j=0;j<9;j++){
     if(!extras.includes('set:'+j))continue
     const x=(j%3-1)*.59,y=1.99-.63*Math.floor(j/3)
     box(g,wood,x,y,.235,.5,.033,.185)
     if(j===0||j===1||j===8){
      disk(g,brass,x,y+.07,.25,.046,.095,.028)
      disk(g,j===1?ivory:gold,x,y+.165,.25,.043,.127,.108)
      if(j===8)ball(g,gold,x,y+.242,.25,.084)
     }else if(j===2||j===5||j===7){
      box(g,j===2?ink:blue,x,y+.119,.256,.186,.193,.04)
      for(const d of [-1,1])box(g,j===2?wood:wine,x+.113*d,y+.178,.26,.064,.09,.035).rotation.z=.4*d
      box(g,brass,x,y+.19,.281,.039,.023,.012)
     }else if(j===3){
      box(g,wine,x,y+.158,.25,.24,.137,.038)
      for(const d of [-1,1])box(g,wood,x+.081*d,y+.077,.25,.024,.11,.041)
      box(g,wine,x,y+.105,.277,.24,.034,.118)
     }else{
      ball(g,j===4?gold:ivory,x,y+.13,.25,.104)
      disk(g,brass,x,y+.032,.25,.1,.028)
     }
    }
    if(has(9)){
     disk(g,brass,0,2.7,0,.21,.38,.076);disk(g,brass,0,3.06,0,.099,.43,.36);
     for(let d of [-1,1])tube(g,brass,[[.23*d,3,0],[.51*d,3.38,0],[.29*d,3.19,0]],.034,12)
    }else football(g,0,2.86,0,.331)
   }else if(house&&i===2){
    box(g,wood,0,.55,0,2,.94,1.03);screen(g,0,1.73,0,2.22)
   }else if(office&&i===2)tactics(g);
   else if(office&&i===4){
    box(g,wood,0,1.46,0,1.63,2.92,.16);picture(g,0,1.64,.13,1.27,1.77,sky);ball(g,brass,.47,1.31,.29,.079);
    for(let k=-3;k<=3;k++)box(g,k%2?wine:ivory,k*.25,2.81,.31,.248,.085,.62).rotation.x=.32;
    box(g,wood,0,1.63,.28,.064,1.79,.08);box(g,wood,0,1.63,.28,1.32,.05,.07);
    flat(g,sign('CARRER','#183d43'),0,2.47,.35,1.34,.26)
   }else{
    box(g,wood,0,1,0,2.14,.14,1.12);
    for(let d of [-1,1])box(g,wood,d*.89,.5,0,.097,.99,1.01);
    if(i===1){box(g,black,0,1.78,-.23,1.91,1.38,.14);
     flat(g,sign('FAIR PLAY'),0,2.06,-.15,1.81,.52);
     flat(g,sign(data.budget||'PLAN A','#751c37'),0,1.48,-.15,1.81,.55);box(g,steel,0,1.11,.24,1,.04,.34)}
    else if(i===4){disk(g,brass,0,1.16,0,.43,.22);disk(g,black,0,1.32,0,.3,.15);tube(g,ink,[[-.48,1.46,0],[0,1.56,0],[.48,1.46,0]],.105,10)}
    else{
     for(let n=-2;n<=2;n++)box(g,n%2?red:blue,n*.134,1.335,-.24,.112,.52,.45);
     for(let n of [-1,1])box(g,ivory,n*.31,1.11,.21,.59,.06,.46).rotation.y=n*.22;
     lamp(g,-.76,1.68,.12);disk(g,brass,-.76,1.32,.12,.035,.59)
    }
   }
  }
  if(locker){
   const lamp=lit(0xffe9b6);
   function cubby(g,x,p){
    box(g,wood,x,2.44,-.02,1.25,4.89,.52);
    box(g,ink,x,2.56,.26,1.11,4.13,.06);
    for(let side of [-1,1])box(g,wood,x+side*.608,2.4,.214,.105,4.8,.66);
    box(g,brass,x,3.85,.37,1.12,.048,.05);
    box(g,lamp,x,4.09,.45,1.06,.044,.1);
    box(g,wood,x,.63,.52,1.26,.22,.86);box(g,red,x,.806,.55,1.21,.156,.78);
    box(g,ink,x,1.022,.329,1.22,.19,.32);
    const slot=p<3?p:p<10?p-2:p-2;
    const n=data.selected?(names[slot]||{label:"BARÇA",num:"·"}):p===5?{label:data.kit,num:data.number}:names[p%names.length];
    if(data.selected?!!names[slot]:p===5){
     for(let d of [-1,1])box(g,brass,x+.573*d,2.49,.553,.043,4.58,.052);
     flat(g,amber,x,2.97,.56,1.53,3.42)
    }
    if(p%3===0){
     disk(g,steel,x-.4,1.32,.67,.085,.38,.085,10);disk(g,red,x-.4,1.54,.67,.048,.071);
     box(g,ivory,x+.18,.96,.64,.52,.14,.62)
    }else if(p%3===1){
     box(g,ink,x,.41,.87,.78,.38,.52);box(g,brass,x,.42,1.14,.67,.026,.03)
    }
    flat(g,sign(n.label,'#241728','#f6d69c',81),x,4.4,.32,1.11,.236);
    tube(g,brass,[[x-.34,3.5,.36],[x,3.71,.36],[x+.34,3.5,.36]],.025,6);
    box(g,brass,x,3.776,.37,.032,.15,.03);
    const cloth=paint(256,384,c=>{
     for(let j=0;j<5;j++){c.fillStyle=j%2?'#b41c43':'#154d9b';c.fillRect(j*52,0,52,384)}
     c.textAlign='center';c.fillStyle='#fed06e';c.font='bold 35px Arial';c.fillText(n.label,128,93,239);
     c.font='bold 205px Arial';c.fillText(n.num,128,292,219)
    });
    flat(g,cloth,x,2.791,.461,.733,1.466);
    disk(g,blue,x,3.507,.43,.177,.091,.178,14);
    for(let s of [-1,1]){
     box(g,s>0?red:blue,x+s*.408,3.206,.413,.212,.55,.076).rotation.z=s*.27;
     ball(g,p%3?ivory:gold,x+s*.174,1.203,.45,.113,.105,.194);
     box(g,black,x+s*.174,1.122,.45,.213,.045,.36)
    }
    if(p%2===0)glow(g.position.x+Math.cos(g.rotation.y)*x+.51*Math.sin(g.rotation.y),4.03,g.position.z-Math.sin(g.rotation.y)*x+.51*Math.cos(g.rotation.y),1.6);
   }
   const back=group(0,-7.7);
   box(back,ink,-4.67,2.5,-.41,4.36,5,.47);box(back,ink,3.42,2.5,-.41,6.84,5,.47);
   box(back,ink,0,7.72,-.41,13.6,5.58,.47);
   for(let k=0;k<10;k++)if(k!==3&&k!==4)cubby(back,(k-4.5)*1.25,k);
   // Lit exit portal and an offset row of benches.
   box(back,wall,-1.25,-.08,-4.53,2.61,.16,9.48);
   box(back,wood,-1.25,4.42,-4.61,2.72,.31,9.28);
   flat(back,light,-1.25,2.06,-9,2.63,4.38);
   for(let d of [-1,1]){
    box(back,ink,-1.25+1.29*d,2.28,-4.42,.14,4.53,9.19);
    for(let n=0;n<7;n++){
     box(back,n%2?blue:red,-1.25+1.18*d,1.98,-n*1.34,.083,3.95,1.32);
     box(back,lamp,-1.25+1.11*d,1.13,-n*1.34,.043,.071,1.34);
     box(back,brass,-1.25+1.12*d,2.12,-n*1.34,.05,4.24,.043)
    }
   }
   for(let i=0;i<6;i++){
    box(back,lamp,-1.25,4.18,-i*1.43,1.64,.086,.32);
    box(back,brass,-1.25,.012,-i*1.41,2.37,.02,.032)
   }
   for(let s of [-1,1])box(back,brass,-1.25+s*1.19,2.43,.26,.09,4.86,.25);
   flat(back,sign('TÚNEL','#091730','#ffd880'),-1.25,4.42,.31,2.31,.57);
   for(let z of [-1,4.99]){
    const bench=group(-5.08,z,pi/2);
    for(let j=0;j<4;j++)box(bench,wood,0,.53,.19*j-.31,3.33,.104,.174);
    for(let x of [-1.35,1.35])box(bench,brass,x,.24,0,.076,.5,.6);
    for(let i=0;i<3;i++)box(bench,i===1?blue:ivory,.83,.646+i*.112,0,.72,.113,.51);
    shadow(bench,0,0,4,1.23)
   }
   box(back,wall,0,9.41,0,13,1.6,.44);
   for(let k=-6;k<=6;k++){
    box(back,wood,k,9.25,.4,.124,1.62,.43);
    box(back,lamp,k,8.83,.34,.82,.076,.097);
    if(k%2===0)glow(k,8.81,-7.09,1.8)
   }
   for(let j=0;j<3;j++)flat(back,band,(j-1)*4.3,6.81,0,4.31,3.91);
   picture(back,0,6.64,.09,6.75,1.4,slogan);
   for(let side of [-1,1]){
    for(let j=0;j<6;j++)box(back,wood,side*(.61+j),9.97,1.3,.112,.32,4.26);
    const image=track(new T.TextureLoader().load(new URL('./'+(side>0?2011:2006)+'.jpg',import.meta.url).href));
    image.colorSpace=T.SRGBColorSpace;
    picture(back,side*4.91,6.64,.23,2.61,1.84,lit(0xffffff,image));
    box(back,brass,side*4.91,7.79,.48,2.31,.094,.2);glow(side*4.91,7.66,-7.11,2.22)
   }
   for(let j=0;j<3;j++)box(back,wood,0,9.99,2*j,13,.23,.28);
   for(const h of [4.88,8.65])box(back,brass,0,h,.23,13,.13,.37);
   for(const side of [-1,1]){
    const flank=group(side*6.34,.37,-side*pi/2);
    box(flank,black,0,4,-.32,17,8,.34);
    for(let k=0;k<12;k++)cubby(flank,(k-5.5)*1.25,k+(side>0?10:22));
    for(let j=-2;j<=2;j++)flat(flank,band,j*3,6.13,0,3,2.55);
    for(let k=-3;k<=3;k++)flat(flank,pennant,k*2.14,6.17,.14,1.24,2.03);
    for(const y of [4.94,7.41])box(flank,lamp,0,y,.17,15.2,.069,.1)
   }
  }else if(!extra&&!area){
   flat(root,sky,0,3,-20,54,24);
   flat(root,track(new T.MeshBasicMaterial({map:art.skyline,alphaTest:.3})),0,3,-15,41,15);
   flat(root,grass,0,-.02,-10,48,42).rotation.x=-pi/2;
   const stand=paint(1024,256,(c,w,h)=>{
    c.fillStyle='#10233b';c.fillRect(0,0,w,h);
    for(let j=0;j<14;j++)for(let i=0;i<96;i++){
     c.fillStyle=random()>.87?'#eaa354':(Math.floor(i/8)+Math.floor(j/6))%2?'#9f2442':'#26488f';
     c.fillRect(i*11,j*19,9,15);c.fillStyle='#ffffff33';c.fillRect(i*11,j*19,9,3);
     if(data.matchday&&random()>.21){c.fillStyle=random()>.5?'#cea68e':'#3b2034';c.fillRect(i*11+2,j*19,6,7)}
    }
   });
   function bowl(){
    // Radial bays follow an elliptical bowl. Each row recedes behind the one below.
    const bays=24,step=2*pi/bays;
    for(let j=-8;j<=8;j++){
     const a=j*step,g=group(Math.sin(a)*8.83,-Math.cos(a)*11.65,-Math.atan2(11.65*Math.sin(a),8.83*Math.cos(a)));
     const span=Math.hypot(8.83*Math.cos(a),11.65*Math.sin(a))*step;
     for(let t=0;t<3;t++){
      const w=span+.17+t*.44,y=t*2.13,z=-1.55*t;
      box(g,ink,0,y+1.11,z-.46,w,2.25,1.1);
      flat(g,stand,0,y+1.24,z+.64,w,2.65).rotation.x=-.55;
      for(let n=0;n<6;n++){
       const row=y+.21+n*.354,depth=z+1.38-n*.224;
       if(!lite&&t===0)for(let q=-4;q<=4;q++){
        const x=q*w*.092;
        box(g,(j+n)%3?red:blue,x,row,depth,.18,.15,.19);
        if(data.matchday)box(g,(q+j)%2?gold:ink,x,row+.115,depth,.099,.09,.09)
       }
       box(g,steel,-w*.45,row,depth,.25,.126,.37)
      }
      box(g,t%2?ink:wine,0,y+.24,z+1.56,w,.44,.18);
      box(g,brass,0,y+.57,z+1.56,w,.037,.058);
      for(let d of [-1,1])box(g,steel,d*w*.41,y+.36,z+1.56,.04,.48,.04);
      if(j%3===0){
       box(g,black,0,y+.92,z+1.36,.98,.99,.23);
       box(g,light,0,y+1.48,z+1.47,.91,.076,.092)
      }else if(t===1)flat(g,j%2?band:slogan,0,y+.25,z+1.67,w*.96,.41)
     }
     box(g,ivory,0,7.36,-1.04,span+1.23,.16,5.73).rotation.x=.082;
     for(let d of [-1,1]){
      box(g,steel,d*.68,7.08,-1.44,.074,.11,5.52);
      box(g,steel,d*.68,6.88,-1.59,.062,.083,5.24).rotation.x=-.13
     }
     box(g,white,0,7.04,1.62,span-.14,.09,.22);
     box(g,red,0,7.22,1.66,span,.16,.21);
    }
   }
   function tower(x,z){
    const g=group(x,z);
    for(let s of [-1,1])box(g,steel,.38*s,4,0,.101,8,.1);
    for(let j=0;j<8;j++)box(g,steel,0,.5+j,0,.07,1.23,.08).rotation.z=(j%2?1:-1)*.654;
    box(g,ink,0,8.1,0,2.48,1.4,.22);
    for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)box(g,white,.449*i,8.1+.412*j,.149,.395,.37,.1);
    glow(x,8,z+.22,4)
   }
   for(let side of [-1,1]){
    if(stadium)tower(5.75*side,-8.1);
    if(!stadium){
     for(let k=0;k<9;k++){
      const z=-7.6+k*1.84;
      const h=1.9+random()*2.22;
      if(k%4===1)palm(side*6.87,z,h+1.07);
      else if(k%2)ball(root,pine,side*6.62,h*.57,z,.47,h*.53,.54);
      else{
       disk(root,wood,side*6.4,h*.37,z,.104,h*.73,.08,8);
       for(let i=0;i<4;i++)ball(root,i%2?leaf:pine,side*6.5+random()*.49,h*.75+random()*.7,z+random()*.7,.65,.81,.76)
      }
      ball(root,leaf,side*6.12,.42,z,.51,.47,1.08);
      box(root,steel,side*5.63,1.05,z,.04,2.1,.054);
      for(let j=0;j<4;j++)box(root,steel,side*5.63,.7+j*.46,z,.02,.028,1.85)
     }
    }
    const g=group(side*5.68,0,-side*pi/2);
    for(let k=-2;k<=2;k++)flat(g,k%2?band:slogan,3.1*k,.46,0,3.09,.92)
   }
   if(stadium){
    bowl();
    if(data.selected){
      const dugout=group(5.4,-1.6,-Math.PI/2);
      box(dugout,ink,0,1.04,0,4.84,2.08,.19);
      flat(dugout,board,0,1.14,.11,2.48,1.75);
      for(const side of [-1,1]){
       box(dugout,red,side*1.83,.41,.32,1.08,.17,.59);
       box(dugout,blue,side*1.83,.79,.15,1.08,.58,.11)
      }
    }
    for(let s of [-1,1]){
     // Partial canopy over the access tunnel along the touchline.
     for(let n=0;n<5;n++){
      const x=s*5.44,z=2.91+n*.84;
      box(root,ink,x,.95,z,.19,1.9,.16);
      box(root,red,x,2.01,z,1.15,.13,.83).rotation.z=.21*s;
      box(root,light,x-s*.48,1.89,z,.09,.08,.8)
     }
    }
    const clock=group(0,-6.88);
    box(clock,black,0,7.13,0,5.42,2.31,.34);
    flat(clock,sign(data.game,'#111d32','#ffc777',81),0,7.49,.18,5.19,1.05);
    flat(clock,sign(data.score||(has(10)?data.owner:data.time),'#6b1932','#fff3cb',68),0,6.47,.18,5.19,.79);
    for(let side of [-1,1])for(let n=0;n<3;n++){
     const x=side*(3.22+.85*n);
     disk(root,steel,x,7.93,-8.37,.026,2.98);
     flat(root,pennant,x,8.48,-8.32,.68,1.43)
    }
   }
   else{
    // Open running track with an off-centre glazed academy and a free kick wall.
    const academy=group(-3.53,-10,.22);
    blocks(group(5.48,-15.76,-.29),4);
    palm(7.6,-9.9,4.84);
    for(let i=0;i<6;i++)ball(root,i%2?pine:leaf,1.8+i*.85,1,-14,.68,1.12+random(),.81);
    const glass=track(new T.MeshPhongMaterial({color:0x6099ae,transparent:true,opacity:.34,depthWrite:false}));
    box(academy,wood,0,2.16,-.99,9,4.32,.24);
    for(let i=0;i<2;i++){
     const y=2.06*i;
     box(academy,wood,0,y+.04,.18,9.4,.09,2.78);
     box(academy,steel,0,y+.92,1.71,9.37,.053,.062);
     for(let j=-21;j<=21;j++)box(academy,steel,j*.218,y+.5,1.71,.019,.84,.021);
     for(let n=-4;n<=4;n++){
      box(academy,n%3?light:ink,n,y+1,-.856,.97,1.72,.09);
      box(academy,wood,n,y+.76,.65,.69,.1,.41);
      box(academy,ink,n,y+.52,.19,.44,.97,.29);
      box(academy,black,n+.44,y+1,1.14,.058,2.08,.083)
     }
    }
    box(academy,ivory,0,4.54,.22,9.85,.23,3.45);
    for(let n=0;n<3;n++){
     disk(academy,brass,1+n,5.22,.83,.031,1.36);
     put(academy,new T.PlaneGeometry(.76,.5,8,6),pennant,1.39+n,5.59,.84)
    }
    for(let side of [-1,1])box(root,ivory,3.61+side*1.55,.84,-11,.081,1.68,.09);
    box(root,ivory,3.61,1.69,-11,3.19,.086,.094);
    for(let n=-7;n<=7;n++)box(root,steel,3.61+n*.218,.84,-11.05,.017,1.67,.018);
    for(let n=1;n<9;n++)box(root,steel,3.61,.19*n,-11.05,3.08,.019,.018);
    for(let j=0;j<2;j++){
     for(let n=-4;n<=4;n++){
      box(academy,glass,n,1.07+j*2.06,1.14,.945,1.86,.12);
      box(academy,steel,n,1.49+j*2.06,1.23,.945,.055,.06)
     }
     box(academy,ivory,0,2.09+j*2.06,1.3,9.56,.19,1.11)
    }
    for(let i=0;i<7;i++)box(academy,wood,-4.38+i*.31,2.14,1.48,.126,4.23,.33);
    flat(academy,sign('LA MASIA','#122343','#ffe0a2',94),.91,3.13,1.87,4.86,.96);
    for(let n=0;n<4;n++){
     const x=.42+n*.63;
     disk(root,black,x,.05,-7.31,.29,.1);
     box(root,gold,x,1,-7.31,.1,1.96,.09);
     box(root,gold,x,1.26,-7.31,.51,.86,.11);
     ball(root,gold,x,1.89,-7.31,.177,.22,.12)
    }
    for(let j=0;j<7;j++){
     const x=5.45,z=j*1.68-6;
     disk(root,black,x,.05,z,.2,.1);
     disk(root,j%2?gold:red,x,.82,z,.045,1.64)
    }
   }
   if(stadium){
   for(let s of [-1,1]){
    disk(root,ivory,s*2.36,1.27,-6.94,.072,2.54);
    box(root,ivory,s*2.36,.04,-7.39,.11,.08,.95)
   }
   box(root,ivory,0,2.55,-6.94,4.86,.12,.115);
   for(let i=-11;i<=11;i++)box(root,ivory,i*.205,1.23,-7.7,.013,2.5,.015);
   for(let i=1;i<=12;i++)box(root,ivory,0,i*.2,-7.7,4.76,.014,.016)
  }
  }
  const populate=area&&district(room,data,{ao,T,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,amber,brass,wood,ink,red,blue,light,gold,wall,marble,art,sky,
   ivory,black,grass,white,steel,teal,wine,sand,terra,leaf,pine,random,group,sign,paint,lamp,picture,shadow,blocks,palm,shirt,football,screen,band,pennant});
  const ring=put(scene,new T.TorusGeometry(1,.023,5,48),mark,0,.038,0);
  ring.rotation.x=-pi/2;ring.visible=false;
  const neighbours=[];
  if(!lite&&(square||room==='street'||room==='kiosk')){
   const supporter=supporterFactory(track)
   for(let k=0;k<(data.matchday||data.celebrate?4:2);k++){
    const g=new T.Group();scene.add(g);g.visible=false;g.scale.setScalar(.82)
    const walk=supporter(g,['pedestrian','commuter','commuter','pedestrian'][k])
    flat(g,ao,0,.025,0,.88,.68).rotation.x=-pi/2
    neighbours.push({g,walk})
   }
  }
  const encounter=residents(room,build,data,{T,scene,track,shadow,box,ball,disk,flat,paint,sign,blue,red,gold,ivory,ink,wood,lite})
  const seasonTick=season(room,{...data,onHost:obj=>build.host=obj},{T,art,scene,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,ao,brass,wood,ink,red,blue,light,gold,ivory,black,leaf,paint,sign,photo,cups});
  build.ambient=(pos,target,time,motion)=>{
   seasonTick(time,motion);encounter?.(pos,time,motion);
   const closest=target??cups.findIndex(c=>Math.hypot(pos.x-c.x,pos.z-c.z)<c.r+1.04);
   const p=cups[closest];ring.visible=!!p;
   if(p){ring.position.set(p.x,.038,p.z);ring.scale.setScalar(Math.max(.88,p.r*.79)+(motion?.028*Math.cos(time*4):0))}
   neighbours.forEach(({g,walk},k)=>{
    const dir=k%2?-1:1,t=(motion?time:0)*(k%2?.86:.72)+k*4.1+1;
    g.position.set(dir*(t%14-7),.015,-7.14+.4*(k%2));
    g.rotation.y=dir*pi/2;g.visible=Math.abs(g.position.x)<5.42;
    if(g.visible)walk(motion?time:0,t*Math.PI/.568,motion?1:0)
   });
  };
  const cone=stone(0xe55e1b);
  const evening=!lite&&build.outdoor&&['gold','night','dawn'].includes(build.phase);
  if(evening&&square)for(let j=-6;j<=6;j++)glow(j*.86,5.413+.031*(j*.86)**2,-4.62,.81);
  cups.forEach((p,i)=>{
   const g=group(p.x,p.z,p.yaw);
   shadow(g,0,.2,3.4,2.74);
   if(evening&&!training&&!stadium&&room!=='field'){
    flat(g,amber,0,.026,.88,3.81,3.24).rotation.x=-pi/2;
    if(square&&(i===0||i===4)){
     for(const d of [-1,1]){
      const x=d*.798;
      disk(g,brass,x,1.84,.248,.114,.51,.105,6)
      disk(g,light,x,1.84,.248,.12,.373,.111,6)
      disk(g,ink,x,2.142,.248,.152,.132,.032,6)
      flat(g,amber,x,1.84,.39,1.41,1.43)
     }
    }
   }
   if(populate)populate(g,i);
   else if(stadium){
     if(i===0)football(g,0,.44,0,.44);
     if(i===1){
       for(const side of [-1,1]){disk(g,steel,.46*side,.58,0,.026,1.16);ball(g,black,.46*side,1.17,0,.09)}
       box(g,ink,0,.63,0,1.36,.74,.11);flat(g,sign("PREMSA","#102542","#ffe19b",80),0,.64,.06,1.29,.47)
     }
     if(i===2||i===3){
       disk(g,steel,0,1.08,0,.032,2.16);flat(g,pennant,0,1.48,.04,.86,1.21);
       if(i===2)ball(g,gold,0,2.18,0,.105)
     }
     if(i===4){
       for(let k of [-1,1])box(g,blue,k*.84,1,0,.11,2,1.2);
       box(g,red,0,2,0,1.84,.13,1.23);box(g,ink,0,1,-.59,1.67,2,.06);
       flat(g,sign('TÚNEL','#11264b','#ffe7ab',90),0,1.83,.63,1.7,.35)
     }
    }else if(extra)furnish(g,i);
   else if((stadium||locker)&&i===2){
    // Miniature cup marks the passage into the museum.
    disk(g,wood,0,.44,0,.65,.88,.59,12);disk(g,brass,0,.91,0,.71,.09);
    disk(g,brass,0,1.05,0,.27,.17,.092);disk(g,brass,0,1.21,0,.091,.19);
    disk(g,brass,0,1.51,0,.11,.45,.366);disk(g,brass,0,1.79,0,.368,.149);
    for(let k of [-1,1])tube(g,brass,[[k*.23,1.49,0],[k*.51,1.74,0],[k*.5,1.985,0],[k*.35,1.84,0]],.039,15)
   }else if(training&&i===1){
    // Outdoor archive kiosk, same film as the first choice on the training ground.
    for(let s of [-1,1]){
     disk(g,black,s*.65,.045,0,.211,.091);
     disk(g,gold,s*.65,.87,0,.055,1.74);
     for(let j=0;j<5;j++)disk(g,red,s*.65,.22+j*.29,0,.058,.116)
    }
    box(g,ink,0,1.62,0,1.56,.57,.15);
    flat(g,sign('АРХИВ 1899','#101e32','#f7c278',83),0,1.62,.09,1.46,.51)
    box(g,brass,0,.785,0,.731,1.26,.12);
    flat(g,lit(0xffffff,photo(new URL('../stories-1899/reels/fermin.jpg',import.meta.url).href)),0,.785,.071,.67,1.19)
   }else if(i===0&&stadium){
    box(g,ink,0,.42,0,1.69,.84,1.18);box(g,brass,0,.89,0,1.81,.12,1.28);
    football(g,0,1.45,0,.51)
   }else if(i===0||stadium&&i===1)tactics(g);
   else if(locker&&i===1){
    box(g,wood,0,.94,0,1.48,1.87,.64);box(g,ink,0,.96,.34,1.35,1.62,.04);
    for(let j=-1;j<=1;j++)for(let s of [-1,1])box(g,s>0?red:blue,s*.322,.94+j*.492,.429,.592,.296,.273)
   }else if(stadium&&i===3){
    for(let j=0;j<3;j++){
     const x=(j-1)*.55,h=[.9,1.47,.63][j];
     box(g,j===1?red:blue,x,h/2,0,.525,h,.78);
     disk(g,brass,x,h+.05,0,.26,.1);
     flat(g,sign(['II','I','III'][j]),x,h-.22,.4,.43,.32)
    }
   }else if(training&&i===2){
    for(let n=0;n<3;n++){
     const x=(n-1)*.53;
     disk(g,cone,x,.401,0,.245,.8,.052,12);disk(g,ivory,x,.433,0,.159,.12,.129,12);
     disk(g,cone,x,.038,0,.27,.076,.27,12)
    }
   }else if(i===4&&room!=='stadium'){
    for(let s of [-1,1]){
     disk(g,brass,s*.61,1.035,0,.053,2.03);
     disk(g,ink,s*.61,.07,0,.25,.14);
     ball(g,gold,s*.61,2.07,0,.087)
    }
    flat(g,band,0,1.71,.04,1.18,.56);
    flat(g,sign('→','#651a37','#ffd598',115),0,1.23,.04,1.18,.45);
   }else if(i===4){
    box(g,ink,0,.414,0,1.54,.832,.97);
    for(let s of [-1,1])box(g,brass,s*.594,.426,0,.088,.88,1.01);
    box(g,red,0,.88,0,1.57,.16,1);
    for(let j=0;j<2;j++)box(g,j?blue:ivory,-.3,1.02+j*.114,0,.71,.112,.61);
    football(g,.42,1.24,0,.274)
   }else if(locker&&i===3){
    box(g,wood,0,.86,0,1.98,.125,1.24);flat(g,board,0,.932,0,1.91,1.18).rotation.x=-pi/2;
    for(let x of [-.76,.76])box(g,brass,x,.425,0,.097,.85,.86);
    for(let j=0;j<3;j++){
     const player=data.fantasy?.[j],x=(j-1)*.63;
     ball(g,player?.captain?gold:player?blue:red,x,1.09,.11,.15)
     if(player){
      box(g,brass,x,1.21,-.28,.62,.44,.05);
      flat(g,sign(player.name,player.captain?'#68142c':'#0a213f','#ffdf96',106),x,1.22,-.246,.61,.24)
     }
    }
   }else{
    for(let x of [-.62,.62])box(g,ink,x,.45,0,.084,.88,.74);
    for(let j=-1;j<=1;j++)box(g,wood,0,.877,.244*j,1.63,.122,.236);
    for(let j=-1;j<=1;j++)football(g,j*.5,1.17,0,.231)
   }
   const plaque=sign(labels[i],'#111b31','#ffdf96',99);
   if(area){
     const plate=group(Math.max(-3.30,Math.min(3.30,p.x)),p.z,0);
     const z=Math.min(p.r-.12,1.24);
     box(plate,brass,0,.115,z,1.87,.057,.48).rotation.x=.66;
     flat(plate,plaque,0,.15,z+.03,1.81,.43).rotation.x=-.91;
   }else if(stadium){flat(g,plaque,0,.042,.76,1.8,.57).rotation.x=-pi/2}else{box(g,brass,0,.37,.685,1.58,.407,.062);
   flat(g,plaque,0,.37,.722,1.54,.379);}
   const hit=new T.Mesh(track(new T.CylinderGeometry(1.06,1.06,i?1.85:2.6,12)),ink);
   hit.position.set(p.x,i?.925:1.3,p.z);hit.updateMatrixWorld();targets.push(hit);
   // One dynamic ring shared by the five stops. Keep static plaques in the batch.
  })
 }
 build.away=data.calendar?.away;build.room=room;build.phase=data.calendar?.phase;build.pitch=room==='field';build.exitPitch=room==='tunnel';
 build.matchday=data.matchday||data.celebrate;build.tunnel=locker;build.outdoor=area?!area.inside:training||stadium||room==='plaza';
 build.spots=area?area.objects.map(([,x,z,r,angle],i)=>({x,z,r,angle,yaw:angle*.81,year:i+1})):layouts[room].map(([x,z,r,angle,yaw],i)=>({x,z,r,angle,yaw,year:i+1}));
 build.entry=locker?{x:.55,z:5.52}:training?{x:.44,z:5.66}:{x:0,z:5.94};
 build.obstacles=locker?[-1,4.99].flatMap(z=>[-1.35,-.67,0,.67,1.35].map(d=>({x:-5.08,z:z+d,r:.78}))):[];
 build.camera=area?area.camera:room==='home'?[1.4,8.55,.57,-.463,.09]:room==='plaza'?[0,7.01,1.01,-.337,0]:room==='office'?[-2.24,9.29,.34,-.491,-.155]:locker?[2.25,9.72,.35,-.49,.143]:training?[-2.45,8.38,.32,-.414,-.154]:[0,7.12,.83,-.356,0];
 return build
}

