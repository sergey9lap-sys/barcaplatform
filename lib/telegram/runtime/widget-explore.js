let exploreMetric=1; function drawExplore(r){
 const c=add(view,'canvas');c.width=600;c.height=280;c.style.width='100%';c.style.height='140px';c.style.touchAction='pan-y';const x=c.getContext('2d');let metric=exploreMetric,selected=r.visual===5?r.plot.findLastIndex(p=>r.cursor>=p[4]):-1,progress=1,raf=0,start=0;
 const detail=add(view,'p');detail.style.fontSize='12px';detail.style.minHeight='32px';
 function text(s,a,b,size=22){x.font=size+'px sans-serif';x.fillStyle='#f0e3d0';x.fillText(String(s),a,b);}
 function draw(){x.fillStyle='#202936';x.fillRect(0,0,600,280);
  if(__AFTER__&&r.visual===3){const count=r.plot.length,at=r.cursor||0;x.fillStyle='#526078';x.fillRect(25,150,550,4);x.fillStyle='#ddc887';x.fillRect(25,150,550*at/Math.max(1,count-1),4);r.plot.forEach((m,i)=>{x.beginPath();x.arc(25+550*i/Math.max(1,count-1),152,i===at?12:5,0,7);x.fill();});text(r.plot[at],25,90,64);text((at+1)+' / '+count,450,90);return;}
  const max=Math.max(1,...r.plot.map(p=>Math.abs(p[__AFTER__&&r.visual===0?1:metric]||0)));r.plot.forEach((p,i)=>{const y=15+i*85,v=p[__AFTER__&&r.visual===0?1:metric],width=300*Math.abs(v||0)/max*Math.max(0,Math.min(1,progress*3-i));text(p[0],12,y+26);x.fillStyle=selected===i?'#d7b582':'#ad9978';x.fillRect(230,y+8,width,32);text(v===null?'—':v,230+width,y+66,24);});
 }
 function choose(i){selected=i;if(!__AFTER__||r.visual===5){request('frame:'+r.plot[i][4]);return;}const p=r.plot[i];detail.textContent='Участие '+p[3]+' · голы '+p[4]+' · пасы '+p[5]+' · вклад '+p[6]+' · карточки '+p[7]+'; ×'+p[2]+' = '+p[1];draw();}
 const controls=add(view,'div',undefined,'row');
 if(r.visual===5)for(const [i,label] of ['Голы','Передачи','Удары'].entries()){const b=add(controls,'button',label);b.onclick=()=>{metric=exploreMetric=i+1;draw();};}
 if(__AFTER__&&r.visual===0){const b=add(controls,'button','Разобрать тройку');b.onclick=()=>{cancelAnimationFrame(raf);if(matchMedia('(prefers-reduced-motion:reduce)').matches){progress=1;draw();return;}start=0;function tick(t){start||=t;progress=Math.min(1,(t-start)/3000);draw();detail.textContent='Сумма: '+r.plot.reduce((n,p,i)=>n+Math.round(p[1]*Math.max(0,Math.min(1,progress*3-i))),0);if(progress<1)raf=requestAnimationFrame(tick);}raf=requestAnimationFrame(tick);};}
 c.onpointermove=e=>{if(__AFTER__&&r.visual===3&&e.buttons){const b=c.getBoundingClientRect();r.cursor=Math.max(0,Math.min(r.plot.length-1,Math.round((e.clientX-b.left)/b.width*(r.plot.length-1))));draw();}};
 c.onpointerup=e=>{const b=c.getBoundingClientRect();if(__AFTER__&&r.visual===3)request('frame:'+Math.max(0,Math.min(r.plot.length-1,Math.round((e.clientX-b.left)/b.width*(r.plot.length-1)))));else choose(Math.max(0,Math.min(r.plot.length-1,Math.floor((e.clientY-b.top)/b.height*3))));};
 if(__AFTER__&&r.visual===0)r.plot.forEach((p,i)=>{const b=add(controls,'button',p[0]);b.onclick=()=>choose(i);});
 draw();fieldCancel=()=>cancelAnimationFrame(raf);
}
