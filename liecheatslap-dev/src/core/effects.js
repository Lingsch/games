// The effect system. Anything that changes a game (jokers, amulets, gatekeepers, decks) is logic that can carry:
//
//   mods: { burn: (value, x, me) => value - 1 }      changes a number or switch whenever the game asks for it
//   on:   { pile: (x, me) => x.s.mult(4) }           runs at a moment
//   use:  { ready: (x, me) => true, run: (x, me) => {...} }     a joker you tap
//   init: () => ({ n: 0 })                           its own memory, saved with the run
//   now:  (me, x) => '{+12 mult}'                    its current value in words, for jokers that grow
//
// x holds whatever the moment is about: x.t the table, x.run the run, x.s the score being counted, x.card, x.seat...
// me is the thing itself: me.i its place in the row, me.st its memory, me.say('+2 gold') to show it did something,
// me.grow('n', 1) to change its memory, me.die() to destroy it. A joker that copies another gets the other one's
// logic and memory, but grow and die do nothing for it, so nothing grows twice.
// Sources run in the order they are listed, so jokers work left to right.

export class Effects {
  // list: () => array of { by, i, id, key, st, def, off, copy }
  constructor(list, on = {}) { this.list = list; this.hooks = on; this.cache = null; }

  dirty() { this.cache = null; }

  sources() {
    if (!this.cache) {
      this.cache = this.list().filter(e => e.def);
      for (const e of this.cache) {
        e.say = text => this.hooks.say && this.hooks.say(e, text);
        e.grow = (name, by) => { if (e.copy) return e.st[name] || 0; return (e.st[name] = Math.round(((e.st[name] || 0) + by) * 1000) / 1000); };
        e.die = () => { if (!e.copy && this.hooks.die) this.hooks.die(e); };
      }
    }
    return this.cache;
  }

  // The value of a rule after everything in play has had its say
  val(name, base, x = {}, observe) {
    let v = base;
    for (const e of this.sources()) {
      const mod = !e.off && e.def.mods && e.def.mods[name];
      if (mod !== undefined && mod !== false && mod !== null) {
        const before = v;
        v = typeof mod === 'function' ? mod(v, x, e) : mod;
        if (observe) observe(e, before, v);
      }
    }
    return v;
  }

  // Run a moment, left to right
  fire(name, x = {}) {
    for (const e of [...this.sources()]) this.run(e, name, x);
  }

  // Run a moment until something answers true
  any(name, x = {}) {
    for (const e of [...this.sources()]) if (this.run(e, name, x) === true) return e;
    return null;
  }

  run(e, name, x) {
    const go = !e.off && !e.dead && e.def.on && e.def.on[name];
    if (!go) return undefined;
    const s = x.s;
    if (s) s.who = { by: e.by, i: e.i, id: e.id, ...(e.finish ? { finish: e.finish } : null), ...(x.card ? { card: x.card.id } : null) };
    const r = go(x, e);
    if (s) s.who = null;
    return r;
  }
}

// Fresh memory for something newly owned
export const freshState = def => (def && def.init ? def.init() : {});

// Every physical card earns its own allowance. Copies share their source's
// growth, but changing neighbours cannot give them another allowance.
export function cappedIncome(event, amount, limit) {
  return { on: {
    start: ({ t }) => { t.s.income ??= {}; },
    [event]: ({ t }, me) => {
      // Older saves kept the count on the source. Carry it across to its
      // active copies as well when resuming in the middle of a table.
      const paid = t.s.income ??= Object.fromEntries(t.fx.sources()
        .filter(e => e.as === me.as).map(e => [e.key, e.st.n || 0]));
      const key = me.key;
      if ((paid[key] || 0) >= limit) return;
      paid[key] = (paid[key] || 0) + 1;
      t.addGold(amount, 'joker', me);
      me.say('+' + amount + ' gold');
    },
  } };
}

// Turns a row of owned jokers into sources, with finishes and copying worked out.
// logic: joker id => logic. off: (joker, i) => is it switched off. x: extra fields for every source
export function jokerSources(row, logic, off = () => false) {
  const out = [];
  row.forEach((j, i) => {
    let from = i, seen = new Set();
    while (logic[row[from].id] && logic[row[from].id].copies && !seen.has(from)) {
      seen.add(from);
      const to = logic[row[from].id].copies === 'right' ? from + 1 : 0;
      if (!row[to] || seen.has(to) || off(row[to], to)) { from = -1; break; }
      from = to;
    }
    const src = from >= 0 && !(logic[row[from].id] || {}).copies ? row[from] : null;
    const copy = !!src && src !== j;
    const gone = off(j, i);
    const finish = FINISH[j.finish];
    if (finish && !finish.after) out.push({ by: 'joker', i, id: j.id, key: j.key + '/finish', finish: j.finish, st: {}, def: finish, off: gone });
    out.push({ by: 'joker', i, id: j.id, key: j.key, as: src ? src.id : j.id, st: src ? src.state : j.state, def: src ? logic[src.id] || {} : {}, off: gone, copy, joker: j });
    if (finish && finish.after) out.push({ by: 'joker', i, id: j.id, key: j.key + '/finish', finish: j.finish, st: {}, def: finish, off: gone });
  });
  return out;
}

// What a finish adds to its joker, every time a score is counted
export const FINISH = {
  gilded:  { on: { pile: ({ s }) => s.chips(50) } },
  painted: { on: { pile: ({ s }) => s.mult(10) } },
  jeweled: { on: { pile: ({ s }) => s.xmult(1.5) }, after: true },
  ka:      { on: {} },
};
