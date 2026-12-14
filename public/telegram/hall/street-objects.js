// Only the player's street decor is persisted. Camera, sound and movement are ephemeral.
export function streetObjects(tools,stations,{profile,fixture,headline,onAction}){
 const {T,scene,root,group,shadow,box,flat,ball,disk,arch,tube,paint,lit,ink,iron,azure,ivory,wine,gold,brass,light,wood,track}=tools
 const {sign,mosaic}=paint
 const key='bv:avenue:1:'+profile
 const values=stations.map((_,i)=>i===3?1:0)
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(saved))values.forEach((_,i)=>{if(i!==7&&[0,1].includes(saved[i]))values[i]=saved[i]})
 }catch{}
 const levels=values.slice(),changes=[],hits=[]
 const heights=[1.47,3.7,3.04,3.23,2.51,2.42,2.39,1.84]
 const pi=Math.PI,water=lit(0x75dcfc),active=lit(0x61ffd0)
 let current=-1,lastTime=0,focus=-1,blend=0
 const marker=group(scene,0,0,0)
 box(marker,light,0,0,0,.19,.19,.19).rotation.z=pi/4
 const halo=arch(marker,brass,0,0,0,.22,.023,2*pi)
 for(const [i,p] of stations.entries()){
  const y=tools.height(p.z),g=group(root,p.x,y,p.z,-p.side*.26)
  const actor=group(scene,p.x,y,p.z,g.rotation.y)

  tools.watch(g,actor)
  const base=tools.fixed(group(g,0,0,0))
  if(i===0||i===5){
   box(base,iron,0,.12,0,1.62,.24,.63)
   box(base,brass,0,.255,0,1.64,.04,.65)
  }
  if(i===4){
   disk(base,iron,0,.09,0,.58,.18,.54,12)
   disk(base,brass,0,.19,0,.53,.04,.46,12)
  }
  const h=heights[i],hit=new T.Mesh(track(new T.BoxGeometry(1.55,h+.7,1.23)),ink)
  hit.position.set(p.x,y+(h+.7)/2,p.z);hit.updateMatrixWorld();hit.userData.owner=g;hits.push(hit)
  shadow(g,0,0,2.42,1.8)
  if(i===0){
   // Rotating entrance barrier, with the match on the stadium's main display.
   box(g,iron,-.42,.68,0,.52,1.36,.61)
   box(g,brass,-.42,1.38,0,.58,.08,.63)
   const strip=box(actor,active,-.42,1.16,.32,.31,.1,.05)
   const axle=group(actor,-.16,.84,0)
   disk(axle,brass,0,0,0,.15,.22).rotation.z=pi/2
   for(let j=0;j<3;j++){
    const arm=group(axle,0,0,0);arm.rotation.x=j*pi*2/3
    box(arm,ivory,.4,.22,0,.92,.07,.07).rotation.z=.5
   }
   changes.push(t=>{axle.rotation.x=t*pi*2/3;strip.material=t>.5?active:wine})
  }else if(i===1){
   disk(base,iron,0,.19,0,.49,.38,.35,8);disk(g,brass,0,2,0,.053,3.53)
   ball(g,brass,0,3.83,0,.12)
   const flag=group(actor,0,0,0)
   for(let j=0;j<5;j++)box(flag,j%2?wine:azure,-.71,.38-.19*j,0,1.4,.195,.044)
   box(flag,gold,-1.4,0,0,.042,.96,.054)
   changes.push((t,time)=>{flag.position.y=1.4+1.77*t;flag.rotation.y=.17*Math.sin(time*2.7)})
  }else if(i===2){
   disk(base,iron,0,.18,0,.84,.36,.74,12);disk(base,brass,0,.38,0,.72,.11,.78,12)
   disk(base,water,0,.446,0,.68,.04,.68,16)
   disk(g,iron,0,1.08,0,.26,1.43,.15,8)
   for(const y of [.65,1.5,1.75,2.09])disk(g,brass,0,y,0,.25,.08,.27,10)
   disk(g,iron,0,2.1,0,.09,1.24,.065)
   disk(g,light,0,2.74,0,.15,.46,.24,6);disk(g,iron,0,3.06,0,.34,.22,.025,6)
   const jets=group(actor,0,.46,0)
   for(let j=0;j<4;j++){
    const a=j*pi/2
    const spout=group(g,0,1.37,0,a)
    ball(spout,brass,0,0,.25,.09,.1,.14)
    tube(group(jets,0,0,0,a),water,[[0,.89,.34],[0,.89,.43],[0,.66,.54],[0,0,.61]],.029,10)
    ball(jets,water,Math.sin(a)*.61,.033,Math.cos(a)*.61,.08,.05,.08)
   }
   changes.push((t,time)=>{jets.visible=t>.02;jets.scale.y=t*(1+.024*Math.sin(10*time))})
  }else if(i===3){
   disk(base,iron,0,.3,0,.42,.6,.23,8);disk(g,iron,0,1.62,0,.104,2.41,.068,8)
   box(g,iron,0,2.53,0,1.23,.092,.1)
   const lamps=[]
   for(let j=-1;j<=1;j++){
    const x=j*.54,y=j?2.8:3.13
    disk(g,brass,x,y-.3,0,.095,.18,.21,6)
    lamps.push(disk(actor,light,x,y,0,.17,.46,.26,6))
    disk(g,iron,x,y+.32,0,.33,.21,.033,6)
   }
   const pool=flat(g,track(new T.MeshBasicMaterial({map:tools.art.spot,color:0xffb640,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),0,.02,0,5.35,4.65)
   pool.rotation.x=-pi/2
   changes.push(t=>{lamps.forEach(o=>o.material=t>.36?light:ink);pool.material.opacity=t*.68})
  }else if(i===4){
   disk(g,iron,0,.46,0,.09,.92);disk(g,wood,0,.95,0,.62,.11)
   disk(g,brass,0,1.47,0,.039,2.68)
   for(const x of [-.34,.34]){
    disk(g,ivory,x,1.12,.19,.073,.2,.098,12)
    disk(g,wood,x,1.22,.19,.083,.012)
   }
   const shade=group(actor,0,2.71,0)
   for(let k=0;k<10;k++){
    const wedge=disk(shade,k%2?ivory:wine,0,-.27,0,1,.54,.03,10)
    wedge.geometry.setDrawRange(k*6,6)
    // Alternate triangular fabric panels around the cone.
   }
   disk(shade,brass,0,.015,0,.093,.15,.065)
   changes.push(t=>{const r=.21+.97*t;shade.scale.set(r,1.86-.86*t,r)})
  }else if(i===5){
   for(const s of [-1,1])disk(g,iron,s*.69,1.14,0,.052,2.28)
   box(g,brass,0,2.31,0,1.6,.11,.21)
   const page=group(actor,0,1.38,0)
   for(const [j,[top,bottom]] of [['DIARI 1899','BARCELONA'],[headline||'BARÇA',fixture||'1899']].entries()){
    const face=group(page,0,0,0,j*pi)
    box(face,ivory,0,0,.047,1.22,1.65,.09)
    flat(face,sign(top,j?'#841231':'#172843','#fff1cc',bottom),0,.46,.102,1.18,.53)
    flat(face,j?mosaic:paint.horizon,0,-.15,.101,1.1,.57)
    for(let n=0;n<3;n++)box(face,ink,0,-.53-.08*n,.102,1.02,.03,.01)
   }
   changes.push(t=>page.rotation.y=t*pi)
  }else if(i===6){
   disk(base,mosaic,0,.24,0,.55,.48,.468,8);disk(g,mosaic,0,.71,0,.468,.46,.39,8)
   const wheel=group(actor,0,1.62,0)
   disk(wheel,brass,0,0,0,.76,.18,.76).rotation.x=pi/2
   disk(wheel,mosaic,0,0,.05,.694,.18,.694).rotation.x=pi/2
   for(let k=0;k<8;k++){
    const ray=group(wheel,0,0,.16);ray.rotation.z=k*pi/4
    box(ray,k%2?wine:azure,0,.33,0,.13,.56,.04)
   }
   ball(wheel,brass,0,0,.19,.17)
   changes.push(t=>wheel.rotation.z=pi*1.25*t)
  }else{
   disk(g,iron,0,.71,0,.17,1.42,.097);disk(base,brass,0,.096,0,.48,.19,.42)
   const telescope=group(actor,0,1.49,0)
   for(const x of [-.16,.16]){
    disk(telescope,brass,x,0,0,.19,.93,.11,12).rotation.x=pi/2
    disk(telescope,ink,x,0,.48,.09,.13,.09,10).rotation.x=pi/2
   }
   changes.push(t=>{telescope.rotation.x=.44*t;telescope.rotation.y=-.4*t;tools.view.pan=t})
  }
 }
 return {
  pick(ray,pos){
   const hit=ray.intersectObjects(hits,false)[0]
   if(!hit||tools.view.sight.alpha(hit.object.userData.owner)<.48||Math.abs(pos.z-hit.object.position.z)>8)return -1
   return hits.indexOf(hit.object)
  },
  activate(i){
   focus=i
   values[i]=1-values[i]
   try{localStorage.setItem(key,JSON.stringify(values))}catch{}
   onAction?.(i,values[i])
  },
  update(pos,time,motion,row,zone){
   if(focus>=0&&row!==focus)focus=-1
   if(row!==current){current=row;const p=stations[row];marker.position.set(p.x,tools.height(p.z)+heights[row]+.59,p.z)}
   if(Math.hypot(pos.x-stations[7].x,pos.z-stations[7].z)>1.6&&values[7]){
    values[7]=0;onAction?.(7,0,true)
   }
   if(focus>=0&&Math.hypot(pos.x-stations[focus].x,pos.z-stations[focus].z)>1.57)focus=-1
   const inspecting=focus>=0&&focus!==7
   const d=Math.abs(pos.z-stations[row].z)
   const r=Math.hypot(pos.x-stations[row].x,pos.z-stations[row].z)
   const size=Math.min(1,Math.max(0,(pos.z-stations[row].z+1.26)*.83),Math.max(0,(5.22-d)*1.06),Math.max(0,(7.3-r)*.55))
   marker.scale.setScalar(size)
   marker.visible=focus!==row&&zone==="main"&&size>0
   const advance=motion?Math.min(.15,(time-lastTime)*1.85):1;lastTime=time
   blend=motion?Math.min(1,Math.max(0,blend+(inspecting?advance:-advance))):0
   tools.view.zoom=blend*blend*(3-2*blend)
   halo.rotation.y=motion?time*1.72:0
   for(let i=0;i<8;i++){
    levels[i]+=Math.sign(values[i]-levels[i])*Math.min(Math.abs(values[i]-levels[i]),advance)
    const t=levels[i]
    changes[i](t*t*(3-2*t),motion?time:0)
   }
  },values
 }
}
