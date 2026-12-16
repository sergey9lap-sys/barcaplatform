// Generic supporters. Batch the details of each independently moving part.
import {grip} from './contact.mjs?v=224'
import * as T from './three-170.js'

export function supporterFactory(track,lite=false){
 const material=track(new T.MeshLambertMaterial({vertexColors:true}))
 const sphere=track(new T.SphereGeometry(1,lite?8:12,lite?5:8))
 const block=track(new T.BoxGeometry(1,1,1))
 const taper=track(new T.CylinderGeometry(1,.81,1,lite?8:12))
 const vector=new T.Vector3(),matrix=new T.Matrix4(),normal=new T.Matrix3()
 function part(parent,x,y,z,draw){
  const xyz=[],normals=[],colors=[],index=[]
  function shape(geo,color,a,b,c,w,h,d,turn=0){
   matrix.makeRotationZ(turn).scale(vector.set(w,h,d)).setPosition(a,b,c)
   normal.getNormalMatrix(matrix)
   const tint=new T.Color(color),offset=xyz.length/3
   for(const k of geo.index.array)index.push(offset+k)
   for(let j=0;j<geo.attributes.position.count;j++){
    vector.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(matrix)
    xyz.push(vector.x,vector.y,vector.z)
    vector.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(normal)
    normals.push(vector.x,vector.y,vector.z)
    colors.push(tint.r,tint.g,tint.b)
   }
  }
  draw(shape.bind(null,sphere),shape.bind(null,block),shape.bind(null,taper))
  const geo=track(new T.BufferGeometry())
  for(const [name,data] of [['position',xyz],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
 }
 return function supporter(g,style,{cycle=false,host=false,rig,grips=false}={}){
  const night=0x12213d,wine=0xad1539,blue=0x195398,gold=0xffc053,cream=0xffebc7
  const [tone,hair,coat,trim,pants,hat]={
   pedestrian:[0xb67852,0x2c2022,0x6d7892,0xe5c28b,0x323544,'bun'],
   commuter:[0xce815a,0x402f28,0x775566,0xeca962,0x162f4f,'cap'],
   pere:[0xda9869,0xe3d7c3,0x844632,0xffbc4d,0x36415a,'beret'],
   ona:[0xae663e,0x452320,0x16776e,0xe6b679,0x24263f,'bun'],
   member:[0xb96b43,0x301f24,wine,blue,night,'cap'],
   courier:[0xf1b583,0x512c22,blue,gold,night,'helmet'],
   reader:[0x864728,0x261d24,0xe2b985,wine,0x203f5c,'curls'],
   steward:[0xebaa76,0x543129,night,wine,0x293652,'cap'],
   local:[0xf1b98d,0xc4b5a1,0x215459,blue,0x372c3a,'glasses'],
   visitor:[0x824c37,0x251c26,blue,wine,0x24324a,'beanie']
  }[style]
  const torso=part(g,0,.816,0,(ball,box,cone)=>{
   ball(pants,0,.01,0,.216,.126,.149)
   cone(coat,0,.276,0,.255,.49,.185)
   ball(coat,0,.478,0,.262,.113,.169)
   cone(coat,0,.067,0,.225,.092,.166)
   cone(tone,0,.587,0,.099,.14,.1)
   box(trim,0,.26,.174,.022,.424,.018)
   ball(gold,-.135,.381,.149,.038,.044,.016)
   if(!cycle){
    ball(trim,0,.55,0,.22,.076,.196)
    ball(wine,0,.59,0,.211,.055,.185)
    box(trim,.093,.405,.185,.106,.315,.038,-.11)
    for(const i of [0,1])box(i?wine:gold,.08,.273+.047*i,.206,.109,.027,.012,-.11)
   }
   if(style==='pere'){
    for(let j=0;j<3;j++)ball(gold,-.046,.13+.102*j,.181,.017,.019,.012)
    box(cream,-.146,.339,.153,.086,.048,.022,.2)
   }
   if(style==='ona'){
    box(0x562d27,0,.3,.192,.055,.664,.034,-.57)
    box(0xbb6737,-.193,.065,.171,.237,.22,.116)
    box(cream,-.211,.207,.172,.177,.096,.062,.12)
    box(0xe1934a,-.193,.11,.229,.248,.1,.028)
    box(gold,-.193,.071,.247,.044,.056,.021)
   }
   if(host){
    box(cream,-.092,.247,.18,.122,.121,.016)
    box(blue,-.092,.277,.192,.105,.031,.012)
   }
  })
  const head=part(torso,0,.775,0,(ball,box,cone)=>{
   ball(tone,0,.048,0,.218,.238,.212)
   ball(tone,0,-.039,.024,.191,.181,.188)
   ball(tone,0,-.128,.09,.127,.091,.096)
   ball(hair,0,.121,-.077,.233,.221,.178)
   ball(hair,0,.206,-.025,.237,.148,.222)
   for(const d of [-1,1]){
    ball(tone,d*.217,.026,0,.043,.057,.037)
    ball(hair,d*.206,.13,.041,.033,.072,.062)
    ball(cream,d*.088,.05,.197,.038,.028,.021)
    ball(0x191729,d*.085,.05,.21,.022,.025,.015)
    ball(0xffffff,d*.085-.009,.064,.225,.009,.01,.005)
    ball(0x342222,d*.089,.102,.197,.051,.009,.013,d*(host?.09:-.064))
    ball(0x81443a,d*.026,-.059,.208,.029,.007,.006,d*.26)
    if(!lite)ball(0x8c4a37,d*.218,.02,.024,.021,.034,.017)
    ball(tone,d*.014,-.003,.22,.015,.019,.017)
    if(hat==='glasses'){
     ball(night,d*.09,.047,.226,.076,.063,.012)
     ball(0x566580,d*.09,.047,.237,.062,.048,.01)
     box(night,0,.053,.226,.06,.016,.018)
     ball(hair,d*.033,-.037,.213,.039,.02,.018,-d*.3)
    }
   }
   ball(tone,0,.018,.214,.021,.042,.027)
   ball(tone,0,-.008,.231,.022,.019,.023)
   if(hat==='beret'){
    ball(night,-.029,.25,-.021,.274,.128,.265,.14)
    ball(gold,.126,.249,.2,.028,.028,.015)
    ball(hair,0,-.119,.097,.179,.119,.117)
    for(const d of [-1,1])ball(hair,.058*d,-.042,.201,.076,.021,.019,-d*.24)
   }else if(hat==='bun'){
    ball(hair,0,.32,-.172,.151,.154,.151)
    cone(gold,0,.269,-.154,.144,.038,.143)
    for(const d of [-1,1]){
     ball(gold,.214*d,-.049,.033,.024,.037,.022)
     ball(hair,.164*d,.196,.117,.082,.113,.079,d*.52)
    }
   }else if(hat==='curls'){
    for(let j=0;j<11;j++){
     const a=j*Math.PI*2/11
     ball(hair,.196*Math.sin(a),.21+.036*Math.sin(3*a),.186*Math.cos(a),.09,.095,.084)
    }
    ball(hair,0,.306,-.01,.196,.099,.196)
   }else if(hat!=='glasses'){
    ball(hat==='helmet'?gold:coat,0,.224,-.019,.253,.161,.252)
    cone(hat==='helmet'?night:trim,0,.192,-.01,.258,.059,.257)
    if(hat==='cap')ball(trim,0,.17,.195,.224,.023,.151)
    if(hat==='beanie')ball(gold,0,.39,0,.073,.073,.073)
    ball(gold,0,.249,.224,.042,.049,.013)
   }
  })
  head.scale.set(.89,.946,.89)
  // A held leaf owns the fingers. Its hinge, pitch and turn are all
  // applied before solving the elbow in torso coordinates.
  const palms={}
  if(rig&&grips)rig.bindScarf=(cloth,d)=>{
   const fist=part(cloth,0,0,0,ball=>{
    ball(tone,0,-.012,-.04,.059,.063,.041)
    for(let j=-1;j<=1;j++)ball(tone,.027*j,.037,.017,.016,.041,.019)
    ball(tone,-d*.025,-.036,.014,.035,.022,.021,-.4*d)
   })
   return ({x,y,z},release)=>{
    fist.position.set(x,y,z)
    fist.visible=release<.03
    palms[d].visible=!fist.visible
    rig[d](x,y-.009,z-.032)
   }
  }
  if(rig&&grips)rig.bindCup=(cup,d)=>{
   const hand=part(cup,.118*d,-.005,0,ball=>{
    ball(tone,.021*d,0,-.029,.043,.052,.044)
    for(let i=-1;i<=1;i++)ball(tone,-.002*d,i*.023,.009,.032,.014,.021)
    ball(tone,-.006*d,.04,-.017,.036,.015,.022,.31*d)
   })
   const grip=new T.Vector3()
   return ()=>{
    palms[d].visible=false
    grip.set(.02*d,-.008,-.04)
    hand.updateMatrix();cup.updateMatrix()
    grip.applyMatrix4(hand.matrix).applyMatrix4(cup.matrix)
    rig[d](grip.x,grip.y,grip.z)
   }
  }
  if(rig&&grips)rig.bindPage=(page,d,edge,y,thickness=.009)=>{
   const grasp=part(page,edge*d,y,0,ball=>{
    ball(tone,.038*d,-.012,-.042,.051,.061,.036)
    ball(tone,-.014*d,.014,-thickness-.013,.057,.019,.016,.48*d)
    for(let j=0;j<3;j++){
     const dy=.027-.029*j
     ball(tone,.046*d,dy,0,.022,.017,.045)
     ball(tone,-.001*d,dy+.001,thickness+.012,.055-.005*j,.015,.013,-.08*d)
    }
   })
   const pin=new T.Vector3()
   return ()=>{
    palms[d].visible=false
    pin.set(.042*d,-.012,-.053)
    for(let node=grasp;node!==torso;node=node.parent){
     node.updateMatrix()
     pin.applyMatrix4(node.matrix)
    }
    rig[d](pin.x,pin.y,pin.z)
   }
  }
  const limbs=[-1,1].map(d=>{
   const arm=part(torso,d*.249,.456,0,(ball,box,cone)=>{
    ball(coat,0,0,0,.092,.095,.1)
    cone(coat,0,-.133,0,.091,.28,.092)
    ball(coat,0,-.272,0,.077,.077,.079)
    if(rig)return
    cone(coat,0,-.375,.027,.076,.203,.077)
    cone(trim,0,-.467,.035,.068,.05,.068)
    ball(tone,0,-.527,.057,.064,.082,.074)
   })
   arm.rotation.z=d*.116
   // Independent elbow only for supporters handling objects.
   if(rig){
    const forearm=part(arm,0,-.272,0,(ball,box,cone)=>{
     cone(coat,0,-.103,0,.076,.203,.077)
     cone(trim,0,-.195,0,.068,.05,.068)
     if(!grips)ball(tone,0,-.255,0,.064,.082,.074)
    })
    if(grips)palms[d]=part(forearm,0,-.255,0,ball=>ball(tone,0,0,0,.064,.082,.074))
    rig[d]=grip(T,arm,forearm,d,.272,.255)
   }
   const leg=part(g,d*.114,.813,0,(ball,box,cone)=>{
    cone(pants,0,-.181,0,.102,.38,.106)
    ball(pants,0,-.375,0,.087,.094,.088)
   })
   const shin=part(leg,0,-.375,0,(ball,box,cone)=>{
    cone(pants,0,-.174,0,.089,.354,.087)
   })
   const shoe=part(shin,0,-.36,0,(ball)=>{
    ball(trim,0,.006,.051,.086,.073,.143)
    ball(cream,0,-.044,.055,.092,.034,.152)
   })
   return {d,arm,leg,shin,shoe}
  })
  if(rig)Object.assign(rig,{head,torso,limbs})
  return (t,stride=0,speed=0)=>{
   if(rig)for(const {arm,d} of limbs){
    if(grips)palms[d].visible=true
    arm.rotation.set(0,0,d*.116)
    arm.children[0].quaternion.identity()
   }
   const swing=Math.sin(stride)*speed, bounce=cycle?0:-.038*swing*swing
   torso.position.y=.816+bounce
   torso.rotation.y=cycle?0:-.096*swing
   torso.rotation.x=cycle?.31:.05*speed
   head.rotation.y=.14*Math.sin(t*1.37)+.075*swing
   head.rotation.x=cycle?-.24:.04*Math.sin(t*2.1)
   for(const {d,arm,leg,shin,shoe} of limbs){
    leg.position.y=.813+bounce
    if(cycle){
     // Two-link leg follows the crank, keeping the feet on the pedals.
     const dz=.16+.149*d*Math.sin(stride),drop=.622+.149*d*Math.cos(stride)
     const bend=Math.acos(Math.min(1,(dz*dz+drop*drop-.375**2-.405**2)/(2*.375*.405)))
     leg.rotation.x=-Math.atan2(dz,drop)-Math.atan2(.405*Math.sin(bend),.375+.405*Math.cos(bend))
     shin.rotation.x=bend;arm.rotation.x=-.87
    }else{
     // The planted shoe travels a half stride relative to the hip. Roll through the swing only.
     const phase=(stride/(2*Math.PI)+(d>0?.25:.75))%1
     const f=phase<0?phase+1:phase,t=(f%0.5)*2
     const lift=f<.5?0:Math.sin(t*Math.PI)**2
     const forward=(f<.5?.5-t:2*t*t*(3-2*t)-t-.5)*.568*speed
     const down=.726+bounce-.102*lift*speed
     const knee=Math.acos(Math.min(1,(down*down+forward*forward-.375**2-.36**2)/(.75*.36)))
     leg.rotation.x=-Math.atan2(forward,down)-Math.atan2(.36*Math.sin(knee),.375+.36*Math.cos(knee))
     shin.rotation.x=knee
     shoe.rotation.x=-knee-leg.rotation.x+.2*lift*speed
     arm.rotation.x=forward*1.29-.109+(host&&d===1?-.24+.113*Math.sin(t*1.8):0)
    }
   }
  }
 }
}
