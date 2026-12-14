export interface Market {id:string;name:string;multiplier:number;options:[string,string][]}
export const MARKETS:Market[];
export function normalizeWager(input:any,match:any):any;
export function wagerWon(wager:any,match:any):boolean;
export function wagerPayout(wager:any,match:any):number;
export function wagerLabels(wager:any,match:any):string[];
