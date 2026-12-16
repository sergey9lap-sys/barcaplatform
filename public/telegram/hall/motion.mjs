// One stride is two ground contacts. Distances and leg lengths are in scene units.
export const strideLength=1.24;
const thigh=.381,shin=.388;
export function gait(phase,amount,run=0){
 const f=phase-Math.floor(phase);
 const support=.5-.145*run,stance=f<support;
 const t=stance?f/support:(f-support)/(1-support);
 // Flex the knee early in swing, then lower the heel for the next contact.
 const swing=stance?0:Math.sin(Math.PI*t)**2;
 const roll=swing*(1+.36*Math.cos(Math.PI*t));
 // Linear support keeps the sole planted as the hip passes over it.
 const stride=strideLength+.54*run
 const forward=(stance?.5-t:2*t*t*(3-2*t)-t-.5)*stride*support*amount;
 const lift=(.112+.097*run)*roll*amount;
 const down=.75-(.049*Math.cos(phase*2*Math.PI)**2+.009)*amount-lift-.042*run;
 const d=Math.min(thigh+shin-.00001,Math.hypot(forward,down));
 const knee=Math.acos((d*d-thigh*thigh-shin*shin)/(2*thigh*shin));
 const hip=-Math.atan2(forward,down)-Math.atan2(shin*Math.sin(knee),thigh+shin*Math.cos(knee));
 return {hip,knee,ankle:-(hip+knee)+swing*(.082+.37*Math.cos(Math.PI*t))*amount,lift,down,forward}
}
// Damped motion with small substeps for slow handsets.
export function spring(state,goal,dt,k=80,drag=12){
 for(let t=dt;t>0;t-=1/90){
  const h=Math.min(1/90,t);
  state.v+=((goal-state.x)*k-drag*state.v)*h;state.x+=state.v*h
 }
 return state.x
}
