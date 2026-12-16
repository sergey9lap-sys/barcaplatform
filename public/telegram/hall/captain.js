import {athlete} from './captain-body.js?v=2'
import {sculptHead} from './captain-face.js?v=4'
// The collection card kit-raphinha and the supplied rear view define the
// captain's kit. Parts attach to the existing walk rig, including in rooms.
export function captain(rig){
 const {T,track,put,limb,tube,disk,ball,stone,neck,lite}=rig
 const extras=[],eyes=[],braids=[]
 function mount(parent){
  const part=limb(parent,0,0,0)
  extras.push(part)
  return part
 }
 const face=mount(neck)
 const black=stone(0x1a1013),hair=stone(0x241719),thread=stone(0x382627)
 const pearl=stone(0xffefda)
 const silver=track(new T.MeshPhongMaterial({color:0xd8deef,specular:0xffffff,shininess:49}))
 face.scale.set(.68,.816,.722)
 face.position.y=.011-1.495*.816
 sculptHead({T,face,put,ball,tube,stone,track,lite,black,pearl,hair,silver,eyes})
 // Close fade on the temples. Raised rows sweep from the hairline to the nape.
 for(let i=-3;i<=3;i++){
  const f=i/3,h=1-f*f
  const pts=[[.165*f,1.869+.041*h,.124+.075*h],[.179*f,1.918+.043*h,.086+.067*h],
    [.183*f,1.943+.066*h,-.028],[.184*f,1.911+.073*h,-.127-.035*h],
    [.167*f,1.85,-.192-.08*h],[.129*f,1.722,-.182-.066*h],[.102*f,1.656,-.162-.04*h]]
  tube(face,i%2?black:hair,pts,.02,26)
  if(!lite){
   const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
   // Two interwoven ridges follow the curvature of each braid.
   const across=new T.Vector3(1,0,0)
   for(const s of [-1,1]){
    const strand=[]
    for(let k=0;k<=84;k++){
     const t=k/84,pt=line.getPoint(t),n=line.getTangent(t)
     const outward=new T.Vector3().crossVectors(across,n).normalize()
     const lateral=new T.Vector3().crossVectors(n,outward).normalize()
     const width=Math.min(1,t*14,(1-t)*12),a=t*94+i
     pt.addScaledVector(outward,width*(.017+s*.004*Math.cos(a)))
     pt.addScaledVector(lateral,width*s*.008*Math.sin(a))
     strand.push(pt.toArray())
    }
    tube(face,s<0?thread:hair,strand,.0055,84)
   }
  }
  if(i===0)continue
  const tail=limb(face,.102*f,1.685,-.179-.039*h)
  tail.rotation.z=f*.23
  const l=.137+.035*h+.014*(i%2)
  tube(tail,black,[[0,0,0],[.008*f,-.071,-.019],[.012*f,-l,-.023]],.019,9)
  disk(tail,silver,.012*f,-l,-.023,.021,.047,.021,8)
  ball(tail,hair,.012*f,-l-.029,-.023,.021)
  braids.push(tail)
 }
 const {fit,badge}=athlete({...rig,mount})
 return {
  visible(on){fit(on);if(on)badge();for(const piece of extras)piece.visible=on},
  update(blink,amount,phase){
   for(const eye of eyes){
    eye.scale.y=blink
    for(const lid of eye.userData.lids)lid.morphTargetInfluences[0]=1-blink
   }
   for(const [i,tail] of braids.entries())tail.rotation.x=.12+amount*(.26+.14*Math.cos(phase*2+i*.32))
  }
 }
}
