// Whole runs of Lie, with somebody who shops for the way they play.
import { Run } from '../src/core/index.js';
import { Rng } from '../src/core/rng.js';
import { playLie, LIARS, STYLES, appraise, payoffs, boosts } from './liebot.mjs';

const TIMES = new Set(['fish_story', 'the_weaver', 'sealed_ledger', 'final_breath', 'infamous', 'old_reputation', 'two_faced', 'balanced_heart', 'clean_record', 'tall_stack', 'last_cards', 'overloaded_donkey', 'one_voice', 'bald_faced', 'old_magistrate', 'temple_dues', 'maat', 'set', 'apep']);

export function playLieRun({ deck = 'standard', heart = 1, seed = 'LIE', person = LIARS.good, style = 'any', gates = 8, rules = {}, onRound = null, start = null, never = null, keep = null, mode = 'run', profile = null, gold = null, immortal = false } = {}) {
  const run = Run.start({ game: 'lie', deck, heart, seed, gates, rules, mode, profile, gold }), rng = Rng.from(seed, 'shopper'), simple = !!person.simple, way = STYLES[style], s = run.s;
  if (start) start(run);
  // what the score has been made of so far, mixed with what this person means to live off
  const made = {}; let shares = way.share;
  // Somebody who has not settled on a way to play goes with whatever their jokers are good at by now
  const learn = () => {
    if (style !== 'any' || simple) return;
    const pay = boosts(s.jokers, s.combos, s.gold), fit = Object.entries(STYLES).filter(([k]) => k !== 'empty').map(([k, w]) => { let sum = 0, all = 0; for (const r in w.share) { all += w.share[r]; sum += w.share[r] * pay[r]; } return { k, v: sum / all }; }).sort((x, y) => y.v - x.v)[0];
    const sum = Object.values(made).reduce((x, y) => x + y, 0) || 1, out = {}; for (const k in way.share) out[k] = 0.65 * (STYLES[fit.k].share[k] || 0) + 0.35 * (made[k] || 0) / sum; shares = out;
  };
  const value = id => (never && never.has(id) ? -9 : simple ? 0.6 * appraise(run, id, 'any') + rng.normal(0, 0.2) + { C: 0, U: 0.08, R: 0.16, L: 0.4 }[run.game.jokers[id].r] : appraise(run, id, style, shares));
  const without = i => { const j = s.jokers[i], id = j.id; const row = s.jokers.splice(i, 1); const v = simple ? value(id) : appraiseOwned(j); s.jokers.splice(i, 0, ...row); return v; };
  const appraiseOwned = j => { const a = payoffs(s.jokers, s.combos, s.gold), b = payoffs([...s.jokers, j], s.combos, s.gold); let sum = 0, all = 0; for (const r in shares) { all += shares[r]; sum += shares[r] * b[r] / a[r]; } return Math.max(Math.log(sum / all), 0) + Math.max(0, appraise(run, j.id, style, shares) - Math.log(sum / all)) * 0.5; };
  const godWorth = id => { const c = run.game.gods[id].combo, now = s.combos[c] || { level: 1, uses: 0, xp: 0 }, a = payoffs(s.jokers, s.combos, s.gold), b = payoffs(s.jokers, { ...s.combos, [c]: { ...now, level: now.level + 1 } }, s.gold); let sum = 0, all = 0; for (const r in shares) { all += shares[r]; sum += shares[r] * (b[r] / a[r]); } const extra = { web: way.only === 'lie' ? 0.06 : 0.02, proof: style === 'catch' ? 0.08 : 0.03, lastword: 0 }[c]; return extra != null ? extra : Math.log(sum / all); };
  const cards = n => [...s.cards].sort((a, b) => (a.up ? 1 : 0) - (b.up ? 1 : 0) || rng.next() - 0.5).slice(0, n).map(c => c.id);
  const use = () => { for (let i = s.items.length - 1; i >= 0; i--) { const it = s.items[i]; if (!it) continue; const def = run.definition(it.kind, it.id); if (def.table) continue; run.useItem(i, def.targets ? cards(def.targets.max) : []); } };
  const best = list => list.map((c, i) => ({ c, i, v: c.taken ? -9 : c.kind === 'joker' ? value(c.id) : c.kind === 'god' ? (simple ? rng.next() : godWorth(c.id)) : rng.next() })).sort((a, b) => b.v - a.v)[0];
  const jar = () => { for (let g = 0; s.phase === 'jar' && g < 12; g++) { const { c, i } = best(run.jar().cards), def = c.kind === 'spell' || c.kind === 'curse' ? run.definition(c.kind, c.id) : {}; if (c.kind === 'joker' && run.jokerSpace() <= 0 && !swap(c.id)) { run.skip(); break; } const r = run.take(i, c.kind === 'mark' ? run.s.cards.filter(k => !k.mark).slice(0, 1).map(k => k.id) : def.targets ? cards(def.targets.max) : []); if (!r.ok) run.skip(); } };
  // make room for something better
  const swap = id => { if (run.jokerSpace() > 0) return true; const worst = s.jokers.map((j, i) => ({ i, v: j.id === keep ? 99 : without(i) })).sort((a, b) => a.v - b.v)[0]; if (!worst || value(id) <= worst.v + 0.12) return false; run.sell('joker', worst.i); return true; };
  while (!['won', 'lost'].includes(s.phase)) {
    if (s.phase === 'jar') { jar(); continue; }
    if (s.phase === 'offer') {
      const offer = run.offer(), t = run.sit(), watch = e => { if (e.type === 'score' && e.reads.length) made[e.reads[0]] = (made[e.reads[0]] || 0) + e.total / Math.max(1, offer.bet); };
      playLie(t, { person, style, seed: `${seed}/${offer.gate}/${offer.round}`, watch });
      if (immortal && !t.s.result.won) t.s.result = { won: true, why: 'bet', really: t.s.result.why };
      const r = run.settle(); learn(); if (onRound) onRound({ offer, t, r, run }); if (profile) profile.record(run); continue;
    }
    learn();
    for (let again = 0; again < 4 && s.phase === 'shop'; again++) {
      const shop = run.shop(), list = shop.goods.filter(g => !g.sold && g.can).map(g => ({ g, v: g.kind === 'joker' ? value(g.id) : g.kind === 'god' ? (simple ? 0.3 * rng.next() : godWorth(g.id)) : g.kind === 'spell' ? 0.06 : -1 })).sort((a, b) => b.v - a.v);
      for (const { g, v } of list) {
        const keep = Math.min(25, s.gold - g.price), interest = Math.floor(Math.min(25, s.gold) / 5) - Math.floor(Math.max(0, keep) / 5);
        if (s.gold < g.price && !run.canAfford(g.price)) continue;
        if (g.kind === 'joker') { if (v < 0.06 + 0.02 * interest || (run.jokerSpace() <= 0 && !swap(g.id))) continue; run.buy(g.key); } else if (v > 0.03 + 0.02 * interest && run.itemSpace() > 0) run.buy(g.key);
        use();
      }
      for (const j of shop.jars) if (s.phase === 'shop' && s.gold - j.price >= 10 && !/curse/.test(j.id)) { run.buy(j.key); jar(); }
      if (s.phase === 'shop' && shop.amulet && !shop.amulet.sold && s.gold >= shop.amulet.price + 6 && run.shop().amulet.can) run.buy(shop.amulet.key);
      if (s.phase === 'shop' && s.gold > (s.jokers.length < 5 ? 14 : 25) + run.rerollPrice()) { if (!run.reroll().ok) break; } else break;
    }
    if (s.phase === 'jar') { jar(); continue; }
    use();
    for (let i = 0; i < s.jokers.length; i++) for (let k = 0; k + 1 < s.jokers.length; k++) if (TIMES.has(s.jokers[k].id) && !TIMES.has(s.jokers[k + 1].id) && !['mimic_ibis'].includes(s.jokers[k + 1].id)) run.move(k, k + 1);
    run.leave();
  }
  return run;
}
