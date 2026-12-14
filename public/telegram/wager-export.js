import {wagerPrint} from './matchday-print.js?v=1';
import {saveCard} from './save-card.js?v=1';
export async function downloadWager({match,wager}){
 const blob=await wagerPrint(structuredClone(match),structuredClone(wager));
 await saveCard(blob,'barca-wager-'+match.id+'-'+Date.now()+'.png');
}
