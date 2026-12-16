// Each bird commits to a landing spot. The player can startle it but
// cannot drag it back along the same arc by reversing direction.
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
const pi=Math.PI
export function pigeon(x,z,index){
 const side=Math.sign(x),mate=index%2,range=3.55+.47*mate
 const roosts=[x,x+side*range,x-side*range]
 let from=x,to=x,turn=x,grounded=0,elapsed=0,duration=0,rest=0
 let spot=0,phase=index*1.77
 const state={x,z,yaw:turn,lift:0,bank:0,flap:0,spread:0,peck:0,pitch:0}
 return (p,dt,motion=true)=>{
  if(!motion){
   elapsed=duration=rest=grounded=0
   from=to=state.x=roosts[spot]
   state.z=z
   state.lift=state.bank=state.flap=state.spread=state.peck=state.pitch=0
   return state
  }
  const d=Math.min(.08,Math.max(dt,0))
  phase+=d
  if(!duration){
   grounded+=d
   rest-=d
   const near=Math.hypot(p.x-to,p.z-z)<(mate?1.77:2.05)
   const returning=spot!==0&&grounded>6+mate*2&&Math.hypot(p.x-x,p.z-z)>3.5
   if(rest<=0&&(near||returning)){
    const candidates=spot===0?[1,2]:[0,3-spot]
    const score=i=>Math.abs(roosts[i]-p.x)-.47*Math.abs(roosts[i]-to)
    spot=returning?0:score(candidates[0])>score(candidates[1])?candidates[0]:candidates[1]
    from=to;to=roosts[spot]
    duration=.93+Math.abs(to-from)*.173+mate*.11
    elapsed=0
   }else{
    const look=x+.42*Math.sin(phase*1.47)
    turn+=Math.atan2(Math.sin(look-turn),Math.cos(look-turn))*(1-Math.exp(-d*2.5))
    state.yaw=turn
    state.peck=smooth(grounded*3)*Math.max(0,Math.sin(phase*2.1))**6
    return state
   }
  }
  elapsed+=d
  const take=.19+.06*mate,t=clamp((elapsed-take)/duration)
  const u=smooth(t),arc=4*t*(1-t),direction=Math.sign(to-from)
  const bow=mate?.64:-.64
  const heading=Math.atan2(-4*bow*(1-2*u),to-from)
  turn+=Math.atan2(Math.sin(heading-turn),Math.cos(heading-turn))*(1-Math.exp(-d*16))
  state.yaw=turn
  state.x=from+(to-from)*u
  state.z=z+bow*4*u*(1-u)
  state.lift=arc*(1.51+.31*mate+.09*Math.abs(to-from))*(1.14-.28*t)
  state.peck=0
  state.pitch=.36*arc*(1-2*t)+.28*Math.sin(pi*smooth((t-.76)/.24))-.16*Math.sin(pi*clamp(elapsed/take))
  state.bank=direction*bow*.28*arc
  state.spread=smooth(elapsed/take)*smooth((duration+take+.18-elapsed)/.32)
  const beats=elapsed*(5.4+.21*mate)+.36*Math.sin(t*2*pi)
  state.flap=state.spread*(.23+(.92-.58*arc**3)*Math.cos(2*pi*beats))
  if(elapsed>=duration+take+.18){
   duration=0;grounded=0;rest=1.22+mate*.31
  }
  return state
 }
}
