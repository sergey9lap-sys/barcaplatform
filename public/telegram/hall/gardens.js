// Static, seeded foliage. Keep one indexed mesh per colour per tree for the existing sight batches.
export function garden({T,put,wood,stone,lite},wind=m=>m){
 const foliage=[0x144537,0x25704c,0x568738,0x95ae4a].map(c=>wind(stone(c),.026))
 const fruit=wind(stone(0xf28b28),.021)
 const mandarin=lite?fruit:wind(stone(0xffb337),.021)
 function tree(g,x,y,z,h,r,seed=0){
  let state=(1931+Math.round(Math.abs(x*231+z*151+h*93+seed*37)))%2147483646
  const rand=()=>((state=state*16807%2147483647)/2147483647)
  const groups=new Map()
  const V=(...args)=>new T.Vector3(...args)
  function poly(mat,points,faces){
   if(!groups.has(mat))groups.set(mat,{v:[],i:[]})
   const {v,i}=groups.get(mat),offset=v.length/3
   for(const p of points)v.push(p.x,p.y,p.z)
   for(const k of faces)i.push(offset+k)
  }
  function twig(a,b,width){
   const d=b.clone().sub(a).normalize(),u=d.clone().cross(V(0,0,1)).normalize(),v=d.clone().cross(u)
   const ring=[]
   for(let k=0;k<6;k++){
    const t=k*Math.PI/3,n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
    ring.push(a.clone().addScaledVector(n,width),b.clone().addScaledVector(n,width*.61))
   }
   const faces=[]
   for(let k=0;k<12;k+=2)faces.push(k,(k+2)%12,k+1,k+1,(k+2)%12,(k+3)%12)
   poly(wood,ring,faces)
  }
  function cluster(mat,p,w,t,d,jitter){
   const points=[],faces=[]
   for(let j=0;j<6;j++)for(let k=0;k<8;k++){
    const a=(k+.4*(j%2))*Math.PI/4,b=j*Math.PI/5,rr=Math.sin(b)*(1+jitter*(rand()-.5))
    points.push(p.clone().add(V(Math.sin(a)*w*rr,Math.cos(b)*t,Math.cos(a)*d*rr)))
    if(j<5){
     const i=8*j+k,n=j*8+(k+1)%8
     faces.push(i,i+8,n,n,i+8,n+8)
    }
   }
   poly(mat,points,faces)
  }
  const bend=V(.061*r,h*.39,-.053*r)
  twig(V(0,0,0),bend,.112*r)
  twig(bend,V(-.12*r,h,.11*r),.081*r)
  if(!lite)for(let j=0;j<6;j++){
   const a=j*Math.PI/3+seed
   twig(V(.16*r*Math.cos(a),0,.16*r*Math.sin(a)),bend.clone().multiplyScalar(.39),.056*r)
  }
  const crown=1+.13*Math.sin(seed*37),broad=seed%3===1
  const count=lite?5:10
  for(let j=0;j<count;j++){
   const a=j*2.4+seed,reach=r*(.56-.36*j/count)*(1+.14*Math.sin(2*a))
   const center=V(Math.cos(a)*reach,h+r*crown*(j/count-.37),Math.sin(a)*reach)
   twig(bend.clone().lerp(V(0,h,0),j/count*.72),center,.048*r)
   cluster(foliage[j<count*.27?0:j<count*.68?1:2],center,r*(broad?.59:.47),r*(broad?.36:.44)*crown,r*.46,.36)
   if(!lite)for(let i=0;i<24;i++){
    const yaw=rand()*6.28,slope=rand()*2-1,t=Math.sqrt(1-slope*slope)
    const axis=V(Math.sin(yaw)*t,slope,Math.cos(yaw)*t)
    const o=center.clone().addScaledVector(axis,r*.355),width=V(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(r*.067)
    const mid=o.clone().addScaledVector(axis,r*.14),tip=o.clone().addScaledVector(axis,r*.26)
    tip.y-=r*.074;mid.y+=r*.06
    const mat=foliage[Math.max(0,Math.min(3,Math.floor(j/count*2+slope+rand()*1.6)))]
    poly(mat,[o,mid.clone().add(width),mid.clone().sub(width),tip,mid.clone().add(V(0,r*.027,0))],[0,4,1,0,2,4,4,3,1,4,2,3])
   }
   if(!broad&&(j%2===0||!lite)){
    const p=center.clone().add(V(Math.cos(a)*.427*r,-.216*r,Math.sin(a)*.427*r))
    const size=r*(.069+.014*Math.cos(a*3))
    cluster(j%3===0?mandarin:fruit,p,size,size*1.06,size,.028)
    if(!lite){
     const stem=p.clone().add(V(0,size,0))
     twig(center.clone().lerp(stem,.82),stem,.014*r)
     const axis=V(-Math.sin(a),0,Math.cos(a))
     const mid=stem.clone().addScaledVector(axis,.08*r)
     mid.y+=r*.037
     poly(foliage[2],[stem,mid.clone().add(V(0,.027*r,0)),mid.clone().sub(V(0,.027*r,0)),
      stem.clone().addScaledVector(axis,.176*r)],[0,1,2,1,3,2,2,1,0,2,3,1])
    }
   }
  }
  for(const [material,{v,i}] of groups){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2))
   geo.setIndex(i);geo.computeVertexNormals()
   put(g,geo,material,x,y,z)
  }
 }
 return tree
}

// Pinnate crowns: two ranks of drooping leaflets along each arched midrib.
// Each crown contributes two indexed meshes, regardless of leaflet count.
export function palmCrown({T,put,lite},parent,x,y,z,r,dark,bright){
 const count=lite?10:16,n=lite?7:14
 for(const level of [0,1]){
  const v=[],tri=[]
  for(let k=level;k<count;k+=2){
   const a=k*2.39996,c=Math.cos(a),s=Math.sin(a),lift=.42+.24*(k%3)+.19*level
   const reach=.85+.14*Math.cos(k*7)+.04*Math.sin(x+k)
   const point=(t,w,d)=>{
    const u=reach*t,h=lift*Math.sin(t*2.28)-.84*t*t-d
    v.push((c*u-s*w)*r,h*r,(s*u+c*w)*r)
    return v.length/3-1
   }
   for(let i=0;i<n;i++){
    const t=i/n,q=1/n,width=.018*(1-.64*t)
    const a=point(t,-width,0),b=point(t,width,0),c=point(t+q,-width,.005),d=point(t+q,width,.005)
    tri.push(a,b,c,b,d,c)
    for(const sign of [-1,1]){
     const w=sign*(.048+.124*Math.sin(t*3.34))*(1+.16*Math.sin(i*3.8+sign*k))
     const j=point(t,0,0),m=point(t+q*.86,0,0)
     const ridge=point(t+.067,w*.6,.018),tip=point(t+.145,w,.09+.091*t+.028*Math.sin(i+k))
     if(sign>0)tri.push(j,ridge,m,m,ridge,tip)
     else tri.push(j,m,ridge,m,tip,ridge)
    }
   }
  }
  // Make undersides visible from the low street camera without changing shared materials.
  const len=v.length/3
  v.push(...v)
  for(let i=tri.length-1;i>=0;i--)tri.push(tri[i]+len)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2))
  geo.setIndex(tri);geo.computeVertexNormals()
  put(parent,geo,level?bright:dark,x,y,z)
 }
}
