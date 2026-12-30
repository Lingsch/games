import { mistakeBudget } from '../limits.js';
import { earned } from '../scoring.js';
// One round of Lie. Turns, claims, calls and suspicion. Time only matters for the clocks and for how long rivals think.
import { Rng } from '../rng.js';
import { jokerSources } from '../effects.js';
import { scoreMark, markSet } from '../marks.js';
import { BaseTable, copy, bare } from '../table.js';
import { creditPlay } from '../journal.js';
import { Tally } from '../tally.js';
import { chipsOf, isCourt, isJoker } from '../cards.js';
import { MODES, SHIFTS, EASY, orderOf, isTrue, spoken, shown } from './claims.js';
import { READS, valueOf, readOf, rankPair } from './reads.js';
import { levelRules } from './levels.js';
import { DECKS, deckCards } from './decks.js';
import { styleOf, chairs } from './rivals.js';
import { JOKER_LOGIC } from './jokers.js';
import { KEEPER_LOGIC } from './gatekeepers.js';
import { AMULET_LOGIC } from './amulets.js';
import { TABLE_SPELLS } from './spells.js';

const EPS = 1e-6;
const RAISE = [0, 2, 6, 14, 24, 34, 44, 54];            // suspicion a claim of so many cards adds
const PACE = [1, 1, 1, 0.88, 0.78, 0.7, 0.62];
const FEW = 3;                                          // everybody watches somebody this close to going out
const LIED = [1, 0.294, 0.18, 0.0376, 0.0147, 0.006, 0.003, 0.0015];      // how often a claim of so many cards turns out a lie, as people see it
const PLAUSIBLE = [1, 0.75, 0.35, 0.12, 0.06, 0.03, 0.015, 0.008];        // and never more believable than this, however common the cards
export const stepOf = value => (value < 25 ? 0 : value < 50 ? 1 : value < 75 ? 2 : 3);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const inRound = s => [...s.seats.flatMap(p => p.shares == null ? p.hand : []), ...s.pile.map(e => e.card), ...s.well];

// How likely somebody is to call a claim of n cards. pt: how likely it is that you have them, as far as they can tell.
// sus: how much they suspect you, 0 to 100. pile: cards already there. nerve: how little a big pile scares them. left: cards you have left
export function doubt({ n, pt, sus, pile = 0, nerve = 0.6, left = 9, trust = 1 }) {
  const k = Math.min(n, 7), odds = Math.log(LIED[k] / clamp(pt, 0.0004, PLAUSIBLE[k]));
  const x = -2.7 + 1.1 * odds + 0.044 * sus - (1 - nerve) * Math.min(1.5, pile / 10) + (left <= FEW ? 0.8 : 0) + (left ? 0 : 1.2) - 1.4 * Math.log(trust);
  return 1 / (1 + Math.exp(-x));
}

// Chance of at least n marked cards in a hand of h out of u cards with k marked
export function atLeast(n, u, k, h) {
  if (n <= 0) return 1;
  if (k < n || h < n || u <= 0) return 0;
  h = Math.min(h, u);
  let p = 0, now = 1;                                   // now: chance of exactly i
  for (let j = 0; j < h; j++) now *= Math.max(0, u - k - j) / (u - j);
  for (let i = 0; i < n; i++) { p += now; const left = u - k - h + i + 1; now = left > 0 ? now * ((k - i) * (h - i)) / ((i + 1) * left) : 0; if (left <= 0) return clamp(1 - p, 0, 1); }
  return clamp(1 - p, 0, 1);
}

export class Table extends BaseTable {
  constructor(state) {
    super(state);
    this.logic = { spells: TABLE_SPELLS };
    this.styles = state.seats.map(p => (p.seat ? styleOf(p.id) : null));
    // Rivals know the composition of the edited deck at the deal. Rebuild it
    // on resume, counting retired cards and excluding temporary extras.
    this.plain = [...inRound(state), ...state.gone].filter(c => !c.temp);
    this.lie(state.mode);
  }

  // ---------------------------------------------------------------- setting up

  static start(o = {}, ready = null) {
    const seed = o.seed == null ? 1 : o.seed;
    const deck = DECKS[o.deck] ? o.deck : 'standard', def = DECKS[deck];
    const heart = o.heart || 1, rules = levelRules(heart, o.rules);
    const rng = Rng.from(seed, 'lie'), pick = Rng.from(seed, 'claims');
    const cards = (o.cards || deckCards(deck)).map(c => ({ ...bare(c), owner: 0 }));
    const keeper = o.gatekeeper || null, sits = keeper && chairs(keeper);
    const guests = o.rivals && o.rivals.length ? [...o.rivals] : [{ id: keeper || 'ipuy' }, { id: 'senu' }];
    if (sits) { const others = guests.filter(g => g.id !== keeper); guests.length = 0; guests.push(...sits, ...(sits.length > 5 ? [] : others)); }

    let mode = o.mode || def.claim || 'rank';
    if (mode === 'shifting') mode = pick.pick(SHIFTS);
    const kind = MODES[mode].kind, all = orderOf(kind, cards);
    const cursed = def.cursed && all.length > 2 ? pick.pick(all) : null;

    const seats = [{ seat: 0, id: 'you', name: 'You', hand: [], miss: false, mute: false }];
    guests.slice(0, Math.min(6, cards.length - 1)).forEach((g, i) => {
      const style = styleOf(g.id);
      seats.push({ seat: i + 1, id: g.id || null, name: g.name || style.name, hand: [], shares: g.shares || null, out: false, miss: false, score: 0, sus: style.wary, noCall: 0, barred: false, shown: [], called: -1 });
    });

    const t = new Table({
      v: 1, game: 'lie', seed, rng: rng.s, deck, heart, gate: o.gate || 1, round: o.round || 0, keeper, rules,
      mode, order: orderOf(kind, cards, cursed), cursed, pos: 0, since: 0, said: null,
      bet: o.bet == null ? 600 : o.bet, score: 0, gold: o.gold || 0, earned: 0,
      at: 0, real: 0, phase: 'turn', seats, pile: [], well: rng.shuffle(cards), gone: [],
      turn: 0, wait: null, due: null, plan: null, play: null, call: null, plays: 0, lap: 0, last: false, once: {},
      jokers: o.jokers || [], combos: o.combos || {}, known: [], amulets: [...(o.amulets || [])], items: o.items || [], itemRoom: o.itemRoom == null ? 2 : o.itemRoom, used: o.used || null,
      uses: {}, told: { truths: 0, lies: 0 }, streak: { truths: 0, lies: 0 }, lastTold: null, lastN: 0, caught: 0, sealed: 0, eaten: 0, mercy: 0, norm: 12, blind: [], exposed: null, saw: [], peeks: [],
      slow: null, broken: [], added: [], nextId: 1, prefix: o.prefix || '',
      stats: { plays: 0, truths: 0, lies: 0, truthsPassed: 0, liesPassed: 0, catches: 0, baits: 0, caught: 0, wrongCalls: 0, taken: 0, combos: {}, faces: 0, most: 0, faceLies: 0, fourPassed: 0, best: { playScore: 0 } },
      result: null,
    });
    if (ready) ready(t);
    t.begin(o);
    return t;
  }

  begin(o) {
    const s = this.s, hands = s.seats.filter(p => p.shares == null), total = s.well.length;
    const size = o.rules && o.rules.handSize ? o.rules.handSize : this.def.hand || s.rules.handSize;
    // A saved offer (especially the six judges) can predate deck removals.
    // Reserve a share for every rival before applying extra cards to your hand.
    const share = s.norm = Math.min(size, Math.floor(total / hands.length)), others = hands.length - 1;
    const mine = clamp(share + this.fx.val('dealt', 0, { t: this }) + (o.short || 0),
      Math.min(share, 6), total - Math.min(share, 3) * others);
    const theirs = Math.min(share + s.rules.rivalCards, Math.floor((total - mine) / Math.max(1, others)));
    for (const p of hands) p.hand = s.well.splice(0, p.seat ? theirs : mine);
    this.hide(this.you.hand);
    for (const p of hands) this.limitHand(p);
    this.emit('start', { bet: s.bet, seats: s.seats.map(p => ({ seat: p.seat, id: p.id, name: p.name, cards: this.countOf(p) })), hand: this.mine(), well: s.well.length });
    this.emit('rule', this.rule());
    this.fx.fire('start', { t: this });
    this.look();
    this.turnTo(0);
  }

