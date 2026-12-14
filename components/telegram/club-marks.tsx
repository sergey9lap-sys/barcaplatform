import {MediaImage} from "./media-image";
import badges from "@/lib/telegram/club-badges.json";
import {assetPath} from '@/lib/asset-path';
import competitionBadges from "@/lib/telegram/competition-badges.json";
export function ClubBadge({name,size=52}:{name:string;size?:number}){const src=(badges as Record<string,string>)[name];return src?<MediaImage className="tg-club-badge" src={assetPath(src)} width={size} height={size} alt={`Эмблема: ${name}`} loading="lazy"/>:null;}
export function CompetitionLabel({name}:{name:string}){const src=(competitionBadges as Record<string,string>)[name];return <span className="tg-competition-label">{src?<MediaImage src={assetPath(src)} alt="" width="30" height="30"/>:null}{name}</span>;}
