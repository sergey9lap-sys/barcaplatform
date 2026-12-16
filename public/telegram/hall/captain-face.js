// Coordinates are in head space. Eyelids, beard and lips share the same
// underlying surface, so the silhouette also works in the side view.
export function sculptHead({T,face,put,ball,tube,stone,track,lite,black,pearl,hair,silver,eyes}){
 const pi=Math.PI, exp=Math.exp, abs=Math.abs, sq=x=>x*x
 const bell=(v,c,r)=>exp(-sq((v-c)/r))
 const skin=track(new T.MeshPhongMaterial({color:0xb67451,specular:0x523c32,shininess:26}))
 const warm=stone(0x9f563b),shadow=stone(0x73382c),crease=stone(0x8a4731)
 const nostril=stone(0x471f1b),iris=stone(0x553021),glint=stone(0xfff8da)
 const upper=stone(0x8e473d),lower=stone(0xbb6555),beard=stone(0x2c1916)
 const mouth=stone(0x411e1c),tongue=stone(0xa23941),stubble=stone(0x573022)
 const enamel=stone(0xfff1da)
 // Horizontal sections, chin to crown: height, temple width, forehead, occiput.
 const rings=[
  [1.494,.006,.173,.16],[1.502,.071,.208,.079],[1.52,.103,.224,-.005],
  [1.552,.137,.223,-.043],[1.596,.159,.223,-.111],[1.66,.185,.222,-.17],
  [1.71,.214,.231,-.211],[1.758,.215,.226,-.23],[1.8,.219,.237,-.252],
  [1.85,.22,.237,-.269],[1.907,.215,.215,-.263],[1.952,.183,.176,-.226],
  [1.988,.124,.117,-.155],[2.009,.041,.022,-.075],[2.011,.001,-.025,-.027]
 ]
 function section(y){
  let k=0
  while(k<rings.length-2&&rings[k+1][0]<y)k++
  const b=rings[k],c=rings[k+1],a=rings[k-1]||b,d=rings[k+2]||c
  const t=Math.min(1,Math.max(0,(y-b[0])/(c[0]-b[0])))
  return [1,2,3].map(j=>b[j]+.5*t*((c[j]-a[j])+t*(2*a[j]-5*b[j]+4*c[j]-d[j]+t*(3*(b[j]-c[j])+d[j]-a[j]))))
 }
 function relief(x,y){
  const u=abs(x)
  // Orbital rim, recessed socket, cheekbone, smile fold and chin pad.
  const socket=-.026*bell(u,.091,.057)*bell(y,1.755,.03)
  const brow=.014*bell(u,.094,.079)*bell(y,1.793,.021)
  const cheek=.035*bell(u,.122,.071)*bell(y,1.705+.002*Math.sign(x),.041)+.008*bell(u,.092,.055)*bell(y,1.73,.012)
  const fold=-.005*bell(u,.076+(1.66-y)*.68,.016)*bell(y,1.65,.046)-.006*bell(u,.105,.013)*bell(y,1.628,.015)
  const muzzle=.013*bell(x,0,.087)*bell(y,1.646,.039)+.007*bell(u,.079,.022)*bell(y,1.627,.018)-.004*bell(u,.13,.048)*bell(y,1.604,.035)
  const chin=.013*bell(x,0,.063)*bell(y,1.533,.024)+.011*bell(x,0,.071)*bell(y,1.572,.021)-.001*bell(x,0,.059)*bell(y,1.555,.01)
  // One continuous bridge through the glabella into the alae and tip.
  // Quartic falloff rounds the tip while keeping the alar grooves continuous.
  const nose=.042*bell(x,0,.033)*bell(y,1.721,.068)
    +.031*exp(-sq(x/.038)-sq((y-1.688)/.032)-.67*sq(sq((y-1.688)/.024)))
    +.03*bell(u,.039,.021)*bell(y,1.681,.018)
    +.006*bell(u,.012,.01)*bell(y,1.661,.014)
  return socket+brow+cheek+fold+muzzle+chin+nose
 }
 function front(x,y){
  const [w,f,b]=section(y),cos=Math.sqrt(Math.max(0,1-sq(x/w)))
  return (b+f)/2+(f-b)*cos/2+relief(x,y)*cos
 }
 function grid(parent,mat,cols,rows,fn){
  const geo=new T.PlaneGeometry(1,1,cols,rows)
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   geo.attributes.position.setXYZ(j*(cols+1)+i,...fn(i/cols,j/rows))
  }
  geo.computeVertexNormals()
  return put(parent,geo,mat,0,0,0)
 }
 // Paint the coarse colour variation into the vertices. The fine hair is
 // one batch of tapered, curved strokes, all rooted on the facial surface.
 let seed=1101899
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const strands=[],strandColors=[]
 function strand(x,y,dx,dy,r,depth,col){
  function sample(t){
   const u=x+dx*t,v=y+dy*t
   return [u,v,front(u,v)+.001+depth*(1-.32*t)+.002*Math.sin(pi*t)]
  }
  const a=sample(0),b=sample(.54),c=sample(1)
  const n=r/Math.hypot(dx,dy)
  function edge(p,s){return [p[0]+s*n*dy,p[1]-s*n*dx,p[2]]}
  const l=edge(a,1),h=edge(a,-1),m=edge(b,.68),q=edge(b,-.68)
  strands.push(...l,...h,...m,...m,...h,...q,...m,...q,...c)
  const base=new T.Color(col).multiplyScalar(.45+random()*.88)
  for(let i=0;i<9;i++)strandColors.push(base.r,base.g,base.b)
 }
 const browLine=(t,s)=>1.789+.008*Math.sin(t*pi*.89)-.009*t**5+.001*s
 const mustache=t=>1.651+.004*Math.sin(pi*t)-.031*t**3.8
 const chinLine=x=>1.506+.019*sq(x/.091)
 const creaseLine=t=>1.676-.072*t
 function finishHair(){
  for(const s of [-1,1]){
   for(let i=0;i<(lite?64:184);i++){
    const t=random(),x=.035+.123*t
    if(s===1&&abs(t-.749)<.05)continue
    const y=browLine(t,s)+(.014*random()-.008)*(1-.75*t)
    strand(x*s,y,s*(.003+.013*t),.011-.017*t+.005*(random()-.5),.00082,.0045,0x2e1a16)
   }
   for(let i=0;i<(lite?72:195);i++){
    const t=random(),x=.002+.102*t
    const y=mustache(t)+.007*random()
    strand(x*s,y,s*(.004+.005*t),-.007-random()*.006,.00095,.0048,0x28191a)
   }
  }
  for(let i=0;i<(lite?200:680);i++){
   const x=(random()-.5)*.19,t=abs(x/.095)
   const y=chinLine(x)+(.042*random()-.004)*(1-t**1.5)
   const len=(.009+.016*random())*(1-.48*t)
   // Curl the ends under the chin without extending the jaw line.
   strand(x,y,-x*.092+.006*(random()-.5),-Math.min(y-1.502-.018*t*t,len),.0012,.007,0x27191a)
  }
  for(let i=0;i<(lite?24:100);i++){
   const x=(random()-.5)*.049
   strand(x,1.554+.006*random(),-.23*x,-.012-.009*random(),.00083,.003,0x432318)
  }
  if(!lite)for(let i=0;i<450;i++){
   const x=(random()-.5)*.29,y=1.539+.083*random()
   if(abs(x)<.078&&y>1.56||abs(x)>.089+(y-1.526)*.83)continue
   if(abs(x)<.1&&y>1.56+.044*sq(x/.1))continue
   strand(x,y,-.001*Math.sign(x),-.0016-random()*.001,.00036,.0004,0x855039)
  }
  const batch=new T.BufferGeometry()
  batch.setAttribute('position',new T.Float32BufferAttribute(strands,3))
  batch.setAttribute('color',new T.Float32BufferAttribute(strandColors,3))
  batch.computeVertexNormals()
  put(face,batch,track(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),0,0,0)
 }
 function shadeGrid(mesh,shade){
  const g=mesh.geometry,uv=g.attributes.uv,rgb=[]
  for(let i=0;i<uv.count;i++){
   const tone=shade(uv.getX(i),1-uv.getY(i))
   rgb.push(...tone)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  mesh.material=track(mesh.material.clone());mesh.material.vertexColors=true
 }

 // Split the face at the oral aperture. The two boundary loops have matching
 // vertices along the cheeks and diverge only between the mouth corners.
 const span=.097,half=lite?12:22,cols=lite?104:164,above=lite?58:94,below=lite?22:34
 const corner=t=>1.633+.002*t+.0009*t**3
 const upperEdge=t=>corner(t)+(.011+.002*bell(abs(t),.24,.18))*(1-t*t)
 const lowerEdge=t=>corner(t)-.05*(1-t*t)**1.1
 const mix=(a,b,k)=>a+(b-a)*k
 const ease=k=>k<0?0:k>1?1:k*k*(3-2*k)
 const skull=grid(face,skin,cols,above+below+1,(u,v)=>{
  const i=Math.round(u*cols)-cols/2,j=Math.round(v*(above+below+1))
  const t=Math.max(-1,Math.min(1,i/half))
  const y=j<=above?mix(2.011,upperEdge(t),j/above):mix(lowerEdge(t),1.494,(j-above-1)/below)
  const [w,f,b]=section(y)
  const locked=ease((y-1.522)/.04)*ease((1.728-y)/.061)
  const a0=pi*(2*u-1)*(.48+.52*sq(2*u-1))
  const edge=Math.asin(Math.min(1,span/w))
  const lip=abs(i)<=half?Math.asin(Math.max(-1,Math.min(1,t*span/w))):
    Math.sign(i)*mix(edge,pi,(abs(i)-half)/(cols/2-half))
  const a=mix(a0,lip,locked),x=w*Math.sin(a),c=Math.cos(a)
  return [x,y,(b+f)/2+(f-b)*c/2+relief(x,y)*Math.max(0,c)]
 })
 const geo=skull.geometry,idx=geo.index.array
 const slit=6*(above*cols+cols/2-half)
 geo.setIndex([...idx.slice(0,slit),...idx.slice(slit+12*half)])
 geo.computeVertexNormals()
 // Smooth the duplicate seam outside the lips.
 const normals=geo.attributes.normal
 for(let i=0;i<=cols;i++)if(abs(i-cols/2)>half){
  const a=above*(cols+1)+i,b=a+cols+1
  const n=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize()
  normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z)
 }

 const color=new T.Color(),colors=[],pos=skull.geometry.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
  const occlude=z>.08?.29*bell(x,.093,.058)*bell(y,1.753,.028)+.25*bell(x,0,.059)*bell(y,1.675,.009)
   +.18*bell(x,.102,.014)*bell(y,1.634,.015)+.16*bell(x,0,.068)*bell(y,1.554,.01):0
  const tint=bell(y,1.674,.05)*bell(x,.147,.06)
  const side=1-.13*ease((x-.126)/.09)
  const stubbleTone=z>0?.12*bell(y,1.542,.041)+.14*bell(y,1.652,.012)*bell(x,0,.071):0
  const warmth=z>0?.13*bell(y,1.693,.024)*bell(x,0,.046):0
  const bounce=z>0?.14*bell(y,1.694,.027)*bell(x,.115,.066)+.13*bell(y,1.838,.032)*bell(x,.055,.081):0
  const brightness=(1-occlude-stubbleTone+bounce)*side*(.98+.04*random())
  color.setRGB(brightness,brightness*(1-.16*tint-warmth),brightness*(1-.18*tint-warmth))
  colors.push(color.r,color.g,color.b)
 }
 skull.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 skull.material=track(skin.clone());skull.material.vertexColors=true
 // Anchor fine skin texture to the head, independent of the camera and light.
 if(!lite){
  const res=192,data=new Uint8Array(res*res)
  for(let i=0;i<data.length;i++)data[i]=Math.floor(128+55*(random()+random()-1))
  const grain=track(new T.DataTexture(data,res,res,T.RedFormat))
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true;grain.repeat.set(5,2.4);grain.needsUpdate=true
  skull.material.bumpMap=grain;skull.material.bumpScale=.00033
 }
 // A close, graded cut following the skull under the braids.
 const cap=grid(face,hair,72,18,(u,v)=>{
  const a=(u*2-1)*pi,c=Math.cos(a)
  const hairline=1.739+.151*Math.max(c,0)**.54+.086*Math.min(c,0)+.006*Math.cos(7*a)
  const y=2.011-v*(2.011-hairline),[w,f,b]=section(y)
  const trim=.005-.008*ease((v-.88)/.12)
  return [(w+trim)*Math.sin(a),y+.003,(b+f)/2+((f-b)/2+trim)*c]
 })
 const shade=[],base=new T.Color(0x211719),temple=new T.Color(0xb27150)
 for(let i=0;i<cap.geometry.attributes.position.count;i++){
  const y=cap.geometry.attributes.position.getY(i)
  const fade=bell(y,1.737,.108)*Math.pow(abs(cap.geometry.attributes.position.getX(i))/.225,2)
  const tint=base.clone().lerp(temple,Math.min(.95,fade))
  shade.push(tint.r,tint.g,tint.b)
 }
 cap.geometry.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 cap.material=track(new T.MeshLambertMaterial({vertexColors:true}))
 // Variable-width ridges on the face, tapered at their ends.
 function ribbon(mat,xAt,yAt,width,rise,offset=.002,n=32){
  grid(face,mat,n,6,(u,v)=>{
   const x=xAt(u),y=yAt(u)+width(u)*(.5-v)
   return [x,y,front(x,y)+offset+rise*Math.sin(pi*v)*Math.sin(pi*u)]
  })
 }
 for(const s of [-1,1]){
  ball(face,skin,.213*s,1.704,-.012,.043,.073,.039).rotation.z=-s*.24
  ball(face,warm,.234*s,1.711,.013,.021,.042,.013).rotation.z=-s*.18
  tube(face,skin,[[s*.22,1.689,.028],[s*.232,1.723,.025],[s*.241,1.739,.012],[s*.243,1.711,.02]],.006,11)
  ball(face,silver,.23*s,1.656,.019,.008)
  const eye=new T.Group()
  face.add(eye);eyes.push(eye)
  eye.position.set(.088*s,1.752+.001*s,front(.088,1.752))
  // Bulged cornea nested inside an almond-shaped aperture.
  const eyeZ=(x,y)=>{
   const t=x/.042
   const dome=.021-.012*s*t-.011*t*t-.007*sq(y/.022)
   const socket=front(eye.position.x+x,eye.position.y+y)-eye.position.z
   return mix(dome,socket+.0006,ease((abs(t)-.63)/.37))
  }
  // Smiling lower lids lift the outer third, with a little less
  // aperture on the higher cheek. Both rims meet at the canthi.
  const lid=(t,top)=>{
   const a=t*s,w=1-t*t
   return .0011*a+w*(top?(.0128-.0004*s)*(1-.08*a+.2*a*a):-.0066+.0027*a+.0005*s)
  }
  const white=grid(eye,pearl,24,10,(u,v)=>{
   const t=u*2-1,x=t*.042,y=lid(t,true)*(1-v)+lid(t,false)*v
   return [x,y,eyeZ(x,y)]
  })
  shadeGrid(white,(u,v)=>{
   const value=(.2+.48*Math.sin(pi*u))*(.36+.62*ease(v*1.65))
   return [value,.95*value,.88*value]
  })
  for(const [mat,radius,dz] of [[iris,.0185,.0008],[black,.009,.0016]]){
   const disc=grid(eye,mat,28,10,(u,v)=>{
    const x=(u*2-1)*radius-.0022*s+.0015,h=radius*Math.sqrt(Math.max(0,1-sq(u*2-1)))
    const y=(1-v)*Math.min(lid(x/.042,true),.0027+h)+v*Math.max(lid(x/.042,false),.0027-h)
    return [x,y,eyeZ(x,y)+dz]
   })
   if(mat===iris)shadeGrid(disc,(u,v)=>{
    const f=(.45+1.86*v)*(1-.73*sq(2*u-1))
    return [f,f*.93,f*.87]
   })
  }
  // Reflections follow the cornea on both sides of the sloping face.
  for(const [x,y,r] of [[-.0035,.006,.0028],[.007,-.001,.0012]]){
   if(!lite||y>0)ball(eye,glint,x,y,eyeZ(x,y)+.0018,r,r*.86,r*.52)
  }
  const lids=[]
  for(const top of [false,true]){
   const points=[]
   for(let k=0;k<=16;k++){
    const t=k/8-1,x=t*.042,y=lid(t,top)
    points.push([x,y,eyeZ(x,y)+.0008])
   }
   tube(eye,top?beard:crease,points,top?.002:.00085,20)
   const cover=grid(face,skin,26,7,(u,v)=>{
    const t=u*2-1,x=t*.042,edge=lid(t,top),w=(1-t*t)*.015+.005
    const q=top?1-v:v,y=edge+(top?1:-1)*q*w
    const from=eye.position.z+eyeZ(x,edge)
    const to=front(x+eye.position.x,y+eye.position.y)
    return [x+eye.position.x,y+eye.position.y,from*(1-q)+to*q+.002*Math.sin(q*pi)]
   })
   shadeGrid(cover,(u,v)=>{
    const f=top?.57+.43*(1-v):.86+.16*v
    return [f,f*.94,f*.9]
   })
   const position=cover.geometry.attributes.position
   const closed=position.clone()
   for(let i=0;i<closed.count;i++){
    const t=(position.getX(i)-eye.position.x)/.042
    const falloff=top?Math.floor(i/27)/7:1-Math.floor(i/27)/7
    closed.setY(i,position.getY(i)-lid(t,top)*falloff)
   }
   cover.geometry.morphAttributes.position=[closed]
   cover.updateMorphTargets()
   lids.push(cover)
  }
  eye.userData.lids=lids
  const along=u=>s>0?u:1-u
  ribbon(beard,u=>s*(.035+.128*along(u)),u=>browLine(along(u),s),
   u=>(.014*Math.pow(1-along(u),.55)+.002)*Math.min(1,.25+along(u)*9)*(s>0?1-.99*bell(along(u),.747,.037):1),.004,.003)
  if(!lite){
   // Smile lifts the lower lid and gathers skin at the outside corner.
   ribbon(crease,u=>s*(.05+.083*along(u)),u=>1.735-.006*Math.sin(pi*u)+.004*along(u),
    u=>.0018*Math.sin(pi*u),.0005,.0012)
   ribbon(warm,u=>s*(.055+.077*along(u)),u=>1.762+.012*Math.sin(pi*u),
    u=>.0025*Math.sin(pi*u),.0007,.0009)
   for(let j=0;j<2;j++)ribbon(warm,u=>s*(.129+.032*along(u)),
    u=>1.751+(j-1)*.004+(.009*j-.012)*along(u),u=>.0012*Math.sin(pi*u),.0003,.0012)
   ribbon(warm,u=>s*(.073+.039*along(u)+.008*Math.sin(pi*u)),
    u=>creaseLine(along(u)),u=>.003*Math.sin(pi*u),.0005,.0009)
  }
  ball(face,nostril,s*.03,1.67,front(.03,1.67)+.001,.011,.004,.004).rotation.y=s*.18
  ribbon(beard,u=>s*(.001+.105*along(u)),u=>mustache(along(u)),
   u=>.009+.003*Math.sin(pi*u)-.007*along(u)**4,.004,.003)
 }
 // A rolled lip turns back into the mouth. Teeth are behind the vermilion
 // edge, and the oral cavity closes at the back, never at the skin surface.
 const crown=t=>corner(t)-(.005+.001*bell(t,0,.19)+.0025*sq(t))*(1-t*t)
 const lowerRim=t=>corner(t)-.0345*(1-t*t)**1.06
 const root=(t,y)=>front(t*span,y)
 const topRoll=[
  [0,0],[.14,.003],[.35,.007],[.63,.01],[.88,.009],[1,.006],[1.10,-.003],[1.23,-.022]
 ]
 const baseRoll=[
  [0,0],[.17,.003],[.4,.008],[.63,.011],[.84,.01],[1,.007],[1.11,-.004],[1.23,-.024]
 ]
 function lipSurface(hi,profile){
  const tint=[]
  const lip=grid(face,skin,2*half,profile.length-1,(u,v)=>{
   const t=u*2-1,j=Math.round((hi?v:1-v)*(profile.length-1))
   const [f,dz]=profile[j],w=Math.sqrt(1-t*t)
   const y=hi?mix(upperEdge(t),crown(t),f):mix(lowerEdge(t),lowerRim(t),f)
   const tone=new T.Color(0xb86e4b).lerp(hi?upper.color:lower.color,Math.min(1,f*3))
   if(j>=5)tone.lerp(mouth.color,(j-5)/2)
   tone.multiplyScalar(1-.32*t*t)
   tint.push(tone.r,tone.g,tone.b)
   return [span*t,y,root(t,y)+dz*w]
  })
  lip.geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  lip.material=track(new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x593835,side:T.DoubleSide}))
 }
 lipSurface(true,topRoll)
 lipSurface(false,baseRoll)
 const cavity=grid(face,mouth,2*half,14,(u,v)=>{
  const t=u*2-1,y=mix(crown(t),lowerRim(t),v)
  return [span*t,y,root(t,y)-(.006+.043*Math.sin(v*pi))*Math.sqrt(1-t*t)]
 })
 cavity.material.side=T.DoubleSide
 // Vary incisor and canine widths and sink the back teeth into shadow.
 const edges=[0,.237,.433,.606,.77,.932]
 const lengths=[.0208,.0188,.0192,.017,.014]
 const teeth=grid(face,enamel,100,12,(u,v)=>{
  const section=Math.min(9,Math.floor(u*10)),s=section<5?-1:1
  const k=s<0?4-section:section-5
  const q=s<0?1-(u*10-section):u*10-section
  const t=s*mix(edges[k],edges[k+1],q),w=1-t*t
  const bottom=crown(t)-(lengths[k]+.0005*s)*w**.72+.0013*(q*2-1)**4
  const y=mix(crown(t)+.004*w,bottom,v)
  const z=.229-.047*t*t-.001*(2*q-1)**4-.004*(v-.46)**2
  return [t*span,y,z]
 })
 const enamelShade=[]
 for(let j=0;j<=12;j++)for(let i=0;i<=100;i++){
  const k=(.96-.85*sq(i/50-1))*(.49+.51*ease(j/7))*(1-.09*Math.pow(Math.cos(pi*i/10),8))
  enamelShade.push(k,k,k)
 }
 teeth.geometry.setAttribute('color',new T.Float32BufferAttribute(enamelShade,3))
 teeth.material=track(new T.MeshPhongMaterial({color:0xfff6eb,vertexColors:true,specular:0x635143,shininess:25}))
 grid(face,tongue,28,6,(u,v)=>{
  const t=(u*2-1)*.68,y=lowerRim(t)+(.004-.006*v)*(1-sq(t/.68))
  return [span*t,y,.21-.031*t*t+.004*Math.sin(v*pi)]
 })
 const bottomTeeth=grid(face,enamel,48,4,(u,v)=>{
  const t=(u*2-1)*.66,y=lowerRim(t)+(.002-.005*v)*(1-sq(t/.66))-.001*sq(Math.cos(u*8*pi))
  return [t*span,y,.219-.024*t*t-.0012*sq(Math.cos(u*8*pi))]
 })
 shadeGrid(bottomTeeth,(u,v)=>{
  const k=.22*(1-.44*sq(2*u-1))*(1-.42*v)
  return [k,k*.81,k*.7]
 })
 for(const s of [-1,1]){
  // Smile dimples run into the nasolabial fold.
  ribbon(crease,u=>s*(.09+.021*(s>0?u:1-u)),u=>1.642-.022*(s>0?u:1-u),
   u=>.003*Math.sin(pi*u),.001,.0005)
 }

 ribbon(stubble,u=>(u-.5)*.046,u=>1.551-.005*Math.sin(u*pi),u=>.013*Math.sin(pi*u),.002)
 ribbon(beard,u=>(u-.5)*.178,u=>chinLine((u-.5)*.178)+.013,u=>.034*Math.sin(pi*u),.003)
 finishHair()
}