  static load(obj) {
    const t = new Table(copy(obj));
    // Earlier saves can have excess cards after a draw or hand transfer.
    if (t.s.phase !== 'over') for (const p of t.rivals) t.limitHand(p);
    t.drain(); // Restoring a table does not replay its effects.
    return t;
  }

  sources() {
    const s = this.s, list = [];
    for (const k of DECKS[s.deck].trick) if (DECK_TRICKS[k]) list.push({ by: 'deck', i: -1, id: s.deck, key: 'deck/' + k, st: {}, def: DECK_TRICKS[k] });
    for (const id of s.amulets) if (AMULET_LOGIC[id]) list.push({ by: 'amulet', i: -1, id, key: id, st: {}, def: AMULET_LOGIC[id] });
    list.push(...jokerSources(s.jokers, JOKER_LOGIC, j => !!j.off));
    if (s.keeper && KEEPER_LOGIC[s.keeper]) list.push({ by: 'gatekeeper', i: -1, id: s.keeper, key: 'keeper', st: s, def: KEEPER_LOGIC[s.keeper] });
    return list;
  }

  // How this deck plays under this way of claiming: { max, min, hand, keep }
  lie(mode) { this.def = { ...EASY[mode], ...DECKS[this.s.deck] }; }

  // ---------------------------------------------------------------- hands and claims

  hand(p) { return p.shares == null ? p.hand : this.s.seats[p.shares].hand; }
  has(trick) { return DECKS[this.s.deck].trick.includes(trick); }
  bend() { return this.fx.val('bend', {}, { t: this }); }
  trueFor(seat, card, claim) { return isTrue(card, claim, seat === 0 ? this.bend() : {}); }
  get people() { return this.s.seats.filter(p => !p.out); }

  // The seat that plays after this one
  after(seat) {
    const n = this.s.seats.length;
    for (let k = 1; k <= n; k++) { const p = this.s.seats[(seat + k) % n]; if (!p.out && this.hand(p).length) return p.seat; }
    return null;
  }

  stepSize() { return this.fx.val('step', MODES[this.s.mode].step || 0, { t: this }); }
  // What may be claimed now
  claims() {
    const s = this.s, kind = MODES[s.mode].kind, n = s.order.length, at = i => ({ kind, value: s.order[((i % n) + n) % n] });
    if (s.mode === 'updown') return s.said == null ? [at(s.pos)] : n > 2 ? [at(s.pos + 1), at(s.pos - 1)] : [at(s.pos + 1)];
    if (s.mode === 'free') return s.order.map((v, i) => at(i)).filter(c => n < 2 || c.value !== s.said);
    return [at(s.pos)];
  }
  // The count moves on after a play
  moveOn(claim) {
    const s = this.s;
    s.said = claim.value;
    if (s.mode === 'updown' || s.mode === 'free') s.pos = s.order.indexOf(claim.value);
    else if (s.mode !== 'stuck') this.count(s);
  }
  // How the count goes. With some numbers of people and ranks everybody would get the same few claims for ever (four
  // suits and four people: always Spades for you). Then it skips one each time it has gone all the way round.
  stride() {
    const s = this.s, len = s.order.length, step = this.stepSize(), people = Math.max(1, this.people.length), round = len / gcd(step, len);
    let skip = 0;
    if (len > 1 && gcd(step * people, len) > 1) { skip = 1; while (round <= people && skip < len && gcd(step * people + skip, len) > 1) skip++; }
    return { step, skip, span: Math.max(round, people), len };
  }
  count(at, go = this.stride()) {
    at.pos += go.step;
    if (++at.since >= go.span) { at.pos += go.skip; at.since = 0; }
    at.pos %= go.len;
  }
  // What this seat will have to claim on its next turns, when that can be known
  ahead(seat, n = 3) {
    const s = this.s, out = [];
    if (['updown', 'free', 'stuck'].includes(s.mode)) return out;
    const miss = s.seats.map(p => p.miss), key = [s.plays, s.phase, s.turn, s.pos, s.order.length, seat, n, this.people.length, miss.map(Number).join('')].join('/');
    if (this.seenAhead && this.seenAhead.key === key) return this.seenAhead.list;
    const kind = MODES[s.mode].kind, at = { pos: s.pos, since: s.since }, go = this.stride();
    let who = s.phase === 'turn' ? s.turn : this.after(s.turn);
    for (let k = 0; k < 7 * n + 7 && who != null && out.length < n; k++) {
      if (miss[who] && !(k === 0 && s.phase === 'turn')) { miss[who] = false; who = this.after(who); continue; }
      if (who === seat) out.push({ kind, value: s.order[at.pos] });
      this.count(at, go); who = this.after(who);
    }
    this.seenAhead = { key, list: out };
    return out;
  }
  // How long this card will be stuck in that hand: turns until it could be played truly
  awkward(card, seat) {
    const s = this.s;
    if (card.up === 'basalt') return 90;
    if (isJoker(card)) return -5;
    const kind = MODES[s.mode].kind, same = this.hand(s.seats[seat]).filter(c => c !== card && c.rank === card.rank).length;
    if (s.mode === 'free') return 10 - 3 * same;
    if (s.mode === 'updown' || s.mode === 'stuck') {
      const i = s.order.findIndex(value => this.trueFor(seat, card, { kind, value }));
      if (i < 0) return 80;
      const d = Math.abs(i - s.pos); return Math.min(d, s.mode === 'updown' ? s.order.length - d : (i - s.pos + s.order.length) % s.order.length) + 0.1 * (3 - same);
    }
    const next = this.ahead(seat, 13), i = next.findIndex(c => this.trueFor(seat, card, c));
    return i < 0 ? 80 : i + 0.1 * (3 - same);
  }
  most(seat, n, test = () => true) { return this.hand(this.s.seats[seat]).filter(test).map(c => ({ c, a: this.awkward(c, seat) })).sort((x, y) => y.a - x.a).slice(0, n).map(x => x.c); }

  limits(seat) {
    const hand = this.hand(this.s.seats[seat]).length;
    let max = this.def.max || 4; const min = this.def.min || 1;
    if (seat === 0) max = this.fx.val('maxCards', max, { t: this });
    max = Math.min(max, hand);
    return { min: Math.min(min, max), max };
  }
  // How many cards this seat could play now. An open play takes true cards only
  numbers(seat = 0) {
    const { min, max } = this.limits(seat), most = this.openPlay() ? Math.min(max, Math.max(...this.claims().map(q => this.fits(seat, q).length))) : max;
    return Array.from({ length: Math.max(0, most - min + 1) }, (_, i) => min + i);
  }
  fits(seat, claim) { return this.hand(this.s.seats[seat]).filter(c => this.trueFor(seat, c, claim)); }
  // Your cards that would be true for a claim, by id
  truths(claim) { const q = claim && claim.kind ? claim : this.claims()[0]; return q ? this.fits(0, q).filter(c => !this.s.blind.includes(c.id)).map(c => c.id) : []; }
  // Is the coming play one of those that lie face up?
  openPlay() { return this.has('confession') && (this.s.plays + 1) % 5 === 0; }

  rule() {
    const s = this.s, m = MODES[s.mode];
    const jump = s.keeper === 'farstrider' && m.kind === 'rank' && this.stepSize() === 2;
    const every = (m.kind === 'rank' || m.kind === 'suit') && m.step && s.mode !== 'stuck' && this.stride().skip
      ? `. One is skipped each time round, so everybody gets every ${m.kind}` : '';
    return { id: jump ? 'farstrider' : s.mode, name: jump ? 'Two ranks' : m.name,
      text: (jump ? 'Advance two ranks per play' : m.text) + every,
      cursed: s.cursed == null ? null : shown({ kind: m.kind, value: s.cursed }) };
  }

  // Blindfold: half of every batch of cards you get is face down, even to you
  hide(cards) { if (this.has('blindfold')) this.s.blind.push(...this.rng.sample(cards, Math.ceil(cards.length / 2)).map(c => c.id)); }
  face(card) { return this.s.blind.includes(card.id) ? { id: card.id, hidden: true } : bare(card); }
  mine(cards = this.you.hand) { return cards.map(c => this.face(c)); }

