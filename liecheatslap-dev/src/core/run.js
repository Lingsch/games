// A run: gates, tables, gold, the shop, items and saves. Knows nothing about slapping or lying: the game it is
// given supplies decks, jokers, rivals and the table itself (see src/core/slap/game.js for the shape).
import { mistakeLimit, gateBurns } from './limits.js';
import { currentCurve, targetFactor, endlessFactor } from './pressure.js';
import { creditGold, enlist, newJournal, recordTable } from './journal.js';
import { Rng } from './rng.js';
import { Effects, jokerSources, freshState } from './effects.js';
import { SPELL_LOGIC, CURSE_LOGIC, AMULET_MODS, OMEN_LOGIC, worksOnDeck } from './items.js';
import { markPool, markSet } from './marks.js';
import { checkLive, castLive, isUpgrade, canCarry } from './live-cards.js';

const copy = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const ok = { ok: true };
const no = why => ({ ok: false, why });
// Starter offers work without another purchase, a particular boss or a mark.
const starters = {
  slap: ['jackal_pup','mud_brick','carnelian_bead','gold_ring','obsidian_flake','papyrus_stem'],
  lie: ['stray_dog','limestone_block','heart_scarab','bright_faience','digging_stick','lotus_pond'],
  cheat: ['spurs','lasso','saddle','colt'],
};
const KINDS = ['small', 'big', 'gatekeeper'];
// Draw each regular stock slot from one pool. Services and omen gifts are separate.
const MARKET_ODDS = [['joker',45], ['spell',20], ['god',20], ['curse',10], ['legend',5]];

export const FINISH_PRICE = { gilded: 2, painted: 3, jeweled: 5, ka: 5 };
const FINISH_CHANCE = [['gilded', 0.020], ['painted', 0.014], ['jeweled', 0.005], ['ka', 0.003]];
// Later stalls have a better chance of a specialist, even on the first heart.
const rarityAt = gate => {
  const n = Math.min(7, Math.max(0, gate - 1));
  return { C: 70 - n * 3, U: 25 + n * 2, R: 5 + n };
};

export const GAME_LIST = {};                    // filled by index.js, so a saved run can find its game again

export class Run {
  constructor(state, game = GAME_LIST[state.game]) {
    this.s = state;
    this.game = game;
    this.rng = new Rng(state.rng);
    this.table = null;
    this.log = [];
    this.fx = new Effects(() => this.sources(), { say: (e, text) => this.did({ type: 'joker', i: e.i, id: e.id, text }), die: e => this.destroyJoker(e.key) });
  }

  // ---------------------------------------------------------------- starting, saving

  static start(o) {
    const game = GAME_LIST[o.game || 'slap'];
    if (o.seed == null) throw new Error('A run needs a seed');
    const deck = game.decks[o.deck] ? o.deck : 'standard';
    const heart = Math.max(1, Math.min(8, o.heart || 1));
    const mode = o.mode || 'run';
    // Lie and Classic always split one deck. An explicit Slap opt-out applies only to this run.
    const shared = game.id !== 'slap' || mode === 'classic' || (o.shared ?? o.rules?.shared ?? true);
    const run = new Run({
      v: 1, game: game.id, mode, ...(mode === 'run' && o.curve !== 25 ? {curve: [26,261,280,340].includes(o.curve) ? o.curve : currentCurve} : {}), seed: String(o.seed), rng: Rng.from(o.seed, 'run').s, deck, heart,
      gate: 1, round: 0, gates: o.gates || 8, endless: false, phase: 'offer',
      gold: o.gold == null ? 4 : o.gold,
      jokers: [], items: [], amulets: [], omens: [], thin: 0, used: null,
      cards: game.startCards(deck), combos: {}, known: [...new Set([...game.startCombos, ...(game.decks[deck].learn || [])])],
      rules: copy(o.rules || {}), shared, rivals: o.rivals || null,
      locked: o.profile ? o.profile.locked(game.id) : [], touched: false,
      keepers: {}, offer: null, shop: null, jar: null, after: null, amulet: null, found: {}, wonCards: [], nextKey: 1, nextCard: 1,
      stats: { rounds: 0, tables: 0, skipped: 0, godsUsed: 0, spellsUsed: 0, cursesUsed: 0, jokersBought: 0, spent: 0, mostGold: 0, keepers: 0, combos: {}, best: {} },
      result: null, journal: newJournal(),
    }, game);
    if (mode === 'classic') { run.s.rules = { ...game.classicRules(o), ...run.s.rules }; run.s.gates = 1; }
    if (game.id === 'slap') run.s.rules.shared = shared;
    // A regular Cheat run keeps its original rules when resumed or restarted.
    if (game.id === 'cheat' && mode === 'run' && run.s.curve === currentCurve && o.cheatVersion !== 0)
      run.s.rules.cheatVersion = o.cheatVersion ?? 366;
    else delete run.s.rules.cheatVersion;
    const limit = mode === 'run' && run.s.curve === currentCurve && mistakeLimit(game.id, heart);
    if (limit && o.mistakeLimit !== 0) run.s.rules.mistakeLimit = o.mistakeLimit ?? limit;
    else delete run.s.rules.mistakeLimit;
    run.deal();
    return run;
  }

  save() {
    const out = copy(this.s);
    if (this.table && this.s.phase === 'table') out.table = this.table.save();
    return out;
  }

  static load(obj) {
    const state = copy(obj), saved = state.table;
    delete state.table;
    if (!state.journal) {
      state.journal = newJournal(true);
      for (const j of state.jokers) enlist(state.journal,j);
    }
    const run = new Run(state);
    if (!run.game.decks[state.deck]) throw new Error('This deck has been retired.');
    if (state.game === 'lie' && ['offer', 'table'].includes(state.phase) &&
        state.offer?.rivals.filter(r => r.shares == null).length < 2) {
      // A pre-farm table can have just two hands. Re-offer that table with the new seating.
      if (saved) state.stats.tables = Math.max(0, state.stats.tables - 1);
      run.deal();
      return run;
    }
    if (saved) {
      run.table = run.game.Table.load(saved);
      // the table works on the run's own jokers, items and levels, not on copies
      Object.assign(run.table.s, { jokers: run.s.jokers, items: run.s.items, combos: run.s.combos });
      run.link();
    }
    return run;
  }

