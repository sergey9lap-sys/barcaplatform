// Both leg targets are measured in the player's horizontal frame. The hip
// can roll and lean without taking the grounded sole along for the ride.
const A=.381,B=.388,maxReach=A+B-.0005
const limit=(n,a,b)=>Math.max(a,Math.min(b,n))
const flat=()=>0
export function groundStep(T,body,legs,knees,shoes,terrain=flat){
 const up=new T.Vector3(0,1,0),normal=new T.Vector3(),local=new T.Quaternion()
 const axisX=new T.Vector3(1,0,0),axisZ=new T.Vector3(0,0,1)
 const ankles=legs.map(()=>({hip:new T.Vector3()}))
 let pivot=0,direction=1,loaded=0
 return (pos,yaw,rotation,dt,speed,poses,airborne,reduced)=>{
  const s=Math.sin(yaw),c=Math.cos(yaw)
  // Take a short step with the turning foot, then gather the trailing
  // foot. A completed pivot settles even if input is released halfway.
  if(!pivot&&!reduced&&Math.abs(rotation)>dt*2.65&&speed<.55){
   pivot=.0001;direction=Math.sign(rotation)
  }
  if(pivot)pivot+=dt/.46
  if(pivot>=1||reduced)pivot=0
  const weight=Math.sin(2*Math.PI*pivot)*(1-speed)*direction
  loaded+=(weight-loaded)*(1-Math.exp(-dt*16))
  body.position.x-=.048*loaded
  body.position.y-=.019*Math.abs(loaded)
  let drop=0
  for(let j=0;j<2;j++){
   const foot=ankles[j],pose=poses[j],side=j?1:-1
   const hip=foot.hip.copy(legs[j].position).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
   const u=limit(pivot*2-(direction===side?0:1),0,1)
   const lift=Math.sin(Math.PI*u)**2*(1-speed)
   const x=side*(.126+.036*lift),z=pose.forward+.071*lift
   const sample=pos.z+c*z-s*x
   const slope=(terrain(sample+.095)-terrain(sample-.095))/.19
   foot.x=x-hip.x;foot.z=z-hip.z
   foot.slope=slope
   foot.heel=pose.hip+pose.knee+pose.ankle
   const rise=terrain(sample)-pos.y+.083*Math.hypot(1,slope)
   foot.down=hip.y-rise-pose.lift-.082*lift-airborne
   const available=Math.sqrt(Math.max(0,maxReach**2-foot.x**2-foot.z**2))
   drop=Math.max(drop,foot.down-available)
  }
  // Lower the pelvis when the downhill leg would otherwise overextend.
  body.position.y-=drop
  for(let i=0;i<2;i++){
   const {x,z,down,heel,slope}=ankles[i]
   const vertical=down-drop,r=Math.hypot(x,vertical)
   const bend=Math.acos(limit((z*z+r*r-A*A-B*B)/(2*A*B),-1,1))
   const flex=-Math.atan2(z,r)-Math.atan2(B*Math.sin(bend),A+B*Math.cos(bend))
   const roll=Math.atan2(x,vertical)
   const q=legs[i].quaternion
   q.copy(body.quaternion).invert()
   q.multiply(local.setFromAxisAngle(axisZ,roll)).multiply(local.setFromAxisAngle(axisX,flex))
   knees[i].rotation.x=bend
   normal.set(s*slope,1,-c*slope).normalize()
   const shoe=shoes[i].quaternion
   shoe.setFromAxisAngle(axisX,-flex-bend).multiply(local.setFromAxisAngle(axisZ,-roll))
   shoe.multiply(local.setFromUnitVectors(up,normal)).multiply(local.setFromAxisAngle(axisX,heel))
  }
 }
}
