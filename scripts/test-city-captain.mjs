import assert from 'node:assert/strict'
import * as T from '../public/telegram/hall/three-170.js'
import {sculptHead} from '../public/telegram/hall/captain-face.js'

for(const lite of [false,true]){
 const face=new T.Group(),eyes=[]
 const stone=color=>new T.MeshLambertMaterial({color})
 function put(parent,geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
 }
 function ball(p,m,x,y,z,a,b=a,c=a){
  const mesh=put(p,new T.SphereGeometry(1,12,8),m,x,y,z)
  mesh.scale.set(a,b,c)
  return mesh
 }
 function tube(p,m,points,r,n){
  const path=new T.CatmullRomCurve3(points.map(pt=>new T.Vector3(...pt)))
  return put(p,new T.TubeGeometry(path,n,r,8),m,0,0,0)
 }
 sculptHead({T,face,eyes,stone,put,ball,tube,lite,track:m=>m,
  black:stone(0),hair:stone(0),pearl:stone(0xffffff),silver:stone(0xeeeeee)})
 assert.equal(eyes.length,2)
 for(const eye of eyes){
  assert.equal(eye.userData.lids.length,2)
  for(const lid of eye.userData.lids)assert.equal(lid.morphTargetInfluences.length,1)
  // The smiling eyelids should still expose the iris, meet at both
  // corners and close together all the way across the eye.
  const [lower,upper]=eye.userData.lids.map(lid=>lid.geometry)
  const {widthSegments:w,heightSegments:h}=upper.parameters
  const row=h*(w+1)
  for(let i=0;i<=w;i++){
   const gap=upper.attributes.position.getY(row+i)-lower.attributes.position.getY(i)
   assert.ok(gap>=-1e-6 && gap<.022)
   if(i===0||i===w)assert.ok(Math.abs(gap)<1e-6)
   if(i===w/2)assert.ok(gap>.016)
   const closed=upper.morphAttributes.position[0].getY(row+i)-lower.morphAttributes.position[0].getY(i)
   assert.ok(Math.abs(closed)<1e-6)
  }
 }
 face.traverse(part=>{
  if(!part.isMesh)return
  const geo=part.geometry
  for(const attr of [...Object.values(geo.attributes),...Object.values(geo.morphAttributes).flat()]){
   assert.ok(attr.array.every(Number.isFinite),'Non-finite mesh data')
  }
  if(geo.index)assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count))
 })
 // Frontal depth probes: the upper incisors must sit behind the lip.
 // The opening below them must extend visibly behind both, including on lite.
 face.updateMatrixWorld(true)
 const depth=y=>new T.Raycaster(new T.Vector3(.008,y,1),new T.Vector3(0,0,-1))
  .intersectObject(face,true)[0].point.z
 assert.ok(depth(1.693)>depth(1.642)+.025)
 assert.ok(depth(1.635)>depth(1.62)+.008)
 // This narrower smile exposes a small gap directly above the lower lip.
 const gap=depth(1.604)
 assert.ok(depth(1.62)>gap+.008)
 assert.ok(depth(1.592)>gap+.012)
 console.log(lite?'Lite':'Full','face geometry, eyelids and smile depth PASS')
}