  link() {
    this.table.journal = this.s.journal;
    if (this.s.curve === currentCurve) this.table.s.curve = this.s.curve;
    this.table.stock = (kind, id) => this.make(kind, id);
    this.table.onCast = id => {
      this.own('spell', id);
      this.s.stats.spellsUsed++;
      this.s.used = id;
    };
    this.table.dirty();
  }

  // Small events for the screen, collected while something happens. take() hands them over.
  did(e) { this.log.push(e); }
  collect() { const l = this.log; this.log = []; return l; }

  // ---------------------------------------------------------------- effects

  sources() {
    const list = [];
    for (const id of this.s.amulets) if (AMULET_MODS[id]) list.push({ by: 'amulet', i: -1, id, key: id, st: {}, def: AMULET_MODS[id] });
    list.push(...jokerSources(this.s.jokers, this.game.jokerLogic));
    return list;
  }
  dirty() { this.fx.dirty(); if (this.table) this.table.dirty(); }
  val(name, base, x = {}) { return this.fx.val(name, base, { run: this, ...x }); }
  odds(n, of) { return this.rng.chance(n / of); }

  // ---------------------------------------------------------------- tables

  stream(...label) { return Rng.from(this.s.seed, ...label); }

  // Which gatekeeper stands at a gate. Nobody comes twice until everybody has been.
  keeperAt(gate, skip = null) {
    const s = this.s;
    if (s.keepers[gate] && s.keepers[gate] !== skip && this.game.keeperFits(this, s.keepers[gate])) return s.keepers[gate];
    const all = Object.values(this.game.gatekeepers), final = gate % 8 === 0 || (gate === s.gates && !s.endless);
    let list = all.filter(b => (final ? b.last : !b.last && b.gate <= gate) && b.id !== skip && this.game.keeperFits(this, b.id));
    if (!list.length) list = all.filter(b => b.id !== skip);
    const fresh = list.filter(b => !Object.values(s.keepers).includes(b.id));
    return (s.keepers[gate] = this.stream('keeper', gate, skip || '').pick(fresh.length ? fresh : list).id);
  }
  changeKeeper() { const was = this.keeperAt(this.s.gate); delete this.s.keepers[this.s.gate]; this.keeperAt(this.s.gate, was); this.did({ type: 'gatekeeper', id: this.s.keepers[this.s.gate], was }); }

  betAt(gate, round) {
    const list = this.game.bets, over = Math.max(0, gate - list.length);
    let bet = list[Math.min(gate, list.length) - 1] * [1, 1.5, 2][round];
    if (over) bet *= endlessFactor(this.s, over);
    return bet * targetFactor(this.s, gate) * this.game.levelRules(this.s.heart, this.s.rules).bets * (this.game.decks[this.s.deck].bets || 1) * (this.game.tableBet ? this.game.tableBet(this, gate, round) : 1);
  }

  // Gates, market previews and the actual deal must quote the same bet.
  targetAt(gate, round) {
    if (this.s.mode === 'classic') return 0;
    let bet = this.betAt(gate,round);
    if (round === 2) {
      const mod = this.game.keeperLogic?.[this.keeperAt(gate)]?.mods;
      if (mod?.bet) bet = mod.bet(bet);
    }
    return bet > 1e6 ? Number(bet.toPrecision(3)) : bet > 2000 ? Math.round(bet / 100) * 100 : Math.round(bet / 10) * 10;
  }

  // Lay out the next table
  deal() {
    const s = this.s;
    const { gate, round } = s, classic = s.mode === 'classic';
    const keeper = round === 2 && !classic ? this.keeperAt(gate) : null;
    const offer = {
      gate, round, kind: classic ? 'classic' : KINDS[round],
      bet: this.targetAt(gate, round),
      pay: classic ? 0 : 3 + round, gatekeeper: keeper,
      omen: round < 2 && !classic ? this.omenAt(gate, round) : null,
    };
    Object.assign(offer, this.game.seat(this, offer));
    s.offer = offer;
    s.phase = 'offer';
    this.dirty();
  }
  omenAt(gate, round) {
    const ids = Object.keys(this.game.omens).filter(id => gate > 1 || !['o_debt', 'o_mirror'].includes(id) || round > 0);
    const r = this.stream('omens', gate).shuffle(ids);
    return r[round];
  }

  offer() { return copy(this.s.offer); }

  // Sit down
  sit() {
    const s = this.s;
    if (s.phase !== 'offer') return null;
    this.collect();
    this.fx.fire('sit', { run: this });
    this.dirty();
    this.table = this.game.makeTable(this, s.offer);
    if (s.game === 'slap' && s.rules.mistakeLimit) this.table.s.burnsUsed = gateBurns(s);
    this.link();
    s.phase = 'table';
    s.stats.tables++;
    this.table.fireArmed?.();
    return this.table;
  }

  // Skip a gambler's table for its omen
  skipTable() {
    const s = this.s;
    if (s.phase !== 'offer' || !s.offer.omen) return no('phase');
    this.collect();
    const id = s.offer.omen, omen = OMEN_LOGIC[id];
    s.stats.skipped++;
    this.own('omen', id);
    this.fx.fire('skip', { run: this });
    if (omen.waits) s.omens.push(id);
    this.advance();
    this.deal();
    if (omen.now) omen.now(this);              // may open a jar, which comes back to this offer
    if (id === 'o_door') this.deal();
    return { ok: true, omen: id, did: this.collect() };
  }

  advance() {
    const s = this.s;
    if (++s.round > 2) { s.round = 0; s.gate++; s.amulet = null; }
  }

