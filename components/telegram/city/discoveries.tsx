import {useEffect,useId,useRef,useState,type CSSProperties} from 'react';
import {assetPath} from '@/lib/asset-path';

export const tileSpot={x:35,y:83};
export function tileDistance(x:number,y:number){return Math.hypot(x-tileSpot.x,(y-tileSpot.y)*.75)}
export function streetSun(x:number,y:number){
 const light=(x-43)*.023+(y-74)*.033+.15*Math.sin(x*.24+y*.14);
 return Math.min(1,Math.max(0,light));
}
const shardPolygons=[
 'polygon(0 0,53% 0,48% 38%,26% 51%,0 43%)',
 'polygon(53% 0,100% 0,100% 47%,72% 57%,48% 38%)',
 'polygon(0 43%,26% 51%,48% 38%,54% 69%,42% 100%,0 100%)',
 'polygon(48% 38%,72% 57%,100% 47%,100% 100%,42% 100%,54% 69%)'
];
export function CourtyardShirt({x,y,number}:{x:number;y:number;number:string}){
 const dx=Math.max(-1,Math.min(1,(x-tileSpot.x)/18)),dy=Math.min(1,Math.abs(y-tileSpot.y)/12);
 const spread=Math.min(1,tileDistance(x,y)/16);
 return <div aria-hidden="true" className="yard-shirt" style={{opacity:.65+(1-spread)*.29}} data-aligned={tileDistance(x,y)<2.2}>
 {shardPolygons.map((clipPath,i)=>{
 const dir=i%2?1:-1;
 return <div key={i} className="mural-piece" style={{clipPath,transform:'translate('+((i%2?74:-81)*dx+dir*dy*31)+'%,'+((i<2?-19:112)*spread)+'%) rotate('+dir*spread*16+'deg)',opacity:1-spread*.35}}>
 <div className="mural-kit" style={{backgroundImage:"url("+assetPath("/city/ceramic-shirt.webp")+")"}}><b>{number}</b></div></div>
 })}</div>
}

// Paint the same terrace artwork in the tunnel, on the pitch and in the saved print.
export function Terrace({amount=1}:{amount?:number}){
 const surface=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=surface.current,ctx=canvas?.getContext('2d');if(!ctx||!canvas)return;
  const cols=200,rows=27,letters=document.createElement('canvas');
  letters.width=cols;letters.height=rows;
  const ink=letters.getContext('2d');if(!ink)return;
  ink.font='bold 27px Arial';ink.textAlign='center';ink.fillText('BARÇA',cols/2,21);
  const mask=ink.getImageData(0,0,cols,rows).data;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let x=0;x<cols;x++){
   const sector=Math.floor(x/20);
   const raised=Math.min(1,Math.max(0,amount*1.65-sector*.072));
   if(raised<=0||x%20===19)continue;
   const u=x/(cols-1),curve=1-(2*u-1)**2;
   const top=10+19*curve-9*u;
   for(let y=0;y<rows;y++){
    if(y>=raised*rows)continue;
    const gold=mask[(y*cols+x)*4+3]>85;
    const palette=gold?['#f5cf7a','#f2d79a','#eabd73']:Math.floor(x/25)%2?['#852a43','#953e4c','#913247']:['#293956','#3d5279','#35486b'];
    ctx.fillStyle=palette[(x*19+y*7+x*y)%3];
    ctx.fillRect(x*3.25,top+y*2.92+(y>13?2:0),3.04,2.62);
   }
  }
 },[amount]);
 return <canvas aria-hidden="true" className="terrace-display" data-level={amount.toFixed(2)} ref={surface} width={650} height={112}/>
}

export function MemoryGlass({listen}:{listen:(on:boolean)=>void}){
 const [held,setHeld]=useState(false),caption=useId();
 const change=(v:boolean)=>{setHeld(v);listen(v)};
 const release=useRef(listen);release.current=listen;
 useEffect(()=>()=>release.current(false),[]);
 return <section className="memory-exhibit"><button type="button" className="memory-glass" aria-label="Удерживать стекло витрины" aria-describedby={caption} aria-pressed={held}
 onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);change(true)}} onPointerUp={()=>change(false)} onPointerCancel={()=>change(false)} onLostPointerCapture={()=>change(false)}
 onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)change(true)}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();change(false)}}} onBlur={()=>change(false)}>
 <span className="museum-reflection" style={{backgroundImage:"url("+assetPath("/city/arena.webp")+")"}}/><img className="museum-ball" src={assetPath('/telegram/souvenirs/ball-thumb.webp')} alt="Клубный мяч на подставке"/>
 <span className="museum-score" aria-hidden={!held}><small>Депортиво — Барселона</small><b>1 : 5</b><em>Хет-трик Рафиньи</em></span></button>
 <p id={caption}>Удерживай стекло пальцем или клавишей пробела, чтобы увидеть воспоминание.</p></section>
}

export function Lenticular({back,scene,number,matchPrint=false,mini=false}:{back:string;scene:string;number?:string;matchPrint?:boolean;mini?:boolean}){
 const [angle,setAngle]=useState(0);const drag=useRef<number|null>(null);
 const front=back==='fan2'?'fan0':back.replace(/-back$/,'-front');
 const image=(id:string)=>'url('+assetPath('/city/'+id+'.webp')+')';
 const at=(el:HTMLElement,x:number)=>{const r=el.getBoundingClientRect();setAngle(Math.max(0,Math.min(1,(x-r.left)/r.width)))};
 const css={'--foil-x':(angle*125-12)+'%','--ink-width':angle*4+'px','--tilt':((angle-.5)*7)+'deg',backgroundImage:image(scene)} as CSSProperties;
 const mural=number?<CourtyardShirt x={tileSpot.x} y={tileSpot.y} number={number}/>:null;
 if(mini)return <div className="souvenir-photo" style={{backgroundImage:image(scene)}}>{matchPrint&&<Terrace/>}{mural}<i style={{backgroundImage:image(back)}}/></div>;
 return <><div role="slider" tabIndex={0} aria-label="Поворот открытки" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(angle*100)} aria-valuetext={angle>.6?'Игрок со спины':angle<.4?'Игрок лицом':'Перелив'} className="souvenir-photo lenticular" style={css}
 onPointerDown={e=>{if(e.button!==0)return;drag.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);at(e.currentTarget,e.clientX)}}
 onPointerMove={e=>{if(drag.current===e.pointerId)at(e.currentTarget,e.clientX)}} onLostPointerCapture={()=>{drag.current=null}}
 onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setAngle(e.key==='Home'?0:e.key==='End'?1:Math.max(0,Math.min(1,angle+(e.key==='ArrowRight'? .2:-.2))))}}}>
 {matchPrint&&<Terrace/>}{mural}
 <i className="print-face" style={{backgroundImage:image(front)}}/><i className="print-reverse" style={{backgroundImage:image(back)}}/><span className="foil-edge"/></div>
 <small className="turn-hint">Проведи по снимку или нажми ← →</small></>
}
