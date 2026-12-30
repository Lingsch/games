import { mistakeBudget } from '../limits.js';
import { earned } from '../scoring.js';
// One round of Slap: a time-driven table. Nothing in here knows about screens or clocks; the caller moves time on.
import { Rng } from '../rng.js';
import { jokerSources } from '../effects.js';
import { scoreMark, markSet } from '../marks.js';
import { BaseTable, copy, bare } from '../table.js';
import { creditPlay } from '../journal.js';
import { Tally } from '../tally.js';
import { chipsOf, isHigh, isSuit } from '../cards.js';
import { COMBOS, START_COMBOS, findCombos, whyWrong, valueOf, comboName, levelKey } from './combos.js';
import { makeRule, describeRule } from './rule.js';
import { levelRules, rivalPace } from './levels.js';
import { DECKS, deckCards, rivalCards } from './decks.js';
import { styleOf } from './rivals.js';
import { JOKER_LOGIC } from './jokers.js';
import { KEEPER_LOGIC } from './gatekeepers.js';
import { AMULET_LOGIC } from './amulets.js';
import { TABLE_SPELLS } from './spells.js';

const LATE = 450;       // this long after somebody takes a pile, your slap is late, not wrong
const PHOTO = 90;       // two hands this close together make a photo finish
const FALLING = 110;    // a rival's hand this far down can't always be pulled back when the next card lands
const FASTEST = 170;    // nobody slaps quicker than this
const FAKER = 0.03;     // on the harder hearts everybody fakes, at least this often a card
const EPS = 1e-6;

// owner is the seat dealt the card, for card backs and effects like Far Bank.
// A shared card is still part of the run's deck even if it started with a rival.
const fromDeck = card => card.owner === 0 || !!card.shared;

export class Table extends BaseTable {
  constructor(state) {
    super(state);
    this.logic = { spells: TABLE_SPELLS };
    this.styles = state.seats.map(p => (p.seat ? styleOf(p.id) : null));
    this.seen = null;
  }

  // ---------------------------------------------------------------- setting up

  static start(o = {}, ready = null) {
    const seed = o.seed == null ? 1 : o.seed;
    const deck = DECKS[o.deck] ? o.deck : 'standard';
    const heart = o.heart || 1;
    const rng = Rng.from(seed, 'slap');
    const rules = levelRules(heart, o.rules);
    const mine = rng.shuffle((o.cards || deckCards(deck)).map(c => ({ ...bare(c), owner: 0 })));
    const guests = (o.rivals && o.rivals.length ? o.rivals : [{ id: 'ipuy', cards: 12 }]).slice(0, 6);
    const prefix = o.prefix || '';

    const seats = [{ seat: 0, id: 'you', name: 'You', stack: rules.shared ? [] : mine }];
    guests.forEach((g, i) => {
      const seat = i + 1;
      seats.push({
        seat, id: g.id || null, name: g.name || styleOf(g.id).name,
        stack: rules.shared ? [] : g.stack ? copy(g.stack) : rivalCards(deck, seat, Math.max(1, g.cards || 12), rng, prefix),
        out: false, score: 0, frozen: 0, barred: false, boost: 1, plan: null, returns: rules.rivalsReturn ? 99 : 0, lurking: false,
      });
    });
    if (rules.shared) {
      mine.forEach((card, i) => {
        const p = seats[i % seats.length];
        card.owner = p.seat;
        card.shared = true;
        p.stack.push(card);
      });
    }
    seats.forEach(p => { p.start = p.stack.length; p.wrongs = 0; });

    const t = new Table({
      v: 1, game: 'slap', seed, rng: rng.s, deck, heart, gate: o.gate || 1, round: o.round || 0, keeper: o.gatekeeper || null,
      rules, rule: o.rule || makeRule(DECKS[deck].rule || [], Rng.from(seed, 'rule'), mine, o.secret, o.round),
      bet: o.bet == null ? 300 : o.bet, score: 0, gold: o.gold || 0, earned: 0,
      at: 0, real: 0, phase: 'deal',
      seats, pile: [], gone: [], air: null, turn: 0, wait: null, due: null, last: 0, rest: 0, beat: null,
      challenge: null, settle: null, early: false, back: null, prev: null, landAt: 0,
      jokers: o.jokers || [], combos: o.combos || {}, known: [...new Set([...(o.known || START_COMBOS), ...(DECKS[deck].learn || [])])], amulets: [...(o.amulets || [])],
      items: o.items || [], itemRoom: o.itemRoom == null ? 2 : o.itemRoom, used: o.used || null,
      uses: {}, dealt: 0, lap: 0, hurry: 1, restless: 0,
      slapsLeft: null, pilesLeft: null, comebacks: 0, edge: null, strikes: rules.strikes, saved: {},
      slow: null, peek: 0, bluff: { used: 0, ready: 0 },
      wins: 0, streak: 0, lastWin: null, burned: 0, knocked: 0, mine: null, poison: null, nextId: 1, prefix,
      taken: [], broken: [], added: [], notes: [],
      stats: { slaps: 0, perfects: 0, wrongs: 0, piles: 0, lostPiles: 0, challenges: 0, knockouts: 0, fooled: 0, comebacks: 0, burned: 0, bigPiles: 0, combos: {}, best: { pileScore: 0, pileCards: 0 } },
      result: null,
    });
    if (ready) ready(t);
    t.begin(o);
    return t;
  }

  begin(o) {
    const s = this.s;
    if (o.short) {                                   // a curse can take cards out of your stack before you start
      const lose = Math.min(o.short, s.seats[0].stack.length - 1);
      for (const c of s.seats[0].stack.splice(0, lose)) s.gone.push(c);
    }
    if (s.keeper) for (const p of s.seats) if (p.id === s.keeper) this.fx.run(this.fx.sources().find(e => e.by === 'gatekeeper') || { off: true }, 'seat', { t: this, p });
    const slaps = this.val('slaps'), piles = this.val('piles');
    s.slapsLeft = slaps > 0 ? slaps : null;
    s.pilesLeft = piles > 0 ? piles : null;
    this.emit('start', { bet: s.bet, seats: s.seats.map(p => ({ seat: p.seat, id: p.id, name: p.name, cards: p.stack.length })) });
    this.tellRule();
    this.fx.fire('start', { t: this });
    if (s.slapsLeft != null) this.emit('slaps', { left: s.slapsLeft });
    if (s.pilesLeft != null) this.emit('piles', { left: s.pilesLeft });
    this.arm();
  }