  // After the end event: count up what the round paid
  settle() {
    const s = this.s, t = this.table;
    if (s.phase !== 'table' || !t || t.s.phase !== 'over') return null;
    this.collect();
    const r = t.result(), lines = [], { won } = r;
    if (s.game === 'slap' && s.rules.mistakeLimit) {
      s.burnGate = s.gate;
      s.burnsUsed = t.s.burnsUsed;
    }
    if (t.s.touched) s.touched = true;
    s.gold = r.gold; s.used = t.s.used || s.used;
    const pay = (why, amount, more = {}) => { if (amount) lines.push({ why, amount, ...more }); };

    for (const id of r.broken) { const c = s.cards.find(x => x.id === id); if (c) this.removeCard(c); }
    for (const c of r.added) this.addCard(c);
    this.tally(r);
    recordTable(s, r, t.s);

    if (won) {
      s.stats.rounds++;
      pay('round', s.offer.pay);
      if ((r.why === 'sweep' || r.why === 'empty') && s.mode !== 'classic') pay('sweep', this.game.sweepPay(this));
      this.game.sealsAtEnd(this, r, pay);
      const units = Math.min(Math.floor(Math.max(0, s.gold) / 5), this.val('interestMax', 5));
      const rate = this.fx.val('interestRate', 1, { run: this }, (e, before, after) => {
        if (s.mode !== 'classic') creditGold(s.journal, e, units * (after - before));
      });
      if (s.mode !== 'classic') pay('interest', rate * units);
      if (s.offer.gatekeeper) {
        s.stats.keepers++;
        for (const o of s.omens.filter(x => x === 'o_debt')) pay('omen', 15, { id: o });
        s.omens = s.omens.filter(x => x !== 'o_debt');
      }
    }
    for (const e of [...this.fx.sources()]) {
      this.fx.run(e, 'settle', { run: this, t: r, won, pay: n => {
        if (!won) return;
        pay('joker', n, { i: e.i, id: e.id });
        creditGold(s.journal, e, n);
      } });
    }
    let total = 0;
    for (const l of lines) total += l.amount;
    s.gold += total;
    s.stats.mostGold = Math.max(s.stats.mostGold, s.gold);
    // Rentals last three tables actually played. No loss on a skipped table.
    if (won) for (const j of [...s.jokers]) if (j.tablesLeft && --j.tablesLeft === 0) {
      this.destroyJoker(j.key);
      this.did({type:'expired',id:j.id});
    }
    s.wonCards = won ? r.won$ : [];
    for (const p of s.offer.rivals) this.own(p.id === s.offer.gatekeeper ? 'gatekeeper' : 'rival', p.id);

    if (!won) { s.phase = 'lost'; s.result = { won: false, why: r.why }; }
    else if (s.mode === 'classic') { s.phase = 'won'; s.result = { won: true, why: r.why }; }
    else if (s.offer.gatekeeper && s.gate === s.gates && !s.endless) { s.phase = 'won'; s.result = { won: true, why: r.why }; }
    else this.openShop();
    const out = { won, why: r.why, ...(r.killMult ? {killMult:r.killMult} : {}), score: r.score, bet: r.bet, lines, total, gold: s.gold, did: this.collect(), stats: copy(r.stats) };
    this.table = null;
    this.dirty();
    return out;
  }

  // Add one table's numbers to the run's
  tally(r) {
    const a = this.s.stats, b = r.stats;
    for (const k in b) if (typeof b[k] === 'number') a[k] = (a[k] || 0) + b[k];
    for (const k in b.combos) a.combos[k] = (a.combos[k] || 0) + b.combos[k];
    for (const k in b.best) a.best[k] = Math.max(a.best[k] || 0, b.best[k]);
    a.best.roundScore = Math.max(a.best.roundScore || 0, r.score);
    this.game.feats(this, r, a);
  }

  endless() {
    if (this.s.phase !== 'won' || this.s.mode === 'classic') return no('phase');
    this.s.endless = true;
    this.openShop();
    return ok;
  }

  // Leave the shop
  leave() {
    if (this.s.phase !== 'shop') return no('phase');
    this.collect();
    this.fx.fire('leaveShop', { run: this });
    this.s.shop = null;
    this.advance();
    this.deal();
    return ok;
  }

  // ---------------------------------------------------------------- making things

  key(letter) { return letter + this.s.nextKey++; }
  // Something is yours now: remember it for the collection
  own(kind, id) { const f = this.s.found, l = f[kind] || (f[kind] = []); if (!l.includes(id)) l.push(id); }
  pushJoker(j) { this.s.jokers.push(j); enlist(this.s.journal, j); this.own('joker', j.id); this.dirty(); this.did({ type: 'jokerNew', key: j.key, id: j.id }); return j; }
  jokerRoom() { return this.val('jokerRoom', 5); }
  itemRoom() { return this.val('itemRoom', 2); }
  jokerSpace() { return this.jokerRoom() - this.s.jokers.filter(j => j.finish !== 'ka').length; }
  itemSpace() { return this.itemRoom() - this.s.items.length; }

  // Both shared and separate decks can be changed in the market.
  ownDeck() { return !this.game.ownDeck || this.game.ownDeck(this); }

  // Select among legal candidates within the already rolled rarity. Keep one
  // RNG draw even when a build makes a particular effect extremely unlikely.
  recruit(pool, rng, idOf) {
    if (!this.game.jokerWeight || !rng.weighted) return rng.pick(pool);
    const weights = new Map(pool.map(x=>[x,this.game.jokerWeight(this,idOf(x))]));
    return rng.weighted(pool,x=>weights.get(x));
  }

  // A curse must not consume its target if the promised recruit is locked.
  recruitPool(rarity) {
    const s = this.s;
    return Object.values(this.game.jokers).filter(j => (rarity === 'L' ? j.r === 'L' : j.r !== 'L') && !s.locked.includes(j.id)
      && (!j.minGate || s.gate >= j.minGate) && (!j.needsMark || (this.ownDeck() && s.cards.some(c => c.mark)))
      && this.game.jokerFits(this, j.id));
  }

