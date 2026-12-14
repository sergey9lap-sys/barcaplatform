import * as T from './three-170.js';
import {build} from './scenery.js?v=16';
import {cups as museum,createRoutes,approach,dist} from './route.mjs?v=10';
export function start(canvas,{lite,open,passage,leave,failed,initial,footstep,kit,look,world,restore,meet}){
 const cups=world?.spots||museum;
 const {bound,route,slide}=world?.routes||createRoutes([...cups,...(world?.obstacles||[])]);
 const level=z=>world?.height?.(z)??0;
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
 if(!context)throw Error('WebGL2 unavailable');
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'low-power'});

 const pool=new Set(),track=o=>{pool.add(o);return o};
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.15,50);
 scene.background=new T.Color(0x12162c);
 let objects;
 try{objects=build(scene,lite,track,renderer,world)}catch(e){for(const item of pool)item.dispose();renderer.dispose();throw e}
 const {person,cursor,stamps,targets,step}=objects;
 let pace=0,heading=person.rotation.y;
 objects.dress(kit);objects.customize(look);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let detail=0,focus=0,goal=0,featured=0,turn=0,spin=null,inspect=false;
 const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0);
 const pos=person.position;
 pos.set(restore?.x??world?.entry?.x??0,0,restore?.z??world?.entry?.z??5.58);
 pos.y=level(pos.z);
 if(restore)person.rotation.y=restore.yaw;
 let passageTime=-1,point=null,entering=null;
 if(world?.avenue)canvas.style.opacity='';
 if(world?.phase==='night'&&world.outdoor&&!world.avenue)scene.fog=new T.FogExp2(0x151b33,.018);
 let path=[],target=null,entered=null,move=null,down=null,locked=false;
 let t0=performance.now(),clock=0,amount=0,frame=0,dirty=true;
 let gallery=0,wall=0,cabinet=false,print=false;
 if(world)world.invalidate=()=>{dirty=true};
 const key=new Set(),controller=new AbortController(),signal=controller.signal;
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
 function view(){
  const a=cam.aspect,margin=Math.max(0,Math.min(1,(1.17-a)*2.7));
  cam.position.set(pos.x*.46*margin,8.62,15.25+(pos.z-5.5)*.24);
  cam.rotation.x=-.448;
  if(world?.camera){const [dx,y,z,tilt,yaw]=world.camera;cam.position.x+=dx;cam.position.y=y;cam.position.z+=z;cam.rotation.order="YXZ";cam.rotation.y=yaw;cam.rotation.x=tilt}
  cam.fov=Math.max(44,Math.min(70,2*Math.atan(.351/Math.min(a,.8))*180/Math.PI));
  cam.clearViewOffset();
  if(focus>0){
   const p=cups[featured],s=featured?1:1.16;
   const t=focus*focus*(3-2*focus),angle=-Math.sign(p.x)*.26+turn;
   const horizontal=canvas.clientHeight<470&&a>1;
   const base=horizontal ? .475 : .617;
   const fov=2*Math.atan(Math.max(base+(.305-base)*detail,.305/a))*180/Math.PI;
   cam.position.lerp(new T.Vector3(p.x+Math.sin(angle)*4*s,(3.14-detail*.21)*s,p.z+Math.cos(angle)*4*s),t);
   cam.rotation.order='YXZ';cam.rotation.y=angle*t;
   cam.rotation.x+=(-(.187-.038*detail)-cam.rotation.x)*t;
   cam.fov+=(fov-cam.fov)*t;
   if(detail<1){
    const offset=(1-detail)*t;
    cam.setViewOffset(a,1,horizontal ? .25*a*offset : 0,horizontal ? 0 : .243*offset,a,1)
   }
  }else if(!world?.camera)cam.rotation.y=0;
  if(gallery){
   const t=gallery*gallery*(3-2*gallery);
   const p=cups[1],angle=cabinet?p.yaw:0;
   cam.position.lerp(cabinet?new T.Vector3(p.x+Math.sin(angle)*3.92,1.74,p.z+Math.cos(angle)*3.92):new T.Vector3(print?3.84:0,7.92,-1.19),t);
   cam.rotation.x*=1-t;cam.rotation.y+=(angle-cam.rotation.y)*t;
   cam.fov+=(2*Math.atan(Math.max(cabinet?.495:.365,.36/a))*180/Math.PI-cam.fov)*t
  }
  if(cabinet&&gallery===1&&!canvas.hasAttribute('data-shelf'))canvas.setAttribute('data-shelf','');
  objects.visible(focus<.48&&gallery<.5);
  if(world?.avenue){
   const t=world.pan||0,z=world.zoom||0;
   const w=Math.max(0,Math.min(3,(.56-a)*12))
   // A fixed tracking rig avoids a dolly and pitch change at every crossing.
   const base=(level(pos.z-1)+2*pos.y+level(pos.z+1))/4
   cam.position.set(pos.x*(1-t)+world.centreAt(7)*t,base+3.69+2.18*t-1.07*z,pos.z+(7.87+w-2.42*z)*(1-t)-1.15*t);
   cam.rotation.set(-.185-.011*t,0,0);
   const door=cups[entering?.i??target];
   if(door&&!reduced.matches&&!lite){
    const k=Math.max(0,Math.min(1,(2.95-dist(door,pos))/1.91)),push=k*k*(3-2*k);
    cam.position.x+=Math.sign(door.angle)*.69*push;
    cam.position.z-=push*(.34+1.12*(entering?.progress||0));
    cam.rotation.y=Math.sign(door.angle)*.135*push;
   }
   cam.fov=Math.max(51,Math.min(83,2*Math.atan(.529/a)*180/Math.PI))*(1-.085*t)
  }
  if(point&&world?.pitch){
   cam.position.set(...point);cam.lookAt(-.7,1.57,-4.14);cam.fov=77;objects.visible(false)
  }
  cam.updateProjectionMatrix();cam.updateMatrixWorld();world?.sight?.update(pos,cam.position)
 }
 function resize(){
  const {width,height}=canvas.getBoundingClientRect();if(!width||!height)return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,lite?1:1.8,Math.sqrt((lite?380000:1240000)/(width*height))));
  renderer.setSize(width,height,false);cam.aspect=width/height;view();dirty=true
 }
 function cancel(){world?.guide?.reset();path=[];target=null;cursor.visible=false}
 function stop(){cancel();key.clear();down=null;move=null}
 function stroll(dir){
  if(!world?.avenue||locked)return;
  if(dir<0&&world.rowAt(pos.z)===7){waypoint('camp');return}
  if(dir>0&&pos.z<=world.gate.z){walkTo(world.rowEntry(7));return}
  const row=Math.max(0,Math.min(7,world.rowAt(pos.z)-dir));
  walkTo(world.rowEntry(row))
 }
 function walkTo(end){
  if(locked||!end)return;
  stop();path=route(pos,end);dirty=true;
  if(path.length){cursor.position.set(end.x,level(end.z)+.035,end.z);cursor.visible=true}
 }
 function waypoint(k){
  if(world?.avenue)walkTo(world.stops[k])
 }
 function interact(i){
  const p=world?.stations?.[i];if(!p||locked)return;
  const end=approach(p,i);
  stop();entered=null;leave?.();dirty=true;
  if(dist(pos,end)<.04){visit(cups.length+i);return}
  path=route(pos,end);if(!path.length)return;
  target=cups.length+i;cursor.position.set(end.x,level(end.z)+.035,end.z);cursor.visible=true
 }
 function art(i){
  const end=world?.artStops?.[i];
  if(!end||locked)return;
  stop();entered=null;leave?.();dirty=true;
  if(dist(pos,world.works[i])<2.95){visit(-2-i);return}
  walkTo(end);if(path.length)target=-2-i
 }
 function go(i){
  if(locked||!cups[i])return;
  const end=approach(cups[i],i);
  if(world?.avenue&&dist(pos,end)<.06){visit(i);return}
  stop();path=route(pos,end);target=i;entered=null;leave?.();
  cursor.position.set(end.x,level(end.z)+.035,end.z);cursor.visible=true;dirty=true
 }
 function tunnel(){
  if((!world?.tunnel&&!world?.exitPitch)||locked)return;
  if(world?.exitPitch){stop();if(reduced.matches||lite){passage?.();return}passageTime=0;dirty=true;return}
  stop();leave?.();
  if(lite||reduced.matches){passage?.();return}
  path=route(pos,{x:-1.25,z:-6.24});target=-1;entered=null;dirty=true;
  if(!path.length)visit(-1)
 }
 function tap(x,y){
  const rect=canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),cam);
  if(world?.host&&ray.intersectObject(world.host,false).length){stop();meet?.();return}
  if(world?.pan>.5){interact(7);return}
  if(world?.touch){
   const hit=world.touch(ray,pos,cam,rect,{x:x-rect.left,y:y-rect.top})
   if(hit.door!=null){go(hit.door);return}
   if(hit.art!=null){art(hit.art);return}
   if(hit.station!=null){interact(hit.station);return}
   if(!hit.path.length)return
   const end=hit.path.at(-1)
   cancel();path=hit.path;dirty=true
   cursor.position.set(end.x,level(end.z)+.035,end.z);cursor.visible=true
   return
  }
  const station=world?.pick?.(ray,pos)??-1;
  if(station>=0){interact(station);return}
  const pick=ray.intersectObjects(targets,false)[0];
  if(pick){go(targets.indexOf(pick.object));return}
  const v=world?.groundPoint?world.groundPoint(ray):ray.ray.intersectPlane(ground,new T.Vector3());if(v&&world?.tunnel&&v.z< -6.3&&Math.abs(v.x+1.25)<1.3){tunnel();return}
  if(!v||v.z<(world?.avenue?pos.z-16:-7.25))return;
  const dest=bound(v);if(world?.avenue&&!world.routes.legal(dest)&&!cups.some(p=>dist(p,dest)<p.r))return;
  const i=cups.findIndex(p=>dist(p,dest)<p.r);
  if(i>=0){go(i);return}
  cancel();path=route(pos,dest);if(!path.length)return;cursor.position.set(dest.x,level(dest.z)+.035,dest.z);cursor.visible=true;dirty=true;
 }
 const keys={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0],KeyW:[0,-1],KeyS:[0,1],KeyD:[1,0],KeyA:[-1,0]};
 on(window,'keydown',e=>{if(inspect&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){
    e.preventDefault();turn=Math.max(-1.2,Math.min(1.2,turn+(e.code==='ArrowLeft'?-.16:.16)));dirty=true;return
   }
   if(!locked&&keys[e.code]){e.preventDefault();if(key.has(e.code))return;key.add(e.code);cancel();dirty=true}});
 on(window,'keyup',e=>key.delete(e.code));
 on(canvas,'pointerdown',e=>{
  if(inspect&&e.isPrimary){spin={x:e.clientX,angle:turn};canvas.setPointerCapture(e.pointerId);return}
  if(locked||!e.isPrimary||e.button!==0)return;canvas.setPointerCapture(e.pointerId);
  down={x:e.clientX,y:e.clientY,id:e.pointerId};move=null;if(!world?.avenue)cancel();dirty=true
 });
 on(canvas,'pointermove',e=>{
  if(spin&&inspect){turn=Math.max(-1.2,Math.min(1.2,spin.angle+(spin.x-e.clientX)*.009));dirty=true;return}
  if(!down||down.id!==e.pointerId)return;
  const x=e.clientX-down.x,z=e.clientY-down.y,n=Math.hypot(x,z);
  const threshold=world?.avenue&&e.pointerType==='touch'?14:9
  if(n>threshold&&!move&&world?.avenue)cancel()
  if(n>threshold||move)move=n>threshold?{x:x/Math.max(n,38),z:z/Math.max(n,38)}:{x:0,z:0}
 });
 on(canvas,'pointerup',e=>{
  spin=null;if(down?.id!==e.pointerId)return;
  if(!move&&!locked)tap(e.clientX,e.clientY);down=null;move=null
 });
 on(canvas,'pointercancel',()=>{spin=null;stop()});
 on(window,'blur',()=>{key.clear();move=null;down=null});
 on(document,'visibilitychange',()=>{if(document.hidden){key.clear();move=null;down=null}else dirty=true});
 on(canvas,'webglcontextlost',e=>{e.preventDefault();failed()});
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 function visit(i,explicit=true){
  if(i===-1){locked=true;stop();passageTime=0;dirty=true;return}
  if(world?.avenue&&i<=-2){
   stop();locked=true;dirty=true;heading=Math.PI;world.onArt?.(-2-i);return
  }
  if(world?.avenue&&i>=cups.length){
   const index=i-cups.length,p=world.stations[index];stop();dirty=true;
   heading=Math.atan2(p.x-pos.x,p.z-pos.z);world.activate(index);return
  }
  featured=entered=i;goal=world?0:1;turn=0;locked=true;stop();const c=cups[i];
  heading=Math.atan2(c.x-pos.x,c.z-pos.z);dirty=true;
  if(world?.avenue&&explicit&&!lite&&!reduced.matches){
   entering={i,progress:0};leave?.();world.onDoor?.(i);return
  }
  open(i,explicit)
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  if(document.hidden||now-t0<(lite?31:15))return;
  if(gallery!==wall||focus!==goal||detail!==Number(inspect))dirty=true;
  if(!entering&&passageTime<0&&((locked&&!inspect)||lite||reduced.matches)&&!dirty&&!amount&&!path.length&&!move&&!key.size){t0=now;return}
  if(!entering&&!dirty&&!amount&&!path.length&&!key.size&&!move&&now-t0<58)return;
  const dt=Math.min(.065,(now-t0)/1000);t0=now;clock+=dt;
  if(passageTime>=0){
   const old=passageTime;passageTime+=dt;
   if(Math.floor(old*3)!==Math.floor(passageTime*3))footstep(false);
   const a=Math.min(1,passageTime/.62),b=a*a*(3-2*a),walk=Math.max(0,passageTime-.62);
   view();
   cam.position.lerp(new T.Vector3(world?.exitPitch?0:-1.25,1.72+Math.sin(18*walk)*.031,(world?.exitPitch?4.54:-6.35)-walk*4.6),b);
   cam.rotation.x*=1-b;cam.rotation.y*=1-b;cam.fov+=(68-cam.fov)*b;
   objects.visible(a<.84);cam.updateProjectionMatrix();renderer.render(scene,cam);
   if(walk>1.94){passageTime=-1;passage?.()}
   return
  }
  const prev=pos.clone();let dx=move?.x||0,dz=move?.z||0;
  for(const k of key){dx+=keys[k][0];dz+=keys[k][1]}
  if(!dx&&!dz)world?.guide?.reset();
  const remaining=path.length===1?dist(path[0],pos):Infinity;
  const desired=locked?0:path.length?Math.min(2.74,Math.sqrt(13*remaining)+.17):dx||dz?2.35:0;
  pace+=(desired-pace)*(1-Math.exp(-dt*(desired<pace?16:9)));
  // Slow on a sharp reverse instead of walking backwards through the turn.
  const intended=dx||dz?Math.atan2(dx,dz):path.length?Math.atan2(path[0].x-pos.x,path[0].z-pos.z):heading;
  const turnFactor=world?.guide?.guiding?1:.16+.84*Math.max(0,Math.cos(intended-person.rotation.y));
  const speed=pace*dt*turnFactor;
  if(!locked&&(dx||dz)){
   const length=Math.max(1,Math.hypot(dx,dz)),p=(world?.guide?.step||slide)(pos,dx/length*speed,dz/length*speed);
   pos.set(p.x,0,p.z)
  }else if(!locked&&path.length){
   const next=path[0],n=dist(next,pos),f=Math.min(1,speed/(n||1));
   pos.x+=(next.x-pos.x)*f;pos.z+=(next.z-pos.z)*f;
   if(n<=speed){path.shift();if(!path.length){cursor.visible=false;if(target!==null)visit(target)}}
  }
  pos.y=level(pos.z);
  const distance=Math.hypot(dist(prev,pos),pos.y-prev.y);
  if(distance>.0001&&!locked){
   if(!world?.avenue||path.length||dx||dz)heading=Math.atan2(pos.x-prev.x,pos.z-prev.z);
   if(entered!==null&&dist(cups[entered],pos)>cups[entered].r+.85){entered=null;leave?.()}
   if(target===null&&entered===null){
    const k=cups.findIndex(p=>dist(pos,p)<p.r+(world?.avenue ? .68:.27));
    if(k!==-1){
     // Walking past a shop may suggest it but must not cancel a route.
     if(world?.avenue){entered=k;open(k,false)}
     else visit(k,false)
    }
   }
  }
  const angle=heading-person.rotation.y;
  const yaw=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*13));
  person.rotation.y+=yaw;
  amount+=(Math.min(1,distance/(dt*1.82||1))-amount)*(1-Math.exp(-dt*17));if(amount<.006)amount=0;
  if(step(distance,dt,clock,amount,yaw,featured,focus,reduced.matches))footstep(world?world.outdoor:Math.abs(pos.x)<1.57&&Math.hypot(pos.x,pos.z-.1)>2.62,pos.z);
  if(detail!==Number(inspect))detail=lite||reduced.matches?Number(inspect):Math.max(0,Math.min(1,detail+dt*(inspect?3.6:-3.6)));
  if(gallery!==wall)gallery=lite||reduced.matches?wall:gallery+Math.sign(wall-gallery)*Math.min(Math.abs(wall-gallery),dt*1.42);
  if(focus!==goal)focus=lite||reduced.matches?goal:focus+Math.sign(goal-focus)*Math.min(Math.abs(goal-focus),dt*2.12);
  if(entering){
   const u=entering.progress=Math.min(1,entering.progress+dt/.72);
   world.door(entering.i,u*u*(3-2*u));
   canvas.style.opacity=String(1-.86*Math.max(0,(u-.68)/.32))
  }
  world?.ambient?.(pos,target,clock,!reduced.matches&&!lite);
  world?.trace?.(pos,path);
  view();renderer.render(scene,cam);dirty=false
  if(entering?.progress===1){
   const {i}=entering;entering=null;open(i,true)
  }
 }
 function mark(items){stamps.forEach((o,i)=>o.visible=items.includes(cups[i].year));dirty=true}
 mark(initial);resize();tick(t0+20);
 function photo(){
  const souvenir=document.createElement('canvas');souvenir.width=960;souvenir.height=590;
  const lens=new T.PerspectiveCamera(44,960/590,.15,50);
  lens.position.set(0,8.62,15.25);lens.rotation.x=-.445;
  try{
   objects.visible(true);renderer.setPixelRatio(1);renderer.setSize(960,590,false);renderer.render(scene,lens);
   souvenir.getContext('2d').drawImage(canvas,0,0)
  }finally{resize();renderer.render(scene,cam)}
  return souvenir
 }
 // One square exposure per appearance change. Share WebGL, geometry and textures.
 const studio=new T.Scene(),lens=new T.PerspectiveCamera(34,1,.12,6);
 studio.background=new T.Color(0x243759);
 lens.position.set(0,1.74,2.19);lens.lookAt(0,1.65,0);
 const keyLight=new T.DirectionalLight(0xffe1bd,2.05),rim=new T.DirectionalLight(0xffcf95,3.3);
 keyLight.position.set(2,3,4);rim.position.set(-2,2,-3);
 studio.add(keyLight,rim,new T.HemisphereLight(0xfff7ee,0xe2b6c4,1.83));
 function portrait(target){
  const saved=pos.clone(),angle=person.rotation.clone(),shown=person.visible;
  const viewport=renderer.getViewport(new T.Vector4());
  const side=Math.min(viewport.z,viewport.w,320/renderer.getPixelRatio());
  const count=Math.round(side*renderer.getPixelRatio());
  if(!count)return;
  try{
   studio.add(person);pos.set(0,0,0);person.rotation.set(0,.23,0);person.visible=true;
   renderer.setViewport(0,0,side,side);
   objects.portrait(()=>renderer.render(studio,lens));
   target.getContext('2d').drawImage(canvas,0,canvas.height-count,count,count,0,0,target.width,target.height)
  }finally{
   scene.add(person);pos.copy(saved);person.rotation.copy(angle);person.visible=shown;
   renderer.setViewport(viewport);renderer.render(scene,cam);dirty=true
  }
 }
 return {art,waypoint,interact,stroll,vantage(i){point=[[0,1.75,5.6],[3.18,1.75,2.49],[-3.73,2.08,-1.4]][i]||null;dirty=true},turnTicket:t=>world?.turnTicket?.(t),position:()=>({x:pos.x,z:pos.z,yaw:person.rotation.y}),go,tunnel,mark,photo,portrait,gallery(on,shelf,showPrint){canvas.removeAttribute('data-shelf');stop();if(on){cabinet=shelf;print=showPrint;}wall=Number(on);locked=on;dirty=true},customize(look){objects.customize(look);dirty=true},dress(kit){objects.dress(kit);dirty=true},inspect(value){inspect=value;spin=null;turn=0;dirty=true},resume(){if(entering)return;point=null;goal=0;inspect=false;spin=null;locked=false;dirty=true},pause(){if(entering){world.door(entering.i,0);entering=null;canvas.style.opacity=''}goal=0;inspect=false;spin=null;locked=true;stop();dirty=true},dispose(){cancelAnimationFrame(frame);observer.disconnect();controller.abort();for(const item of pool)item.dispose();scene.clear();renderer.dispose();renderer.forceContextLoss()}}
}