  static load(obj) {
    const t = new Table(copy(obj)), s = t.s;
    // Older versions could save a scheduled play from an emptied stack, even
    // after that empty play had reached the pile. Never discard real cards.
    const missing = (s.air && !s.air.card) || s.pile.some(e => !e.card);
    if (missing && s.phase !== 'over') {
      if (!s.air?.card) s.air = null;
      s.pile = s.pile.filter(e => e.card);
      s.early = false; s.back = null; s.prev = null;
      if (!s.air && !s.settle) t.arm();
    }
    return t;
  }

  // ---------------------------------------------------------------- effects in play

  sources() {
    const s = this.s, list = [];
    const trick = DECK_TRICKS[DECKS[s.deck].trick];
    if (trick) list.push({ by: 'deck', i: -1, id: s.deck, key: 'deck', st: {}, def: trick });
    for (const id of s.amulets) if (AMULET_LOGIC[id]) list.push({ by: 'amulet', i: -1, id, key: id, st: {}, def: AMULET_LOGIC[id] });
    const blind = s.keeper && KEEPER_LOGIC[s.keeper] && KEEPER_LOGIC[s.keeper].blinds;
    list.push(...jokerSources(s.jokers, JOKER_LOGIC, (j, i) => !!j.off || (blind && i === 0)));
    if (s.keeper && KEEPER_LOGIC[s.keeper]) list.push({ by: 'gatekeeper', i: -1, id: s.keeper, key: 'keeper', st: s, def: KEEPER_LOGIC[s.keeper] });
    return list;
  }
  dirty() { super.dirty(); this.seen = null; }

  // ---------------------------------------------------------------- looking at the table

  live() { const out = []; for (const e of this.s.pile) if (!e.dead) out.push(e.card); return out; }

  known() {
    const list = this.fx.val('known', this.s.known, { t: this });
    return new Set(list);
  }
  look() {
    if (!this.seen) {
      const known = this.known(), bend = this.fx.val('bend', {}, { t: this }), live = this.live();
      this.seen = { known, bend, found: findCombos(live, this.s.rule, known, bend) };
    }
    return this.seen;
  }
  found() { return this.look().found; }
  named(list) { return list.map(c => ({ id: c.id, name: comboName(c), cards: [...c.cards], n: c.n })); }
  levelOf(id) { const c = this.s.combos[levelKey(id)]; return c ? c.level : 1; }

  canSlap(p) { return !p.out && !(p.frozen > this.s.at) && !p.barred; }
  // How long this rival takes to slap a plain double, on average
  speedOf(p) {
    const s = this.s, style = this.styles[p.seat], crowd = this.inPlay.length;
    const base = rivalPace(s.rules, s.gate) * style.speed * p.boost * (1 + (s.rules.crowdDelay ?? .05) * Math.max(0, crowd - 1)) / (1 + 0.12 * s.restless);
    return this.fx.val('rivalMs', base, { t: this, p });
  }
  quickest() { return this.inPlay.filter(p => !p.barred).sort((a, b) => this.plainSpeed(a) - this.plainSpeed(b))[0] || null; }
  plainSpeed(p) { return this.styles[p.seat].speed * p.boost; }
  richest() { return this.inPlay.filter(p => p.stack.length).sort((a, b) => b.stack.length - a.stack.length || a.seat - b.seat)[0] || null; }

  // The next seat round the table that still holds cards. Never `not`.
  after(seat, not = null) {
    const n = this.s.seats.length;
    for (let k = 1; k <= n; k++) {
      const p = this.s.seats[(seat + k) % n];
      if (p.seat !== not && p.stack.length) return p.seat;
    }
    return null;
  }

  chances(card, by, to) {
    if (!isHigh(card)) return 0;
    const { rule, rules } = this.s;
    const base = rule.flipped ? { 1: 1, 13: 2, 12: 3, 11: 4 }[card.rank] : rules.chances[card.rank];
    return Math.max(1, this.fx.val('chances', base, { t: this, by, to, card }));
  }

  // ms between cards that play themselves
  pace() {
    const s = this.s;
    return Math.max(340, this.val('pace') / s.hurry / (1 + 0.1 * s.restless));
  }

  // ---------------------------------------------------------------- what happens by itself

  // The next thing that will happen by itself
  soonest() {
    const s = this.s;
    let best = null;
    const see = (at, what, p) => { if (at != null && (!best || at < best.at)) best = { at, what, p }; };
    for (const p of s.seats) {
      if (p.plan) see(p.plan.tellAt != null ? p.plan.tellAt : p.plan.at, 'hand', p);
      if (p.frozen) see(p.frozen, 'thaw', p);
    }
    if (s.air) see(s.air.at, 'land');
    if (s.edge && s.edge.until != null) see(s.edge.until, 'edge');
    if (s.settle) see(s.settle.at, s.settle.how === 'dawn' ? 'dawn' : 'take');
    see(s.due, 'play');
    return best;
  }

  happen({ what, p }) {
    const s = this.s;
    if (what === 'hand') return this.hand(p);
    if (what === 'thaw') { p.frozen = 0; if (s.pile.length) this.planOne(p); return; }
    if (what === 'land') return this.land();
    if (what === 'dawn') { s.settle = null; return this.lose('time'); }
    if (what === 'take') { const { by, how } = s.settle; s.settle = null; return this.take(by, how, { rank: s.challenge && s.challenge.rank }); }
    if (what === 'play') return this.play(s.turn);
    if (what === 'edge') { this.emit('comeback', { ok: false }); s.edge = null; this.lose('cards'); }
  }

  // ---------------------------------------------------------------- dealing