  // A joker, god, spell or curse, by id or at random
  make(kind, id = null, { rarity = null, rng = this.rng, not = [], recent = [] } = {}) {
    const g = this.game, s = this.s;
    if (kind === 'joker') {
      const own = new Set([...s.jokers.map(j => j.id), ...not]);
      if (!id) {
        const pool = this.recruitPool(rarity);
        if (!pool.length) return null;
        const free = pool.filter(j => !own.has(j.id)), weights = rarityAt(s.gate);
        const r = rarity || rng.weighted(Object.keys(weights), k => weights[k]);
        const list = free.filter(j => j.r === r), fresh = list.filter(j => !recent.includes(j.id));
        id = this.recruit(fresh.length ? fresh : list.length ? list : free.length ? free : pool, rng, j=>j.id)?.id;
      }
      if (!g.jokers[id]) return null;
      return { key: this.key('j'), id, state: freshState(g.jokerLogic[id]), finish: null };
    }
    const pool = { god: g.gods, spell: g.spells, curse: g.curses }[kind];
    if (!pool) return null;
    if (!id) {
      const own = new Set([...s.items.map(i => i.id), ...not]);
      const useful = Object.values(pool).filter(x => kind === 'god' ? g.godUseful(this, x) : this.ownDeck() || !worksOnDeck(x));
      const list = useful.filter(x => !own.has(x.id));
      // A practiced move gets a modest edge. Leave room for new builds.
      const pick = rng.weighted(list.length ? list : useful, x => x.rare ? 0.25 : kind === 'god' && s.combos[x.combo]?.uses ? 1.6 : 1);
      id = pick && pick.id;
    }
    return pool[id] ? { key: this.key('i'), id, kind } : null;
  }

  addJoker(id, o = {}) {
    if (this.jokerSpace() <= 0) return null;
    const j = this.make('joker', id, o);
    if (!j) return null;
    if (o.finish) j.finish = o.finish;
    return this.pushJoker(j);
  }
  copyJoker(j) {
    if (this.jokerSpace() <= 0) return null;
    const twin = { ...copy(j), key: this.key('j') };
    if (twin.finish === 'ka') twin.finish = null;
    return this.pushJoker(twin);
  }
  destroyJoker(key) {
    const i = this.s.jokers.findIndex(j => j.key === key);
    if (i < 0) return;
    const [j] = this.s.jokers.splice(i, 1);
    this.dirty();
    this.did({ type: 'jokerGone', key, id: j.id, i });
  }
  setFinish(j, finish) { if (!j) return; j.finish = finish; enlist(this.s.journal, j); this.dirty(); this.did({ type: 'joker', key: j.key, id: j.id, finish }); }
  addItem(kind, id = null, not = []) {
    if (this.itemSpace() <= 0) return null;
    const it = this.make(kind, id, { not });
    if (!it) return null;
    this.s.items.push(it);
    this.did({ type: 'item', key: it.key, id: it.id, kind });
    return it;
  }

  anyMaterial(rng = this.rng) { return rng.pick(Object.keys(this.game.materials)); }
  anySeal(rng = this.rng) { return rng.pick(Object.keys(this.game.cartouches)); }
  anyFinish(rng = this.rng) { return rng.weighted(FINISH_CHANCE, x => x[1])[0]; }
  rollFinish(rng) {
    const rate = this.val('finishRate', 1);
    let r = rng.next();
    for (const [id, p] of FINISH_CHANCE) { r -= p * rate; if (r < 0) return id; }
    return null;
  }

  // Cards in your deck
  addCard(card) {
    const c = { id: 'n' + this.s.nextCard++, rank: card.rank, suit: card.suit, owner: 0, up: card.up || null, seal: card.seal || null, ...(card.mark ? { mark: card.mark } : null) };
    this.s.cards.push(c);
    this.did({ type: 'cardNew', card: { ...c } });
    this.fx.fire('cardAdded', { run: this, card: c });
    return c;
  }
  removeCard(card) {
    const i = this.s.cards.indexOf(card);
    if (i < 0) return;
    this.s.cards.splice(i, 1);
    this.did({ type: 'cardGone', id: card.id });
    this.fx.fire('cardRemoved', { run: this, card });
  }
  changeCard(card, change) {
    const was = { ...card };
    Object.assign(card, change);
    this.did({ type: 'card', card: { ...card }, was });
  }

  // Raise a combo (or a read) by some levels
  raise(id, by = 1) {
    const c = this.s.combos[id] || (this.s.combos[id] = { level: 1, uses: 0, xp: 0 });
    c.level += by;
    this.did({ type: 'combo', id, level: c.level });
    if (this.table) this.table.dirty();
  }
  levelOf(id) { return this.s.combos[id] ? this.s.combos[id].level : 1; }
  mostUsed() {
    const list = this.game.levelIds(this).filter(id => Object.values(this.game.gods).some(g => g.combo === id));
    return list.sort((a, b) => ((this.s.combos[b] || {}).uses || 0) - ((this.s.combos[a] || {}).uses || 0))[0];
  }

  pay(amount, why) {
    if (!amount) return;
    this.s.gold += amount;
    this.s.stats.mostGold = Math.max(this.s.stats.mostGold, this.s.gold);
    this.did({ type: 'gold', amount, why, total: this.s.gold });
  }

  // ---------------------------------------------------------------- the shop

  canAfford(price) { return price <= 0 || this.s.gold - price >= -this.val('debt', 0); }
  priced(base) { return Math.max(1, Math.round(base * this.val('priceMult', 1))); }
  fullPrice(j) { return this.game.jokers[j.id].price + (FINISH_PRICE[j.finish] || 0); }
  sellPrice(j) { const p = this.fullPrice(j); if (j.tablesLeft) return 0;
    const value = this.val('sellFull',false) ? p : Math.max(1,Math.floor(p/2));
    return j.purchaseTable === this.s.stats.tables ? Math.min(value,j.cost) : value; }
  worth(kind, i) {
    const x = (kind === 'joker' ? this.s.jokers : this.s.items)[i];
    if (!x) return 0;
    if (kind === 'joker') return this.sellPrice(x);
    const value = this.val('sellFull',false) ? 3 : 1;
    return x.purchaseTable===this.s.stats.tables ? Math.min(value,x.cost) : value;
  }
  rerollPrice() {
    // The wheel pays for the first two refreshes. Free draws do not run
    // up the price of the next one or reset discounts from the lineup.
    const shop = this.s.shop, paid = shop.rerolls - (shop.free ? 2 : 0);
    return paid < 0 ? 0 : Math.max(0, this.val('reroll', 5) + paid);
  }

  // Destruction is an item or joker effect. There is no repeatable market service.
  canCut(n) { return this.s.cards.length - n >= 14; }

  // Win both regular tables to see a god and a spell each gate. Either can
  // appear on the counter or inside a sealed offer of that category.
  featuredKind() {
    const s = this.s;
    if (s.round === 2) return null;
    return (s.round === 0) === this.stream('incense', s.gate).chance(0.5) ? 'god' : 'spell';
  }

