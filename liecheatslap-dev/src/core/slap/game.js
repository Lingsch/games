// The Slap game: content from src/content plus the logic in this folder, in the shape the shared run layer expects.
import { flipLimit, revised, currentCurve, modern } from '../pressure.js';
import * as TEXT from '../../content/slap.js';
import * as SHARED from '../../content/shared.js';
import { byId, nameOf, textOf } from '../words.js';
import { worth, isCourt, isRed, isBlack, isHigh, isSuit, rankOf, SUITS, countOf } from '../cards.js';
import { COMBOS, START_COMBOS, EXTRA_COMBOS } from './combos.js';
import { DECKS, deckCards } from './decks.js';
import { HEARTS, levelRules } from './levels.js';
import { RIVALS, GATEKEEPERS } from './rivals.js';
import { makeRule, describeRule, fits, SECRETS } from './rule.js';
import { JOKER_LOGIC } from './jokers.js';
import { KEEPER_LOGIC } from './gatekeepers.js';
import { JOKER_GOALS } from './unlocks.js';
import { Table } from './table.js';

// What a joker needs from the deck to be any use. Jokers that could never work are not offered.
const NEEDS = {
  carnelian_bead: { suit: 'H' }, gold_ring: { suit: 'D' }, obsidian_flake: { suit: 'S' }, papyrus_stem: { suit: 'C' },
  twin_fish: { combo: 'double' }, barley_loaf: { combo: 'sandwich' }, tally_stick: { combo: 'ten' }, coiled_asp: { combo: 'topbottom' },
  wedding_cup: { combo: 'marriage' }, capsized_boat: { combo: 'sixnine' }, stone_stair: { combo: 'run' },
  wide_net: { combo: 'sandwich', free: true }, broken_stair: { combo: 'run', free: true }, crooked_sum: { combo: 'ten', free: true }, palace_gossip: { combo: 'marriage', free: true },
  carved_triad: { free: true, learn: ['triple', 'four'], faces: true }, flood_marker: { free: true, learn: ['flush'] }, hand_mirror: { free: true, learn: ['mirror'] }, moon_calendar: { free: true, learn: ['fifteen', 'twentyone'] },
  spear_bearer: { high: true }, war_chariot: { high: true }, barred_gate: { high: true, chances: 2 }, side_door: { high: true }, hostage_taker: { high: true },
  young_soldier: { rank: 11 }, lady_of_the_house: { rank: 12 }, old_king: { rank: 13 }, first_stone: { rank: 1 },
  mirror_lake: { court: true }, face_thief: { court: true }, court_jeweler: { court: true },
  small_drum: { low: [2, 5] }, river_stones: { low: [1, 5] }, scribes_palette: { low: [6, 10] },
  black_land: { color: 'black' }, red_land: { color: 'red' }, balanced_scales: { color: 'both' }, four_corners: { suits: 4 },
};

// A new permanent card should not turn an almost impossible effect into
// ordinary stock. Look at the current deck, including any rival packs.
const supply = s => s.shared ? s.cards : s.cards.concat(deckCards(s.deck));
function shortens(s, c) {
  if (!isHigh(c)) return false;
  if (DECKS[s.deck].rule?.includes('flipped')) return c.rank !== 1;
  return levelRules(s.heart,s.rules).chances[c.rank] > 1;
}
function makesTen(cards, crooked, onlyBent) {
  const ranks = new Set();
  for (const c of cards) {
    const r = rankOf(c);
    if (!(r>=1 && r<=9)) continue;
    if ((!onlyBent && ranks.has(10-r)) || (crooked && (ranks.has(9-r) || ranks.has(11-r)))) return true;
    ranks.add(r);
  }
  return false;
}

const KEEPS_DECK = ['embalmer', 'grave_digger', 'isis'];              // all they do is change your deck

const maxRivals = (rules, cards) => Math.max(1, Math.min(6, rules.rivals, rules.shared ? cards.length - 1 : 6));

