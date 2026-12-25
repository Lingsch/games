// The Lie game: content from src/content plus the logic in this folder, in the shape the shared run layer expects.
import { lapRules } from '../pressure.js';
import * as TEXT from '../../content/lie.js';
import * as SHARED from '../../content/shared.js';
import * as FARM from '../../content/farm.js';
import { byId, nameOf, textOf } from '../words.js';
import { worth, isCourt, rankOf } from '../cards.js';
import { READS } from './reads.js';
import { EASY } from './claims.js';
import { DECKS, deckCards } from './decks.js';
import { HEARTS, levelRules } from './levels.js';
import { RIVALS, GATEKEEPERS, chairs } from './rivals.js';
import { JOKER_LOGIC } from './jokers.js';
import { KEEPER_LOGIC } from './gatekeepers.js';
import { JOKER_GOALS } from './unlocks.js';
import { Table } from './table.js';

// Reads that can never come up when you play this few or this many cards
const possible = (run, id) => {
  const own = DECKS[run.s.deck], deck = { ...EASY[own.claim], ...own }, max = (deck.max || 4) + (run.s.jokers.some(j => j.id === 'extra_finger') ? 2 : 0), min = deck.min || 1;
  if (id === 'truth' || id === 'white') return min < 2;
  if (id === 'twin' || id === 'half' || id === 'bold') return max >= 2;
  if (id === 'cuckoo') {
    if (max < 2) return false;
    const ranks = run.s.cards.map(rankOf).filter(n => n > 0);
    return ranks.length > new Set(ranks).size;
  }
  if (id === 'whopper') return max >= 3;
  if (id === 'proof') { const n = {}; for (const c of run.s.cards) n[c.rank] = (n[c.rank] || 0) + 1; return !!EASY[own.claim] || Object.values(n).some(k => k >= 3); }
  if (id === 'whole') return max >= 3 && (run.s.deck !== 'pairs' || run.s.cards.length > 30);
  return true;
};
const NEEDS = {
  calf_yoke: { read: 'cuckoo' },
  fine_print: { read: 'half' }, river_delta: { read: 'twin' },
  heart_scarab: { suit: 'H' }, bright_faience: { suit: 'D' }, digging_stick: { suit: 'S' }, lotus_pond: { suit: 'C' },
  plain_speaker: { read: 'truth' }, twin_sisters: { read: 'twin' }, whole_loaf: { read: 'whole' }, watered_beer: { read: 'half' }, white_linen: { read: 'white' }, bold_painter: { read: 'bold' }, fish_story: { read: 'whopper' },
  name_dropper: { court: true }, choir_of_frogs: { court: true }, bald_faced: { court: true }, small_talk: { low: true }, pair_of_oxen: { read: 'twin' }, one_voice: { read: 'twin' }, loose_count: { read: 'twin' }, sealed_ledger: { read: 'proof' },
};
const RANKED = ['court_gossip', 'close_enough', 'careful_count'];                    // no use when suits or colors are claimed
const CROWD = ['loud_relative', 'false_friend', 'street_argument'];                 // no use with a single rival
const COUNTING = [undefined, 'skips'];                                              // decks where the count goes from rank to rank

