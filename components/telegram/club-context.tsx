"use client";
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import type {State} from '@/lib/telegram/types';
export type ClubContextValue={s:State;data:any;api:<T=any>(path:string,data?:unknown)=>Promise<T>;reload:()=>Promise<void>;refresh:()=>Promise<void>;notify:(message:string)=>void};
export const ClubContext=createContext<ClubContextValue>(null!);
export const useClub=()=>useContext(ClubContext);
export function useClubDocument(kind:string,slot:string,initial:()=>any){
 const c=useClub(),row=c.data.documents.find((d:any)=>d.kind===kind&&d.slot===slot);
 const [value,setValue]=useState<any>(()=>row?.data||initial()),[version,setVersion]=useState(row?.version||0),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false);
 const storageKey=`bv-club:${c.s.user.id}:${kind}:${slot}`,ready=useRef(false),latest=useRef(value);latest.current=value;
 useEffect(()=>{try{const draft=JSON.parse(localStorage.getItem(storageKey)||'null');if(draft&&draft.version===(row?.version||0)){setValue(draft.data);setDirty(true);}}catch{}ready.current=true;},[]);
 useEffect(()=>{if(ready.current&&dirty)try{localStorage.setItem(storageKey,JSON.stringify({data:value,version}));}catch{}},[value,dirty,version,storageKey]);
 const change=(v:any)=>{setValue(typeof v==='function'?v(value):v);setDirty(true);};
 async function save(){if(busy)return;setBusy(true);const snapshot=value;try{const r=await c.api('club/save',{kind,slot,data:snapshot,version});const unchanged=latest.current===snapshot;setVersion(r.result.version);if(unchanged){setValue(r.result.data);setDirty(false);try{localStorage.removeItem(storageKey);}catch{}}await c.reload();c.notify(unchanged?'Сохранено в вашем профиле':'Версия сохранена. Новые изменения остались в черновике');}catch(e){c.notify((e as Error).message);}finally{setBusy(false);}}
 return {value,change,save,busy,dirty,version};
}
export function SaveDocument({doc}:{doc:ReturnType<typeof useClubDocument>}){return <div className="bv-club-actions"><button disabled={doc.busy} onClick={doc.save}>{doc.busy?'Сохраняем…':'Сохранить в профиль'}</button><span role="status">{doc.dirty?'Есть несохранённые изменения':doc.version?'Сохранено':'Новый документ'}</span></div>;}
