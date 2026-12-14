import {assetPath} from '@/lib/asset-path';
import {getPlayerAvatarPath} from '@/lib/assets';
import optimizedMedia from '@/lib/media-optimized.json';
import {reconcileLineupLayout,separateLineupLayout} from '@/lib/lineup/placement';
import type {MatchPlayer} from '@/types/database';

export const clubPitch=(optimizedMedia as Record<string,string>)['/background/tactical-field-original.png']||'/background/tactical-field-original.png';
export async function clubImage(src:string){
 const image=new Image();image.src=assetPath(src);
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{await Promise.race([image.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Не удалось загрузить фотографию')),10000);})]);return image;}finally{clearTimeout(timer);}
}

/** Saved coordinates remain authoritative; old entries without a layout get free formation slots. */
export async function clubLineupImage(data:any,players:any[]){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1500;
 const ctx=canvas.getContext('2d')!;const field=await clubImage(clubPitch);ctx.drawImage(field,0,0,900,1500);
 const ids:string[]=data.ids||[];
 const roster:MatchPlayer[]=players.map(p=>({id:p.id,match_id:'',player_id:p.id,player_name:p.name,player_number:p.number??null,position:p.position,created_at:''}));
 const current=Object.entries(data.positions||{}).filter(([,p]:any)=>Number.isFinite(p.x)&&Number.isFinite(p.y)).map(([player_id,p]:any)=>({player_id,x:p.x,y:p.y}));
 const layout=separateLineupLayout(reconcileLineupLayout(current,ids,roster),{width:16,height:10,gapX:1,gapY:1});
 const portraits=await Promise.all(ids.map(async id=>{const p=players.find(p=>p.id===id);try{return p?await clubImage(getPlayerAvatarPath(p.name,p.image)||p.image):null;}catch{return null;}}));
 for(const [i,id]of ids.entries()){
  const p=players.find(p=>p.id===id),pos=layout.find(p=>p.player_id===id);if(!p||!pos)continue;
  const x=pos.x*9,y=pos.y*15,im=portraits[i];
  ctx.beginPath();ctx.arc(x,y-18,42,0,Math.PI*2);ctx.fillStyle='#f1cb62';ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(x,y-18,38,0,Math.PI*2);ctx.clip();
  if(im){const s=Math.max(76/im.width,76/im.height),w=im.width*s,h=im.height*s;ctx.drawImage(im,x-w/2,y-18-h/2,w,h);}else{ctx.fillStyle='#183a84';ctx.fillRect(x-38,y-56,76,76);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 22px Arial';ctx.fillText(p.name[0],x,y-10);}
  ctx.restore();ctx.beginPath();ctx.roundRect(x-70,y+26,140,52,12);ctx.fillStyle='#07152bef';ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 18px Arial';ctx.fillText(p.name.split(' ').slice(-1)[0],x,y+48,128);ctx.fillStyle='#f1cb62';ctx.font='15px Arial';ctx.fillText(`№ ${p.number??'—'}`,x,y+69);
 }
 return canvas.toDataURL('image/png');
}
