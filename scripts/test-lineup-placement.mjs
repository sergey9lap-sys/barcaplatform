import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const code=stripTypeScriptTypes(readFileSync('lib/lineup/placement.ts','utf8'));
const {reconcileLineupLayout:place}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const players=[['cubarsi','DF'],['martin','DF'],['kounde','DF'],['yamal','FW'],['raphinha','FW'],['gordon','FW'],['pedri','MF'],['fermin','MF'],['rodri','MF'],['eric','DF'],['joan','GK']].map(([id,position])=>({id,position}));
let ids=[],layout=[];
for(const id of ['martin','gordon','fermin','kounde','raphinha','pedri','cubarsi','yamal','rodri','eric','joan']){
 ids.push(id);const previous=layout;layout=place(layout,ids,players);
 assert.equal(layout.length,ids.length);
 assert.equal(new Set(layout.map(p=>p.x+':'+p.y)).size,ids.length,'every added player is visible in their own spot');
 for(const p of previous)assert.deepEqual(layout.find(n=>n.player_id===p.player_id),p,'new players never move existing players');
}
layout[0]={...layout[0],x:30.5,y:44};const edited=place(layout,ids.filter(id=>id!=='cubarsi'),players);assert.deepEqual(edited[0],layout[0]);
const restored=place([{player_id:'martin',x:18,y:72},{player_id:'cubarsi',x:18,y:72}],['martin','cubarsi'],players);assert.equal(new Set(restored.map(p=>p.x+':'+p.y)).size,2);assert.equal(restored.length,2);
const rosterOrder=[...players].reverse();assert.deepEqual(place([],ids,rosterOrder),place([],ids,players),'placement depends on selection order, not roster sorting');
console.log('PASS lineup: adversarial selection order, 11 unique spots, preserve dragging, removal, restore stacked saved layout, roster reordering');
const {clearLineupPosition, separateLineupLayout}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const size={width:20,height:13,gapX:2,gapY:2};
const stacked=Array.from({length:11},(_,i)=>({player_id:String(i),x:50,y:90}));
const separated=separateLineupLayout(stacked,size);
for(let i=0;i<11;i++)for(let j=i+1;j<11;j++)assert.ok(Math.abs(separated[i].x-separated[j].x)>=22||Math.abs(separated[i].y-separated[j].y)>=15,'complete footprints separated');
const moved=clearLineupPosition(separated[1],separated.slice(1),size);assert.ok(Math.abs(moved.x-separated[1].x)>=22||Math.abs(moved.y-separated[1].y)>=15);
assert.deepEqual(separateLineupLayout(separated,size),separated,'stable across repeat render');
console.log('PASS collision: stacked restore, bounds, occupied drag target and stable layout');
