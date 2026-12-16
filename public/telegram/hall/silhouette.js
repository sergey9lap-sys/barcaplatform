// Local Y runs from chin to crown. Each section controls width, cheek projection and nape.
export function portraitMesh({T,head,curls,crop,hair,skin,blush,put,ball,tube,lite}){
 const steps=lite?24:40,pi=Math.PI
 const sections=[
  [1.462,.031,.122,.058],[1.477,.092,.165,.028],[1.493,.131,.184,.018],
  [1.536,.184,.211,.011],[1.594,.211,.234,.008],[1.636,.229,.247,.008],
  [1.707,.252,.253,.009],[1.742,.255,.249,.009],[1.802,.253,.258,.006],
  [1.873,.249,.248,.002],[1.939,.225,.218,-.009],[1.99,.173,.165,-.012],[2.04,.005,.005,0]]
 const skull=new T.LatheGeometry(sections.map(([y,x])=>new T.Vector2(x,y)),steps)
 const p=skull.attributes.position
 for(let j=0;j<=steps;j++)for(const [i,[y,,z,shift]] of sections.entries()){
  const index=j*sections.length+i,cos=Math.cos(j*2*pi/steps),x=p.getX(index)
  const cheeks=Math.exp(-((Math.abs(x)-.132)**2+(y-1.69)**2)/.003)*.014
  const socket=Math.exp(-((Math.abs(x)-.105)**2+(y-1.747)**2)/.0017)*.011
  p.setZ(index,shift+cos*z+(cos>0?cheeks-socket:0))
 }
 skull.computeVertexNormals();put(head,skull,skin,0,0,0)
 // Short bridge, tapered nostrils and rounded chin.
 const nose=ball(head,skin,0,1.718,.264,.022,.063,.022)
 nose.rotation.x=-.34
 ball(head,skin,0,1.682,.282,.031,.021,.024)
 for(const s of [-1,1]){
  ball(head,skin,.022*s,1.678,.266,.016,.014,.019)
  if(!lite)ball(head,blush,.018*s,1.67,.282,.008,.004,.006)
 }
 tube(head,blush,[[-.048,1.619,.244],[0,1.611,.254],[.044,1.619,.245]],.007,9)
 // One sculpted cap per cut. The hairline falls behind the ears, with a side part and swept ridges.
 for(const [group,short] of [[curls,false],[crop,true]]){
  const cols=lite?48:104,rows=lite?13:26
  const geo=new T.PlaneGeometry(1,1,cols,rows),pos=geo.attributes.position
  for(let k=0;k<=rows;k++)for(let j=0;j<=cols;j++){
   const theta=2*pi*j/cols,t=k/rows
   const front=Math.cos(theta),side=Math.sin(theta)
   const crest=short?.015:.042
   const cut=1.61-.58*front+.11*Math.cos(2*theta)+.07*Math.sin(3*theta)
   const phi=.001+t*(cut+.08*Math.sin(6*theta)*(short?.27:1)+.032*Math.cos(13*theta))
   const a=theta+.48*(1-t)
   const wave=(short?.006:.015)*Math.sin(12*a+.8*Math.sin(4*phi))+.005*Math.sin(23*a+phi)
   const r=.278+crest*(.58+.32*front)+wave*Math.sin(phi)
   const x=r*side*Math.sin(phi)-.034*(1-t)**2
   const y=1.769+(.29+crest)*Math.cos(phi)+(.014*Math.sin(7*a)+wave)*Math.sin(phi)
   pos.setXYZ(k*(cols+1)+j,x,y,(r+.016)*front*Math.sin(phi)-.022)
  }
  geo.computeVertexNormals()
  put(group,geo,hair,0,0,0)
 }
 // Scale around the neck rather than at the feet.
 head.scale.set(.844,.902,.84)
 head.position.y=-1.495+.098*1.74+.025
}
