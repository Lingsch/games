// What every Slap joker does. Names and wording are in src/content/slap.js; this follows that wording.
// See src/core/effects.js for how a joker is put together.
import { isHigh, rankOf, isCourt, isRed, isBlack, isSuit, worth, SUITS } from '../cards.js';
import { cappedIncome } from '../effects.js';

// --- small helpers
const pile = f => ({ on: { pile: (x, me) => f(x.s, x.t, me) } });
const combo = (id, f) => ({ on: { pile: ({ s }) => { if (s.has(id)) f(s); } } });
const perCard = (test, f) => ({ on: { card: x => { if (test(x.card, x.s)) f(x.s, x); } } });
const again = (test, n = 1) => ({ on: { again: x => { if (test(x.card, x)) x.s.again(n); } } });
const mods = m => ({ mods: m });
const use = (uses, run, ready) => ({ use: { uses, run, ...(ready ? { ready } : null) } });
const learns = (...ids) => mods({ known: v => [...v, ...ids] });
const bends = flag => mods({ bend: v => ({ ...v, [flag]: true }) });
const rank = (lo, hi) => c => rankOf(c) >= lo && rankOf(c) <= hi;
const n = me => me.st.n || 0;
const x1 = v => Math.round((1 + v) * 1000) / 1000;
const plus = (v, what) => `{+${Math.round(v * 100) / 100} ${what}}`;
const times = v => `{x${Math.round(v * 100) / 100} Boost}`;

// The current pile earns its use credit after scoring. Include it once here.
function built(t, current = []) {
  const moves = new Set([...Object.keys(t.s.stats.combos), ...current]);
  return 1 + 0.5 * Math.min(6, moves.size);
}
const mosaic = combos => 4 * Math.min(6, Object.values(combos).filter(c => c.level >= 3).length);
const scales = run => Math.min(7, run.s.stats.sold || 0);

// Can four different cards of the pile stand for the four suits?
function fourSuits(s) {
  const lists = SUITS.map(k => s.cards.map((c, i) => (s.suit(c, k) ? i : -1)).filter(i => i >= 0));
  const pick = (k, used) => k === 4 || lists[k].some(i => !used.has(i) && pick(k + 1, new Set([...used, i])));
  return pick(0, new Set());
}

