// Shoulder-local two-bone reach shared by residents and the visitor.
// Bone lengths never change. Lose contact instead of extending the wrist.
export function grip(T,arm,elbow,side,a,b){
 const down=new T.Vector3(0,-1,0),axis=new T.Vector3(),bend=new T.Vector3(),q=new T.Quaternion()
 const upper=new T.Quaternion(),lower=new T.Quaternion()
 return (x,y,z,weight=1)=>{
  if(weight<=0)return
  upper.copy(arm.quaternion);lower.copy(elbow.quaternion)
  axis.set(x,y,z).sub(arm.position)
  const span=axis.length()
  if(span<.001)return
  const length=Math.max(Math.abs(a-b)+.03,Math.min(a+b-.001,span))
  axis.normalize()
  const along=(length*length+a*a-b*b)/(2*length)
  bend.set(side*.56,-1,-.18)
  bend.addScaledVector(axis,-bend.dot(axis))
  if(bend.lengthSq()<1e-7)bend.set(0,0,1).addScaledVector(axis,-axis.z)
  bend.setLength(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along)
  axis.multiplyScalar(length).sub(bend)
  arm.quaternion.setFromUnitVectors(down,bend.normalize())
  elbow.quaternion.copy(arm.quaternion).invert().multiply(q.setFromUnitVectors(down,axis.normalize()))
  if(weight<1){arm.quaternion.slerp(upper,1-weight);elbow.quaternion.slerp(lower,1-weight)}
 }
}
export const ramp=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
export const props={
 hall:['lens','lens','lens','lens','lens'],home:['shirt','cup','phone','book','phone'],
 plaza:['ticket','lens','coffee','book','key'],courtyard:['lens','phone','book','coffee',''],
 locker:['board','shirt','lens','board',''],training:['board','book','book','phone','ticket'],
 bar:['ticket','phone','scarf','coffee',''],street:['book','board','phone','book',''],
 news:['board','paper','camera','phone',''],kiosk:['paper','book','paper','camera',''],
 shop:['shirt','book','scarf','cup',''],alley:['camera','phone','camera','paper',''],
 field:['phone','board','camera','scarf',''],office:['book','board','book','phone',''],
 stadium:['ticket','paper','lens','scarf',''],tunnel:['ticket','board','camera','phone','']
}
export const propFor=(room,index)=>props[room||'hall']?.[index]||''
export function contactPose({T,person,body,arms,elbows,wrists,box,disk,ball,limb,ink,gold,red,blue,whites,light}){
 const reach=arms.map((arm,i)=>grip(T,arm,elbows[i],i?1:-1,.255,.296))
 const v=new T.Vector3(),cache=new Map()
 let prior
 function make(kind){
  const g=limb(body,0,0,0)
  const photo=kind==='camera'||kind==='phone',paper=kind==='paper'||kind==='book',cloth=kind==='scarf'||kind==='shirt'
  const w=kind==='scarf'?.343:kind==='shirt'?.235:paper?.21:kind==='board'?.178:photo?.108:.116
  if(kind==='coffee'||kind==='cup'){
   disk(g,kind==='cup'?gold:whites,0,0,0,.075,.149,.095,14)
   disk(g,ink,0,.076,0,.078,.004,.078,14)
   box(g,gold,.094,0,0,.048,.072,.019)
   if(kind==='cup')disk(g,gold,0,-.099,0,.087,.059,.037,12)
  }else if(cloth){
   if(kind==='shirt'){
    for(let i=-2;i<=2;i++)box(g,i%2?red:blue,i*.083,-.066,0,.084,.432,.016)
    for(const d of [-1,1]){
     box(g,blue,.244*d,.074,0,.112,.139,.018).rotation.z=-.32*d
     box(g,gold,.289*d,.054,0,.014,.133,.02).rotation.z=-.32*d
     box(g,gold,.034*d,.133,0,.083,.019,.022).rotation.z=.42*d
    }
    box(g,gold,-.088,.028,.013,.034,.044,.005)
    box(g,whites,.017,-.048,.013,.019,.133,.005)
    box(g,whites,-.033,-.048,.013,.019,.133,.005)
   }else{
    for(let i=-4;i<=4;i++)box(g,i%2?blue:red,i*.092,0,0,.093,.127,.018)
    for(const d of [-1,1]){
     box(g,gold,0,d*.062,0,.83,.015,.022)
     box(g,whites,.392*d,0,0,.023,.127,.022)
     for(let n=-2;n<=2;n++)box(g,n%2?whites:gold,d*.442,n*.024-.012,0,.072,.014,.014).rotation.z=-d*.36
    }
   }
  }else if(kind==='lens'){
   disk(g,gold,0,0,0,.11,.02,.11,20).rotation.x=Math.PI/2
   disk(g,light,0,0,0,.093,.023,.093,20).rotation.x=Math.PI/2
   box(g,ink,.092,-.102,0,.033,.153,.03).rotation.z=.7
  }else if(photo||kind==='key'){
   box(g,ink,0,0,0,.21,.14,.048)
   box(g,light,0,0,-.027,.18,.108,.006)
   if(kind==='camera')box(g,gold,-.067,.074,0,.045,.024,.04)
   if(kind!=='key')disk(g,gold,0,0,.04,.044,.044,.044,12).rotation.x=Math.PI/2
  }else{
   const h=paper?.319:kind==='board'?.335:.148
   box(g,whites,0,0,0,w*2,h,.012)
   box(g,red,0,h*.35,0,w*1.89,.037,.015)
   for(let n=-1;n<=1;n++)box(g,ink,-.018,h*(n*.16-.07),0,w*1.51,.009,.015)
   if(paper){
    box(g,gold,0,0,0,.013,h,.016)
    if(kind==='book')box(g,red,0,0,.011,w*2,.32,.009)
    else box(g,blue,-.117,.018,.011,.134,.113,.008)
   }
   if(kind==='ticket')for(let i=0;i<5;i++)box(g,ink,.053+i*.009,-.018,.01,.004,.051,.005)
  }
  return {g,w,photo,cloth,paper}
 }
 return function contact(act){
  if(prior)prior.visible=false
  if(!act)return
  const {kind,t}=act
  const k=ramp(t,0,.3)*(1-ramp(t,.72,1))
  if(kind==='door'){
   const d=act.side
   const target=body.worldToLocal(v.copy(act.point))
   const weight=ramp(t,.18,.38)*(1-ramp(t,.59,.77))
   reach[d](target.x,target.y,target.z,weight)
   wrists[d].rotation.x*=1-weight
   return
  }
  if(kind==='touch'){
   reach[1](.185,1.171,.487,k)
   return
  }
  if(!cache.has(kind))cache.set(kind,make(kind))
  const {g,w,photo,cloth,paper}=cache.get(kind)
  prior=g;g.visible=k>.01
  const sip=kind==='coffee'?ramp(t,.28,.53)*(1-ramp(t,.54,.75)):0
  g.position.set(0,1.086+(photo?.471:cloth?.287:.193)*k+.237*sip,.322+.081*k-.086*sip)
  g.rotation.x=photo?0:paper?-.32:kind==='coffee'?-.43*sip:0
  if(kind==='camera'||kind==='phone')g.rotation.y=.3*Math.sin((t-.49)*7)*k
  if(paper)g.rotation.x+=.083*Math.sin(t*9)*k
  if(kind==='scarf'){g.position.y+=.16*k;g.rotation.z=.12*Math.sin(t*10)*k}
  g.scale.setScalar(ramp(k,0,.62))
  for(let j=0;j<2;j++){
   const d=j?1:-1
   v.set(w*d,kind==='shirt'?-.064:cloth?-.01:-.04,-.012).applyEuler(g.rotation).add(g.position)
   reach[j](v.x,v.y,v.z,k)
   wrists[j].rotation.x*=1-k
  }
 }
}
