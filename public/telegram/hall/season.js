// Additional scenery uses the same scene, materials, shadow batch and disposal pool.
export function season(room,data,{T,art,scene,root,box,flat,disk,ball,tube,put,stone,lit,track,lite,glow,ao,brass,wood,ink,red,blue,light,gold,ivory,black,leaf,paint,sign,photo,cups}){
 const cal=data.calendar||{},pi=Math.PI;
 const moving=[];
 function space(x,z,angle=0,animate=false){
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;(animate?scene:root).add(g);return g
 }
 const clock=()=>paint(256,256,(c,w,h)=>{
  c.fillStyle='#141d30';c.fillRect(0,0,w,h);c.translate(128,128);
  c.fillStyle='#f3d29b';c.beginPath();c.arc(0,0,121,0,pi*2);c.fill();
  c.fillStyle='#151829';for(let i=0;i<12;i++){c.fillRect(-3,94,6,15);c.rotate(pi/6)}
  const dt=new Date().toLocaleTimeString('en-GB',{timeZone:'Europe/Madrid',hourCycle:'h23'}).split(':').map(Number)
  for(const [n,l] of [[dt[0]/12+dt[1]/720,60],[dt[1]/60,89]]){c.save();c.rotate(n*2*pi);c.fillRect(-4,-l,8,l+9);c.restore()}
 });
 const flag=(g,x,y,z)=>{
  box(g,brass,x,y-.5,z,.042,2.12,.04);
  for(let i=0;i<5;i++)box(g,i%2?red:blue,x+.123+i*.232,y,z+.042*Math.sin(i*2),.245,.77,.046);
  ball(g,gold,x,y+.52,z,.069);
 };
 if(room==='field'){
  const sky=lit(0xffffff,art.sky);
  const dome=put(root,new T.SphereGeometry(36,40,22),sky,0,0,0);
  dome.geometry.scale(-1,1,1)
 }
 if(room==='plaza'){
  const g=space(-3.95,-6.48,.2);
  box(g,wood,0,1.83,0,.21,3.66,.22);
  box(g,brass,0,3.37,0,1.65,1.65,.25);
  flat(g,clock(),0,3.37,.14,1.55,1.55);
  const post=space(3.82,-5.86,-.33);
  disk(post,wood,0,1.36,0,.62,2.72);disk(post,brass,0,2.81,0,.8,.2,.66);
  for(let k=-1;k<=1;k++){
   const a=k*1.67;const side=new T.Group();post.add(side);side.rotation.y=a;
   box(side,ink,0,1.53,.62,1.02,1.76,.05);
   flat(side,sign(k?'1899':'DIARI','#781633'),0,2.19,.65,1,.31);
   flat(side,sign(data.issue||'BARÇA'),0,.95,.65,1,.34);
   flat(side,lit(0xffffff,photo(new URL('./'+[1992,2011,2015][k+1]+'.jpg',import.meta.url).href)),0,1.6,.65,.98,.84);
  }
  if(cal.festive){
   for(let i=-4;i<=4;i++)flag(root,i*1.63-.5,6.12,-8.15);
   flat(root,sign(cal.parade?'C A M P I O N S':cal.clasico?'E L   C L À S S I C':cal.game?.competition||'1899','#7c1736'),0,4.18,-7.08,7.2,1);
  }
  if(cal.parade){
   const bus=space(.6,-6.99,0,true);
   box(bus,blue,0,.89,0,4.89,1.44,1.32);box(bus,red,0,1.86,0,4.84,.54,1.31);
   flat(bus,sign('C A M P I O N S','#781633'),0,1.18,.68,4.34,.77);
   for(let side of [-1,1]){disk(bus,black,side*1.62,.43,.62,.45,.16).rotation.x=pi/2;flag(bus,side*1.82,2.99,0)}
   moving.push(t=>bus.position.x=Math.sin(t*.26)*1.45)
  }
 }
 if(data.cat){
  const g=space(1.7,4.41,-.46,true),tan=stone(0xce7a3e);
  ball(g,tan,0,.285,0,.174,.247,.29);ball(g,tan,0,.569,.15,.217,.207,.19)
  for(const d of [-1,1]){
   disk(g,tan,d*.13,.772,.128,.084,.19,.008,5);
   ball(g,ivory,d*.056,.528,.32,.065,.052,.039)
   ball(g,ink,d*.093,.6,.317,.026)
   ball(g,ivory,d*.116,.081,.17,.083,.061,.093)
  }
  disk(g,red,0,.421,.06,.187,.075);
  const tail=tube(g,tan,[[0,.21,-.21],[.33,.26,-.26],[.46,.56,-.19],[.41,.65,-.15]],.047,9)
  flat(g,ao,0,.026,0,1.14,.68).rotation.x=-pi/2
  moving.push(t=>{tail.rotation.y=.39*Math.sin(2*t);g.rotation.y=-.46+.14*Math.sin(.97*t)})
 }
 if(room==='home'){
  (data.decor||[]).forEach((id,i)=>{
   const g=space([-2.05,2.34,-3.91][i],[-6.42,-6.51,.36][i],[.14,-.18,1.15][i]);
   if(id==='visit-pass'||id==='scout-book'){
    const pass=id==='visit-pass';
    disk(g,wood,0,.55,0,.28,1.1,.36);disk(g,brass,0,1.09,0,.77,.06)
    box(g,brass,0,1.82,0,1.18,1.47,.14)
    box(g,pass?ink:red,0,1.82,.077,1.1,1.4,.047)
    flat(g,sign(pass?'SOCI':'LA MASIA'),0,2.28,.111,1,.34)
    ball(g,brass,0,1.82,.15,.245,.245,.03)
    flat(g,sign('1899','#76182d'),0,1.35,.116,1,.31)
   }
   if(data.keepsakes?.[id]){
    box(g,brass,0,1.4,0,.092,2.75,.12);box(g,wood,0,2.05,0,1.51,1.73,.12)
    box(g,brass,0,2.05,.086,1.45,1.66,.056);box(g,ink,0,2.05,.142,1.36,1.58,.052)
    const mat=lit(0xffffff,photo(data.keepsakes[id]));mat.alphaTest=.45
    flat(g,mat,0,2.05,.19,1.3,1.3)
   }
   if(id==='flag')flag(g,-.58,2.22,0);
   if(id==='lamp'){disk(g,brass,0,.09,0,.39,.18);disk(g,brass,0,1.1,0,.048,2.18);disk(g,light,0,2.14,0,.53,.55,.24)}
   if(id==='seat'){box(g,wood,0,.33,0,1.28,.6,.99);box(g,red,0,.64,.15,1.35,.28,1.01);box(g,red,0,1,-.42,1.31,1.37,.28);for(const side of [-1,1])box(g,red,side*.67,.88,0,.21,.44,1.1)}
   if(id==='palm'){disk(g,red,0,.34,0,.32,.68,.45);for(let k=0;k<9;k++){const a=k*pi*2/9;ball(g,leaf,Math.cos(a)*.33,1.25+.32*(k%2),Math.sin(a)*.33,.13,.75,.19).rotation.z=-.63*Math.cos(a)}}
   if(['scarf','clock','print'].includes(id)){
    const w=id==='scarf'?2:1.57,h=id==='scarf'?.56:1.57;
    box(g,wood,0,1.4,0,.13,2.76,.14);box(g,brass,0,2.34,0,w+.12,h+.12,.15);
    flat(g,id==='clock'?clock():id==='print'?lit(0xffffff,photo(new URL('./2015.jpg',import.meta.url).href)):sign('BARÇA   1899','#7f1939'),0,2.34,.1,w,h)
   }
  });
 }
 if(room==='alley'){
  const g=space(1.53,-6.3,-.1);
  box(g,wood,0,2.28,0,4.12,2.88,.1);
  flat(g,lit(0xffffff,photo(new URL('./'+(data.mural||1992)+'.jpg',import.meta.url).href)),0,2.29,.06,4,2.72);
  flat(g,sign('C U L E R S  ·  '+(data.mural||1992),'#74132d'),0,1.1,.09,4,.42);
 }
 if(room==='courtyard'&&!lite){
  const water=lit(0xa1daec);
  const p=cups[2],g=space(p.x,p.z,0,true);
  for(let j=0;j<7;j++){
   const a=j*2*pi/7;
   tube(g,water,[[0,1.16,0],[Math.cos(a)*.34,1.61,Math.sin(a)*.34],[Math.cos(a)*.69,.67,Math.sin(a)*.69]],.014,12);
   const drop=ball(g,water,0,0,0,.046);
   moving.push(t=>{const f=(t*1.3+j/7)%1;drop.position.set(.69*Math.cos(a)*f,1.16+2.34*f-2.83*f*f,.69*Math.sin(a)*f)})
  }
 }
 if(['bar','plaza','kiosk','street','training','courtyard','alley','office','stadium','locker'].includes(room)){
  const p=cups[{plaza:2,bar:0,street:1,kiosk:0,training:2,courtyard:0,office:0,alley:1,stadium:1,locker:1}[room]];
  const dir=p.x>0?-1:1,g=space(p.x+dir*.86,p.z+.46,dir*.34);
  const welcome=new T.Mesh(track(new T.CylinderGeometry(.38,.42,2,10)),ink);
  welcome.position.set(g.position.x,.96,g.position.z);
  welcome.updateMatrixWorld();data.onHost?.(welcome)
  const coat=room==='bar'||room==='training'?blue:room==='courtyard'?wood:red;
  const skin=stone(0xdca079);
  for(let side of [-1,1]){
   box(g,ink,side*.119,.394,0,.173,.69,.193);box(g,black,side*.119,.105,.066,.19,.17,.32);
   ball(g,coat,side*.254,1.075,0,.105,.31,.113).rotation.z=side*.22;ball(g,skin,side*.31,.793,.02,.085,.105,.081)
  }
  disk(g,coat,0,1,0,.225,.674,.284,10);ball(g,skin,0,1.59,.01,.217,.265,.227);
  disk(g,blue,0,1.38,0,.242,.129);box(g,gold,.115,1.18,.253,.129,.45,.05);
  ball(g,ink,0,1.781,-.02,.241,.142,.238);box(g,ink,0,1.76,.21,.417,.043,.249);
  for(let x of [-.078,.078])ball(g,black,x,1.62,.223,.021);
  flat(g,ao,0,.022,0,.99,.85).rotation.x=-pi/2;
 }
 return (t,motion)=>{for(const f of moving)f(motion?t:0)}
}