  // ---------------------------------------------------------------- whose turn

  turnTo(seat) {
    const s = this.s;
    if (s.phase === 'over') return;
    s.play = null; s.call = null; s.plan = null; s.phase = 'turn'; s.turn = seat;
    const p = s.seats[seat], claims = this.claims();
    if (this.openPlay() && !this.numbers(seat).length) {      // nothing true to show: the turn passes
      s.plays++;
      return this.skipTurn(seat, 'open');
    }
    const say = { claim: shown(claims[0]), claims: claims.map(shown), ...(this.openPlay() ? { open: true } : null) };
    if (seat === 0) {
      const clock = this.val('turnClock');
      s.wait = 'play'; s.due = clock > 0 ? s.at + clock : null;
      this.fx.fire('turn', { t: this });
      this.emit('turn', { seat, ...say, wait: 'play', ms: clock > 0 ? clock : null });
    } else {
      s.wait = 'auto';
      s.plan = this.decide(p, claims);
      s.due = null;
      this.emit('turn', { seat, ...say, wait: 'auto', ms: Math.round(s.plan.usual) });
    }
  }

  skipTurn(seat, why = 'joker') { this.emit('skip', { seat, why }); this.next(seat); }

  // On to whoever comes after this seat
  next(from) {
    const s = this.s;
    if (s.phase === 'over') return;
    if (s.last && from === 0) return this.finish(false, 'out');
    const to = this.after(from);
    if (to == null) return this.finish(false, 'out');
    if (to <= from) { this.newLap(); if (s.phase === 'over') return; }
    if (s.seats[to].miss) {                                                    // they took the pile
      s.seats[to].miss = false;
      this.emit('skip', { seat: to, why: 'pile' });
      if (s.seats[to].mute) { s.seats[to].mute = false; this.emit('mute', { seat: to, on: false }); }
      return this.next(to);
    }
    this.turnTo(this.hand(s.seats[to]).length && !s.seats[to].out ? to : this.after(from));
  }

  newLap() {
    const s = this.s;
    s.lap++;
    const clock = this.clock();
    this.emit('lap', { lap: s.lap + 1, clock: clock || null });
    const fade = this.val('fade');
    if (fade > 0) for (const p of this.rivals) if (!p.out) this.suspect(p, (this.styles[p.seat].wary - p.sus) * fade, true);
    const toll = this.val('toll');
    if (toll > 0) for (const p of s.seats) if (!p.out && p.shares == null) this.draw(p.seat, toll, 'lap');
    this.fx.fire('lap', { t: this });
    const left = s.rules.dawn - s.lap;
    // Dawn: the bet was not met. With no bet (the classic game) whoever holds the fewest cards has won
    if (left <= 0) this.finish(!s.bet && this.inPlay.every(p => this.hand(p).length >= this.you.hand.length), 'time'); else if (left === 10 || left === 5 || left === 2) this.emit('dawn', { left });
  }

  // Bigger tables move quicker, so a lap never drags
  pace() { return PACE[Math.min(6, this.inPlay.length)]; }

  // ms you have to call right now, 0 for no clock
  clock() { const c = this.val('callClock'); return c > 0 ? Math.max(Math.min(c, this.s.rules.clockLeast), c * Math.pow(1 - this.val('clockShrink'), this.s.lap)) : 0; }

  // ---------------------------------------------------------------- what happens by itself

  soonest() {
    const s = this.s;
    let best = null;
    const see = (at, what) => { if (at != null && (!best || at < best.at)) best = { at, what }; };
    if (s.phase === 'turn') { if (s.plan) see(s.plan.tellAt != null ? s.plan.tellAt : s.plan.at, 'act'); see(s.due, 'late'); }
    if (s.phase === 'window') {
      const p = s.play;
      if (p.caller) see(p.caller.at, 'call');
      else if (!p.you) see(Math.max(p.until, s.at), 'pass');
      if (p.you && p.clock != null) see(p.clock, 'clock');
    }
    if (s.phase === 'called') see(s.call.until, 'reveal');
    return best;
  }

  happen({ what }) {
    const s = this.s;
    if (what === 'act') {
      const plan = s.plan;
      if (plan.tellAt != null) { this.emit('tell', { seat: s.turn, tell: plan.tell, ms: Math.max(0, Math.round(plan.at - plan.tellAt)) }); plan.tellAt = null; return; }
      s.plan = null;
      return this.lay(s.turn, plan.cards, plan.claim);
    }
    if (what === 'late') return this.tooSlow();
    if (what === 'call') return this.accuse(s.play.caller.seat);
    if (what === 'clock') { s.play.you = false; s.play.until = Math.max(s.play.until, s.at + 1); return; }
    if (what === 'pass') return this.passes();
    if (what === 'reveal') return this.resolve();
  }

  // ---------------------------------------------------------------- what rivals do

  // What a rival plays, when, and how it shows. They only use what they know: their own hand and the claims.
  decide(p, claims) {
    const s = this.s, rng = this.rng, style = this.styles[p.seat], hand = this.hand(p), { min, max } = this.limits(p.seat), open = this.openPlay(), keep = this.def.keep || 0.12;
    const fits = q => hand.filter(c => this.trueFor(p.seat, c, q)).length;
    const claim = claims.length === 1 ? claims[0] : rng.chance(0.25 + 0.75 * style.honest) ? [...claims].sort((a, b) => fits(b) - fits(a))[0] : rng.pick(claims);
    const trues = hand.filter(c => this.trueFor(p.seat, c, claim)).sort((a, b) => (isJoker(a) ? 1 : 0) - (isJoker(b) ? 1 : 0)), rest = this.most(p.seat, hand.length, c => !trues.includes(c));
    let cards;
    if (trues.length && (open || rng.chance(0.5 + 0.5 * style.honest))) {
      cards = trues.slice(0, max);
      while (cards.length > Math.max(1, min) && !open && rng.chance(keep)) cards.pop();
      if (!open && cards.length < max && rest.length && rng.chance(style.bold * 0.4)) cards.push(rest[0]);
      if (!open && cards.length < max && rest.length > 1 && rng.chance(style.bold * 0.12)) cards.push(rest[1]);
    } else {
      let n = 1 + (rng.chance(style.bold * 0.8) ? 1 : 0) + (rng.chance(style.bold * 0.3) ? 1 : 0);
      if (hand.length <= 2) n = 1;
      cards = (rest.length ? rest : trues).slice(0, Math.min(n, max));
    }
    while (cards.length < min) cards.push([...rest, ...trues].find(c => !cards.includes(c)));
    const lie = cards.some(c => !this.trueFor(p.seat, c, claim));

    // how it shows
    let tell = null;
    const x = { t: this, p };
    if (!this.fx.val('noTells', this.has('silence'), x)) {
      const shows = this.fx.val('tellShows', style.shows, x), slips = this.fx.val('tellSlips', Math.min(0.9, style.slips + this.val('fakeTells')), x);
      if (rng.chance(lie ? shows : slips)) tell = style.tell;
    }
    const think = this.val('think') * this.pace() / this.playSpeed, usual = rng.around(think, 0.18);
    let at = s.at + usual, tellAt = null;
    if (tell === 'pause') { tellAt = at; at += think * rng.range(0.7, 1.1); }
    else if (tell === 'rush') { at = s.at + usual * 0.45; tellAt = at; }
    else if (tell === 'talk') tellAt = at;
    else if (tell) tellAt = Math.min(at, Math.max(s.at + 150, at - 550));
    return { at, usual, tell, tellAt, cards: cards.map(c => c.id), claim };
  }

  // Could this rival call that play at all? The Twins never call each other, they share a hand
  mayCall(p, play) {
    const s = this.s;
    if (p.out || p.seat === play.seat || p.barred || s.plays <= p.noCall || this.hand(p) === this.hand(s.seats[play.seat])) return false;
    return play.seat !== 0 || this.fx.val('mayCall', true, { t: this, p, play });
  }

