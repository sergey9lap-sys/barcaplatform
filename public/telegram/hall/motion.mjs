// One stride is two ground contacts. Distances and leg lengths are in scene units.
export const strideLength=1.24;
const thigh=.381,shin=.388;
export function gait(phase,amount){
 const f=phase-Math.floor(phase);
 const stance=f<.5;
 const t=stance?2*f:2*f-1;
 const swing=stance?0:Math.sin(Math.PI*t)**2;
 // Linear support keeps the sole planted as the hip passes over it.
 const forward=(stance?.5-t:t*t*(3-2*t)-.5)*strideLength*.5*amount;
 const lift=.146*swing*amount;
 const down=.75-(.064*Math.cos(phase*2*Math.PI)**2+.011)*amount-lift;
 const d=Math.min(thigh+shin-.00001,Math.hypot(forward,down));
 const knee=Math.acos((d*d-thigh*thigh-shin*shin)/(2*thigh*shin));
 const hip=-Math.atan2(forward,down)-Math.atan2(shin*Math.sin(knee),thigh+shin*Math.cos(knee));
 return {hip,knee,ankle:-(hip+knee)+swing*.23*amount,lift,down,forward}
}
// Damped motion with small substeps for slow handsets.
export function spring(state,goal,dt,k=80,drag=12){
 for(let t=dt;t>0;t-=1/90){
  const h=Math.min(1/90,t);
  state.v+=((goal-state.x)*k-drag*state.v)*h;state.x+=state.v*h
 }
 return state.x
}
