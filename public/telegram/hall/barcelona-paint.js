// Painted surfaces for the promenade. Canvas pixels are generated once per scene.
export function streetPaint({T,track,lite,lit,phase}){
 const night=phase==='night',dusk=phase==='gold'||phase==='dawn'
 let seed=1899
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function canvas(w,h,draw,plain=false){
  const e=document.createElement('canvas');e.width=w;e.height=h
  const c=e.getContext('2d');draw(c,w,h)
  const tex=track(new T.CanvasTexture(e));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?1:4
  return plain?lit(0xffffff,tex):track(new T.MeshLambertMaterial({map:tex}))
 }
 function patina(c,w,h,n){
  for(let j=0;j<n;j++){
   c.fillStyle=rand()<.5?'#40293320':'#fff5cc2b'
   c.fillRect(rand()*w,rand()*h,rand()*3+1,1+rand()*1.5)
  }
 }
 function sign(text,bg='#12243d',fg='#ffe4ac',subtitle=''){
  return canvas(512,subtitle?160:100,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);patina(c,w,h,1200)
   c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,w-12,h-12)
   c.textAlign='center';c.fillStyle=fg;c.font='bold 52px Georgia';c.fillText(text,w/2,69,w-35)
   if(subtitle){c.fillRect(90,89,332,1);c.font='bold 30px Arial';c.fillText(subtitle,w/2,133,446)}
  },true)
 }
 const blocks=canvas(512,512,(c,w,h)=>{
  c.fillStyle='#604d46';c.fillRect(0,0,w,h)
  for(let y=0;y<10;y++)for(let x=-1;x<5;x++){
   let a=128*x+64*(y%2),b=51.2*y
   c.fillStyle=['#b69b7e','#a18065','#c3a07d','#a98e73'][Math.floor(rand()*4)];c.fillRect(a+1,b+1,126,49)
   c.fillStyle='#ffdfae6e';c.fillRect(a+1,b+1,126,2)
   c.fillStyle='#55393955';c.fillRect(a+1,b+46,126,4)
  }
  patina(c,w,h,10800)
 })
 const pavers=[0,1,2,3].map(kind=>canvas(512,512,(c,w,h)=>{
  c.fillStyle=['#282837','#51433c','#64412e','#a98161'][kind];c.fillRect(0,0,w,h)
  const cols=[8,6,8,4][kind],rows=[4,12,8,8][kind],dx=w/cols,dy=h/rows
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
   const x=dx*(i+(kind===1||kind===3?j%2*.5:0)),y=j*dy
   c.fillStyle=[['#69677a','#666274','#797582'],['#9f856b','#967966','#81675e'],['#ba7c62','#c68e70','#af7354'],['#dbad82','#cea178','#c19977']][kind][Math.floor(rand()*3)]
   c.fillRect(x+1,y+1,dx-2,dy-2)
   c.fillStyle='#ffe4bb55';c.fillRect(x+1,y+1,dx-2,2)
   // A worn bevel and branching fissures follow the paving, including on slopes.
   if(!lite){
    c.fillStyle='#3c1b2045';c.fillRect(x+1,y+dy-3,dx-2,2);c.fillRect(x+dx-3,y+1,2,dy-3)
    const u=(i+cols)*13+j*17+kind
    if(u%5===0){
     c.strokeStyle='#47261f63';c.lineWidth=1.2
     c.beginPath();c.moveTo(x+dx*.23,y+1);c.lineTo(x+dx*.28,y+dy*.18)
     c.lineTo(x+dx*.39,y+dy*.23);c.lineTo(x+dx*.41,y+dy*.34);c.moveTo(x+dx*.28,y+dy*.18)
     c.lineTo(x+dx*.22,y+dy*.27);c.stroke()
    }
   }
   if(kind===2){
    for(const d of [0,1]){
     c.strokeStyle=d?'#603d34a6':'#edba82aa';c.lineWidth=2
     c.beginPath();c.arc(x+32,y+33-d,7,0,2*Math.PI);c.stroke()
     for(let k=0;k<4;k++){let a=k*Math.PI/2;c.beginPath();c.arc(x+32+Math.cos(a)*14,y+33-d+Math.sin(a)*14,11,a-2.16,a+2.16);c.stroke()}
    }
   }
  }
  patina(c,w,h,8400)
 }))
 const mosaic=canvas(512,256,(c,w,h)=>{
  c.fillStyle='#ffebc4';c.fillRect(0,0,w,h)
  const pt=(i,j)=>[i*19+7*Math.sin(i*35+j*9),j*18+6*Math.cos(i*3+j*15)]
  for(let j=-1;j<16;j++)for(let i=-1;i<28;i++){
   const [a,b,d,e]=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
   for(const tri of [[a,b,d],[a,d,e]]){
    const k=Math.floor(1.6*Math.sin(i*.42)+j*.43+rand()*1.4+18)%7
    c.fillStyle=['#0c7174','#4aaf9d','#f4dda5','#edaa29','#b93930','#812040','#184c7c'][k]
    c.beginPath();for(const p of tri)c.lineTo(...p);c.closePath();c.fill();c.strokeStyle='#fff2cf';c.lineWidth=1.15;c.stroke()
   }
  }
 })
 const horizon=canvas(lite?1024:2048,lite?512:1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h*.75)
  g.addColorStop(0,night?'#07112c':dusk?'#47375e':'#457fa9')
  g.addColorStop(.55,night?'#1c3154':dusk?'#c16769':'#94cfe0')
  g.addColorStop(.9,night?'#815c71':dusk?'#ffb575':'#ffdfb0')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<240;i++){c.fillStyle='#fff5cd7e';c.fillRect(rand()*w,rand()*h*.6,night?2:1,night?2:1)}
  const x=w*.56,y=h*.47
  const sun=c.createRadialGradient(x,y,0,x,y,w*.15);sun.addColorStop(0,'#ffdea1c7');sun.addColorStop(1,'#ffcf8000');c.fillStyle=sun;c.fillRect(0,0,w,h)
  c.fillStyle='#ffedc2';c.beginPath();c.arc(x,y,h*(night?.024:.056),0,Math.PI*2);c.fill()
  for(let j=0;j<3;j++){
   c.fillStyle=(night?['#3f3e54','#272f49','#151e36']:['#a1898a','#806878','#584b60'])[j]
   c.beginPath();c.moveTo(0,h)
   for(let i=0;i<=256;i++){const u=i/256;c.lineTo(u*w,h*(.60+j*.073+.04*Math.sin(16*u+j)+.019*Math.sin(53*u)+rand()*.009))}
   c.lineTo(w,h);c.fill()
  }
  // A serrated ridge, clustered basilica spires and the communications
  // mast. Their aspect follows the cylindrical panorama, never the avatar.
  c.save();c.scale(w/2048,h/1024)
  c.fillStyle=night?'#292a46':'#6d5869'
  for(const base of [718,1310]){
   for(let k=-3;k<=3;k++){
    const x=base+20*k,y=557+Math.abs(k)*19+(k%2?13:0)
    c.beginPath();c.moveTo(x-12,732);c.lineTo(x-8,y+52);c.lineTo(x,y);c.lineTo(x+8,y+52);c.lineTo(x+12,732);c.fill()
    c.fillRect(x-4,y-5,8,9)
    c.fillStyle=night?'#ffc56a':'#daa282'
    for(let n=0;n<5;n++)c.fillRect(x-1,y+43+n*13,3,7)
    c.fillStyle=night?'#292a46':'#6d5869'
   }
   c.fillRect(base-2,516,4,69);c.fillRect(base-11,528,22,5)
  }
  c.fillRect(1117,478,4,201)
  for(let j=0;j<6;j++)c.fillRect(1103,550+j*7,32,5)
  c.restore()
  for(let j=0;j<200;j++){
   const x=rand()*w,y=h*(.67+rand()*.12);c.fillStyle=night?'#1c2137':'#564a60';c.fillRect(x,y,14+rand()*22,h-y)
   for(let k=0;k<8;k++){c.fillStyle=rand()<.28?'#ffd483ad':'#30263f77';c.fillRect(x+k%2*6,y+5+Math.floor(k/2)*8,3,4)}
  }
 },true);horizon.fog=false
 return {canvas,sign,pavers,mosaic,blocks,horizon,rand}
}