  // How likely this rival is to call the play that stands. Only from what they can know.
  callChance(p, play, callers) {
    const s = this.s, style = this.styles[p.seat], mine = play.seat === 0, n = play.n;
    if (!this.mayCall(p, play)) return 0;
    const maker = s.seats[play.seat];
    const fits = c => isTrue(c, play.claim), own = this.hand(p).filter(fits).length + s.pile.filter(e => e.seat === p.seat && fits(e.card)).length;
    const left = this.plain.filter(fits).length - own, handAfter = this.hand(maker).length;
    const extra = { left, unseen: Math.max(1, this.plain.length - this.hand(p).length), had: handAfter + n, pt: null, sure: false };
    if (mine) this.fx.fire('knows', { t: this, p, play, extra });      // gatekeepers who see or remember more
    let pt = extra.pt != null ? extra.pt : n > extra.left ? 0 : atLeast(n, extra.unseen, extra.left, extra.had);
    if (extra.sure || (extra.pt == null && n > extra.left)) return mine ? this.fx.val('callChance', 0.94, { t: this, p, play, sure: true }) : 0.94;     // they know: they hold too many of them themselves
    let chance = doubt({ n, pt, sus: mine ? p.sus : 0.45 * style.wary, pile: s.pile.length - n, nerve: style.nerve, left: handAfter, trust: this.val('trust') });
    if (!mine) chance *= 0.6;
    if (mine) chance = this.fx.val('callChance', chance, { t: this, p, play });
    return clamp(chance / Math.pow(Math.max(1, callers), 0.9), 0, 0.97);           // in a crowd everybody waits for somebody else
  }

  // Which rival, if any, will call this play, and when
  caller(play) {
    const s = this.s, rng = this.rng, able = this.rivals.filter(p => this.mayCall(p, play));
    if (!able.length || play.sealed) return null;
    const forced = this.forced(play, able);
    if (forced) return { seat: forced.seat, at: s.at + rng.range(500, 1100) };
    let best = null;
    for (const p of able) {
      const chance = this.callChance(p, play, able.length);
      if (!rng.chance(chance)) continue;
      const at = s.at + Math.max(420, rng.around(chance > 0.6 ? 800 : 1250, 0.3));
      if (!best || at < best.at) best = { seat: p.seat, at };
    }
    return best;
  }
  // Plays that are always called, by whoever trusts you least
  forced(play, able) {
    const s = this.s, worst = [...able].sort((a, b) => b.sus - a.sus)[0];
    if (s.lap >= s.rules.patience) return worst;
    if (play.seat !== 0) return null;
    const lies = this.val('lies');
    if (lies > 0 && play.lie && s.told.lies > lies) return worst;
    const who = { p: null };
    this.fx.fire('forces', { t: this, play, able, who, worst });
    return who.p;
  }

  // ---------------------------------------------------------------- playing cards

  // Your play. ids: card ids from your hand. claim: one of claims(), needed only when there is a choice
  play(ids, claim = null) {
    const no = why => ({ ok: false, why }), s = this.s;
    if (s.phase !== 'turn' || s.turn !== 0) return no('turn');
    const cards = [...new Set(ids)].map(id => this.you.hand.find(c => c.id === id)), { min, max } = this.limits(0), claims = this.claims();
    if (!cards.length || cards.some(c => !c) || cards.length < min || cards.length > max) return no('count');
    if (this.fx.any('refuses', { t: this, n: cards.length })) return no('same');
    const say = claim ? claims.find(c => c.value === claim.value) : claims[0];
    if (!say) return no('claim');
    if (this.openPlay() && cards.some(c => !this.trueFor(0, c, say))) return no('open');
    this.lay(0, cards.map(c => c.id), say);
    return { ok: true };
  }

  // Out of time: a random card goes
  tooSlow() {
    const claims = this.claims(), open = this.openPlay(), say = open ? [...claims].sort((a, b) => this.fits(0, b).length - this.fits(0, a).length)[0] : claims[0];
    const n = this.numbers().find(k => !this.fx.any('refuses', { t: this, n: k })) || this.limits(0).min;
    this.emit('late', { seat: 0 });
    this.s.due = null;
    this.lay(0, this.rng.sample(open ? this.fits(0, say) : this.you.hand, n).map(c => c.id), say);
  }

  // Cards go face down on the pile and the table hears the claim
  lay(seat, ids, claim) {
    const s = this.s, p = s.seats[seat], hand = this.hand(p), cards = ids.map(id => hand.find(c => c.id === id));
    const good = cards.filter(c => this.trueFor(seat, c, claim)).length, n = cards.length, open = this.openPlay();
    for (const c of cards) hand.splice(hand.indexOf(c), 1);
    const before = s.pile.length, faces = seat === 0 ? this.mine(cards) : null;
    for (const card of cards) s.pile.push({ card, seat, up: open });
    s.plays++; s.wait = null; s.due = null; s.plan = null;
    const play = s.play = { seat, ids: cards.map(c => c.id), n, claim, lie: good < n, trues: good, falses: n - good, at: s.at, before, open, sealed: false, you: seat !== 0, caller: null, until: s.at, clock: null, learned: null, quiet: false };
    if (seat && this.you.mute) play.you = false;
    play.quiet = !!this.fx.val('quiet', false, { t: this, p });
    if (seat === 0) {
      s.stats.plays++;
      s.stats.faces += cards.filter(isCourt).length; s.stats.most = Math.max(s.stats.most, n);
      s.told[play.lie ? 'lies' : 'truths']++; s.stats[play.lie ? 'lies' : 'truths']++;
      if (this.has('switchback')) play.previousSize = s.lastN;
      play.prev = s.lastTold; play.switched = s.lastTold != null && s.lastTold !== play.lie; s.lastTold = play.lie; s.lastN = n;
      play.sealed = s.sealed > 0 || this.fx.any('sealed', { t: this, play }) != null;
      if (s.sealed > 0) s.sealed--;
      const lies = this.val('lies'); if (lies > 0 && play.lie) this.emit('liesleft', { left: Math.max(0, lies - s.told.lies) });
      s.exposedPlayed = s.exposed && play.ids.includes(s.exposed) ? s.exposed : null;
    }
    this.moveOn(claim);
    this.emit('claim', { seat, n: play.quiet ? null : n, claim: shown(claim), words: spoken(claim, play.quiet ? null : n), ids: play.quiet ? null : play.ids, cards: open ? cards.map(bare) : faces, pile: play.quiet ? null : s.pile.length, ...(open ? { open: true } : null) });
    if (play.sealed) this.emit('sealed', { seat, played: true });
    this.look();
    if (open) { s.phase = 'window'; play.you = false; play.until = s.at + 700; return; }
    s.phase = 'window';
    // An exposed bluff gives the table one tell. Rivals can punish your
    // next matching claim, or be baited with a truthful one of that size.
    if (seat === 0 && s.rules.learnClaims && s.lastBluffSize) {
      if (!play.quiet && n === s.lastBluffSize) {
        for (const r of this.inPlay) this.suspect(r, 12 * this.fx.val('susRise', 1, { t: this }));
      }
      s.lastBluffSize = 0;
    }
    play.caller = this.caller(play);
    if (seat === 0) for (const r of this.rivals) if (!r.out) this.suspect(r, RAISE[Math.min(n, 7)] * this.fx.val('susRise', 1, { t: this }));
    play.until = s.at + this.val('window') * this.pace() * this.rng.range(0.9, 1.4);
    const clock = play.you ? this.clock() : 0;
    play.clock = clock ? s.at + clock : null;
    this.emit('window', { seat, you: play.you, ms: clock ? Math.round(clock) : null });
    this.fx.fire(seat === 0 ? 'played' : 'rivalPlayed', { t: this, play, seat });
  }

  // What a play would be read as, before you make it
  read(ids, claim = null) {
    const claims = this.claims(), say = claim ? claims.find(c => c.value === claim.value) : claims[0], { min, max } = this.limits(0);
    const cards = [...new Set(ids)].map(id => this.you.hand.find(c => c.id === id)).filter(Boolean), n = cards.length;
    const why = !say ? 'claim' : n < min || n > max ? 'count' : this.fx.any('refuses', { t: this, n }) ? 'same' : null;
    if (!n || !say) return { ok: false, why: why || 'count', reads: [], chips: 0, mult: 0, lie: false, words: '', heat: 0 };
    const words = spoken(say, n), heat = this.heatOf(this.s.pile.length);
    if (cards.some(c => this.s.blind.includes(c.id))) return { ok: !why, why, reads: [], chips: 0, mult: 0, lie: null, words, heat };
    const good = cards.filter(c => this.trueFor(0, c, say)).length, lie = good < n;
    const reads = this.readsFor({ trues: good, falses: n - good, lie }, this.you.hand.length === n, this.s.streak.lies + 1, cards).map(r => ({ ...r, name: READS[r.id].name, level: this.levelOf(r.id), ...valueOf(r, this.levelOf(r.id), this.s) }));
    return { ok: !why && !(this.openPlay() && lie), why: why || (this.openPlay() && lie ? 'open' : null), lie, words, reads, chips: reads.reduce((a, r) => a + r.chips, 0), mult: earned(this.s) ? reads.reduce((a,r)=>a+r.mult,0) : reads.reduce((a, r) => a * r.mult, 1), heat };
  }