  // Work out who plays next and how long they wait
  arm() {
    const s = this.s;
    s.due = null; s.wait = null;
    if (s.phase === 'over' || s.air || s.settle) return;
    const c = s.challenge;
    let seat;
    if (c) {
      if (c.left <= 0) return this.unanswered(c.by, 'challenge');
      if (c.seat == null || !s.seats[c.seat].stack.length) {
        const to = this.after(c.seat == null ? c.by : c.seat, c.by);
        if (to == null) return this.unanswered(c.by, 'challenge');
        c.seat = to;
        this.emit('chance', { by: c.by, seat: to, left: c.left, of: c.of });
      }
      seat = c.seat;
    } else {
      seat = s.seats[s.turn].stack.length ? s.turn : this.after(s.turn);
      if (seat == null) return this.unanswered(s.last, 'last');
    }
    // Dawn stops the next deal, not the final score. An unanswered challenge above
    // resolves normally, and a combo on the last card gets the usual slap window.
    if (s.dealt >= s.rules.dawn) {
      if (this.found().length) {
        s.settle = { how: 'dawn', at: s.at + Math.max(200, this.val('grace')) };
        return;
      }
      if (this.lose('time') || s.wait != null || s.settle) return; // a rescue can arm the next deal
    }
    s.turn = seat;
    const deal = this.val('deal');
    let wait = 'auto', ms = null;
    if (seat === 0 && deal !== 'beat') {
      wait = deal === 'timer' ? 'timer' : 'tap';
      if (wait === 'timer') ms = Math.max(800, this.val('flipTime') / s.hurry);
    } else {
      const pace = this.pace(), flight = s.rules.flight;
      if (deal === 'beat') {
        // Cards land exactly on the beat, so the screen can put music under them
        if (!s.beat || Math.abs(s.beat.ms - pace) > EPS) s.beat = { from: s.landAt, ms: pace };
        const early = Math.max(s.at, s.rest) + flight;
        const k = Math.max(Math.ceil((early - s.beat.from) / pace - EPS), Math.round((s.landAt - s.beat.from) / pace) + 1);
        ms = Math.max(0, s.beat.from + k * pace - flight - s.at);
      } else ms = Math.max(pace * this.rng.range(0.85, 1.15), s.rest - s.at);
      ms = Math.max(0, this.fx.val('gap', ms, { t: this, seat }));
      // Keep a slappable pile visible for the original interval, even if every
      // rival missed it. Leave any planned hand (including fakes) alone too.
      if (seat !== 0 && this.playSpeed !== 1 && !this.found().length && !this.rivals.some(p => p.plan)) {
        ms = Math.max(ms / this.playSpeed, s.rest - s.at);
        // The next automatic beat starts from the new landing time.
        if (deal === 'beat') s.beat = null;
      }
    }
    s.wait = wait;
    s.due = ms == null ? null : s.at + ms;
    this.emit('turn', { seat, wait, ms: ms == null ? null : Math.round(ms) });
  }

  // You play your next card
  flip() {
    const s = this.s;
    if (s.phase === 'over' || s.air || s.settle || s.turn !== 0 || (s.wait !== 'tap' && s.wait !== 'timer')) return false;
    this.play(0);
    return true;
  }

  play(seat) {
    const s = this.s, p = s.seats[seat];
    s.due = null; s.wait = null;
    // A loaded timer can predate a burn or theft that emptied this stack.
    if (!p.stack.length) return this.arm();
    const card = p.stack.shift();
    s.back = { seat, turn: seat, last: s.last, challenge: copy(s.challenge) };
    this.fx.fire('play', { t: this, seat, card });
    s.air = { seat, card, at: s.at + s.rules.flight };
    this.emit('play', { seat, card, ms: s.rules.flight });
  }

  land() {
    const s = this.s, { seat, card } = s.air;
    s.air = null;
    s.prev = { at: s.at, combos: this.found() };
    s.pile.push({ card, dead: false, at: s.at });
    s.last = seat; s.landAt = s.at; s.dealt++;
    if (seat === 0) s.mine = { rank: card.rank, suit: card.suit, up: card.up, seal: card.seal, mark: card.mark || null };
    this.seen = null;
    if (s.peek > 0) s.peek--;
    for (const p of this.rivals) {
      if (p.plan && !(p.plan.kind === 'slap' && p.plan.at - s.at < FALLING && this.rng.chance(0.35))) p.plan = null;
    }
    const found = this.found();
    this.emit('land', { seat, card, pile: s.pile.length, combos: this.named(found) });

    if (s.early) {                                    // your hand was already on its way down
      s.early = false;
      if (found.length) return this.hit(0, 0);
      this.miss(0, 0);
      if (s.phase === 'over') return;
    }
    const to = this.after(seat, seat), n = this.chances(card, seat, to);
    if (n > 0) {
      s.challenge = { by: seat, seat: to, rank: card.rank, left: to == null ? 0 : n, of: n };
      this.emit('challenge', { by: seat, seat: to, rank: card.rank, left: s.challenge.left, of: n });
    } else if (s.challenge) {
      s.challenge.left--;
      this.emit('chance', { by: s.challenge.by, seat, left: s.challenge.left, of: s.challenge.of });
    }
    s.turn = this.after(seat);
    if (s.turn == null) s.turn = seat;
    this.fx.fire('land', { t: this, seat, card, combos: found });
    this.passing();
    if (s.phase === 'over') return;
    this.planAll();
    this.arm();
  }

  // What the passing of cards does: laps, hurry, toll, the last chance to slap back in
  passing() {
    const s = this.s, len = this.val('lap');
    if (len > 0 && s.dealt % len === 0) {
      s.lap++;
      this.emit('lap', { lap: s.lap + 1 });
      const hurry = this.val('hurry');
      if (hurry > 0) { s.hurry *= 1 + hurry; this.emit('speed', { factor: +s.hurry.toFixed(3), pace: Math.round(this.pace()) }); }
      const toll = this.val('toll');
      if (toll > 0) this.payToll(toll);
      this.fx.fire('lap', { t: this });
    }
    const calm = s.rules.restless;
    if (calm > 0 && s.dealt > calm && (s.dealt - calm) % 30 === 0) {
      s.restless++;
      this.emit('speed', { factor: +(s.hurry * (1 + 0.1 * s.restless)).toFixed(3), pace: Math.round(this.pace()), why: 'late' });
    }
    if (s.edge && s.edge.until == null && --s.edge.cards <= 0) s.edge.until = s.at + 1100;
    // Warn before dawn. arm() gives the last card a chance to score.
    const dawn = s.rules.dawn - s.dealt;
    if (dawn === 100 || dawn === 50 || dawn === 20) this.emit('dawn', { left: dawn });
  }

  payToll(n) {
    const s = this.s, paid = [];
    for (const p of s.seats) for (let k = 0; k < n && !p.out && p.stack.length > 1; k++) {
      const card = p.stack.shift();
      s.pile.unshift({ card, dead: true, at: s.at });
      paid.push({ seat: p.seat, card });
    }
    if (paid.length) this.emit('toll', { cards: paid });
    this.seen = null;
  }