// Separate rivals can bring back ranks removed from the player's own stack.
// Palace Gossip needs a new pairing. Wedding Cup also pays on ordinary marriages.
function canMarry({ deck, cards, shared, jokers }, gossipOnly) {
  const faces = (shared ? cards : cards.concat(deckCards(deck))).filter(isCourt);
  const rules = DECKS[deck].rule || [];
  const mixed = rules.includes('opposites');
  const pair = (lo, hi) => faces.some(a => a.rank === lo && faces.some(b => b.rank === hi &&
    (!mixed || (isRed(a) && isBlack(b)) || (isBlack(a) && isRed(b)))));
  if (!gossipOnly && pair(12, 13)) return true;
  if (!gossipOnly && !jokers.some(j => j.id === 'palace_gossip')) return false;
  return pair(11, 12) || (!rules.includes('evens') && pair(11, 13));
}

// Triples and Fours count face cards in a row, so they make no sense with none of them, or with little else
const someFaces = run => { const f = run.s.cards.filter(isCourt).length / Math.max(1, run.s.cards.length); return f > 0 && f < 0.4; };
// A Pyramid needs two distinct outer cards. Their sum always exceeds each
// one, so a matching center must already be a third physical card.
function canBuildPyramid(run) {
  const counts = Array(11).fill(0);
  for (const card of run.s.cards) {
    const value = countOf(card);
    if (value > 0) counts[value]++;
  }
  for (let a = 1; a <= 5; a++) {
    if (!counts[a]) continue;
    for (let b = a; a + b <= 10; b++) {
      if (counts[b] >= (a === b ? 2 : 1) && counts[a + b]) return true;
    }
  }
  return false;
}
const baseOf = deck => { const r = DECKS[deck].rule || []; return r.includes('shifting') || r.includes('hidden') ? 'any' : r.includes('climb') || r.includes('fall') || r.includes('steps') ? 'climb' : r.includes('suits') ? 'suits' : r.includes('magic') ? 'magic' : 'combos'; };

