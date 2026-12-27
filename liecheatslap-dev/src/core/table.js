import { practiceXP } from './scoring.js';
// What the tables of both games have in common: time, events, effects, gold, tap-to-use jokers and table spells.
// A game's table extends this and supplies sources(), soonest(), happen(event) and logic = { spells }.
import { creditGold } from './journal.js';
import { Rng } from './rng.js';
import { Effects } from './effects.js';

const EPS = 1e-6;
export const copy = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
export const bare = c => ({ id: c.id, rank: c.rank, suit: c.suit, owner: c.owner, up: c.up || null, seal: c.seal || null, ...(c.mark ? { mark: c.mark } : null), ...(c.temp ? { temp: true } : null) });

export class BaseTable {
  constructor(state) {
    this.s = state;
    this.q = [];
    this.playSpeed = 1;
    this.rng = new Rng(state.rng);
    this.fx = new Effects(() => this.sources(), {
      say: (e, text) => this.emit('joker', { i: e.i, id: e.id, text }),
      die: e => this.dropJoker(e.key),
    });
  }

  save() { return copy(this.s); }
  emit(type, data = {}) { this.q.push({ type, at: Math.round(this.s.at), ...copy(data) }); }
  drain() { const q = this.q; this.q = []; return q; }
  dirty() { this.fx.dirty(); }

  // A table rule, after jokers and the rest have had their say
  val(name, x) { return this.fx.val(name, this.s.rules[name], { t: this, ...x }); }
  odds(n, of) { return this.rng.chance(this.fx.val('luck', n, { t: this }) / of); }
  get you() { return this.s.seats[0]; }
  get rivals() { return this.s.seats.slice(1); }
  get inPlay() { return this.s.seats.filter(p => p.seat && !p.out); }

  // A sweep or an empty hand ends play. In a run the final capture boosts
  // the whole table once, including points from the last play. A mid-table
  // save from before this rule, like Classic and Trials, keeps its old win.
  clearDeck(why) {
    const s = this.s;
    if (s.phase === 'over') return;
    if (s.bet > 0 && s.rules.killMult) {
      s.killMult = s.rules.killMult;
      s.score *= s.killMult;
      if (s.score < s.bet) return this.finish(false, 'short');
    }
    this.finish(true, why);
  }

  // ---------------------------------------------------------------- time

  // Only applied when scheduling the next rival card. Never rescale the table clock.
  setPlaySpeed(value) {
    this.playSpeed = Number.isFinite(value) ? Math.max(.5, Math.min(3, value)) : 1;
  }

  tick(ms) { this.advance(Math.min(100, Math.max(0, +ms || 0))); }

  // Move time on by ms of the player's time. When time is slowed, the table moves less than that.
  advance(ms) {
    const s = this.s;
    let left = ms, still = 0;
    // Check only as the table advances, never while the screen is paused
    // for an item, a target selection, a preview, or a save.
    if (left > EPS) this.fireArmed();
    while (left > EPS && s.phase !== 'over') {
      const slow = s.slow, factor = slow ? slow.factor : 1;
      const span = slow ? Math.min(left, slow.left) : left;
      const next = this.soonest(), reach = s.at + span * factor;
      if (factor > 0 && next && next.at <= reach + EPS) {
        const real = Math.max(0, (next.at - s.at) / factor);
        s.at = Math.max(s.at, next.at); s.real += real; left -= real;
        if (slow) { slow.left -= real; if (slow.left <= EPS) s.slow = null; }
        still = real > EPS ? 0 : still + 1;
        if (still > 500) throw new Error('The table is going round in circles');
        this.happen(next);
        this.fireArmed();
      } else {
        s.at = reach; s.real += span; left -= span;
        if (slow) { slow.left -= span; if (slow.left <= EPS) s.slow = null; }
      }
    }
  }
  slowTime(factor, ms) { this.s.slow = { factor, left: ms }; this.emit('slow', { factor, ms }); }