  // ---------------------------------------------------------------- calling

  call() {
    const s = this.s, play = s.play;
    if (s.phase !== 'window' || !play || play.seat === 0 || !play.you || play.sealed) return false;
    this.accuse(0);
    return true;
  }
  pass() {
    const s = this.s, play = s.play;
    if (s.phase !== 'window' || !play || !play.you) return false;
    play.you = false;
    play.until = Math.max(play.until, s.at + 1);
    return true;
  }

  accuse(by) {
    const s = this.s, play = s.play, ms = s.at - play.at;
    const g = this.fx.val('grades', { snap: 800, quick: 1600 }, { t: this });
    const grade = by === 0 ? (ms <= g.snap + EPS ? 'snap' : ms <= g.quick + EPS ? 'quick' : null) : null;
    s.phase = 'called'; play.you = false;
    s.call = { by, seat: play.seat, ms, grade, until: null };
    // the cards wait a little longer while you still hold something that could stop this
    const stop = s.jokers.some((j, i) => { const e = this.tapped(i), u = e && !e.off && e.def.use; return u && u.ready && this.usesLeft(e) > 0 && u.ready({ t: this }, e); });
    s.call.until = s.at + Math.max(this.val('reveal'), stop && play.seat === 0 ? 3000 : 0);
    if (by && play.seat === 0) s.seats[by].called = s.lap;
    this.emit('called', { by, seat: play.seat, ms: Math.round(ms), grade, wait: Math.round(s.call.until - s.at) });
    this.fx.fire('called', { t: this, by, play });
  }
  // The call is taken back and the play goes through
  takeBack(gold) {
    const s = this.s;
    if (s.phase !== 'called') return;
    this.emit('takenback', { by: s.call.by, seat: s.call.seat, gold });
    s.call = null; s.phase = 'window'; s.play.caller = null; s.play.you = false; s.play.until = s.at + 400;
  }

  resolve() {
    const s = this.s, { play, call } = s, by = call.by, maker = play.seat;
    const shownCards = s.pile.slice(-play.n).map(e => { e.up = true; return e.card; });
    const wit = { t: this, play, by, seat: maker }, lie = play.lie && !(maker === 0 && ((play.trues > 0 && this.bend().fine) || this.fx.any('shield', wit)));
    this.emit('reveal', { seat: maker, by, cards: shownCards.map(bare), lie, bad: shownCards.filter(c => !this.trueFor(maker, c, play.claim)).map(c => c.id) });
    this.emit(lie ? 'caught' : 'honest', { seat: maker, by });
    s.play.learned = lie;
    const x = { t: this, play, by, seat: maker, lie };
    if (by === 0) { if (lie) { s.stats.catches++; this.fx.fire('catch', x); this.score('catch', play); } else { s.stats.wrongCalls++; if (this.val('miss')) { this.you.mute = true; this.emit('mute', { seat: 0, on: true }); } this.fx.fire('wrongCall', x); } }
    else if (maker === 0 && !lie) { s.stats.baits++; s.streak.truths++; s.streak.lies = 0; this.fx.fire('bait', x); this.score('bait', play); }
    else if (maker === 0) { s.caught++; s.stats.caught++; s.streak.lies = 0; s.streak.truths = 0; this.fx.fire('caught', x); }
    else { this.fx.fire('argue', x); if (lie && this.fx.any('shares', x)) this.score('other', play); }

    const loser = lie ? maker : by;
    const winner = loser === by ? maker : by, size = s.pile.length;
    this.takePile(loser, lie && loser === 0 && maker === 0, !lie);
    if (winner && loser === 0) this.race(s.seats[winner], 1 + size / 2);
    if (by === 0 && lie && this.has('thief')) this.giveTo(maker, this.most(0, Math.min(2, this.you.hand.length - 1)));
    if (s.rules.learnClaims && maker === 0 && lie && !play.quiet) s.lastBluffSize = play.n;
    // how they feel about you now
    if (maker === 0) for (const p of this.rivals) if (!p.out) this.suspect(p, lie ? 25 * this.fx.val('susRise', 1, { t: this }) : p.seat === by ? -35 : -12);
    if (maker === 0 && !lie) this.fx.fire('baited', x);
    if (s.mode === 'stuck') s.pos = (s.pos + this.stepSize()) % s.order.length;
    s.call = null;
    if (by === 0 && !lie && s.rules.mistakeLimit && s.stats.wrongCalls > s.rules.mistakeLimit)
      return this.finish(false, 'wrongCalls');
    this.done(maker);
  }

  // Nobody called
  passes() {
    const s = this.s, play = s.play, p = s.seats[play.seat];
    this.emit('passed', { seat: play.seat });
    if (play.seat === 0) {
      s.stats[play.lie ? 'liesPassed' : 'truthsPassed']++;
      if (play.lie) { s.streak.lies++; s.streak.truths = 0; } else { s.streak.truths++; s.streak.lies = 0; }
      if (play.n >= 4) s.stats.fourPassed++;
      const cards = s.pile.slice(-play.n).map(e => e.card);
      if (play.lie && !play.trues && play.n >= 3 && cards.every(isCourt)) s.stats.faceLies++;
      this.fx.fire('passing', { t: this, play });
      this.score('play', play);
      this.fx.fire('passed', { t: this, play });
    } else this.race(p, play.n + play.before / 10);
    this.done(play.seat);
  }

  // Rivals at the first gates take their time over the bet
  hurry() { return Math.min(1.1, 0.6 + 0.07 * (this.s.gate - 1)); }
  race(p, units) {
    const s = this.s;
    if (!this.val('race') || s.bet <= 0) return;
    const gain = Math.max(1, Math.round(s.bet * units * this.hurry() / this.val('raceCards')));
    p.score += gain;
    this.emit('race', { seat: p.seat, gain, score: p.score, bet: s.bet });
  }

  // After a play is settled one way or the other
  done(maker) {
    const s = this.s;
    if (s.phase === 'over') return;
    this.fx.fire('settled', { t: this, maker });
    this.look();
    if (!this.you.hand.length) return this.clearDeck('empty');
    if (s.bet > 0 && s.score >= s.bet) return this.finish(true, 'bet');
    if (this.val('race') && s.bet > 0 && this.rivals.some(p => p.score >= s.bet)) return this.finish(false, 'race');
    for (const p of this.rivals) if (!p.out && !this.hand(p).length) { this.goesOut(p); if (s.phase === 'over' || s.last === 'now') { if (s.last === 'now') { s.last = true; this.you.miss = this.you.mute = false; this.turnTo(0); } return; } }
    this.next(maker);
  }

  goesOut(p) {
    const s = this.s;
    if (this.fx.any('dying', { t: this, p })) return;
    if (s.mercy < this.val('mercy') && s.well.length) { s.mercy++; this.emit('stays', { seat: p.seat }); this.draw(p.seat, 4); return; }
    for (const q of this.rivals) if (this.hand(q) === this.hand(p) && !q.out) { q.out = true; this.emit('out', { seat: q.seat, left: this.inPlay.length }); }
    const how = this.val('rivalOut');
    if (how === 'end' || !this.inPlay.length && how === 'stay') return this.finish(false, 'out');
    // Play can continue after a departure only while two independent rivals remain.
    const last = how === 'last' || (how === 'stay' && this.inPlay.filter(q => q.shares == null).length < 2);
    if (last && !s.last) { s.last = 'now'; this.emit('lastturn', {}); }
  }

  // ---------------------------------------------------------------- cards moving

