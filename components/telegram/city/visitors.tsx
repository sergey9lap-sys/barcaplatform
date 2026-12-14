import type {CSSProperties} from 'react';
import {assetPath} from '@/lib/asset-path';
import {floorAt,surfaces} from './ground';

const homeTrail=['bar','alley','street','plaza','arena'],afterTrail=['arena','plaza','kiosk'],awayTrail=['plaza','street','alley','bar'];
export function MatchVisitors({place,home,after,live,follow}:{place:string;home:boolean;after:boolean;live:boolean;follow:(id:string)=>void}){
 const trail=home?(after?afterTrail:homeTrail):awayTrail;
 const i=trail.indexOf(place);
 if(i<0)return null;
 const next=trail[i+1],door=surfaces[place].doors.find(d=>d.to===next);
 const previous=surfaces[place].doors.find(d=>d.to===trail[i-1]);
 const rest=place==='kiosk'?[34,92]:place==='bar'?[55,78]:[66,82];
 const start=previous?.at||[48,90],end=door?.at||rest;
 const moving=!!door&&(!home||!live||after);
 const label=home?(after?'Дойти с болельщиками до киоска':'Пойти с болельщиками на стадион'):'Пойти с болельщиками в клуб';
 return <>{[0,1].map(j=>{const at=(f:number)=>{const x=start[0]+(end[0]-start[0])*f+j*6;return [x,Math.max(floorAt(place,x)+1,start[1]+(end[1]-start[1])*f)]};
 const [x0,y0]=at(.08),[x1,y1]=at(.91),[xm,mid]=at(.5),ym=Math.min(97,mid+6);const style={'--xm':xm+'%','--ym':ym+'%','--hm':Math.max(7,(ym-50)*.53)+'%','--zm':Math.floor(ym),'--x0':x0+'%','--y0':y0+'%','--h0':Math.max(7,(y0-50)*.53)+'%','--x1':x1+'%','--y1':y1+'%','--h1':Math.max(7,(y1-50)*.53)+'%','--z0':Math.floor(y0),'--z1':Math.floor(y1),animationDelay:(-3-j*.35)+'s'} as CSSProperties;
 const sprite=<i style={{transform:moving&&end[0]<start[0]?'scaleX(-1)':undefined,backgroundImage:'url('+assetPath('/city/locals'+(j?2:0)+'.webp')+')'}}/>;
 return moving?<button type="button" key={j} className="city-supporter marching" style={style} aria-label={label} tabIndex={j?-1:0} onClick={()=>follow(next)}>{sprite}</button>:<span key={j} className="city-supporter" style={style} aria-hidden="true">{sprite}</span>})}</>
}
