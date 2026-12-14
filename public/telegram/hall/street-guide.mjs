import {laneCentres,crossings,centres} from './street-plan.mjs?v=5'
// Manual walking only. Click-to-walk already follows a complete route.
// Keep the current detour until its corner is clear, so a centred stick
// cannot oscillate between the two sides of a post.
export function streetGuide(routes){
 let course=[],axis=null,miss=null
 function reset(){course=[];axis=null;miss=null}
 function plan(p,dx,dz){
  const forward=q=>(q.x-p.x)*dx+(q.z-p.z)*dz
  const lateral=q=>Math.abs((q.x-p.x)*dz-(q.z-p.z)*dx)
  const ahead=(d,side=0)=>({x:p.x+d*dx+side*dz,z:p.z+d*dz-side*dx})
  // Try to regain the original line; if a facade is in the way, look
  // for a parallel continuation on this side of the nearest junction.
  const choices=[]
  const cross=Math.abs(dz)>.96?crossings.find(z=>Math.abs(p.z-z)<2.12):undefined
  // At a square, a short legal segment may still end in the pocket
  // behind a shop. Aim beyond the first row of doorposts.
  const bend=cross!=null
  const idx=crossings.indexOf(cross)
  const main=bend&&Math.abs(p.x-centres[dz>0?idx+1:idx])<4.24
  const width=main?8.2:4.2
  if(bend){
   const z=cross+Math.sign(dz)*6.3
   const next=centres[dz>0?idx:idx+1]
   for(const c of laneCentres(main?next:p.x,z)){
    if(lateral(c)<=width)choices.push(c)
   }
  }
  for(const d of [4.6,3.2]){
   const q=ahead(d)
   choices.push(q)
   // Take the mouth of the next street before reaching the blind corner.
   if(Math.abs(dz)>.96)for(const c of laneCentres(q.x,q.z)){
    if(lateral(c)<=width)choices.push(c)
   }
  }
  for(const side of [.86,-.86,1.65,-1.65,2.5,-2.5,3.4,-3.4,4.15,-4.15]){
   for(const d of [4.6,3.2])choices.push(ahead(d,side))
  }
  // If already wedged behind a jamb beside another obstacle, a short
  // sidestep can be the only exit. Never start by turning straight back.
  const pinned=!routes.clear(p,ahead(.4))
  let sidestep=null
  for(const q of choices){
    const d=forward(q)
    if(!routes.legal(q))continue
    const path=routes.route(p,q)
    let last=p,length=0,sideways=false
    for(const step of path){
     const segment=Math.hypot(step.x-last.x,step.z-last.z)
     const progress=forward(step)-forward(last)
     if(lateral(step)>width)break
     if(progress<-.045){
      if(!pinned||forward(step)<-.84||progress<-.52*segment)break
      sideways=true
     }
     length+=segment
     last=step
    }
    if(last!==q||length>d+(main?7.6:3.65))continue
    if(!sideways)return path
    sidestep??=path
  }
  return sidestep||[]
 }
 function step(p,x,z){
  const speed=Math.hypot(x,z)
  if(speed<1e-6)return p
  const dx=x/speed,dz=z/speed
  if(!axis||axis.x*dx+axis.z*dz<.96){reset();axis={x:dx,z:dz}}
  if(!course.length){
   const reach=Math.abs(dz)>.96&&crossings.some(z=>Math.abs(p.z-z)<2.02)?4.4:1.85
   const ahead={x:p.x+dx*reach,z:p.z+dz*reach}
   if(routes.clear(p,ahead))return {x:p.x+x,z:p.z+z}
   if(!miss||Math.hypot(p.x-miss.x,p.z-miss.z)>.25){
    course=plan(p,dx,dz)
    miss=course.length?null:{x:p.x,z:p.z}
   }
  }
  if(!course.length)return routes.slide(p,x,z)
  const q=course[0],u=q.x-p.x,v=q.z-p.z,n=Math.hypot(u,v)
  if(n<=speed){course.shift();return q}
  return {x:p.x+u*speed/n,z:p.z+v*speed/n}
 }
 return {step,reset,get guiding(){return course.length>0}}
}
