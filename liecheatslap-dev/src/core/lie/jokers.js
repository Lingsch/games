import { isTrue } from './claims.js';
import { cappedIncome } from '../effects.js';
import { rankPair } from './reads.js';
// What every Lie joker does. Names and wording are in src/content/lie.js; this follows that wording.
// See src/core/effects.js for how a joker is put together.
import { rankOf, isCourt, SUITS } from '../cards.js';
import { stepOf } from './table.js';

// --- small helpers
const pile = f => ({ on: { pile: (x, me) => f(x.s, x.t, me) } });
const read = (id, f) => ({ on: { pile: ({ s }) => { if (s.has(id)) f(s); } } });
const perCard = (test, f) => ({ on: { card: x => { if (test(x.card, x.s)) f(x.s, x); } } });
const again = (test, n = 1) => ({ on: { again: x => { if (test(x.card, x)) x.s.again(n); } } });
const mods = m => ({ mods: m });
const use = (uses, run, ready) => ({ use: { uses, run, ...(ready ? { ready } : null) } });
const bends = flag => mods({ bend: v => ({ ...v, [flag]: true }) });
const n = me => me.st.n || 0;
const x1 = v => Math.round((1 + v) * 1000) / 1000;
const plus = (v, what) => `{+${Math.round(v * 100) / 100} ${what}}`;
const times = v => `{x${Math.round(v * 100) / 100} Boost}`;
const grows = (moment, by, use, words) => ({ init: () => ({ n: 0 }), on: { [moment]: (x, me) => { me.grow('n', by); me.say(words(n(me))); }, pile: ({ s }, me) => { use(s, n(me)); } }, now: me => words(n(me)) });
const you = t => t.you.hand.length;

const rack = combos => x1(0.2 * Math.min(6, Object.values(combos).filter(c => c.level >= 2).length));

// The current play is credited for practice only after scoring finishes.
const spindle = (t, reads = []) => {
  const kinds = new Set([...Object.keys(t.s.stats.combos), ...reads.map(r => r.id)]);
  return x1(0.15 * Math.min(10, kinds.size));
};

