import assert from 'node:assert/strict';
import {cups,legal,dist,route,slide,clear,bound} from '../public/telegram/hall/route.mjs';
const entry={x:0,z:5.58};
const stops=cups.map((p,i)=>{const a=i?-Math.sign(p.x)*.95:-.87;return {x:p.x+Math.sin(a)*(p.r+.36),z:p.z+Math.cos(a)*(p.r+.36)}});
let n=0;
for(let x=-5.35;x<5.36;x+=.65)for(let z=-6.37;z<6.47;z+=.64){
 const p={x,z};if(!legal(p))continue;
 for(const stop of [entry,...stops]){
  const path=route(p,stop);assert.ok(path.length);let from=p;
  for(const q of path){assert.ok(legal(q));assert.ok(clear(from,q));from=q}
  assert.ok(dist(stop,from)<1e-6);n++;
 }
 for(let j=0;j<24;j++){
  const v=slide(p,Math.cos(j)*.25,Math.sin(j)*.25);assert.ok(legal(v));assert.ok(clear(p,v))
 }
}
for(const c of cups)assert.deepEqual(route(entry,c),[]);
assert.deepEqual(bound({x:60,z:30}),{x:4.78,z:6.48});
console.log(n,'obstacle-free routes, slide, floor limits PASS');

import {grounds} from '../public/telegram/hall/grounds.js';
import {createRoutes,approach} from '../public/telegram/hall/route.mjs';
import {districts} from '../public/telegram/hall/districts.mjs';
for(const room of [...Object.keys(districts),'locker','training','stadium','home','plaza','office']){
 const g=grounds(room,[],[]),nav=createRoutes([...g.spots,...g.obstacles]);
 const stops=[g.entry,...g.spots.map(approach)];
 for(const p of stops)assert.ok(nav.legal(p),room+' invalid target');
 let passed=0;
 for(let x=-4.75;x<=4.75;x+=.58)for(let z=-6.3;z<=6.4;z+=.61){
  if(!nav.legal({x,z}))continue;
  for(const stop of stops){
   let from={x,z};
   const path=nav.route(from,stop);
   assert.ok(path.length,room+' unreachable '+JSON.stringify({from,stop}));
   for(const q of path){assert.ok(nav.legal(q)&&nav.clear(from,q));from=q}
   assert.ok(dist(stop,from)<1e-6);passed++
  }
 }
 console.log(room,passed,'paths PASS')
}
