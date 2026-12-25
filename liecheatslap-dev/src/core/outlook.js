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
  const table=copy.sit();
  return {
    gate:offer.gate, round:offer.round, bet:offer.bet,
    rule:offer.rule?.hidden ? {hidden:true} : offer.rule,
    keeper, bossBet, ...budget(copy.s, table.s, true)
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
  return {limit,left,unit,bonus,minimum};
}
