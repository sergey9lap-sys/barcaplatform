// The physical threshold, hit planes and walk target share one local frame.
export const panels=[
 {y:2.83,z:.145,w:2.21,h:.63,sign:true},
 {y:1.26,z:.09,w:1.94,h:2.56,sign:false}
]
export function doorstep(i,x,z){
 return {x:x+(i%2?1:-1)*3.55,z,r:.68,angle:i%2?-.73:.73}
}
export function jambs(p){
 const c=Math.cos(p.angle),s=Math.sin(p.angle)
 return [[-.91,0,.54],[.91,0,.54],[0,-.85,.99],[Math.sign(s)*.86,-.93,.6]]
  .map(([u,v,r])=>({x:p.x+c*u+s*v,z:p.z-s*u+c*v,r}))
}
export function frontages(t,spots,entrance){
 const {scene,root,watch,group,height,box,flat,sign,brass,cream,iron,ink,wood,azure,wine,ivory,light,glass,lit,track,amber}=t
 const doors=[],colours=[azure,wood,iron,wine]
 const warmth=lit(0xffcb72),windowLight=track(light.clone())
 for(const [i,p] of spots.entries()){
  const q=i>>2,side=i%2?1:-1
  const g=group(root,p.x,height(p.z),p.z,p.angle)
  const wings=group(scene,p.x,height(p.z),p.z,p.angle)
  watch(g,wings)
  const frame=colours[q]
  // Masonry wraps back into the original facade, leaving the paving clear.
  box(g,frame,0,1.53,-.88,2.16,3.22,1.6)
  box(g,cream,side*1.04,1.53,-1.48,1.98,3.21,1.3)
  const interior=group(wings,0,0,-.045)
  interior.visible=false
  flat(interior,amber,0,.11,.85,2.91,2.2).rotation.x=-Math.PI/2
  box(interior,warmth,0,1.22,0,1.63,2.44,.025)
  for(const d of [-1,1]){
   box(interior,wood,d*.634,1.22,.017,.25,2.44,.02)
   box(interior,brass,d*.46,1.22,.017,.027,2.44,.025)
  }
  const foot=t.fixed(group(g,0,0,0))
  box(foot,frame,0,.156,-.88,2.17,.32,1.61)
  box(foot,brass,0,.312,-.88,2.2,.04,1.63)
  box(foot,brass,0,.046,.14,1.85,.095,.5)
  box(foot,frame,0,.025,.45,1.76,.044,.32)
  box(foot,brass,0,.05,.59,1.7,.015,.024)
  const leaves=[]
  for(const d of [-1,1]){
   box(g,frame,d*.96,1.26,.015,.27,2.56,.26)
   box(g,brass,d*.95,1.27,.152,.045,2.37,.024)
   box(foot,cream,d*.96,.16,.04,.32,.32,.3)
   const leaf=group(wings,d*.805,0,.014)
   box(leaf,frame,-d*.4,1.23,0,.795,2.43,.08)
   box(leaf,glass,-d*.4,1.54,.045,.66,1.49,.02)
   box(leaf,brass,-d*.68,1.08,.078,.043,.44,.064)
   box(leaf,brass,-d*.4,.68,.048,.67,.038,.018)
   // Street-facing windows on the doors remain visible from the main walk.
   if(q===2){
    const face=group(leaf,-d*.4,1.55,.066)
    box(face,windowLight,0,.57,0,.53,.033,.015)
    if(i===9||i===10){
     box(face,ivory,0,0,0,.47,.63,.014)
     box(face,i===10?wine:azure,0,.22,.012,.42,.111,.012)
     box(face,i===10?azure:wine,-.1,.03,.012,.199,.212,.012)
     for(let j=0;j<3;j++)box(face,ink,0,-.13-.054*j,.012,.4,.017,.012)
    }else if(i===11){
     box(face,d<0?azure:wine,0,0,0,.31,.56,.013)
     box(face,d<0?azure:wine,0,.18,0,.53,.17,.014)
     box(face,d<0?wine:azure,0,0,.012,.11,.56,.012)
     box(face,brass,0,.26,.022,.12,.043,.011)
    }else{
     for(let j=-2;j<=2;j++)box(face,j%2?wine:azure,.094*j,.16,0,.094,.58,.013)
     box(face,brass,0,-.14,0,.47,.044,.014)
     box(face,windowLight,0,.16,.014,.16,.13,.012)
    }
   }
   leaves.push(leaf)
  }
  box(g,brass,0,2.83,.008,2.27,.7,.24)
  flat(g,sign(p.short||p.name,['#10275e','#6c1e35','#125148','#26334c'][q]),0,2.83,.145,2.21,.63)
  box(g,frame,0,3.23,-.45,2.39,.14,1.58)
  box(g,brass,0,3.21,.35,2.41,.055,.046)
  box(g,light,0,2.46,.09,1.63,.05,.099)
  // A small illuminated display on the outer return of the arcade.
  if(i===9||i===10||i===11||i===8){
   const w=group(g,side*1.53,0,-.80)
   box(w,windowLight,0,1.34,0,.83,1.78,.07)
   for(let j=0;j<3;j++){
    const y=.63+.51*j
    box(w,wood,0,y,.06,.91,.06,.16)
    for(const d of [-1,1]){
     box(w,i===11?(d>0?wine:azure):ivory,d*.205,y+.221,.057,.33,.39,.05)
     box(w,j%2?wine:azure,d*.205,y+.31,.092,.28,.08,.03)
    }
   }
  }
  for(const a of panels)entrance(i,g,a.y,a.z,a.w,a.h,a.sign)
  doors.push({leaves,wings,interior})
 }
 return {
  open(i,t){doors[i].interior.visible=t>0;doors[i].leaves.forEach((leaf,j)=>leaf.rotation.y=(j?-1:1)*1.37*t)},
  update(pos,time,motion){
   for(const [i,d] of doors.entries())d.wings.visible=spots[i].z<pos.z+11&&spots[i].z>pos.z-26&&Math.abs(spots[i].x-pos.x)<18
   if(motion)windowLight.color.setHex(0xffd999).multiplyScalar(.89+.11*Math.sin(time*1.4))
  }
 }
}
