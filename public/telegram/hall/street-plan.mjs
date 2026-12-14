// The walkable footprint is the union of strips. Every edge is linear within a
// strip, so the same limits describe the paving, sliding and route visibility.
export const rows=[4,-2,-14,-20,-32,-38,-56,-62]
export const centres=[0,3,-2,2]
export const crossings=[-8,-26,-44]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const mix=(a,b,f)=>a+(b-a)*f
export const centreAt=i=>centres[Math.floor(i/2)]
export function rowAt(z){
 let i=0
 while(i<7&&z<(rows[i]+rows[i+1])*.5)i++
 return i
}
// Coordinates below are also used by the rendered parapet and apron.
// Keep the avatar centre outside the stone cap even at full stride.
export const gate={x:2,z:-64.4,edge:.325,half:1.115,rampEnd:-66.6,steps:-74.42}
const clearance=.47
const gateNear=gate.z+gate.edge+clearance,gateFar=gate.z-gate.edge-clearance
const opening=[gate.x,gate.half-clearance]
const levels=[[7,0],[-5,0],[-11,.66],[-23,.66],[-29,.24],[-41,.24],[-47,1.32],[-53,3.48],[gate.z,3.48],[gate.rampEnd,3.125],[gate.steps,3.125]]
export function height(z){
 for(let j=1;j<levels.length;j++){
  const [a,u]=levels[j-1],[b,v]=levels[j]
  if(z>=b)return mix(u,v,clamp((a-z)/(a-b),0,1))
 }
 return 3.125
}
// [near z, far z, [near centre, near half-width, far centre, far half-width]...]
export const strips=[
 [6.6,-5,[0,4.28]],
 [-5,-11,[2,15]],
 [-11,-14,[-10,2,-10,4.6],[3,4.02],[14,1.86,13.1,1.72]],
 [-14,-17,[-10,4.6],[3,4.02],[13.1,1.72,14,1.8]],
 [-17,-20,[-10,4.6],[3,4.02],[14,1.8,15.4,1.8]],
 [-20,-23,[-10,4.6,-10,2],[3,4.02],[15.4,1.8,14.5,1.8]],
 [-23,-29,[1,17]],
 [-29,-32,[-13,1.9,-12.5,1.67],[-2,4.12],[11,2.2,11,4.8]],
 [-32,-35,[-12.5,1.67,-13.45,1.67],[-2,4.12],[11,4.8]],
 [-35,-38,[-13.45,1.67,-14.1,1.78],[-2,4.12],[11,4.8]],
 [-38,-41,[-14.1,1.78,-13.1,1.8],[-2,4.12],[11,4.8,11,2.2]],
 [-41,-47,[1,17]],
 [-47,-49,[4.52,2.6,3.33,2.62]],
 [-49,-51,[3.33,2.62,1.25,2.93]],
 [-51,-53,[1.25,2.93,2,3.88]],
 [-53,gateNear,[2,4.26]],
 [gateNear,gate.z,opening],
 [gate.z,gateFar,opening],
 [gateFar,gate.rampEnd,[gate.x,4.26]],
 [gate.rampEnd,-71.9,[gate.x,4.26]],
 [-71.9,gate.steps,[gate.x,1.48]]
]
// Leave shoulder room along the face of each block. Keep the streets straight
// across the inset so lane widths and bends still coincide with the paving.
const bands=[]
for(const [a,b,...parts] of strips){
 const lanes=parts.map(([x,w,y=x,r=w])=>{
  // Guard against the square corners of the staggered ceramic blocks.
  // The strips still describe the full paving, not the player's centre.
  const inset=a<=-47&&b>=-53 ? .84 :
   parts.length>1&&Math.abs(x)>6 ? .36 :
   parts.length>1 ? .32 : 0
  return [x-w+inset,x+w-inset,y-r+inset,y+r-inset]
 })
 const apron=.94
 if(parts[0][1]>10){
  bands.push({a:a-apron,b:b+apron,lanes})
  continue
 }
 if(crossings.includes(a+3))bands.push({a:a+apron,b:a,lanes:lanes.map(([x,y])=>[x,y,x,y])})
 bands.push({a,b,lanes})
 if(crossings.includes(b-3))bands.push({a:b,b:b-apron,lanes:lanes.map(([,,x,y])=>[x,y,x,y])})
}
// Where a square narrows into one or more streets, mark only the gaps
// between walkable lanes. These are the same insets used by clear().
export function crossingEdges(){
 const edges=[]
 for(const z of crossings){
  const square=bands.find(band=>band.b<z&&z<band.a)
  for(const dir of [-1,1]){
   const edge=dir>0?square.a:square.b
   const next=bands.find(band=>Math.abs((dir>0?band.b:band.a)-edge)<1e-5)
   const [left,right]=square.lanes[0]
   let from=left
   for(const [lo,hi] of next.lanes){
    if(lo>from)edges.push({from,to:lo,z:edge,dir})
    from=hi
   }
   if(from<right)edges.push({from,to:right,z:edge,dir})
  }
 }
 return edges
}
const within=(x,l,h)=>x>=l-1e-6&&x<=h+1e-6
function inLane(lane,x,f){
 return within(x,mix(lane[0],lane[2],f),mix(lane[1],lane[3],f))
}
// Legal street centres at a given depth, in order of proximity to a tap.
export function laneCentres(x,z){
 const choices=[]
 for(const band of bands){
  if(!within(z,band.b,band.a))continue
  const f=(band.a-z)/(band.a-band.b)
  for(const [l,r,u,v] of band.lanes)choices.push({x:mix((l+r)/2,(u+v)/2,f),z})
 }
 return choices.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))
}
export function inStreet({x,z}){
 return bands.some(({a,b,lanes})=>within(z,b,a)&&lanes.some(l=>inLane(l,x,(a-z)/(a-b))))
}
export function address(pos){
 const {x,z}=pos
 if(z<=-73.55)return 'camp'
 if(z<=gate.z)return 'esplanade'
 const cross=crossings.findIndex(a=>Math.abs(z-a)<2.99)
 if(cross>=0)return 'cross'+cross
 if(z< -11&&z> -23)return x< -3?'cloister':x>9?'east':'main'
 if(z< -29&&z> -41)return x>4?'patio':x< -9?'west':'main'
 return z<=-47&&z> -53?'hill':'main'
}
export const stops={
 cross0:{x:1.5,z:-8},cross1:{x:.5,z:-26},cross2:{x:3,z:-44},
 cloister:{x:-10,z:-14.85},east:{x:14,z:-17},west:{x:-13.45,z:-35},patio:{x:11,z:-32.6},
 hill:{x:3.33,z:-49},camp:{x:gate.x,z:gate.steps+.12}
}
export const placards=[
 {x:-10,z:-17.35,r:1.68},{x:11,z:-35.82,r:1.91},
 {x:-13.38,z:-26,r:.7},{x:13.38,z:-26,r:.7}
]
export function rowEntry(i){return {x:centreAt(i),z:rows[i]+1.44}}
export function streetRoutes(solids){
 const legal=p=>inStreet(p)&&solids.every(c=>(p.x-c.x)**2+(p.z-c.z)**2>=c.r**2-1e-7)
 function clear(p,q){
  const dx=q.x-p.x,dz=q.z-p.z,d2=dx*dx+dz*dz
  if(!inStreet(p)||!inStreet(q))return false
  if(Math.abs(dz)<1e-7){
   if(!bands.some(({a,b,lanes})=>within(p.z,b,a)&&lanes.some(l=>inLane(l,p.x,(a-p.z)/(a-b))&&inLane(l,q.x,(a-q.z)/(a-b)))))return false
  }else{
   for(const {a,b,lanes} of bands){
    const lo=Math.max(b,Math.min(p.z,q.z)),hi=Math.min(a,Math.max(p.z,q.z))
    if(hi-lo<1e-7)continue
    const x=p.x+(lo-p.z)/dz*dx,y=p.x+(hi-p.z)/dz*dx
    if(!lanes.some(l=>inLane(l,x,(a-lo)/(a-b))&&inLane(l,y,(a-hi)/(a-b))))return false
   }
  }
  for(const c of solids){
   const k=clamp(((c.x-p.x)*dx+(c.z-p.z)*dz)/(d2||1),0,1)
   if((p.x+dx*k-c.x)**2+(p.z+dz*k-c.z)**2<c.r**2-1e-7)return false
  }
  return true
 }
 const nodes=[]
 function add(x,z){
  if(legal({x,z})&&!nodes.some(p=>p.x===x&&p.z===z))nodes.push({x,z})
 }
 for(const {a,b,lanes} of bands)for(const [l,r,u,v] of lanes){
  add(l+.09,a);add(r-.09,a);add(u+.09,b);add(v-.09,b)
 }
 for(const c of solids)for(let i=0;i<10;i++){
  const a=i*Math.PI/5,r=c.r*1.076
  add(c.x+Math.sin(a)*r,c.z+Math.cos(a)*r)
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const edges=nodes.map(()=>[])
 for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++)if(clear(nodes[i],nodes[j])){
  const d=distance(nodes[i],nodes[j]);edges[i].push([j,d]);edges[j].push([i,d])
 }
 function route(start,end){
  if(!legal(start)||!legal(end))return []
  if(clear(start,end))return [end]
  const n=nodes.length,parent=new Int16Array(n).fill(-1),seen=new Uint8Array(n)
  const cost=nodes.map(p=>clear(start,p)?distance(start,p):Infinity)
  const toGoal=nodes.map(p=>distance(p,end))
  for(let i=0;i<n;i++){
   let best=Infinity,k=-1
   for(let j=0;j<n;j++)if(!seen[j]&&cost[j]+toGoal[j]<best){best=cost[j]+toGoal[j];k=j}
   if(k<0)break
   if(clear(nodes[k],end)){
    const path=[end]
    for(let j=k;j>=0;j=parent[j])path.unshift(nodes[j])
    return path
   }
   seen[k]=1
   for(const [j,d] of edges[k])if(cost[j]>cost[k]+d){cost[j]=cost[k]+d;parent[j]=k}
  }
  return []
 }
 function slide(p,x,z){
  const next={x:p.x+x,z:p.z+z}
  if(clear(p,next))return next
  // Project the attempted step onto a curb or the rim of a planter.
  let best=p,gain=0
  function tryAxis(u,v){
   const k=(x*u+z*v)/(u*u+v*v||1),point={x:p.x+k*u,z:p.z+k*v},score=k*(x*u+z*v)
   if(score>gain&&clear(p,point)){gain=score;best=point}
  }
  tryAxis(1,0);tryAxis(0,1)
  for(const c of solids)if(distance(p,c)<c.r+.3)tryAxis(c.z-p.z,p.x-c.x)
  for(const {a,b,lanes} of bands)if(within(p.z,b,a))for(const [l,r,u,v] of lanes){
   tryAxis(u-l,b-a);tryAxis(v-r,b-a)
  }
  return best
 }
 return {bound:p=>({x:p.x,z:p.z}),legal,clear,slide,route}
}
