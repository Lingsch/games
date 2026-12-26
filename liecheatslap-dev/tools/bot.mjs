import { earned } from '../src/core/scoring.js';
// A player for tests and balance runs. It sees what a person sees and is about as quick and as careful.
import { COMBOS, valueOf } from '../src/core/slap/combos.js';
import { chipsOf } from '../src/core/cards.js';
import { Rng } from '../src/core/rng.js';
import { Run } from '../src/core/index.js';
import { playLie, LIARS } from './liebot.mjs';

export const PEOPLE = {
  slow:    { quick: 820, spread: 0.26, miss: 1.8, slip: 0.012, flip: 700, bluff: 0 },
  average: { quick: 560, spread: 0.24, miss: 1.0, slip: 0.008, flip: 560, bluff: 0.01 },
  sharp:   { quick: 420, spread: 0.20, miss: 0.6, slip: 0.004, flip: 430, bluff: 0.02 },
};

// Plays one table to the end. watch(event) sees everything. Returns table.result()
export function playSlap(t, { person = PEOPLE.average, seed = 1, watch = null, limit = 5e6, jokers = true } = {}) {
  const rng = Rng.from(seed, 'bot');
  let act = null, flipAt = null, spent = 0, factor = 1.5, guess = 0;
  // Roughly what this pile would pay before jokers
  const rough = found => {
    let chips = 0, mult = 1;
    found.forEach((c, i) => { const v = valueOf(c, t.levelOf(c.id), t.s); chips += v.chips; mult = i ? (earned(t.s) ? mult + v.mult : mult * v.mult) : v.mult; });
    return (chips + t.live().reduce((n, c) => n + chipsOf(c), 0)) * mult;
  };
  // On a pile that goes dark the older cards have to be remembered: the last one is easy, the first one most people keep in mind
  const recall = c => {
    const dark = t.val('darkAfter'), pile = t.s.pile;
    if (!(dark > 0)) return 0;
    return Math.max(...c.cards.map(card => { const i = pile.findIndex(e => e.card === card), back = pile.length - 1 - i; return i < 0 || back < 1 || t.s.at - pile[i].at <= dark ? 0 : i === 0 && back > 2 ? 0.2 : [0, 0.05, 0.15, 0.25][back] || 0.4; }));
  };
  const plan = () => {
    const s = t.s, found = t.found();
    act = null;
    if (t.you.barred || s.slapsLeft === 0) return;
    if (found.length) {
      let best = Infinity;
      for (const c of found) {
        const d = COMBOS[c.id], lost = recall(c);
        if (rng.chance(Math.min(0.9, (d.miss + 0.02 + lost) * person.miss))) continue;
        best = Math.min(best, rng.around(person.quick * d.see * (lost ? 1.1 : 1), person.spread));
      }
      // When slaps are limited, a person lets the poor piles go
      guess = rough(found);
      if (s.slapsLeft != null && guess * factor < 0.35 * (s.bet - s.score) / Math.max(1, s.slapsLeft) && s.pile.length < 6) return;
      if (best < Infinity) act = { at: s.at + best, do: 'slap' };
    } else if (rng.chance(person.slip + (t.val('darkAfter') > 0 ? 0.012 * person.miss : 0))) act = { at: s.at + rng.around(person.quick, 0.3), do: 'slap' };
    else if (person.bluff && s.pile.length > 4 && rng.chance(person.bluff)) act = { at: s.at + 400, do: 'bluff' };
  };
  while (t.s.phase !== 'over') {
    const s = t.s;
    if (jokers) for (let i = 0; i < s.jokers.length; i++) {
      const e = t.tapped(i);
      if (e && e.def.use && t.usesLeft(e) > 0 && !e.off && (e.as === 'undertow' ? false : s.pile.length >= 6 && t.found().length)) t.use(i);
    }
    const myTurn = s.wait === 'tap' || s.wait === 'timer';
    if (myTurn && flipAt == null) flipAt = s.at + Math.max(120, rng.around(person.flip, 0.25)) + (t.found().length ? 350 : 0);
    if (!myTurn) flipAt = null;
    // go to whatever comes first: my hand, my flip, or the table's own next event
    const next = t.soonest();
    let to = next ? next.at : Infinity;
    if (act) to = Math.min(to, act.at);
    if (flipAt != null) to = Math.min(to, flipAt);
    if (to === Infinity) throw new Error('Nothing will ever happen: ' + JSON.stringify({ turn: s.turn, wait: s.wait, pile: s.pile.length, stacks: s.seats.map(p => p.stack.length) }));
    const step = Math.max(0, to - s.at) / (s.slow && s.slow.factor > 0 ? s.slow.factor : 1) + (s.slow && s.slow.factor === 0 ? s.slow.left : 0);
    t.advance(step + 0.01); spent += step;
    for (const e of t.drain()) { if (watch) watch(e, t); if (e.type === 'land' || e.type === 'rewind' || e.type === 'turnover') plan(); if (e.type === 'win') act = null; if (e.type === 'score' && e.how === 'slap' && guess) factor = 0.7 * factor + 0.3 * e.total / guess; }
    if (t.s.phase === 'over') break;
    if (act && t.s.at >= act.at) { const a = act; act = null; if (a.do === 'slap') t.slap(); else t.bluff(); }
    if (flipAt != null && t.s.at >= flipAt) { flipAt = null; t.flip(); }
    for (const e of t.drain()) { if (watch) watch(e, t); if (e.type === 'land' || e.type === 'rewind' || e.type === 'turnover') plan(); if (e.type === 'win') act = null; if (e.type === 'score' && e.how === 'slap' && guess) factor = 0.7 * factor + 0.3 * e.total / guess; }
    if (spent > limit) throw new Error('This round never ends');
  }
  for (const e of t.drain()) if (watch) watch(e, t);
  return t.result();
}

