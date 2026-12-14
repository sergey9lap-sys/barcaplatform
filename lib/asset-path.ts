import media from './telegram/media-map.json';
export const APP_BASE_PATH=process.env.NEXT_PUBLIC_APP_BASE_PATH||'';
export function assetPath(path:string){let source=APP_BASE_PATH&&path.startsWith(APP_BASE_PATH+'/')?path.slice(APP_BASE_PATH.length):path;try{source=decodeURI(source);}catch{}const mapped=(media as Record<string,{webp:string}>)[source]?.webp||path;return APP_BASE_PATH&&mapped.startsWith('/')&&!mapped.startsWith(APP_BASE_PATH+'/')?APP_BASE_PATH+mapped:mapped;}