  stockBundles(first = false) {
    const s = this.s, shop = s.shop, rng = this.stream('bundles', s.gate, s.round);
    const blank = s.cards.filter(c => !c.mark).length;
    const types = ['joker', 'spell', 'god', 'card', 'curse', ...(blank ? ['mark'] : [])];
    const picks = [];
    if (s.round < 2) {
      // Introduce adding a card, then marking an existing one. Later gates vary the order.
      const cardsFirst = s.gate === 1 || this.stream('deck-order', s.gate).chance(.5);
      picks.push(!blank || (s.round === 0) === cardsFirst ? 'card' : 'mark');
      const feature = this.featuredKind();
      if (!first && !shop.goods.some(g => g.kind === feature)) picks.push(feature);
    }
    // The first visited shop always has a normal two-choice recruitment.
    // It survives refreshes and never replaces the deck-building service.
    if (first) picks.unshift('joker');
    while (picks.length < 2) {
      const remaining = types.filter(k => !picks.includes(k));
      picks.push(rng.weighted(remaining, k => k === 'curse' ? 0.4 : k === 'joker' ? 1.5 : 1));
    }
    shop.jars = picks.map(kind => {
      const big = !(first && kind==='joker') && this.game.jars[kind + '_big'] && (kind !== 'mark' || blank >= 2)
        && (s.gate > 1 || s.round === 2) && rng.chance(.25);
      const def = this.game.jars[kind + (big ? '_big' : '')];
      return { key: this.key('g'), kind: 'jar', id: def.id, price: this.priced(def.price), sold: false };
    });
  }

  openShop() {
    const s = this.s;
    s.phase = 'shop';
    const shop = s.shop = { rerolls: 0, free: s.omens.includes('o_wheel'), goods: [], won: [], jars: [], amulet: null };
    const first = !s.firstMarket;
    const rng = this.stream('shop', s.gate, s.round);
    this.stockGoods(rng);
    // omens that wait for a shop
    if (s.omens.includes('o_guest')) this.gift({ rarity: 'U', price: 0 }, rng);
    if (s.omens.includes('o_prince')) this.gift({ rarity: 'R', half: true }, rng);
    s.omens = s.omens.filter(o => !['o_wheel', 'o_guest', 'o_prince'].includes(o));
    this.stockBundles(first);
    // Only Slap's Thief deck has a separate free pick from captured cards.
    if (s.game === 'slap' && this.game.trick(s.deck) === 'thief' && s.wonCards?.length) {
      const taken = rng.sample(s.wonCards, 40).sort((a, b) => this.game.cardWorth(b) - this.game.cardWorth(a));
      shop.won = [taken[0], ...rng.sample(taken.slice(1), 4)].map(card =>
        ({ key: this.key('g'), kind: 'card', card: { ...card, id: 'offer' + s.nextKey, owner: 0 }, price: 0, sold: false }));
      shop.free1 = true;
    }
    if (!s.amulet) {
      const free = Object.values(this.game.amulets).filter(a => !s.amulets.includes(a.id) && (!a.needs || s.amulets.includes(a.needs)) && this.game.amuletFits(this, a.id));
      const a = this.stream('amulet', s.gate).pick(free);
      if (a) s.amulet = { id: a.id, sold: false };
    }
    if (s.amulet) shop.amulet = { key: this.key('g'), kind: 'amulet', id: s.amulet.id, price: this.priced(this.game.amulets[s.amulet.id].price), sold: s.amulet.sold };
  }

  gift({ rarity, price, half }, rng) {
    const j = this.make('joker', null, { rarity, rng, not: this.s.shop.goods.map(g => g.id) });
    if (!j) return;
    this.s.shop.goods.push({ key: this.key('g'), kind: 'joker', id: j.id, finish: null, price: half ? Math.max(1, Math.round(this.fullPrice(j) / 2)) : price, sold: false, gift: true });
  }

  stockGoods(rng) {
    const s = this.s, shop = s.shop, n = this.val('shopSlots', 2);
    const unknown = this.game.combosToLearn(this);
    shop.goods = shop.goods.filter(g => g.gift && !g.sold);
    const have = kind => shop.goods.filter(g => g.kind === kind).map(g => g.id);
    // Don't force another character into slot one after the tutorial offers.
    const opening = !s.firstMarket && !shop.rerolls && s.gate === 1;
    s.firstMarket = true;
    const candidates = opening && s.mode === 'run' && starters[s.game]?.filter(id => this.game.jokers[id] && !s.locked.includes(id)
      && !have('joker').includes(id) && !s.jokers.some(j => j.id === id) && this.game.jokerFits(this,id));
    for (let i = 0; i < n; i++) {
      if (i === 0 && candidates?.length) {
        const id = this.recruit(candidates, rng, id=>id);
        shop.goods.push({key:this.key('g'),kind:'joker',id,finish:null,sold:false,price:this.priced(this.game.jokers[id].price)});
        continue;
      }
      // The first recruitment and deck services leave no room for the
      // featured item, so it stays on the counter for the opening visit.
      const feature = opening && i === 1 && this.featuredKind();
      let offer = feature && this.good(feature, rng, have(feature));
      let choices = MARKET_ODDS;
      while (!offer && choices.length) {
        const [category] = rng.weighted(choices, x => x[1]);
        const kind = category === 'legend' ? 'joker' : category;
        // Learning a new Slap combo is one way to upgrade moves. If no
        // unseen compatible pattern remains, offer a level card instead.
        if (kind === 'god' && unknown.length && rng.chance(.2))
          offer = this.good('combo', rng, have('combo'), unknown);
        if (!offer) offer = this.good(kind, rng, have(kind), unknown, category === 'legend' ? 'L' : null);
        // Never show a duplicate or a locked card if a pool is exhausted.
        if (!offer) choices = choices.filter(x => x[0] !== category);
      }
      if (!offer) break;
      // Preserve a 24% rental chance on higher difficulties, entirely
      // within the second slot's 45% non-Legendary character allocation.
      if (i === 1 && s.mode === 'run' && s.heart >= 3 && s.gate >= 2 && !shop.rerolls &&
          offer.kind === 'joker' && this.game.jokers[offer.id].r !== 'L' && rng.chance(24/45)) {
        const temp = this.make('joker',null,{rng, rarity:rng.chance(.28)?'R':'U', not:have('joker'), recent:s.recentJokers});
        if (temp && ['U','R'].includes(this.game.jokers[temp.id].r) && !have('joker').includes(temp.id)
            && !s.jokers.some(j => j.id === temp.id)) {
          Object.assign(offer,{id:temp.id,finish:null,tablesLeft:3,price:this.priced(Math.ceil(this.fullPrice(temp)/3))});
        }
      }
      shop.goods.push(offer);
    }
    s.recentJokers = [...(s.recentJokers || []), ...have('joker')].slice(-5);
  }

