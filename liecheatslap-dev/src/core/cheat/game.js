import { dealRules } from '../pressure.js';
// Crooked 21 is a full Run game. Only its table is specific to blackjack.
import { nameOf, textOf } from '../words.js';
import { worth, isSuit, rankOf, countOf, isCourt } from '../cards.js';
import { Table } from './table.js';
import { jokers, jokerLogic } from './jokers.js';
import { decks, hearts, rivals, gatekeepers, combos, gods, spells, curses, jars, amulets,
  materials, cartouches, finishes, omens, levelRules, keeperLogic } from './content.js';

const hasNatural = run => run.s.cards.some(c=>c.rank===1 && c.up!=='basalt') && run.s.cards.some(c=>c.rank>=10 && c.up!=='basalt');
// With only even values, both hands always finish even. Check the current
// shoe each time so changing one card can bring both rewards back.
function usefulMove(run,id){
  if(id==='natural')return hasNatural(run);
  if(id==='perfect'||id==='drawdown')return run.s.cards.some(c=>c.up!=='basalt' && c.rank<10 && c.rank%2===1);
  return true;
}
// In a shared shoe every card can only fill one spot in the hand.
// Aces count as 1 for this lower bound, Lead as 0.
function canHold(cards, n) {
  const lows = Array(n).fill(Infinity);
  for (const c of cards) {
    const v = countOf(c) || 0;
    if (v >= lows[n-1]) continue;
    let i = n-1;
    while (i && lows[i-1] > v) { lows[i] = lows[i-1]; i--; }
    lows[i] = v;
    if (lows.reduce((sum, x) => sum+x, 0) <= 21) return true;
  }
  return false;
}
const minHand = {tripod:3, tinroof:3, dynamite:3, mesa:3, stray:4};
const ace = c => rankOf(c) === 1, ten = c => rankOf(c) >= 10;
const low = c => rankOf(c) >= 2 && rankOf(c) <= 6;
const specialist = {stetson:ace, feather:ace, pocket:ten, bull:ten, mud:low, lookout:low,
  weathervane:low, track:low, canteen:low, crown:isCourt};
export const CHEAT = {
  id:'cheat', decks, hearts, rivals, gatekeepers, combos, gods, spells, curses, jars, amulets,
  materials, cartouches, finishes, omens, levelRules, Table, jokers, jokerLogic, keeperLogic,
  name:(kind,id)=>nameOf(CHEAT,kind,id),
  text:(kind,id,run)=>textOf(CHEAT,kind,id,run),
  bestScore:'handScore', startCombos:Object.keys(combos), extraCombos:[],
  bets:[260,680,1450,2800,4800,7500,11500,16800],
  startCards:deck=>decks[deck].recipe(), cardWorth:worth,
  sweepPay:()=>0, trick:()=>null, combosToLearn:()=>[], keeperFits:()=>true, amuletFits:()=>true,
  levelIds:run=>Object.keys(combos).filter(k=>usefulMove(run,k)),
  godUseful:(run,god)=>usefulMove(run,god.combo),
  jokerFits(run,id) {
    const suit = jokers[id].suit, cards=run.s.cards;
    if((id==='beacon'||id==='rope')&&!usefulMove(run,'perfect'))return false;
    if(jokers[id].fits && !jokers[id].fits(cards))return false;
    if(suit) return cards.some(c=>isSuit(c,suit));
    if(id==='poncho') return jokers.reflection.fits(cards);
    if(id==='mountains') return cards.filter(c=>rankOf(c)>=2 && rankOf(c)<=9).length >= 2;
    if(id==='pan') return cards.filter(c=>ace(c)||ten(c)).length >= 2;
    if(minHand[id]) return canHold(cards,minHand[id]);
    if(specialist[id]) return cards.some(specialist[id]);
    return true;
  },
  jokerWeight(run,id) {
    const s = run.s, cards = s.cards, suit = jokers[id].suit;
    if(id==='hush') {
      // On Back Door the usual cost is already the minimum. A taxed boss
      // may still increase it. A custom cost supersedes the deck's rules.
      const base = s.rules.cost ?? (levelRules(s.heart).cost + (decks[s.deck].tableRules?.cost || 0));
      return base <= 1 ? .025 : 1;
    }
    if(id==='lastdrop') {
      // The full Bootleg shoe is unlikely to reach its last 15 cards even
      // at eight draws a deal. Check again after thinning or extra deals.
      const rules = levelRules(s.heart), changes = decks[s.deck].tableRules;
      const base = dealRules(s,rules).deals ?? (rules.deals + (changes?.deals || 0));
      const deals = run.val('deals',base);
      return cards.length > 16 + 8 * deals ? .025 : 1;
    }
    const match = suit ? c=>isSuit(c,suit) : specialist[id];
    if (!match) return 1;
    const n = cards.filter(match).length;
    if (n <= 1 || n / cards.length < .025) return .06;
    return n / cards.length < .045 ? .35 : 1;
  },
  classicRules:()=>({deals:1,shared:true,classic:true}),
  seat(run,offer) {
    const d=gatekeepers[offer.gatekeeper] || run.stream('seats',offer.gate,offer.round).pick(Object.values(rivals));
    return {rivals:[{id:d.id,name:d.name,seat:1,cards:null}],rule:{name:'Crooked 21',text:run.s.mode==='classic'&&d.classicHabit || d.habit}};
  },
  makeTable(run,o) {
    const s=run.s;
    const table=Table.start({seed:[s.seed,s.gate,s.round].join('/'),deck:s.deck,gate:s.gate,heart:s.heart,
      round:s.round,gatekeeper:o.gatekeeper,rivals:o.rivals,bet:o.bet,gold:s.gold,cards:s.cards,
      rules:dealRules(s,levelRules(s.heart)),jokers:s.jokers,items:s.items,itemRoom:run.itemRoom(),combos:s.combos,
      amulets:s.amulets,ice:s.ice,thin:s.thin,hotMoney:s.hotMoney,overtime:s.overtime,classic:s.mode==='classic'});
    s.ice=false;
    delete s.hotMoney;
    delete s.overtime;
    return table;
  },
  sealsAtEnd(run,r,pay) {
    for(const card of run.s.cards) if(r.held.includes(card.id)){
      if(card.seal==='gold') pay('cartouche',2,{card:card.id});
      if(card.seal==='blue') run.addItem('god','wanted_'+run.mostUsed());
    }
  },
  feats(run,r,a) {
    a.best.streak=Math.max(a.best.streak||0,r.stats.best.streak);
  },
};
