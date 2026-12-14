"use client";
import {MediaImage} from "./media-image";
import {useEffect,useRef,useState} from 'react';
import {MOTION_EVENT,MOTION_KEY,motionAllowed,setMotionEnabled} from '@/lib/telegram/motion-policy';

export function useMotionPreference(){
 const [enabled,setEnabled]=useState(false),[reduced,setReduced]=useState(true),[saveData,setSaveData]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection;
  const update=()=>{try{setEnabled(localStorage.getItem(MOTION_KEY)==='1');}catch{setEnabled(false);}setReduced(media.matches);setSaveData(!!connection?.saveData);};
  update();media.addEventListener('change',update);connection?.addEventListener('change',update);window.addEventListener(MOTION_EVENT,update);window.addEventListener('storage',update);
  return()=>{media.removeEventListener('change',update);connection?.removeEventListener('change',update);window.removeEventListener(MOTION_EVENT,update);window.removeEventListener('storage',update);};
 },[]);
 return {enabled,reduced,saveData};
}

export function MotionSettings(){
 const {enabled,reduced,saveData}=useMotionPreference();
 return <fieldset className="tg-motion-settings"><legend>Движение в оформлении</legend><label><input type="checkbox" checked={enabled} onChange={e=>setMotionEnabled(e.target.checked)}/>Включить короткие анимации на этом устройстве</label><p>По умолчанию показываем неподвижные картинки. Анимации загружаются только при просмотре и останавливаются вне экрана.</p>{reduced||saveData?<p>Сейчас действует системное ограничение {reduced?'движения':'трафика'} — оформление останется неподвижным.</p>:null}</fieldset>;
}

/** src must be a versioned public media URL, never a private per-user result. */
export function LightMotion({poster,src,alt,className='',play=false}:{poster:string;src?:string;alt:string;className?:string;play?:boolean}){
 const host=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null),{enabled,reduced,saveData}=useMotionPreference();
 const [visible,setVisible]=useState(false),[foreground,setForeground]=useState(true),[failed,setFailed]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{const io=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&entry.intersectionRatio>=.5),{threshold:[0,.5]});if(host.current)io.observe(host.current);const change=()=>setForeground(document.visibilityState==='visible');change();document.addEventListener('visibilitychange',change);return()=>{io.disconnect();document.removeEventListener('visibilitychange',change);};},[]);
 useEffect(()=>{setFailed(false);setReady(false);},[src]);
 const active=!!src&&!failed&&play&&motionAllowed(enabled,reduced,saveData,visible&&foreground);
 useEffect(()=>{if(active)video.current?.play().catch(()=>setFailed(true));else video.current?.pause();},[active]);
 return <div className={`tg-light-motion ${className}`} ref={host} data-playing={active&&ready}><MediaImage src={poster} alt={alt} loading="lazy" decoding="async"/>{active?<video ref={video} src={src} muted playsInline preload="none" onCanPlay={()=>setReady(true)} onError={()=>setFailed(true)} onEnded={()=>setReady(false)} aria-hidden="true"/>:null}</div>;
}
