// A miniature of the Espai Barça design. The oval is built from real slabs
// and open galleries so the sight lines change across the full promenade.
export function campNou({root,group,box,flat,disk,ball,stone,lit,paint,night,lite,brass,light,ivory,wine,azure,iron,leaf,wood,ao}){
 const stadium=group(root,0,-.36,-57.3)
 const n=lite?48:84
 const shell=stone(night?0x9faabc:0xfff0d1), trim=lit(night?0xfadba9:0xfff3d7)
 const navy=stone(0x132a47),blue=stone(0x185091),red=stone(0xa42849)
 const atrium=paint.canvas(1024,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#111934');g.addColorStop(.5,'#223952');g.addColorStop(1,night?'#f2a454':'#82a1ad')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<64;i++){
   c.fillStyle=i%3?'#7ca8b335':'#dcdac351';c.fillRect(i*16,34,14,85)
   c.fillStyle='#131e34';c.fillRect(i*16,30,2,98)
   c.fillStyle='#ffdb95';c.fillRect(i*16+2,21,11,5)
  }
 },true)
 // Keep distant club colours readable through the warm haze of the city.
 for(const m of [navy,red,blue,shell,trim,atrium])m.fog=false
 function oval(m,y,r,h,depth,top=r){
  const o=disk(stadium,m,0,y,0,r,h,top,n)
  o.scale.z=depth/r
 }
 oval(navy,.01,11.84,.24,6.72)
 oval(shell,.18,11.64,.14,6.52)
 oval(atrium,.8,9.46,1.25,4.95)
 for(let j=0;j<3;j++){
  const r=9.86+j*.51,d=5.36+j*.31,y=1.38+j*1.19
  oval(shell,y,r,.22,d,r+.16)
  oval(trim,y+.115,r+.16,.048,d+.085)
  oval(navy,y+.23,r+.03,.162,d+.025)
  oval(atrium,y+.65,r-1.02,.96,d-1.02)
  for(let i=-n/4;i<=n/4;i++){
   const a=2*Math.PI*i/n
   const rib=group(stadium,(r-.41)*Math.sin(a),y+.68,(d-.38)*Math.cos(a),a)
   box(rib,shell,0,0,0,.112,1.16,.16).rotation.x=.19
   if(i%3===0)box(rib,light,0,.44,.16,.32,.034,.08)
   if(j===2||j===0)box(rib,Math.abs(i)%4<2?blue:red,0,-.185,.33,r*5.85/n,.29,.046)
  }
 }
 // Flared white roof with a thin gold line below the eaves.
 oval(navy,4.87,10.98,.21,6.08,11.23)
 oval(trim,4.99,11.26,.062,6.28)
 oval(shell,5.15,11.41,.26,6.38,10.86)
 oval(trim,5.29,10.92,.05,6.1)
 oval(shell,5.39,10.79,.18,6.04,9.28)
 for(let i=-16;i<=16;i++){
  const a=i*Math.PI/33
  box(stadium,ivory,9.3*Math.sin(a),.82,5.12*Math.cos(a),.125,1.27,.145).rotation.y=a
 }
 const fascia=paint.canvas(1024,154,(c,w,h)=>{
  c.fillStyle='#101d3b';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
   c.fillStyle=i%2?'#a81c41':'#175eb0'
   c.fillRect(10+i*16,11,16,h-22);c.fillRect(w-26-i*16,11,16,h-22)
  }
  c.font='900 110px Arial';c.fillStyle='#fff6e0';c.textAlign='center'
  c.fillText('CAMP NOU',w/2,115,686)
 },true)
 fascia.fog=false
 box(stadium,navy,0,3.44,5.99,8.11,1.23,.32)
 flat(stadium,fascia,0,3.44,6.16,8.09,1.21)
 // The ground continues behind the tessellated parapet to the esplanade.
 const plaza=paint.canvas(1024,1024,(c,w,h)=>{
  c.fillStyle=night?'#53434b':'#d1976a';c.fillRect(0,0,w,h)
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   c.fillStyle=(i+j)%3===0?'#fff6df21':'#fff6df12'
   c.fillRect(i*32,j*32,31,31)
  }
  for(let k=-2;k<=2;k++){
   c.fillStyle=Math.abs(k)===2?'#ffd89e':k?'#913244':'#283c66'
   c.fillRect(512+18*k-8,0,16,h)
  }
  for(let r=92;r>65;r-=9){
   c.fillStyle=['#f6c07c','#363657','#902740'][Math.floor(r/9)%3]
   c.beginPath();c.arc(512,730,r,0,Math.PI*2);c.fill()
  }
  c.fillStyle='#162143';c.beginPath();c.arc(512,730,66,0,Math.PI*2);c.fill()
  c.fillStyle='#f5d39d';c.font='bold 37px Georgia';c.textAlign='center';c.fillText('1899',512,742,96)
 })
 box(stadium,plaza,0,-.21,1.1,33,.43,32)
 // Radial entrance stairs and glazed passageways at ground level.
 for(let i=-2;i<=2;i++){
  const gate=group(stadium,i*.95,0,5.15-.11*i*i,i*.066)
  box(gate,navy,0,.8,0,.92,1.04,.16)
  for(const d of [-1,1])box(gate,blue,d*.21,.73,.1,.37,.8,.055)
  box(gate,light,0,1.18,.1,.72,.047,.075)
 }
 for(let j=0;j<4;j++)box(stadium,j%2?ivory:shell,0,.055+j*.064,6.94-.17*j,6-j*.14,.073,.27)
 for(let k=0;k<18;k++){
  const a=(k-8.5)*.082
  const p=group(stadium,10.81*Math.sin(a),0,6.45*Math.cos(a),a*.6)
  box(p,night?light:shell,0,.57,.1,.042,.83,.042)
  box(p,iron,0,.9,.1,.054,.048,.066)
 }
 for(const s of [-1,1]){
  for(let i=0;i<10;i++){
   const x=s*(2.65+i*1.09),z=8.61-Math.pow(i/10,2)*4.6
   flat(stadium,ao,x-.21,.023,z+.09,2.3,1.38).rotation.x=-Math.PI/2
   disk(stadium,ivory,x,.087,z,.34,.15,.36,10)
   disk(stadium,leaf,x,.173,z,.31,.062,.29,10)
   disk(stadium,wood,x,.74,z,.052,1.43,.04,6)
   ball(stadium,leaf,x,1.53,z,.44,.48,.46)
   ball(stadium,leaf,x-.25,1.43,z,.36,.36,.38)
   if(i%2)continue
   disk(stadium,iron,x+.36,.64,z+.32,.029,1.24,.032,6)
   ball(stadium,light,x+.36,1.3,z+.32,.108)
  }
  for(let j=0;j<3;j++){
   const x=s*(4.7+.96*j)
   disk(stadium,iron,x,1.54,7.13,.026,3.08,.023,6)
   box(stadium,j===1?wine:azure,x,2.17,7.13,.55,1.64,.036)
   box(stadium,brass,x,2.44,7.16,.19,.19,.02).rotation.z=.785
  }
 }
}