  // Nobody can answer the last face card: its owner takes the pile unless a slap comes first
  unanswered(by, how) {
    const s = this.s, ms = Math.max(200, this.val('grace'));
    s.settle = { by, how, at: Math.max(s.at, s.landAt) + ms };
    s.due = null; s.wait = null;
    this.emit('unanswered', { by, ms: Math.round(s.settle.at - s.at) });
  }

  // ---------------------------------------------------------------- rivals

  planAll() { for (const p of this.rivals) if (!p.plan) this.planOne(p); }

  planOne(p) {
    const s = this.s, style = this.styles[p.seat], found = this.found(), rng = this.rng, slips = this.val('slips');
    p.plan = null;
    if (!this.canSlap(p) || s.phase === 'over') return;
    if (found.length) {
      if (style.lapse && rng.chance(style.lapse * slips)) return;
      if (style.patient && s.pile.length < style.patient && !rng.chance(0.25)) return;
      const speed = this.speedOf(p);
      let best = Infinity;
      for (const c of found) {
        const d = COMBOS[c.id], sure = style.sure.has(c.id), loves = style.loves.has(c.id), slow = style.slow.has(c.id);
        const skip = sure ? 0 : Math.min(0.85, (d.miss + 0.03) * slips * (loves ? 0.3 : slow ? 2.5 : 1));
        if (rng.chance(skip)) continue;
        best = Math.min(best, rng.around(speed * d.see * (sure ? 0.72 : loves ? 0.82 : slow ? 1.3 : 1), style.spread));
      }
      if (best < Infinity) p.plan = { kind: 'slap', at: s.at + Math.max(FASTEST, best) };
      return;
    }
    if (s.pile.length < 2) return;
    // Nothing to slap: now and then somebody does anyway, or pretends to. The hand comes down before the next card does,
    // and the more people at the table, the less often each of them does it
    const { known, bend } = this.look(), left = this.toNext(), crowd = Math.max(1, this.inPlay.length);
    const close = whyWrong(this.live(), s.rule, known, bend) !== 'nothing';
    if (rng.chance(Math.min(0.5, style.slip * slips * (close ? 3 : 1) / Math.pow(crowd, 0.7)))) {
      p.plan = { kind: 'wrong', at: s.at + Math.max(FASTEST, left * rng.range(0.4, 0.9)) };
      return;
    }
    const bluffs = this.val('bluffs');
    const fake = bluffs > 1 ? Math.max(style.fake, FAKER) * bluffs : style.fake * bluffs;
    if (rng.chance(Math.min(0.4, fake / crowd))) {
      const at = s.at + Math.max(FASTEST + 60, left * rng.range(0.55, 0.9));
      p.plan = { kind: 'fake', at, tellAt: Math.max(s.at + 30, at - 200) };
    }
  }

  // Roughly how long until the next card lands. You turn yours when you like, and most people take about half a second
  toNext() {
    const s = this.s, c = s.challenge, next = c ? c.seat : s.turn;
    if (c && c.left <= 0) return Math.max(200, this.val('grace'));
    if (this.val('deal') === 'beat') return this.pace();
    return next === 0 ? 620 : this.pace() * 0.85 + s.rules.flight;
  }

  // A rival's hand does what it was going to do
  hand(p) {
    const s = this.s, plan = p.plan;
    if (plan.tellAt != null) {
      this.emit('tell', { seat: p.seat, tell: this.styles[p.seat].tell, ms: Math.round(plan.at - plan.tellAt) });
      plan.tellAt = null;
      return;
    }
    p.plan = null;
    if (!this.canSlap(p)) return;
    if (plan.kind === 'fake') { this.emit('bluff', { seat: p.seat, fooled: [] }); this.fx.fire('bluffed', { t: this, seat: p.seat }); return; }
    if (this.found().length) this.hit(p.seat, s.at - s.landAt);
    else this.miss(p.seat, s.at - s.landAt);
  }

  // ---------------------------------------------------------------- slapping

  // Your slap, right now
  slap() {
    const s = this.s;
    if (s.phase === 'over' || this.you.barred) return 'no';
    const live = this.live();
    if (!live.length) {
      const w = s.lastWin;
      if (w && w.seat !== 0 && w.how === 'slap' && s.at - w.at <= LATE) { this.emit('late', { seat: 0, by: w.seat, ms: Math.round(s.at - w.at) }); return 'late'; }
      return 'no';
    }
    if (s.early) return 'no';
    if (this.found().length) { this.hit(0, s.at - s.landAt); return 'hit'; }
    const since = s.prev && s.prev.combos.length ? s.at - s.prev.at : Infinity;
    if (since <= this.fx.val('hold', 0, { t: this })) { this.hit(0, since, s.prev.combos); return 'hit'; }
    if (since <= s.rules.forgive) { this.emit('late', { seat: 0, by: null, ms: Math.round(since) }); return 'late'; }
    if (s.air) { s.early = true; return 'early'; }
    this.miss(0, s.at - s.landAt);
    return 'wrong';
  }

  // A good slap
  hit(seat, ms, combos = this.found()) {
    const s = this.s;
    let grade = null, photo = null;
    if (seat === 0) {
      const g = this.fx.val('grades', { perfect: s.rules.perfect, great: s.rules.great }, { t: this });
      grade = ms <= g.perfect + EPS ? 'perfect' : ms <= g.great + EPS ? 'great' : 'good';
      s.stats.slaps++;
      if (grade === 'perfect') s.stats.perfects++;
      let close = null;
      for (const p of this.rivals) if (p.plan && p.plan.kind === 'slap' && (!close || p.plan.at < close.plan.at)) close = p;
      if (close && close.plan.at - s.at <= PHOTO) photo = { seat: close.seat, ms: Math.max(1, Math.round(close.plan.at - s.at)) };
      this.spendSlap();
    }
    this.emit('slap', { seat, ms: Math.round(ms), grade, combos: this.named(combos), photo });
    this.take(seat, 'slap', { combos, grade, ms });
  }

