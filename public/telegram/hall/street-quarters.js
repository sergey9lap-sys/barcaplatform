import {height,strips,placards,gate,crossingEdges} from './street-plan.mjs?v=5'

// The promenade slopes on the same triangles used for touch picking.
// Store the pick surface outside the static material batches.
export function neighbourhood(t){
 const {T,root,watch,track,paint,group,box,flat,disk,ball,put,arch,ivory,cream,glass,iron,leaf,lime,orange,wine,azure,homes,night,wood,brass,light,ink,gold,lite,ao}=t
 const {pavers,mosaic,blocks,sign,canvas}=paint
 const half=Math.PI/2,edges=[-1,1],faces=[]
 // Project tiles in metres, not relative to the changing width of each bend.
 for(const m of pavers){
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping
  m.map.needsUpdate=true
 }
 function tile(m,a,b,l,r,u,v,offset=0,walk=false){
  const geo=new T.PlaneGeometry()
  const pos=geo.attributes.position
  pos.setXYZ(0,u,height(b)+offset,b);pos.setXYZ(1,v,height(b)+offset,b)
  pos.setXYZ(2,l,height(a)+offset,a);pos.setXYZ(3,r,height(a)+offset,a)
  if(pavers.includes(m)){
   const uv=geo.attributes.uv
   for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/4.8,-pos.getZ(i)/5.4)
  }
  geo.computeVertexNormals()
  if(walk){
   const proxy=new T.Mesh(track(geo.clone()),m??pavers[3])
   faces.push(proxy)
  }
  if(m)put(root,geo,m,0,0,0)
  else geo.dispose()
 }
 function ribbon(m,a,b,x,y,w){tile(m,a,b,x-w,x+w,y-w,y+w,.012)}
 function pole(x,z,h=3){
  const post=watch(group(root,x,height(z),z))
  t.fixed(disk(post,iron,0,.26,0,.22,.52,.13,7))
  disk(post,iron,0,h/2,0,.081,h,.06,8)
  disk(post,brass,0,h-.24,0,.13,.16,.23,6)
  disk(post,light,0,h+.07,0,.17,.47,.24,6)
  disk(post,iron,0,h+.43,0,.34,.27,.04,6)
 }
 function shrub(g,x,z,h=1.6){
  disk(g,mosaic,x,.27,z,.32,.53,.44,8)
  t.citrus(g,x,.54,z,h-.33,.668,Math.round(x*27))
 }
 const badge=canvas(384,384,(c,w,h)=>{
  c.translate(w/2,h/2)
  c.fillStyle='#efd49d';c.fillRect(-192,-192,384,384)
  for(const [r,color] of [[190,'#703229'],[180,'#ffc873'],[173,'#1d4454'],[136,'#957346'],[126,'#ede0bd']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()
  }
  for(let k=0;k<16;k++){
   c.rotate(Math.PI/8)
   c.fillStyle=k%2?'#9e2f3b':'#153e63'
   c.beginPath();c.moveTo(0,-118);c.lineTo(18,-69);c.lineTo(0,-28);c.lineTo(-18,-69);c.fill()
   c.fillStyle='#ffe2a3';c.fillRect(-8,-160,16,16)
  }
  c.fillStyle='#b18a45';c.beginPath();c.arc(0,0,24,0,Math.PI*2);c.fill()
 })
 // Painted wayfinding on the blank backs of the entrance towers.
 const murals=['BARRI GÒTIC','VILA DE GRÀCIA','CAMP NOU'].map((title,i)=>canvas(256,384,c=>{
  c.fillStyle=['#314158','#185458','#86283f'][i];c.fillRect(0,0,256,384)
  c.strokeStyle='#ffdf9c';c.lineWidth=3;c.strokeRect(9,9,238,366)
  c.save();c.translate(128,148)
  for(let k=0;k<24;k++){
   c.rotate(Math.PI/12);c.fillStyle=k%2?'#f7bd68':'#fae5bb'
   c.beginPath();c.moveTo(-6,58);c.lineTo(0,k%2?98:112);c.lineTo(6,58);c.fill()
  }
  c.fillStyle='#f9ba66';c.beginPath();c.arc(0,0,51,0,2*Math.PI);c.fill()
  c.fillStyle='#982a3c';for(let k=-3;k<=3;k+=2)c.fillRect(-Math.sqrt(2300-(k*12)**2),k*12-6,2*Math.sqrt(2300-(k*12)**2),11)
  c.restore()
  c.textAlign='center';c.fillStyle='#ffeac3';c.font='bold 30px Georgia'
  c.fillText(title,128,300,220);c.font='bold 22px Georgia';c.fillText('·   1899   ·',128,342)
 }))
 const bays=['#20434f','#20446c','#63283b'].map((base,variant)=>canvas(144,256,(c,w,h)=>{
  const light=c.createLinearGradient(0,0,0,h)
  light.addColorStop(0,night&&variant!==1?'#ffaf66':'#8eadbf');light.addColorStop(1,night&&variant!==1?'#d26231':'#2d374e')
  c.fillStyle=light;c.fillRect(0,0,w,h)
  c.fillStyle='#171830';c.fillRect(68,0,8,h)
  for(const y of [64,124,189])c.fillRect(0,y,w,6)
  for(const d of [0,108]){
   c.fillStyle=base;c.fillRect(d,0,36,h)
   c.fillStyle='#ffcf833a';for(let i=0;i<22;i++)c.fillRect(d+4,5+11*i,28,4)
  }
  c.strokeStyle='#372535';c.lineWidth=6;c.strokeRect(1,1,w-2,h-2)
 },true))
 const terrace=group(root,0,0,0)
 function streetWall(g,x,z,w,h,m,yaw=0,skip=()=>false){
  const f=group(g,x,0,z,yaw)
  box(f,m,0,h/2-.42,-.38,w,h+.84,.75)
  box(f,cream,0,h-.11,.02,w+.09,.22,.23)
  t.fixed(box(f,cream,0,.27,-.33,w,.54,.84))
  if(!lite){
   box(f,ivory,0,h-.39,.037,w,.087,.148)
   for(const d of [-1,1])box(f,cream,d*(w/2-.11),h/2,.06,.188,h,.144)
   if(h>4.4){
    box(f,cream,0,2.952,.034,w,.094,.24)
    for(let j=0;j<Math.floor(w/3);j++){
     const u=-w/2+1.5+3*j
     box(f,m,u,h+.38,-.62,.38,.83,.44)
     box(f,cream,u,h+.83,-.62,.51,.12,.58)
    }
   }
  }
  const count=Math.max(1,Math.floor(w/1.6))
  for(let i=0;i<count;i++){
   const u=w*((i+.5)/count-.5)
   if(skip(u))continue
   box(f,glass,u,1.66,.04,.92,1.92,.15)
   box(f,ivory,u,.74,.17,1.15,.13,.31)
   if(!lite){
    flat(f,bays[(i+Math.round(h))%3],u,1.66,.121,.91,1.88)
    box(f,cream,u,2.644,.107,1.12,.12,.27)
    if(h>4.4){
     flat(f,bays[(i+1)%3],u,3.72,.191,.89,1.14)
     for(const y of [3.21,3.62])box(f,iron,u,y,.438,1.19,.04,.038)
     for(const d of [-2,-1,0,1,2])box(f,iron,u+d*.277,3.41,.436,.025,.427,.035)
     if(i%3===0){
      box(f,wine,u,3.52,.45,.57,.16,.19)
      for(let j=-1;j<2;j++)box(f,leaf,u+j*.181,3.65,.45,.18,j?.17:.24,.172)
     }
    }
   }
   if(h>4.3){
    box(f,iron,u,3.72,.08,.93,1.18,.13)
    box(f,cream,u,3.15,.19,1.19,.13,.33)
    box(f,night&&i%3===1?light:glass,u,3.78,.156,.62,.86,.03)
   }
  }
 }
 for(const [a,b,...lanes] of strips){
  if(a<=gate.z){
   // Past the gate the club esplanade has its own stone mosaic. Only
   // extend the picking surface over it, with a real sloping threshold.
   const ramp=a>gate.rampEnd
   const span=10 // Support the entire landing when stepping sideways beyond the opening.
   tile(ramp?pavers[3]:null,a,b,gate.x-span,gate.x+span,gate.x-span,gate.x+span,0,true)
   if(ramp)for(const s of edges)ribbon(mosaic,a,b,gate.x+s*.95,gate.x+s*.95,.082)
   continue
  }
  const junction=lanes.length===1&&lanes[0][1]>10
  const slope=a<=-47&&b>=-53
  const q=a>0?0:a> -23?1:a> -41?2:3
  // One continuous cross-section. The seams sit below the buildings,
  // including the 6.66 m setbacks of the Camp Nou pavilions.
  for(let i=0;i<lanes.length;i++){
   const [x,w,y=x,r=w]=lanes[i]
   const side=lanes.length>1&&Math.abs(x)>6
   const mat=pavers[side?(x<0?1:2):q]
   const seam=(j,k)=>{
    const [left,lw,farLeft=left,flw=lw]=lanes[j]
    const [right,rw,farRight=right,frw=rw]=lanes[j+1]
    return k?(farLeft+flw+farRight-frw)/2:(left+lw+right-rw)/2
   }
   const span=a<=-53?10:24
   const left=i?seam(i-1,0):x-span
   const right=i+1<lanes.length?seam(i,0):x+span
   const farLeft=i?seam(i-1,1):y-span
   const farRight=i+1<lanes.length?seam(i,1):y+span
   tile(mat,a,b,left,right,farLeft,farRight,0,true)
   if(b===gate.z)continue
   for(const s of edges){
    ribbon(q===3?mosaic:q===0?s>0?wine:azure:cream,a,b,x+s*(w-.62),y+s*(r-.62),slope?.16:.072)
    if(!q)ribbon(ivory,a,b,x+s*(w-.86),y+s*(r-.86),.028)
    if(junction){
     // Facades enclose the cross street at either end.
     const wall=group(root,x+s*(w+.6),height((a+b)/2),(a+b)/2,-s*half)
     watch(wall)
     streetWall(wall,0,0,6.5,6.6,homes[s+1])
     continue
    }
    if(slope){
     // Terraced flanks and a ceramic rail trace the switchback.
     const steps=6
     for(let j=0;j<steps;j++){
      const k=(j+.5)/steps,z=a+(b-a)*k,u=x+(y-x)*k+s*(w+(r-w)*k+.37)
      box(terrace,blocks,u,height(z)-.68,z,.67,2.66,.54)
      box(terrace,mosaic,u,height(z)+.67,z,.76,.18,.53)
      if(j%2===0)box(terrace,cream,u+s*.9,height(z)-.1,z,1.4,.42,.88)
     }
     if(a!==-49)pole(x+s*(w+.23),a,2.34)
    }
    if(side&&w<2&&r<2){
     const xx=x+s*(w+.54),xx2=y+s*(r+.54)
     const wall=group(root,(xx+xx2)/2,height(a),(a+b)/2,-s*half+Math.atan((xx-xx2)/(a-b)))
     watch(wall)
     streetWall(wall,0,0,Math.hypot(xx2-xx,a-b)+.2,s>0?4.93:6.17,x>0?blocks:homes[(Math.abs(a)+s)%5])
     if(s===1&&a%2)shrub(wall,.21,.25)
     if(x<0){
      // Shuttered balconies with hanging geraniums above the narrow lane.
      box(wall,iron,0,3.14,.35,2.89,.08,.62)
      box(wall,iron,0,3.76,.61,2.93,.067,.04)
      for(let n=-6;n<=6;n++)box(wall,iron,n*.23,3.45,.62,.03,.61,.04)
      box(wall,wood,0,3.37,.74,1.08,.28,.29)
      for(let n=-2;n<=2;n++){
       ball(wall,leaf,n*.206,3.54,.78,.17,.21,.15)
       ball(wall,n%2?wine:ivory,n*.206,3.63,.91,.105)
      }
     }else{
      // Copper sconces and ceramic house numbers on the stone passage.
      box(wall,brass,0,3.15,.33,.061,.058,.59)
      disk(wall,light,0,2.86,.56,.121,.39,.19,5)
      disk(wall,iron,0,3.11,.56,.247,.15,.072,5)
      flat(wall,mosaic,0,.38,.119,3.24,.43)
     }
    }
   }
  }
 }
 // Keep a low tiled sill on the blocked side of each intersection even
 // when the facade between the camera and the player fades away.
 for(const {from,to,z,dir} of crossingEdges()){
  const w=to-from-.12,x=(to+from)/2,d=z+dir*.29,y=height(d)
  if(w<=0)continue
  box(root,iron,x,y+.059,d,w,.19,.24)
  box(root,cream,x,y+.169,d,w,.054,.26)
  box(root,brass,x,y+.198,d,w,.009,.05)
 }
 // The pavement continues past the starting camera, outside the playable edge.
 tile(pavers[0],16,6.6,-24,24,-24,24)

 // Lines of contrasting stone actually bend through each intersection.
 for(const [z,a,b,c] of [[-8,0,3,1.5],[-26,3,-2,.5],[-44,-2,4.52,3]]){
  const bend=u=>u<.5?mix(a,c,u*2):mix(c,b,u*2-1)
  for(let j=0;j<12;j++)for(const s of edges){
   const u=j/12,v=(j+1)/12
   ribbon(z===-44?gold:ivory,z+3-6*u,z+3-6*v,bend(u)+s*1.79,bend(v)+s*1.79,.072)
  }
  tile(badge,z+1.06,z-1.06,c-1.06,c+1.06,c-1.06,c+1.06,.027)
 }
 function mix(a,b,f){return a+(b-a)*f}
 // Courtyard arcades leave both ends open, with a narrow passage back to the square.
 function yard(x,z,garden){
  const g=group(root,x,height(z),z)
  const lintel=watch(group(g,0,0,0))
  const colour=garden?blocks:homes[0]
  for(const s of edges){
   const side=group(g,s*5.44,0,0,-s*half)
   watch(side)
   streetWall(side,0,0,12,6.76,colour)
   for(let j=-2;j<=2;j++){
    const p=j*2.21
    arch(side,cream,p,2.47,.54,1.077,.131)
    for(const d of edges){
     disk(side,ivory,p+d*1.02,1.25,.53,.13,2.53,.115,8)
     box(side,cream,p+d*1.02,2.43,.54,.33,.23,.33)
    }
    box(side,iron,p,5.55,.16,1.16,1.29,.12)
    box(side,cream,p,4.92,.35,1.41,.14,.64)
    for(const d of edges)box(side,leaf,p+d*.53,5.55,.29,.34,1.28,.15).rotation.y=d*.5
   }
   for(const end of edges){
    const f=group(g,s*4,0,end*5.95,end===1?Math.PI:0)
    watch(f)
    streetWall(f,0,0,3.6,6.47,colour)
    if(end<0)shrub(f,0,1.05,2.39)
    else if(s===(garden?1:-1)){
     // The forward gable projects past the back wall of the crossing.
     const face=group(g,s*4,0,6.73)
     watch(face)
     t.hang(face,x+s*4,z+6.73,3.6)
    }
    else flat(f,murals[garden?0:1],0,3.12,-.775,2.82,4.83).rotation.y=Math.PI
   }
   if(s<0)box(lintel,ivory,0,4.56,s*5.95,5,.42,.51)
   for(const d of edges)disk(watch(group(g,0,0,0)),cream,d*2.34,2.25,s*5.95,.16,4.5,.15,8)
  }
  flat(lintel,sign(garden?'PATI DELS TARONGERS':'PLAÇA DE LA FESTA','#153e43'),0,4.57,-5.65,4.29,.78)
  for(let k=-2;k<=2;k++)for(const d of edges){
   const angle=k*Math.PI/3
   const a=(garden?1.76:2.06)
   box(g,garden?cream:wine,a*Math.cos(angle)*d,.025,(garden?-.35:-.82)+a*Math.sin(angle),.29,.023,.29).rotation.y=.78
  }
  const feature=watch(group(g,0,0,0)),base=group(g,0,0,0)
  if(garden){
   // Orange tree inside a circular tiled basin.
   disk(base,mosaic,0,.31,-.35,1.14,.62,1.16,16)
   disk(base,cream,0,.64,-.35,1.22,.12,1.22,16)
   disk(base,leaf,0,.704,-.35,1.04,.04,1.04,16)
   t.citrus(feature,0,.71,-.35,2.4,1.54,7)
  }else{
   // A little raised bandstand, music stands and two chairs.
   disk(base,mosaic,0,.23,-.82,1.41,.46,1.42,12)
   disk(base,wood,0,.49,-.82,1.45,.095,1.45,12)
   for(const s of edges){
    const chair=group(feature,s*.63,.54,-1.03,-s*.43)
    box(chair,wine,0,.54,0,.57,.11,.53);box(chair,wine,0,.88,-.23,.57,.68,.11)
    for(const d of edges)for(const n of edges)box(chair,brass,d*.22,.27,n*.22,.06,.54,.06)
   }
   disk(feature,iron,0,1.21,-.36,.034,1.42)
   box(feature,cream,0,1.92,-.36,.71,.49,.08).rotation.x=-.29
   const score=canvas(256,144,c=>{
    c.fillStyle='#ffeac4';c.fillRect(0,0,256,144);c.fillStyle='#50283c'
    for(const y of [21,84]){
     for(let k=0;k<5;k++)c.fillRect(12,y+k*9,232,2)
     c.font='bold 38px serif';c.fillText('♫  ♩ ♬  ♩ ♫',14,y+28)
    }
   })
   flat(feature,score,0,1.94,-.304,.69,.47).rotation.x=-.29
   for(let k=-5;k<=5;k++){
    const lightChain=watch(group(g,0,0,0))
    const y=4.32+.034*k*k
    box(lightChain,iron,k,y,-2.18,1.07,.029,.044).rotation.z=k*.067
    ball(lightChain,k%2?light:wine,k,y-.25,-2.18,.19,.27,.19)
    disk(lightChain,brass,k,y-.54,-2.18,.102,.09,.09,6)
   }
  }
  flat(feature,ao,0,.029,-.51,4.48,4.31).rotation.x=-half
 }
 yard(-10,-17,true);yard(11,-35,false)
 for(const p of placards.slice(2))pole(p.x,p.z)
 // Gate markers on the cross streets. The arches point to physical openings.
 for(const [x,z,name] of [[-10,-11,'PATI'],[14,-11,'CARRER DEL REC'],[-13,-29,'CARRER DEL SOL'],[11,-29,'PLAÇA']]){
  const g=watch(group(root,x,height(z),z))
  for(const s of edges)disk(g,iron,s*2.2,2.38,0,.072,4.76,.056,8)
  box(g,brass,0,4.72,0,4.55,.13,.12)
  flat(g,sign(name,'#752539'),0,4.61,.08,3.37,.71)
 }
 for(const [x,z,w] of [[-4.59,-11,6.14],[10.28,-11,3.18],[-8.48,-29,4.42],[5.83,-29,5.8],[-7.66,-47,17.55],[13.1,-47,10.4]]){
  const side=group(root,x,height(z),z-.23)
  watch(side)
  const reserved=u=>t.works.some(a=>Math.abs(a.z-z)<1&&Math.abs(a.x-x-u)<2.02)
  streetWall(side,0,0,w,z===-47?3.96:5.87,z===-11?blocks:homes[3],0,reserved)
  // Set the upper storey back from the artwork. Keep ledges out of the walking and picking planes.
  if(!lite&&w>4){
   const attic=group(side,0,z===-47?3.93:5.84,-.44)
   const h=z===-11?2.17:z===-29?1.85:2.55
   const n=Math.floor(w/1.72)
   box(attic,z===-29?blocks:homes[1],0,h*.5,0,w-.28,h,.55)
   box(attic,cream,0,h,0,w,.16,.89)
   for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    box(attic,ivory,u,.94,.31,.99,1.55,.12)
    flat(attic,bays[(n+j)%3],u,.94,.38,.84,1.4)
    box(attic,iron,u,.72,.65,1.26,.04,.05)
    box(attic,cream,u,.22,.51,1.35,.14,.47)
    for(let k=-2;k<=2;k++)box(attic,iron,u+k*.293,.47,.65,.026,.51,.034)
   }
   if(z===-11){
    const belfry=group(attic,-w*.22,h,-.32)
    box(belfry,homes[2],0,.64,0,1.53,1.44,1.4)
    box(belfry,cream,0,1.39,0,1.76,.19,1.68)
    for(const d of edges)box(belfry,iron,d*.29,.77,.705,.35,.82,.03)
    disk(belfry,azure,0,1.97,0,1.26,1.13,.13,8)
    disk(belfry,brass,0,2.71,0,.048,.54,.043,6)
    ball(belfry,gold,0,2.99,0,.096,.096,.096)
   }
  }
  if(x===10.28){
   // Recessed lane walls meet here. Face the corner with a projecting stone pier.
   box(side,blocks,0,1.99,.33,3.12,4.13,.95)
   box(side,cream,0,4.04,.33,3.18,.17,1.07)
   t.hang(group(side,0,0,.81),x,z+.58,w)
  }else t.hang(side,x,z-.23,w)
  for(let k=0;k<Math.floor(w/3);k++)if(!reserved(k*3-w*.5+1.41))shrub(side,k*3-w*.5+1.41,.28,2.22)
  if(z===-47){
   for(let n=-1;n<=1;n++){
    const px=w*.34*n
    if(reserved(px))continue
    box(side,cream,px,2.64,0,1.9,.18,.55)
    flat(side,murals[2],px,1.5,.205,1.33,2.07)
   }
  }
 }
 // Terrace gardens close the space outside the winding ascent.
 for(const s of edges){
  for(let i=0;i<7;i++){
   const z=-47-i*.93,x=(s<0?-4.48:9.13)+s*Math.sin(i)
   const g=group(root,x,height(z),z)
   box(g,blocks,0,-1.34,0,6,2.75,1.32)
   if(i>0||!t.works.some(a=>Math.abs(a.x-x)<2.4&&Math.abs(a.z-z)<1))shrub(g,0,0,2.6+(i%3)*.72)
  }
 }
 return {

  groundPoint:ray=>ray.intersectObjects(faces,false)[0]?.point
 }
}
