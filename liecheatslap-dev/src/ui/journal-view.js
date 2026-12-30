// Pure presentation helpers shared by the market and the journal. Additive
// effects are totals, while a multiplier is reported once per activation.
import { exact } from './recap-data.js';
const labels = {chips:'Base',mult:'Boost',gold:'gold'};
const sign = n => (n > 0 ? '+' : '−') + exact(Math.abs(n));
export function credits(c) {
  if (!c) return [];
  const out = [];
  for (const key of ['chips','mult','gold']) if (c[key]) out.push([key,sign(c[key])+' '+labels[key]]);
  for (const key of ['xmult','xchips']) for (const [value,n] of c[key] || []) {
    out.push([key.slice(1),'×'+exact(value)+' '+labels[key.slice(1)]+(n>1?' ('+exact(n)+' times)':'')]);
  }
  if (c.replays) out.push(['again',exact(c.replays)+' card replay'+(c.replays===1?'':'s')]);
  return out;
}
const reasons = {
  slaps:'Out of slaps', burns:'Burn limit exceeded', wrongCalls:'Too many wrong calls', piles:'Pile limit reached', time:'Time ran out', cards:'Out of cards',
  race:'A rival reached the bet', out:'A rival went out', rival:'A rival went out',
  deals:'Out of deals', short:'Finish bonus fell short', bet:'Bet met',
  empty:'Went out first', sweep:'Clean sweep', giveup:'Gave up'
};
export function finishReason(r, mode) {
  if (r.why==='time') return mode==='slap'?'Flip limit reached':'Lap limit reached';
  return reasons[r.why] || (r.won?'Run won':'Run ended');
}
export function recordsFor(mode, records = {}, lifetime = false) {
  const r = records;
  const rows = [['Best single play',r.play],['Highest Boost',r.mult]];
  if (mode === 'slap') rows.push(['Fastest slap',r.slapMs,' ms'],['Pile win streak',r.streak]);
  if (mode === 'lie') rows.push(['Largest bluff',r.bluff,r.bluff === 1?' card':' cards'],['Bluff streak',r.streak]);
  if (mode === 'cheat') rows.push(['Deal win streak',r.streak]);
  if (lifetime) rows.push(['Best run win streak',r.runStreak],['Current win streak',r.currentStreak]);
  return rows.map(([name,v,suffix='']) => [name,Number.isFinite(v) ? exact(v)+suffix : '–']);
}
// Observations describe recorded events, never an estimated share of a combo.
// Compare only played tables. Skips and missing older data are left out.
export function observation(mode, r, live = false) {
  if (!live && r.why === 'short' && r.killMult > 1 && r.bet > r.score) {
    const needed = Math.ceil(r.bet / r.killMult);
    return 'You needed '+exact(needed)+' points before the ×'+exact(r.killMult)+' finish. You had '+exact(r.score/r.killMult)+'.';
  }
  const t = r.stats || {};
  const at = r.tables || [];
  const close = at.filter(x => x[4] && x[3]>0 && x[2]>=x[3])
    .sort((x,y)=>x[2]/x[3]-y[2]/y[3])[0];
  if (close && (live || r.won) && close[2]/close[3]<1.1 && at.length>1) {
    const [gate,round,score,bet] = close;
    return 'Closest win by percentage at Gate '+gate+', '+(round===2?'the gatekeeper':'table '+(round+1))+'. You scored '+exact(score)+' against a bet of '+exact(bet)+'.';
  }
  if (mode==='lie' && t.catches+t.wrongCalls>0)
    return 'You were right on '+exact(t.catches)+' of '+exact(t.catches+t.wrongCalls)+' calls. '+(t.wrongCalls?'Check how many copies of the claim you hold before you call.':'Every call was right.');
  if (mode==='cheat' && t.caught)
    return 'Heat cost you '+exact(t.caught)+(t.caught===1?' deal.':' deals.')+' Check the heat cost before swapping. A clean deal usually cools you down.';
  if (mode==='slap' && t.wrongs)
    return 'You made '+exact(t.wrongs)+(t.wrongs===1?' wrong slap.':' wrong slaps.')+(t.burned?' You burned '+exact(t.burned)+(t.burned===1?' card.':' cards.'):'');
  if (mode==='cheat' && t.deals && !live && !r.won && r.bet>r.score && at.length===1 && !r.partial)
    return 'With '+exact(t.deals)+' deals, the bet needed an average of '+exact(Math.ceil(r.bet/t.deals))+' points per deal, including losses.';
  if (!live && !r.won && mode==='cheat' && t.deals && t.winsHand>0 && t.winsHand<t.deals) {
    return 'You won '+exact(t.winsHand)+' of '+exact(t.deals)+' deals across this run. Check your last table to see how close you came to the bet.';
  }
  if (r.why==='out') return 'Watch the rival with the fewest cards. Calling a bluff can send the whole pile back to their hand.';
  if (r.why==='cards') return 'When your stack runs out, look for one last chance to slap back in before the countdown ends.';
  const best = (r.crew || []).filter(c=>c.gold>0).sort((a,b)=>b.gold-a.gold)[0];
  if (best) return {id:best.id, gold:best.gold};
  if (!live && !r.won && r.bet>0 && r.score>=0 && r.score<r.bet && r.records?.play>0) {
    const n=Math.ceil((r.bet-r.score)/r.records.play);
    return 'At '+exact(r.records.play)+' points, '+(n===1?'one more play matching your best would have covered the gap.':
      'your best play would have needed to score '+exact(n)+' more times to cover the gap.');
  }
  return '';
}