// How a trial from src/content/trials.js is started: an ordinary run with its deck, heart and rules, and its jokers in hand
export const trialRun = t => ({ mode: 'trial', deck: t.deck, heart: t.heart, rules: t.rules, gates: t.gates, gold: t.gold, start: run => { for (const joker of t.jokers) run.cheat({ joker }); } });

// Plays a whole run, shopping the way a sensible person might. wild: also tries every kind of thing at random.
export function playRun({ game = 'slap', deck = 'standard', heart = 1, seed = 'BOT', profile = null, person = game === 'lie' ? LIARS.good : PEOPLE.average, wild = false, gates = 8, onRound = null, rules = {}, buys = true, start = null, mode = 'run', gold = null, watch = null, curve, shopper } = {}) {
  const run = Run.start({ game, deck, heart, seed, profile, gates, rules, mode, gold, curve }), rng = Rng.from(seed, 'shopper'), play = game === 'lie' ? playLie : playSlap;
  if (start) start(run);
  const cards = n => rng.sample(run.s.cards, n).map(c => c.id);
  const use = () => {
    for (let i = run.s.items.length - 1; i >= 0; i--) {
      const it = run.s.items[i]; if (!it) continue;
      const def = run.definition(it.kind, it.id); if (def.table) continue;
      run.useItem(i, def.targets ? cards(def.targets.max) : []);
    }
  };
  const jar = () => { for (let guard = 0; run.s.phase === 'jar' && guard < 12; guard++) { const list = run.jar().cards.map((c, i) => ({ c, i })).filter(x => !x.c.taken); const { c, i } = rng.pick(list); const def = c.kind === 'spell' || c.kind === 'curse' ? run.definition(c.kind, c.id) : {}; const r = run.take(i, c.kind === 'mark' ? run.s.cards.filter(k => !k.mark).slice(0, 1).map(k => k.id) : def.targets ? cards(def.targets.max) : []); if (!r.ok && guard > 6) run.skip(); } };
  // Optional shop policy keeps the same table decisions and random streams.
  const multiplier = id => MULTS.has(id) || shopper?.multipliers?.has(id);
  const value = id => {
    const j = run.game.jokers[id];
    const base = { C: 1, U: 1.7, R: 2.4, L: 4 }[j.r];
    return shopper?.priority?.[id] ?? (base + (multiplier(id) ? 1.2 : 0) +
      (TIME.has(id) ? (heart - 3) * 0.45 : 0) - (LATER.has(id) ? 0.8 : 0));
  };
  while (!['won', 'lost'].includes(run.s.phase)) {
    if (run.s.phase === 'jar') { jar(); continue; }
    if (run.s.phase === 'offer') {
      if (wild && run.s.offer.omen && rng.chance(0.15)) { run.skipTable(); continue; }
      const offer = run.offer(), t = run.sit();
      play(t, { person, seed: `${seed}/${offer.gate}/${offer.round}`, watch });
      const r = run.settle();
      if (onRound) onRound({ offer, t, r, run });
      if (profile) profile.record(run);
      continue;
    }
    if (buys) {
      for (let again = 0; again < 3; again++) {
        const shop = run.shop();
        for (const g of [...shop.goods].sort((a, b) => (b.kind === 'joker' ? value(b.id) : 0.5) - (a.kind === 'joker' ? value(a.id) : 0.5))) {
          if (g.sold || !g.can) continue;
          if (g.kind === 'joker') {
            if (shopper?.pass?.(run, value(g.id))) continue;
            if (run.jokerSpace() <= 0) {
              const worst = run.s.jokers.map((j, i) => ({ i, v: value(j.id) })).sort((a, b) => a.v - b.v)[0];
              if (value(g.id) <= worst.v + 0.3) continue;
              run.sell('joker', worst.i);
            }
            run.buy(g.key);
          } else if (run.s.gold - g.price >= (shopper?.reserve ?? 5) || wild) run.buy(g.key);
          use();
        }
        // of the cards won, the one that makes the most pairs; high cards invite challenges, so number cards come first
        const same = c => run.s.cards.filter(x => x.rank === c.rank).length - (c.rank === 1 || c.rank > 10 ? 3 : 0);
        for (const w of [...shop.won].sort((a, b) => same(b.card) - same(a.card))) if (w.can && ((w.price === 0 && run.shop().won.some(x => x.free)) || (wild && rng.chance(0.3)))) run.buy(w.key);
        for (const j of shop.jars) if (run.s.gold - j.price >= (wild ? 0 : 12) && run.s.phase === 'shop') { run.buy(j.key); jar(); }
        if (shop.amulet && !shop.amulet.sold && run.s.gold >= shop.amulet.price + (wild ? 0 : 8)) run.buy(shop.amulet.key);
        if (run.s.gold > 22 || (wild && rng.chance(0.3))) { if (!run.reroll().ok) break; } else break;
      }
      use();
      arrange(run, multiplier);
    }
    run.leave();
  }
  return run;
}