export const SLAP = {
  id: 'slap',
  hearts: HEARTS, decks: DECKS, combos: COMBOS, startCombos: START_COMBOS, extraCombos: EXTRA_COMBOS,
  rivals: RIVALS, gatekeepers: GATEKEEPERS,
  jokers: byId(TEXT.JOKERS.map(j => ({ ...j, ...(JOKER_GOALS[j.id] || null) }))), gods: byId(TEXT.GODS),
  spells: byId([...SHARED.SPELLS, ...TEXT.SPELLS]), curses: byId(SHARED.CURSES),
  amulets: byId([...SHARED.AMULETS, ...TEXT.AMULETS]), omens: byId(SHARED.OMENS), jars: byId(SHARED.bundles('slap')),
  materials: byId(SHARED.MATERIALS), cartouches: byId(SHARED.CARTOUCHES), finishes: byId(SHARED.FINISHES),
  levelRules, Table, jokerLogic: JOKER_LOGIC, keeperLogic: KEEPER_LOGIC, bestScore: 'pileScore',

  name(kind, id) { return nameOf(SLAP, kind, id); },
  text(kind, id, run) { return textOf(SLAP, kind, id, run); },

  // Bets of the first table at gates 1 to 8. The second is half as much again, the gatekeeper double.
  // From gate four on, each base bet is at least 80% higher than its counterpart
  // a gate earlier. Even a normal gatekeeper after Geb asks for a step up.
  bets: [1400, 3400, 6400, 12000, 22000, 42000, 80000, 150000],

  // Price shorter runs for the number of scoring piles available before a
  // sweep. Tie the adjustment to the starting deck, never to shop edits.
  tableBet(run, gate) {
    const s = run.s;
    if (s.mode !== 'run') return 1;
    const stake = [0.55, 0.65, 0.68, 0.76, 0.85, 0.95, 1, 1][s.heart - 1];
    const short = s.rules.shared && ['pairs', 'red', 'black', 'low', 'high'].includes(s.deck);
    return (short ? 0.50 : 1) * (gate === 1 ? 1 : gate === 2 ? (1 + 3 * stake) / 4 : stake);
  },

  sweepPay: () => 3,                                    // gold for winning by taking every card
  startCards: deckCards,
  cardWorth: worth,
  trick: deck => DECKS[deck].trick || null,

  // Which combos can score, and so be raised, in this run
  levelIds(run) {
    const base = baseOf(run.s.deck), known = run.s.known.filter(id => !COMBOS[id].level);
    const list = base === 'climb' ? ['run'] : base === 'suits' ? ['flush'] : base === 'magic' ? ['ten'] : base === 'any' ? [...new Set([...known, 'flush'])] : known;
    return [...list, ...(run.s.deck === 'nofaces' ? [] : ['challenge'])];
  },
  godUseful(run, god) { return SLAP.levelIds(run).includes(god.combo); },
  combosToLearn(run) {
    if (!['combos', 'any'].includes(baseOf(run.s.deck))) return [];
    return EXTRA_COMBOS.filter(id => !run.s.known.includes(id)
      && (!['triple', 'four'].includes(id) || someFaces(run))
      && (id !== 'pyramid' || canBuildPyramid(run)));
  },
  // Gatekeepers that would do nothing on this deck stay away from it
  keeperFits(run, id) {
    const { deck } = run.s;
    if (id === 'sobek') return ['combos', 'any'].includes(baseOf(deck));                       // lives for Doubles
    if (id === 'khnum') return deck !== 'nofaces';
    if (id === 'wepwawet') return deck !== 'nofaces' && deck !== 'jacks';                      // nothing to answer, or only one chance anyway
    return true;
  },
  amuletFits(run, id) {
    if (id === 'reed1') return run.s.cards.some(c => c.up !== 'basalt' && (c.rank === 1 || c.rank > 10));
    if (id === 'shell1') {
      const r = levelRules(run.s.heart, run.s.rules);
      return r.burn > 1 || r.burnGrow > 0;
    }
    return true;
  },
  // A shared table deals the run's deck, so the market can change it too.
  ownDeck: run => run.s.mode !== 'classic',
  jokerWeight(run,id) {
    const need = NEEDS[id], s = run.s;
    if (!need?.high && !need?.rank && !need?.court && !need?.suit && id!=='royal_census') return 1;
    const cards = supply(s), n = cards.length;
    if (need?.high) {
      // A challenge needs a starter and generally a non-challenge answer.
      // End-of-stack wins can still occur in an all-high game.
      const high = cards.filter(isHigh).length;
      const starts = need.chances ? cards.filter(c=>shortens(s,c)).length : high;
      const thin = Math.min(starts, n-high);
      if (thin<=1 || thin/n<.045) return .025;
      if (thin/n<.08) return .12;
      return thin/n<.12 ? .45 : 1;
    }
    const supports = need?.rank ? c=>rankOf(c)===need.rank :
      need?.suit ? c=>isSuit(c,need.suit,s.jokers.some(j=>j.id==='smudged_ink')) :
      need?.court ? isCourt : isHigh;
    const count = cards.filter(supports).length;
    if (count===1 || count/n<.025) return .06;
    return count/n<.045 ? .35 : 1;
  },
  jokerFits(run, id) {
    const need = NEEDS[id], { deck } = run.s, cards = run.s.cards;
    if (id === 'royal_census') return supply(run.s).some(isHigh);
    if (KEEPS_DECK.includes(id) && !SLAP.ownDeck(run)) return false;
    if (id === 'second_heart') return levelRules(run.s.heart, run.s.rules).comebacks >= 0;
    if (id === 'empty_chairs') {
      // The final knockout ends a sweep before a later pile can benefit.
      // Returning rivals only count once they are actually out.
      const rules = levelRules(run.s.heart, run.s.rules);
      return !rules.sweep || maxRivals(rules, cards) >= 2;
    }
    if (!need) return true;
    const available = supply(run.s), has = f => available.some(f);
    const base = baseOf(deck), free = base === 'combos' || base === 'any';
    if (need.free && !free) return false;
    if (need.combo && !(free || (need.combo === 'run' && base === 'climb'))) return false;
    if (need.combo === 'marriage') return canMarry(run.s, id === 'palace_gossip');
    if (need.combo === 'sixnine' && !(has(c => rankOf(c) === 6) && has(c => rankOf(c) === 9))) return false;
    if (need.combo === 'ten') {
      const bent = id==='crooked_sum';
      return makesTen(available,bent || run.s.jokers.some(j=>j.id==='crooked_sum'),bent);
    }
    if (need.learn && need.learn.every(x => run.s.known.includes(x))) return false;
    const smudged = run.s.jokers.some(j=>j.id==='smudged_ink');
    if (need.suit && !has(c => isSuit(c,need.suit,smudged))) return false;
    if (need.rank && !has(c => rankOf(c) === need.rank)) return false;
    if (need.high && !has(isHigh)) return false;
    if (need.high && !has(c=>!isHigh(c)) && !['spear_bearer','war_chariot'].includes(id)) return false;
    if (need.chances && !has(c => shortens(run.s,c))) return false;
    if (need.court && !has(isCourt)) return false;
    if (need.faces && !someFaces(run)) return false;
    if (need.low && !has(c => rankOf(c) >= need.low[0] && rankOf(c) <= need.low[1])) return false;
    const red = has(isRed), black = has(isBlack);
    if (need.color === 'red' && !red) return false;
    if (need.color === 'black' && !black) return false;
    if (need.color === 'both' && !(red && black)) return false;
    if (need.suits && SUITS.filter(suit=>has(c=>isSuit(c,suit,smudged))).length < need.suits) return false;
    return true;
  },

  classicRules: o => ({ shared: true, race: false, slaps: 0, piles: 0, rivals: (o.rules && o.rules.rivals) || 3 }),

  // Who sits down at a table, with how many cards, and the slap rule for the round
  seat(run, offer) {
    const s = run.s, { gate, round } = offer, rules = levelRules(s.heart, s.rules), rng = run.stream('seats', gate, round);
    // A trimmed shared deck must still put a card in every occupied seat.
    // Highly restricted patterns may have only one legal slap per trip
    // through the deck. Leave enough cards per seat to see that pattern.
    const restricted = modern(s) && rules.shared && s.mode === 'run' &&
      s.rules.rivals == null && s.rules.rivalsMin == null && (DECKS[s.deck].slow || 1) >= 1.5;
    const few = ['solitaire','suits','cursedsuits'].includes(s.deck);
    const max = Math.min(maxRivals(rules, s.cards), restricted ? (few ? 2 : 3) : 6);
    const min = Math.min(max, rules.rivalsMin || 1);
    const far = Math.min(1, ((gate - 1) * 3 + round) / 14);
    let n = s.mode === 'classic' ? max : Math.min(max, min + Math.floor((max - min + 0.999) * far));
    if (n > min && s.mode !== 'classic' && round < 2 && rng.chance(0.25)) n--;
    const ids = offer.gatekeeper ? [offer.gatekeeper] : [];
    const people = Object.values(RIVALS).filter(p => p.gate <= gate || s.mode === 'classic'), last = s.offer ? s.offer.rivals.map(p => p.id) : [];
    while (ids.length < n) {
      const free = people.filter(p => !ids.includes(p.id));
      ids.push(rng.weighted(free, p => (last.includes(p.id) ? 0.05 : 1) * (p.gate === gate ? 2.5 : 1 / (1 + 0.25 * (gate - p.gate)))).id);
    }
    const g = Math.min(1.3, (gate - 1) / 7);
    const size = [14 + 24 * g, 17 + 26 * g, 22 + 30 * g][round];
    const rivals = ids.map((id, i) => ({
      seat: i + 1, id, name: GATEKEEPERS[id] ? GATEKEEPERS[id].name : RIVALS[id].name,
      cards: rules.shared ? null : Math.min(60, Math.round(size * (i === 0 && offer.gatekeeper ? 1 : 0.92) / (1 + 0.16 * (n - 1)) * rng.range(0.93, 1.07))),
    }));
    let secret = null;
    if ((DECKS[s.deck].rule || []).includes('hidden')) secret = run.stream('secret', gate).pick(SECRETS.filter(x => fits(x, s.cards)));
    const rule = makeRule(DECKS[s.deck].rule || [], run.stream('rule', gate, round), s.cards, secret, round);
    return { rivals, slapRule: rule, rule: describeRule(rule) };
  },

  makeTable(run, offer) {
    const s = run.s;
    // A shared deck does not grow with the table. Only the races need
    // extra flips for each rival. Keep old runs and separate stacks intact.
    const rules = { ...s.rules };
    if (s.mode === 'run') rules.killMult = 3;
    if (s.mode === 'run' && modern(s) && rules.shared) {
      // With five or six rivals the quickest of them nearly always beats a
      // lone player. Only account for extra hands while they are in play.
      if (rules.quick == null && rules.crowdDelay == null) {
        if (s.curve===currentCurve && s.heart>1) rules.crowdDelay=[0,.08,.107,.123,.137,.15,.163,.184][s.heart-1];
        else if (s.heart>=4) rules.crowdDelay=s.heart>=5 ? .105 : .08;
      }
      if (s.curve===currentCurve && s.heart>=4 && rules.raceCards == null &&
          ['shifting','longclimb','jacks'].includes(s.deck))
        rules.raceCards = Math.round(levelRules(s.heart).raceCards * 1.14);
      if (rules.comebackCards == null && DECKS[s.deck].slow)
        rules.comebackCards = Math.round(36 * DECKS[s.deck].slow);
    }
    if (s.mode === 'run' && rules.dawn == null) {
      const step = rules.shared ? Math.min(7, offer.gate - 1) : 0;
      const taper = [6, 5, 3, 3][s.heart - 1] || 0;
      const base = flipLimit(s, offer.gate, (s.heart === 1 ? 180 : 165) - taper * step);
      const legacyCrowd = rules.shared && s.heart === 2 ? 20 : 40;
      const crowd = revised(s) && rules.shared && s.heart > 1 ? (s.heart < 4 ? 0 : 5) : legacyCrowd;
      rules.dawn = Math.round((base + crowd * (offer.rivals.length - 1)) * (DECKS[s.deck].slow || 1));
    }
    return Table.start({
      seed: `${s.seed}/${offer.gate}/${offer.round}`, deck: s.deck, heart: s.heart, gate: offer.gate, round: offer.round,
      gatekeeper: offer.gatekeeper, rules, rule: offer.slapRule, bet: offer.bet, gold: s.gold,
      cards: s.cards, jokers: s.jokers, combos: s.combos, known: s.known, amulets: s.amulets,
      items: s.items, itemRoom: run.itemRoom(), used: s.used, short: 3 * s.thin,
      rivals: offer.rivals, prefix: `g${offer.gate}${offer.round}-`,
    }, table => { table.stock = (kind, id) => run.make(kind, id); });
  },

  // Cartouches that pay at the end of a round you won
  sealsAtEnd(run, r, pay) {
    const held = new Set(r.held);
    for (const c of run.s.cards) {
      if (!held.has(c.id)) continue;
      if (c.seal === 'gold') pay('cartouche', 2, { card: c.id });
      if (c.seal === 'blue') { const combo = run.mostUsed(), god = Object.values(SLAP.gods).find(g => g.combo === combo); if (god) run.addItem('god', god.id); }
    }
  },

  // Numbers that only unlock goals care about
  feats(run, r, a) {
    const up = (k, n = 1) => { a[k] = (a[k] || 0) + n; }, best = (k, n) => { a.best[k] = Math.max(a.best[k] || 0, n); };
    up('cardsTaken', r.won$.length);
    best('knockouts', r.stats.knockouts);
    if (!r.won) return;
    best('rivals', run.s.offer.rivals.length);
    if (r.left <= 5) up('closeCalls');
    if (r.keeper && !r.wrongs) up('cleanKeepers');
    if (r.keeper && run.s.gate === run.s.gates && !run.s.endless && run.jokerSpace() <= 0) up('winsFullRow');
  },
};