export const LIE = {
  id: 'lie', name: 'Lie',
  hearts: HEARTS, decks: DECKS, combos: READS, startCombos: [], extraCombos: [],
  rivals: RIVALS, gatekeepers: GATEKEEPERS,
  jokers: byId(TEXT.JOKERS.map(j => ({ ...j, ...(JOKER_GOALS[j.id] || null) }))), gods: byId(TEXT.GODS),
  spells: byId([...FARM.SPELLS, ...TEXT.SPELLS]), curses: byId(FARM.CURSES),
  amulets: byId([...FARM.AMULETS, ...TEXT.AMULETS]), omens: byId(FARM.OMENS), jars: byId(SHARED.bundles('lie')),
  materials: byId(FARM.MATERIALS), cartouches: byId(FARM.CARTOUCHES), finishes: byId(FARM.FINISHES),
  levelRules, Table, jokerLogic: JOKER_LOGIC, keeperLogic: KEEPER_LOGIC, bestScore: 'playScore',

  name(kind, id) { return nameOf(LIE, kind, id); },
  text(kind, id, run) { return textOf(LIE, kind, id, run); },

  // Bets of the first table at gates 1 to 8 with one rival. The second is half as much again, the gatekeeper double.
  bets: [600, 1900, 3800, 6300, 10000, 16000, 25500, 40000],
  // Price the whole gate for its expected crowd. A randomly empty chair must not
  // flatten the next bet. Extra chairs add to the crowd bonus, so charge linearly.
  tableBet(run, gate, round) {
    const s = run.s, rules = levelRules(s.heart, s.rules);
    const max = Math.max(2, Math.min(6, rules.rivals, Math.floor(s.cards.length / 7) - 1));
    const min = Math.min(max, rules.rivalsMin);
    let seats = min + (max - min) * Math.min(1, (gate - 1) / 5);
    // The Henhouse starts with six hens, but they can leave during the round.
    if (round === 2 && run.keeperAt(gate) === 'fortytwo') seats = Math.max(seats, 5);
    return 1 + 0.35 * (seats - 1);
  },
  tableSize(run, gate, round) {
    const s = run.s, rules = levelRules(s.heart, s.rules), classic = s.mode === 'classic', max = rules.rivals, min = rules.rivalsMin;
    const chair = round === 2 && !classic ? chairs(run.keeperAt(gate)) : null, far = Math.min(1, ((gate - 1) * 3 + round) / 14);
    let n = classic ? max : Math.min(max, min + Math.floor((max - min + 0.999) * far));
    if (n > min && !classic && round < 2 && run.stream('size', gate, round).chance(0.25)) n--;
    n = Math.min(n, Math.floor(s.cards.length / 7) - 1);                              // everybody has to be dealt in
    // The twins share a hand. Seat a third rival so there are still two opposing hands.
    return Math.max(n, chair ? Math.max(chair.length, 2 + chair.filter(p => p.shares != null).length) : 2);
  },

  sweepPay: run => run.levelOf('lastword'),       // gold for winning by emptying your hand: one for every level of Last Word
  startCards: deckCards,
  cardWorth: worth,
  trick: deck => DECKS[deck].trick[0] || null,
  levelIds(run) { return Object.keys(READS).filter(id => possible(run, id)); },
  godUseful(run, god) { return possible(run, god.combo); },
  combosToLearn: () => [],
  jokerFits(run, id) {
    const need = NEEDS[id], { cards, deck } = run.s, has = f => cards.some(f), claim = DECKS[deck].claim;
    if (id === 'blue_ox' && new Set(cards.filter(c => c.suit && c.up !== 'basalt').map(c => c.suit)).size < 3) return false;
    if (id === 'river_delta' && new Set(cards.filter(c => c.suit && c.up !== 'basalt').map(c => c.suit)).size < 2) return false;
    if (RANKED.includes(id) && ['suit', 'color', 'parity'].includes(claim)) return false;
    if (id === 'court_gossip' && new Set(cards.filter(isCourt).map(c => c.rank)).size < 2) return false;
    if (id === 'palm_reader' && DECKS[deck].trick.includes('silence')) return false;
    if (CROWD.includes(id) && LIE.levelRules(run.s.heart, run.s.rules).rivals < 2) return false;
    if (!need) return true;
    if (need.read && !possible(run, need.read)) return false;
    if (need.suit && !has(c => c.suit === need.suit)) return false;
    if (need.court && !has(isCourt)) return false;
    if (need.low && !has(c => c.rank >= 1 && c.rank <= 5)) return false;
    return true;
  },

  // Gatekeepers and amulets that would do nothing on this deck stay away from it
  keeperFits(run, id) {
    const deck = DECKS[run.s.deck], silent = deck.trick.includes('silence');
    if (id === 'farstrider') return COUNTING.includes(deck.claim) && run.s.deck !== 'faces';
    if (id === 'whiteteeth') return !silent;
    if (id === 'fortytwo') return run.s.cards.length >= 42;
    if (id === 'doorkeeper' || id === 'quiet') return deck.max !== 1;
    return true;
  },
  amuletFits: (run, id) => !['ear1', 'ear2'].includes(id) || !DECKS[run.s.deck].trick.includes('silence'),

  classicRules: o => ({ handSize: 52, miss: false, patience: 40, dawn: 20, race: false, lies: 0, toll: 0, rivalOut: 'end', rivals: (o.rules && o.rules.rivals) || 3 }),

  seat(run, offer) {
    const s = run.s, { gate, round } = offer, rng = run.stream('seats', gate, round), classic = s.mode === 'classic', n = LIE.tableSize(run, gate, round);
    const sits = offer.gatekeeper ? chairs(offer.gatekeeper) : null, rivals = [];
    if (sits) rivals.push(...sits); else if (offer.gatekeeper) rivals.push({ id: offer.gatekeeper, name: GATEKEEPERS[offer.gatekeeper].name });
    const people = Object.values(RIVALS).filter(p => p.gate <= gate || classic), last = s.offer ? s.offer.rivals.map(p => p.id) : [];
    while (rivals.length < n) {
      const free = people.filter(p => !rivals.some(r => r.id === p.id));
      const p = rng.weighted(free, q => (last.includes(q.id) ? 0.05 : 1) * (q.gate === gate ? 2.5 : 1 / (1 + 0.25 * (gate - q.gate))));
      rivals.push({ id: p.id, name: p.name });
    }
    const t = { rivals: rivals.map((r, i) => ({ seat: i + 1, cards: null, ...r })) };
    // look at how claims will go without dealing anything
    const probe = Table.start({ ...LIE.setup(run, { ...offer, ...t }), jokers: [], items: [], amulets: [] });
    return { ...t, rule: probe.rule() };
  },

  setup(run, offer) {
    const s = run.s;
    return {
      seed: `${s.seed}/${offer.gate}/${offer.round}`, deck: s.deck, heart: s.heart, gate: offer.gate, round: offer.round, gatekeeper: offer.gatekeeper, rules: s.mode === 'run' ? { ...s.rules, ...lapRules(s, offer.gate), killMult: 2, learnClaims: offer.gate >= 4 } : s.rules, bet: offer.bet, gold: s.gold,
      cards: s.cards, jokers: s.jokers, combos: s.combos, amulets: s.amulets, items: s.items, itemRoom: run.itemRoom(), used: s.used, short: s.thin, rivals: offer.rivals, prefix: `g${offer.gate}${offer.round}-`,
    };
  },
  makeTable(run, offer) { return Table.start(LIE.setup(run, offer), t => { t.stock = (kind, id) => run.make(kind, id); }); },

  sealsAtEnd(run, r, pay) {
    const held = new Set(r.held);
    for (const c of run.s.cards) {
      if (c.seal === 'gold' && !held.has(c.id)) pay('cartouche', 2, { card: c.id });
      if (c.seal === 'blue' && held.has(c.id)) { const god = Object.values(LIE.gods).find(g => g.combo === run.mostUsed()); if (god) run.addItem('god', god.id); }
    }
  },

  // Numbers that only unlock goals care about
  feats(run, r, a) {
    const up = k => { a[k] = (a[k] || 0) + 1; }, best = (k, n) => { a.best[k] = Math.max(a.best[k] || 0, n); }, st = r.stats;
    best('catches', st.catches); best('pileTaken', st.pileTaken || 0); best('jokers', run.s.jokers.length);
    const lastGate = run.s.gate === run.s.gates && !run.s.endless;
    if (lastGate) run.s.caughtLast = (run.s.caughtLast || 0) + st.caught;
    if (!r.won) { if (r.why === 'out') up('outlasted'); return; }
    if (r.why === 'empty') up('emptied');
    if (st.plays && !st.faces) up('plainRounds');
    if (st.plays && !st.lies) up('honestRounds');
    if (st.plays && st.most === 1) up('singleRounds');
    if (r.left >= 15) up('heavyWins');
    if (r.keeper && !st.caught) up('cleanKeepers');
    if (r.keeper && lastGate && !run.s.caughtLast) up('cleanLastGate');
  },
};
