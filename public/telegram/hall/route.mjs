// Coordinates in metres. The radius includes the walking figure's shoulders.
export const cups=[
 {year:1992,city:'WEMBLEY',x:0,z:-4.55,r:1.48},
 {year:2006,city:'PARIS',x:-3.10,z:-2.27,r:1.31},
 {year:2009,city:'ROMA',x:-3.14,z:3.93,r:1.31},
 {year:2011,city:'WEMBLEY',x:3.10,z:-2.27,r:1.31},
 {year:2015,city:'BERLIN',x:3.14,z:3.93,r:1.31}
];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createRoutes(cups,minZ=-6.39){
const bound=p=>({x:Math.max(-4.78,Math.min(4.78,p.x)),z:Math.max(minZ,Math.min(6.48,p.z))});
function legal(p){return dist(bound(p),p)<.00001&&cups.every(c=>dist(c,p)>=c.r)}
function clear(a,b){
 const x=b.x-a.x,z=b.z-a.z;
 return cups.every(c=>{
  const t=Math.min(1,Math.max(0,((c.x-a.x)*x+(c.z-a.z)*z)/(x*x+z*z||1)));
  return Math.hypot(a.x+x*t-c.x,a.z+z*t-c.z)>=c.r-.000001
 })
}
const corners=cups.flatMap(c=>Array.from({length:16},(_,k)=>({x:c.x+(c.r+.05)*Math.sin(k*Math.PI/8),z:c.z+(c.r+.05)*Math.cos(k*Math.PI/8)}))).filter(legal);
const edges=corners.map((p,i)=>corners.map((q,j)=>i!==j&&clear(p,q)?dist(p,q):Infinity));
function route(start,end){
 if(!legal(end))return [];
 if(clear(start,end))return [end];
 const nodes=[...corners,end],N=nodes.length,via=new Int16Array(N).fill(-1),seen=new Uint8Array(N);
 const cost=nodes.map(v=>clear(start,v)?dist(start,v):Infinity);
 for(let i=0;i<N;i++){
  let k=-1;
  for(let j=0;j<N;j++)if(!seen[j]&&Number.isFinite(cost[j])&&(k<0||cost[j]<cost[k]))k=j;
  if(k<0)return [];
  if(k===N-1){const out=[];for(let j=k;j>=0;j=via[j])out.unshift(nodes[j]);return out}
  seen[k]=1;
  for(let j=0;j<N;j++){
   const d=cost[k]+(j===N-1?(clear(nodes[k],end)?dist(nodes[k],end):Infinity):edges[k][j]);
   if(!seen[j]&&d<cost[j]){cost[j]=d;via[j]=k}
  }
 }
 return []
}
function slide(a,x,z){
 for(const c of cups){
  const u=(a.x-c.x)/dist(a,c),v=(a.z-c.z)/dist(a,c),dot=x*u+z*v;
  if(dot<0&&dist(a,c)+dot<c.r){x-=u*dot;z-=v*dot}
 }
 const next=bound({x:a.x+x,z:a.z+z});
 return legal(next)&&clear(a,next)?next:a
}

return {bound,legal,clear,route,slide}
}
export const {bound,legal,clear,route,slide}=createRoutes(cups);
export function approach(p,i){
 const a=p.angle??(i?-Math.sign(p.x)*.95:-.87);
 return {x:p.x+Math.sin(a)*(p.r+.36),z:p.z+Math.cos(a)*(p.r+.36)}
}
