import assert from 'node:assert/strict';
import {fantasyPlayerScore,contributionBonus,score} from '../lib/telegram/runtime/community.mjs';
for(const [rating,bonus] of [[6.6,0],[6.7,1],[6.9,1],[7,2],[7.4,2],[7.5,3],[10,3]])assert.equal(contributionBonus({minutes:90,rating}),bonus);
assert.equal(contributionBonus({minutes:0,rating:10}),0);
assert.equal(fantasyPlayerScore({minutes:90}),2);
const stats={yamal:{minutes:90,assists:1,rating:7.7},bernal:{minutes:74,yellow:1,rating:7.1},martin:{minutes:90,rating:7},raphinha:{minutes:90,rating:6.1},dejong:{minutes:45,rating:7.1}};
assert.equal(score('fantasy',{ids:['yamal','bernal','martin'],captain:'yamal'},{status:'finished',stats}),23);
assert.equal(score('fantasy',{ids:['raphinha','dejong','martin'],captain:'raphinha'},{status:'finished',stats}),11);
console.log('PASS rating boundaries, missing rating, no-play, captain, 23 and 11');
