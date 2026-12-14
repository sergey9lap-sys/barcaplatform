"use client";
import {useEffect,useRef,useState} from 'react';

export function CoinCount({balance}:{balance:number}) {
  const [shown,setShown]=useState(balance);
  const current=useRef(balance);
  useEffect(()=>{
    const start=current.current;
    if(balance<=start || window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      current.current=balance;setShown(balance);return;
    }
    const began=performance.now(), duration=Math.min(650,180+(balance-start)*15);
    let frame=0;
    function tick(now:number){
      const t=Math.min(1,(now-began)/duration);
      current.current=start+Math.round((balance-start)*t);
      setShown(current.current);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[balance]);
  return <strong aria-label={String(balance)} style={{fontVariantNumeric:'tabular-nums'}}>{shown}</strong>;
}
