import {MediaImage} from "./media-image";
import type {Collectible} from '@/lib/telegram/types';
export function CollectionScene({kit,background,frame,souvenir,square=false,priority=false}:{kit:Collectible;background?:Collectible;frame?:Collectible;souvenir?:{name:string;image:string};square?:boolean;priority?:boolean}){
 return <div className={`tg-scene${square?' tg-scene--square':''}`} data-framed={!!frame} data-frame={frame?.id}>
  {background?<MediaImage className="tg-scene-background" src={background.image} alt="" width="1200" height="800" loading={priority?'eager':'lazy'}/>:null}
  <MediaImage className="tg-scene-player" src={kit.image} alt={kit.player||kit.name} width="1200" height="1200" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>
  {souvenir?<MediaImage className="tg-scene-souvenir" src={souvenir.image} alt={souvenir.name} width="700" height="700" loading={priority?'eager':'lazy'}/>:null}
  {frame?<MediaImage className="tg-scene-frame" src={frame.image} alt={`Рамка: ${frame.name}`} width="1200" height="800" loading="lazy"/>:null}
 </div>;
}
