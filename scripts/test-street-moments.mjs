import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from '../public/telegram/hall/three-170.js'
import {grip,props} from '../public/telegram/hall/contact.mjs'
import {acquaintance,neighbours} from '../public/telegram/hall/neighbours.mjs'
import {streetSight} from '../public/telegram/hall/street-sight.js'

const chapters=()=>{const keys=new Map();return {getItem:k=>keys.get(k),setItem:(k,v)=>keys.set(k,v)}}
for(const id of Object.keys(neighbours)){
 const store=chapters(),meet=(today,user='supporter')=>acquaintance(user,store,{today})(id)
 const intro=meet('2026-12-15')
 intro.reply(0)
 assert.equal(meet('2026-12-15').choice,0)
 const episode=meet('2026-12-16')
 assert.equal(episode.options.length,1)
 assert.equal(episode.reply(1),undefined)
 assert.ok(episode.reply(0))
 assert.equal(episode.reply(0),undefined)
 assert.notEqual(meet('2026-12-16').text,episode.text)
 assert.equal(meet('2026-12-16','guest').known,false)
 for(let n=0;n<9;n++)meet('2026-12-16').reply(0)
 assert.equal(meet('2026-12-16').bond,'Знакомый')
 for(const day of [17,18,19])meet('2026-12-'+day).reply(0)
 assert.equal(meet('2026-12-20').bond,'Друг квартала')
}
for(const side of [-1,1]){
 const shoulder=new T.Group(),elbow=new T.Group(),wrist=new T.Group()
 shoulder.add(elbow);elbow.add(wrist)
 shoulder.position.set(side*.188,1.42,0)
 elbow.position.y=-.255;wrist.position.y=-.296
 const reach=grip(T,shoulder,elbow,side,.255,.296)
 for(const target of [[.19*side,1.17,.425],[.12*side,1.45,.301],[.265*side,1.54,.407],[.3*side,.32,1]]){
  const v=new T.Vector3(...target)
  reach(...target)
  const end=wrist.getWorldPosition(new T.Vector3())
  if(shoulder.position.distanceTo(v)<.55)assert.ok(v.distanceTo(end)<.00001)
  assert.ok(shoulder.position.distanceTo(end)<.552)
 }
}
const src=readFileSync(new URL('../components/telegram/city/moments.tsx',import.meta.url),'utf8')
const stops=new Map([...src.matchAll(/^ (\w+):\[.*,'(\w+)'\]/gm)].map(m=>[m[1],m[2]]))
const seen=new Set()
let id='plaza'
for(let n=0;n<16;n++){
 assert.ok(props[id]?.length===5&&!seen.has(id),id)
 seen.add(id);id=stops.get(id)
}
assert.equal(id,'plaza')
const sight=streetSight(T,m=>m),root=new T.Group()
const sign=new T.Mesh(new T.BoxGeometry(5.7,.85,.13),new T.MeshBasicMaterial())
sign.position.set(.12,4.21,7.6)
root.add(sign);sight.watch(sign);root.updateMatrixWorld(true);sight.prepare(root)
const camera=new T.PerspectiveCamera(68,.49,.15,50)
for(const x of [-2,0,2]){
 camera.position.set(x,3.69,8)
 sight.update(new T.Vector3(x,0,0),camera.position,camera)
 assert.equal(sight.alpha(sign),0)
}
sight.update(new T.Vector3(0,0,10),new T.Vector3(0,3.69,18),camera)
assert.equal(sight.alpha(sign),1)
console.log('PASS grip, 7 daily conversations, private chapter records, 16-stop loop and wide sign at the lens')
