// Seeded random numbers. The state is four small integers, so it saves with the game.

export function hash(text) {
  let h = 1779033703 ^ String(text).length;
  for (const ch of String(text)) {
    h = Math.imul(h ^ ch.codePointAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export class Rng {
  constructor(state) { this.s = state; }

  // The same seed always gives the same numbers. Use a label for each separate purpose:
  // Rng.from(seed, 'shop', 3) never disturbs Rng.from(seed, 'table', 3).
  static from(...parts) {
    const key = parts.join('|');
    const r = new Rng([hash(key + '/a'), hash(key + '/b'), hash(key + '/c'), 1]);
    for (let i = 0; i < 12; i++) r.next();
    return r;
  }

  next() {
    const s = this.s;
    let [a, b, c, d] = s;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    s[0] = a; s[1] = b; s[2] = c; s[3] = d;
    return (t >>> 0) / 4294967296;
  }

  int(n) { return Math.floor(this.next() * n); }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  between(lo, hi) { return lo + this.int(hi - lo + 1); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[this.int(list.length)]; }

  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  // n different entries, in random order
  sample(list, n) { return this.shuffle([...list]).slice(0, n); }

  weighted(list, weight) {
    let sum = 0;
    for (const x of list) sum += Math.max(0, weight(x));
    if (!(sum > 0)) return list.length ? this.pick(list) : undefined;
    let r = this.next() * sum;
    for (const x of list) { r -= Math.max(0, weight(x)); if (r < 0) return x; }
    return list[list.length - 1];
  }

  normal(mean = 0, sd = 1) {
    const u = 1 - this.next(), v = this.next();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // Spread around a middle value the way reaction times are: never below zero, longer tail upward
  around(middle, spread) { return middle * Math.exp(this.normal(0, spread)); }
}
