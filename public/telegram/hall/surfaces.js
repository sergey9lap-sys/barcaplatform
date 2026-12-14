// All surfaces are drawn once on entry. No image CDN or external font requests.
import * as T from './three-170.js';
const pi=Math.PI, tau=2*pi;
export function graphics(lite,track,otherRoom=false){
 let seed=1899;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function surface(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');paint(c,w,h);
  const map=track(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=lite?1:4;return map
 }
 const gradient=(g,stops)=>{for(const [p,v] of stops)g.addColorStop(p,v);return g};
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function ring(c,r,color,size=1){c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=size;c.strokeStyle=color;c.stroke()}
 function star(c,r,inner,n,color){
  c.beginPath();for(let i=0;i<2*n;i++){const k=i%2?inner:r;c.lineTo(k*Math.sin(i*pi/n),-k*Math.cos(i*pi/n))}c.closePath();c.fillStyle=color;c.fill();
 }
 function grain(c,w,h,n){for(let i=0;i<n;i++)rect(c,random()*w,random()*h,random()*3,1,random()<.5?'#fff2d513':'#0203171a')}
 const sky=surface(1536,896,(c,w,h)=>{
  rect(c,0,0,w,h,gradient(c.createLinearGradient(0,0,0,h),[[0,'#102044'],[.23,'#344272'],[.47,'#b35a81'],[.61,'#ff9970'],[.69,'#ffcf84'],[.82,'#953b56'],[1,'#1c2243']]));
  for(let i=0;i<180;i++)rect(c,random()*w,random()*400,1.7,1.7,'#fff3d5aa');
  for(let i=0;i<95;i++){const x=random()*w,y=225+random()*320;rect(c,x,y,random()*240+30,1+random()*4,'#ffcab42e')}
  c.save();c.translate(837,408);rect(c,-250,-250,500,500,gradient(c.createRadialGradient(0,0,35,0,0,230),[[0,'#ffeb9caa'],[1,'#ffb68400']]));
  c.beginPath();c.ellipse(0,0,31,37,0,0,tau);c.fillStyle='#fff0be';c.fill();c.restore();
  for(let i=0;i<3;i++){
   c.fillStyle=['#935675','#6c4669','#49365c'][i];c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w;x+=4)c.lineTo(x,540+32*i+Math.cos(x*.009+2*i)*24+Math.sin(x*.021)*7+random()*4);
   c.lineTo(w,h);c.fill();
  }
  // The three depth planes share the same dusk palette.
  grain(c,w,h,31000)
 });
 const skyline=surface(lite?1024:2048,lite?512:1024,(c,w,h)=>{
  c.scale(w/1536,h/896);
  // Barcelona skyline, tapering openwork spires and the star of the basilica.
  function arch(x,y,w,h,color){
   c.fillStyle=color;c.beginPath();c.moveTo(x-w,y+h);c.lineTo(x-w,y+w);
   c.quadraticCurveTo(x,y-w,x+w,y+w);c.lineTo(x+w,y+h);c.fill()
  }
  // Sagrada Família, stepped basilica and perforated spires in silhouette.
  c.save();c.translate(703,548);
  for(const [x,y,b] of [[0,-266,18],[-19,-198,12],[25,-195,11],[-45,-167,10],[-70,-127,8],[65,-130,8],[47,-157,10]]){
   c.save();c.translate(x,y);
   c.fillStyle='#443553';c.beginPath();c.moveTo(-b,274);c.lineTo(-b*.7,83);c.lineTo(0,0);c.lineTo(b*.7,83);c.lineTo(b,274);c.fill();
   for(let j=46;j<191;j+=11)for(const off of [-1,1])arch(off*b*.26,j,b*.123,8,j%3?'#b37a74':'#fdc483');
   rect(c,-1.5,-12,3,22,'#463653');star(c,b*.45,b*.29,7,'#644158');
   if(!x){rect(c,-2,-24,4,27,'#ffe2a0');rect(c,-9,-17,18,4,'#ffe2a0')}
   if(x===-45){c.translate(0,-14);star(c,10,3,8,'#fff4c8')}
   c.restore()
  }
  c.beginPath();c.moveTo(-105,120);c.lineTo(-78,-37);c.lineTo(-45,-67);c.lineTo(0,-93);c.lineTo(59,-37);c.lineTo(103,122);c.fillStyle='#513449';c.fill();
  for(let i=-3;i<4;i++)arch(i*17,-29,5,59,'#db936f');
  c.restore();
  // Torre Glòries catches the last light.
  c.save();c.translate(894,0);
  c.beginPath();c.moveTo(-24,635);c.bezierCurveTo(-26,480,-20,395,0,395);c.bezierCurveTo(20,395,26,480,24,635);c.clip();
  rect(c,-26,390,52,250,gradient(c.createLinearGradient(-24,0,24,0),[[0,'#ffc288'],[.2,'#a34667'],[.65,'#363662'],[1,'#2a2455']]));
  for(let j=403;j<620;j+=6)for(let x=-24;x<24;x+=5)rect(c,x,j,3,3,random()>.65?'#ffcc92ab':'#728fe570');
  c.restore();
  for(let j=0;j<3;j++)for(let x=-5;x<1536;){
   const bw=19+random()*47,y=528+57*j+random()*61;
   const col=['#794158','#513456','#332947'][j];rect(c,x,y,bw,896-y,col);rect(c,x+3,y-5,bw*.52,7,col);rect(c,x+6,y-17,3,19,col);
   for(let k=4;k<bw-5;k+=7)for(let l=8;l<100;l+=10)if(random()>.53)rect(c,x+k,y+l,3,5,random()<.5?'#fdaf72':'#d6745b');
   x+=bw
  }
 });
 const roofs=surface(lite?1024:2048,lite?256:512,(c,w,h)=>{
  c.scale(w/2048,h/512);w=2048;h=512;
  for(let x=-25;x<w;){
   const width=78+Math.floor(random()*52),y=60+random()*172;
   rect(c,x,y,width,h-y,'#22213c');rect(c,x+2,y-9,width-5,10,'#47263d');
   rect(c,x+12,y-21,width*.41,14,'#34263b');rect(c,x+14,y-23,width*.38,2,'#ec956c');
   rect(c,x+21,y-46,2,28,'#271d34');rect(c,x+12,y-44,19,2,'#302237');
   for(let j=0;j<5;j++){
    const cy=y+j*48;
    for(let k=10;k<width-16;k+=24){
     rect(c,x+k,cy+10,14,27,random()>.49?'#fca55e':'#46334c');rect(c,x+k+6,cy+10,2,27,'#4e304a');
     rect(c,x+k-3,cy+32,20,8,'#141931');rect(c,x+k-4,cy+31,22,1,'#ec865a')
    }
    rect(c,x,cy+41,width,3,'#12172b')
   }
   x+=width
  }
 });
 const floor=otherRoom?null:surface(lite?1024:2048,lite?1280:2560,(c,w,h)=>{
  c.scale(w/1280,h/1600);
  const palette=['#28354a','#303e51','#273449','#354152','#2d344a'];
  for(let j=0;j<20;j++)for(let i=0;i<16;i++){
   const x=80*i,y=j*80;
   rect(c,x,y,80,80,'#101a2b');rect(c,x+1,y+1,78,78,palette[(random()*5)|0]);
   rect(c,x+2,y+2,76,1,'#71809980');
   c.save();c.translate(x,y);star(c,11,8,4,'#8b7556');star(c,7,5,4,'#111f32');c.restore()
  }
  for(let x of [58,66,1214,1222])rect(c,x,0,3,1600,'#ad8850');
  rect(c,478,0,324,1600,'#4a1826');rect(c,485,0,310,1600,'#91243b');
  for(let x of [489,497,782,790])rect(c,x,0,3,1600,'#ddac63');
  for(let y=0;y<1600;y+=28)for(const x of [510,770]){c.save();c.translate(x,y);star(c,9,3,4,'#e3af69');c.restore()}
  for(let y=0;y<1600;y+=4)rect(c,515,y,252,1,'#130d2c2c');
  c.save();c.translate(640,810);
  c.beginPath();c.arc(0,0,262,0,tau);c.fillStyle='#142339';c.fill();
  for(let r of [256,250,231,220,156,150,94,84])ring(c,r,'#d0a76a',r===220?6:2);
  for(let i=0;i<64;i++){c.rotate(pi/32);rect(c,-1,233,2,14,'#9b825a')}
  star(c,211,138,16,'#c29964');star(c,200,125,16,'#233249');
  for(let i=0;i<8;i++){c.rotate(pi/4);c.beginPath();c.moveTo(0,207);c.lineTo(42,100);c.lineTo(-42,100);c.fillStyle=i%2?'#8f3545':'#35577a';c.fill();c.strokeStyle='#d3af73';c.stroke()}
  ring(c,91,'#dcb471',4);c.fillStyle='#e7bc7d';c.font='bold 65px Georgia';c.textAlign='center';c.fillText('1899',0,21);
  c.restore();
  c.save();c.beginPath();c.rect(0,0,1280,1600);c.moveTo(902,810);c.arc(640,810,262,0,tau);c.clip('evenodd');
  // Woven runner, herringbone border and reflected panes on polished stone
  for(let side of [-1,1]){
   c.save();c.translate(640,0);c.scale(side,1);
   rect(c,125,0,16,1600,'#251938a5');
   for(let y=0;y<1600;y+=11)rect(c,138,y,2,6,'#e4c080');
   for(let y=0;y<1600;y+=48){
    c.save();c.translate(105,y);star(c,13,8,4,'#d2915c44');star(c,9,6,4,'#56112397');c.restore()
   }
   for(let x of [162,236,405,493]){
    c.save();c.translate(x,0);c.transform(1,0,.037,1,0,0);
    rect(c,0,0,51,1200,gradient(c.createLinearGradient(0,0,0,1200),[[0,'#ffc59532'],[.55,'#c7788b38'],[1,'#53264b00']]));c.restore()
   }
   c.restore()
  }
  c.restore();
  rect(c,0,0,1280,1600,gradient(c.createRadialGradient(640,740,300,640,740,900),[[0,'#090c2400'],[1,'#05091ca6']]));
  // Oblique window light, baked once including the shadows of the tracery.
  c.save();c.globalCompositeOperation='screen';
  for(const x of [228,640,1052]){
   c.save();c.translate(x,75);c.transform(1,0,-.33,1,0,0);
   const sunlight=gradient(c.createLinearGradient(0,70,0,1140),[[0,'#ffc58200'],[.23,'#ffb36952'],[.65,'#ff966127'],[1,'#f4917200']]);
   c.beginPath();c.moveTo(-168,0);c.lineTo(-168,615);c.bezierCurveTo(-168,987,-36,970,0,1060);c.bezierCurveTo(36,970,168,987,168,615);c.lineTo(168,0);c.clip();
   for(const [l,r] of [[-168,-145],[-136,-85],[-74,74],[85,136],[145,168]]){
    rect(c,l,154,r-l,545,sunlight);rect(c,l,714,r-l,340,sunlight)
   }
   c.restore()
  }
  c.restore();
  grain(c,1280,1600,120000);
  for(let x of [160,1120,640]){
   c.save();c.translate(x,130);c.scale(1,3.7);rect(c,-244,-244,488,488,gradient(c.createRadialGradient(0,0,0,0,0,242),[[0,'#ffbe7b62'],[1,'#ffb58600']]));c.restore();
  }
 });
 const frieze=otherRoom?null:surface(1536,180,(c,w,h)=>{
  rect(c,0,0,w,h,'#142338');
  for(let j=0;j<32;j++)rect(c,j*48,0,24,h,'#1c2a42');
  rect(c,0,12,w,156,'#621932');
  for(let y of [18,162]){
   rect(c,0,y,w,2,'#d4a460');
   for(let x=0;x<w;x+=15)rect(c,x,y===18?27:151,8,2,'#c29865')
  }
  c.textAlign='center';c.font='bold 83px Georgia';c.fillStyle='#f4d296';
  c.fillText('B A R Ç A   V I S I O N',768,117,845);
  for(let side of [-1,1])for(let k=0;k<3;k++){c.save();c.translate(768+side*(492+k*86),90);star(c,k===1?37:24,k===1?17:11,5,'#e2b76e');c.restore()}
  grain(c,w,h,39000)
 });
 const banner=otherRoom?null:surface(256,768,(c,w,h)=>{
  rect(c,0,0,w,h,'#142747');for(let x=0;x<w;x+=102.4)rect(c,x,0,51.2,h,'#9b1d39');
  c.strokeStyle='#e6b869';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);
  c.save();c.translate(128,348);ring(c,103,'#edba69',4);ring(c,95,'#edba69',2);star(c,86,48,8,'#d9a357');star(c,70,39,8,'#1d2d4a');star(c,36,16,4,'#ffdd91');c.restore();
  c.fillStyle='#ffe3a9';c.font='bold 68px Georgia';c.textAlign='center';c.fillText('1899',128,579);
  for(let x=0;x<w;x++)rect(c,x,0,1,h,'rgba(0,5,22,'+(.16+.14*Math.sin(x*.151))+')');
  c.strokeStyle='#d9ac63';c.setLineDash([5,5]);c.lineWidth=2;c.strokeRect(17,17,w-34,h-34);
  for(let y of [128,638])for(let i=0;i<5;i++){c.save();c.translate(52+38*i,y);star(c,13,6,5,'#f4cc7f');c.restore()}
  grain(c,w,h,11500)
 });
 function label(year,city){
  return surface(512,256,(c,w,h)=>{
   const enamel={1992:'#601c30',2006:'#382028',2009:'#243443',2011:'#103872',2015:'#15182a'}[year];
   rect(c,0,0,w,h,gradient(c.createLinearGradient(0,0,60,h),[[0,enamel],[1,'#090d1b']]));
   grain(c,w,h,4600);
   for(const x of [23,w-23])for(const y of [23,h-23]){c.save();c.translate(x,y);star(c,10,5,4,'#d8ad6b');c.restore()}
   c.lineWidth=6;c.strokeStyle='#d1a964';c.strokeRect(5,5,w-10,h-10);
   c.textAlign='center';c.fillStyle='#ffe5a9';c.font='bold 141px Georgia';c.fillText(year,256,143);
   c.font='bold 46px Arial';c.fillStyle='#ffe7bc';c.fillText(city,256,213,454)
  })
 }
 const metal=surface(512,512,(c,w,h)=>{
  rect(c,0,0,w,h,gradient(c.createLinearGradient(0,0,0,h),[[0,'#323249'],[.16,'#d6d3ce'],[.32,'#7a7c8e'],[.43,'#f6efe0'],[.47,'#a5acba'],[.5,'#292a3c'],[.54,'#665766'],[.63,'#adb3c3'],[.8,'#ece3d6'],[1,'#4b4f6a']]));
  // Broad studio reflections with light falling off towards the rolled edge.
  for(const [x,v,col] of [[0,64,'#38415a'],[48,58,'#e2ddde'],[84,105,'#12213f'],[156,53,'#ffffff'],[205,80,'#606981'],[255,132,'#ffefde'],[347,51,'#fffeef'],[388,91,'#172239'],[442,26,'#ffc18a'],[468,41,'#515770']]){
   rect(c,x,0,v,h,gradient(c.createLinearGradient(x,0,x+v,0),[[0,col+'00'],[.4,col+'b8'],[.72,col+'a6'],[1,col+'00']]))
  }
  rect(c,0,0,w,h,gradient(c.createRadialGradient(268,220,20,256,256,256),[[0,'#d5dded00'],[.61,'#b6bfd922'],[.91,'#1321394c'],[1,'#fff8d8bd']]));
  for(let i=0;i<9;i++)rect(c,45+i*55,157,2,97,'#fff9ea88')
 });
 const engraving=otherRoom?null:surface(512,384,(c,w,h)=>{
  c.translate(w/2,0);c.textAlign='center';
  function etch(t,y,size){
   c.font='bold '+size+'px Georgia';c.fillStyle='#fff8dfc7';c.fillText(t,1,y+3,480);c.fillStyle='#29283abf';c.fillText(t,0,y,480)
  }
  etch('U E F A',65,46);etch('COUPE DES CLUBS',129,41);etch('CHAMPIONS',179,49);etch('EUROPÉENS',229,49);
  c.translate(0,303);ring(c,45,'#3a394aa8',5);ring(c,40,'#fff1cdaa',3);
  star(c,30,17,5,'#3a394a99')
 });
 const cloth=otherRoom?null:surface(256,512,(c,w,h)=>{
  for(let j=0;j<8;j++){const x=j*32;rect(c,x,0,32,h,gradient(c.createLinearGradient(x,0,x+32,0),[[0,'#300c23'],[.52,'#83203b'],[1,'#5b122c']]))}
  for(let x of [10,246])rect(c,x,0,2,h,'#bd864d');
  for(let y of [12,494])rect(c,0,y,w,4,'#e1aa69');grain(c,w,h,24000)
 });
 const rose=otherRoom?null:surface(512,512,(c,w,h)=>{
  rect(c,0,0,w,h,'#161b31');
  c.translate(256,256);
  for(const r of [241,233,210,193])ring(c,r,'#a2744b',r===210?19:4);
  for(let j=0;j<24;j++){
   c.rotate(pi/12);
   rect(c,-5,-223,10,24,'#272743');
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-43,-113,0,-186);
   c.quadraticCurveTo(43,-113,0,0);c.fillStyle=['#a64151','#ffb45f','#bd5a45','#395a90'][j%4];c.fill();
   rect(c,-2,-156,4,73,'#efc784')
  }
  ring(c,86,'#171832',10);star(c,90,46,8,'#fdd38c');star(c,76,38,8,'#812439');star(c,45,18,8,'#ffbc63');
  c.translate(-256,-256);grain(c,w,h,7900)
 });
 const braid=otherRoom?null:surface(64,512,(c,w,h)=>{
  rect(c,0,0,w,h,gradient(c.createLinearGradient(0,0,w,0),[[0,'#9c8a94'],[.22,'#fffafa'],[.67,'#dfc8d2'],[.86,'#fffbf9'],[1,'#a6919e']]));
  for(let y=0;y<512;y+=5)rect(c,0,y,64,1,'#410d301f');
  for(let x of [4,59])rect(c,x,0,1,512,'#fff5d8');
  for(let y of [471,481])rect(c,0,y,64,3,'#fff5d8')
 });
 const spot=surface(256,256,(c)=>rect(c,0,0,256,256,gradient(c.createRadialGradient(128,128,0,128,128,128),[[0,'#fff'],[.25,'#ffffff88'],[.66,'#ffffff22'],[1,'#ffffff00']])));
 // Veined stone, quarter-sawn wood and cut ceramic tesserae.
 function stone(base,vein){
  return surface(512,512,(c,w,h)=>{
   rect(c,0,0,w,h,base);
   for(let i=0;i<74;i++){
    let x=random()*950-200;
    c.beginPath();c.moveTo(x,0);
    for(let y=0;y<=h+8;y+=8){x+=(random()-.67)*20;c.lineTo(x+Math.sin(y*.062+i)*4,y)}
    c.strokeStyle=vein;c.lineWidth=1+random()*2;c.stroke();
    c.lineWidth=9;c.globalAlpha=.18;c.stroke();c.globalAlpha=1
   }
   grain(c,w,h,19000)
  })
 }
 const marble=stone('#decaa6','#70546855'),slate=stone('#393e58','#8995b43d');
 const walnut=surface(512,256,(c,w,h)=>{
  rect(c,0,0,w,h,'#6b342a');
  for(let i=-20;i<w+20;i++){
   c.strokeStyle=random()<.44?'#270d2180':'#d996522b';c.beginPath();
   for(let y=0;y<=h;y+=8)c.lineTo(i+Math.sin(i*.13+y*.031)*2+6*Math.sin(.044*y+.02*i),y);
   c.stroke()
  }
  grain(c,w,h,6500)
 });
 const ceramic=surface(512,128,(c,w,h)=>{
  rect(c,0,0,w,h,'#151b36');
  for(let j=0;j<8;j++)for(let i=0;i<32;i++){
   const gold=Math.abs((i%8)-4)===Math.abs(j-4);
   rect(c,16*i,16*j,15,15,gold?'#d09c55':['#266caf','#23417c','#112b61','#16809e'][Math.floor(random()*4)]);
   rect(c,16*i,16*j,15,2,'#f3fcff44')
  }
 });
 return {braid,rose,marble,slate,walnut,ceramic,skyline,roofs,frieze,engraving,cloth,spot,sky,floor,banner,metal,label,random}
}