export const JOKER_LOGIC = {
  bean_counter: pile((s,t) => {
    if (s.how !== 'catch') return;
    const hand = t.you.hand.filter(c => !t.s.blind.includes(c.id) && isTrue(c,s.play.claim));
    if (hand.length) s.mult(2 * Math.min(3,hand.length));
  }),
  // --- plain and suits
  stray_dog: pile(s => s.mult(4)),
  limestone_block: pile(s => s.chips(30)),
  heart_scarab: perCard((c, s) => s.suit(c, 'H'), s => s.mult(3)),
  bright_faience: perCard((c, s) => s.suit(c, 'D'), s => s.mult(3)),
  digging_stick: perCard((c, s) => s.suit(c, 'S'), s => s.mult(3)),
  lotus_pond: perCard((c, s) => s.suit(c, 'C'), s => s.mult(3)),

  calf_yoke: pile(s => { if (s.how === 'play' && rankPair(s.played)) s.mult(16); }),
  pitchfork: pile(s => { if ((s.how === 'catch' || s.how === 'bait') && s.size >= 6) s.chips(55); }),

  // --- reads
  plain_speaker: read('truth', s => s.mult(12)),
  twin_sisters: read('twin', s => s.mult(15)),
  whole_loaf: read('whole', s => s.chips(100)),
  watered_beer: read('half', s => s.mult(12)),
  white_linen: read('white', s => s.chips(50)),
  bold_painter: read('bold', s => s.mult(9)),
  guard_goose: read('catch', s => s.mult(8)),
  baited_hook: read('bait', s => s.mult(15)),
  fish_story: read('whopper', s => s.xmult(2)),
  the_weaver: read('web', s => s.xmult(2)),
  sealed_ledger: read('proof', s => s.xmult(2)),
  final_breath: { on: { settle: ({ t, pay }) => { pay(t.left === 0 ? 8 : t.left <= 5 ? 5 : 3); } } },

  // --- suspicion
  straight_face: mods({ susRise: v => v * 0.5 }),
  kind_eyes: { on: { start: ({ t }) => t.calm() } },
  nervous_laugh: { ...pile((s, t) => s.mult(3 * t.mood())), now: (me, x) => (x.t && !x.t.has('blackout') ? plus(3 * x.t.mood(), 'Boost') : null) },
  loud_mouth: { ...pile(s => s.mult(6)), mods: { callChance: v => v * 1.35 } },
  quiet_room: mods({ callChance: v => v * 0.75 }),
  burnt_incense: { on: { baited: ({ t }) => t.calm() } },
  infamous: { ...pile(s => s.xmult(1.75)), mods: { susFall: 0 } },
  old_reputation: pile((s, t) => { if (s.lie && t.inPlay.some(p => stepOf(p.sus) === 3)) s.xmult(3); }),

  // --- getting away with it
  silver_tongue: { on: { sealed: ({ t, play }) => play.lie && t.s.told.lies === 1 } },
  clay_seal: use(1, ({ t }) => t.seal(), ({ t }) => t.s.phase === 'turn' && !t.s.sealed),
  scapegoat: mods({ scapegoat: true }),
  sworn_witness: { on: { shield: ({ t }, me) => { if (t.s.once[me.key]) return false; t.s.once[me.key] = true; me.say('Sworn'); return true; } } },
  loose_floor_stone: { on: { swallow: ({ t }, me) => { if (t.s.once[me.key]) return false; t.s.once[me.key] = true; me.say('Gone'); return true; } } },
  bribe_purse: use(1, ({ t }, me) => { t.addGold(-2, 'bribe', me); t.takeBack(2); }, ({ t }) => t.s.phase === 'called' && t.s.call.seat === 0 && t.s.gold >= 2),
  swift_sandals: use(2, ({ t }) => t.skipTurn(0), ({ t }) => t.s.phase === 'turn' && t.s.turn === 0),
  loud_relative: mods({ mayCall: (v, { t, p }) => (t.inPlay.length > 1 && t.fullest() === p ? false : v) }),

  // --- knowing things
  crack_in_the_wall: mods({ see: v => v + 2 }),
  careful_count: { ...pile(s => s.mult(3)), mods: { counts: true } },
  truth_feather: use(2, ({ t }) => t.learn(), ({ t }) => t.canLearn()),
  mirror_behind_them: use(1, ({ t }) => t.showHands(5000)),
  palm_reader: mods({ tellSlips: 0 }),

  // --- gold
  crocodile_tears: cappedIncome('caught', 2, 2),
  fine_collector: { on: { catch: ({ t }, me) => { t.addGold(1, 'joker', me); me.say('+1 gold'); } } },
  night_porter: { on: { settle: ({ pay }) => pay(4) } },
  borrowed_rings: mods({ debt: v => v + 20 }),
  honest_merchant: pile((s, t) => { if (s.truth && t.s.stats.truthsPassed + t.s.stats.baits <= 3) s.gold(1); }),
  gold_tooth: { ...pile((s, t) => s.mult(Math.max(0, Math.floor(t.s.gold / 3)))), now: (me, x) => plus(Math.max(0, Math.floor(x.gold / 3)), 'Boost') },
  buried_savings: mods({ interestRate: v => v + 1 }),

  // --- streaks and balance
  forked_tongue: { ...pile((s, t) => s.mult(4 * t.s.streak.lies)), now: (me, x) => (x.t ? plus(4 * x.t.s.streak.lies, 'Boost') : null) },
  temple_oath: { ...pile((s, t) => s.chips(20 * t.s.streak.truths)), now: (me, x) => (x.t ? plus(20 * x.t.s.streak.truths, 'Base') : null) },
  two_faced: pile(s => { if (s.own && s.play.switched) s.xmult(1.75); }),
  balanced_heart: pile((s, t) => {
    const { truths, lies } = t.s.told;
    if (!truths || !lies) return;
    if (truths === lies) s.xmult(3);
    else if (Math.abs(truths - lies) === 1) s.xmult(1.5);
  }),
  first_impression: pile((s, t) => { if (s.own && t.s.stats.plays === 1) s.mult(20); }),
  clean_record: {
    init: () => ({ n: 0 }),
    on: {
      settle: ({ t }, me) => { if (!t.stats.caught) { me.grow('n', 0.2); me.say(times(1 + n(me))); } },
      pile: ({ s }, me) => { s.xmult(x1(n(me))); },
    },
    now: me => times(1 + n(me)),
  },

  // --- the pile
  kindling: pile(s => s.mult(2 * s.before)),
  cold_hands: pile(s => { if (s.size <= 3) s.mult(8); }),
  tall_stack: pile(s => { if (s.size >= 10) s.xmult(2); }),
  hungry_goat: {
    on: {
      lap: ({ t }, me) => { if (t.s.pile.length) { t.vanish(null, [t.s.pile[0].card], 'pile', 'goat'); t.s.eaten++; me.say(plus(4 * t.s.eaten, 'Boost')); } },
      pile: ({ s, t }) => { s.mult(4 * t.s.eaten); },
    },
    now: (me, x) => (x.t ? plus(4 * x.t.s.eaten, 'Boost') : null),
  },

  // --- your hand
  light_pack: { ...pile((s,t) => { if (you(t) <= 9) s.chips(12); }), mods: { dealt: v => v - 3 } },
  deep_sleeves: { ...pile(s => s.mult(4)), mods: { dealt: v => v + 3 } },
  sleight_of_hand: use(1, ({ t }) => t.swap(3), ({ t }) => t.s.phase === 'turn' && t.s.turn === 0 && t.s.well.length > 0),
  card_up_the_sleeve: { on: { pile: ({ s }) => { if (s.truth) s.mult(4); }, start: ({ t }) => t.addCards([{ rank: 0, suit: null }]) } },
  extra_finger: { ...pile(s => { if (s.played.length >= 3) s.mult(2 * s.played.length); }), mods: { maxCards: v => v + 2 } },
  thin_excuse: pile((s, t) => { if (you(t) <= 6) s.mult(18); }),
  last_cards: pile((s, t) => { if (you(t) <= 5) s.xmult(2.5); }),
  overloaded_donkey: pile((s, t) => { if (you(t) >= 18) s.xmult(2.5); }),

  // --- their hands
  heavy_bag: { on: { pile: ({ s }) => { if (s.how === 'catch' || s.how === 'bait') s.chips(40); }, took: ({ t, seat }) => { if (seat) t.draw(seat, 2); } } },
  doorstop: { on: { dying: ({ t, p }, me) => { if (t.s.once[me.key] || !t.s.well.length) return false; t.s.once[me.key] = true; me.say('Not yet'); t.draw(p.seat, 4); return true; } } },
  sore_loser: { on: { took: ({ t, seat, p }) => { if (seat) p.noCall = t.s.plays + t.people.length; } } },
  crowd_pleaser: { ...pile((s, t) => s.mult(3 * t.inPlay.length)), now: (me, x) => (x.t ? plus(3 * x.t.inPlay.length, 'Boost') : null) },
  street_argument: grows('argue', 6, (s, v) => s.chips(v), v => plus(v, 'Base')),
  false_friend: { on: { shares: () => true } },

  // --- what you play
  small_talk: perCard(c => rankOf(c) >= 1 && rankOf(c) <= 5, s => s.mult(3)),
  name_dropper: perCard(isCourt, s => s.chips(25)),
  odd_one_out: pile(s => { if (s.played.length === 1 || s.played.length === 3) s.mult(7); }),
  pair_of_oxen: pile(s => { if (s.played.length === 2 || s.played.length === 4) s.chips(50); }),
  one_voice: pile(s => { if (s.played.length >= 2 && SUITS.some(k => s.played.every(c => s.suit(c, k)))) s.xmult(2); }),
  bald_faced: pile(s => { if (s.lie && s.cards.every(isCourt)) s.xmult(2.5); }),

  // --- scoring again
  stammer: again((c, { s }) => c === s.played[0], 2),
  choir_of_frogs: again(isCourt),
  old_witness: again((c, { s }) => s.how === 'catch'),
  repeated_oath: again((c, { s }) => s.falses.includes(c)),

  // --- things that grow or fade
  salted_wound: grows('caught', 4, (s, v) => s.chips(v), v => plus(v, 'Base')),
  practiced_liar: { init: () => ({ n: 0 }), on: { passing: ({ play }, me) => { if (play.lie) me.grow('n', 1); }, pile: ({ s }, me) => { s.mult(n(me)); } }, now: me => plus(n(me), 'Boost') },
  fishing_cat: grows('bait', 8, (s, v) => s.chips(v), v => plus(v, 'Base')),
  old_magistrate: grows('catch', 0.05, (s, v) => s.xmult(x1(v)), v => times(1 + v)),
  temple_dues: grows('god', 0.1, (s, v) => s.xmult(x1(v)), v => times(1 + v)),
  candle_end: { init: () => ({ n: 80 }), on: { pile: ({ s }, me) => { s.chips(n(me)); }, passed: (x, me) => { me.grow('n', -4); if (n(me) <= 0) me.die(); } }, now: me => plus(n(me), 'Base') },
  fresh_bread: { init: () => ({ n: 12 }), on: { start: (x, me) => { me.grow('n', 12 - n(me)); }, lap: (x, me) => { me.grow('n', -Math.min(2, n(me))); }, pile: ({ s }, me) => { s.mult(n(me)); } }, now: me => plus(n(me), 'Boost') },

  // --- chance
  cheap_perfume: pile((s, t) => { const v = t.rng.int(13); if (v) s.mult(v); else s.note('+0 Boost'); }),
  throwing_sticks: pile((s, t) => { if (t.odds(1, 3)) s.mult(18); }),

  // --- bending the truth
  court_gossip: bends('court'),
  loose_count: bends('loose'),
  close_enough: bends('near'),
  fine_print: bends('fine'),

  // --- table tricks and late market offers
  scarlet_ink: perCard((c, s) => c.mark && s.played.includes(c), s => s.mult(8)),
  reed_case: { on: { catch: ({ t }, me) => {
    if (!t.s.once[me.key] && t.makeItem('spell')) { t.s.once[me.key] = true; me.say('Spell'); }
  } } },
  short_memory: {
    on: {
      pile: ({ s, t }, me) => { if (s.own && s.play.n === t.s.once[me.key]) s.chips(60); },
      settled: ({ t, maker }, me) => { if (maker === 0) t.s.once[me.key] = t.s.play.n; },
    },
  },
  ox_cart: again((c, { s }) => c.mark && (s.how === 'catch' || s.how === 'bait'), 2),
  linen_bond: { on: { sealed: ({ t, play }, me) => {
    if (!play.lie || t.s.once[me.key] || !t.s.pile.slice(-play.n).some(e => e.card.mark)) return false;
    t.s.once[me.key] = true; me.say('Sealed'); return true;
  } } },
  milk_jar: { on: { sell: ({ run, kind }, me) => {
    const shop = run.s.shop;
    if (kind !== 'joker' || !shop || shop.milk?.includes(me.key) || !run.addItem('god')) return;
    (shop.milk ||= []).push(me.key); me.say('Tractor Card');
  } } },
  oil_wick: {
    init: () => ({ n: 3 }),
    mods: { heatMult: v => v * 4 },
    on: { settle: (x, me) => { if (me.grow('n', -1) <= 0) me.die(); } },
    now: me => n(me) === 1 ? '{1 round left}' : '{' + n(me) + ' rounds left}',
  },
  brass_bell: {
    ...use(1, ({ t }, me) => { t.s.once[me.key] = true; me.say('Call coming'); }, ({ t }) => t.s.phase === 'turn' && t.s.turn === 0 && !t.openPlay() && !t.s.sealed),
    on: { forces: ({ t, who, worst }, me) => {
      if (t.s.once[me.key] && !who.p) { who.p = worst; delete t.s.once[me.key]; }
    } },
  },
  river_delta: pile(s => { if (s.played.length >= 2 && new Set(s.played.map(c => c.up === 'basalt' ? null : c.suit).filter(Boolean)).size === s.played.length) s.xmult(2); }),
  empty_net: pile((s, t) => { if (s.how === 'catch' && !t.you.hand.some(c => t.trueFor(0, c, s.play.claim))) s.xmult(2.5); }),
  gamblers_teeth: { ...pile((s, t) => { if (s.lie && t.risky(s.play)) s.xmult(2.25); }), mods: { susRise: v => v * 1.5 } },
  scroll_rack: { ...pile((s, t) => s.xmult(rack(t.s.combos))), now: (me, { run }) => times(rack(run.s.combos)) },

  // --- copies
  mimic_ibis: { copies: 'right' },
  old_echo: { copies: 'first' },

  // --- legends
  barnstormer: pile(s => { if (s.how === 'catch' || s.how === 'bait') s.xmult(3); }),
  blue_ox: { on: {
    // A voided card never reaches this hook. Repeats and copies share the set.
    card: ({ s, card }) => { if (card.suit && card.up !== 'basalt') (s.oxSuits ||= new Set()).add(card.suit); },
    pile: ({ s }) => {
      if (s.oxSuits?.size === 4) s.xmult(2.5);
      else if (s.oxSuits?.size === 3) s.mult(10);
    },
  } },
  wool_spinner: {
    ...pile((s,t) => s.xmult(spindle(t, s.combos))),
    now: (me, { t }) => times(t ? spindle(t) : 1),
  },
  silo_king: pile((s,t) => {
    if ((s.how === 'catch' || s.how === 'bait') && t.s.stats.catches + t.s.stats.baits === 1) s.xmult(6).gold(3);
  }),
  molly_mule: { on: { passed: ({ t, play }, me) => {
    if (play.lie && !play.sealed && !t.s.sealed) { t.seal(); me.say('Sealed'); }
  } } },
  maat: pile(s => { if (s.truth) s.xmult(3); }),
  set: pile(s => { if (s.lie) s.xmult(3); }),
  anubis: { on: { rivalPlayed: ({ t }, me) => { if (t.learn()) me.say('Weighed'); } } },
  apep: {
    init: () => ({ n: 0 }),
    on: {
      // Only one effect can claim the pile. Give each physical Apep its
      // growth once, even when a copy would have claimed it first.
      swallow: (x, me) => {
        if (me.copy) return false;
        x.t.fx.fire('feedApep', x);
        return true;
      },
      feedApep: ({ cards }, me) => {
        if (me.copy) return;
        me.grow('n', 0.02 * cards.length);
        me.say(times(1 + n(me)));
      },
      pile: ({ s }, me) => { s.xmult(x1(n(me))); },
    },
    now: me => times(1 + n(me)),
  },
  medjed: { on: { sealed: ({ t }) => you(t) > 0 && you(t) % 2 === 0 } },               // holding none is not holding an even number
};
