import {useEffect,useRef,useState} from 'react';
import {assetPath} from '@/lib/asset-path';

function createMixer(){
 const ctx=new AudioContext(),master=ctx.createGain(),crowd=ctx.createGain(),tv=ctx.createGain(),filter=ctx.createBiquadFilter();
 master.gain.value=.28;master.connect(ctx.destination);
 const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),noise=buffer.getChannelData(0);
 let prior=0;for(let i=0;i<noise.length;i++){prior=(prior+(Math.random()-.5)*.26)/1.035;noise[i]=prior*2}
 const loop=ctx.createBufferSource(),band=ctx.createBiquadFilter();loop.buffer=buffer;loop.loop=true;band.type='lowpass';band.frequency.value=950;
 crowd.gain.value=0;loop.connect(band).connect(crowd).connect(master);loop.start();
 const swell=ctx.createOscillator(),mod=ctx.createGain();swell.frequency.value=.19;mod.gain.value=290;swell.connect(mod).connect(band.frequency);swell.start();
 filter.type='lowpass';tv.gain.value=0;filter.connect(tv).connect(master);
 const radio=new Audio(assetPath('/city/club-radio.wav'));radio.preload='auto';
 ctx.createMediaElementSource(radio).connect(filter);
 let heard=false,interval:ReturnType<typeof setInterval>|undefined;
 function radioAt(level:number,cut:number){tv.gain.setTargetAtTime(level,ctx.currentTime,.15);filter.frequency.setTargetAtTime(cut,ctx.currentTime,.18);
   if(level>.001&&!heard){heard=true;const speak=()=>void radio.play().catch(()=>{});speak();interval=setInterval(speak,34000)}
   else if(level<=.001&&heard){heard=false;clearInterval(interval);radio.pause();radio.currentTime=0}
 }
 return {ctx,space(place:string,x:number,y:number){
   const tunnel=Math.max(0,Math.min(1,(98-y)/38)),near=Math.max(0,1-Math.hypot((x-68)*1.5,y-79)/64);
   crowd.gain.setTargetAtTime(place==='memory'||place==='field'||place==='arena' ? .84:place==='tunnel' ? .12+.65*tunnel:place==='plaza' ? .14:place==='bar' ? .24:0,ctx.currentTime,.18);
   radioAt(place==='bar' ? .85:place==='alley' ? .05+near*.23:0,place==='bar'?5600:440+near*490);
 },step(echo:boolean){
   function tap(delay:number,gain:number){const src=ctx.createBufferSource(),env=ctx.createGain(),at=ctx.currentTime+delay;src.buffer=buffer;
    env.gain.setValueAtTime(.001,at);env.gain.exponentialRampToValueAtTime(gain,at+.009);env.gain.exponentialRampToValueAtTime(.001,at+.1);
    src.connect(env).connect(master);src.start(at,Math.random()*2,.12);src.onended=()=>{src.disconnect();env.disconnect()}}
   tap(0,.8);if(echo)tap(.14,.27);
 },close(){clearInterval(interval);radio.pause();loop.stop();swell.stop();void ctx.close()}};
}
export function useCitySound(place:string,x:number,y:number,frame:number,walking:boolean){
 const mixer=useRef<ReturnType<typeof createMixer>|null>(null),[enabled,set]=useState(false);
 const last=useRef(-1),[error,setError]=useState('');
 async function toggle(){
   if(mixer.current){mixer.current.close();mixer.current=null;set(false);return}
   try{mixer.current=createMixer();await mixer.current.ctx.resume();set(true);setError('')}catch{mixer.current?.close();mixer.current=null;set(false);setError('Звук недоступен в этом браузере.')}
 }
 useEffect(()=>{mixer.current?.space(place,x,y)},[enabled,place,x,y]);
 useEffect(()=>{if(walking&&frame!==last.current&&(frame===1||frame===3))mixer.current?.step(place==='tunnel');last.current=frame},[frame,walking,place]);
 useEffect(()=>{const visibility=()=>{if(document.hidden)void mixer.current?.ctx.suspend();else void mixer.current?.ctx.resume()};document.addEventListener('visibilitychange',visibility);
 return()=>{document.removeEventListener('visibilitychange',visibility);mixer.current?.close();mixer.current=null}},[]);
 return {enabled,toggle,error};
}