  // A wrong one
  miss(seat, ms) {
    const s = this.s, p = s.seats[seat], { known, bend } = this.look();
    const why = whyWrong(this.live(), s.rule, known, bend) || 'nothing';
    this.emit('wrong', { seat, ms: Math.round(ms), why });
    if (seat === 0) { s.stats.wrongs++; this.spendSlap(); }
    this.fx.fire(seat === 0 ? 'wrong' : 'rivalWrong', { t: this, seat, why });
    if (p.stack.length) {
      const n = Math.max(0, this.fx.val('burnCards', this.val('burn') + this.val('burnGrow') * p.wrongs, { t: this, seat, wrongs: p.wrongs }));
      p.wrongs++;
      const burned = this.burn(seat, n, 'wrong');
      // A wrong tap can cost several cards, or none if protected.
      if (seat === 0 && burned && s.rules.mistakeLimit) {
        s.burnsUsed = (s.burnsUsed || 0) + 1;
        if (s.burnsUsed > s.rules.mistakeLimit) return this.finish(false, 'burns');
      }
    } else {
      p.wrongs++;
      if (seat === 0) {
        s.strikes--;
        this.emit('strike', { left: Math.max(0, s.strikes) });
        if (s.strikes <= 0) {
          p.barred = true;
          if (s.edge) { s.edge = null; this.emit('comeback', { ok: false }); return this.lose('cards'); }
        }
      } else p.barred = true;
    }
    if (seat === 0 && s.phase !== 'over' && s.slapsLeft === 0) this.lose('slaps');
  }

  spendSlap() {
    const s = this.s;
    if (s.slapsLeft == null) return;
    s.slapsLeft = Math.max(0, s.slapsLeft - 1);
    this.emit('slaps', { left: s.slapsLeft });
  }

  // Reschedule only a pending play. During land() the new challenge has
  // not been read yet. After a capture a play can be due on an empty pile.
  checkTurn(p) {
    const s = this.s;
    if (s.wait && !s.air && !s.settle && s.phase !== 'over' && s.turn === p.seat && !p.stack.length) this.arm();
  }

  // Cards go face down to the bottom of the pile
  burn(seat, n, why = 'effect') {
    const s = this.s, p = s.seats[seat], cards = p.stack.splice(0, Math.min(n, p.stack.length));
    if (!cards.length) return 0;
    for (const card of cards) s.pile.unshift({ card, dead: true, at: s.at });
    this.seen = null;
    this.emit('burn', { seat, cards, left: p.stack.length, why });
    if (seat === 0) {
      // Remember the actual exposed entry through save, turnover and rewind.
      // Every burn still costs cards. The two Rare jokers pay once per face.
      const top = why === 'wrong' && s.pile[s.pile.length - 1];
      s.burnCredit ??= s.burned;
      s.burned += cards.length;
      s.stats.burned += cards.length;
      if (!top || !top.burnPaid) {
        if (top) top.burnPaid = true;
        s.burnCredit += cards.length;
        this.fx.fire('burned', { t: this, seat, cards, why });
      }
    } else this.fx.fire('rivalBurned', { t: this, seat, cards, why });
    if (seat === 0) for (const c of cards) if (c.seal === 'violet') this.makeItem('spell');
    this.checkTurn(p);
    return cards.length;
  }

  // You fake a slap. Rivals who fall for it slap for real and burn cards.
  bluff() {
    const s = this.s;
    if (s.phase === 'over' || s.air || !this.live().length || s.at < s.bluff.ready || this.you.barred) return false;
    s.bluff.ready = s.at + 2200;
    const found = this.found(), fooled = [];
    for (const p of this.rivals) {
      if (!this.canSlap(p) || (!p.stack.length && !p.lurking)) continue;
      if (found.length) { if (p.plan && p.plan.kind === 'slap') p.plan.at = Math.max(s.at + 60, s.at + (p.plan.at - s.at) * 0.5); continue; }
      const chance = this.fx.val('fool', this.styles[p.seat].nerve, { t: this, p }) * Math.pow(0.72, s.bluff.used);
      if (this.rng.chance(chance)) fooled.push(p.seat);
    }
    s.bluff.used++;
    this.emit('bluff', { seat: 0, fooled });
    for (const seat of fooled) {
      s.stats.fooled++;
      s.seats[seat].plan = null;
      this.miss(seat, s.at - s.landAt);
      this.fx.fire('fooled', { t: this, seat });
    }
    return true;
  }

  // ---------------------------------------------------------------- winning a pile

  take(seat, how, info = {}) {
    const s = this.s, me = seat === 0, p = s.seats[seat];
    const loser = how === 'challenge' && s.challenge ? s.challenge.seat : null;
    for (const r of this.rivals) r.plan = null;
    s.settle = null; s.due = null; s.wait = null; s.back = null; s.prev = null; s.early = false;

    if (me) {
      s.wins++; s.streak++; s.stats.piles++;
      if (how === 'challenge') s.stats.challenges++;
      this.fx.fire('taking', { t: this, how, ...info });               // before it scores: the Devourer bites here
      const x = this.count(how, info);
      creditPlay(this, x);
      s.score += x.total;
      if (x.gold$) { s.gold += x.gold$; s.earned += x.gold$; }
      s.stats.best.pileScore = Math.max(s.stats.best.pileScore, x.total);
      s.stats.best.pileCards = Math.max(s.stats.best.pileCards, s.pile.length);
      if (s.pile.length >= 12) s.stats.bigPiles++;
      this.emit('score', { seat: 0, how, grade: x.grade, steps: x.steps, chips: x.c, mult: x.m, total: x.total, score: s.score, bet: s.bet });
      for (const card of x.shattered) this.shatter(card);
      for (const c of how === 'slap' ? info.combos : [{ id: 'challenge' }]) this.practice(levelKey(c.id), c.id);
    } else {
      s.streak = 0; s.stats.lostPiles++;
      if (this.val('race')) {
        const weight = how === 'slap' ? 1 + 0.12 * (info.combos.length - 1) : 1;
        const gain = Math.max(1, Math.round(s.bet * (this.live().length * weight) / (this.val('raceCards') * (DECKS[s.deck].slow || 1))));
        p.score += gain;
        this.emit('race', { seat, gain, score: p.score, bet: s.bet });
      }
    }

    const cards = s.pile.map(e => e.card), back = [];
    s.pile = []; s.challenge = null; this.seen = null;
    const kept = me ? cards : cards.filter(c => (c.up === 'natron' && fromDeck(c) ? (back.push(c), false) : true));
    p.stack.push(...kept);
    if (this.val('order') === 'shuffle') this.rng.shuffle(p.stack);
    if (me) for (const c of cards) if (c.owner !== 0 && !s.taken.some(x => x.id === c.id)) s.taken.push(bare(c));
    s.lastWin = { seat, how, at: s.at };
    this.emit('win', { seat, how, cards: kept, stack: p.stack.length });
    if (back.length) { this.you.stack.push(...back); this.emit('return', { seat: 0, cards: back }); }

    if (me) {
      this.you.barred = false; s.strikes = s.rules.strikes;
      if (s.edge) { s.edge = null; s.stats.comebacks++; this.emit('comeback', { ok: true }); }
      this.fx.fire('won', { t: this, how, cards, loser, ...info });
    } else {
      if (p.lurking) { p.lurking = false; p.returns--; this.emit('returned', { seat }); }
      this.fx.fire('lostPile', { t: this, seat, how, cards });
    }
    if (s.pilesLeft != null) { s.pilesLeft--; this.emit('piles', { left: s.pilesLeft }); }

    s.turn = seat; s.last = seat;
    s.rest = s.at + s.rules.rest;
    if (!this.afterPile(seat) && s.phase !== 'over') this.arm();
  }

