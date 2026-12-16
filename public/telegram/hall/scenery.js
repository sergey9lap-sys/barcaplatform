import {captain} from './captain.js?v=5'
import {portraitMesh} from './silhouette.js?v=1'
import * as T from './three-170.js';
import {graphics} from './surfaces.js?v=8';
import {contactPose} from './contact.mjs?v=224'
import {groundStep} from './ground-step.mjs?v=1'
import {gait,strideLength,spring} from './motion.mjs?v=4';
import {cups as museum} from './route.mjs?v=9';
const pi=Math.PI;
export function build(scene,lite,track,renderer,world){
 const cups=world?.spots||museum;
 const art=graphics(lite,track,!!world);
 const stone=color=>track(new T.MeshLambertMaterial({color})),lit=(color,map=null)=>track(new T.MeshBasicMaterial({color,map}));
 const brass=track(new T.MeshMatcapMaterial({matcap:art.metal,color:0xffba5e})),silver=track(new T.MeshMatcapMaterial({matcap:art.metal}));
 const polished=(map,shininess)=>track(new T.MeshPhongMaterial({map,shininess,specular:0x554039}));
 const marble=polished(art.marble,48),ceramic=polished(art.ceramic,70);
 const ink=stone(0x132139),blue=stone(0x264774),red=stone(0xa21c39),wall=polished(art.slate,26),wood=polished(art.walnut,32),gold=stone(0xdca461),light=lit(0xffdf93),shine=lit(0xfff8c7),shadow=lit(0x101421),sky=lit(0xffffff,art.sky);
 const root=new T.Group();scene.add(root);
 function put(parent,geo,mat,x,y,z){
  const m=new T.Mesh(track(geo),mat);m.position.set(x,y,z);parent.add(m);return m
 }
 function box(g,m,x,y,z,w,h,d){return put(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function disk(g,m,x,y,z,r,h,top=r,n=32){return put(g,new T.CylinderGeometry(top,r,h,n),m,x,y,z)}
 function ball(g,m,x,y,z,w,h=w,d=w){const o=put(g,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(w,h,d);return o}
 function flat(g,m,x,y,z,w,h){return put(g,new T.PlaneGeometry(w,h),m,x,y,z)}
 function tube(g,m,points,r,steps=32){
  return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),steps,r,8),m,0,0,0)
 }
 const glowMat=track(new T.SpriteMaterial({map:art.spot,color:0xff9a40,transparent:true,opacity:.39,blending:T.AdditiveBlending,depthWrite:false}));
 function glow(x,y,z,s){const o=new T.Sprite(glowMat);o.position.set(x,y,z);o.scale.set(s,s,1);scene.add(o)}
 const ao=track(new T.MeshBasicMaterial({map:art.spot,transparent:true,color:0x020310,depthWrite:false}));
 const amber=track(new T.MeshBasicMaterial({map:art.spot,transparent:true,color:0xffb552,blending:T.AdditiveBlending,opacity:.34,depthWrite:false}));
 const targets=[],stamps=[];
 const textile=lit(0xffffff,art.banner),rose=lit(0xffdebd,art.rose);
 const mark=lit(0xe2b479),tray=lit(0x462439);
 const velvet=lit(0xffffff,art.cloth),seal=track(new T.MeshBasicMaterial({map:art.engraving,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const satin=color=>track(new T.MeshPhongMaterial({map:art.braid,color,shininess:21,specular:0x785646}));
 const ribbonRed=satin(0xcf1d43),ribbonBlue=satin(0x1652ad);
 if(world){
  world({T,scene,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,ao,amber,brass,wood,ink,red,blue,light,gold,wall,marble,art,sky,cups,targets,stamps,mark})
 }else{
 const tiles=lit(0xfefefe,art.floor);
 const floor=flat(root,tiles,0,0,0,12.8,16);floor.rotation.x=-pi/2;
 const vestibule=flat(root,tiles,0,0,10.1,12.8,4.2);vestibule.rotation.x=-pi/2;
 const v=vestibule.geometry.attributes.uv;for(let i=0;i<v.count;i++)v.setY(i,(1-v.getY(i))*.2625);
 for(const side of [-1,1]){
  for(const a of [1.92,4.75]){
   const x=a*side,z=7.28;
   disk(root,brass,x,.08,z,.23,.14,.16);disk(root,brass,x,.61,z,.042,1.08,.057);
   ball(root,brass,x,1.2,z,.12);disk(root,ink,x,.89,z,.09,.24);
   flat(root,ao,x,.02,z,.9,1.25).rotation.x=-pi/2;
  }
  tube(root,red,[[1.92*side,1.09,7.28],[3.31*side,.59,7.28],[4.75*side,1.09,7.28]],.066);
 }
 for(const h of [8.19,8.32,9.17,9.32])box(root,h===8.32||h===9.32?gold:wood,0,h,-6.84,13.4,.08,.32);
 for(let i=-9;i<=9;i++){
  box(root,wall,.65*i,8.76,-6.98,.61,.67,.14);
  box(root,i%2===0?gold:brass,.65*i,8.76,-6.85,.25,.25,.055).rotation.z=pi/4;
 }
 box(root,ink,0,10.58,-7.08,13,2.6,.1);
 flat(root,lit(0xffffff,art.frieze),0,10.1,-6.99,12.72,1.5);
 box(root,brass,0,10.88,-6.91,13.1,.055,.15);
 // Three separate distances give a moving viewpoint over the Eixample.
 flat(root,sky,-.89,3.14,-17,32,17.2);
 const horizon=map=>track(new T.MeshBasicMaterial({map,alphaTest:.34}));
 flat(root,horizon(art.skyline),.32,3.58,-12.3,22.8,13.3);
 flat(root,horizon(art.roofs),0,.45,-9.1,20,5.2);
 // Recessed rose windows and leaded glass.
 const pane=track(new T.MeshPhongMaterial({color:0x92bed4,transparent:true,opacity:.102,depthWrite:false,shininess:65}));
 for(const x of [-4.12,0,4.12]){
  flat(root,pane,x,3.69,-7.42,3.79,5.22);
  box(root,marble,x,1.28,-7.22,3.94,.22,.87);
  for(let d of [-1,1]){
   box(root,wall,x+d*1.87,3.81,-7.39,.15,5.22,.83);
   box(root,brass,x+d*1.768,3.78,-6.965,.041,5.34,.07);
   for(let k=0;k<8;k++){
    const a=(k+.5)*pi/16;
    box(root,k%2?brass:gold,x+d*1.89*Math.cos(a),5.98+1.89*Math.sin(a),-6.91,.172,.328,.182).rotation.z=d*a
   }
  }
  for(let j=-4;j<=4;j++)box(root,brass,x+j*.36,1.509,-6.94,.092,.092,.067).rotation.z=pi/4;
  const gleam=flat(root,amber,x-.46,4.28,-7.16,.68,4.04);gleam.rotation.z=-.22
 }
 if(!lite){
  const ray=track(new T.MeshBasicMaterial({map:art.spot,color:0xffcf8c,transparent:true,opacity:.135,depthWrite:false,blending:T.AdditiveBlending}));
  for(let x of [-4.15,0,4.15]){const r=flat(root,ray,x-1.12,4.23,-4.44,1.46,9.25);r.rotation.x=-.55;r.rotation.z=-.42}
 }
 const stone2=stone(0x555473);
 box(root,ink,0,.55,-7.33,13,1.1,.48);
 for(const y of [.12,.84,1.05])box(root,y===.84?brass:wood,0,y,-7.03,13,.094,.32);
 // Arcade with glass tracery, clustered columns and inset ribs.
 function pillar(x,z){
  disk(root,wall,x,4.65,z,.34,9.3,.28,12);
  disk(root,ceramic,x,5.57,z,.39,.28,.39,16);
  disk(root,ceramic,x,.937,z,.39,.214,.39,16);
  for(let n=0;n<12;n++){
   const angle=n*pi/6;
   const leaf=ball(root,n%2?brass:gold,x+.397*Math.sin(angle),5.86,z+.397*Math.cos(angle),.063,.172,.064);
   leaf.rotation.order='YXZ';leaf.rotation.y=angle;leaf.rotation.x=.39
  }
  for(const h of [1.07,1.17,5.25,5.37])disk(root,brass,x,h,z,.372,.039,.37,16);
  for(const y of [1.43,4.98]){
   const facing=x>5?-1:x< -5?1:0;
   const plaquette=box(root,gold,x+.344*facing,y,z+(facing?0:.344),.206,.206,.043);
   plaquette.rotation.order='YXZ';plaquette.rotation.y=facing*pi/2;plaquette.rotation.z=pi/4;
   ball(root,red,x+.367*facing,y,z+(facing?0:.367),.071)
  }
  for(let i=0;i<8;i++)disk(root,stone2,x+.273*Math.cos(i*pi/4),4.11,z+.273*Math.sin(i*pi/4),.063,6.68,.061,8);
  for(const [y,r,h,m]of [[.23,.5,.46,ink],[.49,.5,.055,brass],[.64,.43,.22,wall],[.8,.405,.065,gold],[5.72,.39,.09,brass],[5.9,.48,.22,ink],[6.06,.52,.1,gold],[6.2,.54,.19,wood]])disk(root,m,x,y,z,r,h,r,12)
 }
 for(const x of [-6.18,-2.06,2.06,6.18])pillar(x,-7.04);
 for(const x of [-4.12,0,4.12]){
  for(const off of [-1.46,-.81,.81,1.46])box(root,ink,x+off,3.71,-7.32,.058,5.37,.09);
  for(const y of [1.65,5.91])box(root,brass,x,y,-7.24,4.08,.058,.09);
  for(const [r,t,m] of [[2.02,.19,wall],[1.83,.061,brass],[1.68,.038,ink]])put(root,new T.TorusGeometry(r,t,8,44,pi),m,x,5.98,-7.04);
  for(const off of [-.82,.82])put(root,new T.TorusGeometry(.82,.055,6,26,pi),ink,x+off,5.96,-7.22);
  for(const r of [.41,.33])put(root,new T.TorusGeometry(r,.036,8,32),brass,x,7.11,-7.14);
  for(let j=0;j<6;j++)box(root,brass,x,7.11,-7.15,.025,.73,.045).rotation.z=j*pi/6;
  for(const off of [-1,1])for(let n=0;n<9;n++){
   const h=4.3-Math.sqrt(4.2-(n*.227)**2);box(root,ink,x+off*n*.227,10.23-h/2,-7.35,.24,h,.24)
  }
 }
 // Heavy side bays, paired lanterns and striped silk standards.

 for(const side of [-1,1]){
  box(root,ink,side*6.5,4.6,0,.29,9.2,16);
  for(const y of [.15,.94,1.1,5.76,6.3])box(root,y===1.1||y===5.76?brass:wood,side*6.26,y,0,.24,.1,16);
  for(let j=0;j<4;j++){
   const z=-5.25+j*3.6;
   box(root,wall,side*6.34,7.72,z,.13,2.74,3.35);
   flat(root,rose,side*6.254,7.61,z,2.28,2.28).rotation.y=-side*pi/2;
   for(const dz of [-1.21,1.21])box(root,brass,side*6.24,7.61,z+dz,.08,2.47,.036);
   for(const y of [6.4,8.82])box(root,brass,side*6.24,y,z,.08,.036,2.46);
   box(root,wall,side*6.34,3.45,z,.13,4.45,2.75);
   for(const dz of [-1.28,1.28])box(root,gold,side*6.25,3.46,z+dz,.05,4.24,.043);
   flat(root,textile,side*6.18,3.45,z,1.55,4.28).rotation.y=-side*pi/2;
   pillar(side*6.16,z+1.8);
   const x=side*5.66;
   box(root,brass,x,3.2,z+1.8,.72,.07,.1);
   disk(root,light,x,3.6,z+1.8,.14,.75,.17,8);
   for(const y of [3.22,4])disk(root,brass,x,y,z+1.8,.24,.115,.17,8);
   glow(side*5.5,3.62,z+1.93,2.6);
   flat(root,amber,side*5.6,.014,z+1.82,2.5,3.2).rotation.x=-pi/2;
  }
  const x=side*3.96;
  box(root,brass,x,8.24,-6.58,2.18,.09,.11);
  put(root,new T.PlaneGeometry(1.78,5.25,14,22),textile,x,5.58,-6.56);
  for(const y of [2.94,8.17])box(root,brass,x,y,-6.5,1.81,.07,.1);
  for(let i=0;i<13;i++)disk(root,gold,x-.82+i*.138,2.81,-6.54,.013,.25,.026,5)
  for(const z of [-5.2,-2.1,1.84]){
   const px=side*5.45;
   disk(root,brass,px,.15,z,.25,.29,.14,12);
   disk(root,ink,px,.7,z,.066,1.14);
   disk(root,light,px,1.43,z,.19,.45,.16,10);
   disk(root,brass,px,1.69,z,.24,.105,.045,10);glow(px,1.47,z+.11,1.74)
  }
 }
 // Five original archive prints inset into the wall panels.
 const loader=new T.TextureLoader();
 for(let i=0;i<cups.length;i++){
  const side=i===1||i===2?-1:1,z=i===0?-5.25:(i===1||i===3?-1.65:1.95);
  const print=track(loader.load(new URL('./'+cups[i].year+'.jpg',import.meta.url).href));
  print.anisotropy=lite?1:4;print.colorSpace=T.SRGBColorSpace;
  // Picture lights set off the photos from the darker stone.
  box(root,wood,side*6.115,4.39,z,.38,.084,1.64);
  box(root,brass,side*5.927,4.38,z,.089,.105,1.68);
  box(root,light,side*5.96,4.315,z,.074,.027,1.51);
  flat(root,amber,side*5.965,3.97,z,2.6,1.12).rotation.y=-side*pi/2;
  box(root,brass,side*6.084,3.46,z,.088,1.46,2.36);
  box(root,wood,side*6.022,3.46,z,.071,1.377,2.275);
  flat(root,lit(0xffebd4,print),side*5.98,3.46,z,2.13,1.24).rotation.y=-side*pi/2;
 }

 const ray=track(new T.MeshBasicMaterial({map:art.spot,color:0xffae73,transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false}));
 for(let x of [-2.1,.72,1.54,4.05]){const beam=flat(root,ray,x,4.2,-3.8,x===.72?2.1:1.05,12);beam.rotation.z=-.29;beam.rotation.x=-.53}
 




 // Paired theatre curtains at the sides of the arcade.
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(5.81-j*.154);
   tube(root, j%2?wood:red, [[x,8.19,-6.51],[x+side*.08,6.7,-6.53],[side*(5.79-j*.068),4.13,-6.49],[x,1.06,-6.48]],.13,16)
  }
  disk(root,brass,side*5.66,4.13,-6.48,.32,.14,.32,12);
 }
 function silk(g,side,inside,mat){
  const strip=new T.PlaneGeometry(1,1,1,16),v=strip.attributes.position;
  for(let j=0;j<v.count;j++){
   const a=j%2-.5,t=Math.floor(j/2)/16;
   const x=.82+.057*Math.sin(7*t)+.098*t-(inside?.118:0)*Math.min(1,6*t);
   v.setXYZ(j,side*(x+a*.118*Math.cos(t*1.19)),3.268-t*(inside?1.21:1.4)+a*.04,.045+.136*t+.082*Math.sin(8*t)+a*.115*Math.sin(t*1.19)+(inside?.035:0))
  }
  strip.computeVertexNormals();mat.side=T.DoubleSide;put(g,strip,mat,0,0,0)
 }
 cups.forEach((p,i)=>{
  const g=new T.Group();root.add(g);g.position.set(p.x,0,p.z);
  if(!i)g.scale.setScalar(1.16);
  g.rotation.y=-Math.sign(p.x)*.26;
  flat(g,ao,0,.011,.42,4.6,4.6).rotation.x=-pi/2;
  flat(g,amber,0,.013,0,2.9,2.9).rotation.x=-pi/2;
  // Five architectural profiles within the original walkable footprint.
  const sides=[36,8,32,16,8][i],trim=i===4?silver:brass;
  const base=[velvet,wood,marble,ceramic,ink][i];
  const tier=(m,y,h,b,t=b,n=sides)=>{
   const part=disk(g,m,0,y,0,b,h,t,n);part.rotation.y=pi/n;return part
  };
  tier(ink,.07,.14,1);tier(trim,.166,.052,1,.96);
  tier(base,.251,.12,.942,.87);
  tier(trim,.337,.055,.88,.855);
  if(i===0){
   tier(velvet,.783,.85,.806,.75);
   for(let k=0;k<24;k++){
    const a=k*pi/12;
    disk(g,brass,.789*Math.sin(a),.786,.789*Math.cos(a),.018,.798,.013,6)
   }
  }else if(i===1){
   tier(wood,.78,.85,.87,.89);
   for(let k=0;k<8;k++){
    const a=(k+.5)*pi/4;
    disk(g,brass,.866*Math.sin(a),.784,.866*Math.cos(a),.032,.854,.032,8)
   }
   for(const y of [.408,1.16])tier(gold,y,.034,.91)
  }else if(i===2){
   tier(marble,.778,.858,.65,.615);
   for(let k=0;k<20;k++){
    const a=k*pi/10;
    disk(g,marble,.652*Math.sin(a),.783,.659*Math.cos(a),.068,.79,.054,10)
   }
   tier(marble,.411,.11,.849,.733);tier(marble,1.15,.133,.706,.89)
  }else if(i===3){
   tier(ceramic,.779,.854,.807,.825);
   for(const y of [.397,.738,.82,1.17])tier(brass,y,.032,.84);
   tier(red,.779,.056,.839)
  }else{
   for(let k=0;k<3;k++){
    const b=.91-.082*k;
    tier(ink,.485+.28*k,.26,b,b-.055);tier(silver,.62+.28*k,.025,b-.05)
   }
  }
  tier(trim,1.223,.06,.869,.913);
  tier(i===2?marble:i===1?wood:ink,1.312,.12,.926);
  tier(trim,1.39,.038,.914,.88);
  tier(ink,1.446,.076,.832,.771);
  tier(trim,1.501,.035,.711,.695,48);
  tier(tray,1.524,.014,.654,.654,48);
  const mount=box(g,trim,0,.794,.813,1.438,.746,.103);mount.rotation.x=-.09;
  const tag=flat(g,lit(0xffffff,art.label(p.year,p.city)),0,.799,.869,1.404,.702);tag.rotation.x=-.09;
  // Rolled lip, flared foot, slender stem and two high swept handles.
  const profile=[[0,0],[.354,0],[.38,.024],[.38,.061],[.363,.076],[.348,.079],[.317,.125],[.255,.164],[.182,.21],[.141,.266],[.134,.307],[.139,.332],[.21,.388],[.294,.434],[.378,.52],[.429,.624],[.461,.779],[.476,1.01],[.477,1.275],[.487,1.367],[.502,1.405],[.492,1.425],[.473,1.418],[.459,1.37],[.451,1.13],[.427,.84],[.365,.683],[0,.53]];
  const bowl=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),lite?36:64);
  put(g,bowl,silver,0,1.531,0);
  for(const [radius,y,r] of [[.374,1.592,.012],[.336,1.636,.009],[.141,1.85,.009],[.49,2.946,.016]])put(g,new T.TorusGeometry(radius,r,8,52),silver,0,y,0).rotation.x=pi/2;
  for(let k of [-1,1]){
   tube(g,shine,[[k*.312,2.034,.19],[k*.35,2.27,.29],[k*.367,2.51,.3],[k*.37,2.788,.307]],.006,14)
  }
  disk(g,shadow,0,2.255,0,.405,.016);
  const etching=new T.LatheGeometry([[.474,.879],[.479,1.01],[.48,1.275],[.488,1.355]].map(([u,v])=>new T.Vector2(u,v)),32,-.718,1.436);
  const uv=etching.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setY(j,[0,.275,.832,1][j%4]);
  put(g,etching,seal,0,1.531,0);
  for(const k of [-1,1]){
   tube(g,silver,[[.387,2.09],[.49,2.189],[.598,2.415],[.802,2.812],[.886,3.084],[.822,3.297],[.669,3.379],[.497,3.308],[.447,3.143],[.49,2.977],[.493,2.898]].map(([x,y])=>[k*x,y,0]),.052,44);
   ball(g,silver,k*.492,2.908,0,.064,.089,.07);
   ball(g,silver,k*.407,2.115,0,.057,.091,.058);
   ball(g,k<0?ribbonRed:ribbonBlue,k*.817,3.263,.016,.092,.081,.092);
   silk(g,k,false,k<0?ribbonRed:ribbonBlue);silk(g,k,true,k<0?ribbonBlue:ribbonRed)
  }
  // One stud for each European title up to that year.
  for(let j=0;j<=i;j++){
   const a=(j-i/2)*.187;
   ball(g,trim,.806*Math.sin(a),1.443,.806*Math.cos(a),.037,.031,.037)
  }
  const proxy=new T.Mesh(track(new T.CylinderGeometry(1,1.06,3.42,12)),shadow);
  proxy.position.set(p.x,i?1.6:1.85,p.z);if(!i)proxy.scale.setScalar(1.16);proxy.updateMatrixWorld();targets.push(proxy);
  const stripe=put(scene,new T.TorusGeometry(i?1.19:1.035,.026,6,52),mark,p.x,.032,p.z);stripe.rotation.x=pi/2;stripe.visible=false;stamps.push(stripe);
 });
 }
 // Flatten static architecture into one draw call per material.
 const cloth=[];
 const byMaterial=new Map();root.updateMatrixWorld(true);world?.sight?.prepare(root);
 root.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!byMaterial.has(m))byMaterial.set(m,[]);byMaterial.get(m).push(o)});
 for(const [material,list]of byMaterial){
  const geo=track(new T.BufferGeometry()),idx=[],pos=[],norm=[],uv=[];
  for(const mesh of list){
   const part=mesh.geometry;part.applyMatrix4(mesh.matrixWorld);
   const base=pos.length/3;
   for(const k of part.index.array)idx.push(base+k);
   pos.push(...part.attributes.position.array);norm.push(...part.attributes.normal.array);uv.push(...part.attributes.uv.array)
  }
  geo.setIndex(idx);for(const [name,array,n]of [['position',pos,3],['normal',norm,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(array,n));
  const merged=new T.Mesh(geo,material);scene.add(merged);world?.sight?.batch(merged,list);
  if(!lite&&(material===ribbonRed||material===ribbonBlue||material===textile||material.userData.flag)){
   const buffer=geo.attributes.position;
   const panels=[];let first=0;
   for(const o of list){
    const count=o.geometry.attributes.position.count;
    if(o.geometry.type==='PlaneGeometry')panels.push({first,count,x:0,v:0,phase:buffer.getX(first)*.7+buffer.getZ(first)});
    first+=count
   }
   cloth.push({buffer,panels,base:buffer.array.slice(),uv:geo.attributes.uv,banner:material===textile||!!material.userData.flag})
  }
  if(!lite&&[silver,velvet,ribbonRed,ribbonBlue,marble,ceramic,wood,ink].includes(material))merged.castShadow=true;
 }
 scene.remove(root);root.clear();
 const person=new T.Group(),body=new T.Group();scene.add(person);person.add(body);
 const hair=track(new T.MeshPhongMaterial({color:0x352331,shininess:12,specular:0x654639})),skin=stone(0xe89c6f),jersey=stone(0x174597),burgundy=stone(0xaa193d),sole=stone(0xffdfb4),pants=stone(0x102144);
 const legs=[],arms=[],knees=[],tails=[],shoes=[],wrists=[],elbows=[],brows=[];
 const limb=(g,x,y,z)=>{const t=new T.Group();g.add(t);t.position.set(x,y,z);return t};
 const neck=limb(body,0,1.495,0),head=limb(neck,0,-1.495,0);
 const curls=limb(head,0,0,0),crop=limb(head,0,0,0),hat=limb(head,0,0,0);
 const whites=stone(0xfff1dd),pupil=stone(0x120f22),iris=stone(0x664534),eyes=[];

 const blush=stone(0xc67759),lookSide={x:0,v:0},lookUp={x:0,v:0};
 let captainModel,asCaptain=false,fanLook={}
 function customize({tone=0,style=0}={}){
  fanLook={tone,style}
  if(asCaptain){skin.color.set(0xb86e4b);return}
  skin.color.set([0xe89c6f,0x935538,0x5b3023,0xffc393][tone]??0xe89c6f);
  blush.color.copy(skin.color).multiply(new T.Color(0xe3a99c));
  curls.visible=style===0;crop.visible=style===1;hat.visible=style===2;
 }
 customize();
 const scarf=limb(body,0,0,0);
 const print=document.createElement('canvas');print.width=768;print.height=384;
 const fabric=track(new T.CanvasTexture(print));fabric.colorSpace=T.SRGBColorSpace;fabric.anisotropy=4;
 const shirt=track(new T.MeshLambertMaterial({map:fabric}));
 const tracksuit=[];
 const cuffs=stone(0x18243b);
 const sleeveL=stone(0x143774),sleeveR=stone(0x971638);
 const crest=new Image();
 let activeKit=null;
 const sock=stone(0x174597),trim=stone(0xaa193d),heels=[stone(0x971638),stone(0x143774)]
 function selectModel(kit){
  asCaptain=kit?.id==='kit-raphinha'
  if(asCaptain&&!captainModel){
   captainModel=captain({T,track,put,limb,tube,disk,ball,flat,stone,skin,neck,arms,legs,shoes,elbows,lite,body,wrists,knees,shirt,pants,sleeveL,sleeveR,crest})
   if(!lite)body.traverse(o=>{if(o.isMesh)o.castShadow=true})
  }
  head.visible=!asCaptain
  captainModel?.visible(asCaptain)
  customize(fanLook)
  sole.color.set(asCaptain?0x8944c9:0xffdfb4)
  sock.color.copy(asCaptain?pants:jersey)
  trim.color.copy(asCaptain?pants:burgundy)
  heels[0].color.copy(sleeveL);heels[1].color.copy(sleeveR)
  if(asCaptain){sleeveL.color.set(0x11367f);sleeveR.color.set(0x981438);for(const m of heels)m.color.set(0x6d33a5)}
  if(!lite)renderer.shadowMap.needsUpdate=true
 }
 crest.onload=()=>{dress(activeKit);world?.invalidate?.()};
 crest.src=new URL('../../club/barca.png',import.meta.url).href;
 fabric.addEventListener('dispose',()=>{crest.onload=null});
 function dress(kit){
  activeKit=kit;
  const c=print.getContext('2d'),gk=kit&&['kit-szczesny','kit-joan-garcia','kit-iker-rodriguez','kit-livakovic','kit-valdes','kit-ter-stegen','kit-bravo','kit-pinto','kit-reina','kit-cillessen','kit-pena','kit-zubizarreta','kit-ramallets'].includes(kit.id);
  const staff=kit?.name==='Тренеры';
  const primary=staff?'#172337':gk?'#138876':'#174793',accent=staff?'#172337':gk?'#186956':'#a81037';
  jersey.color.set(primary);burgundy.color.set(accent);pants.color.set(gk?'#145351':'#101e40');
  sleeveL.color.set(accent);sleeveR.color.set(primary);
  selectModel(kit)
  scarf.visible=!kit;
  for(const piece of tracksuit)piece.visible=staff;
  for(let i=0;i<12;i++)c.fillStyle=i%2?primary:accent,c.fillRect(i*64,0,64,384);
  for(let i=0;i<12;i++){
   const tint=c.createLinearGradient(i*64,0,i*64+64,0);
   tint.addColorStop(0,'#0608214a');tint.addColorStop(.55,'#ffffff0b');tint.addColorStop(1,'#0b08222a');
   c.fillStyle=tint;c.fillRect(i*64,0,64,384)
  }
  if(asCaptain){
   // The cyan front stripe wraps around the atlas seam at U = 0.
   for(const x of [0,384,768]){
    const gradient=c.createLinearGradient(x-110,0,x+110,0)
    for(const [stop,color] of [[0,'#931138'],[.32,'#112d75'],[.48,'#1650b7'],[.52,'#0646ab'],[.68,'#13246c'],[1,'#9d103c']])gradient.addColorStop(stop,color)
    c.fillStyle=gradient;c.fillRect(x-110,0,220,384)
   }
  }
  c.fillStyle='#101933';c.fillRect(0,0,768,24);
  for(let i=0;i<7;i++){c.fillStyle=i%2?'#971329':'#ffcd53';c.fillRect(345+11*i,19,11,14)}
  if(!asCaptain){c.fillStyle='#07143185';c.fillRect(255,44,258,65)}
  c.shadowColor='#300622';c.shadowOffsetY=4;c.shadowBlur=3;
  c.fillStyle=asCaptain?'#ffbc33':'#ffe197';c.textAlign='center';
  if(kit){
   const name=(kit.surname||kit.player||kit.name).toUpperCase();
   c.font='900 52px Arial'
   if(asCaptain){
    for(let i=0;i<8;i++){
     const a=(i-3.5)*.095
     c.save();c.translate(384+206*Math.sin(a),93+225*(1-Math.cos(a)))
     c.rotate(a);c.fillText('RAPHINHA'[i],0,0,18);c.restore()
    }
   }else c.fillText(name,384,93,218);
   c.font='900 244px Arial';c.fillText(String(asCaptain?11:kit.number??'★'),384,307,181);
  }
  c.shadowColor='transparent';c.shadowOffsetY=0;
  for(const x of [0,768]){
   c.beginPath();c.arc(x,195,44,0,pi*2);c.fill();
   c.save();c.translate(x,195);c.strokeStyle='#16213e';c.lineCap='round';c.lineWidth=6;
   for(let k=0;k<3;k++){const w=29-k*4,y=-13+k*13;c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(-2,y-9,w,y+5);c.stroke()}
   c.restore();
   if(crest.naturalWidth)c.drawImage(crest,x+39,71,60,58);
   c.fillStyle='#ffca5a';c.beginPath();c.moveTo(x-98,87);
   c.quadraticCurveTo(x-104,115,x-45,88);c.quadraticCurveTo(x-110,131,x-98,87);c.fill();
   c.fillStyle='#ffe197'
  }
  for(let x=0;x<768;x+=4){c.fillStyle='#fff1bb12';c.fillRect(x,0,1,384)}
  if(!asCaptain){c.fillStyle='#f7c05f';c.fillRect(0,368,768,5)}
  if(staff){
   c.fillStyle='#16253a';c.fillRect(0,0,768,384);c.fillStyle='#dbb676';
   c.fillRect(0,0,3,384);c.fillRect(765,0,3,384);
   c.font='bold 42px Arial';c.fillText('STAFF',384,130);
   c.font='bold 27px Arial';c.fillText(kit.surname||'1899',384,173,190);
   c.font='bold 39px Georgia';c.fillText('1899',690,109)
  }
  fabric.needsUpdate=true
 }
 dress(null);
 for(const s of [-1,1]){
  const hip=limb(body,s*.126,.85,0);legs.push(hip);
  disk(hip,pants,0,-.132,0,.111,.296,.123,12);
  disk(hip,trim,0,-.265,0,.114,.029,.114,12);
  disk(hip,skin,0,-.328,0,.084,.139,.106,14);
  const knee=limb(hip,0,-.381,0);knees.push(knee);
  ball(knee,skin,0,0,0,.083,.085,.085);
  disk(knee,sock,0,-.246,0,.061,.247,.092,14);
  ball(knee,sock,0,-.147,-.015,.09,.122,.085);
  disk(knee,trim,0,-.077,0,.093,.047,.095,12);
  const ankle=limb(knee,0,-.388,0);shoes.push(ankle);
  ball(ankle,sole,0,0,.061,.101,.079,.172);
  ball(ankle,ink,0,-.042,.061,.107,.041,.179);
  for(let n=0;n<3;n++)box(ankle,burgundy,0,.059,.06+n*.029,.135,.014,.013);
  const arm=limb(body,s*.287,1.316,0);arms.push(arm);
  const sleeve=s>0?sleeveR:sleeveL;
  arm.rotation.z=s*.147;disk(arm,sleeve,0,-.101,0,.096,.214,.116,12);
  disk(arm,skin,0,-.22,0,.084,.105,.089,12);
  ball(arm,sleeve,0,0,0,.118,.114,.121);
  disk(arm,cuffs,0,-.192,0,.098,.035,.103,12);
  const elbow=limb(arm,0,-.255,0);elbows.push(elbow);elbow.rotation.x=-.35;
  ball(elbow,skin,0,0,0,.077,.08,.081);
  if(!lite){
   ball(elbow,skin,0,-.066,.008,.078,.113,.079)
   ball(arm,sleeve,s*.032,-.038,0,.108,.117,.12)
   ball(ankle,sole,0,-.004,.16,.099,.06,.085)
   for(const d of [-1,1])tube(ankle,gold,[[.094*d,.007,-.035],[.102*d,.018,.039],[.094*d,.013,.115]],.007,6)
  }
  disk(elbow,skin,0,-.125,0,.054,.252,.082,12);
  const palm=limb(elbow,0,-.243,0);wrists.push(palm);
  ball(palm,skin,0,-.056,.004,.046,.078,.064);
  ball(palm,skin,-s*.032,-.048,.053,.029,.049,.025).rotation.x=-.29;
  if(lite)ball(palm,skin,-s*.01,-.112,0,.038,.048,.054);
  else for(let j=0;j<4;j++){
   const finger=ball(palm,skin,-s*.009,-.12+.009*Math.abs(j-1),.04-.026*j,.018,.05-.006*Math.abs(j-1),.016);
   finger.rotation.z=-s*.34
  }
  for(const piece of [disk(hip,pants,0,-.33,0,.105,.18,.11,18),
     ball(knee,pants,0,0,0,.105,.11,.107),disk(knee,pants,0,-.193,0,.09,.34,.109,18),
     disk(elbow,jersey,0,-.11,0,.078,.27,.101,18)]){
   piece.visible=false;tracksuit.push(piece)
  }
  ball(head,skin,s*.254,1.714,0,.055,.073,.051);
  ball(head,blush,s*.268,1.711,.035,.027,.04,.017);
  const eye=limb(head,s*.104,1.748,.24);eyes.push(eye);eye.rotation.y=s*.36;
  ball(eye,whites,0,0,0,.047,.029,.016);
  ball(eye,iris,-s*.004,.001,.012,.024,.028,.009);
  ball(eye,pupil,-s*.004,.003,.019,.015,.019,.006);
  ball(eye,shine,-.009,.012,.024,.006);
  tube(eye,hair,[[-.047,.001,0],[-.021,.025,.011],[.015,.028,.01],[.047,.003,0]],.0045,10);
  brows.push(tube(head,hair,[[s*.046,1.799,.265],[s*.115,1.812,.24],[s*.164,1.797,.203]],.009,10));
  ball(head,hair,s*.231,1.816,.061,.026,.076,.045);
  ball(arm,sleeve,s*.056,.002,.005,.066,.09,.089);
  if(!lite){
   // Piped shoulder seam, wrist tape and two-tone boot heels.
   tube(arm,cuffs,[[0,.092,.055],[s*.081,.076,0],[s*.115,-.045,-.008]],.012,6);
   if(s<0)disk(elbow,whites,0,-.211,0,.062,.041,.067,12);
   ball(ankle,heels[s>0?1:0],0,.005,-.061,.097,.064,.062);
   ball(ankle,gold,0,.001,-.12,.061,.022,.008)
  }
  disk(arm,gold,0,-.211,0,.099,.011,.1,12);

  const tail=limb(scarf,s*.105,1.46,-.265);tails.push(tail);
  const links=[];let link=tail;
  for(let j=0;j<6;j++){
   link=limb(link,0,j?-.072:0,0);links.push({link,x:0,v:0});
   box(link,j===5?gold:j%2?red:blue,0,-.036,0,.148,.078,.034)
  }
  tail.userData.links=links;
 }
 // Tailor each ring in local space. Preserve the jersey atlas seam and the back print.
 function garment(material,rows){
  const mesh=new T.CylinderGeometry(1,1,1,40,rows.length-1,true);
  const pos=mesh.attributes.position,uv=mesh.attributes.uv;
  rows.forEach(([height,width,depth,center,fold],i)=>{
   for(let j=0;j<=40;j++){
    const a=j*pi/20,k=i*41+j,f=1+fold*(Math.sin(a*8+i*.24)+.56*Math.cos(a*13));
    pos.setXYZ(k,width*Math.sin(a)*f,height,center+depth*Math.cos(a)*f);
    uv.setY(k,(height-rows.at(-1)[0])/(rows[0][0]-rows.at(-1)[0]))
   }
  });
  mesh.computeVertexNormals();put(body,mesh,material,0,0,0)
 }
 garment(pants,[[.94,.188,.13,0,0],[.84,.241,.157,-.008,.01],[.787,.233,.145,-.01,.012],[.774,.101,.084,0,0]]);
 garment(shirt,[[1.45,.126,.117,.004,0],[1.417,.221,.135,.002,0],[1.369,.302,.157,.004,.004],
 [1.296,.292,.182,.012,.004],[1.216,.266,.173,.009,.005],[1.143,.244,.154,.002,.008],
 [1.04,.214,.145,.001,.014],[.976,.219,.149,0,.018],[.934,.234,.158,0,.02],
 [.908,.223,.155,0,.013],[.886,.235,.16,0,.02],[.877,.207,.14,0,0]]);
 disk(body,skin,0,1.49,0,.114,.172,.12,20);
 disk(body,trim,0,1.448,0,.15,.042,.128,24);
 disk(scarf,red,0,1.452,0,.325,.128,.29,16);
 disk(scarf,gold,0,1.47,0,.321,.027,.321,16);
 portraitMesh({T,head,curls,crop,hair,skin,blush,put,ball,tube,lite});
 ball(hat,red,0,1.949,-.015,.305,.216,.299);
 disk(hat,blue,0,1.893,0,.315,.122,.314,26);
 disk(hat,gold,0,1.906,0,.319,.025,.319,26);
 ball(hat,gold,0,2.17,-.015,.086);
 for(let k=0;k<18;k++){
  const a=k*pi/9;
  ball(hat,k%2?blue:jersey,.302*Math.sin(a),1.883,.302*Math.cos(a),.016,.051,.016)
 }
 ball(hat,brass,0,1.898,.316,.048,.05,.012);
 ball(hat,red,0,1.898,.325,.031,.033,.008);
 tube(head,hair,[[-.072,1.639,.242],[-.032,1.629,.253],[.018,1.627,.255],[.059,1.635,.246],[.075,1.646,.241]],.0055,12);
 const contact=flat(person,ao,0,.025,0,1.36,1.1);contact.rotation.x=-pi/2;
 const cast=flat(scene,track(new T.MeshBasicMaterial({map:art.spot,transparent:true,color:0x060719,opacity:.58,depthWrite:false})),0,.023,0,1.18,2.28);cast.rotation.x=-pi/2;
 person.rotation.y=pi;
 const cursor=put(scene,new T.TorusGeometry(.21,.029,6,28),light,0,.037,0);cursor.rotation.x=pi/2;cursor.visible=false;
 const dust=track(new T.BufferGeometry()),points=[];
 for(let i=0;i<(lite?0:180);i++)points.push((art.random()-.5)*11,art.random()*6,art.random()*11-6);
 dust.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const flecks=new T.Points(dust,track(new T.PointsMaterial({map:art.spot,color:0xffdc98,transparent:true,depthWrite:false,size:.079,opacity:.75,blending:T.AdditiveBlending})));
 if(!lite)scene.add(flecks);
 const dusk=world?.outdoor&&world.phase==='night',sunset=world?.outdoor&&['gold','dawn'].includes(world.phase);
 if(dusk){
  sky.color.set(0x414775);scene.background=new T.Color(0x161931);
  // Keep the foreground legible in the pools of street light.
  for(const material of [shirt,hair,skin,jersey,burgundy,sleeveL,sleeveR]){
   material.emissive.set(0x221429);material.emissiveIntensity=.72
  }
 }
 else if(sunset)sky.color.set(0xffc8a3);
 scene.add(new T.HemisphereLight(dusk?0xa3c0ff:world?.outdoor?0xe4eeff:0xffedec,0xa59ac9,world?.outdoor?2:1.55));
 const sun=new T.DirectionalLight(world?.matchday?0xffd0a3:world?.outdoor?0xffefd6:0xffc486,dusk?.62:2.37);if(sunset)sun.color.set(0xffb370);sun.position.set(world?.phase==="dawn"?-5:2.75,sunset?3:6.1,-8.3);scene.add(sun);
 const fill=new T.DirectionalLight(dusk?0xffd0a7:0xcbe6ff,dusk?1.62:1.17);fill.position.set(-4,5,6);scene.add(fill);
 // Bake the room into one shared reflection probe; no additional passes while walking.
 if(!world&&!lite&&renderer){
  const env=track(new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}));
  const probe=new T.CubeCamera(.2,40,env);
  probe.position.set(0,2.7,.36);person.visible=cast.visible=false;
  probe.update(renderer,scene);
  person.visible=cast.visible=true;
  silver.onBeforeCompile=shader=>{
   shader.uniforms.hallMap={value:env.texture};
   shader.fragmentShader='uniform samplerCube hallMap;\n'+shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `vec3 reflected = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec3 room = textureCube(hallMap,reflected,1.35).rgb;
     outgoingLight = outgoingLight * .72 + sqrt(room) * .46;
     #include <opaque_fragment>`
   )
  };
  silver.needsUpdate=true
 }
 const lightPool=flat(scene,track(new T.MeshBasicMaterial({map:art.spot,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffad5b,opacity:.26})),0,.017,0,4.4,4.4);
 lightPool.rotation.x=-pi/2;
 const lantern=new T.PointLight(0xffb369,0,5.4,2);
 if(!lite){
  if(!world?.avenue)scene.add(lantern);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{near:.3,far:30,left:-9,right:9,bottom:-9,top:9});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.00025;
  track(sun.shadow);
  const shade=flat(scene,track(new T.ShadowMaterial({opacity:dusk?.2:.37,color:0x09051d,depthWrite:false})),0,.008,2,12.8,20);
  shade.rotation.x=-pi/2;shade.receiveShadow=true;
  body.traverse(o=>{if(o.isMesh)o.castShadow=true});
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  cast.material.opacity=.32
 }
 const stool=limb(person,0,0,-.042);stool.visible=false
 disk(stool,red,0,.455,0,.211,.061,.211,16)
 for(const x of [-.119,.119])for(const z of [-.119,.119])box(stool,gold,x,.22,z,.026,.44,.026)
 const handleProp=contactPose({T,person,body,arms,elbows,wrists,box,disk,ball,limb,ink,gold,red,blue,whites,light})
 const plant=world?.avenue?groundStep(T,body,legs,knees,shoes,world.height):null
 let stride=0,prevAmount=0,lightIndex=-1;
 let running=0
 const brake={x:0,v:0},pivot={x:0,v:0};let lastSpeed=0;
 const lean={x:0,v:0},hands=[{x:0,v:0},{x:0,v:0}];
 function breeze(time,dt,speed){
  for(const {buffer,base,uv,banner,panels} of cloth){
   for(const p of panels){
    const gust=time*1.68+p.phase;
    const wind=Math.sin(gust)*.07+Math.cos(gust*2.24)*.034;
    const proximity=Math.max(0,1-Math.hypot(person.position.x-base[3*p.first],person.position.z-base[3*p.first+2])/3.4);
    const sway=spring(p,wind+speed*proximity*.19,dt,29,5.6);
    for(let i=p.first;i<p.first+p.count;i++){
     const u=uv.getX(i),t=1-uv.getY(i),n=i*3;
     const wave=Math.sin(gust-4.7*t+u*.38);
     const offset=t*(sway+wave*.034);
     if(banner){
      if(p.count===4)continue;
      const tension=Math.sin(pi*t);
      buffer.setZ(i,base[n+2]+tension*(.097*Math.sin(u*19+t*2)+offset*1.34))
     }else buffer.setXYZ(i,base[n]+offset,base[n+1]+offset*offset*.42,base[n+2]+t*.055*wave)
    }
   }
   buffer.needsUpdate=true
  }
 }
 function step(moving,dt,time,amount,yaw,selected,focus,reduced,action){
  const targetRun=reduced?0:Math.max(0,Math.min(1,((world?.speed||0)-2.79)/1.18))
  running+=(targetRun-running)*(1-Math.exp(-dt*11))
  const last=stride;stride+=moving/(strideLength+.54*running);
  const phase=2*pi*stride,wave=Math.sin(phase),across=Math.cos(phase);
  // Yaw is the turn over this frame. Use angular velocity to prevent an exaggerated lean at 30 Hz.
  const turn=Math.max(-1,Math.min(1,yaw/Math.max(.001,dt*5)));
  const balance=spring(lean,turn*amount,dt,84,16);
  const cycle=gait(stride,amount,running);
  const airborne=running*.062*Math.pow(Math.cos((stride+.055)*2*pi),2)
  body.position.y=cycle.down+cycle.lift+.083-.85+airborne;
  const idleClock=time%23
  const adjust=lite||reduced||action?0:Math.max(0,1-Math.abs(idleClock-7.4)/1.05)**2*(1-amount)
  const greeting=world?.talk?.speaker&&!reduced?1:0
  const twist=world?.turnHint||0
  const inertia=spring(brake,reduced?0:Math.max(-1,Math.min(1,(amount-lastSpeed)/Math.max(.001,dt*6))),dt,92,17)
  lastSpeed=amount
  const lead=spring(pivot,reduced?0:turn,dt,110,18)
  body.rotation.x=.021*amount+.074*running+.046*inertia
  body.position.z=-.85*Math.sin(body.rotation.x)
  const rest=(lite||reduced)?0:1-amount,shift=rest*Math.sin(time*1.31);
  // Shift onto the planted leg. Compensate roll about the hip instead of the floor.
  const roll=-balance*.074-.023*wave*amount-.013*shift-.022*lead*(1-amount);
  body.position.x=-wave*.043*amount+.019*shift+.85*Math.sin(roll);
  body.rotation.y=(.101+.034*running)*Math.cos(phase-.22)*amount+.09*twist+.075*adjust+.13*lead;
  body.rotation.z=roll;
  body.scale.y=1+(lite||reduced?0:.003*Math.sin(time*2.67)*(1-amount));
  const poses=[cycle,gait(stride+.5,amount,running)]
  if(plant)plant(person.position,person.rotation.y,yaw,dt,amount,poses,airborne,reduced||lite)
  for(let j=0;j<2;j++){
   if(!plant){
    const pose=poses[j]
    legs[j].rotation.x=pose.hip;knees[j].rotation.x=pose.knee;shoes[j].rotation.x=pose.ankle
   }
   const side=j?1:-1;
   // Arms oppose the legs. The elbows trail the shoulders slightly.
   const armSwing=-side*((.36+.175*running)*across+.055*wave)*amount;
   arms[j].rotation.x=armSwing+.115*amount+side*shift*.052+.19*running-(j?.7:0)*adjust;
   arms[j].rotation.y=-side*(.035+.064*amount)+balance*.055+.065*lead;
   arms[j].rotation.z=side*(.135+(asCaptain?.055:0)+.058*amount+.021*rest*Math.cos(time*2.63));
   elbows[j].rotation.z=-side*(.074+.047*amount);
   const wrist=wrists[j]
   wrist.rotation.set(-.08+amount*side*.112*Math.sin(phase-.65)+.075*inertia,-side*((asCaptain?1.45:.18)+.09*amount),-side*.09);
   elbows[j].rotation.x=-.23-.64*running-(j?1.64:0)*adjust+spring(hands[j],-.235*amount+armSwing*.39,dt,165,21)-.044*rest*Math.sin(time*1.76+j);
   const tail=tails[j];tail.rotation.x=.18;
   let prior=0;
   tail.userData.links.forEach((piece,k)=>{
    const drag=amount*(.45+.13*Math.sin(stride*pi*2+j-.41*k))+(amount-prevAmount)*.8;
    const angle=spring(piece,Math.max(-.06,drag+prior*.24),dt,114-k*9,10);
    piece.link.rotation.x=angle-prior;piece.link.rotation.z=.025*balance;prior=angle
   })
  }
  prevAmount=amount;
  let i=selected;
  const distance=p=>Math.hypot(person.position.x-p.x,person.position.z-p.z);
  if(focus===0)for(let j=0;j<cups.length;j++)if(distance(cups[j])<distance(cups[i]))i=j;
  const c=cups[i],brightness=Math.max(focus,Math.min(1,Math.max(0,(3.25-distance(c))/1.9)));
  const near=world?.talk?.attention
  const art=world?.works?.find(p=>distance(p)<2.75)
  const watch=near||art||c
  const delta=Math.atan2(watch.x-person.position.x,watch.z-person.position.z)-person.rotation.y;
  const direction=Math.atan2(Math.sin(delta),Math.cos(delta));
  const attention=Math.max(0,1-distance(watch)/(near?7:5))*Math.max(0,Math.min(1,2.35-Math.abs(direction)));
  const idle=lite||reduced?0:1-amount;
  neck.rotation.y=spring(lookSide,Math.max(-.62,Math.min(.62,direction*attention+balance*.30+.36*twist-.072*across*amount+idle*.135*Math.sin(time*1.27))),dt,64,12);
  neck.rotation.x=spring(lookUp,(near?-.035:-.32)*attention+.16*adjust+.021*Math.sin(2*phase-.28)*amount+.034*idle*Math.sin(1.67*time),dt,72,14);
  neck.rotation.z=-.04*balance+.052*attention;
  stool.visible=false
  if(!reduced&&!lite){
   if(action?.done&&action.kind==='coffee'){
    const t=Math.min(1,action.t/.28,(1-action.t)/.28),sit=t*t*(3-2*t)
    stool.visible=true;stool.scale.setScalar(Math.min(1,3*sit))
    body.position.y-=.349*sit
    for(let j=0;j<2;j++){legs[j].rotation.x-=1.48*sit;knees[j].rotation.x+=1.48*sit}
   }
   const greet=world?.talk?.signal?.(world.talk.speaker)
   const nod=(greet?.hello||0)*.13+(greet?.reply||0)*.19
   neck.rotation.x+=nod+.13*(action?.kind==='door'?1:0)
   neck.rotation.y+=.12*twist
   if(greet?.hello&&!action){
    arms[1].rotation.z+=.81*greet.hello
    elbows[1].rotation.x-=1.84*greet.hello
    wrists[1].rotation.z+=.31*Math.sin(time*9)*greet.hello
   }
   handleProp(action)
  }
  const blink=lite||reduced?1:Math.min(1,Math.abs((time+1.8)%4.63-.094)*11+.056);
  if(asCaptain)captainModel.update(blink,amount,phase)
  for(const eye of eyes)eye.scale.y=blink;
  for(const [j,brow] of brows.entries())brow.position.y=.009*greeting+.005*(j?1:-1)*attention+.004*blink
  lightPool.position.set(c.x,(world?.height?.(c.z)??0)+.017,c.z);lightPool.material.opacity=world?.avenue?0:brightness*.43;
  lantern.position.set(c.x,(world?.height?.(c.z)??0)+3.86,c.z+.9);
  lantern.intensity=brightness*((dusk?8.6:5.8)+(reduced?0:.38*Math.sin(time*2.6)));
  cast.position.y=(world?.height?.(person.position.z+.44)??0)+.023;cast.position.x=person.position.x-.15;cast.position.z=person.position.z+.44;
  if(!lite){
   if(!reduced)breeze(time,dt,amount);
   if(moving||amount||Math.abs(yaw)>.0002||lightIndex!==i||focus>0||!person.visible)renderer.shadowMap.needsUpdate=true;
   lightIndex=i;
   if(!reduced){flecks.position.y=.16*Math.sin(time*.66);flecks.rotation.y=.025*Math.sin(time*.38)}
  }
  return Math.floor(last*2)!==Math.floor(stride*2)
 }
 function portrait(render,full){
  const joints=[body,...arms,...elbows,...wrists,...legs,...knees,...shoes]
  const prior=joints.map(o=>o.rotation.clone())
  const pose=neck.rotation.clone(),open=eyes[0].scale.y;
  try{
   neck.rotation.set(asCaptain?-.115:-.073,asCaptain?.06:.14,asCaptain?.085:-.05)
   if(asCaptain){
    for(const o of joints)o.rotation.set(0,0,0)
    for(const [i,s] of [-1,1].entries()){
     arms[i].rotation.set(-.11,s*.07,s*(full?.63:.23))
     elbows[i].rotation.set(-.52,-s*.22,s*.39)
     wrists[i].rotation.set(.12,s*.22,s*.21)
     legs[i].rotation.z=s*.167
    }
   }
   if(asCaptain)captainModel.update(1,0,0)
   for(const eye of eyes)eye.scale.y=1;
   render()
  }finally{
   joints.forEach((o,i)=>o.rotation.copy(prior[i]))
   neck.rotation.copy(pose);
   for(const eye of eyes)eye.scale.y=open
  }
 }
 return {person,cursor,targets,stamps,step,dress,customize,portrait,isCaptain:()=>asCaptain,visible(show){person.visible=cast.visible=show}}
}

