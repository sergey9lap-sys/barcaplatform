// Bespoke geometry on the shared skeleton. Keep the walking rig's knee,
// ankle and sole contacts, and restore the fan's meshes when changing outfit.
export function athlete({T,put,track,ball,tube,flat,stone,mount,skin,body,arms,elbows,wrists,legs,knees,shoes,shirt,pants,sleeveL,sleeveR,lite,crest}){
 const joints=[body,...arms,...elbows,...wrists,...legs,...knees,...shoes]
 const standard=joints.flatMap(j=>j.children.filter(c=>c.isMesh))
 const orig=joints.map(j=>j.position.clone())
 const braid=stone(0x13418e),blue=stone(0x162950),ink=stone(0x091935),yellow=stone(0xffc139),red=stone(0xc70e2d)
 const lime=stone(0xbddb38),purple=stone(0x783bc5),lace=stone(0xc5acfb),tape=stone(0xffeccc)
 const nail=stone(0xcb8561),shadow=stone(0x87472f),tattoo=stone(0x69432f)
 const chest=mount(body)
 const muscle=track(new T.MeshPhongMaterial({color:0xb86e4b,specular:0x3b251c,shininess:21}))
 // Ring controls are [height, half-width, half-depth, z centre, x centre].
 function shape(parent,mat,rows,n=20,fold=0){
  const geo=new T.CylinderGeometry(1,1,1,n,rows.length-1,true)
  const {position,uv}=geo.attributes
  rows.forEach(([y,w,d,z=0,x=0],i)=>{
   for(let j=0;j<=n;j++){
    const k=i*(n+1)+j,a=j*2*Math.PI/n
    const r=1+fold*(Math.sin(a*8+i*.38)+.48*Math.sin(a*13))*(i/rows.length)
    position.setXYZ(k,x+w*r*Math.sin(a),y,z+d*r*Math.cos(a))
    uv.setY(k,(y-rows.at(-1)[0])/(rows[0][0]-rows.at(-1)[0]))
   }
  })
  geo.computeVertexNormals()
  return put(parent,geo,mat,0,0,0)
 }
 shape(chest,muscle,[[1.684,.014,.01,-.02],[1.614,.082,.091,-.016],[1.56,.08,.087,-.017],
  [1.53,.077,.083,-.015],[1.503,.081,.084,-.012],[1.48,.09,.086,-.009],[1.465,.098,.09,-.007],[1.426,.116,.094,-.004],[1.405,.128,.098]],28)
 shape(chest,shirt,[[1.443,.105,.10,-.005],[1.422,.175,.105,-.004],[1.405,.218,.116],[1.382,.254,.123],
  [1.354,.272,.134],[1.316,.264,.152,.006],[1.277,.253,.154,.01],[1.242,.24,.144,.01],[1.205,.223,.132,.008],
  [1.16,.21,.122,.006],[1.104,.19,.119,.005],[1.062,.185,.122,.005],[1.023,.19,.127],[1.008,.186,.129],[.974,.203,.14],
  [.948,.195,.142],[.927,.206,.141],[.913,.185,.121]],40,.022)
 shape(chest,blue,[[1.458,.091,.088,-.006],[1.455,.109,.105,-.006],[1.444,.123,.109,-.005],[1.428,.161,.114,-.004],[1.425,.157,.107,-.004]],32)
 shape(chest,pants,[[.957,.178,.132],[.908,.204,.141],[.858,.217,.148,-.01],
  [.778,.219,.132,-.012],[.735,.168,.094,-.01],[.727,.01,.01]],28,.012)

 function hand(joint,s){
  const palm=mount(joint)
  // Local +Z is the palm. The knuckle line arcs towards the little finger.
  shape(palm,skin,[[.022,.034,.03],[.001,.039,.031],[-.019,.046,.033,.002],[-.032,.052,.034,.002],
   [-.066,.055,.027,.003],[-.084,.046,.019,.004],[-.092,.017,.008,.004]],16)
  ball(palm,skin,s*.025,-.041,.019,.026,.035,.018)
  for(let k=0;k<4;k++){
   const x=(.036-k*.024)*s,base=-.074+(k===3?.012:k===2?.004:0)
   const f=[.95,1,.93,.78][k],a=(1.36-k)*.014*s
   const finger=shape(palm,skin,[[.009,.014,.014],[-.016,.013,.014,.002,a*.2],
    [-.032,.012,.012,.005,a*.46],[-.037,.0125,.0125,.006,a*.51],[-.054,.011,.011,.011,a*.76],
    [-.074,.009,.009,.019,a],[-.08,.005,.006,.023,a],[-.081,.001,.001,.024,a]],10)
   finger.position.set(x,base,.004)
   finger.scale.y=f
   if(!lite){
    ball(palm,nail,x+a,base-.067*f,.01,.007,.009*f,.003).rotation.x=-.34
    ball(palm,skin,x,base+.009,-.014,.013,.017,.011)
   }
  }
  const thumb=shape(palm,skin,[[.002,.014,.014],[-.018,.018,.017,.011,s*.011],
   [-.036,.015,.016,.022,s*.026],[-.052,.013,.013,.034,s*.034],[-.059,.006,.006,.038,s*.034],
   [-.06,.001,.001,.039,s*.034]],12)
  thumb.position.set(.038*s,-.017,.004)
  if(!lite)tube(palm,shadow,[[s*.036,-.065,.027],[0,-.061,.032],[-s*.034,-.053,.025]],.0013,7)
 }
 function boot(parent){
  const sole=mount(parent)
  shape(sole,purple,[[.058,.011,.016,0],[.043,.055,.066,.001],[.017,.064,.096,.022],
   [-.007,.069,.14,.061],[-.029,.073,.147,.064],[-.056,.073,.146,.064]],20)
  shape(sole,lime,[[-.051,.074,.148,.065],[-.066,.072,.145,.065],[-.072,.062,.129,.064],[-.073,.001,.001]],20)
  for(const s of [-1,1]){
   for(const z of [-.024,.124])ball(sole,lime,.038*s,-.072,z,.011,.011,.014)
   if(!lite)tube(sole,lime,[[.063*s,-.023,.117],[.069*s,-.032,.077],[.061*s,.005,-.017]],.006,8)
  }
  for(let k=0;k<4;k++){
   const y=.043-k*.008,z=.054+k*.018
   tube(sole,lace,[[-.034,y-.003,z],[0,y+.006,z],[.034,y-.003,z]],.004,5)
  }
 }
 for(const [i,s] of [-1,1].entries()){
  const sleeve=mount(arms[i]),arm=mount(elbows[i]),thigh=mount(legs[i]),calf=mount(knees[i])
  const color=i?sleeveR:sleeveL
  shape(sleeve,color,[[.088,.004,.006,0,-s*.023],[.081,.04,.046,0,-s*.017],[.066,.067,.071,0,-s*.013],
   [.04,.088,.091,0,-s*.008],[.015,.096,.101],[0,.098,.104],[-.054,.093,.1],[-.121,.084,.089],[-.147,.082,.086],[-.162,.073,.079]],20,.011)
  shape(sleeve,ink,[[-.145,.084,.09],[-.164,.083,.086],[-.169,.07,.079]],20)
  shape(sleeve,muscle,[[-.138,.068,.07],[-.174,.075,.077,.004],[-.203,.073,.08,.006],[-.229,.066,.074,.004],
   [-.252,.058,.066,-.002],[-.269,.055,.06,-.006],[-.292,.05,.052,-.006],[-.308,.03,.032]],20)
  if(i===0){
   const cloth=mount(arms[i])
   shape(cloth,yellow,[[-.045,.097,.105],[-.151,.087,.093]],24)
   for(let j=0;j<4;j++){
    const y=-.058-.023*j,r=.098-j*.002
    shape(cloth,red,[[y,r,r+.008],[y-.012,r-.001,r+.007]],24)
   }
  }
  ball(arm,muscle,0,0,-.01,.055,.053,.054)
  shape(arm,muscle,[[.013,.047,.051],[0,.054,.056,-.004],[-.02,.059,.061,-.003],[-.044,.065,.071,.001],
   [-.088,.063,.068,.004],[-.128,.055,.057,.005],[-.19,.042,.046,.002],[-.213,.038,.042,.002],
   [-.236,.034,.037],[-.254,.035,.035],[-.263,.026,.029]],18)
  if(!lite){
   // Ink follows the taper of the forearm.
   for(let k=0;k<5;k++){
    const path=[]
    for(let j=0;j<28;j++){
     const a=j*.32+.72*k,y=.042+.027*k+.022*Math.cos(a)+.00042*j
     const r=.066-Math.max(0,y-.07)*.202,t=.57*Math.sin(a)*Math.sin(k+a*.41)+.62*Math.cos(k*2.5)
     path.push([s*(r+.001)*Math.cos(t),-y,.004+(r+.005)*Math.sin(t)])
    }
    tube(arm,tattoo,path,.0035,25)
   }
  }
  if(!i)shape(arm,tape,[[-.204,.043,.044],[-.234,.04,.041]],16)
  hand(wrists[i],s)
  shape(thigh,pants,[[.066,.08,.091],[.01,.112,.125],[-.064,.116,.123,.006],
   [-.164,.118,.12,.006],[-.206,.121,.119,.007],[-.214,.113,.115,.007],[-.215,.079,.088]],24,.017)
  if(!lite){
   // Piping follows the side of the shorts and turns with each leg.
   tube(thigh,braid,[[s*.105,.01,-.008],[s*.113,-.055,-.004],[s*.116,-.133,.012],[s*.12,-.202,.024]],.011,12)
   tube(sleeve,blue,[[-s*.05,.074,.012],[s*.013,.078,.016],[s*.072,.054,.012],[s*.095,-.012,.008]],.004,10)
  }
  shape(thigh,muscle,[[-.17,.094,.1,.004],[-.217,.101,.105,.005],[-.244,.097,.1,.005],
   [-.272,.088,.094,.006,-s*.003],[-.304,.078,.083,.006,-s*.006],[-.335,.069,.071,.002,-s*.004],
   [-.362,.064,.065],[-.384,.063,.062],[-.403,.054,.054]],20)
  ball(calf,muscle,0,0,.012,.062,.059,.061)
  shape(calf,muscle,[[.016,.053,.053],[0,.064,.066,.002],[-.03,.063,.062,.001],[-.065,.059,.064,-.002],[-.12,.061,.059]],18)
  shape(calf,blue,[[-.063,.071,.078,-.004],[-.11,.074,.084,-.009],[-.144,.076,.089,-.014],[-.169,.074,.087,-.015],
   [-.209,.066,.076,-.013],[-.26,.052,.061,-.011],[-.34,.044,.049,-.007],[-.381,.049,.052]],18)
  shape(calf,ink,[[-.052,.072,.078,-.004],[-.078,.074,.083,-.005]],18)
  boot(shoes[i])
 }
 const digits=document.createElement('canvas');digits.width=128;digits.height=228
 const ctx=digits.getContext('2d')
 ctx.fillStyle='#ffca47';ctx.textAlign='center';ctx.font='900 112px Arial';ctx.fillText('11',64,105,101)
 const map=track(new T.CanvasTexture(digits));map.colorSpace=T.SRGBColorSpace
 let stamped=false
 function badge(){
  if(!stamped&&crest.naturalWidth){
   ctx.drawImage(crest,20,119,88,88)
   stamped=true;map.needsUpdate=true
  }
 }
 flat(mount(legs[1]),track(new T.MeshLambertMaterial({map,transparent:true,depthWrite:false})),0,-.119,.134,.088,.16)
 function fit(on){
  for(const part of standard)part.visible=!on
  if(!on){joints.forEach((j,i)=>j.position.copy(orig[i]));return}
  for(let i=0;i<2;i++){
   arms[i].position.set(i?.255:-.255,1.326,0)
   elbows[i].position.y=-.281
   wrists[i].position.y=-.248
   legs[i].position.x=i?.114:-.114
  }
 }
 return {fit,badge}
}
