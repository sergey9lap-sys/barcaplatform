// Produce a self-contained local walk from the exact game modules. No bot tokens or network access.
const fs=require('node:fs'),path=require('node:path')
const dir='public/telegram/hall/',out=process.argv.includes('--quarter')?'output/Живой квартал/':'output/Барселона — прогулка/'
const text=p=>fs.readFileSync(p,'utf8')
const tsx=text('components/telegram/city/european-hall.tsx')
const modules={},assets={}
function bundle(name){
 if(modules[name])return
 const src=text(dir+name)
 modules[name]=src.replace(/new URL\(([^\n]*?),\s*import\.meta\.url\)\.href/g,'globalThis.cityAsset($1)')
 for(const [,id] of src.matchAll(/from\s*['"]\.\/([\w.-]+)/g))bundle(id)
}
for(const f of ['engine.js','avenue.js','grounds.js'])bundle(f)
for(const f of ['../../club/barca.png','../stories-1899/reels/fermin.jpg',...fs.readdirSync(dir).filter(k=>k.endsWith('.jpg')).map(k=>'./'+k),...fs.readdirSync(dir+'art').map(k=>'art/'+k)]){
 assets[f]='data:image/'+(f.endsWith('jpg')?'jpeg':'png')+';base64,'+fs.readFileSync(dir+f).toString('base64')
}
const links={}
for(const [,k,raw] of tsx.matchAll(/^  (\w+):\[\[(.+)$/gm)){
 const cells=[...('['+raw).matchAll(/\['([^']+)','([^']+)',([^\]]+)\]/g)]
 if(cells.length===5)links[k]=cells.map(([,label,title,to])=>[label,title,to.includes('hall=1')?'hall':to.match(/room=(\w+)/)?.[1]])
}
if(Object.keys(links).length!==15)throw Error('Check destinations '+Object.keys(links))
const obj=(s,pattern)=>s.match(pattern)[1]
const order=obj(text('components/telegram/city/calendar.ts'),/export const districts:[^=]+=(\{[^}]+\})/)
const names=obj(text('components/telegram/city/rooms.ts'),/export const rooms3D:[^=]+=(\{[^}]+\})/)
const short=obj(tsx,/const signNames:[^=]+=(\{[^}]+\})/)
const works=obj(tsx,/const streetArt=(\[[\s\S]*?\])\.map/)
const moments=obj(text('components/telegram/city/moments.tsx'),/const stops:[^=]+=(\{[^}]+\})/)
const html=text('scripts/city-walk.html').replace('Прогулка по Барселоне',process.argv.includes('--quarter')?'Живой квартал':'Прогулка по Барселоне').replace('/*PACK*/',()=>`const moments=${moments},sources=${JSON.stringify(modules).replace(/<\/script/gi,'<\\/script')},assets=${JSON.stringify(assets)},links=${JSON.stringify(links)},order=${order},names=${names},short=${short},works=${works};`)
fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(out+'Прогулка.html',html+'\n<!--'+text(dir+'LICENSE-three.txt').replaceAll('--','–')+'-->')
console.log(Object.keys(modules).length+' modules, '+Object.keys(assets).length+' images')