export const JOKER_LOGIC = {
  royal_census: pile(s => s.mult(2 * Math.min(3, s.cards.filter(isHigh).length))),
  // --- plain and suits
  jackal_pup: pile(s => s.mult(4)),
  mud_brick: pile(s => s.chips(40)),
  carnelian_bead: perCard((c, s) => s.suit(c, 'H'), s => s.mult(2)),
  gold_ring: perCard((c, s) => s.suit(c, 'D'), s => s.mult(2)),
  obsidian_flake: perCard((c, s) => s.suit(c, 'S'), s => s.mult(2)),
  papyrus_stem: perCard((c, s) => s.suit(c, 'C'), s => s.mult(2)),

  // --- combos
  twin_fish: combo('double', s => s.mult(9)),
  barley_loaf: combo('sandwich', s => s.mult(9)),
  tally_stick: combo('ten', s => s.chips(70)),
  coiled_asp: combo('topbottom', s => s.chips(70)),
  wedding_cup: combo('marriage', s => s.mult(25)),
  capsized_boat: combo('sixnine', s => s.mult(25)),
  stone_stair: combo('run', s => s.xmult(4)),

  // --- the size of the pile
  grain_basket: pile(s => s.chips(8 * s.size)),
  quick_sparrow: pile(s => { if (s.size <= 4) s.mult(10); }),
  patient_fisherman: pile(s => { if (s.size >= 8) s.xmult(2); }),
  odd_sandal: pile(s => { if (s.size % 2 === 1) s.mult(8); }),
  paired_oars: pile(s => { if (s.size % 2 === 0) s.chips(60); }),
  royal_granary: pile(s => s.xmult(x1(0.1 * s.size))),

  // --- timing and streaks
  falcons_eye: pile(s => { if (s.grade === 'perfect') s.mult(12); }),
  sleepy_cat: pile(s => { if (s.how === 'slap' && s.grade !== 'perfect') s.chips(60); }),
  rowers_drum: {
    init: () => ({ n: 0 }),
    on: {
      taking: ({ grade }, me) => { if (grade === 'perfect') me.grow('n', 1); },
      pile: ({ s }, me) => { s.mult(n(me)); },
      wrong: (x, me) => { if (n(me) > 0) { me.grow('n', -Math.min(5, n(me))); me.say(plus(n(me), 'Boost')); } },
    },
    now: me => plus(n(me), 'Boost'),
  },
  rope_maker: { ...pile((s, t) => s.mult(2 * t.s.streak)), now: (me, x) => (x.t ? plus(2 * x.t.s.streak, 'Boost') : null) },
  night_watchman: pile((s, t) => { if (t.s.wins === 1) s.mult(18); }),

  // --- challenges and faces
  spear_bearer: pile(s => { if (s.how === 'challenge') s.mult(12); }),
  war_chariot: pile(s => { if (s.how === 'challenge') s.xmult(2); }),
  young_soldier: perCard(c => rankOf(c) === 11, s => s.mult(6)),
  lady_of_the_house: perCard(c => rankOf(c) === 12, s => s.mult(6)),
  old_king: perCard(c => rankOf(c) === 13, s => s.xmult(1.5)),
  first_stone: perCard(c => rankOf(c) === 1, s => s.chips(20).mult(4)),
  barred_gate: mods({ chances: (v, { by, to }) => (by === 0 && to !== 0 ? Math.max(1, v - 1) : v) }),
  side_door: mods({ chances: (v, { to }) => (to === 0 ? v + 1 : v) }),
  hostage_taker: { on: { won: ({ t, how, loser }, me) => { if (how === 'challenge' && loser > 0 && t.steal(loser, 2)) me.say('Took their cards'); } } },

  // --- gold
  tax_scribe: { on: { settle: ({ pay }) => pay(4) } },
  tomb_robber: { on: { knockout: ({ t }, me) => { t.addGold(3, 'joker', me); me.say('+3 gold'); } } },
  beggars_bowl: cappedIncome('rivalWrong', 1, 5),
  salt_trader: pile(s => { if (s.size >= 9) s.gold(3); }),
  pawned_necklace: mods({ debt: v => v + 20 }),
  court_jeweler: { on: { card: ({ t, s, card }) => { if (isCourt(card) && t.odds(1, 5)) s.gold(1); } } },
  gold_weigher: { ...pile((s, t) => s.mult(Math.max(0, Math.floor(t.s.gold / 3)))), now: (me, x) => plus(Math.max(0, Math.floor(x.gold / 3)), 'Boost') },
  temple_tithe: mods({ interestRate: v => v + 1 }),

  // --- scoring again
  echoing_hall: again((c, { s }) => c === s.top, 2),
  mirror_lake: again(isCourt),
  small_drum: again(rank(2, 5)),
  funeral_song: again((c, { t }) => t.you.stack.length <= 16),

  // --- time and rivals
  held_breath: use(2, ({ t }) => t.slowTime(0, 500)),
  cold_stare: use(1, ({ t }) => t.freeze(null, 4000)),
  water_clock: use(1, ({ t }) => t.slowTime(0.5, 6000)),
  undertow: use(1, ({ t }) => t.rewind(), ({ t }) => t.canRewind()),
  turned_to_stone: use(1, ({ t }) => t.freeze(t.quickest().seat, Infinity), ({ t }) => !!t.quickest()),
  heavy_air: mods({ rivalMs: v => v + 100 }),
  blue_lotus: mods({ rivalMs: (v, { t, p }) => (t.quickest() === p ? v * 1.3 : v) }),
  stung_hand: { on: { rivalWrong: ({ t, seat }) => t.freeze(seat, 6000) } },
  scarab_swarm: { on: { won: ({ t }) => t.freeze(null, 4000) } },
  cobra_basket: { on: { lostPile: ({ t, seat, how }) => { if (how === 'slap') t.freeze(seat, 5000); } } },
  shadow_clock: mods({ hold: v => Math.max(v, 250) }),

  // --- staying alive
  linen_wrapping: mods({ burnCards: (v, { seat, wrongs }) => (seat === 0 && !wrongs ? 0 : v) }),
  second_heart: mods({ comebacks: v => (v < 0 ? v : v + 1) }),
  reed_boat: { on: { save: ({ t, why }, me) => {
    if (me.copy) return undefined;
    t.revive(t.copies(t.rng.sample(t.yourDeck(), 10)), why, me);
    me.die();
    return true;
  } } },
  ember_bowl: { ...pile((s, t) => s.mult(3 * (t.s.burnCredit ?? t.s.burned))), now: (me, x) => (x.t ? plus(3 * (x.t.s.burnCredit ?? x.t.s.burned), 'Boost') : null) },
  burnt_offering: {
    init: () => ({ n: 0 }),
    on: { burned: ({ cards }, me) => { me.grow('n', 5 * cards.length); me.say(plus(n(me), 'Base')); }, pile: ({ s }, me) => { s.chips(n(me)); } },
    now: me => plus(n(me), 'Base'),
  },

  // --- cards, yours and theirs
  pickpocket: { on: { won: ({ t, how }) => { const r = t.richest(); if (how === 'slap' && r) t.steal(r.seat, 1); } } },
  face_thief: { on: { start: ({ t }) => { for (const p of t.inPlay) t.steal(p.seat, 1, isCourt); } } },
  double_crown: { on: { start: ({ t }) => { t.addToStack(t.copies(t.rng.sample(t.yourDeck(), 10))); t.rng.shuffle(t.you.stack); } } },
  embalmer: { on: { settle: ({ run }, me) => { const c = run.rng.pick(run.s.cards.filter(k => !k.up)); if (c) { run.changeCard(c, { up: run.anyMaterial() }); me.say('Embalmed a card'); } } } },
  grave_digger: {
    init: () => ({ n: 0 }),
    on: {
      settle: ({ run }, me) => {
        if (me.copy || !run.canCut(1)) return;
        const low = [...run.s.cards].sort((a, b) => worth(a) - worth(b))[0];
        run.removeCard(low); me.grow('n', 2); me.say(plus(n(me), 'Boost'));
      },
      pile: ({ s }, me) => { s.mult(n(me)); },
    },
    now: me => plus(n(me), 'Boost'),
  },
  full_storehouse: { ...pile((s, t) => s.chips(2 * t.you.stack.length)), now: (me, x) => (x.t ? plus(2 * x.t.you.stack.length, 'Base') : null) },
  river_stones: perCard(rank(1, 5), s => s.mult(2)),
  scribes_palette: perCard(rank(6, 10), s => s.chips(12)),

  // --- things that grow or fade
  unfinished_pyramid: {
    init: () => ({ n: 0 }),
    on: {
      taking: (x, me) => { me.grow('n', 2); },
      pile: ({ s }, me) => { s.chips(n(me)); },
    },
    now: me => plus(n(me), 'Base'),
  },
  rising_nile: { init: () => ({ n: 0 }), on: { settle: ({ won }, me) => { if (won) { me.grow('n', 3); me.say(plus(n(me), 'Boost')); } }, pile: ({ s }, me) => { s.mult(n(me)); } }, now: me => plus(n(me), 'Boost') },
  shedding_snake: { init: () => ({ n: 0 }), on: { god: (x, me) => { me.grow('n', 0.1); me.say(times(1 + n(me))); }, pile: ({ s }, me) => { s.xmult(x1(n(me))); } }, now: me => times(1 + n(me)) },
  royal_tally: { init: () => ({ n: 0 }), on: { knockout: (x, me) => { me.grow('n', 0.1); me.say(times(1 + n(me))); }, pile: ({ s }, me) => { s.xmult(x1(n(me))); } }, now: me => times(1 + n(me)) },
  fed_crocodile: {
    init: () => ({ n: 0 }),
    on: {
      sit: ({ run }, me) => {
        const next = me.copy ? null : run.s.jokers[me.i + 1];
        if (!next) return;
        me.grow('n', 2 * run.sellPrice(next)); run.destroyJoker(next.key); me.say(plus(n(me), 'Boost'));
      },
      pile: ({ s }, me) => { s.mult(n(me)); },
    },
    now: me => plus(n(me), 'Boost'),
  },
  melting_wax: {
    init: () => ({ n: 120 }),
    on: { pile: ({ s }, me) => { s.chips(n(me)); }, won: (x, me) => { me.grow('n', -4); if (n(me) <= 0) me.die(); } },
    now: me => plus(n(me), 'Base'),
  },
  date_cluster: {
    init: () => ({ n: 20 }),
    on: { pile: ({ s }, me) => { s.mult(n(me)); }, settle: (x, me) => { me.grow('n', -4); if (n(me) <= 0) me.die(); else me.say(plus(n(me), 'Boost')); } },
    now: me => plus(n(me), 'Boost'),
  },
  ripe_fig: { on: { pile: ({ s }) => { s.mult(15); }, settle: ({ run }, me) => { if (!me.copy && run.odds(1, 5)) { me.say('It rotted'); me.die(); } } } },

  // --- chance
  cheap_wine: pile((s, t) => { const v = t.rng.int(13); if (v) s.mult(v); else s.note('+0 Boost'); }),
  knucklebones: pile((s, t) => { if (t.odds(1, 3)) s.mult(18); }),

  // --- multipliers with a condition
  last_throw: pile((s, t) => { if (t.you.stack.length <= 10) s.xmult(3); }),
  black_land: pile(s => { if (s.top && isBlack(s.top)) s.xmult(1.75); }),
  red_land: pile(s => { if (s.top && isRed(s.top)) s.xmult(1.75); }),
  crowded_table: { ...pile((s, t) => s.xmult(1 + 0.25 * t.inPlay.length)), now: (me, x) => (x.t ? times(1 + 0.25 * x.t.inPlay.length) : null) },
  empty_chairs: { ...pile((s, t) => s.xmult(1 + 0.5 * t.s.knocked)), now: (me, x) => (x.t ? times(1 + 0.5 * x.t.s.knocked) : null) },
  balanced_scales: pile(s => { const r = s.cards.filter(isRed).length; if (r && r === s.cards.filter(isBlack).length) s.xmult(2.5); }),
  four_corners: pile(s => { if (fourSuits(s)) s.xmult(2); }),

  // --- bending the combos
  wide_net: bends('wide'),
  broken_stair: bends('gaps'),
  smudged_ink: bends('smudge'),
  crooked_sum: bends('crooked'),
  palace_gossip: bends('gossip'),
  carved_triad: learns('triple', 'four'),
  flood_marker: learns('flush'),
  hand_mirror: learns('mirror'),
  moon_calendar: learns('fifteen', 'twentyone'),

  // --- table tricks and late market offers
  river_heron: pile((s, t) => { if (t.s.lastWin?.seat > 0) s.chips(110); }),
  raised_palm: {
    mods: { fool: (v, { t }) => t.s.bluff.used ? v : Math.min(1, v + 0.45) },
    on: { fooled: ({ t }, me) => { if (t.s.stats.fooled === 1) { t.addGold(4, 'joker', me); me.say('+4 gold'); } } },
  },
  glyph_cutter: perCard(c => c.mark, s => s.chips(45)),
  ink_rubbing: again(c => c.mark),
  flood_priest: { on: { won: ({ t, cards }, me) => {
    if (cards.length >= 10 && !t.s.saved[me.key] && t.makeItem('god')) { t.s.saved[me.key] = true; me.say('God card'); }
  } } },
  night_lamp: {
    init: () => ({ n: 3 }),
    on: {
      pile: ({ s, t }) => { if (!t.s.stats.wrongs) s.xmult(1.8); },
      settle: (x, me) => { if (me.grow('n', -1) <= 0) me.die(); },
    },
    now: me => n(me) === 1 ? '{1 round left}' : '{' + n(me) + ' rounds left}',
  },
  ferryman: {
    ...use(1, ({ t }, me) => { t.addGold(-3, 'joker', me); t.s.saved[me.key] = true; me.say('Next slap x3'); }, ({ t }) => t.s.gold >= 3),
    ...pile((s, t, me) => {
      if (s.how === 'slap' && t.s.saved[me.key]) { s.xmult(3); delete t.s.saved[me.key]; }
    }),
  },
  mirror_bank: again(c => c.owner > 0),
  paved_court: { ...pile((s, t) => s.mult(mosaic(t.s.combos))), now: (me, { run }) => plus(mosaic(run.s.combos), 'Boost') },
  vault_key: pile((s, t) => s.xmult(t.s.keeper ? 2.5 : 0.85)),
  market_scales: {
    // Sales are tracked by the run, including those made before buying the Scales.
    init: () => ({ n: 0 }),
    on: {
      sit: ({ run }, me) => { me.grow('n', scales(run) - n(me)); },
      pile: ({ s }, me) => { s.xmult(x1(0.2 * n(me))); },
    },
    now: (me, { run }) => times(1 + 0.2 * scales(run)),
  },
  twin_horizons: pile(s => s.combos.length >= 2 ? s.xmult(2.5) : s.chips(25)),

  // --- copies
  your_own_shadow: { copies: 'right' },
  first_memory: { copies: 'first' },

  // --- legends
  maat_scales: pile((s, t) => { if (t.s.lastWin?.seat > 0) s.xmult(3); }),
  ptah: {
    ...pile((s, t) => s.xmult(built(t, s.how === 'challenge' ? ['challenge'] : s.combos.map(c => c.id)))),
    now: (me, { t }) => t ? times(built(t)) : null,
  },
  neith: again((card, { s }) => rankOf(card) > 0 && s.cards.some(other => card !== other && rankOf(other) === rankOf(card)), 2),
  khonsu: pile(s => { if (s.grade === 'perfect') s.gold(1).xmult(2); }),
  atum: {
    ...use(1, ({ t }, me) => { t.s.saved[me.key] = true; me.say('Next pile x4'); }),
    ...pile((s, t, me) => { if (t.s.saved[me.key]) { delete t.s.saved[me.key]; s.xmult(4); } }),
  },
  osiris: { on: { save: ({ t, why }, me) => {
    if (t.s.saved[me.key]) return undefined;
    t.s.saved[me.key] = true;
    const deck = t.yourDeck();
    t.revive(t.copies(t.rng.sample(deck, Math.ceil(deck.length / 2))), why, me);
    return true;
  } } },
  ra: again(() => true),
  thoth: {
    init: () => ({ n: 0 }),
    // Advance each owner once before the left-to-right scoring pass. A
    // shadow on either side then reads the same completed pile count.
    on: {
      taking: (x, me) => { me.grow('n', 1); },
      pile: ({ s }, me) => { if (n(me) > 0 && n(me) % 5 === 0) s.xmult(5); },
    },
    now: me => { const left = 5 - (n(me) % 5); return left === 1 ? '{next pile}' : `in {${left} piles}`; },
  },
  nut: {
    init: () => ({ n: 0 }),
    on: { won: ({ cards }, me) => { const k = cards.filter(c => c.owner !== 0).length; if (k) me.grow('n', 0.02 * k); }, pile: ({ s }, me) => { s.xmult(x1(n(me))); } },
    now: me => times(1 + n(me)),
  },
  isis: { on: { settle: ({ run, won, t }, me) => {
    const best = won && [...t.won$].sort((a, b) => worth(b) - worth(a))[0];
    if (best) { run.addCard({ ...best, up: run.anyMaterial() }); me.say('Gathered a card'); }
  } } },
};

export { isSuit };