  takePile(seat, caught = false, wrong = false) {
    const s = this.s, p = s.seats[seat];
    let cards = s.pile.map(e => e.card), eaten = false;
    s.pile = [];
    if (seat === 0) {
      s.stats.taken += cards.length; s.stats.pileTaken = Math.max(s.stats.pileTaken || 0, cards.length);
      const x = { t: this, cards, caught };
      if (this.fx.any('swallow', x)) { s.gone.push(...cards); this.emit('swallowed', { cards: cards.map(bare) }); cards = []; eaten = true; }
      const lost = cards.filter(c => c.up === 'natron');
      if (lost.length) { cards = cards.filter(c => !lost.includes(c)); s.gone.push(...lost); this.emit('vanish', { seat: 0, cards: lost, from: 'pile', why: 'natron' }); }
      if (caught && cards.length && this.fx.val('scapegoat', false, x)) { const to = this.after(0); if (to) { this.gain(to, cards); cards = []; } }
    }
    if (cards.length) this.gain(seat, cards);
    const miss = this.val('miss');
    if (!eaten && (miss === 'all' || (miss === 'caller' && wrong))) p.miss = true;
    this.fx.fire('took', { t: this, seat, p, cards, caught });
    if (seat === 0 && caught) {
      const n = this.val('caughtDraw') + (s.rules.caughtDraw > 0 ? this.val('caughtGrow') * (s.caught - 1) : 0);
      if (n > 0) this.draw(0, n, 'caught');
    }
    return cards;
  }

  // Cards from the pile into a hand
  gain(seat, cards) {
    const s = this.s, p = s.seats[seat], hand = this.hand(p), me = seat === 0;
    hand.push(...cards);
    if (me) { this.hide(cards); s.saw.push(...cards.map(c => c.id)); }
    else for (const c of cards) if (c.seal === 'violet') this.makeItem('spell');
    const eaten = this.limitHand(p);
    this.emit('took', { seat, n: cards.length, ...(eaten ? { eaten } : null), cards: me ? this.mine(cards) : cards.map(c => ({ id: c.id })), hand: this.countOf(p), from: 'pile' });
  }
  countOf(p) { return p.seat && this.has('blackout') ? null : this.hand(p).length; }

  draw(seat, n, why = 'effect') {
    const s = this.s, p = s.seats[seat], hand = this.hand(p), cards = s.well.splice(0, Math.min(n, s.well.length));
    if (!cards.length) return 0;
    hand.push(...cards);
    if (seat === 0) this.hide(cards);
    const eaten = this.limitHand(p);
    this.emit('drew', { seat, n: cards.length, ...(eaten ? { eaten } : null), cards: seat === 0 ? this.mine(cards) : null, hand: this.countOf(p), well: s.well.length, why });
    return cards.length;
  }

  // Your cards go back into the well
  putBack(cards, to = 'well') {
    const s = this.s, hand = this.you.hand;
    for (const c of cards) hand.splice(hand.indexOf(c), 1);
    s.well.push(...cards); this.rng.shuffle(s.well);
    if (cards.length) this.emit('gave', { seat: 0, cards: this.mine(cards), hand: hand.length, to });
  }
  giveTo(seat, cards) {
    const hand = this.you.hand;
    if (!cards.length) return;
    for (const c of cards) hand.splice(hand.indexOf(c), 1);
    const p = this.s.seats[seat];
    this.hand(p).push(...cards);
    this.limitHand(p);
    this.emit('gave', { seat: 0, cards: this.mine(cards), hand: hand.length, to: 'thief', by: seat });
  }
  // Cards leave the round for good
  vanish(seat, cards, from, why) {
    const s = this.s, hand = seat == null ? null : this.hand(s.seats[seat]);
    for (const c of cards) { if (hand && hand.includes(c)) hand.splice(hand.indexOf(c), 1); else s.pile = s.pile.filter(e => e.card !== c); }
    s.gone.push(...cards);
    if (cards.length) this.emit('vanish', { seat, cards: seat === 0 || seat == null ? cards : cards.map(c => ({ id: c.id })), from, why });
  }

  // ---------------------------------------------------------------- suspicion and what you can see

  suspect(p, by, drift = false) {
    const s = this.s, all = s.keeper === 'fortytwo' && !drift ? this.rivals.filter(q => !q.out) : [p];
    if (by < 0) by = this.fx.val('susFall', by, { t: this, drift });
    if (!by) return;
    for (const q of all) {
      const was = stepOf(q.sus);
      q.sus = clamp(q.sus + by / (all.length > 1 ? all.length : 1), 0, 100);
      const now = stepOf(q.sus);
      if (now !== was && !this.has('blackout')) this.emit('suspicion', { seat: q.seat, step: now, value: Math.round(q.sus), was });
    }
  }
  calm() { for (const p of this.rivals) if (!p.out) { const was = stepOf(p.sus); p.sus = Math.min(p.sus, 10); if (was && !this.has('blackout')) this.emit('suspicion', { seat: p.seat, step: 0, value: Math.round(p.sus), was }); } }
  mood() { return Math.max(0, ...this.inPlay.map(p => stepOf(p.sus))); }

  // Keep up which cards of theirs you can see, and which of yours they can
  look() {
    const s = this.s, n = this.fx.val('see', 0, { t: this });
    for (const p of this.rivals) {
      if (p.shares != null) continue;
      const ids = p.hand.map(c => c.id);
      p.shown = p.shown.filter(id => ids.includes(id)).slice(0, n);
      if (p.shown.length < n) p.shown.push(...ids.filter(id => !p.shown.includes(id)).slice(0, n - p.shown.length));
    }
    if (this.fx.val('exposes', false, { t: this }) && this.you.hand.length && !this.you.hand.some(c => c.id === s.exposed)) {
      s.exposed = this.rng.pick(this.you.hand).id;
      this.emit('exposed', { card: this.face(this.you.hand.find(c => c.id === s.exposed)) });
    }
  }
  showHands(ms) {
    const s = this.s;
    s.peeks = [{ until: s.at + ms }];
    this.emit('shown', { seat: null, ms, cards: this.inPlay.filter(p => p.shares == null).flatMap(p => p.hand.map(c => ({ seat: p.seat, card: bare(c) }))) });
  }
  // Your next play cannot be called
  seal() { this.s.sealed++; this.emit('sealed', { seat: 0 }); }
  // The rival with the most cards
  fullest() { return this.inPlay.filter(p => p.shares == null).sort((a, b) => b.hand.length - a.hand.length || a.seat - b.seat)[0] || null; }
  // Your most awkward cards for as many from the well
  swap(n) {
    const out = this.most(0, Math.min(n, this.s.well.length, this.you.hand.length)), into = this.s.well.splice(0, out.length);
    for (const c of out) this.you.hand.splice(this.you.hand.indexOf(c), 1);
    this.s.well.push(...out); this.rng.shuffle(this.s.well);
    this.emit('gave', { seat: 0, cards: this.mine(out), hand: this.you.hand.length, to: 'swap' });
    this.you.hand.push(...into); this.hide(into);
    this.emit('drew', { seat: 0, n: into.length, cards: this.mine(into), hand: this.you.hand.length, well: this.s.well.length, why: 'effect' });
  }
  // Enforce a boss's limit before publishing any hand count. A spell may
  // add cards after a rival has picked the cards for its pending claim.
  limitHand(p) {
    if (!p.seat || p.id !== this.s.keeper) return 0;
    const limit = KEEPER_LOGIC[p.id]?.handLimit;
    const hand = this.hand(p);
    if (limit == null || hand.length <= limit) return 0;
    const planned = this.s.turn === p.seat && this.s.plan?.cards;
    const available = planned ? hand.filter(c => !planned.includes(c.id)) : hand;
    const lost = this.rng.sample(available, hand.length - limit);
    this.vanish(p.seat, lost, 'hand', 'swallowed');
    return lost.length;
  }

  // Learn whether the claim that stands is a lie
  canLearn() { const s = this.s; return (s.phase === 'window' || s.phase === 'called') && !!s.play && s.play.seat !== 0 && s.play.learned == null; }
  learn() { const p = this.s.play; if (!this.canLearn()) return false; p.learned = p.lie; this.emit('learned', { seat: p.seat, lie: p.lie }); return true; }