  // Who is out, and is it over? True if the round ended.
  afterPile(by) {
    const s = this.s;
    this.knockouts(by);
    const swept = this.val('sweep') && !this.inPlay.length;
    if (s.bet > 0 && s.score >= s.bet && !(swept && s.rules.killMult)) { this.finish(true, 'bet'); return true; }
    if (swept) { this.clearDeck('sweep'); return true; }
    if (this.val('race')) {
      const ahead = s.bet > 0 && this.rivals.find(p => p.score >= s.bet);
      if (ahead && this.lose('race')) return true;
    }
    if (s.pilesLeft != null && s.pilesLeft <= 0 && this.lose('piles')) return true;
    if (s.slapsLeft === 0 && this.lose('slaps')) return true;
    if (!this.you.stack.length && !s.edge) {
      const max = this.val('comebacks');
      if (max < 0 || s.comebacks < max) {
        s.comebacks++; s.strikes = s.rules.strikes;
        s.edge = { cards: this.val('comebackCards'), until: null };
        this.emit('edge', { cards: s.edge.cards, uses: max < 0 ? null : max - s.comebacks, strikes: s.strikes });
      } else if (this.lose('cards')) return true;
    }
    return false;
  }

  knockouts(by) {
    const s = this.s;
    for (const p of this.rivals) {
      if (p.out || p.stack.length) continue;
      if (p.returns > 0 && !p.lurking) { p.lurking = true; this.emit('lurk', { seat: p.seat, uses: p.returns }); continue; }
      p.returns = 0; p.lurking = false;
      if (this.fx.any('dying', { t: this, p, by })) continue;            // a gatekeeper may refuse to go
      p.out = true;
      s.knocked++;
      this.emit('knockout', { seat: p.seat, by, left: this.inPlay.length });
      if (by === 0) {
        s.stats.knockouts++;
        this.addGold(this.fx.val('knockoutPay', 2, { t: this, p }), 'knockout');
        this.fx.fire('knockout', { t: this, p });
      }
    }
  }

  // ---------------------------------------------------------------- counting a pile

