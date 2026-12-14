export function fieldState({mode,phase,choice,author,players}){
 const ps=Object.fromEntries(players.map((p,i)=>[p.id,{...p,key:i}])),mine=choice?.ids||[],other=author?.ids||[];
 const common=mine.filter(p=>other.includes(p)).length;
 if(!mine.length)return {text:'Сначала выберите игроков.'};
 if(mode===1&&!other.length)return {text:'Я ещё не опубликовал состав.'};
 const selected=mode===1&&phase===0?author:choice,ids=selected.ids;
 const nodes=[];for(const role of ['GK','DF','MF','FW']){const group=ids.filter(p=>ps[p]?.position===role);group.forEach((id,i)=>{
  const p=ps[id],count=group.length,edge=i===0||i===count-1;
  let x=12+(i+.5)*76/count,y={GK:88,DF:68,MF:46,FW:22}[role];
  if(mode===2){if(phase===0){x=8+(i+.5)*84/count;y={GK:89,DF:73,MF:54,FW:35}[role];}
   if(phase===1){x=8+(i+.5)*84/count;y=role==='GK'?90:role==='DF'?68:role==='MF'?48:23;}
   if(phase===2){x=8+(i+.5)*84/count;y=role==='GK'?90:role==='DF'?(edge?35:73):role==='MF'?53:15;}}
  else if(selected.positions?.[id]){x=selected.positions[id].x;y=selected.positions[id].y;}
  nodes.push([p.name.split(' ').slice(-1)[0],Math.round(Math.max(10,Math.min(90,x))),Math.round(Math.max(9,Math.min(90,y))),p.key,mode===1?Number(mine.includes(id)&&other.includes(id)):1,p.number||'',Number(role==='DF')]);
 });}
 return {nodes,text:mode===1?`${common} из ${mine.length} совпали · различия — розовым`:mode===2?'Учебная схема, не запись реального матча':'Ваши выбранные игроки',title:mode===1?(phase?'Ваш состав':'Мой состав'):mode===2?['Оборона','Выход из обороны','Атака'][phase]:'Ваш состав'};
}
