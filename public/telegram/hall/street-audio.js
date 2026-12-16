// The host owns the AudioContext and master volume. All voices are local
// synthesis, with a short lifetime even when rendering is suspended.
const clamp=x=>Math.max(-1,Math.min(1,x))
export function acoustics(p,x,z,yaw,range){
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
 const volume=Math.max(0,1-d/range)**2
 return {volume,pan:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(2,d))*.91}
}
export function citySound(getMixer,world){
 let mixer,noise,last=-1,beat=0,foot=0
 const timers=new Map(),voices=new Set()
 function hush(){
  for(const s of voices){try{s.stop()}catch{}}
  voices.clear()
 }
 function update(p,yaw,stepped,paused){
  const next=getMixer?.()
  if(mixer!==next){hush();mixer=next;noise=null;timers.clear();last=-1}
  if(!mixer||paused||mixer.ctx.state!=='running')return
  const {ctx,out}=mixer,now=ctx.currentTime
  if(!noise){
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const channel=noise.getChannelData(0)
   for(let j=0;j<channel.length;j++)channel[j]=Math.random()*2-1
  }
  function voice(freq,length,level,pan=0,band=0,delay=0,attack=.005){
   if(level<.00035||voices.size>=24)return
   const start=now+delay,g=ctx.createGain(),stereo=ctx.createStereoPanner()
   const s=band?ctx.createBufferSource():ctx.createOscillator()
   let filter
   if(band){
    s.buffer=noise
    filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=band
    filter.frequency.value=freq
    s.connect(filter).connect(g)
   }else{
    s.frequency.value=freq
    s.connect(g)
   }
   stereo.pan.value=pan
   g.gain.setValueAtTime(.00001,start)
   g.gain.exponentialRampToValueAtTime(level,start+attack)
   g.gain.exponentialRampToValueAtTime(.00001,start+length)
   g.connect(stereo).connect(out)
   voices.add(s)
   s.onended=()=>{voices.delete(s);s.disconnect();filter?.disconnect();g.disconnect();stereo.disconnect()}
   if(band)s.start(start,Math.random()*(2-length),length)
   else{s.start(start);s.stop(start+length)}
  }
  if(stepped){
   const surface=world?.avenue?p.z<-47?'steps':p.z<-24?'tile':'stone':world?.room==='field'?'grass':'wood'
   const [pitch,ring]=({tile:[2050,334],steps:[980,154],stone:[1430,227],wood:[680,174],grass:[2980,95]})[surface]
   foot=1-foot
   const pan=foot?.13:-.13
   voice(pitch,.111,.059,pan,.72)
   voice(ring*(foot?1:.88),.103,.043,pan,2,.018)
  }
  if(now-last<.08)return
  last=now
  function source(key,x,z,r,period,play){
   const {volume,pan}=acoustics(p,x,z,yaw,r)
   if(volume<.002||now<(timers.get(key)||0))return
   timers.set(key,now+period)
   play(volume,pan)
  }
  function voicesAt(v,a){
   const pitch=135+16*Math.sin(now*1.67)
   for(let k=0;k<3;k++){
    voice(pitch*(1+.13*k),.28,.009*v,a,3,.18*k,.07)
    voice(540+k*83,.24,.012*v,a,2,.18*k,.07)
   }
  }
  if(!world?.avenue){
   if(world?.room==='bar'){
    source('conversation',-1.5,1,9,2.9,voicesAt)
    if(world.away)source('television',.28,-4,10,.82,(v,a)=>voice(950,1.5,v*.075,a,1.2,0,.38))
   }
   if(world?.room==='bar')source('cups',-2,0,13,5,(v,a)=>voice(1120,.36,.025*v,a))
   if(!world?.away&&['stadium','tunnel','field'].includes(world?.room))source('crowd',0,-3,18,.68,(v,a)=>voice(870,1.72,.091*v,a,.73,0,.57))
   return
  }
  const mood=world.news?.mood
  const loud=({ordinary:.045,morning:.14,gather:.68,kickoff:1,win:.94,draw:.25,loss:.09})[mood]||.045
  source('cafeTalk',-5,-30,7,2.55,voicesAt)
  if(world.news?.away)source('away',-5,-31,9,.73,(v,a)=>voice(760,1.46,v*loud*.11,a,.87,0,.38))
  else source('stands',2,-72,42,.51,(v,a)=>{
   const cheer=.7+.27*Math.sin(now*3.22)
   voice(610,1.79,v*loud*.245*cheer,a,.87,0,.52)
   voice(1340,1.58,v*loud*.084*cheer,a,1.66,.23,.43)
  })
  source('leaves',-10,-17,11,.8,(v,a)=>voice(3580,1.9,v*.031,a,.8,0,.64))
  source('paper',1.28,-30.25,6,4.7,(v,a)=>{
   voice(3460,.32,.089*v,a,1.16,0,.06);voice(1950,.22,.057*v,a,.84,.23)
  })
  source('cups',-5.55,-32,9,4.9,(v,a)=>{
   voice(1530,.37,.043*v,a);voice(2548,.24,.021*v,a,0,.014);voice(1060,.3,.034*v,a,0,.126)
  })
  source('bell',3,-20,17,24,(v,a)=>{
   for(const f of [390,783,1165,1780])voice(f,1.83,v*.028*390/f,a)
  })
  const bike=world.bike
  if(bike?.visible)source('cycle',bike.position.x,bike.position.z,5,12,(v,a)=>{
   voice(1790,.44,.037*v,a);voice(2110,.61,.029*v,a,0,.125)
  })
  source('guitar',10.37,-36,12,.5,(v,a)=>{
   const f=[146.83,220,293.66,349.23,329.63,261.63,220,174.61,196,246.94,293.66,392,329.63,277.18,220,164.81][beat++%16]
   for(const k of [1,2,3,5])voice(k*f,1.29/Math.sqrt(k),v*.106/k,a)
   voice(1740,.081,v*.026,a,1.1)
  })
 }
 return {update,hush}
}
