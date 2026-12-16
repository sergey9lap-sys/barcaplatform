// The city's calendar is the only feed. Never use a prediction as the cover score.
export function edition({game,latest,todayGame,demo},now){
 const eligible=g=>g?.reviewed&&g.status!=='cancelled'&&Number.isFinite(Date.parse(g.kickoff))
 const complete=g=>eligible(g)&&g.status==='finished'&&Date.parse(g.kickoff)<=now
  &&[g.homeScore,g.awayScore].every(n=>Number.isInteger(n)&&n>=0)
 // A late kick-off can finish on the next Moscow date.
 const late=!game&&complete(latest)&&now-Date.parse(latest.kickoff)<8*3600000
 const result=complete(game)?game:late&&!todayGame?latest:null
 if(result){
  const {home,away,homeScore:a,awayScore:b}=result
  const diff=(a-b)*(home==='Барселона'?1:-1)
  return {stage:'final',mood:diff>0?'win':diff===0?'draw':'loss',win:diff>0,headline:diff>0?'Победа «Барсы»':diff===0?'Ничья':'После матча',
   fixture:home+' '+a+' : '+b+' '+away,match:home+' — '+away,main:a+' : '+b}
 }
 if(eligible(game)&&game.status==='upcoming'){
  const kickoff=Date.parse(game.kickoff),started=now>=kickoff
  const time=new Date(kickoff).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})
  const fixture=(demo?'ДЕМО · ':'')+game.home+' — '+game.away
  const mood=!todayGame?'ordinary':started?'kickoff':kickoff-now<=7200000?'gather':'morning'
  return {mood,stage:todayGame?'gather':'quiet',headline:todayGame?'День матча':'Ближайший матч',fixture,match:fixture,
   main:todayGame?(started?'ДЕНЬ МАТЧА':time+' МСК'):'1899'}
 }
 return {mood:'ordinary',stage:'quiet',headline:'Утренний выпуск',fixture:'BARÇA · 1899',match:'VILA DE GRÀCIA',main:'1899'}
}

export const period=36
export const counter={x:1.28,z:-30.25}
export const kioskFootprint=[{...counter,r:.84},{x:1.8,z:-30.36,r:.74},{x:1.32,z:-29.85,r:.71}]
// Periodic waypoints [time, x, z]. A repeated point is an actual stop.
// Interpolate velocity across unequal spans and come to rest for each handoff.
const bike=[
 [0,5,-26.7],[1.8,.54,-26.95],[3.1,-.74,-28.63],[4.7,.08,-30.19],[8.2,.08,-30.19],
 [9.45,.03,-32.74],[11,.04,-36.12],[12.46,-1.68,-39.56],[13,-1.77,-40.95],[14.8,-.34,-44],[20,9.1,-44.12],
 [22,11.48,-42.38],[25,13.86,-37.67],[28,13.63,-32],[31,10.98,-29.15],[33.2,9.72,-26.72],[period,5,-26.7]
]
// Bypass the queue when no papers need unloading.
const through=bike.map((p,i)=>i===3||i===4?[p[0],-.83,-30.19]:p)
// A through rider rolls past without braking to a standstill. The clock
// advances faster through the long unloading interval on this trip.
const express=through.map((p,i)=>i===3?[4.7,-.91,-29.37]:i===4?[8.2,-.61,-31.09]:p)
const reader=[
 [0,-1.75,-37.24],[5.9,-1.75,-37.24],[9,-1.42,-32],[11.2,.29,-30.27],[14.7,.29,-30.27],
 [16.7,-1.28,-30.89],[19.7,-3.03,-31.42],[25.9,-3.03,-31.42],[29,-2.15,-32.66],
 [33,-1.75,-37.24],[period,-1.75,-37.24]
]
// Leave through a different part of the square after reading at the counter.
const walks={share:reader,
 browse:reader.map((p,i)=>({5:[16.7,-.78,-31.12],6:[19.7,-.88,-33.78],7:[25.9,-.88,-33.78],8:[29,-1.43,-35.65]})[i]||p),
 brief:reader.map((p,i)=>({5:[16.7,-1.48,-31.48],6:[19.7,-2.38,-32.38],7:[25.9,-2.38,-32.38],8:[29,-1.87,-34.62]})[i]||p)
}
const bound=x=>Math.min(1,Math.max(0,x))
export function ease(t,a,b){const u=bound((t-a)/(b-a));return u*u*(3-2*u)}
export const cue=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
function spline(path,t){
 const i=path.findIndex(p=>p[0]>t)-1
 const a=path[i],b=path[i+1],h=b[0]-a[0],u=(t-a[0])/h,k=u*u*(3-2*u)
 const v=(j,c)=>{
  const p=path[j],before=path[j-1]||path.at(-2),after=path[j+1]||path[1]
  if([before,after].some(q=>q[1]===p[1]&&q[2]===p[2]))return 0
  return (after[c]-before[c])/((after[0]-before[0]+period)%period)
 }
 const at=c=>a[c]+(b[c]-a[c])*k+h*u*(1-u)*((1-u)*v(i,c)-u*v(i+1,c))
 return {x:at(1),z:at(2)}
}
export function travel(cycle,seconds,reading='share',trip='delivery'){
 const path=cycle?(trip==='delivery'?bike:trip==='express'?express:through):walks[reading]
 const t=seconds%period,p=spline(path,t)
 const a=spline(path,(t+period-.035)%period),b=spline(path,(t+.035)%period)
 const dx=b.x-a.x,dz=b.z-a.z
 const speed=Math.hypot(dx,dz)/.07
 let yaw=Math.atan2(dx,dz)
 if(cycle&&trip!=='express'&&t>=4.7&&t<=8.2)yaw=2.55+.58*ease(t,7.52,8.2)
 if(!cycle){
  if(t<6||t>=33)yaw=-2.7
  if(t>=11.2&&t<=14.7)yaw=1.56
  if(t>=19.7&&t<=25.9)yaw=reading==='browse'?2.67:reading==='brief'?-1.92:-.93+1.23*cue(t,19.7,21,24,25.9)
 }
 return {...p,yaw,speed}
}