  // ---------------------------------------------------------------- counting

  levelOf(id) { const c = this.s.combos[id]; return c ? c.level : 1; }
  // Heat: extra mult for a play that passes, from the cards already on the pile
  heatOf(cards) { return Math.floor(cards / Math.max(1, this.val('heat'))) * this.fx.val('heatMult', 1, { t: this }); }
  // It takes no nerve to tell a lie that cannot be called, or that would count as the truth
  risky(play) { return !play.sealed && !(play.trues && this.bend().fine); }
  // Every false card that gets past them makes the play worth more
  nerve(falses) { return Math.round((1 + this.val('nerve') * falses) * 100) / 100; }
  // The more rivals at the table, the more a play of yours is worth when it goes well
  crowd() { return 1 + this.val('crowd') * Math.max(0, this.inPlay.length - 1); }
  // A light hand scores more, a heavy one less, measured against what everybody was dealt
  weight() { return Math.round(clamp(1 + this.val('weight') * (this.s.norm - this.you.hand.length), 0.3, 1.6) * 100) / 100; }
  readsFor(play, empties, lieStreak, cards) {
    const list = [readOf(play.trues, play.falses, !!this.bend().loose)];
    if (play.falses === 2 && rankPair(cards)) list.push({ id: 'cuckoo', n: 1 });
    if (play.lie && lieStreak >= 3) list.push({ id: 'web', n: 1 });
    if (empties) list.push({ id: 'lastword', n: 1 });
    return list;
  }

  score(how, play) {
    const s = this.s, mine = how === 'play', held = this.you.hand;
    const cards = (mine ? s.pile.slice(-play.n) : s.pile).map(e => e.card);
    let reads;
    if (mine) reads = this.readsFor(play, !held.length, s.streak.lies, cards);
    else if (how === 'bait') {
      reads = [{ id: 'bait', n: 1 }];
      if (cards.length >= 10) reads.push({ id: 'hayride', n: 1 });
      if (!held.length) reads.push({ id: 'lastword', n: 1 });
    }
    else {
      reads = [{ id: 'catch', n: 1 }];
      if (how === 'catch') {
        if (held.filter(c => this.trueFor(0, c, play.claim)).length >= 3) reads.push({ id: 'proof', n: 1 });
        if (!this.hand(s.seats[play.seat]).length) reads.push({ id: 'gatecrash', n: 1 });
      }
    }
    // own: it is your play that scores, whether it passed or was called and true. played: the cards of that play
    const own = mine || how === 'bait', played = own ? cards.slice(-play.n) : [];
    const x = new Tally({ t: this, how, play, combos: reads, cards, size: s.pile.length, before: play.before, held: held.length, own, played, lie: mine && play.lie, truth: own && !(mine && play.lie), grade: how === 'catch' ? s.call.grade : null, shattered: [] });
    x.has = id => reads.some(r => r.id === id);
    x.suit = (card, suit) => card.up !== 'basalt' && card.suit === suit;             // Malachite is about ranks in this game
    x.falses = played.filter(c => !this.trueFor(0, c, play.claim));

    reads.forEach((r, i) => {
      const level = this.levelOf(r.id), v = this.fx.val('value', valueOf(r, level, s), { t: this, s: x, combo: r });
      x.step({ by: 'combo', id: r.id, name: READS[r.id].name, level, n: r.n, chips: v.chips, [i && !earned(s) ? 'xmult' : 'mult']: v.mult });
    });
    cards.forEach((card, i) => {
      const at = { t: this, s: x, card, i }, nothing = this.fx.val('cardVoid', null, at);
      if (nothing) { x.step({ by: 'gatekeeper', id: s.keeper, card: card.id, chips: 0, text: nothing }); return; }
      x.repeats = (card.seal === 'red' ? 1 : 0) + (card.mark && markSet(s.game)[card.mark]?.score.again ? 1 : 0);
      this.fx.fire('again', at);
      const times = 1 + x.repeats;
      for (let k = 0; k < times; k++) {
        x.step({ by: 'card', card: card.id, ...(k ? { again: true } : null), chips: this.fx.val('cardChips', chipsOf(card), at) });
        this.material(x, card);
        if (card.mark) scoreMark(x, card, k);
        this.fx.fire('card', { ...at, k });
      }
    });
    if (mine) { const heat = this.heatOf(play.before); if (heat > 0) x.step({ by: 'heat', mult: heat }); }
    for (const c of held) if (c.up === 'iron') x.step({ by: 'card', card: c.id, up: 'iron', held: true, xmult: 1.2 });
    this.fx.fire('pile', { t: this, s: x });
    if (mine && play.falses && this.risky(play) && this.nerve(play.falses) !== 1) x.step({ by: 'nerve', xmult: this.nerve(play.falses) });
    if (own && this.crowd() !== 1) x.step({ by: 'crowd', xmult: this.crowd() });
    if (this.weight() !== 1) x.step({ by: 'hand', xmult: this.weight() });
    if (x.grade) x.step({ by: 'grade', grade: x.grade, xchips: x.grade === 'snap' ? 1.2 : 1.1 });

    creditPlay(this, x);
    s.score += x.total;
    if (x.gold$) { s.gold += x.gold$; s.earned += x.gold$; }
    s.stats.best.playScore = Math.max(s.stats.best.playScore, x.total);
    this.emit('score', { seat: 0, how, reads: reads.map(r => r.id), grade: x.grade, steps: x.steps, chips: x.c, mult: x.m, total: x.total, score: s.score, bet: s.bet });
    for (const card of x.shattered) this.shatter(card);
    for (const r of reads) this.practice(r.id);
    return x;
  }

  material(x, card) {
    const who = { by: 'card', card: card.id, up: card.up };
    if (card.up === 'lapis') x.step({ ...who, chips: 30 });
    else if (card.up === 'carnelian') x.step({ ...who, mult: 4 });
    else if (card.up === 'alabaster') { x.step({ ...who, xmult: 1.5 }); if (this.odds(1, 6) && !x.shattered.includes(card)) x.shattered.push(card); }
    else if (card.up === 'basalt') x.step({ ...who, chips: 60 });
    else if (card.up === 'gold') { if (this.odds(1, 3)) x.step({ ...who, gold: 1 }); }
  }
  shatter(card) {
    const s = this.s;
    s.pile = s.pile.filter(e => e.card !== card);
    s.gone.push(card);
    if (!card.temp) s.broken.push(card.id);
    this.emit('shatter', { card });
  }

  // ---------------------------------------------------------------- the end

  finish(won, why) {
    const s = this.s;
    if (s.phase === 'over') return;
    s.phase = 'over'; s.wait = null; s.due = null; s.plan = null; s.last = !!s.last;
    s.result = { won, why, ...(s.killMult ? { killMult: s.killMult } : {}) };
    this.emit('end', { ...s.result, score: s.score, bet: s.bet, gold: s.earned, ms: Math.round(s.real) });
  }

  result() {
    const s = this.s;
    return { ...s.result, score: s.score, bet: s.bet, gold: s.gold, earned: s.earned, ms: Math.round(s.real), dealt: s.plays, laps: s.lap + 1, won$: [], broken: s.broken, added: s.added, held: this.you.hand.map(c => c.id), left: this.you.hand.length, keeper: s.keeper, stats: s.stats, heart: s.heart };
  }

  // ---------------------------------------------------------------- the test panel

  set(change) {
    const s = this.s, done = [];
    s.touched = true;
    for (const [name, value] of Object.entries(change)) {
      if (name === 'claim' && MODES[value]) {
        const all = inRound(s);
        s.mode = value; this.lie(value); s.cursed = null; s.order = orderOf(MODES[value].kind, all); s.pos = 0; s.said = null;
        this.emit('rule', this.rule());
        if (s.phase === 'turn') this.turnTo(s.turn);
      } else if (name === 'bet' || name === 'gold') s[name] = value;
      else if (name in s.rules) s.rules[name] = copy(value);
      else continue;
      done.push(name);
    }
    this.emit('rules', { changed: done });
    if (s.phase === 'turn' && s.turn === 0 && done.includes('turnClock')) s.due = s.rules.turnClock > 0 ? s.at + s.rules.turnClock : null;
  }

