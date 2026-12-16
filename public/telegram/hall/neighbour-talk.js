import {acquaintance,encounters} from './neighbours.mjs?v=224'
import {cue} from './quarter-day.mjs?v=4'

// A single speech bubble for the whole avenue, tethered to the speaker.
// No React updates on walk frames. Only the response buttons capture taps.
export function streetTalk(T,profile,indoors=false,story){
 let displayed
 const people=[],meet=encounters(acquaintance(profile,undefined,story,indoors))
 const anchor=new T.Vector3()
 let current,panel,tail,words,actions,label,stamp,now=0,view
 function add(id,body,radius=1.96){
  const person={id,body,radius,ready:true}
  people.push(person)
  return person
 }
 function signal(id){
  if(!current||current.id!==id)return
  const age=now-current.began
  return {known:current.known,choice:current.choice,answered:current.answered!=null,
   face:Math.min(1,age*4),hello:cue(age,0,.32,current.known?1.37:.72,1.84),
   reply:current.answered==null?0:cue(now-current.answered,0,.28,1.36,1.94)}
 }
 function create(canvas){
  panel=document.createElement('div')
  panel.dataset.neighbour=''
  panel.style.cssText='position:absolute;top:0;left:0;z-index:3;width:min(266px,calc(100% - 24px));box-sizing:border-box;pointer-events:none;padding:11px 13px 10px;background:linear-gradient(115deg,#14294a,#0b162d 78%);color:#fff5df;border:1px solid #c29959;box-shadow:0 6px 19px #0b122854,inset 4px 0 #9f2344;border-radius:15px;font:500 14px/1.32 system-ui;text-align:left'
  label=document.createElement('div')
  label.style.cssText='display:flex;align-items:baseline;gap:9px;color:#ffdb93;font:bold 18px/1.15 Georgia,serif'
  words=document.createElement('div')
  words.style.cssText='margin-top:5px;color:#fff4de'
  words.setAttribute('role','status')
  actions=document.createElement('div')
  actions.style.cssText='display:flex;gap:6px;margin-top:9px'
  tail=document.createElement('div')
  tail.style.cssText='position:absolute;bottom:-6px;width:10px;height:10px;transform:rotate(45deg);background:#0c182f;border:solid #c29959;border-width:0 1px 1px 0'
  panel.append(label,words,actions,tail);canvas.parentElement.append(panel)
 }
 function render(current){
  const descriptor=document.createElement('span')
  descriptor.style.cssText='font:500 12px/1.2 system-ui;color:#e4cda8'
  descriptor.textContent=[current.detail,current.bond].filter(Boolean).join(' · ')
  label.replaceChildren(current.name,descriptor)
  words.textContent=current.text
  actions.replaceChildren()
  actions.style.display=current.answered==null?'flex':'none'
  if(current.answered!=null)return
  const speaker=current
  current.options.forEach((title,index)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=title
   b.style.cssText='flex:1;min-height:44px;cursor:pointer;pointer-events:auto;border:1px solid #c3a16a;background:#243856;border-radius:10px;color:#ffedcb;padding:4px 5px;font:600 13px/1.2 system-ui'
   b.onclick=()=>{
    if(displayed!==speaker||!meet.answer(index,now))return
    render(current)
    view.focus({preventScroll:true})
   }
   actions.append(b)
  })
 }
 function hide(){
  if(panel)panel.hidden=true
 }
 function frame(canvas,cam,p,time,walking,paused,reduced){
  const dt=Math.max(0,Math.min(.08,time-(stamp??time)))
  stamp=time
  if(paused){hide();return}
  now+=dt
  for(const person of people){
   const {body}=person
   person.distance=Math.hypot(body.position.x-p.x,body.position.z-p.z)
   person.visible=false
   if(!body.visible||person.distance>(indoors?8.25:3.4))continue
   anchor.copy(body.position);anchor.y+=2.02;anchor.project(cam)
   person.visible=anchor.z<1&&anchor.z> -1&&Math.abs(anchor.x)<.97&&Math.abs(anchor.y)<1
   person.x=anchor.x;person.y=anchor.y
  }
  current=meet.step(people,now,reduced&&!walking ? .55 : dt,walking)
  // Hearing neighbours talk never records an introduction.
  api.attention=(people.find(person=>person.id===current?.id&&person.visible)||
   people.filter(p=>p.visible&&p.distance<2.4).sort((a,b)=>a.distance-b.distance)[0])?.body.position
  const line=current||(!walking&&!reduced&&api.ambient)
  const speaker=line&&people.find(actor=>actor.id===line.id&&actor.visible)
  if(!speaker){hide();return}
  view=canvas
  if(!panel)create(canvas)
  if(displayed!==line){
   displayed=line
   if(current)render(current)
   else render({...line,answered:true})
   panel.dataset.neighbour=line.id
   panel.dataset.kind=current?'personal':'ambient'
  }
  if(panel.hidden)panel.hidden=false
  const x=(speaker.x+1)*canvas.clientWidth/2,y=(1-speaker.y)*canvas.clientHeight/2
  const width=panel.offsetWidth,height=panel.offsetHeight
  const left=Math.round(Math.min(canvas.clientWidth-width-10,Math.max(10,x-width/2)))
  const top=Math.round(Math.max(6,y-height-(current?.id==="biel"?31:12)))
  panel.style.transform='translate('+left+'px,'+top+'px)'
  tail.style.left=Math.max(15,Math.min(width-24,x-left-6))+'px'
 }
 const api={add,signal,frame,hide,peer(id,body,d){return people.some(p=>p.id!==id&&p.body.visible&&body.position.distanceTo(p.body.position)<d)},get speaker(){return current?.id},dispose(){panel?.remove()}}
 return api
}
