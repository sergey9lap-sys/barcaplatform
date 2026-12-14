import {gate,laneCentres} from './street-plan.mjs?v=5'
// Street navigation uses the screen position of the feet, not the horizon,
// as the boundary between a step forward and an intentional step back.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

export function streetPath(routes,pos,ground,ray,offset){
 const forward=offset<0
 const dir=forward?-1:1
 const dz=ground?(ground.z-pos.z)*dir:Infinity
 // A tap around the shoes is usually aimed just ahead. On an uphill
 // stretch a near face of the slope can also be hit before the goal.
 if(!forward&&(!ground||dz<.16))return []
 const depth=forward?Math.min(pos.z-gate.steps,clamp(dz,.95,10.5)):Math.min(6,dz)
 if(depth<.025)return []
 let x=ground&&dz>.05?pos.x+(ground.x-pos.x)*Math.min(1,depth/dz):
  pos.x+(pos.z-depth-ray.origin.z)*ray.direction.x/Math.min(-.01,ray.direction.z)
 const z=pos.z+depth*dir
 // Follow the dogleg up to the ground when tapping straight ahead.
 // Keep the last step away from the ceramic balustrades.
 if(z< -47&&z> -53&&Math.abs(x-pos.x)<1.45){
  const centre=laneCentres(x,z)[0]
  if(centre)x=centre.x+clamp(x-centre.x,-1.24,1.24)
 }
 const goal={x,z}
 function usable(q){
  if(!routes.legal(q))return
  const path=routes.route(pos,q)
  if(!path.length)return
  let len=0,last=pos
  for(const p of path){
   if((p.z-last.z)*dir<-.08)return
   len+=distance(last,p);last=p
  }
  // Do not route around a building to a hidden parallel street.
  if(len<distance(pos,q)*1.45+1)return path
 }
 const direct=usable(goal)
 if(direct)return direct
 // At a T-junction the next street may be offset several metres. Prefer
 // its mouth to the dead end below an unwalkable facade.
 const blocked=!routes.legal(goal)&&!routes.legal({x:goal.x+.9,z})&&!routes.legal({x:goal.x-.9,z})
 if((forward?z< -47&&pos.z> -53:z> -53&&pos.z< -47)||blocked){
  for(const d of [depth,depth+1.7,depth+3.3]){
   for(const centre of laneCentres(x,pos.z+dir*d)){
    if(Math.abs(centre.x-x)>(forward?8.8:4.2))continue
    const path=routes.route(pos,centre)
    if(path.length&&path.every((p,i)=>(p.z-(i?path[i-1]:pos).z)*dir>=-.08))return path
   }
  }
 }
 // Try the closest paving first, then fan out toward an open junction.
 // Sample in street coordinates so this works on narrow and wide screens.
 const candidates=[]
 for(const dz of [0,-.55,.55,-1.2,1.2,-2.4,-4,-6,-8,-9.5]){
  if(depth+dz<.32)continue
  for(let i=0;i<=36;i++){
   const dx=Math.ceil(i/2)*.37*(i%2?-1:1)
   const p={x:x+dx,z:goal.z+dir*dz}
   if(routes.legal(p))candidates.push({p,score:dx*dx+dz*dz*(dz<0?1.35:1)})
  }
 }
 candidates.sort((a,b)=>a.score-b.score)
 for(const {p} of candidates.slice(0,12)){
  const path=usable(p)
  if(path)return path
 }
 // A distant tap beyond a bend should still carry us up to the corner.
 for(let i=10;i>0;i--){
  const z=pos.z+dir*depth*i/11
  for(const u of [.8,.4,0]){
   const q={x:pos.x+(x-pos.x)*i/11*u,z}
   if(distance(pos,q)>.23&&routes.clear(pos,q))return [q]
  }
 }
 return []
}

// Use the rendered sign and door outlines, including their rotation, rather
// than an invisible box extending down to the road. Padding is in CSS px.
export function streetEntrance(areas,camera,rect,point,pos,alpha){
 let best=Infinity,hit=-1
 for(const {i,group,points,sign,z,x} of areas){
  const depth=pos.z-z
  if(depth< -3.1||depth>11||Math.abs(x-pos.x)>7.3||alpha(group)<.48)continue
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
  for(const vertex of points){
   const v=vertex.clone().project(camera)
   if(v.z< -1||v.z>1)continue
   const u=(1+v.x)*rect.width/2,w=(1-v.y)*rect.height/2
   l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,w);b=Math.max(b,w)
  }
  if(r<2||l>rect.width-2||b<0||t>rect.height||r-l<3)continue
  const dx=Math.max(l-point.x,point.x-r,0),dy=Math.max(t-point.y,point.y-b,0)
  // Keep the central walking corridor free from neighbouring touch padding.
  if(Math.abs(point.x-rect.width/2)<rect.width*.14&&(dx>0||dy>0))continue
  if(dx>Math.max(sign?10:6,(44-r+l)/2)||dy>Math.max(sign?8:4,(44-b+t)/2))continue
  const score=(dx+dy)*3+depth*.4+(sign?0:.14)
  if(score<best){hit=i;best=score}
 }
 return hit
}
