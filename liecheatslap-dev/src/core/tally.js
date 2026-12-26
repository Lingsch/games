// Counting up a score, one visible step at a time. Shared by both games.

const tidy = n => (Math.abs(n) < 1e15 ? Math.round(n * 1000) / 1000 : n);

export class Tally {
  constructor(info = {}) {
    Object.assign(this, info);       // t, how, combos, grade, cards and whatever else effects want to look at
    this.c = 0; this.m = 0;
    this.gold$ = 0;
    this.steps = [];
    this.who = null;                 // set while an effect is running, so its steps carry its name
    this.repeats = 0;
  }

  step(what) {
    if (what.chips) this.c += what.chips;
    if (what.mult) this.m += what.mult;
    if (what.xmult != null) this.m *= what.xmult;
    if (what.xchips != null) this.c *= what.xchips;
    if (what.gold) this.gold$ += what.gold;
    this.c = tidy(this.c); this.m = tidy(this.m);
    this.steps.push({ ...what, run: [this.c, this.m] });
    return this;
  }

  // What jokers and other effects call
  chips(n) { return n ? this.step({ ...this.who, chips: n }) : this; }
  mult(n) { return n ? this.step({ ...this.who, mult: n }) : this; }
  xmult(n) { return n !== 1 ? this.step({ ...this.who, xmult: n }) : this; }
  xchips(n) { return n !== 1 ? this.step({ ...this.who, xchips: n }) : this; }
  gold(n) { return n ? this.step({ ...this.who, gold: n }) : this; }
  note(text) { return this.step({ ...this.who, text }); }
  rememberReplay(source, n) {
    if (!this.t?.journal || source?.by !== 'joker' || n <= 0) return;
    const by = this.replaysBy ??= new Map();
    by.set(source.i, (by.get(source.i) || 0) + n);
  }
  again(n = 1) {
    this.repeats += n;
    this.rememberReplay(this.who, n);
    return this;
  }

  has(id) { return this.combos.some(x => x.id === id); }
  get total() { return Math.floor(Math.max(0, this.c) * Math.max(0, this.m) + 1e-6); }
}
