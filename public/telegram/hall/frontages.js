import {stainedGlass} from './modernisme.js?v=1'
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
 const glazing=[],plates=[]
 // Enamel street numbers and glazed kick panels share the doorway's visibility and hinge transforms.
 function tilePanel(q){
  return plates[q]??=t.canvas(192,128,(c,w,h)=>{
   c.fillStyle=['#133454','#174548','#713342','#274e5a'][q];c.fillRect(0,0,w,h)
   c.strokeStyle='#ce9e65';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10)
   c.fillStyle='#ede0bb'
   for(const x of [40,96,152]){
    c.save();c.translate(x,64)
    for(let j=0;j<4;j++){
     c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,14,6,12,0,0,2*Math.PI);c.fill()
    }
    c.fillStyle='#ce9e65';c.beginPath();c.arc(0,0,6,0,7);c.fill();c.restore()
   }
  },true)
 }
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
  if(t.dusk&&!t.lite)flat(foot,amber,0,.064,1,2.86,2.12).rotation.x=-Math.PI/2
  if(!t.lite){
   const ceramic=t.canvas(96,112,(c,w,h)=>{
    c.fillStyle='#e9ddbf';c.fillRect(0,0,w,h)
    c.strokeStyle='#163755';c.lineWidth=5;c.strokeRect(5,5,w-10,h-10)
    c.textAlign='center';c.fillStyle='#163755';c.font='bold 54px Georgia';c.fillText(String(i+1),48,75)
   },true)
   flat(g,ceramic,side*.958,1.81,.179,.225,.263)
   // Ribbed stone stair nosing and narrow inlaid threshold strip.
   for(let k=-2;k<=2;k++)box(foot,wood,k*.34,.096,.304,.311,.009,.082)
   for(const d of [-1,1]){
    box(g,cream,d*.961,2.454,.066,.342,.093,.266)
    box(g,brass,d*.961,.393,.069,.313,.058,.235)
   }
  }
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
   if(!t.lite){
    flat(leaf,tilePanel(q),-d*.4,.397,.047,.643,.416)
    for(const y of [.89,1.27])box(leaf,brass,-d*.68,y,.074,.098,.083,.106)
    box(leaf,brass,-d*.4,.122,.048,.688,.081,.023)
   }
   if(q!==2&&!t.lite){
    glazing[q]??=t.canvas(128,288,(c,w,h)=>stainedGlass(c,w,h,q),true)
    flat(leaf,glazing[q],-d*.4,1.54,.061,.65,1.47)
   }
   // Street-facing windows on the doors remain visible from the main walk.
   if(q===2){
    const face=group(leaf,-d*.4,1.55,.066)
    box(face,windowLight,0,.57,0,.53,.033,.015)
    if(i===9&&t.streetLife){
     flat(face,t.streetLife.cover,0,0,.038,.59,.78)
    }else if(i===9||i===10){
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
  if(!t.lite){
   for(let j=-4;j<=4;j++){
    const m=i===8?(j%2?wine:azure):i===9?wood:i===11?(j%2?ivory:wine):j%2?ivory:q===0?azure:q===2?iron:wine;
    box(g,m,j*.257,3.18,.468,.257,.062,.51).rotation.x=.31
    if(q===2&&t.shopHem&&i===10)t.shopHem(g,j*.257,j%2?0:2)
    else box(g,m,j*.257,3.04,.71,.257,.156,.038)
   }
   for(const d of [-1,1]){
    box(g,brass,d*.965,2.16,.199,.13,.33,.094)
    box(g,light,d*.965,2.16,.271,.115,.236,.075)
   }
  }
  box(g,light,0,2.46,.09,1.63,.05,.099)
  // A small illuminated display on the outer return of the arcade.
  if(i===9||i===10||i===11||i===8){
   const w=group(g,side*1.53,0,-.80)
   box(w,windowLight,0,1.34,0,.83,1.78,.07)
   if(i===8){
    box(w,wood,0,1.38,.065,.88,1.78,.08)
    box(w,ink,0,1.54,.12,.78,.63,.06)
    const tv=t.canvas(180,128,c=>{
     c.fillStyle='#386541';c.fillRect(0,0,180,128)
     c.lineWidth=3;c.strokeStyle='#f5e8c8';c.strokeRect(6,6,168,116);c.strokeRect(6,6,84,116)
     c.beginPath();c.arc(90,64,24,0,Math.PI*2);c.stroke()
     for(let j=0;j<10;j++){c.fillStyle=j%2?'#fbdfa1':'#931938';c.fillRect(14+(j*41)%145,18+(j*67)%94,8,8)}
    },true)
    flat(w,tv,0,1.54,.16,.69,.5)
    for(let j=-3;j<=3;j++)box(w,j%2?wine:azure,j*.115,1.01+.009*j*j,.16,.119,.156,.04)
    for(const d of [-1,1])box(w,wine,.345*d,.84,.16,.119,.27,.038)
    flat(w,sign('PENYA','#6c1e35'),0,2.03,.14,.77,.22)
   }else if(i===11){
    box(w,ink,0,1.35,.07,.82,1.77,.065)
    box(w,brass,0,1.99,.15,.76,.036,.04)
    for(const d of [-1,1])box(w,wood,.15*d,1.82,.15,.35,.035,.05).rotation.z=-.38*d
    for(let j=-2;j<=2;j++)box(w,j%2?wine:azure,j*.1,1.37,.16,.102,.77,.1)
    for(const d of [-1,1])box(w,azure,.303*d,1.63,.16,.145,.29,.11).rotation.z=.4*d
    flat(w,sign('10','#10295b','#ffc553'),0,1.37,.224,.37,.34)
    box(w,brass,0,.84,.14,.8,.041,.19)
    for(let j=0;j<3;j++)box(w,j%2?azure:wine,0,.62+.071*j,.12,.62,.066,.14)
   }else if(i===9&&t.streetLife){
    flat(w,t.streetLife.cover,0,1.47,.068,.81,1.07)
    for(let j=0;j<4;j++){
     box(w,j%2?ivory:cream,0,.59+j*.073,.14,.8,.067,.26)
     if(!j)box(w,wood,0,.53,.14,.86,.07,.28)
    }
    for(const d of [-1,1])box(w,brass,0,1.33+d*.57,.066,.85,.037,.043)
   }else for(let j=0;j<3;j++){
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
 const guests=new Float32Array(doors.length)
 function apply(i){
  const d=doors[i],t=Math.max(guests[i],d.player||0)
  d.interior.visible=t>0
  d.leaves.forEach((leaf,j)=>leaf.rotation.y=(j?-1:1)*1.37*t)
 }
 return {
  open(i,t){doors[i].player=t;apply(i)},
  // Match the brass pull on the moving leaf, including a door that the
  // player is already holding open. Return its actual world position.
  handle(i,side,out){
   const leaf=doors[i].leaves[side>0?1:0]
   return leaf.localToWorld(out.set(-side*.68,1.12,.112))
  },
  resetGuests(){for(let i=0;i<guests.length;i++)if(guests[i]){guests[i]=0;apply(i)}},
  guest(i,t){guests[i]=Math.max(guests[i],t);apply(i)},
  update(pos,time,motion){
   for(const [i,d] of doors.entries())d.wings.visible=spots[i].z<pos.z+11&&spots[i].z>pos.z-26&&Math.abs(spots[i].x-pos.x)<18
   if(motion)windowLight.color.setHex(0xffd999).multiplyScalar(.89+.11*Math.sin(time*1.4))
  }
 }
}
