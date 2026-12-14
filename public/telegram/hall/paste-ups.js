// Each wheatpaste is attached to a solid part of a cross-street wall.
// Load the original only on approach. The viewer reuses its URL.
export function pasteUps(t,works,view,options){
 const {T,flat,track,lit,box,ink,brass,height}=t
 const loader=new T.TextureLoader()
 const mounts=[]
 // Only the street print shrinks. Keep the full source and a generous touch margin.
 const wPrint=2.1,hPrint=wPrint*4/3,centre=1.92
 function hang(g,x,z,w){
  works.forEach(({x:px,z:pz,src},i)=>{
   if(Math.abs(pz-z)>.01||Math.abs(px-x)>w/2)return
   const u=px-x,m=lit(0x8d795e)
   box(g,ink,u,centre,.017,wPrint+.08,hPrint+.08,.063)
   flat(g,m,u,centre,.054,wPrint,hPrint)
   for(const s of [-1,1])box(g,brass,u+s*(wPrint/2-.08),centre-hPrint/2-.072,.07,.23,.045,.024)
   mounts.push({i,x:px,z:z+.054,y:height(z)+centre,g,m,src})
  })
 }
 let near=-1
 function update(p){
  let found=-1
  for(const a of mounts){
   const d=Math.hypot(p.x-a.x,p.z-a.z)
   if(d<2.95&&p.z>a.z)found=a.i
   if(a.loaded||d>23||a.z>p.z+2)continue
   a.loaded=true
   track(loader.load(a.src,map=>{
    map.colorSpace=T.SRGBColorSpace
    a.m.map=map;a.m.color.setHex(0xffffff);a.m.needsUpdate=true
    view.invalidate?.()
   },undefined,()=>{a.m.color.setHex(0x731e3a);view.invalidate?.()}))
  }
  if(found!==near){near=found;options.onArtNear?.(near)}
 }
 function pick({ray},pos){
  if(ray.direction.z>=0)return -1
  for(const a of mounts){
   if(pos.z<a.z||pos.z-a.z>11||Math.abs(pos.x-a.x)>9||view.sight.alpha(a.g)<.5)continue
   const k=(a.z-ray.origin.z)/ray.direction.z
   if(Math.abs(ray.origin.x+k*ray.direction.x-a.x)<wPrint*.5+.16&&Math.abs(ray.origin.y+k*ray.direction.y-a.y)<hPrint*.5+.16)return a.i
  }
  return -1
 }
 return {hang,update,pick}
}
