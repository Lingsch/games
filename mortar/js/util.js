// Small helpers shared by everything. No drawing and no page access here, so the rules can run in tests.
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) {
  let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (x, y) => x + f() * (y - x); f.i = (x, y) => x + Math.floor(f() * (y - x + 1)); f.pick = l => l[Math.floor(f() * l.length)]; f.get = () => a; f.set = v => { a = v; }; f.mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f;
}
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function noise(seed) {
  const R = rng(seed), P = new Uint8Array(512), G = new Float32Array(256); for (let i = 0; i < 256; i++) { P[i] = i; G[i] = R() * 2 - 1; } for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sstep(0, 1, x - xi), w = sstep(0, 1, y - yi), g = (a, b) => G[P[P[a & 255] + (b & 255)]]; return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), w); };
  v.f = (x, y, o = 4) => { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += a * v(x, y); n += a; a *= .5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; } return s / n; }; return v;
}
// Shortest way over the tiles. cost(i) returns 0 for blocked.
export function route(n, from, to, cost, near = 0, cap = 6000) {
  const g = new Map([[from, 0]]), par = new Map(), H = [[0, from]], tx = to % n, ty = to / n | 0, h = i => Math.hypot(i % n - tx, (i / n | 0) - ty), push = q => { let i = H.push(q) - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= q[0]) break; H[i] = H[p]; i = p; } H[i] = q; }, pop = () => { const t = H[0], q = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= q[0]) break; H[i] = H[c]; i = c; } H[i] = q; } return t; }, done = new Set(); let steps = 0, best = from, bh = h(from);
  while (H.length && steps++ < cap) {
    const c = pop()[1]; if (done.has(c)) continue; done.add(c); const d = h(c); if (d < bh) { bh = d; best = c; } if (d <= near) { best = c; break; } const x = c % n, y = c / n | 0;
    for (const [dx, dy, w] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const k = Y * n + X; if (done.has(k)) continue; const t = k === to ? 1 : cost(k); if (!t) continue; if (dx && dy && (!cost(y * n + X) || !cost(Y * n + x))) continue; const ng = g.get(c) + w * t; if (ng < (g.get(k) ?? 1e9)) { g.set(k, ng); par.set(k, c); push([ng + h(k), k]); }
    }
  }
  const out = []; let c = best; while (c !== undefined) { out.push(c); c = par.get(c); } return { path: out.reverse(), ok: bh <= Math.max(near, .5), len: g.get(best) || 0 };
}
export const fmt = x => x >= 1e5 ? (x / 1000).toFixed(0) + 'k' : String(Math.floor(x + 1e-6)).replace(/\B(?=(\d{3})+$)/g, ','), pct = x => Math.round(x * 100) + '%', cap1 = s => s[0].toUpperCase() + s.slice(1);
// what somebody digs, picks or cuts, one of it and many of it
export const SPOT = { berries: ['berry patch', 'berry patches', 'pick'], flint: ['flint outcrop', 'flint outcrops', 'dig'], reeds: ['reed bed', 'reed beds', 'cut'], stone: ['place with good stone', 'places with good stone', 'dig'], coal: ['place where coal shows', 'places where coal shows', 'dig'] };
// one coin and many coins, one book and many books
export const coins = (A, n) => { const m = A.money.toLowerCase(); return n === 1 ? m.replace(/arii$/, 'arius').replace(/idi$/, 'idus').replace(/s$/, '') : m; }, gn = (g, n) => (n === 1 && g.n1 ? g.n1 : g.n).toLowerCase();
// a list of what is missing. 'tools and gears' is one thing, and with it in the list one would have to read it twice
export const ands = l => l.join(l.some(n => / and /.test(n)) ? ', and not enough ' : ' and ');
export const many = (n, w, ws) => n + ' ' + (n === 1 ? w : ws || w + 's');
// Enkidu the builder, and later on: Mary Hall, a builder
export const who = (A, c) => A.leader.comma ? `${c.n}, ${c.t}` : `${c.n} the ${c.t}`;
// what a job pays before skill counts: nothing for somebody who only looked on
export const tried = q => Math.max(0, Math.min(1, (q - .13) * 6));