  good(kind, rng, not = [], unknown = [], rarity = null) {
    const base = { key: this.key('g'), kind, sold: false };
    if (kind === 'combo') { const id = rng.pick(unknown.filter(x => !not.includes(x))); return id ? { ...base, id, price: this.priced(6) } : null; }
    const it = this.make(kind, null, { rng, not, rarity, recent: this.s.recentJokers });
    if (!it || not.includes(it.id)) return null;
    if (kind !== 'joker') return { ...base, id: it.id, price: this.priced(3) };
    if (this.s.jokers.some(j => j.id === it.id)) return null;
    const finish = this.rollFinish(rng);
    return { ...base, id: it.id, finish, price: this.priced(this.fullPrice({ id: it.id, finish })) };
  }

  // Two distinct visible marks, a plain card, and a wider choice in large bundles.
  cardChoices(size, rng) {
    const faces = rng.sample(this.game.startCards(this.s.deck).filter(c => c.rank), size);
    const marks = rng.sample(markPool(this), size === 3 ? 2 : 3);
    return rng.shuffle(faces.map(({ rank, suit }, i) => {
      const special = i !== size - 1;
      const card = { id: 'offer' + this.s.nextKey++, rank, suit, owner: 0,
        up: special && rng.chance(.35) ? this.anyMaterial(rng) : null,
        seal: special && rng.chance(.12) ? this.anySeal(rng) : null,
        ...(marks[i] ? { mark: marks[i] } : {}) };
      return { kind: 'card', card };
    }));
  }

  fitsBundle(g) {
    const bundle = g.kind === 'jar' && this.game.jars[g.id];
    return bundle?.holds !== 'mark' || this.s.cards.filter(c => !c.mark).length >= bundle.picks;
  }

  shop() {
    const s = this.s;
    if (!s.shop) return null;
    const dress = g => ({ ...copy(g), can: !g.sold && this.canAfford(g.price) && this.fitsBundle(g), name: g.kind === 'card' ? null : this.name(g.kind, g.id), text: g.kind === 'card' ? null : this.text(g.kind, g.id) });
    return {
      reroll: this.rerollPrice(), canReroll: this.canAfford(this.rerollPrice()),
      goods: s.shop.goods.map(dress), won: s.shop.won.map(w => ({ ...dress(w), price: s.shop.free1 ? 0 : w.price, can: !w.sold && (s.shop.free1 || this.canAfford(w.price)), free: !!s.shop.free1 })),
      jars: s.shop.jars.map(dress), amulet: s.shop.amulet ? dress(s.shop.amulet) : null,
    };
  }

  // Compare a full row with a market or jar joker. Check the actual sale in
  // isolation first. Removing a lending joker, for example, can erase credit.
  tradeQuote(key, i) {
    const s = this.s, old = s.jokers[i];
    if (this.jokerSpace() !== 0 || !old || old.finish === 'ka') return no('room');
    const offer = s.phase === 'shop' ? s.shop.goods.find(g => g.key === key) : s.phase === 'jar' ? s.jar.cards[key] : null;
    if (!offer || offer.kind !== 'joker' || offer.finish === 'ka' || offer.sold || offer.taken) return no('phase');
    const check = Run.load(this.save()), sale = check.sell('joker', i);
    if (!sale.ok || check.jokerSpace() < 1) return no('room');
    const price = offer.price || 0, net = price - sale.price;
    const affordable = check.canAfford(price);
    return { ok: affordable, why: affordable ? null : 'gold', net, credit: sale.price };
  }

  trade(key, i) {
    const quote = this.tradeQuote(key, i);
    if (!quote.ok) return quote;
    const sale = this.sell('joker', i);
    const r = this.s.phase === 'jar' ? this.take(key) : this.buy(key);
    // Preserve left-to-right effects and the slots around the traded joker.
    this.move(this.s.jokers.length - 1, i);
    return { ...r, net: quote.net, did: [...sale.did, ...r.did] };
  }

  buy(key) {
    const s = this.s, shop = s.shop;
    if (s.phase !== 'shop' || !shop) return no('phase');
    this.collect();
    const g = [...shop.goods, ...shop.won, ...shop.jars, shop.amulet].find(x => x && x.key === key);
    if (!g) return no('phase');
    if (g.sold) return no('sold');
    if (!this.fitsBundle(g)) return no('targets');
    const free = shop.won.includes(g) && shop.free1, price = free ? 0 : g.price;
    if (!this.canAfford(price)) return no('gold');
    if (g.kind === 'joker') {
      if (this.jokerSpace() <= 0 && g.finish !== 'ka') return no('room');
      const j = this.make('joker', g.id);
      j.finish = g.finish || null;
      j.purchaseTable = s.stats.tables;
      j.cost = price;
      if (g.tablesLeft) j.tablesLeft = g.tablesLeft;
      if (!j.finish && s.omens.includes('o_shine')) { j.finish = this.anyFinish(); s.omens.splice(s.omens.indexOf('o_shine'), 1); }
      s.stats.jokersBought++;
      this.pushJoker(j);
    } else if (g.kind === 'god' || g.kind === 'spell' || g.kind === 'curse') {
      if (this.itemSpace() <= 0) return no('room');
      s.items.push({ key: this.key('i'), id: g.id, kind: g.kind, purchaseTable:s.stats.tables, cost:price });
    } else if (g.kind === 'card') this.addCard(g.card);
    else if (g.kind === 'combo') { s.known.push(g.id); this.did({ type: 'known', id: g.id }); }
    else if (g.kind === 'amulet') { s.amulets.push(g.id); s.amulet.sold = true; this.own('amulet', g.id); this.dirty(); }
    g.sold = true;
    if (free) { shop.free1 = false; shop.won = []; }
    if (price) { s.gold -= price; s.stats.spent += price; }
    this.fx.fire('buy', { run: this, good: g });
    if (g.kind === 'jar') this.openJar(g.id);
    return { ok: true, did: this.collect() };
  }

