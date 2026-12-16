// Keep the street fixed in world space. An obstruction is one rigid assembly
// (e.g. a lamp with its glass and post), never a cut through unrelated meshes.
// Only split the static draw batch while different parts need different alpha.
const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t)}
export function streetSight(T,track){
 const owners=new WeakMap(),zones=[],batches=[],translucent=new Map()
 const box=new T.Box3()
 // Curbs, plinths and planter rims stay in the permanent static batch.
 const footings=new WeakSet()
 function fixed(object){footings.add(object);return object}
 function watch(...groups){
  const zone={bounds:new T.Box3(),parts:[],live:[],alpha:1,groups,overStreet:groups.some(g=>g.userData.overStreet)}
  zones.push(zone)
  for(const g of groups)owners.set(g,zone)
  return groups[0]
 }
 function prepare(root){
  function visit(o,parent,live){
   if(footings.has(o))return
   const zone=owners.get(o)||parent
   if(zone&&o.isMesh){
    owners.set(o,zone)
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)
    // A pool of light or a contact shadow is not a solid obstruction.
    if(!o.material.transparent&&box.max.y-box.min.y>.035){
     zone.bounds.union(box)
     zone.parts.push(box.clone())
    }
    if(live)zone.live.push([o,o.material,null])
   }
   for(const child of o.children)visit(child,zone,live)
  }
  visit(root,null,false)
  for(const zone of zones){
   for(const g of zone.groups)if(g.parent===root.parent){
    g.updateWorldMatrix(true,true);visit(g,zone,true)
   }
   zone.groups=null
  }
 }
 function batch(mesh,list){
  const spans=[]
  let start=0
  for(const part of list){
   const zone=owners.get(part),count=part.geometry.index.count
   if(spans.length&&spans[spans.length-1].zone===zone)spans[spans.length-1].count+=count
   else spans.push({zone,start,count})
   start+=count
  }
  if(spans.some(s=>s.zone))batches.push({mesh,base:mesh.material,spans})
 }
 function dim(base,zone){
  let pool=translucent.get(base)
  if(!pool){pool=new Map();translucent.set(base,pool)}
  let m=pool.get(zone)
  if(!m){
   m=track(base.clone());m.transparent=true;m.depthWrite=false
   // Material.clone drops the wind shader. Keep the same phase while fading.
   m.onBeforeCompile=base.onBeforeCompile
   m.customProgramCacheKey=base.customProgramCacheKey
   pool.set(zone,m)
  }
  m.opacity=zone.alpha*base.opacity
  return m
 }
 // At short range, a fascia or garland can fill the view without touching
 // the line from the player to the camera. Measure its angular size as well.
 let halfWidth=.5
 function opacity(b,p,c){
  // Test a narrow corridor between the avatar and lens. Full visibility
  // in front of the avatar, behind the lens or above the sight line.
  const dz=c.z-p.z
  if(dz<=0||b.max.z<=p.z||b.min.z>=c.z+.65||b.isEmpty())return 1
  // A projecting sign can fill the frame just as the camera passes it.
  // Restore it behind the lens, never while the lens is inside the mesh.
  const distance=b.distanceToPoint(c)
  const horizontal=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)
  const wide=clamp(horizontal/(2*halfWidth*Math.max(.1,distance)))
  const clearance=smooth((distance-.61-.56*wide)/.8)
  const t=clamp((b.min.z-p.z)/dz),u=clamp((b.max.z-p.z)/dz)
  const x1=p.x+(c.x-p.x)*t,x2=p.x+(c.x-p.x)*u
  const dx=Math.max(0,b.min.x-Math.max(x1,x2),Math.min(x1,x2)-b.max.x)
  const lateral=1-smooth((dx-.24-.1*t)/(.61+.3*t))
  const behind=smooth((b.max.z-p.z)/1.15)*smooth((c.z-b.min.z+.65)/.65)
  const top=smooth((b.max.y-p.y-(c.y-p.y)*t+.16)/.8)
  const bottom=smooth((p.y+2.22+(c.y-p.y-2.22)*u-b.min.y+.16)/.56)
  return Math.min(1-lateral*behind*top*bottom,clearance)
 }
 function update(p,c,camera){
  if(camera)halfWidth=Math.max(.25,Math.tan(camera.fov*Math.PI/360)*camera.aspect)
  let changed=false
  for(const zone of zones){
   let a=1
   if(opacity(zone.bounds,p,c)<1){
    for(const part of zone.parts){
     a=Math.min(a,opacity(part,p,c))
     if(a===0)break
    }
   }
   // Once the player has passed under the Gràcia sign, it can cover a
   // neighbour even when the player's own head still clears the sight line.
   if(zone.overStreet&&zone.bounds.max.z>p.z){
    a=Math.min(a,1-smooth((zone.bounds.max.z-p.z)/2.6)*smooth((c.z-zone.bounds.min.z+.6)/.6))
   }
   // Retain a faint silhouette when the player can walk into the obstacle.
   // Any geometry actually touching the lens must still disappear completely.
   if(a<.12){
    const close=1-smooth((zone.bounds.distanceToPoint(p)-1.65)/2.05)
    a=Math.max(a,.075*close*smooth((zone.bounds.distanceToPoint(c)-1.25)/1.02))
   }
   zone.changed=a!==zone.alpha
   if(zone.changed)changed=true
   zone.alpha=a
   for(const item of zone.live){
    const o=item[0]
    if(!zone.changed&&o.material===item[2])continue
    if(item[2]&&item[2]!==o.material)item[1]=o.material
    o.material=item[2]=a===1?item[1]:dim(item[1],zone)
   }
  }
  if(!changed)return
  for(const {mesh,base,spans} of batches){
   if(!spans.some(s=>s.zone?.changed))continue
   const geo=mesh.geometry
   geo.clearGroups()
   if(spans.every(s=>!s.zone||s.zone.alpha===1)){mesh.visible=true;mesh.material=base;continue}
   const mats=[base]
   for(const {zone,start,count} of spans){
    // Even low alpha accumulates across many layers at lens contact.
    if(zone?.alpha===0)continue
    const index=!zone||zone.alpha===1?0:mats.push(dim(base,zone))-1
    const prev=geo.groups[geo.groups.length-1]
    if(prev&&prev.materialIndex===index&&prev.start+prev.count===start)prev.count+=count
    else geo.addGroup(start,count,index)
   }
   mesh.visible=!!geo.groups.length;mesh.material=mats
  }
 }
 return {watch,fixed,prepare,batch,update,alpha:g=>owners.get(g)?.alpha??1}
}