const TIME = new Set(['held_breath', 'cold_stare', 'water_clock', 'turned_to_stone', 'heavy_air', 'blue_lotus', 'scarab_swarm', 'cobra_basket', 'stung_hand', 'shadow_clock']);
// Jokers a player has to work for, which the bot does not
const LATER = new Set(['overloaded_donkey', 'swift_sandals', 'mirror_behind_them', 'final_breath', 'crocodile_tears', 'salted_wound', 'false_friend', 'street_argument', 'fine_print']);
// Adding goes left, multiplying goes right
const MULTS = new Set(['fish_story', 'the_weaver', 'sealed_ledger', 'final_breath', 'infamous', 'old_reputation', 'two_faced', 'balanced_heart', 'clean_record', 'tall_stack', 'last_cards', 'overloaded_donkey', 'one_voice', 'bald_faced', 'old_magistrate', 'temple_dues', 'maat', 'set', 'apep',
  'stone_stair', 'patient_fisherman', 'royal_granary', 'war_chariot', 'old_king', 'shedding_snake', 'royal_tally', 'last_throw', 'black_land', 'red_land', 'crowded_table', 'empty_chairs', 'balanced_scales', 'four_corners', 'thoth', 'nut']);
function arrange(run, multiplier) {
  const list = run.s.jokers;
  for (let i = 0; i < list.length; i++) for (let k = 0; k + 1 < list.length; k++) if (multiplier(list[k].id) && !multiplier(list[k + 1].id)) run.move(k, k + 1);
}