  sell(kind, i) {
    const s = this.s;
    if (s.phase === 'won' || s.phase === 'lost') return no('phase');
    if (kind === 'joker' && s.phase === 'table') return no('phase');
    const list = kind === 'joker' ? s.jokers : s.items, x = list[i];
    if (!x) return no('phase');
    this.collect();
    const price = this.worth(kind, i);
    list.splice(i, 1);
    if (kind === 'joker') s.stats.sold = (s.stats.sold || 0) + 1;
    s.gold += price;
    s.stats.mostGold = Math.max(s.stats.mostGold, s.gold);
    this.dirty();
    this.fx.fire('sell', { run: this, kind, x });
    return { ok: true, price, did: this.collect() };
  }

  reroll() {
    const s = this.s;
    if (s.phase !== 'shop') return no('phase');
    const price = this.rerollPrice();
    if (!this.canAfford(price)) return no('gold');
    this.collect();
    s.gold -= price; s.stats.spent += price;
    s.stats.rerolls = (s.stats.rerolls || 0) + 1;
    s.shop.rerolls++;
    this.stockGoods(this.stream('shop', s.gate, s.round, 'again', s.shop.rerolls));
    this.fx.fire('reroll', { run: this });
    return { ok: true, did: this.collect() };
  }

  move(from, to) {
    const list = this.s.jokers;
    if (!Number.isInteger(from) || !Number.isInteger(to) || !list[from] || to < 0 || to >= list.length) return no('phase');
    if (from === to) return ok;
    const t = this.table, s = t?.s, flags = s?.saved || s?.once;
    const before = flags && t.fx.sources();
    list.splice(to, 0, list.splice(from, 1)[0]);
    this.dirty();
    // A paid multiplier, a previously played claim and a once-only reward
    // can all occupy the same flag on a copier. Park it with its own power
    // while it is copying something else. Keep tap counts on the card.
    if (flags) {
      for (const e of t.fx.sources()) {
        if (e.by !== 'joker' || e.finish) continue;
        const old = before.find(o => o.key === e.key);
        if (!old || old.as === e.as || !(old.copy || e.copy)) continue;
        if (old.copy && flags[e.key] != null) {
          (s.copyFlags ??= {})[e.key + '/' + old.as] = flags[e.key];
          delete flags[e.key];
        }
        const key = e.key + '/' + e.as;
        if (e.copy && s.copyFlags?.[key] != null) {
          flags[e.key] = s.copyFlags[key];
          delete s.copyFlags[key];
        }
      }
    }
    return ok;
  }

  // ---------------------------------------------------------------- jars

  openJar(id) {
    const s = this.s, jar = this.game.jars[id], rng = this.rng, cards = [], kind = jar.holds;
    if (kind === 'card') cards.push(...this.cardChoices(jar.size, rng));
    if (kind === 'mark') cards.push(...rng.sample(markPool(this), jar.size).map(id => ({ kind, id })));
    if (kind === 'god' && this.val('eye', false)) {
      const god = Object.values(this.game.gods).find(g => g.combo === this.mostUsed());
      if (god) cards.push({ kind, id: god.id });
    }
    while (cards.length < jar.size) {
      const it = this.make(kind, null, { not: cards.map(c => c.id) });
      if (!it) break;
      cards.push({ kind, id: it.id, ...(kind === 'joker' ? { finish: this.rollFinish(rng) } : null) });
    }
    s.jar = { id, picks: jar.picks, size: jar.size, cards: cards.map(c => ({ ...c, taken: false })), back: s.phase === 'jar' ? s.jar.back : s.phase };
    s.phase = 'jar';
    this.did({ type: 'jar', id });
  }

  jar() {
    const s = this.s;
    if (!s.jar) return null;
    return { ...copy(s.jar), name: this.game.jars[s.jar.id].name, cards: s.jar.cards.map(c => ({ ...copy(c), name: c.kind === 'card' ? null : this.name(c.kind, c.id), text: c.kind === 'card' ? null : this.text(c.kind, c.id) })) };
  }

  take(i, targets = [], {carry = false} = {}) {
    const s = this.s, c = s.jar && s.jar.cards[i];
    if (s.phase !== 'jar' || !c) return no('phase');
    if (c.taken) return no('sold');
    this.collect();
    if (carry) {
      if (!canCarry(this.game,c.kind,c.id)) return no('phase');
      if (targets.length) return no('targets');
      if (this.itemSpace()<=0) return no('room');
      const key = this.key('i');
      s.items.push({key, kind:c.kind, id:c.id});
      this.did({type:'item',key,kind:c.kind,id:c.id});
    } else if (c.kind === 'joker') {
      if (this.jokerSpace() <= 0 && c.finish !== 'ka') return no('room');
      const j = this.make('joker', c.id); j.finish = c.finish || null;
      this.pushJoker(j);
    } else if (c.kind === 'card') this.addCard(c.card);
    else if (c.kind === 'mark') {
      if (!Array.isArray(targets) || targets.length !== 1) return no('targets');
      const [card] = this.chosen(targets);
      if (!card || card.mark) return no('targets');
      this.changeCard(card, { mark: c.id });
    } else {
      const def = this.definition(c.kind, c.id);
      if (def.table) {                                         // table spells can't be used here, so they go into your items
        if (this.itemSpace() <= 0) return no('room');
        s.items.push({ key: this.key('i'), id: c.id, kind: c.kind });
      } else {
        const can = this.check(c.kind, c.id, targets);
        if (!can.ok) return can;
        this.cast(c.kind, c.id, targets);
      }
    }
    c.taken = true;
    if (--s.jar.picks <= 0) this.closeJar();
    return { ok: true, did: this.collect() };
  }
  skip() { if (this.s.phase !== 'jar') return no('phase'); this.closeJar(); return ok; }
  closeJar() { const s = this.s; s.phase = s.jar.back; s.jar = null; }

  // ---------------------------------------------------------------- items