  count(how, info) {
    const s = this.s, live = this.live(), smudge = !!this.look().bend.smudge;
    const x = new Tally({ t: this, how, combos: info.combos || [], grade: info.grade || null, ms: info.ms, rank: info.rank, cards: live, size: s.pile.length, top: live[live.length - 1] || null, shattered: [] });
    x.has = id => x.combos.some(c => c.id === id || (id === 'run' && (c.id === 'climb' || c.id === 'fall') && c.n >= 3));
    x.suit = (card, suit) => isSuit(card, suit, smudge);

    const base = how === 'slap' ? x.combos : [{ id: 'challenge', rank: info.rank || null, n: 1 }];
    base.forEach((c, i) => {
      const level = this.levelOf(c.id), v = this.fx.val('value', valueOf(c, level, s), { t: this, s: x, combo: c });
      x.step({ by: 'combo', id: c.id, name: comboName(c), ...(c.rank ? { rank: c.rank } : null), n: c.n, level, chips: v.chips, [i && !earned(s) ? 'xmult' : 'mult']: v.mult });
    });

    for (let i = 0; i < live.length; i++) {
      const card = live[i], at = { t: this, s: x, card, i };
      const nothing = this.fx.val('cardVoid', null, at);
      if (nothing) { x.step({ by: 'gatekeeper', id: s.keeper, card: card.id, chips: 0, text: nothing }); continue; }
      x.repeats = (card.seal === 'red' ? 1 : 0) + (card.mark && markSet(s.game)[card.mark]?.score.again ? 1 : 0);
      this.fx.fire('again', at);
      const times = 1 + x.repeats;
      for (let k = 0; k < times; k++) {
        x.step({ by: 'card', card: card.id, ...(k ? { again: true } : null), chips: this.fx.val('cardChips', chipsOf(card), at) });
        this.material(x, card);
        if (card.mark) scoreMark(x, card, k);
        this.fx.fire('card', { ...at, k });
      }
    }
    // Burned cards lie face down and are worth nothing, unless the table says so
    if (this.val('deadScore')) for (const e of s.pile) if (e.dead) x.step({ by: 'card', card: e.card.id, dead: true, chips: chipsOf(e.card) });
    for (const c of this.you.stack) if (c.up === 'iron') x.step({ by: 'card', card: c.id, up: 'iron', held: true, xmult: 1.1 });
    this.fx.fire('pile', { t: this, s: x });
    if (x.grade && x.grade !== 'good') {
      const g = this.fx.val('gradeMult', x.grade === 'perfect' ? s.rules.perfectMult : s.rules.greatMult, { t: this, s: x });
      x.step({ by: 'grade', grade: x.grade, xmult: g });
    }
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

  // ---------------------------------------------------------------- the end

  // Something should end the round badly. True if it really does, false if a joker saved you.
  lose(why) {
    const s = this.s;
    if (s.phase === 'over') return true;
    if (this.fx.any('save', { t: this, why })) return false;
    this.finish(false, why);
    return true;
  }

  // Back from the brink with some cards in hand
  revive(cards, why, e) {
    const s = this.s;
    this.addToStack(cards);
    if (s.edge) { s.edge = null; }
    this.you.barred = false; s.strikes = s.rules.strikes;
    if (s.slapsLeft === 0) { s.slapsLeft = 5; this.emit('slaps', { left: 5 }); }
    if (s.pilesLeft != null && s.pilesLeft <= 0) { s.pilesLeft = 5; this.emit('piles', { left: 5 }); }
    if (s.dealt >= s.rules.dawn) s.dealt = s.rules.dawn - 60;
    for (const p of this.rivals) if (s.bet > 0 && p.score >= s.bet) { p.score = Math.floor(s.bet / 2); this.emit('race', { seat: p.seat, gain: 0, score: p.score, bet: s.bet }); }
    this.emit('saved', { i: e ? e.i : -1, id: e ? e.id : null, cards: cards.length, why });
    if (!s.air && !s.settle && s.due == null && s.wait == null && s.pile.length) this.arm();
  }

  finish(won, why) {
    const s = this.s;
    if (s.phase === 'over') return;
    for (const p of s.seats) p.plan = null;
    s.phase = 'over'; s.due = null; s.settle = null; s.wait = null;
    s.result = { won, why, ...(s.killMult ? { killMult: s.killMult } : {}) };
    this.emit('end', { ...s.result, score: s.score, bet: s.bet, gold: s.earned, ms: Math.round(s.real) });
  }

  // What the run wants to know afterwards
  result() {
    const s = this.s, mine = this.you.stack;
    return {
      ...s.result, score: s.score, bet: s.bet, gold: s.gold, earned: s.earned, ms: Math.round(s.real), dealt: s.dealt,
      won$: s.taken, broken: s.broken, added: s.added, held: mine.map(c => c.id), left: mine.length,
      keeper: s.keeper, wrongs: s.stats.wrongs, stats: s.stats, heart: s.heart,
    };
  }

  // ---------------------------------------------------------------- things jokers, spells and gatekeepers do

  // seat null: every rival. ms Infinity: for the rest of the round
  freeze(seat, ms) {
    const s = this.s;
    for (const p of this.rivals) if (!p.out && (seat == null || p.seat === seat)) {
      if (ms === Infinity) p.barred = true; else p.frozen = Math.max(p.frozen || 0, s.at + ms);
      if (p.plan) p.plan = null;
    }
    this.emit('freeze', { seat, ms: ms === Infinity ? null : ms });
  }

  // The last card played goes back where it came from
  canRewind() { const s = this.s; return !!s.back && !s.air && s.pile.length > 0 && !s.pile[s.pile.length - 1].dead && s.phase !== 'over'; }
  rewind() {
    if (!this.canRewind()) return false;
    const s = this.s, { card } = s.pile.pop(), b = s.back;
    s.seats[b.seat].stack.unshift(card);
    s.challenge = b.challenge; s.turn = b.turn; s.last = b.last; s.back = null; s.prev = null; s.settle = null; s.early = false;
    s.landAt = s.at; s.rest = s.at + Math.max(1100, s.rules.rest); s.beat = null;
    for (const p of this.rivals) p.plan = null;
    this.seen = null;
    this.emit('rewind', { card, seat: b.seat });
    if (s.pile.length) this.planAll();
    this.arm();
    return true;
  }

  // Take cards out of a rival's stack. They go under yours.
  steal(seat, n = 1, test = null, why = null) {
    const s = this.s, p = s.seats[seat], got = [];
    if (!p || p.out) return 0;
    for (let k = 0; k < n; k++) {
      const list = test ? p.stack.filter(test) : p.stack;
      if (!list.length) break;
      const card = test ? this.rng.pick(list) : list[0];
      p.stack.splice(p.stack.indexOf(card), 1);
      this.you.stack.push(card);
      if (card.owner !== 0 && !s.taken.some(x => x.id === card.id)) s.taken.push(bare(card));
      got.push(card);
      this.emit('steal', { from: seat, card, ...(why ? { why } : null) });
    }
    if (got.length) this.checkTurn(p);
    return got.length;
  }

  // Copies of cards that exist only for this round
  copies(cards) { return cards.map(c => ({ ...bare(c), id: `${this.s.prefix}x${this.s.nextId++}`, owner: 0, temp: true })); }
  addToStack(cards) { this.you.stack.push(...cards); if (cards.length) this.emit('extra', { cards, stack: this.you.stack.length }); }
  yourDeck() {
    const s = this.s, cards = [...s.seats.flatMap(p => p.stack), ...s.pile.map(e => e.card), ...s.gone];
    if (s.air) cards.push(s.air.card);
    return cards.filter(c => fromDeck(c) && !c.temp && !s.broken.includes(c.id));
  }

  // Khepri turns the cards over: what was on the bottom is on top. Burned cards stay where they are.
  turnOver() {
    const s = this.s, dead = s.pile.filter(e => e.dead), live = s.pile.filter(e => !e.dead).reverse();
    s.pile = [...dead, ...live];
    s.back = null; s.prev = null; this.seen = null;
    this.emit('turnover', { pile: s.pile.map(e => e.card.id), combos: this.named(this.found()) });
  }

  // Ammit eats from the bottom of the pile. Those cards are gone for the round.
  eat(n) {
    const s = this.s, cards = s.pile.splice(0, Math.max(0, n)).map(e => e.card);
    if (!cards.length) return;
    s.gone.push(...cards);
    this.seen = null;
    this.emit('eat', { cards });
  }

  // A rival comes back with as many cards as they sat down with
  refill(p) {
    const s = this.s;
    p.stack = rivalCards(s.deck, p.seat, Math.max(10, p.start), this.rng, `${s.prefix}b${s.nextId++}`);
    this.emit('refill', { seat: p.seat, cards: p.stack });
  }

  see(n) { this.s.peek = n; this.emit('peek', { cards: this.forecast(n), ms: null }); }

  shatter(card) {
    const s = this.s, i = s.pile.findIndex(e => e.card.id === card.id);
    if (i >= 0) s.pile.splice(i, 1);
    s.gone.push(card);
    if (fromDeck(card) && !card.temp) {
      s.broken.push(card.id);
      // A card may already have been captured on an earlier trip around the table.
      s.taken = s.taken.filter(c => c.id !== card.id);
    }
    this.seen = null;
    this.emit('shatter', { card });
  }

  // The next n cards to come, if nobody slaps
  forecast(n) {
    const s = this.s, at = s.seats.map(() => 0), out = [];
    const has = i => i != null && s.seats[i].stack.length > at[i];
    const next = (from, not = null) => { for (let k = 1; k <= s.seats.length; k++) { const i = (from + k) % s.seats.length; if (i !== not && has(i)) return i; } return null; };
    let turn = s.turn, ch = s.challenge ? { ...s.challenge } : null;
    const lands = (seat, card) => {
      const to = next(seat, seat), k = this.chances(card, seat, to);
      if (k > 0) ch = { by: seat, seat: to, left: to == null ? 0 : k }; else if (ch) ch.left--;
      turn = next(seat);
    };
    if (s.air) { out.push({ seat: s.air.seat, card: bare(s.air.card) }); lands(s.air.seat, s.air.card); }
    while (out.length < n) {
      let seat;
      if (ch) { if (ch.left <= 0) break; if (!has(ch.seat)) ch.seat = next(ch.seat == null ? ch.by : ch.seat, ch.by); seat = ch.seat; }
      else seat = has(turn) ? turn : next(turn == null ? s.last : turn);
      if (seat == null) break;
      const card = s.seats[seat].stack[at[seat]++];
      out.push({ seat, card: bare(card) });
      lands(seat, card);
    }
    return out.slice(0, n);
  }

  // ---------------------------------------------------------------- the test panel

  // Change any table rule right now. Also takes: rule (a slap rule id or list), bet, gold, score
  set(change) {
    const s = this.s, done = [];
    s.touched = true;
    for (const [name, value] of Object.entries(change)) {
      if (name === 'rule') {
        const ids = Array.isArray(value) ? value : [value];
        s.rule = makeRule(ids[0] === 'all' ? [] : ids, this.rng, s.seats.flatMap(p => p.stack));
        this.seen = null; this.tellRule();
      } else if (name === 'bet' || name === 'gold') s[name] = value;
      else if (name in s.rules) {
        s.rules[name] = copy(value);
        if (name === 'slaps') { s.slapsLeft = value > 0 ? value : null; if (value > 0) this.emit('slaps', { left: value }); }
        if (name === 'piles') { s.pilesLeft = value > 0 ? value : null; if (value > 0) this.emit('piles', { left: value }); }
        if (name === 'rivalsReturn') for (const p of this.rivals) p.returns = value ? 99 : 0;
      } else continue;
      done.push(name);
    }
    this.emit('rules', { changed: done });
    if (s.phase !== 'over' && !s.air && !s.settle && done.some(n => n === 'deal' || n === 'pace' || n === 'flipTime')) this.arm();
    if (s.pile.length) for (const p of this.rivals) if (!p.plan) this.planOne(p);
  }

  // Hand yourself something: { joker: id }, { card: { rank, suit, up, seal } }, { score: 500 }, { gold: 10 }
  give(what) {
    const s = this.s;
    s.touched = true;
    if (what.joker && this.stock) { const j = this.stock('joker', what.joker); if (j) { s.jokers.push(j); this.dirty(); this.emit('jokerNew', { i: s.jokers.length - 1, id: j.id, key: j.key }); } }
    if (what.card) this.addToStack([{ id: `${s.prefix}x${s.nextId++}`, rank: 1, suit: 'S', up: null, seal: null, ...what.card, owner: 0, temp: true }]);
    if (what.gold) this.addGold(what.gold, 'gift');
    if (what.score) {
      s.score = Math.max(0, s.score + what.score);
      this.emit('score', { seat: 0, how: 'gift', grade: null, steps: [], chips: 0, mult: 0, total: what.score, score: s.score, bet: s.bet });
      if (s.bet > 0 && s.score >= s.bet) this.finish(true, 'bet');
    }
  }

  tellRule() { this.emit('rule', describeRule(this.s.rule)); }

  // ---------------------------------------------------------------- everything needed to draw

  view() {
    const s = this.s, dark = this.val('darkAfter');
    const over = s.phase === 'over';
    const due = s.settle ? s.settle.at : s.due;
    return {
      ...(s.rules.mistakeLimit && {mistakes: mistakeBudget(s.rules.mistakeLimit, s.burnsUsed || 0, 'gate')}),
      at: s.at, phase: over ? 'over' : s.settle ? 'settle' : 'deal', turn: s.turn, wait: s.wait,
      due: due == null || over ? null : Math.max(0, due - s.at),
      pile: s.pile.map(e => ({ card: bare(e.card), dead: e.dead, dark: !e.dead && dark > 0 && s.at - e.at > dark })),
      air: s.air ? { seat: s.air.seat, card: bare(s.air.card), ms: s.air.at - s.at } : null,
      challenge: s.challenge ? { ...s.challenge } : null,
      seats: s.seats.map(p => ({ seat: p.seat, id: p.id, name: p.name, cards: p.stack.length, start: p.start, out: !!p.out, score: p.score || 0, frozen: p.frozen > s.at ? p.frozen - s.at : 0, barred: !!p.barred, lurking: !!p.lurking })),
      score: s.score, bet: s.bet, gold: s.gold, lap: s.lap + 1, dealt: s.dealt, dawn: Math.max(0, s.rules.dawn - s.dealt), speed: s.hurry * (1 + 0.1 * s.restless), pace: this.pace(),
      slow: s.slow ? { factor: s.slow.factor, ms: s.slow.left } : null,
      next: this.fx.val('oracle', false, { t: this }) && this.you.stack.length ? bare(this.you.stack[0]) : null,
      peek: s.peek > 0 ? this.forecast(s.peek) : [],
      slaps: s.slapsLeft, piles: s.pilesLeft,
      edge: s.edge ? { cards: Math.max(0, s.edge.cards), strikes: s.strikes } : null,
      comebacks: this.val('comebacks') < 0 ? null : Math.max(0, this.val('comebacks') - s.comebacks),
      jokers: this.jokersView(), items: this.itemsView(),
      bluff: { ready: !over && !s.air && s.at >= s.bluff.ready && this.live().length > 0, ms: Math.max(0, s.bluff.ready - s.at) },
      rule: describeRule(s.rule), poison: s.poison,
      combos: over ? [] : this.named(this.found()),
      wins: s.wins, streak: s.streak, burned: s.burned,
    };
  }
}

// Deck tricks that work at the table
const DECK_TRICKS = {
  oracle: { mods: { oracle: true } },
  blackout: { mods: { darkAfter: 1100 } },
  glass: {
    mods: { cardChips: (v, { card }) => (fromDeck(card) ? v * 3 : v) },
    on: { card: ({ t, s, card, k }) => { if (!k && fromDeck(card) && t.odds(1, 30) && !s.shattered.includes(card)) s.shattered.push(card); } },
  },
};

