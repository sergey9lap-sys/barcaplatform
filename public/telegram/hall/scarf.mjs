// Local torso coordinates. Hand targets never exceed the two-link reach.
export function scarfPins(lift,release,time){
 const t=Math.min(1,Math.max(0,lift))*(1-release)
 const x=.342+.017*t,y=.235+.664*t,z=.37-.154*t
 const flutter=.012*Math.sin(time*3.2)*t
 return [-1,1].map(d=>({x:x*d-(d===1?.535:-.11)*release,
  y:y+flutter*d+.045*release,z:z+.018*release}))
}

export function knittedScarf(tools,parent,rig,blue,red,mark){
 const {T,box,flat,gold}=tools
 const parts=[]
 function strip(mat,w,h,depth){
  const piece=box(parent,mat,0,0,0,w,h,depth)
  return piece
 }
 const n=12
 for(let i=0;i<n;i++)parts.push(strip(i%2?red:blue,.063,.122,.022))
 const label=flat(parent,mark,0,0,.017,.406,.09)
 const ends=[-1,1].map(d=>{
  const pivot=new T.Group();parent.add(pivot)
  box(pivot,d<0?red:blue,0,-.13,0,.133,.278,.022)
  box(pivot,gold,0,-.226,0,.135,.02,.025)
  for(let i=-3;i<=3;i++)box(pivot,i%2?red:gold,i*.018,-.291,0,.012,.071-.006*Math.abs(i),.014)
  return pivot
 })
 const grips=[-1,1].map(d=>rig.bindScarf(parent,d))
 return (lift,free,time)=>{
  const u=Math.min(1,Math.max(0,free*2.1)),release=u*u*(3-2*u)
  const [l,r]=scarfPins(lift,release,time)
  const dip=.07-.047*lift+.24*release
  const wave=.012*Math.sin(time*3.4)
  const x=u=>l.x+(r.x-l.x)*u
  const y=u=>l.y+(r.y-l.y)*u-dip*4*u*(1-u)
  const z=u=>l.z+(.036+wave)*Math.sin(Math.PI*u)
  parts.forEach((v,i)=>{
   const a=i/n,b=(i+1)/n,dx=x(b)-x(a),dy=y(b)-y(a),dz=z(b)-z(a)
   v.position.set(x((a+b)/2),y((a+b)/2),z((a+b)/2))
   v.scale.x=(.005+Math.hypot(dx,dy,dz))/.063
   v.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(dy,dx),'YZX')
  })
  label.visible=release<.74
  label.position.set(x(.5),y(.5)+dip*.13,z(.5)+.022)
  label.scale.x=Math.max(.15,1-release);label.rotation.z=Math.atan2(r.y-l.y,r.x-l.x)
  ends.forEach((v,i)=>{
   const pin=i?r:l,d=i?1:-1
   v.position.set(pin.x+d*.037,pin.y,pin.z)
   v.rotation.z=d*(.18+.16*lift)+wave*6
   v.rotation.x=-.12+.13*Math.sin(time*3+i)
   // The loose end drops to his left. The released hand stays on its own side.
   const wrist=i?{...pin,x:pin.x+.535*release}:pin
   grips[i](wrist,i?Math.min(1,free*2):0)
  })
 }
}
