export type Kind = "prediction" | "lineup" | "fantasy";
export type Position = "GK" | "DF" | "MF" | "FW";
export interface Player { id: string; name: string; number?: number; position: Position; image: string; fantasyCost: number; active?: boolean }
export interface Game { museumTitle?:string; id: string; home: string; away: string; competition: string; venue: string; kickoff: string; status: "upcoming" | "finished" | "cancelled"; homeScore: number | null; awayScore: number | null; reviewed: boolean; played: string[]; starting: string[]; pool?: string[]; stats?: Record<string, Record<string, number>>; gradingClosed?: boolean; settledAt?: number }
export interface Choice { quickIds?:string[]; ids?: string[]; captain?: string; positions?: Record<string, {x: number; y: number}>; homeScore?: number; awayScore?: number; grades?: Record<string, number> }
export interface State {
  hub?:any;
  matchSelection?:"auto"|"manual";configuredActiveMatch?:string;configuredRatingMatch?:string;
  fantasyMeta?:any;
  extras?:any;
  souvenirs?:{selected:string|null;level:number;items:{id:string;slug:string;name:string;description:string;level:number;price:number;image:string;thumb:string;owned:boolean;unlocked:boolean}[]};
  seasonRanking?:{ballots?:{matchId:string;ids:string[]}[];season:string;matches:number;imported:number|null;importedMatches:number;rows:{id:string;name:string;points:number;rank:number;ranked:number;average:number;goals:number;assists:number;preAssists:number;influences:number}[]};
  user: {id: string; name: string; balance: number; cosmetic: string;pendingAdjustment?:number}; admin: boolean; local: boolean;
  preferences?:{beforeMatch:boolean;afterMatch:boolean;botReachable:boolean;goal:string|null};
  fanProfile?:any;
  latestSummaryMatch?:string|null;returningAfterBreak?:boolean;
  adminOwner?:boolean;adminExpires?:number|null;
  introductory:{id:string;title:string;xp:number;kind:string;completed:boolean}[];
  players: Player[]; matches: Game[]; activeMatch: string; ratingMatch: string; dailyAvailable: boolean; serverTime: number;
  entries: {match_id: string; kind: string; data: Choice}[]; owned: string[];
  ledger: {delta: number; note: string; created: number}[];
  authorPicks: {match_id: string; kind: Kind; own: boolean; data: Choice; published: number}[];
  challenges: {match_id: string; kind: Kind; stake: number; result?: string; payout?: number; data: Choice}[];
  authorWins: number;
  career: {xp:number;level:number;tier:string;next:{level:number;xp:number;name:string}|null;kit:string;frame:string;background:string};
  collection: {tiers:{level:number;xp:number;name:string}[];kits:Collectible[];frames:Collectible[];backgrounds:Collectible[]};
  referral:{code:string;url:string;active:number;pending:number};
  quests:Quest[];questSettings?:Quest[];
  achievements:{id:string;name:string;text:string;metric?:string;progress:number;target:number;reward:number;xp?:number;image?:string;claimed:boolean}[];
  quiz?:QuizState;
  wagers:{created:number;labels?:string[];selections?:{market:string;outcome:string}[];match_id:string;market:string;outcome:string;home_score:number;away_score:number;stake:number;multiplier:number;settled:number|null;payout:number|null}[];
}
export interface Collectible {kind?:"character"|"photo"|"portrait"|"model";archived?:boolean;id:string;name:string;image:string;player?:string;surname?:string;number?:number|null;level:number;price:number;description?:string;referrals?:number;authorWins?:number}
export interface Quest {id:string;title:string;kind:string;period:string;target:number;reward:number;xp?:number;progress:number;key:string;claimed:boolean;enabled?:number}
export interface QuizState {id:string;day:string;question:string;options:string[];attempts:number;remaining:number;correct:boolean;closed:boolean;choice:number|null;reward:number;xp:number;answer?:number;explanation?:string;source?:string}
export interface League {kind: Kind; label: string; total: number; me: {rank: number; points: number; matches: number} | null; rows: {rank: number; points: number; matches: number; name: string; self: boolean;kit?:string}[]; around: League["rows"] }
export const POSITION_NAMES: Record<Position, string> = {GK:"Вратарь", DF:"Защитник", MF:"Полузащитник", FW:"Нападающий"};
export const KIND_NAMES: Record<Kind, string> = {prediction:"Прогноз", lineup:"Состав", fantasy:"Фэнтези"};
export const COSMETICS = [
  {id:"garnet", name:"Ночь на Камп Ноу", price:80, image:"/telegram/camp-nou-night.webp", description:"Ночная арена, свет прожекторов и персональная обложка профиля"},
  {id:"captain", name:"Номер 14", price:180, image:"/telegram/number-fourteen.webp", description:"Коллекционная обложка с футболкой — посвящение номеру 14"},
  {id:"heritage", name:"Мозаика блауграны", price:350, image:"/telegram/blaugrana-mosaic.webp", description:"Сине-гранатовая мозаика на вашей персональной карточке"},
] as const;
