// Draw at load time into the existing street and room canvases, never in the walk loop.
export function panot(c,x,y,w,h,vivid=false){
 c.save();c.translate(x+w/2,y+h/2);c.scale(w/64,h/64)
 c.lineWidth=1.65
 for(let n=0;n<2;n++){
  c.strokeStyle=n?'#2b152d56':'#ffedbb48'
  c.translate(0,n?-1:1)
  c.beginPath()
  for(let j=0;j<4;j++){
   c.moveTo(0,-6);c.bezierCurveTo(-25,-27,25,-27,0,-6);c.rotate(Math.PI/2)
  }
  c.stroke()
 }
 c.fillStyle=vivid?'#163c56':'#50293342';c.beginPath();c.arc(0,0,4,0,2*Math.PI);c.fill()
 c.restore()
}
export function border(c,x,y,w,h,base,detail){
 c.save();c.fillStyle=base;c.fillRect(x,y,w,h)
 c.lineWidth=2.3;c.strokeStyle='#efd8a180'
 for(const n of [4,w-4]){c.beginPath();c.moveTo(x+n,y);c.lineTo(x+n,y+h);c.stroke()}
 c.translate(x+w/2,y+w/2)
 for(let j=0;j<Math.floor(h/w);j++){
  c.save();c.rotate(Math.PI/4);c.strokeRect(-w*.29,-w*.29,w*.58,w*.58)
  c.fillStyle=detail
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,-w*.18,w*.058,w*.14,0,0,Math.PI*2);c.fill()
  }
  c.restore();c.translate(0,w)
 }
 c.restore()
}
export function stainedGlass(c,w,h,tone){
 const dark=['#152a49','#481829','#123e40','#1b2842'][tone]
 const pale=['#4c8fba','#c35545','#409e86','#6b76b7'][tone]
 const light=c.createLinearGradient(0,0,w,h)
 light.addColorStop(0,dark);light.addColorStop(.38,pale);light.addColorStop(.42,dark);light.addColorStop(.96,'#101a2b')
 c.fillStyle=light;c.fillRect(0,0,w,h)
 c.strokeStyle='#e2b773';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10)
 c.save();c.translate(w/2,h*.37)
 for(let j=0;j<8;j++){
  c.rotate(Math.PI/4);c.fillStyle=j%2?pale:'#fcd98e';c.beginPath()
  c.ellipse(0,-w*.215,w*.064,w*.147,0,0,Math.PI*2);c.fill();c.stroke()
 }
 c.fillStyle='#e5a752';c.beginPath();c.arc(0,0,w*.105,0,Math.PI*2);c.fill()
 c.restore()
 for(const y of [.13,.615,.85]){c.fillStyle='#eac687';c.fillRect(0,y*h,w,5)}
 for(let x=0;x<4;x++){c.fillStyle=x%2?dark:pale;c.fillRect(12+x*(w-24)/4,h*.64,(w-24)/4,h*.19)}
}
export function shades(c,w,h,lit){
 const glow=c.createLinearGradient(0,0,0,h)
 glow.addColorStop(0,lit?'#d08154':'#142137');glow.addColorStop(.66,lit?'#ffe7ab':'#40586a')
 glow.addColorStop(1,lit?'#b97444':'#1a273c')
 c.fillStyle=glow;c.fillRect(0,0,w,h)
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(w,0);c.scale(-1,1)}
  c.fillStyle=lit?'#ffdf9677':'#20384599';c.beginPath();c.moveTo(0,0);c.lineTo(w*.43,0)
  c.bezierCurveTo(w*.46,h*.3,0,h*.35,w*.18,h);c.lineTo(0,h);c.fill();c.restore()
 }
 c.fillStyle='#382634';c.fillRect(w*.47,0,w*.06,h);c.fillRect(0,h*.26,w,h*.04)
 c.strokeStyle='#3c2b31';c.lineWidth=8;c.strokeRect(2,2,w-4,h-4)
}