  // ---------------------------------------------------------------- gold, jokers, items

  addGold(n, why, source) {
    if (!n) return;
    this.s.gold += n; this.s.earned += n;
    creditGold(this.journal, source, n);
    this.emit('gold', { amount: n, why, total: this.s.gold });
  }

  dropJoker(key) {
    const s = this.s, i = s.jokers.findIndex(j => j.key === key);
    if (i < 0) return;
    const [j] = s.jokers.splice(i, 1);
    this.emit('jokerGone', { i, id: j.id, key });
    this.dirty();
  }

  usesLeft(e) { const s = this.s; return s.uses[e.key] != null ? s.uses[e.key] : (e.def.use && e.def.use.uses) || 0; }
  tapped(i) { return this.fx.sources().find(e => e.by === 'joker' && e.i === i && !e.finish); }

  // Fire a tap-to-use joker
  use(i) {
    const s = this.s, e = this.tapped(i);
    if (s.phase === 'over' || !e || e.off || !e.def.use || this.usesLeft(e) <= 0) return false;
    const x = { t: this };
    if (e.def.use.ready && !e.def.use.ready(x, e)) return false;
    s.uses[e.key] = this.usesLeft(e) - 1;
    this.emit('joker', { i, id: e.id, text: null, used: true, left: s.uses[e.key] });
    e.def.use.run(x, e);
    return true;
  }

  fireArmed() {
    const s = this.s;
    if (s.phase === 'over') return;
    for (let i = 0; i < s.items.length; i++) {
      if (s.items[i].armed && this.useItem(i)) i--;
    }
  }

  // Use a table spell from your items
  useItem(i) {
    const s = this.s, item = s.items[i], spell = item && this.logic.spells[item.id];
    if (s.phase === 'over' || !spell || (spell.ready && !spell.ready(this))) return false;
    s.items.splice(i, 1);
    s.used = item.id;
    this.onCast?.(item.id);
    this.emit('spell', { i, id: item.id });
    spell.run(this);
    return true;
  }

  makeItem(kind, id = null) {
    const s = this.s;
    if (s.items.length >= s.itemRoom || !this.stock) return null;
    const made = this.stock(kind, id);
    if (!made) return null;
    s.items.push(made);
    this.emit('item', { kind: made.kind, id: made.id, key: made.key });
    return made;
  }

  // Combos (or reads) also get better by being used
  practice(key, name = key) {
    const s = this.s, c = s.combos[key] || (s.combos[key] = { level: 1, uses: 0, xp: 0 });
    c.uses = (c.uses || 0) + 1; c.xp = (c.xp || 0) + practiceXP(s,key);
    s.stats.combos[name] = (s.stats.combos[name] || 0) + 1;
    if (c.xp >= practiceNeeded(c.level)) { c.xp = 0; c.level++; this.emit('level', { id: key, level: c.level, why: 'use' }); }
  }

  // ---------------------------------------------------------------- views both games need

  jokersView() {
    const s = this.s, over = s.phase === 'over';
    return s.jokers.map((j, i) => {
      const e = this.tapped(i), active = !!(e && e.def.use);
      return { i, id: j.id, key: j.key, finish: j.finish || null, off: !!(e && e.off), active, uses: active ? this.usesLeft(e) : 0,
        ready: active && !e.off && !over && this.usesLeft(e) > 0 && (!e.def.use.ready || !!e.def.use.ready({ t: this }, e)) };
    });
  }
  itemsView() {
    const over = this.s.phase === 'over', spells = this.logic.spells;
    return this.s.items.map((it, i) => ({ i, id: it.id, key: it.key, kind: it.kind, ...(it.armed ? {armed:true} : {}), ready: !over && !!spells[it.id] && (!spells[it.id].ready || !!spells[it.id].ready(this)) }));
  }
}

// Uses it takes to raise a combo from this level by practice alone
export const practiceNeeded = level => 5 + 2 * level;