  give(what) {
    const s = this.s;
    s.touched = true;
    if (what.joker && this.stock) { const j = this.stock('joker', what.joker); if (j) { s.jokers.push(j); this.dirty(); this.emit('jokerNew', { i: s.jokers.length - 1, id: j.id, key: j.key }); } }
    if (what.card) this.addCards([{ rank: 1, suit: 'S', up: null, seal: null, ...what.card }]);
    if (what.gold) this.addGold(what.gold, 'gift');
    if (what.score) {
      s.score = Math.max(0, s.score + what.score);
      this.emit('score', { seat: 0, how: 'gift', reads: [], grade: null, steps: [], chips: 0, mult: 0, total: what.score, score: s.score, bet: s.bet });
      if (s.bet > 0 && s.score >= s.bet) this.finish(true, 'bet');
    }
  }
  // Extra cards in your hand for this round only
  addCards(list) {
    const s = this.s, cards = list.map(c => ({ ...bare(c), id: `${s.prefix}x${s.nextId++}`, owner: 0, temp: true }));
    this.you.hand.push(...cards);
    this.emit('drew', { seat: 0, n: cards.length, cards: this.mine(cards), hand: this.you.hand.length, well: s.well.length, why: 'effect' });
  }

  // ---------------------------------------------------------------- everything needed to draw

  view() {
    const s = this.s, over = s.phase === 'over', dim = this.has('blackout'), play = s.play, claims = over ? [] : this.claims(), { min, max } = this.limits(0);
    const peeking = s.peeks.some(p => p.until > s.at), next = s.turn === 0 && s.phase === 'turn' ? claims[0] : this.ahead(0, 1)[0] || claims[0];
    const unsure = play && play.quiet && s.phase !== 'over', due = s.phase === 'turn' ? (s.turn === 0 ? s.due : s.plan && s.plan.at) : s.phase === 'window' ? (play.you ? play.clock : null) : s.phase === 'called' ? s.call.until : null;
    const face = e => (e.up || (e.seat === 0 && !s.blind.includes(e.card.id)) ? bare(e.card) : null);
    return {
      ...(s.rules.mistakeLimit && {mistakes: mistakeBudget(s.rules.mistakeLimit, s.stats.wrongCalls, 'table')}),
      at: s.at, phase: s.phase, turn: s.turn, wait: over ? null : s.phase === 'turn' ? (s.turn === 0 ? 'play' : 'auto') : s.phase === 'window' && play.you ? 'call' : 'auto', due: due == null ? null : Math.max(0, due - s.at),
      hand: this.you.hand.map(c => ({ card: this.face(c), hidden: s.blind.includes(c.id), fits: !!next && !s.blind.includes(c.id) && this.trueFor(0, c, next), shown: c.id === s.exposed })),
      claims: claims.map(shown), min, max, open: !over && this.openPlay(), ahead: over ? [] : this.ahead(0).map(shown), fits: claims[0] ? this.you.hand.filter(c => !s.blind.includes(c.id) && this.trueFor(0, c, claims[0])).length : 0,
      pile: { n: unsure ? null : s.pile.length, cards: (unsure ? s.pile.slice(0, -play.n) : s.pile).map(e => ({ id: e.card.id, seat: e.seat, card: face(e) })) },
      play: play && !over ? { seat: play.seat, n: play.quiet ? null : play.n, claim: shown(play.claim), words: spoken(play.claim, play.quiet ? null : play.n), ids: play.quiet ? null : play.ids, open: play.open, sealed: play.sealed, lie: play.seat === 0 ? play.lie : play.learned, you: play.you } : null,
      call: s.call ? { by: s.call.by, seat: s.call.seat, ms: s.call.until - s.at } : null,
      seats: s.seats.map(p => ({ seat: p.seat, id: p.id, name: p.name, cards: p.seat && (dim || (unsure && p.seat === play.seat)) ? null : this.hand(p).length, step: p.seat && !dim ? stepOf(p.sus) : null, value: p.seat && !dim ? Math.round(p.sus) : null, score: p.score || 0, out: !!p.out, miss: !!p.miss,
        barred: !!p.barred || !!p.mute || (!!p.seat && s.plays + (s.phase === 'turn' ? 1 : 0) <= p.noCall), seen: p.seat && p.shares == null ? p.hand.filter(c => peeking || p.shown.includes(c.id)).map(bare) : [] })),
      score: s.score, bet: s.bet, gold: s.gold, lap: s.lap + 1, well: s.well.length, dawn: s.rules.dawn - s.lap <= 10 ? s.rules.dawn - s.lap : null, heat: this.heatOf(s.pile.length), crowd: this.crowd(), weight: this.weight(),
      lies: this.val('lies') > 0 ? Math.max(0, this.val('lies') - s.told.lies) : null, told: { ...s.told }, caught: s.caught, streak: { ...s.streak }, last: !!s.last, sealed: s.sealed > 0, eaten: s.eaten,
      unseen: this.fx.val('counts', false, { t: this }) && claims[0] ? this.unseen(play && s.phase !== 'turn' ? play.claim : claims[0]) : null,
      rule: this.rule(), jokers: this.jokersView(), items: this.itemsView(), slow: s.slow ? { factor: s.slow.factor, ms: s.slow.left } : null,
    };
  }
  // Cards of the claimed kind you have no idea about
  unseen(claim) {
    const s = this.s, fits = c => isTrue(c, claim), all = inRound(s);
    const known = [...this.you.hand, ...s.pile.filter(e => e.seat === 0 || e.up).map(e => e.card), ...this.rivals.flatMap(p => (p.shares == null ? p.hand.filter(c => p.shown.includes(c.id)) : []))];
    return all.filter(fits).length - known.filter(fits).length;
  }
}

// Deck tricks that work at the table
const DECK_TRICKS = {
  orchard: { on: { pile: ({ s }) => {
    if (s.how !== 'play') return;
    if (s.play.trues === 1) s.chips(30);
    if (!s.play.trues) s.xmult(0.75);
  } } },
  barbed_wire: {
    mods: { caughtDraw: v => v + 2 },
    on: { took: ({ t, seat, caught }) => {
      if (seat !== 0 || caught || t.s.stats.wrongCalls !== 1) return;
      t.you.miss = t.you.mute = false;
      t.emit('mute', { seat: 0, on: false });
    } },
  },
  market_day: { on: { pile: ({ s, t }) => {
    if ((s.how === 'bait' || s.how === 'catch') && t.s.stats.catches + t.s.stats.baits === 1) s.gold(3);
  } } },
  lantern_walk: { mods: { see: v => v + 1 }, on: { pile: ({ s }) => {
    if (s.how === 'play' && !s.before) s.xmult(1.5);
  } } },
  switchback: { on: { pile: ({ s }) => {
    if (s.own && s.play.previousSize) s.xmult(s.play.n === s.play.previousSize ? 0.75 : 1.5);
  } } },
  windrows: { on: {
    pile: ({ s }) => { if ((s.how === 'catch' || s.how === 'bait') && s.size >= 6) s.xmult(1.5); },
    wrongCall: ({ t }) => t.draw(0, 2),
  } },
  eggbasket: { on: { pile: ({ s }) => { if (s.how === 'play' && s.play.n === 2) s.xmult(1.5); } } },
  scarecrow: { mods: { dealt: v => v + 1 }, on: { pile: ({ s }) => { if (s.how === 'catch') s.xmult(2); } } },
  fox: { on: { pile: ({ s }) => { if (s.lie) s.xmult(s.play.trues ? 2 : 0.75); } } },
  stampede: { mods: { caughtDraw: v => v + 2 }, on: { pile: ({ s }) => { if (s.how === 'play' && s.play.n >= 3) s.xmult(1.75); } } },
  sprouts: { on: { pile: ({ s }) => { if (s.has('truth')) s.chips(25); } } },
  pasture: { on: { pile: ({ s }) => { if (s.how === 'bait') s.xmult(1.5); } } },
  field: { mods: { susRise: (v, { t }) => t.s.play?.lie && t.s.told.lies === 1 ? v * 0.5 : v } },
  oracle: { mods: { see: v => v + 2 } },
  glass: {
    mods: { cardChips: v => v * 3 },
    on: { card: ({ t, s, card, k }) => { if (!k && t.odds(1, 20) && !s.shattered.includes(card)) s.shattered.push(card); } },
  },
};
