// Small GIF89a writer. A bounded 256-colour palette and per-frame LZW dictionary.
export function makePalette(rgba){
 const hist=new Map();for(let i=0;i<rgba.length;i+=16){const r=rgba[i]>>3,g=rgba[i+1]>>3,b=rgba[i+2]>>3,k=(r<<10)|(g<<5)|b;const c=hist.get(k)||[0,0,0,0];c[0]+=rgba[i];c[1]+=rgba[i+1];c[2]+=rgba[i+2];c[3]++;hist.set(k,c);}
 const colors=[...hist.values()].map(c=>[c[0]/c[3],c[1]/c[3],c[2]/c[3],c[3]]);let boxes=[colors];
 const range=a=>[0,1,2].map(k=>Math.max(...a.map(c=>c[k]))-Math.min(...a.map(c=>c[k])));
 while(boxes.length<256){let pick=-1,score=-1,axis=0;for(let i=0;i<boxes.length;i++){if(boxes[i].length<2)continue;const spans=range(boxes[i]),max=Math.max(...spans),weight=max*Math.sqrt(boxes[i].reduce((n,c)=>n+c[3],0));if(weight>score){pick=i;score=weight;axis=spans.indexOf(max);}}if(pick<0)break;const a=boxes[pick].sort((a,b)=>a[axis]-b[axis]),total=a.reduce((n,c)=>n+c[3],0);let n=0,cut=1;for(;cut<a.length;cut++){n+=a[cut-1][3];if(n>=total/2)break;}cut=Math.min(cut,a.length-1);boxes.splice(pick,1,a.slice(0,cut),a.slice(cut));}
 const palette=boxes.map(a=>{const w=a.reduce((n,c)=>n+c[3],0);return [0,1,2].map(k=>Math.round(a.reduce((n,c)=>n+c[k]*c[3],0)/w));});while(palette.length<256)palette.push([0,0,0]);return palette;
}
export function gifWriter(width,height,palette){
 const bytes=[],put=(...v)=>bytes.push(...v),word=v=>put(v&255,v>>8),ascii=s=>{for(const c of s)put(c.charCodeAt(0));};
 ascii('GIF89a');word(width);word(height);put(0xf7,0,0);
 for(let i=0;i<256;i++)put(...(palette?.[i]||[Math.round((i>>5)*255/7),Math.round((i>>2&7)*255/7),Math.round((i&3)*255/3)]));
 const cache=new Int16Array(32768).fill(-1);
 ascii('!');put(0xff,11);ascii('NETSCAPE2.0');put(3,1,1,0,0); // one repeat, never endless
 return {frame(rgba,delay=12){
  put(0x21,0xf9,4,4);word(delay);put(0,0,0x2c);word(0);word(0);word(width);word(height);put(0,8);
  let dict=new Map(),next=258,bits=9,buffer=0,count=0;const packed=[];
  const emit=code=>{buffer|=code<<count;count+=bits;while(count>=8){packed.push(buffer&255);buffer>>>=8;count-=8;}};
  const index=i=>{if(!palette)return (rgba[i]&224)|((rgba[i+1]&224)>>3)|(rgba[i+2]>>6);const key=((rgba[i]>>3)<<10)|((rgba[i+1]>>3)<<5)|(rgba[i+2]>>3);if(cache[key]>=0)return cache[key];let best=0,dist=Infinity;for(let n=0;n<256;n++){const c=palette[n],d=(rgba[i]-c[0])**2+(rgba[i+1]-c[1])**2+(rgba[i+2]-c[2])**2;if(d<dist){dist=d;best=n;}}cache[key]=best;return best;};
  emit(256);let prefix=index(0);
  for(let i=4;i<rgba.length;i+=4){const k=index(i),key=prefix*256+k,found=dict.get(key);if(found!==undefined){prefix=found;continue;}emit(prefix);if(next<4096){if(next===(1<<bits)&&bits<12)bits++;dict.set(key,next++);}else{emit(256);dict=new Map();next=258;bits=9;}prefix=k;}
  emit(prefix);emit(257);if(count)packed.push(buffer&255);
  for(let i=0;i<packed.length;i+=255){const block=packed.slice(i,i+255);put(block.length,...block);}put(0);
 },finish(){put(0x3b);return new Blob([new Uint8Array(bytes)],{type:'image/gif'});}};
}
