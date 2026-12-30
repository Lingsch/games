import { mistakeBudget } from './limits.js';
import { Run } from './run.js';

// Only public information. Forecast on a throwaway copy because leaving the
// market and sitting can consume an omen, change a rule or spend randomness.
export function outlook(run) {
  const {phase,mode}=run.s;
  if (mode==='classic' || !['shop','offer'].includes(phase)) return null;
  const copy=Run.load(run.save());
  if (phase==='shop') copy.leave();
  const offer=copy.offer();
  const keeper=copy.keeperAt(offer.gate);
  const bossBet=offer.round===2 ? offer.bet : copy.targetAt(offer.gate,2);
  // Show possible prices without revealing which final opponent was drawn.
  const finalBets = [];
  if (mode==='run' && copy.s.gates===8 && !copy.s.endless && offer.gate<8) {
    const preview = Run.load(copy.save());
    for (const boss of Object.values(preview.game.gatekeepers)) {
      if (!boss.last || !preview.game.keeperFits(preview,boss.id)) continue;
      preview.s.keepers[8]=boss.id;
      const bet=preview.targetAt(8,2);
      if (!finalBets.includes(bet)) finalBets.push(bet);
    }
    finalBets.sort((a,b)=>a-b);
  }
  const table=copy.sit();
  return {
    gate:offer.gate, round:offer.round, bet:offer.bet,
    rule:offer.rule?.hidden ? {hidden:true} : offer.rule,
    keeper, bossBet, finalBets, ...budget(copy.s, table.s, true)
  };
}

// A live Cheat deal is still available. A settled deal is already spent.
// A Lie lap includes the current trip around the table, even after your turn.
export function budget(run, t, opening=false) {
  const game=run.game, limit=game==='cheat'?t.deals:t.rules.dawn;
  const used=opening?0:game==='slap'?t.dealt:game==='lie'?t.lap:
    t.deal-(t.phase==='play'?1:0);
  const left=Math.max(0,limit-used);
  const unit=game==='slap'?'flip':game==='lie'?'lap':'deal';
  const bonus=run.mode==='run' && game!=='cheat' ? game==='slap'?3:2 : null;
  const minimum=bonus?Math.ceil(t.bet/bonus):null;
  const cap = t.rules.mistakeLimit;
  if (!cap) return {limit,left,unit,bonus,minimum};
  const mistakes = game === 'lie' ? mistakeBudget(cap, t.stats.wrongCalls, 'table')
    : mistakeBudget(cap, t.burnsUsed || 0, 'gate');
  return {limit,left,unit,bonus,minimum,mistakes};
}
