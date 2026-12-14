"use client";
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import type {Choice,Game,State} from '@/lib/telegram/types';
type API=(path:string,data?:any)=>Promise<any>;
export const DraftContext=createContext<API|null>(null);
export function useDurableChoice(s:State,m:Game,kind:string,empty:()=>Choice){
 const api=useContext(DraftContext),saved=s.entries.find(e=>e.match_id===m.id&&e.kind===kind)?.data,key=`bv-draft:${s.user.id}:${m.id}:${kind}`;
 const [value,setValue]=useState<Choice>(()=>structuredClone(saved||empty())),[status,setStatus]=useState('Загружаем черновик…'),[conflict,setConflict]=useState(false),current=useRef(value),version=useRef(0),ready=useRef(false),dirty=useRef(false),active=useRef(true),running=useRef(false),revision=useRef(0),[wake,setWake]=useState(0),loadedKey=useRef(key),updated=useRef(0),blocked=useRef(false),epoch=useRef(0);
 const cache=(d:Choice,v:number,isDirty=dirty.current,time=updated.current)=>{try{localStorage.setItem(key,JSON.stringify({data:d,version:v,dirty:isDirty,updated:time}));}catch{}};
 const flush=async()=>{if(!api||!ready.current||!dirty.current||running.current||conflict||blocked.current)return;running.current=true;const seq=revision.current,generation=epoch.current,data=structuredClone(current.current);let success=false;try{const r=await api('draft',{matchId:m.id,kind,data,version:version.current});if(!active.current||generation!==epoch.current)return;success=true;version.current=r.result.version;dirty.current=revision.current!==seq;if(!dirty.current)updated.current=r.result.updated;cache(current.current,version.current);setStatus(dirty.current?'Сохраняем черновик…':'Черновик сохранён');}catch(e){if(!active.current||generation!==epoch.current)return;const text=(e as Error).message;if(/другом устройстве/.test(text)){setConflict(true);setStatus('Есть другая версия черновика');}else if(/закрыт|начался|не опубликован/.test(text)){blocked.current=true;setStatus('Приём закрыт. Черновик на устройстве');}else setStatus('Нет связи. Черновик сохранён на устройстве');}finally{running.current=false;if(success&&active.current&&dirty.current)setWake(v=>v+1);}};
 useEffect(()=>{epoch.current++;active.current=true;ready.current=false;blocked.current=false;let cancelled=false;const changed=loadedKey.current!==key;if(changed){loadedKey.current=key;dirty.current=false;revision.current=0;version.current=0;current.current=structuredClone(saved||empty());setValue(current.current);setConflict(false);}const started=revision.current;
 const load=async()=>{let local:any=null;try{local=JSON.parse(localStorage.getItem(key)||'null');if(!local){const old=sessionStorage.getItem(`bv-platform:${s.user.id}:${m.id}:${kind}`);if(old)local={data:JSON.parse(old),version:0,updated:0,dirty:false};}}catch{}
 try{if(!api){setStatus('Черновик на устройстве');ready.current=true;return;}const remote=await api(`draft?matchId=${encodeURIComponent(m.id)}&kind=${kind}`);if(cancelled)return;version.current=remote.version;
 // Input made while the request was in flight always stays visible. A remote revision needs explicit resolution.
 const typed=revision.current!==started,keep=typed||local?.data&&local.dirty&&(local.updated>remote.updated||!remote.updated);
 if(keep){if(!typed){current.current=local.data;setValue(local.data);updated.current=local.updated;}dirty.current=true;const conflictVersion=typed?local?.version??0:local.version;if(conflictVersion!==remote.version){setConflict(true);setStatus('Есть другая версия черновика');}else{setConflict(false);setStatus('Сохраняем черновик…');}}
 else{const d=remote.data||saved||local?.data||empty();current.current=d;setValue(d);updated.current=remote.updated;dirty.current=false;setConflict(false);cache(d,remote.version,false,remote.updated);setStatus(remote.submitted||(!remote.data&&saved)?'Выбор сохранён':remote.data?'Черновик восстановлен':'Можно сделать выбор');}
 ready.current=true;if(keep)setWake(v=>v+1);
 }catch{if(cancelled)return;if(revision.current===started&&local?.data){current.current=local.data;setValue(local.data);version.current=local.version||0;dirty.current=!!local.dirty;updated.current=local.updated||0;}setStatus(saved&&JSON.stringify(saved)===JSON.stringify(current.current)?'Выбор сохранён':'Нет связи. Черновик на устройстве');ready.current=true;}};void load();return()=>{cancelled=true;active.current=false;};},[key,JSON.stringify(saved)]);
 useEffect(()=>{if(!dirty.current||conflict||!ready.current)return;const timer=setTimeout(()=>{void flush();},700);return()=>clearTimeout(timer);},[value,wake,conflict]);
 useEffect(()=>{const online=()=>setWake(v=>v+1);window.addEventListener('online',online);return()=>window.removeEventListener('online',online);},[]);
 useEffect(()=>{
  const confirm=(event:Event)=>{
   const detail=(event as CustomEvent).detail;
   if(detail.id!==m.id||detail.kind!==kind||JSON.stringify(current.current)!==JSON.stringify(detail.data))return;
   epoch.current++;dirty.current=false;setConflict(false);setStatus('Выбор сохранён');cache(current.current,version.current,false);
   void api?.('draft?matchId='+encodeURIComponent(m.id)+'&kind='+kind).then(r=>{if(active.current&&loadedKey.current===key){version.current=Math.max(version.current,r.version);if(dirty.current)setWake(v=>v+1);}}).catch(()=>{});
  };
  window.addEventListener('bv:submitted',confirm);return()=>window.removeEventListener('bv:submitted',confirm);
 },[key,api]);
 const update=(d:Choice)=>{current.current=d;dirty.current=true;revision.current++;updated.current=Date.now();setValue(d);cache(d,version.current,true);setStatus('Сохраняем черновик…');};
 const resolve=async(mine:boolean)=>{if(!api)return;try{const r=await api(`draft?matchId=${encodeURIComponent(m.id)}&kind=${kind}`);version.current=r.version;setConflict(false);if(mine){dirty.current=true;setWake(v=>v+1);}else{const d=r.data||saved||empty();current.current=d;setValue(d);updated.current=r.updated;dirty.current=false;cache(d,r.version,false);setStatus(r.submitted?'Выбор сохранён':'Черновик восстановлен');}}catch{setStatus('Не удалось загрузить. Проверьте связь');}};
 return [value,update,{kind,status,conflict,resolve}] as const;
}
export function DraftStatus({draft}:{draft:any}){return <div className="tg-draft-status" role="status" data-empty={draft.status==="Можно сделать выбор"}>{draft.status!=="Выбор сохранён"&&<span>{draft.status}</span>}{draft.conflict?<div className="tg-editor-actions"><button onClick={()=>draft.resolve(false)}>Загрузить другую версию</button><button onClick={()=>draft.resolve(true)}>Сохранить мою версию</button></div>:null}{draft.status==='Выбор сохранён'?<strong className="bv-saved-stamp">{{prediction:"Прогноз принят",grade:"Оценки сохранены",rating:"Порядок игроков сохранён",lineup:"Состав сохранён",fantasy:"Тройка сохранена"}[String(draft.kind)]||"Выбор принят"}</strong>:<small>Черновик сохраняется автоматически. Чтобы отправить его, нажмите «{({prediction:"Отправить прогноз",grade:"Сохранить оценки",rating:"Сохранить порядок",fantasy:"Сохранить тройку",lineup:"Сохранить состав"} as Record<string,string>)[draft.kind]}».</small>}</div>;}


