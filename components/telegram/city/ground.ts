export type Point={x:number;y:number};
type Vertex=[number,number];
type Portal={to:string;at:Vertex;hit:Vertex};
type Surface={edge:Vertex[];blocks?:Vertex[][];doors:Portal[]};
// Footprint of the freestanding bench. Its seat is drawn above this contact line.
export const bench={left:64,right:79,back:88,front:90};
const door=(to:string,x:number,y:number,h=y-6):Portal=>({to,at:[x,y],hit:[x,h]});
// Coordinates are percentages of the entire painting, including on narrow screens.
export const surfaces:Record<string,Surface>={
 street:{edge:[[0,86],[19,75],[38,67],[54,56],[58,56],[79,68],[100,79]],doors:[door('shop',20,77,62),door('bureau',83,71,57),door('plaza',56,58),door('alley',65,62,55)]},
 plaza:{edge:[[0,82],[24,78],[38,76],[57,72],[73,68],[79,68],[81,80],[100,90]],doors:[door('arena',42,77,66),door('street',74,69),door('desk',24,80,64),door('kiosk',12,82,74),door('courtyard',62,73,64)]},
 shop:{edge:[[0,98],[13,89],[32,66],[37,62],[39,77],[71,77],[73,64],[93,86],[100,94]],doors:[door('desk',53,80,66),door('street',48,96)]},
 bureau:{edge:[[0,90],[22,62],[35,58],[40,58],[68,58],[84,58],[100,84]],doors:[door('cabinet',76,66,47),door('note',34,66,57),door('desk',57,61,39),door('street',48,96)]},
 arena:{edge:[[0,89],[15,73],[40,72],[69,72],[90,75],[100,89]],doors:[door('desk',50,75),door('field',78,76,67),door('plaza',48,96)]},
 training:{edge:[[0,96],[16,87],[22,82],[64,84],[78,87],[83,96],[100,98]],doors:[door('fence',71,87,67),door('desk',44,85),door('locker',24,84),door('drill',63,85,73),door('plaza',55,96)]},
 locker:{
  // Foot clearance around the lockers, bench, tactics easel and treatment table.
  edge:[[0,92],[15,87],[30,82],[42,76],[59,75],[77,72],[84,68],[86,71],[89,83],[91,88],[100,88]],
  blocks:[[[0,0],[43,0],[43,72],[0,86]],[[87,55],[100,55],[100,83],[89,82]]],
  doors:[door('desk',51,77,55),door('tunnel',84,70,55),door('training',48,96)]},
 tunnel:{edge:[[0,95],[22,76],[43,58],[57,58],[78,76],[100,95]],doors:[door('field',50,60,50),door('photo',59,64,58),door('locker',50,97)]},
 field:{edge:[[0,70],[30,60],[52,54],[75,57],[100,64]],doors:[door('arena',90,68,58),door('tunnel',50,97),door('desk',27,75)]},
 bar:{edge:[[0,99],[32,95],[40,68],[45,67],[50,74],[62,74],[68,67],[76,80],[84,96],[100,99]],doors:[door('desk',54,77,61),door('alley',49,96),door('courtyard',39,72,55)]},
 museum:{edge:[[0,93],[25,73],[34,63],[39,61],[42,77],[65,77],[69,63],[73,65],[100,86]],doors:[door('cup',46,80,44),door('workshop',80,76,50),door('desk',53,80,57),door('courtyard',49,96)]},
 home:{edge:[[0,99],[30,84],[36,78],[41,75],[50,75],[55,78],[62,86],[69,94],[100,99]],doors:[door('desk',43,78,62),door('shop',49,96),door('album',33,82,53)]},
 kiosk:{edge:[[0,99],[22,97],[51,84],[60,75],[76,68],[84,70],[95,87],[100,87]],doors:[door('negative',59,82,64),door('desk',33,94,69),door('plaza',74,72)]},
 alley:{edge:[[0,82],[10,69],[17,78],[58,80],[66,78],[78,81],[90,87],[100,85]],doors:[door('window',51,84,51),door('street',11,72,60),door('bar',68,80,61)]},
 courtyard:{edge:[[0,74],[17,68],[31,66],[46,61],[51,60],[61,64],[75,68],[83,67],[100,70]],doors:[door('bar',18,69,54),door('museum',84,69,53),door('plaza',51,61,53)]},
 news:{edge:[[0,93],[15,83],[28,82],[40,72],[66,67],[83,67],[89,79],[100,85]],doors:[door('darkroom',78,73,52),door('desk',33,80,63),door('kiosk',50,96)]}
};
export function floorAt(scene:string,x:number){
 const edges=surfaces[scene].edge;
 const i=edges.findIndex(v=>v[0]>=x);
 if(i<=0)return edges[i===0?0:edges.length-1][1];
 const [a,b]=[edges[i-1],edges[i]];
 return a[1]+(x-a[0])*(b[1]-a[1])/(b[0]-a[0]);
}
export function ground(scene:string,x:number,y:number):Point{
 x=Math.min(98,Math.max(2,x));
 y=Math.max(floorAt(scene,x)+0.45,Math.min(98,y));
 if(scene==='locker'&&x>bench.left&&x<bench.right&&y>bench.back&&y<bench.front)
   y=y-bench.back<bench.front-y?bench.back:bench.front;
 return {x,y};
}
// The walkable area is bounded by a piecewise linear silhouette. Testing each
// crossed vertex is sufficient to prove the entire straight segment is on it.
function clear(scene:string,a:Point,b:Point){
 if(scene==='locker'){
   // Intersect the open footprint on both axes; grazing an edge is walkable.
   const interval=(v:number,d:number,lo:number,hi:number)=>d===0?
     (lo<v&&v<hi?[-Infinity,Infinity]:[Infinity,-Infinity]):
     [Math.min((lo-v)/d,(hi-v)/d),Math.max((lo-v)/d,(hi-v)/d)];
   const [x0,x1]=interval(a.x,b.x-a.x,bench.left,bench.right);
   const [y0,y1]=interval(a.y,b.y-a.y,bench.back,bench.front);
   if(Math.max(0,x0,y0)<Math.min(1,x1,y1))return false;
 }
 return surfaces[scene].edge.every(([x,y])=>x<=Math.min(a.x,b.x)||x>=Math.max(a.x,b.x)||a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)>=y+.1);
}
export function routeTo(scene:string,a:Point,b:Point):Point[]{
 if(scene==='locker'&&!clear(scene,a,b)){
   const corners=[bench.left-.4,bench.right+.4].flatMap(x=>[bench.back-.4,bench.front+.4].map(y=>({x,y})));
   const nodes=[a,b,...corners,...surfaces.locker.edge.map(([x,y])=>ground(scene,x,y+1))];
   const costs=nodes.map(()=>Infinity),previous=nodes.map(()=>-1),visited=new Set<number>();
   costs[0]=0;
   while(visited.size<nodes.length){
     let i=-1;
     for(let k=0;k<nodes.length;k++)if(!visited.has(k)&&Number.isFinite(costs[k])&&(i<0||costs[k]<costs[i]))i=k;
     if(i===1){const path:Point[]=[];while(i>0){path.unshift(nodes[i]);i=previous[i];}return path;}
     if(i<0)break;
     visited.add(i);
     nodes.forEach((p,k)=>{if(visited.has(k)||!clear(scene,nodes[i],p))return;
       const cost=costs[i]+Math.hypot((p.x-nodes[i].x)*16/9,p.y-nodes[i].y);
       if(cost<costs[k]){costs[k]=cost;previous[k]=i;}
     });
   }
   return [a];
 }
 const step=a.x<b.x?1:-1;
 const middle=surfaces[scene].edge.filter(([x])=>step*(x-a.x)>0&&step*(b.x-x)>0).sort((u,v)=>step*(u[0]-v[0])).map(([x,y])=>ground(scene,x,y+1));
 const nodes=[a,...middle,b],route:Point[]=[];
 for(let i=0;i<nodes.length-1;){let j=nodes.length-1;while(j>i+1&&!clear(scene,nodes[i],nodes[j]))j--;route.push(nodes[j]);i=j;}
 return route;
}

export function hitsFurniture(scene:string,x:number,y:number){
 return (surfaces[scene].blocks||[]).some(polygon=>{
   let inside=false;
   for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
     const [ax,ay]=polygon[i],[bx,by]=polygon[j];
     if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
   }
   return inside;
 });
}
