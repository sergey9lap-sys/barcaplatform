import assert from 'node:assert/strict';
import {gait,strideLength,spring} from '../public/telegram/hall/motion.mjs';
const close=(a,b)=>assert(Math.abs(a-b)<1e-6, a+' != '+b);
for(const speed of [0,.25,.5,.75,1]){
 for(let i=0;i<1000;i++){
  const f=i/1000,p=gait(f,speed),q=gait(f+.5,speed);
  assert(p.knee>=0&&p.knee<Math.PI/2);
  close(-.381*Math.sin(p.hip)-.388*Math.sin(p.hip+p.knee),p.forward);
  close(.381*Math.cos(p.hip)+.388*Math.cos(p.hip+p.knee),p.down);
  close(p.down+p.lift,q.down+q.lift);
  if(f<.5){
   close(p.forward+strideLength*f*speed,.25*strideLength*speed);
   close(p.lift,0);close(p.hip+p.knee+p.ankle,0)
  }
 }
}
for(const dt of [1/120,1/60,1/30,.065]){
 const state={x:0,v:0};
 for(let i=0;i<4/dt;i++){
  spring(state,i*dt<1?.14:0,dt,29,5.6);
  assert(Math.abs(state.x)<.2)
 }
 assert(Math.abs(state.x)<.001)
}
console.log('PASS 5000 gait poses, stance contacts, ankle alignment, 4 spring timesteps')