  definition(kind, id) {
    if (kind==='mark') {
      const mark = markSet(this.s.game)[id];
      return mark && {...mark,id,inscribe:true,targets:{min:1,max:1}};
    }
    return { god: this.game.gods, spell: this.game.spells, curse: this.game.curses }[kind][id];
  }
  chosen(targets) { return (targets || []).map(id => this.s.cards.find(c => c.id === id)); }

  // Can this god, spell or curse be used on these cards?
  check(kind, id, targets = []) {
    if (kind === 'god') return ok;
    const def = this.definition(kind, id), logic = (kind === 'spell' ? SPELL_LOGIC : CURSE_LOGIC)[id];
    if (def.table || !logic) return no('phase');
    const cards = this.chosen(targets), need = def.targets || { min: 0, max: 0 };
    if (cards.some(c => !c) || new Set(targets).size !== targets.length || cards.length < need.min || cards.length > need.max) return no('targets');
    if (logic.can && !logic.can(this, cards)) return no(need.max ? 'targets' : 'room');
    return ok;
  }
  cast(kind, id, targets = []) {
    const s = this.s;
    if (kind === 'god') {
      s.stats.godsUsed++;
      this.raise(this.game.gods[id].combo, this.val('godLevels', 1));
      this.fx.fire('god', { run: this, id });
    } else {
      s.stats[kind === 'spell' ? 'spellsUsed' : 'cursesUsed']++;
      (kind === 'spell' ? SPELL_LOGIC : CURSE_LOGIC)[id].run(this, this.chosen(targets));
      this.fx.fire('cast', { run: this, kind, id });
    }
    if (kind !== 'curse' && id !== 's_again') {
      s.used = id;
      if (this.table) this.table.s.used = id;
    }
    this.own(kind, id);
  }

  canUse(i, targets = []) {
    const s = this.s, it = s.items[i];
    if (!it || !canCarry(this.game,it.kind,it.id) || s.phase === 'won' || s.phase === 'lost' || s.mode === 'classic') return no('phase');
    const live = s.phase === 'table';
    if (live && (!this.table || this.table.s.phase === 'over')) return no('phase');
    if (!Array.isArray(targets)) return no('targets');
    const def = this.definition(it.kind,it.id);
    if ((it.kind === 'god' || def.table) && targets.length) return no('targets');
    if (def.table) return ok;
    if (live && def.targets) return checkLive(this,it.kind,it.id,targets);
    if (it.kind === 'mark') {
      if (!isUpgrade(this.game,it.kind,it.id) || !Array.isArray(targets) || targets.length!==1) return no('targets');
      const [card] = this.chosen(targets);
      return card && !card.mark ? ok : no('targets');
    }
    // An item's own slot is available to its effect. During play, the table
    // holds the actual purse. Inspecting an item must leave both states intact.
    const gold = s.gold;
    if (live) s.gold = this.table.s.gold;
    s.items.splice(i, 1);
    try { return this.check(it.kind, it.id, targets); }
    finally { s.items.splice(i, 0, it); s.gold = gold; }
  }
  useItem(i, targets = []) {
    const can = this.canUse(i, targets);
    if (!can.ok) return can;
    this.collect();
    const it = this.s.items[i];
    if (this.definition(it.kind,it.id).table) {
      // Armed spells keep their slot until a valid opportunity. Cancelling
      // never spends the spell or fires a second time on the next deal.
      if (it.armed) {
        delete it.armed;
        return {ok:true,armed:false,did:[]};
      }
      if (this.table?.useItem(i)) return {ok:true,did:this.collect()};
      it.armed = true;
      return {ok:true,armed:true,did:[]};
    }
    this.s.items.splice(i, 1);
    if (this.s.phase==='table') castLive(this,it.kind,it.id,targets);
    else if (it.kind==='mark') this.changeCard(this.chosen(targets)[0],{mark:it.id});
    else this.cast(it.kind, it.id, targets);
    return { ok: true, did: this.collect() };
  }

  // ---------------------------------------------------------------- words

  name(kind, id) { return this.game.name(kind, id); }

  // The words for a thing. For a joker you own (i), or a god, with its current value at the end.
  text(kind, id, i = null) {
    let out = this.game.text(kind, id, this);
    const j = kind === 'joker' && i != null ? this.s.jokers[i] : null, logic = j && this.game.jokerLogic[j.id];
    if (j && j.id === id && logic) {
      const x = { run: this, t: this.table, gold: this.table ? this.table.s.gold : this.s.gold };
      let now = logic.now ? logic.now({ st: j.state, i }, x) : null;
      if (logic.copies) {
        const e = (this.table || this).fx.sources().find(q => q.by === 'joker' && q.i === i && !q.finish);
        now = e && e.as !== j.id ? `{${this.game.jokers[e.as].name}}` : 'nothing';
      }
      if (now) out += ` (now ${now})`;
    }
    if (j?.tablesLeft) out += ' · {Rental} · ' + j.tablesLeft + ' table' + (j.tablesLeft===1?'':'s') + ' left. No resale value.';
    return out;
  }

  // ---------------------------------------------------------------- the test panel

  // Go straight to a table, or hand yourself things: { gate, round, gatekeeper, gold, joker, finish, god, spell, curse, amulet, card, combo, level }
  cheat(o) {
    const s = this.s;
    s.touched = true;
    this.collect();
    if (o.gold != null) s.gold = o.gold;
    if (o.joker) { const j = this.make('joker', o.joker); if (j) { j.finish = o.finish || null; s.jokers.push(j); this.dirty(); } }
    for (const kind of ['god', 'spell', 'curse']) if (o[kind]) { const it = this.make(kind, o[kind]); if (it) s.items.push(it); }
    if (o.amulet && !s.amulets.includes(o.amulet)) { s.amulets.push(o.amulet); this.dirty(); }
    if (o.card) this.addCard(o.card);
    if (o.combo && !s.known.includes(o.combo)) s.known.push(o.combo);
    if (o.level) this.raise(o.level, 1);
    if (o.gate || o.round != null || o.gatekeeper) {
      this.table = null; s.shop = null; s.jar = null;
      if (o.gate) s.gate = o.gate;
      if (o.round != null) s.round = o.round;
      if (o.gatekeeper) { s.round = 2; s.keepers[s.gate] = o.gatekeeper; }
      this.deal();
    }
    return { ok: true, did: this.collect() };
  }
}
