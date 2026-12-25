import { dealRules } from '../pressure.js';
// Crooked 21 is a full Run game. Only its table is specific to blackjack.
import { nameOf, textOf } from '../words.js';
import { worth, isSuit } from '../cards.js';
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
    if(id==='pocket') return cards.some(c=>c.rank>=10 && c.up!=='basalt');
    if(id==='mud') return cards.some(c=>c.rank>=2 && c.rank<=6 && c.up!=='basalt');
    if(id==='stetson') return cards.some(c=>c.rank===1 && c.up!=='basalt');
    return true;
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
