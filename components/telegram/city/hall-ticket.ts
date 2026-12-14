import {assetPath} from '@/lib/asset-path';
export async function hallTicket(name:string,items:{year:number;place:string;score:string}[],photo?:HTMLCanvasElement){
 const ticket=document.createElement('canvas');ticket.width=1080;ticket.height=1430;
 const c=ticket.getContext('2d')!;
 const text=(s:string,x:number,y:number,size:number,width:number,color='#fcead0',serif=false)=>{
  c.fillStyle=color;c.font=serif?'bold '+size+'px Georgia':'bold '+size+'px Arial';c.fillText(s,x,y,width)
 };
 const gold='#deb377';
 c.fillStyle='#101b30';c.fillRect(0,0,1080,1430);
 c.fillStyle='#781f38';c.fillRect(25,25,1030,194);
 for(let j=0;j<1430;j+=5){c.fillStyle='#0003131c';c.fillRect(0,j,1080,2)}
 c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(24,24,1032,1382);c.setLineDash([6,7]);c.strokeRect(38,38,1004,1354);c.setLineDash([]);
 text('1899    /    BARCELONA VISION',71,88,27,640,gold);
 text('Пять вечеров Европы',68,169,68,875,'#fff2d6',true);
 text('5 / 5',910,91,36,114,gold,true);
 if(photo)c.drawImage(photo,60,221,960,590);
 else{c.textAlign='center';text('★   ★   ★   ★   ★',540,511,84,900,gold);text('1899',540,650,102,900,gold,true);c.textAlign='left'}
 c.strokeRect(60,221,960,590);
 for(const [i,row] of items.entries()){
  const y=886+82*i;
  c.fillStyle=i%2?'#21334d':'#19283f';c.fillRect(60,y-50,960,74);
  c.fillStyle='#95344a';c.beginPath();c.arc(105,y-12,24,0,Math.PI*2);c.fill();text('★',91,y-2,29,29,gold);
  text(String(row.year),151,y,40,115,gold,true);text(row.place,294,y,34,210,'#f2dcc1',true);text(row.score,505,y,30,492)
 }
 c.setLineDash([8,9]);c.beginPath();c.moveTo(49,1266);c.lineTo(1031,1266);c.stroke();
 text('БИЛЕТ КОЛЛЕКЦИОНЕРА',69,1312,22,510,gold);text(name,68,1363,39,930,'#fff1d8',true);
 const blob=await new Promise<Blob>((ok,no)=>ticket.toBlob(b=>b?ok(b):no(Error('Не удалось сохранить билет')),'image/png'));
 const saver=await import(/* webpackIgnore: true */assetPath('/telegram/save-card.js?v=1'));
 await saver.saveCard(blob,'barca-museum-1899.png',{preserveLayout:true})
}
