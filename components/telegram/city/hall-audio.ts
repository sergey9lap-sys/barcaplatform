// One mixer per visit. Construct only inside a trusted keyboard or pointer gesture.
export function hallAudio(){
 const ctx=new AudioContext(),out=ctx.createGain(),echo=ctx.createDelay(.25),reflections=ctx.createGain();
 out.gain.value=.66;out.connect(ctx.destination);
 echo.delayTime.value=.093;reflections.gain.value=.185;
 out.connect(echo).connect(reflections).connect(ctx.destination);
 const hiss=ctx.createBuffer(1,Math.round(ctx.sampleRate*.52),ctx.sampleRate);
 const samples=hiss.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 function note(hz:number,end:number,level:number,seconds:number,delay=0,noise=false){
  const time=ctx.currentTime+delay,g=ctx.createGain();
  g.gain.setValueAtTime(.00001,time);g.gain.exponentialRampToValueAtTime(level,time+.008);
  g.gain.exponentialRampToValueAtTime(.00001,time+seconds);g.connect(out);
  if(noise){
   const src=ctx.createBufferSource(),band=ctx.createBiquadFilter();
   src.buffer=hiss;band.type='bandpass';band.Q.value=.82;
   band.frequency.setValueAtTime(hz,time);band.frequency.exponentialRampToValueAtTime(end,time+seconds);
   src.connect(band).connect(g);src.start(time,Math.random()*.12,seconds);src.onended=()=>{src.disconnect();band.disconnect();g.disconnect()}
  }else{
   const src=ctx.createOscillator();src.frequency.setValueAtTime(hz,time);src.frequency.exponentialRampToValueAtTime(end,time+seconds);
   src.connect(g);src.start(time);src.stop(time+seconds);src.onended=()=>{src.disconnect();g.disconnect()}
  }
 }
 let left=false;
 // A short synthetic stadium swell, never an archival field recording.
 let stand:AudioBufferSourceNode|null=null;
 function hush(){if(stand){stand.stop();stand=null}}
 function crowd(year:number){
  hush();
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain(),at=ctx.currentTime;
  const color=year===1992?690:year===2006?835:year===2009?980:year===2011?1130:1250;
  const wave=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.9),ctx.sampleRate),data=wave.getChannelData(0);
  let brown=0;
  for(let i=0;i<data.length;i++){
   const t=i/ctx.sampleRate,raw=2*Math.random()-1;
   brown=.966*brown+.1*raw;
   data[i]=(brown+raw*.33)*(.86+.095*Math.sin(t*11)+.065*Math.sin(t*29))
  }
  src.buffer=wave;filter.type='bandpass';filter.Q.value=.55;filter.frequency.setValueAtTime(320,at);
  filter.frequency.linearRampToValueAtTime(color,at+.84);filter.frequency.linearRampToValueAtTime(color*.65,at+3.8);
  env.gain.setValueAtTime(.001,at);env.gain.linearRampToValueAtTime(.085,at+.36);
  env.gain.linearRampToValueAtTime(.43,at+.7);env.gain.linearRampToValueAtTime(.26,at+1.85);
  env.gain.exponentialRampToValueAtTime(.0001,at+3.85);
  src.connect(filter).connect(env).connect(out);src.start();stand=src;
  src.onended=()=>{if(stand===src)stand=null;src.disconnect();filter.disconnect();env.disconnect()}
 }
 return {
  ctx,out,crowd,hush,
  step(soft:boolean,room='',z=0){
   if(ctx.state!=='running')return;
   left=!left;const f=(left?1.04:.95)+Math.random()*.038;
   const near=Math.min(1,Math.max(0,(6-z)/12));
   if(room==='tunnel'||room==='stadium'||room==='field')note(460,330,.012+near*.095,.49,0,true);
   if(room==='locker')note(750,662,.017,.21,.06);
   if(room==='kiosk'||room==='news')note(2200,1400,.022,.125,0,true);
   if(room==='courtyard')note(821,622,.021,.16,.022);
   if(room==='bar')note(308,247,.013,.3,.01);
   note(soft?152:210*f,66,soft?.093:.135,.148);
   note((soft?760:2100)*f,350,soft?.106:.17,.135,0,true);
   note(soft?540:1150,450,soft?.055:.097,.123,.041,true);
  },
  street(row:number,on:boolean){
   if(row===2){for(let n=0;n<5;n++)note(1700+n*113,640,.069,.32,n*.07,true);return}
   if(row===3){for(const f of [660,990,1320])note(f,f,.054,.92);return}
   if([1,4,5].includes(row)){note(520,1800,.072,.38,0,true);note(1240,390,.085,.29,.12,true);return}
   note(250,87,.15,.19);note(on?736:440,on?988:294,.063,.24,.1)
  },
  cue(type:'arrive'|'stamp'|'page'|'close'|'kit'|'on'){
   if(type==='stamp'){note(168,62,.24,.181);note(1380,310,.29,.168,.012,true);note(1950,550,.14,.095,.093,true);note(784,784,.055,.58,.14);return}
   if(type==='arrive'||type==='on'){
    for(const [i,hz] of (type==='on'?[440,659]:[392,587.33,784]).entries()){
     note(hz,hz,.062,.91,i*.106);note(hz*2.005,hz*2,.012,.465,i*.106)
    }
    return
   }
   note(type==='close'?1390:520,type==='close'?330:2020,.12,.28,0,true);
   if(type!=='kit')note(264,125,.051,.13,.062);
  },
  destroy(){void ctx.close().catch(()=>{})}
 }
}
