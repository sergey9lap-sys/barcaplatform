"use client";
import {useState,type ImgHTMLAttributes} from 'react';
import media from '@/lib/telegram/media-map.json';
import {APP_BASE_PATH} from '@/lib/asset-path';
const map=media as Record<string,{webp:string;avif?:string}>;
const prefix=(s:string)=>APP_BASE_PATH&&s.startsWith('/')&&!s.startsWith(APP_BASE_PATH+'/')?APP_BASE_PATH+s:s;
const reverse=Object.fromEntries(Object.entries(map).map(([k,v])=>[v.webp,k]));
export function MediaImage({src,loading,decoding,fetchPriority,...props}:ImgHTMLAttributes<HTMLImageElement>){
 const [failed,setFailed]=useState(false);let raw=typeof src==='string'?src:'';if(APP_BASE_PATH&&raw.startsWith(APP_BASE_PATH+'/'))raw=raw.slice(APP_BASE_PATH.length);try{raw=decodeURI(raw);}catch{}const original=reverse[raw]||raw,item=map[original];
 const image=<img {...props} src={failed?prefix(original):item?prefix(item.webp):typeof src==='string'?prefix(src):src} loading={loading||(fetchPriority==='high'?'eager':'lazy')} decoding={decoding||'async'} fetchPriority={fetchPriority} onError={e=>{if(!failed&&item)setFailed(true);props.onError?.(e);}}/>;
 return item?.avif&&!failed?<picture style={{display:'contents'}}><source type="image/avif" srcSet={prefix(item.avif)}/>{image}</picture>:image;
}
