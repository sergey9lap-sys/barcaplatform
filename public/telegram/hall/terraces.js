// Shared materials are batched into the existing street geometry. The few
// close-up meshes live under their facade's obstruction mask.
export function terraces(t){
 const {T,scene,track,group,watch,paint,box,ball,disk,arch,flat,tube,iron,wood,brass,gold,ink,ivory,glass,cream,wine,azure,leaf,light,night,lite,phase,news}=t
 const full=Math.PI*2,close=[],clock={value:0}
 const evening=phase==='gold'||night
 function breeze(m,strength,pinned=false){
  if(lite)return m
  m.onBeforeCompile=shader=>{
   shader.uniforms.cityClock=clock
   shader.vertexShader='uniform float cityClock;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
    float gust = sin(cityClock*0.79-position.x*0.34+position.z*0.22);
    float flutter=sin(cityClock*3.1+position.y*2.9+position.z*0.7);
    float sway=${strength} * ${pinned?'pow(max(0.,1.-uv.y),1.6)':'1.0'};
    transformed.x+=sway*(1.25*gust+.4*flutter);
    transformed.z+=sway*(.62*gust+.37*flutter);
    transformed.y+=sway*.24*flutter;`)
  }
  m.customProgramCacheKey=()=> 'cityWind'+strength+pinned
  return m
 }
 // The hem has free vertices. Keep the rail and the upper seam fixed.
 const drapes=[ivory,wine,iron].map(m=>{
  const cloth=breeze(track(m.clone()),.067,true)
  cloth.side=T.DoubleSide
  return cloth
 })
 function hem(g,x,y,z,w,h,color,pleat){
  const geo=new T.PlaneGeometry(w,h,6,5),a=geo.attributes.position
  for(let i=0;i<a.count;i++){
   const u=geo.attributes.uv.getX(i),v=geo.attributes.uv.getY(i)
   a.setZ(i,pleat*(.6+.4*Math.cos(u*Math.PI*4))+.043*(1-v)*v)
   if(!pleat)a.setY(i,a.getY(i)-.045*Math.sin(Math.PI*u)*(1-v))
  }
  geo.computeVertexNormals()
  t.put(g,geo,drapes[color],x,y,z)
 }
 function curtains(g,x,y,i){
  for(const side of [-1,1])hem(g,x+side*.305,y+.03,.252,.372,1.897,i%3===1?1:0,.044)
 }
 function shopHem(g,x,color){hem(g,x,3.028,.714,.258,.155,color,0)}
 function valance(g,x,color){hem(g,x,2.653,1.698,.427,.298,color,0)}
 const cloth=[wine,azure,ivory,gold].map(m=>breeze(track(m.clone()),.042))
 const green=breeze(track(leaf.clone()),.024)
 const panes=[0xffb76a,0xffdc96,0xffe1b4].map(c=>t.lit(c))
 const bikes=[wine,azure,iron]
 function bicycle(g,color){
  for(const d of [-1,1]){
   arch(g,ink,d*.54,.325,0,.31,.029,full)
   arch(g,brass,d*.54,.325,0,.283,.009,full)
   for(let k=0;k<6;k++)box(g,iron,d*.54,.325,0,.009,.563,.01).rotation.z=k*Math.PI/6
  }
  for(const points of [
   [[-.54,.325,0],[-.13,.79,0],[.02,.326,0],[-.54,.325,0]],
   [[-.13,.79,0],[.39,.785,0],[.02,.326,0]],
   [[.54,.325,0],[.365,.91,0],[.49,1.01,0]]
  ])for(let i=1;i<points.length;i++)tube(g,color,[points[i-1],points[i]],.025,3)
  box(g,ink,-.13,.84,0,.23,.065,.13)
  box(g,iron,.49,1.02,0,.05,.045,.35)
  arch(g,iron,.02,.326,.03,.098,.018,full)
  box(g,wood,-.54,.72,0,.435,.05,.13)
 }
 // Folded leaves and bracts are indexed in small patches. Shared
 // materials let the street batch them together with the host facade.
 const sage=breeze(t.stone(0x749447),.018),pink=breeze(t.stone(0xcd315b),.022)
 const coral=breeze(t.stone(0xf87156),.022),honey=breeze(t.stone(0xffd484),.022)
 function patch(parent,x,y,z){
  const parts=new Map()
  function leafAt(m,x,y,z,a,size,width,rise=.05,tilt=.036){
   if(!parts.has(m))parts.set(m,{v:[],idx:[]})
   const {v,idx}=parts.get(m),k=v.length/3
   const dx=size*Math.cos(a),dy=size*Math.sin(a)
   const u=x+dx*.47,h=y+dy*.47,ox=-Math.sin(a)*width,oy=Math.cos(a)*width
   v.push(x,y,z,u+ox,h+oy,z+rise*.5,u,h,z+rise*.5+tilt,u-ox,h-oy,z+rise*.5,x+dx,y+dy,z+rise)
   idx.push(k,k+2,k+1,k,k+3,k+2,k+1,k+2,k+4,k+2,k+3,k+4)
  }
  function bloom(x,y,z,seed,r){
   for(let j=0;j<5;j++)leafAt(j%3?pink:coral,x,y,z,seed+j*full/5,r,r*.43,.024,.014)
   leafAt(honey,x-.015,y,z+.036,0,.034,.017,.001,.005)
  }
  function finish(){
   for(const [m,{v,idx}] of parts){
    const n=v.length/3
    v.push(...v)
    for(let j=idx.length-1;j>=0;j--)idx.push(idx[j]+n)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*v.length/3),2))
    geo.setIndex(idx);geo.computeVertexNormals()
    t.put(parent,geo,m,x,y,z)
   }
  }
  return {leafAt,bloom,finish}
 }
 function windowBox(g,x,y,z,seed){
  const p=patch(g,x,y,z)
  for(let j=0;j<16;j++){
   const a=j*2.4+seed,u=.32*Math.sin(a)
   p.leafAt(j%3?green:sage,u,0,0,1.56+1.2*Math.cos(a*3),.22+.09*Math.cos(a),.065,.113)
   if(j%4===0)p.bloom(u,.145+.063*Math.cos(a),.105,a,.079)
  }
  for(let j=0;j<7;j++)p.leafAt(j%2?green:sage,.22*Math.sin(seed)-.021*j,-j*.051,.143,-1.64+(j%2?1:-1),.156,.045,.066)
  p.finish()
 }
 function understory(g,x,y,z,seed,r=1){
  const p=patch(g,x,y,z)
  for(let j=0;j<36;j++){
   const a=j*2.4+seed,u=.27*r*Math.cos(a),w=.27*r*Math.sin(a)
   p.leafAt(j%3?green:sage,u,0,w,1.57-Math.cos(a),r*(.188+.067*Math.sin(j)),.04,r*.156*Math.sin(a),.021)
   if(j%7===0)p.bloom(u,.113,w+.038,a,.06)
  }
  p.finish()
 }
 function facade(g,i,q){
  if(lite)return
  const s=i%2?1:-1,h=[8,10.4+i%3*1.15,8.3+i%3*1.05,4.2][q]
  // Plumbing, shutters and ceramic street numbers share the existing facade mask.
  const edge=-s*2.755
  const metal=q===1?brass:iron
  disk(g,metal,edge,h*.41,.207,.052,h*.82,.052,8)
  for(let j=0;j<4;j++)disk(g,cream,edge,.6+j*h*.19,.207,.069,.045,.069,8)
  box(g,metal,edge+s*.076,.24,.207,.23,.096,.106)
  const plaque=paint.sign(String(12+i*3),q===1?'#20494e':'#192f5a','#fff6da')
  box(g,ivory,s*1.36,2.06,.196,.398,.245,.054)
  flat(g,plaque,s*1.36,2.06,.226,.367,.208)
  if(q===2){
   const u=s*1.97,y=3.81
   box(g,cream,u,y,.35,.92,.51,.37)
   for(let k=-2;k<=2;k++)box(g,iron,u+.14,y+k*.07,.545,.485,.028,.021)
   disk(g,iron,u-.28,y,.544,.135,.045,.135,10).rotation.x=Math.PI/2
   for(const d of [-1,1])box(g,iron,u+d*.31,y-.31,.33,.046,.108,.42)
  }
  if(q===1||q===2){
   for(const d of [-1,1]){
    const u=d*1.81,shutter=group(g,u+.505*d,4.43,.29,d*(.3+.17*((i+3*d+7)%4)))
    box(shutter,wood,.22*d,0,0,.443,1.14,.065)
    for(let j=0;j<9;j++)box(shutter,i%2?iron:leaf,.22*d,.46-j*.115,.044,.364,.069,.047).rotation.x=-.39
    for(const z of [-1,1])box(shutter,brass,.03*d,z*.37,.065,.09,.048,.043)
   }
  }
  if(q===0){
   // Ribs and louvres of the open Les Corts concourse.
   for(let j=-3;j<=3;j++){
    const x=j*.79
    box(g,iron,x,8.36,.23,.065,.78,1.55).rotation.x=-.17
    box(g,j%2?azure:wine,x,8.8,.12,.78,.18,1.86).rotation.x=-.17
    for(const y of [4.7,6.73])box(g,glass,x,y,.257,.732,.74,.067)
   }
   for(let j=0;j<3;j++)box(g,brass,0,2.83+j*.081,.46,4.83,.034,.2)
  }else if(q===1){
   // Stone cinquefoils, copper spires and projecting rainwater spouts.
   for(const x of [-2.57,2.57]){
    disk(g,cream,x,h+.59,-.09,.3,1.37,.19,8)
    disk(g,iron,x,h+1.76,-.09,.32,1.04,.013,8)
    ball(g,brass,x,h+2.3,-.09,.078)
    box(g,cream,x,h-.61,.47,.2,.17,.97).rotation.x=.14
   }
   for(const x of [-1.89,0,1.89]){
    arch(g,ivory,x,2.37,.21,.58,.042,full)
    for(let k=0;k<5;k++){
     const a=k*full/5
     arch(g,cream,x+.318*Math.sin(a),2.37+.318*Math.cos(a),.22,.202,.033,full)
    }
   }
  }else if(q===2){
   // Rooftop water tower, chimney pots, aerial and a clothesline.
   const x=s*1.33
   disk(g,wood,x,h+.9,-.87,.5,1.16,.5,14)
   for(const y of [.4,1.27])disk(g,iron,x,h+y,-.87,.515,.08,.515,14)
   disk(g,cream,x,h+1.6,-.87,.6,.26,.11,14)
   disk(g,iron,-x,h+1,-.89,.034,2.25,.025,6)
   for(let j=0;j<4;j++)box(g,iron,-x,h+2.1-j*.14,-.89,1.16-j*.176,.026,.03)
   const y=6.61
   tube(g,iron,[[-2.5,y+.42,1.19],[0,y+.19,1.24],[2.5,y+.42,1.19]],.017,12)
   for(let j=-2;j<=2;j++){
    const top=y+.19+.033*j*j
    const fabric=cloth[(j+i+2)%4]
    box(g,fabric,j*.76,top-.312,1.25,.54,.644,.03)
    box(g,cloth[2],j*.76,top-.555,1.28,.54,.041,.03)
    for(const d of [-1,1])box(g,wood,j*.76+d*.207,top,1.29,.035,.118,.05)
   }
   const vine=patch(g,-s*2.54,.09,.32),stem=[]
   for(let j=0;j<42;j++){
    const a=j*.42+i,x=-s*.17*Math.sin(a),y=j*.139
    stem.push([-s*2.54+x,y+.09,.32])
    for(const d of [-1,1])vine.leafAt(j%3?green:sage,x,y,0,1.57+d*(1.1+.39*Math.sin(a)),.19+.06*Math.cos(j),.062,.081)
    if(j>6&&Math.sin(a)>.32){
     vine.bloom(x,y,.09,j,.1)
     vine.bloom(x+.102*s,y+.067,.075,a,.072)
    }
   }
   tube(g,wood,stem,.02,54)
   vine.finish()
  }else{
   for(let j=-4;j<=4;j++){
    box(g,iron,j*.644,4.76,-.255,.059,1.43,.12)
    box(g,glass,j*.644+.286,4.72,-.33,.553,1.38,.065)
   }
   box(g,ivory,0,5.47,-.23,6.03,.18,1.18)
   for(const x of [-1.66,1.66])box(g,light,x,3.44,.87,2.35,.04,.13)
  }
  if(q===1||q===2){
   const x=-s*2.79
   disk(g,iron,x,h*.49,.21,.063,h,.063,8)
   for(let j=1;j<h;j+=1.62)disk(g,brass,x,j,.21,.081,.061,.081,8)
  }
  if(evening){
   const x=q===1?1.89:1.83
   for(const side of [-1,1]){
    const bulb=box(g,panes[(i+(side+1))%3],side*x,q===1?5.33:q===2?4.64:2.95,q===2?.222:q===1?.129:.25,.42,q===1?1.53:q===2?1.78:.06,.013)
    if(q===1)bulb.position.x+=.26
   }
  }
  if(news.stage==='gather'||news.win){
   const y=q===1?4.3:q===2?5.87:3.66
   const z=q===1?.55:1.24
   box(g,iron,-s*1.15,y+.04,z/2,.06,.077,z)
   for(let j=0;j<5;j++)box(g,cloth[+(j%2===0)],-s*1.15+(j-2)*.154,y-.47,z,.158,1,.039)
   box(g,cloth[3],-s*1.15,y-.945,z+.02,.8,.04,.042)
  }
  // Set back every prop behind the walking boundary. No additional solids.
  const near=group(scene,g.position.x,g.position.y,g.position.z,g.rotation.y)
  watch(g,near)
  close.push(near)
  const x=-s*2.37
  box(near,iron,x,1.42,.26,.285,.51,.102)
  for(let j=0;j<5;j++)box(near,j===4?brass:ivory,x,1.59-j*.083,.321,.2,.032,.018)
  box(near,wine,x,.82,.265,.4,.355,.187)
  box(near,ink,x,.91,.368,.317,.032,.02)
  box(near,brass,x,.75,.368,.125,.059,.02)
  if(t.matchDay){
   const colors=[wine,azure]
   for(let n=0;n<7;n++)box(g,colors[n%2],(n-3)*.264,3.31+.021*n*n,.57,.265,.53,.032)
   for(const d of [-1,1])box(g,brass,d*.94,3.67,.57,.027,1.37,.035)
  }
  if(q===2||q===3){
   const b=group(g,-s*1.33,.025,.49)
   bicycle(b,bikes[i%3])
  }
 }
 function update(p,time,motion){
  clock.value=motion?time:0
  for(const g of close)g.visible=Math.hypot(g.position.x-p.x,g.position.z-p.z)<10
  for(const [i,m] of panes.entries())m.color.setHex([0xffb76a,0xffdc96,0xffe1b4][i]).multiplyScalar(motion?.85+.15*Math.sin(i*2+time*.18):1)
 }
 return {facade,update,breeze,green,cloth,windowBox,understory,curtains,valance,shopHem}
}
