import assert from 'node:assert/strict'
import * as T from '../public/telegram/hall/three-170.js'
import {streetSight} from '../public/telegram/hall/street-sight.js'

const scene=new T.Scene(),root=new T.Group()
scene.add(root)
const sight=streetSight(T,m=>m)
const base=new T.MeshBasicMaterial(), glass=new T.MeshBasicMaterial({color:0xffbc66})
function part(parent,x,y,z,w,h,d,material=base){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material)
 mesh.position.set(x,y,z)
 parent.add(mesh)
 return mesh
}
const pole=new T.Group(),bulb=new T.Group()
root.add(pole);scene.add(bulb)
sight.watch(pole,bulb)
const post=part(pole,0,1.55,4,.2,3.1,.2)
const plinth=sight.fixed(part(pole,0,.12,4,.4,.24,.4))
const light=part(bulb,0,3,4,.3,.25,.3,glass)
part(pole,0,0,4,6,.1,6,new T.MeshBasicMaterial({transparent:true}))
const wall=part(root,5,3,4,2,6,3)
const sign=sight.watch(part(root,0,3.6,8,1,.6,.14))
root.updateMatrixWorld(true);sight.prepare(root)
const merged=new T.Mesh(new T.BufferGeometry(),base)
sight.batch(merged,[post,wall,sign])
const foot=new T.Mesh(new T.BufferGeometry(),base)
sight.batch(foot,[plinth])
const update=(x,z)=>sight.update(new T.Vector3(x,0,z),new T.Vector3(x,3.69,z+8))
update(2.25,0)
assert.equal(merged.material,base,'light pool must not cut the lamp or the street')
assert.equal(light.material,glass)
let last=1
for(let i=225;i>=0;i--){
 update(i/100,0)
 assert.ok(Math.abs(light.material.opacity-last)<.04,'no sudden disappearance')
 last=light.material.opacity
}
assert.equal(last,0)
assert.equal(base.opacity,1)
assert.equal(glass.opacity,1)
const count=post.geometry.index.count
assert.deepEqual(merged.geometry.groups,[{start:count,count,materialIndex:0}],'only the unobstructed wall remains')
update(0,-.05)
assert.equal(merged.geometry.groups.length,1,'no flash when lens enters sign')
const unlit=new T.MeshBasicMaterial()
light.material=unlit;update(0,-.05)
assert.equal(light.material.opacity,0,'switching the light does not reveal an obstructed bulb')
update(0,3)
assert(light.material.opacity>0&&light.material.opacity<.2,'a nearby solid leaves a faint silhouette')
assert(foot.visible&&foot.material===base,'plinth stays solid when looking through lamp')
update(0,10)
assert.equal(merged.material,base)
assert.equal(light.material,unlit)
assert.equal(merged.geometry.groups.length,0)
assert.ok(merged.visible)
console.log('Street OK: lamp, light pool, shared wall, lens contact, switch and return')
