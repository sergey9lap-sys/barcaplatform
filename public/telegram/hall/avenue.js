import {promenade} from './pedestrians.mjs?v=1'
import {barrio} from './barrio.js?v=224'
import {terraces} from './terraces.js?v=224'
import {walkers} from './resident-walk.js?v=224'
import {streetTalk} from './neighbour-talk.js?v=224'
import {streetBoom,skylineX} from './street-boom.mjs?v=224'
// A continuous, stylised walk. Facades are baked into the existing scenery batches.
// Only overhead structures and moving parts need independent transforms.
import {garden,palmCrown} from './gardens.js?v=224'
import {streetGuide} from './street-guide.mjs?v=2'
import {passeig} from './passeig.js?v=224'
import {quarter} from './quarter.js?v=224'
import {edition,kioskFootprint} from './quarter-day.mjs?v=4'
import {frontages,doorstep,jambs} from './frontages.js?v=10'
import {pasteUps} from './paste-ups.js?v=3'
import {approach} from './route.mjs?v=10'
import {streetSight} from './street-sight.js?v=224'
import {streetEntrance,streetPath} from './street-tap.mjs?v=7'
import {strips,rows,rowEntry,rowAt,centreAt,height,address,stops,streetRoutes,placards,gate as stadiumGate} from './street-plan.mjs?v=5'
import {neighbourhood} from './street-quarters.js?v=224'
import {lookout} from './montjuic.js?v=4'
import {campNou} from './camp-nou.js?v=4'
import {streetPaint} from './barcelona-paint.js?v=3'
import {streetObjects} from './street-objects.js?v=7'
const half=Math.PI/2, sides=[-1,1]
export function avenue(destinations,start,phase,progress,options={}){
 const news={...edition(options.calendar||{},options.now),away:!!options.calendar?.away}
 if(options.calendar)options={...options,fixture:news.fixture,headline:news.headline}
 const spots=destinations.map((d,i)=>({...d,...doorstep(i,centreAt(i>>1),rows[i>>1])}))
 // Base or moving extremity plus clearance for shoulders and boots.
 const stationRadius=[1.12,.91,1.19,.85,1.04,1.14,1.15,.89]
 const stations=Array.from({length:8},(_,i)=>({side:i%2?1:-1,x:centreAt(i)+(i===1?1.49:i%2?1.86:-1.86),z:spots[2*i].z-1.64,r:stationRadius[i],angle:i%2?-1:1}))
 const works=options.works||[]
 const night=phase==='night'
 function build(tools){
  const {T,scene,root,box,flat,disk,ball,put,stone,lit,track,lite,ao,brass,wood,ink,red,blue,light,gold}=tools
  build.sight=streetSight(T,track)
  const {watch,fixed}=build.sight
  const paint=streetPaint({...tools,phase})
  const {sign,pavers,mosaic,blocks,horizon,rand}=paint
  const cream=stone(0xf5d7a1),ivory=stone(0xf9e8cf),iron=stone(0x133739),leaf=stone(0x307053),lime=stone(0x75924a)
  const wine=stone(0xaa183e),azure=stone(0x164ba0),glass=stone(0x294962),slate=stone(0x544253),orange=stone(0xff8621)
  const homes=[0xe7936b,0xf6c578,0x8ac1bc,0xcc7162,0xf1bc97].map(stone)

  function group(parent,x,y,z,yaw=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=yaw;return g
  }
  function above(z){
   return group(root,centreAt(rowAt(z)),height(z),z)
  }
  function arch(g,m,x,y,z,r,t,arc=Math.PI){
   return put(g,new T.TorusGeometry(r,t,5,16,arc),m,x,y,z)
  }
  function shadow(g,x,z,w,d){flat(g,ao,x,.013,z,w,d).rotation.x=-half}
  const dress=terraces({...tools,matchDay:options.calendar?.todayGame,paint,group,watch,arch,iron,ivory,glass,cream,wine,azure,leaf,night,phase,news})
  const citrus=garden(tools,dress.breeze)
  function rail(g,x,y,z,w){
   for(const h of [0,.65])box(g,iron,x,y+h,z,w,.062,.065)
   const n=Math.ceil(w/.21)
   for(let i=0;i<=n;i++)box(g,iron,x-w/2+i*w/n,y+.32,z,.032,.64,.04)
  }
  function lamp(g,x,y,z){
   box(g,iron,x,y+.52,z-.4,.055,.065,.9)
   disk(g,iron,x,y+.4,z,.32,.24,.064,4)
   disk(g,light,x,y,z,.14,.55,.25,4);disk(g,iron,x,y-.34,z,.06,.13,.2,4)
   for(const s of sides)box(g,iron,x+s*.13,y,z+.09,.025,.56,.03)
  }
  function stadium(g,i){
   // Open two-tier concourse with splayed concrete ribs and striped hanging banners.
   box(g,ink,0,4,-1.1,5.9,8,2)
   for(let j=0;j<3;j++){
    const y=3.35+2.05*j
    box(g,j===2?ivory:cream,0,y,.08,5.9,.42,1.72)
    box(g,j===1?wine:azure,0,y,.95,5.89,.2,.05)
    if(j<2)rail(g,0,y+.23,.83,5.84)
    for(const x of [-2.21,-.73,.73,2.21])box(g,light,x,y-.26,.44,1.13,.044,.095)
   }
   for(const x of [-2.49,2.49]){
    box(g,ivory,x,3.95,.65,.38,8,.42).rotation.x=.095
    box(g,slate,x,.46,.32,.68,.92,.75)
    box(g,i%2?wine:azure,x,5.75,1.34,.93,3.59,.08)
    box(g,i%2?azure:wine,x,5.75,1.39,.38,3.59,.044)
    box(g,gold,x,4.18,1.43,.94,.09,.04)
   }
   for(const x of [-1.62,1.62])for(let j=0;j<6;j++)box(g,glass,x+(j-2.5)*.16,1.48,.46,.055,2.9,.115)
   flat(g,sign('PORTA 0'+(i+1),'#111b33','#ffdc90'),0,5.47,1.07,3.65,.78)
   box(g,glass,0,8,.64,5.92,.15,3.12).rotation.x=-.17
   for(let j=0;j<6;j++)box(g,ivory,j-2.5,7.81,1,.09,.17,2.3).rotation.x=-.17
  }
  function gothic(g,i){
   const h=10.4+(i%3)*1.15
   for(let k=0;k<2;k++)box(g,blocks,0,h*(.25+.5*k),-1,5.92,h/2,2)
   for(const y of [0.36,3.84,h-.24])box(g,cream,0,y,.12,5.93,.22,.37)
   for(let j=-1;j<=1;j++){
    const x=j*1.89
    box(g,slate,x,1.18,.04,1.59,2.4,.12)
    disk(g,slate,x,2.38,.06,.8,.12,.8,16).rotation.x=half
    arch(g,cream,x,2.38,.26,.83,.14)
    disk(g,cream,x-.89,1.21,.28,.15,2.42,.16,8)
    box(g,cream,x-.89,2.36,.28,.46,.18,.45)
    for(const y of [5.33,8.47]){
     box(g,iron,x,y,.05,1.08,1.91,.13)
     arch(g,ivory,x,y+.88,.19,.57,.077)
     disk(g,iron,x,y+.88,.08,.51,.12,.5,14).rotation.x=half
     for(const s of [-1,0,1])box(g,cream,x+s*.57,y,.18,.078,1.97,.19)
     for(const s of sides)arch(g,cream,x+s*.28,y+.67,.18,.26,.047)
     box(g,cream,x,y-.97,.17,1.47,.17,.39)
     if(night&&rand()>.56)box(g,light,x+.27,y,.13,.42,1.38,.06)
    }
   }
   if(i%2)lamp(g,-1.79,3.14,1.22);else lamp(g,1.79,3.14,1.22)
   for(let k=0;k<7;k++)box(g,blocks,k*.88-2.64,h+.29,0,.47,.63,.51)
  }
  function casa(g,i){
   const m=homes[i-8],h=8.3+(i%3)*1.05
   box(g,m,0,h/2,-1,5.9,h,2)
   for(const y of [.29,3.39,5.96,h-.1])box(g,ivory,0,y,.13,5.96,.23,.34)
   for(const x of sides){
    box(g,glass,x*1.83,1.56,.09,1.58,2.62,.18)
    box(g,cream,x*1.83,1.04,.19,1.62,.071,.12)
   }
   for(let j=0;j<2;j++){
    const y=4.64+j*2.56
    for(const x of [-1.82,0,1.82]){
     box(g,cream,x,y,.08,1.29,2.23,.16)
     box(g,night&&rand()>.46?light:glass,x,y,.17,1.1,2.03,.082)
     if(!lite)dress.curtains(g,x,y,i+j)
     for(const s of sides){
      const a=x+s*.59
      box(g,iron,a,y,.28,.36,2.02,.13).rotation.y=s*.48
      if(!lite)for(let k=0;k<9;k++)box(g,leaf,a,y-.81+k*.206,.374,.28,.055,.08)
     }
     box(g,cream,x,y,.24,.055,2.08,.08)
     if(i%2===j){
      box(g,ivory,x,y-1.1,.48,1.72,.16,1.03);rail(g,x,y-.99,.96,1.69)
     }
    }
    if(i%2!==j){
     box(g,ivory,0,y-1.1,.42,5.55,.16,1.15);rail(g,0,y-.99,.96,5.4)
     for(let k=-2;k<=2;k++){
      box(g,wood,k,y-.57,1.07,.77,.23,.24)
      if(lite)ball(g,leaf,k,y-.39,1.08,.41,.17,.17)
      else dress.windowBox(g,k,y-.46,1.09,i*5+k)
     }
    }
   }
   for(let j=-6;j<=6;j++){
    const c=j%2?(i%2?wine:iron):ivory
    box(g,c,j*.424,3.04,.91,.425,.095,1.67).rotation.x=.34
    if(lite)box(g,c,j*.424,2.64,1.69,.424,.31,.075)
    else dress.valance(g,j*.424,+(j%2!==0))
   }
   for(let j=-3;j<=3;j++)disk(g,j%2?mosaic:cream,j*.84,h+.32,.01,.34,.72,.13,8)
   // A citrus tree in a tiled planter.
   // Senyera draped over a balcony.
   for(let j=0;j<9;j++)box(g,j%2?wine:gold,.89,4.06-j*.136,1.31,1.09,.139,.036)
   const x=i%2?2.5:-2.5
   fixed(disk(g,mosaic,x,.36,1.38,.42,.72,.59,10))
   shadow(g,x,1.38,2.59,2.1)
   if(!lite){
    disk(g,cream,x,.705,1.38,.61,.066,.615,16)
    disk(g,wood,x,.74,1.38,.55,.016,.55,16)
    dress.understory(g,x,.75,1.38,i)
   }
   citrus(g,x,.71,1.38,2.21,1.13,i)
  }
  function palms(g,i){
   box(g,ivory,0,1.82,-1,6.015,3.92,2)
   box(g,mosaic,0,.42,.09,5.92,.78,.2)
   for(const x of sides){
    box(g,glass,x*1.84,1.97,.07,1.72,2.41,.18)
    for(let j=0;j<3;j++)box(g,ivory,x*1.84+(j-1)*.57,1.95,.19,.064,2.71,.09)
    disk(g,cream,x*2.72,2.06,1.17,.14,4.12,.11,10)
   }
   box(g,mosaic,0,3.84,.61,5.92,.46,2.42)
   for(let k=-6;k<=6;k++)box(g,wood,k*.45,4.17,.48,.14,.19,3.15)
   const x=i%2?2.51:-2.51,y=4.6+i%3*.77,z=2.18
   fixed(disk(g,mosaic,x,.105,z,.46,.21,.42,10))
   disk(g,wood,x,y/2,z,.21,y,.112,9).rotation.z=.085
   shadow(g,x,z,3,2.64)
   palmCrown(tools,g,x-y*.043,y,z,2.66,dress.green,lime)
   if(!lite){
    dress.understory(g,x,.21,z,i,.74)
    for(let j=1;j<18;j++){
     const ring=disk(g,j%3?wood:iron,x-j*y*.085/18+y*.043,j*y/18,z,.224-j*.005,.093,.193-j*.005,9)
     ring.rotation.z=.09+.12*Math.sin(i+j*2)
     ring.rotation.y=j*1.24
    }
   }
  }
  scene.background=new T.Color(night?0x172441:0xe9bc9b)
  scene.fog=new T.Fog(night?0x292f53:0xdfaf92,11.5,43)
  // Offset roof terraces beyond the two bends. Keep the horizon in world space.
  if(!lite){
   const roofs=[0x334364,0x495576,0x625675].map(c=>stone(night?c:0xb18170))
   for(const [center,z,offset] of [[-1,-16,-1],[1,-34,1],[4,-53,-1]]){
    for(const side of sides)for(let k=0;k<6;k++){
     const x=skylineX(center,side,k)
     const b=group(root,x,height(z),z-4.8+side*offset*k*.32)
     const h=7.2+2.5*Math.sin(1.7*k+side*offset)
     box(b,roofs[k%3],0,h/2,0,2.6,h,2.3)
     box(b,cream,0,h,0,2.77,.16,2.58)
     box(b,roofs[(k+1)%3],-.45,h+.45,0,.48,.87,.48)
     if(k%2)disk(b,iron,.68,h+.54,0,.026,1.26,.026,6)
     for(const u of [-.63,0,.63])box(b,night&&k%2?light:glass,u,h-.86,1.17,.34,.75,.05)
    }
   }
  }
  // Surround the lens on both sides, including the manual look range.
  horizon.side=T.DoubleSide
  const sky=put(scene,new T.CylinderGeometry(29,29,52,56,1,true,.33,2*Math.PI-.66),horizon,0,7,0)
  sky.scale.x=-1
  sky.material.depthWrite=false;sky.material.depthTest=false;sky.renderOrder=-10
  const art=pasteUps({...tools,height},works,build,options)
  const town=neighbourhood({...tools,citrus,fixed,works,hang:art.hang,watch,paint,group,arch,ivory,cream,glass,iron,leaf,lime,orange,wine,azure,homes,night})
  build.groundPoint=town.groundPoint

  const svg=options.chart
  if(svg){
   const floor=svg.querySelector('[data-floor]'),dot=svg.querySelector('[data-dot]'),trail=svg.querySelector('[data-trail]')
   const shapes=[]
   for(const [a,b,...lanes] of strips)for(const [x,w,y=x,r=w] of lanes){
    shapes.push('M'+(x-w)+' '+a+'L'+(y-r)+' '+b+'H'+(y+r)+'L'+(x+w)+' '+a+'Z')
   }
   floor.setAttribute('d',shapes.join(''))
   for(const pin of svg.querySelectorAll('[data-pin]')){
    const p=stops[pin.dataset.pin]
    pin.setAttribute('transform','translate('+p.x+' '+p.z+')')
   }
   let last=''
   build.trace=(pos,path)=>{
    const point=pos.x.toFixed(2)+' '+pos.z.toFixed(2)
    const d=path.length?'M'+point+path.map(p=>'L'+p.x+' '+p.z).join(''):''
    if(last===point+d)return
    last=point+d;dot.setAttribute('transform','translate('+point+')');trail.setAttribute('d',d)
   }
  }
  const areas=[]
  function entrance(i,g,y,z,w,h,sign){
   const points=[]
   for(const u of sides)for(const v of sides)
    points.push(g.localToWorld(new T.Vector3(u*w/2,y+v*h/2,z)))
   areas.push({i,group:g,points,sign,x:spots[i].x,z:spots[i].z})
  }
  for(const [i,p] of spots.entries()){
   const side=i%2?1:-1,q=i===12?2:i>>2
   const g=group(root,centreAt(i>>1)+side*([5.6,5.02,5.85,6.52][q]+(i%4<2?.14:0)),height(p.z),p.z,-side*half)
   if(lite)watch(g);else dress.facade(g,i,q)
   ;[stadium,gothic,casa,palms][q](g,i)
   box(g,q===1?blocks:slate,0,-.23,-.72,6.05,.58,1.67)
   if(q===3){
    box(g,cream,0,.058,.78,6.04,.116,1.62)
    box(g,cream,0,.028,1.68,6.04,.056,.2)
   }
  }
  const outside=[],traffic=promenade(routes)
  const talk=build.talk=lite?null:streetTalk(T,options.profile,false,options.story)
  const streetLife=quarter({...tools,traffic,talk,outside,group,arch,ivory,iron,wine,azure,height,shadow,paint,watch,news,routes,preview:options.preview})
  const fronts=frontages({...tools,shopHem:dress.shopHem,canvas:paint.canvas,dusk:night||phase==="gold",streetLife,fixed,watch,group,height,sign,cream,iron,azure,wine,ivory,glass},spots,entrance)
  build.bike=streetLife.bike
  build.door=fronts.open
  build.pull=fronts.handle
  const commute=walkers({...tools,traffic,talk,group,height,shadow,spots,routes,fronts,options,outside})
  if(!lite){
   // Cast iron drain covers and alternating patches of repaired pavement.
   for(let i=0;i<rows.length;i++){
    const x=centreAt(i)+(i%2?-1:1)*.88,z=rows[i]+.87
    const cover=group(root,x,height(z)+.013,z,.19*i)
    disk(cover,iron,0,0,0,.253,.018,.253,16)
    disk(cover,slate,0,.013,0,.214,.013,.214,16)
    for(let j=-2;j<=2;j++)box(cover,iron,j*.067,.021,0,.028,.016,.32-.039*Math.abs(j))
    for(let j=0;j<3;j++){
     const l=group(root,x+1.24-.27*j,height(z)+.032,z+.61)
     ball(l,j%2?leaf:orange,0,0,0,.042,.009,.076).rotation.y=i*1.87+j*1.24
    }
   }
  }
  const gate=watch(above(-1.56))
  box(gate,ink,0,5,0,11.93,1.33,.52)
  flat(gate,sign(options.fixture||'BARÇA · 1899','#09152f','#ffe39a',options.headline||'LES CORTS'),0,5,.28,5.82,1.31)
  for(const s of sides){
   for(let k=0;k<6;k++)box(gate,k%2?wine:azure,s*(3.22+k*.46),5,.28,.45,1.29,.08)
   box(root,glass,s*6.35,6.85,-4.61,.16,7,.16)
   for(let j=0;j<3;j++)for(let k=0;k<5;k++)box(root,light,s*(5.67+.34*k),9.24+j*.34,-4.56,.29,.26,.13)
  }
  // A raised stone gallery over the alley, with perforated tracery.
  const bridge=watch(above(-19.92))
  bridge.position.y+=.48
  // Set the stonework into the walls and carry the deck on paired piers.
  for(const s of sides){
   const pier=watch(group(bridge,0,0,0))
   box(pier,blocks,s*4.31,3.41,0,2.83,.73,1.41).rotation.z=-s*.64
   lamp(pier,s*4.13,3.55,1.38)
   box(pier,blocks,s*4.72,1.8,0,.78,4.76,1.98)
   box(pier,cream,s*4.67,-.22,0,.95,.6,2.12)
   box(pier,cream,s*4.6,2.86,0,1.13,.28,2.11)
   box(pier,cream,s*4.54,3.09,0,1.34,.18,2.13)
  }
  const penumbra=track(ao.clone());penumbra.opacity=.44
  flat(root,penumbra,3,height(-19.92)+.016,-19.92,17,5.5).rotation.x=-half
  box(bridge,blocks,0,4.49,0,10.4,.83,1.61)
  for(const y of [4.12,4.93,6.76])box(bridge,cream,0,y,0,10.6,.17,1.86)
  // Narrow central arch and projecting brackets under the crossing.
  for(const s of sides){
   for(let k=0;k<4;k++)box(bridge,cream,s*(1.92+k*.66),3.97-.052*k,0,.21,.42+.1*k,1.75)
   // Lancet openings meet a shared sill so the ribs never float.
   for(let k=0;k<4;k++)arch(bridge,cream,s*(.56+k*1.12),3.74,.75,.55,.075)
   box(bridge,cream,s*2.24,3.74,.83,4.51,.096,.16)
  }
  box(bridge,blocks,0,3.95,0,9.52,.32,1.49)
  for(let j=-5;j<=5;j++)box(bridge,cream,j*.78,3.78,0,.1,.09,1.68)
  for(let i=-4;i<=4;i++){
   const x=i*1.12
   box(bridge,cream,x-.56,5.86,0,.14,1.84,1.35)
   arch(bridge,cream,x,6,.71,.54,.088)
   arch(bridge,cream,x,6.19,.77,.285,.045,Math.PI*2)
   box(bridge,cream,x,5.49,.77,.052,.93,.065)
   for(const s of sides)arch(bridge,cream,x+s*.274,5.84,.76,.265,.038)
   disk(bridge,cream,x,7.09,.73,.18,.68,.025,5)
  }
  for(const z of [-31.55,-35.5,-39.76]){
   const line=above(z);line.position.y+=.68
   for(const s of sides)box(line,iron,s*2.84,5.23,0,5.79,.04,.04).rotation.z=s*.16
   for(let j=-7;j<=7;j++){
    const x=j*.73,y=4.78+Math.abs(x)*.161
    const flag=disk(line,dress.cloth[(j+7)%4],x,y-.37,0,.015,.72,.39,4)
    flag.scale.z=.1
   }
  }
  // The promenade overlooks the new Camp Nou and the city beyond.
  const ridge=group(root,centreAt(7),height(rows[7]),rows[7]+37.3)
  const fenceZ=stadiumGate.z-ridge.position.z
  for(let i=-9;i<=9;i++){
   if(Math.abs(i)<2)continue
   const x=i*.75,y=.83+.14*Math.cos(x*1.3)
   box(ridge,mosaic,x,(y-.4)*.5,fenceZ,.76,y+.4,.57);box(ridge,ivory,x,y,fenceZ,.77,.11,.64)
   if(Math.abs(i)===2){
    box(ridge,brass,x,y+.085,fenceZ,.48,.07,.45)
    box(ridge,light,x,y+.19,fenceZ,.34,.15,.32)
   }
  }
  lookout({...tools,root:group(ridge,0,0,-11),group,paint,ivory,cream,arch,rand,night})
  campNou({...tools,root:ridge,group,paint,ivory,iron,wine,azure,leaf,night})
  const people=barrio({...tools,traffic,talk,group,height,shadow,ivory,wine,news,routes})
  const life=passeig({...tools,traffic,talk,outside,group,arch,ivory,wine,azure,height,shadow})
  const state=streetObjects({...tools,fixed,watch,height,view:build,group,paint,ivory,iron,wine,azure,leaf,arch,shadow},stations,options)
  options.onInit?.(state.values.slice())
  build.activate=state.activate
  build.touch=(ray,pos,cam,rect,point)=>{
   const feet=pos.clone().project(cam)
   const offset=point.y-(1-feet.y)*rect.height/2-14
   const i=streetEntrance(areas,cam,rect,point,pos,build.sight.alpha)
   const mural=art.pick(ray,pos)
   if(i>=0&&(mural<0||spots[i].z>works[mural].z))return {door:i}
   if(mural>=0)return {art:mural}
   const door=streetLife.pick(ray,pos)
   if(door>=0)return {door}
   const k=state.pick(ray,pos)
   if(k>=0&&(offset>=0||stations[k].z+.59<=pos.z))return {station:k}
   if(Math.abs(cam.rotation.y)>.13){
    const q=town.groundPoint(ray)
    if(q&&Math.hypot(q.x-pos.x,q.z-pos.z)<11&&routes.clear(pos,q))return {path:[{x:q.x,z:q.z}]}
   }
   return {path:streetPath(routes,pos,town.groundPoint(ray),ray.ray,offset)}
  }
  let row=-1,zone=""
  build.ambient=(pos,target,time,motion)=>{
   sky.position.set(pos.x,8+pos.y,pos.z)
   dress.update(pos,time,motion)
   const area=address(pos)
   if(area!==zone){zone=area;options.onArea?.(area)}
   const n=rowAt(pos.z)
   if(n!==row){progress(n);row=n}
   traffic.begin(pos)
   commute(pos,time,motion)
   streetLife.update(pos,time,motion)
   life(pos,time,motion)
   people(pos,time,motion)
   art.update(pos);fronts.update(pos,time,motion)
   state.update(pos,time,motion,row,zone)
  }
 }
 // Trees sit in front of the buildings, beyond the door's footprint.
 const trees=spots.slice(8).map((p,j)=>{
  const i=j+8,s=i%2?1:-1,palm=i>=13
  const setback=(palm?6.52:5.85)+(i%4<2?.14:0)
  return {x:centreAt(i>>1)+s*(setback-(palm?2.18:1.38)),z:p.z+(palm?2.51:2.5),r:palm?.71:1.01}
 })
 const obstacles=[...kioskFootprint,...stations,...placards,...trees,...spots.flatMap(jambs)]
 const routes=streetRoutes([...spots,...obstacles])
 const index=Math.max(0,spots.findIndex(x=>x.id===start))
 const arrival=options.returning==='camp'?stops.camp:options.returning===start?approach(spots[index],index):rowEntry(index>>1)
 return Object.assign(build,{news,boom:streetBoom(),guide:streetGuide(routes),works,artStops:works.map(({x,z,offset})=>({x:x+offset,z:z+1.94})),onArt:options.onArt,onDoor:options.onDoor,spots,stations,obstacles,routes,height,rowAt,rowEntry,centreAt,stops,gate:stadiumGate,outdoor:true,avenue:true,phase,
  entry:arrival})
}
