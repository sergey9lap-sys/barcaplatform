// Miniature Eixample roofscape compressed into three depths for the lookout.
// All the opaque pieces join the promenade's existing material batches.
export function lookout({root,group,box,disk,ball,flat,arch,ink,brass,light,paint,stone,ivory,cream,night,rand}){
 const {canvas}=paint
 const tiles=stone(0xa84f36),ochre=stone(0xc08b61),sand=stone(0xd6ad76),blue=stone(0x447483)
 const houses=['#e3a575','#c68360','#f2bd88','#f9d3ac','#d89877'].map(color=>canvas(128,192,c=>{
  c.fillStyle=color;c.fillRect(0,0,128,192)
  for(let i=0;i<5;i++){
   c.fillStyle='#6138216a';c.fillRect(0,38*i,128,3)
   for(let j=0;j<4;j++){
    const x=32*j+7,y=i*38+6
    c.fillStyle='#ffe0b0';c.fillRect(x,y,19,26)
    c.fillStyle=night&&rand()<.48?'#ffcf6c':'#373447';c.fillRect(x+2,y+2,15,23)
    c.fillStyle='#3a5c54';c.fillRect(x+1,y+2,5,23)
    c.fillStyle='#733e375c';c.fillRect(x-4,y+25,27,5)
   }
  }
 }))
 for(let layer=0;layer<5;layer++){
  box(root,houses[2],0,-4.02+layer*.51,-43-layer*3.74,31,4,4.1)
  // Stagger a second street behind the front roofs to close the gaps down the hill.
  for(let k=-6;k<=6;k++){
   const y=.18+layer*.52+.19*Math.sin(4*k+layer),z=-44.8-layer*3.74
   box(root,houses[(k+7+layer)%5],k*1.34+.32,y-1.63,z,1.35,3.26,1.38)
   box(root,tiles,k*1.34+.32,y,z,1.35,.11,1.39)
  }
  let x=-15
  while(x<15){
   const w=.62+rand()*1.05,y=rand()*1.34+layer*.58+.32
   const z=-42-layer*3.74-rand()*1.58
   const wall=houses[Math.floor(rand()*5)]
   box(root,wall,x,y-1.72,z,w,3.44,1.32)
   box(root,wall,x,y-4.74,z,w,2.6,1.32)
   box(root,rand()>.6?ivory:tiles,x,y,z,w+.03,.086,1.37)
   box(root,ochre,x+w*.24,y+.15,z,.23,.31,.29)
   if(!layer&&rand()>.38){
    box(root,ink,x,y+.53,z,.017,1,.018)
    box(root,ink,x,y+.88,z,.48,.018,.018)
   }
   x+=w+.082
  }
 }
 // Sagrada Família. Two banks of pierced spindle towers around the crossing.
 const church=group(root,-6.27,.8,-54,-.18)
 box(church,ochre,0,2.66,0,3.03,3.15,1.75)
 for(let j=-3;j<=3;j++){
  box(church,sand,j*.44,3.33,.84,.23,2.39,.34)
  disk(church,cream,j*.44,4.85,.84,.16,.79,.022,6)
 }
 function spire(x,z,h,r,central){
  const y=3.85,len=h-y
  disk(church,sand,x,y+len*.31,z,r,len*.62,r*.66,10)
  disk(church,cream,x,y+len*.81,z,r*.66,len*.38,.026,10)
  for(let n=0;n<6;n++){
   const a=n*Math.PI/3,slot=group(church,x,y,z,a)
   for(let k=0;k<3;k++){
    box(slot,ink,0,len*(.23+k*.145),r*(.88-k*.082),r*.34,len*.107,.019).rotation.x=-r*.5/len
   }
  }
  disk(church,ochre,x,y+len*.62,z,r*.8,.083,r*.78,10)
  if(central){
   box(church,ivory,x,h+.29,z,.126,.84,.12)
   box(church,ivory,x,h+.42,z,.61,.13,.13)
  }else{
   ball(church,brass,x,h+.04,z,.093,.15,.093)
   ball(church,light,x,h+.2,z,.048)
  }
 }
 spire(0,-.21,9.17,.57,true)
 for(const s of [-1,1]){
  spire(.61*s,-.33,7.74,.31)
  spire(.98*s,.12,7.29,.28)
  spire(1.39*s,.49,6.68,.25)
  spire(1.68*s,.03,6.04,.194)
  spire(.44*s,.72,6.32,.234)
 }
 disk(church,ink,0,4.33,.96,.46,.12,.46,18).rotation.x=Math.PI/2
 arch(church,cream,0,4.33,1.06,.46,.061,Math.PI*2)
 const pane=stone(0x49767b)
 for(let i=-3;i<=3;i++){
  const x=i*.44,y=2.09+(.49-.13*Math.abs(i))
  box(church,cream,x,1.67,1.07,.38,2.96,.2)
  box(church,pane,x,1.46,1.18,.25,1.66,.05)
  box(church,ochre,x,1.51,1.21,.043,1.59,.04)
  arch(church,ochre,x,2.31,1.2,.151,.043)
  disk(church,sand,x,y+.45,1.08,.29,.85,.04,5)
  for(let j=0;j<3;j++)box(church,ochre,x,2.64+j*.16,1.28,.32,.039,.12)
 }
 for(let n=0;n<12;n++){
  const a=n*Math.PI/6
  ball(church,n%2?pane:brass,.319*Math.sin(a),4.33+.319*Math.cos(a),1.065,.084)
  box(church,cream,.218*Math.sin(a),4.33+.218*Math.cos(a),1.081,.022,.42,.022).rotation.z=-a
 }
 ball(church,light,0,4.33,1.1,.088)
 // Torre Glòries, coloured louvers and rounded glass crown.
 const glass=canvas(256,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  ;['#a5ced3','#337899','#265085','#a43837','#953037'].forEach((v,i)=>g.addColorStop(i/4,v))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let y=0;y<h;y+=12)for(let x=0;x<w;x+=8){
   c.fillStyle=rand()>.52?'#16233799':'#ececd777';c.fillRect(x,y,6,9)
  }
 })
 disk(root,glass,7.8,3,-55,.71,6,.61,20)
 ball(root,blue,7.8,6,-55,.61,1.11,.61)
 for(let j=0;j<6;j++)disk(root,cream,7.8,6+j*.166,-55,.62*Math.sqrt(1-(j*.15)**2),.024)
}
