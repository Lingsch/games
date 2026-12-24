// How Victorian London looks as it changes: soot on yellow brick, rails, trains and the traffic in the streets, steam from under the ground, fog, and yellow rags on the doors where there is cholera.
import { WATER } from '../land.js';
import { clamp, lerp, route } from '../util.js';
import { STACKS } from './vict-art.js';
import { ways, back, touch, track, points } from './mills-view.js';
const PI = Math.PI, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const tag = (G, k, v = '') => { const t = [k === 'home' && G.S.look || '', v]; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const state = (G, b) => { switch (b.k) { case 'garden': return [1, 2, 1, 0][G.season]; case 'church': return b.god || 0; case 'pump': case 'fount': return b.shut ? 1 : 0; } return 0; };
// every second and third house is a little different
const VAR = new Set(['home', 'bake', 'ale', 'tailor', 'store', 'office', 'school', 'brew', 'soap', 'match', 'mhall', 'press', 'post', 'guard', 'omni', 'bond', 'ins']);
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'home') return b.md ? ['mdwell', 0, tag(G, 'home', b.id % 3)] : ['home', b.lv, tag(G, 'home', b.id % 3)]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0) + (opens(G, b) ? 1 : 0)]; return [m, state(G, b), VAR.has(b.k) ? tag(G, b.k, b.id % 3) : null];
}
// a holiday on every corner is seen in the first square, or else in the market
const where = G => { const l = G.S.last; return !l || !(l.u > G.S.t) ? '' : l.at !== 'any' ? l.at : G.S.b.some(b => b.k === 'square' && b.done >= 1) ? 'square' : 'market'; };
export const showing = (G, b) => { const k = where(G); return !!k && b.done >= 1 && b.k === k && b === G.S.b.find(q => q.k === k && q.done >= 1 && (q.w || !G.def(q).wk)); };
const soot = b => Math.round(clamp(b.so || 0) * 6);
export const sig = (G, b) => state(G, b) + 's' + soot(b) + (b.md ? 'm' : '') + (b.ch ? 'c' : '') + (showing(G, b) ? 'h' + G.S.last.id : '');
export const worn = (G, b) => { const s = soot(b) / 6, h = b.k === 'home' && !b.md, t = (h ? 1 + (b.id * 37 % 11 - 5) * .010 : 1) * (1 - .46 * s), u = h ? 1 + (b.id * 53 % 7 - 3) * .007 : 1; return [t, t * (1 + .006 * s), t * u * (1 + .05 * s)]; };
// the bridge goes on to the other bank by itself. These are the squares that it crosses, and boats keep out of them
const far = (G, b) => { const [w, h] = G.size(b.k, b.r), n = G.n, on = []; let k = 0; for (; k < 14; k++) { let wet = 0; for (let i = 0; i < 2; i++) { const [x, y] = b.r === 3 ? [b.x + i, b.y + h + k] : b.r === 1 ? [b.x + i, b.y - 1 - k] : b.r === 2 ? [b.x + w + k, b.y + i] : [b.x - 1 - k, b.y + i]; if (!G.inb(x, y)) return [-1, []]; if (G.L.t[y * n + x] === WATER) { wet++; on.push(y * n + x); } } if (!wet) break; } return k < 14 ? [k, on] : [-1, []]; };
const ends = b => b.k === 'tbridge' && (b.stage || 0) + (b.done >= 1 ? 1 : 0) > 3;
const opens = (G, b) => ends(b) && far(G, b)[0] >= 0, at = (G, b, x, y) => { const [cx, cy] = G.mid(b), r = b.r * PI / 2, c = Math.round(Math.cos(r)), s = Math.round(Math.sin(r)); return [cx + x * c - y * s, cy + x * s + y * c]; };
// between the two towers there is room for a ship
export const locks = G => { const b = G.S.b.find(b => opens(G, b)); return b ? new Set([-.5, .5].map(y => { const [a, c] = at(G, b, -1.5, y); return Math.floor(c) * G.n + Math.floor(a); })) : null; };
// a ship with masts waits until the road is up. A rowing boat goes under it
export const waits = (T, b) => { const K = T.teams.get('leaf'); if (!K || !b.big || !T.gt) return false; const k = b.path.findIndex(i => T.gt.has(i)); if (k < 0 || b.i > k + 2.4 || b.i < k - 3.6) return false; K.want = T.t + .5; return K.o < .93 && b.i > k - 1.9 && b.i < k - .2; };
function leaves(T, dt, sp) {
  const G = T.G, M = T.teams, b = G.S.b.find(b => opens(G, b)); let K = M.get('leaf'); if (!b) { if (K) { K.B.del(K.a); K.B.del(K.c); M.delete('leaf'); } return; } if (!K) { const B = T.beast('leaf'); K = { own: 1, l: [], o: 0, want: 0, B, a: B.add(0, 0, -9), c: B.add(0, 0, -9) }; M.set('leaf', K); } const o = clamp(K.o + (K.want > T.t ? 1 : -1) * dt * Math.min(3, sp) * .42); if (o === K.o && K.set === b.id) return; K.o = o; K.set = b.id;
  const t = o * o * (3 - 2 * o) * 1.28, r = b.r * PI / 2, z = T.v.height(...G.mid(b)) + .34; K.B.pitch(K.a, ...at(G, b, -.65, 0), z, r + PI, t); K.B.pitch(K.c, ...at(G, b, -2.15, 0), z, r, t);
}
export const barred = G => { const b = G.S.b.find(ends); return new Set(b ? far(G, b)[1] : []); };
export const extra = (G, b) => { const l = []; if (ends(b)) { const n = far(G, b)[0]; if (n >= 0) l.push(['tbridgex', n]); } if (b.ch && b.done >= 1) l.push(['sickflag', 0]); if (showing(G, b)) l.push(['c_' + b.k, G.S.last.id === 'guy' ? 1 : 0]); return l.length ? l : null; };
export const ship = G => G.A.boats[G.S.b.some(b => b.k === 'dock' && b.done >= 1) ? 2 : 1];
// where smoke comes out of a building, how thick and how black it is, and which way it goes
export const chimney = (G, b) => { const f = STACKS[b.k]; if (!f) return null; const [X, Y, Z, s, d] = b.md ? [-.32, -.34, 1.36, .32, .30] : f(b.k === 'home' ? b.lv : 0), r = b.r * PI / 2, c = Math.cos(r), q = Math.sin(r), [cx, cy] = G.mid(b); return { x: cx + X * c - Y * q, y: cy + X * q + Y * c, z: Z, s, d, w: G.wind }; };
// ---- the rails, square by square: [model, which one, turn, lift]
const FLAT = 16 * 40, roadX = (G, i) => { const n = G.n, x = i % n, y = i / n | 0, p = (a, b) => G.inb(x + a, y + b) && G.path[(y + b) * n + x + a]; return p(1, 0) || p(-1, 0); };
// the open end of a terminus: the rails go on into it
const hall = (G, j, k) => { const b = G.byId.get(G.occ[j]); return b && b.done >= 1 && b.r === k && G.def(b).side === 'rail'; };
export function tile(G, i) {
  if (!G.rail?.[i]) return []; const n = G.n, x = i % n, y = i / n | 0, S = G.S, l = []; let m = 0; for (let k = 0; k < 4; k++) { const X = x + D4[k][0], Y = y + D4[k][1]; if (G.inb(X, Y) ? G.rail[Y * n + X] || hall(G, Y * n + X, k) : (S.rsrc || []).includes(i)) m |= 1 << k; } const e = m & 5, s = m & 10, r = e && !s ? 1 : s && !e ? 0 : roadX(G, i) ? 0 : 1, wet = G.L.t[i] === WATER; for (const q of points(G, i, m)) l.push(['trk', q + FLAT, 0, wet ? .05 : 0]); if (wet) l.push(['trb', 0, 1 - r]); else if (G.path[i]) l.push(['xing', 0, 1 - r]); return l;
}
// one train at a time comes in on each line, stands for a while, and backs out again
function trains(T, dt, sp) {
  const G = T.G, S = G.S, M = T.teams, C = M.get('rail') || { own: 1, l: [], m: new Map(), t: 0, k: 0 }; M.set('rail', C); C.t -= dt; if (C.t <= 0) { C.t = 1.5; C.go = []; const H = S.b.filter(b => G.def(b).side === 'rail' && b.done >= 1), sg = H.map(b => b.id + '.' + b.r + '.' + b.x + '.' + b.y).join(); if (sg !== C.sg) { const l = new Set([...(C.at || []), ...H.flatMap(b => touch(G, b, G.rail))]); C.sg = sg; C.at = H.flatMap(b => touch(G, b, G.rail)); for (const i of l) T.tile(i); } const Y = S.b.filter(b => b.k === 'term' && b.done >= 1 && b.on && b.w); if (Y.length) for (const s of S.rsrc || []) { const P = ways(G, G.rail, [s]), w = Y.map(b => touch(G, b, G.rail).filter(i => P.has(i)).map(i => back(P, i)).sort((a, b) => a.length - b.length)[0]).filter(l => l && l.length > 2); if (w.length) C.go.push([s, w]); } }
  const off = m => { for (const o of m.o) o.B.del(o.id); }; for (const [s, m] of C.m) if (!C.go.some(q => q[0] === s)) { off(m); C.m.delete(s); }
  for (const [s, w] of C.go) {
    let m = C.m.get(s); if (!m) C.m.set(s, m = { o: [], w: T.t < 4 ? 0 : 1.5 }); if (!m.way) { m.w -= dt * sp; if (m.w > 0) continue; const c = C.k++ % 4, q = 3 + C.k % 3, L = C.k % 5 === 4 ? ['wagon2', 'wagon0', 'wagon2', 'wagon0', 'wagon2'] : ['coach' + c % 3, 'coach1', 'coach' + c % 3, 'coach1', 'coach2']; m.way = T.R.pick(w); m.d = 1; m.o = [['loco' + c, 0], ['tender' + c, .47], ...L.slice(0, q).map((k, i) => [k, .95 + i * (k[0] === 'w' ? .43 : .54)])].map(([k, at]) => { const B = T.beast(k); return { B, id: B.add(0, 0, -9, 0, .001), at }; }); m.u = T.t < 6 ? m.way.length * .6 : 0; m.w = 0; }
    const l = m.way, e = l.length - .15; if (l.some(i => !G.rail[i])) { off(m); m.o = []; m.way = null; m.w = 4; continue; } let v = 0; if (m.w > 0) m.w -= dt * sp; else { v = clamp(.35 + (m.d > 0 ? e - m.u : m.u < 1.5 ? 1.5 : Math.max(.2, e - m.u + .3)) * .8, .3, 2.6); m.u += dt * sp * v * m.d; if (m.d > 0 && m.u >= e) { m.u = e; m.d = -1; m.w = 6; } else if (m.d < 0 && m.u < -.3) { off(m); m.o = []; m.way = null; m.w = 7; continue; } }
    for (const o of m.o) { const u = m.u - o.at - .12, [x, y, z, a] = track(G, l, u), on = u > .16; o.B.set(o.id, x, y, on ? z + .034 : -9, a, on ? 1 : .001); if (!o.at && on && v && sp && Math.random() < .22 && T.v.gfx) T.v.puff({ x: x + .19 * Math.cos(a), y: y + .19 * Math.sin(a), z: z + .45, vx: G.wind[0] * .3, vy: G.wind[1] * .3, vz: .5, s: .10, gs: .42, l: 1.7, c: [.90, .90, .90], a: .5 }); }
  }
}
// ---- the traffic. Everything on wheels keeps to the streets, and it keeps left
const KIND = ['cab0', 'van0', 'cab1', 'dray', 'cab2', 'van1', 'cab0', 'van2'];
const door = (T, b) => { const G = T.G, n = G.n, [w, h] = G.size(b.k, b.r), l = []; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) { if ((i < 0 || i === w) === (j < 0 || j === h)) continue; const x = b.x + i, y = b.y + j; if (G.inb(x, y) && G.path[y * n + x]) l.push(y * n + x); } return l.length ? T.R.pick(l) : -1; };
function drive(T, m, dt, sp, v0) {
  const n = T.G.n, l = m.way, e = l.length - 1; m.u = Math.min(e, m.u + dt * sp * v0); const p = u => { u = clamp(u, 0, e); const i = Math.min(e, Math.floor(u)), j = Math.min(e, i + 1), f = u - i; return [lerp(l[i] % n, l[j] % n, f) + .5, lerp(l[i] / n | 0, l[j] / n | 0, f) + .5]; }, [a, b] = p(m.u - .34), [c, d] = p(m.u + .34), t = Math.hypot(c - a, d - b) > .02 ? Math.atan2(d - b, c - a) : m.a || 0; let q = (t - (m.a ?? t)) % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; m.a = (m.a ?? t) + q * Math.min(1, dt * sp * 6 + .001); const x = (a + c) / 2 - .17 * Math.sin(m.a), y = (b + d) / 2 + .17 * Math.cos(m.a), i = Math.floor(y) * n + Math.floor(x), wet = T.G.L.t[i] === WATER; m.B.set(m.id, x, y, T.v.height(x, y) * (wet ? 0 : 1) + (wet ? .07 : .012) + (sp ? Math.abs(Math.sin(T.t * 7 + m.ph)) * .006 : 0), m.a, m.sc); return m.u >= e;
}
function traffic(T, dt, sp) {
  const G = T.G, v = T.v, S = G.S, n = G.n, M = T.teams, C = M.get('cars') || { own: 1, l: [], m: [], t: 0, k: 0 }; M.set('cars', C); C.t -= dt; if (C.t <= 0) { C.t = 3; let r = 0; for (let i = 0; i < n * n; i++) if (G.path[i]) r++; C.b = S.b.filter(b => b.done >= 1 && !G.def(b).dec && G.def(b).cat !== 'land'); C.bus = S.b.some(b => b.k === 'omni' && b.done >= 1 && b.w); C.n = Math.min(v.gfx ? 18 : 6, r / 16 | 0, 1 + G.pop / 40 | 0); }
  const cost = i => G.path[i] && !G.occ[i] ? 1 : 0, off = m => { if (m.B) { m.B.del(m.id); m.B = null; } }; while (C.m.length < C.n) { const k = C.k++; C.m.push({ k: C.bus && k % 3 === 1 ? 'omnibus' + (k / 3 | 0) % 3 : KIND[k % 8], w: T.t < 4 ? 0 : T.R() * 3, ph: T.R() * 6, sc: .98 }); } while (C.m.length > C.n) off(C.m.pop());
  let made = 0; for (const m of C.m) { if (!m.way) { m.w -= dt * sp; if (m.w > 0 || made > 1 || !C.b.length) continue; made++; const s = m.at !== undefined && G.path[m.at] ? m.at : door(T, T.R.pick(C.b)), to = door(T, T.R.pick(C.b)); if (s < 0 || to < 0 || s === to) { m.w = .6; continue; } const w = route(n, s, to, cost, .5, 1800).path; if (w.length < 4) { m.at = undefined; m.w = .8; off(m); continue; } m.way = w; m.u = m.at === undefined && T.t < 6 ? T.R() * (w.length - 1) : 0; m.at = w.at(-1); if (!m.B) { m.B = T.beast(m.k); m.id = m.B.add(0, 0, -9, 0, .001); m.a = undefined; } } if (m.way.some(i => !G.path[i])) { m.way = null; m.at = undefined; off(m); m.w = 1; continue; } if (drive(T, m, dt, sp, m.k[0] === 'o' ? 1.15 : m.k === 'dray' ? .85 : 1.45)) { m.way = null; m.w = 1 + T.R() * 4; } }
  // the fire brigade
  const fire = S.b.find(b => b.burn), F = C.f; if (fire && !F) { const st = S.b.filter(b => b.k === 'fireb' && b.done >= 1 && b.w)[0]; if (st) { const s = door(T, st), to = door(T, fire); if (s >= 0 && to >= 0) { const w = route(n, s, to, cost, .5, 2400).path; if (w.length > 2) { const B = T.beast('pumpcar'); C.f = { way: w, u: 0, B, id: B.add(0, 0, -9, 0, .001), ph: 1, sc: 1, w: 5 }; } } } } if (F) { if (drive(T, F, dt, sp, 3.2)) { F.w -= dt * sp; if (F.w < 0) { off(F); C.f = null; } } }
}
// ---- steam from the tunnels, and the fog
function air(T, dt, sp) {
  const G = T.G, v = T.v, S = G.S; if (!v.gfx || !sp) return; T.air = (T.air || 0) - dt; if (T.air > 0) return; T.air = .30; const el = G.idea('elec') && S.b.some(b => b.k === 'powerst' && b.done >= 1 && b.w); if (!el) for (const b of S.b) if (b.k === 'stn' && b.on && b.w && Math.random() < .3) { const [cx, cy] = G.mid(b), r = b.r * PI / 2, x = cx - .88 * Math.cos(r), y = cy - .88 * Math.sin(r); if (Math.hypot(x - v.tx, y - v.ty) > v.hw * 1.8) continue; v.puff({ x, y, z: v.height(x, y) + .10, vx: G.wind[0] * .12, vy: G.wind[1] * .12, vz: .42, s: .12, gs: .46, l: 2.2, c: [.86, .85, .83], a: .42 }); }
  if (S.fog > S.t) for (let i = 0; i < 3; i++) { const x = v.tx + (Math.random() - .5) * v.hw * 3.4, y = v.ty + (Math.random() - .5) * v.hw * 3.4; v.puff({ x, y, z: .35 + Math.random() * .7, vx: G.wind[0] * .10, vy: G.wind[1] * .10, vz: .01, s: 1.1 + Math.random(), gs: .22, l: 7, c: [.72, .66, .46], a: .30 }); }
}
// people who have come together: in the middle of the city when they demand something, and in front of the dock gates during a strike
export function mob(T, k, at, n = 44) {
  const M = T.teams, G = T.G, N = G.n; let C = M.get('mob'); if (C && C.k !== k) { for (const o of C.p) o.B.del(o.id); M.delete('mob'); C = null; } if (!k) return; if (!C) {
    const [cx, cy] = at(), l = []; for (let r = 0; r < 7 && l.length < 16; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = cx + i, y = cy + j, q = y * N + x; if (G.inb(x, y) && !G.occ[q] && G.L.t[q] === 0) l.push([x, y, Math.hypot(i, j) - (G.path[q] ? 1.5 : 0)]); } if (!l.length) return; l.sort((a, b) => a[2] - b[2]); const R = T.R, q = l.slice(0, Math.max(5, Math.ceil(n / 6)));
    C = { own: 1, l: [], k, p: Array.from({ length: n }, (_, i) => { const [x, y] = q[i % q.length], X = x + R.r(.08, .92), Y = y + R.r(.08, .92), rz = Math.atan2(cy + .5 - Y, cx + .5 - X) + R.r(-.5, .5), red = i % 7 === 3, B = red ? T.beast('redflag') : T.man(i % 5, ''); return { B, id: B.add(X, Y, T.z(X, Y), rz, R.r(1.1, 1.24)), x: X, y: Y, rz, ph: R() * 6, sc: red ? 1.2 : R.r(1.1, 1.24), red }; }) }; M.set('mob', C);
  }
  for (const o of C.p) o.B.set(o.id, o.x, o.y, T.z(o.x, o.y) + Math.max(0, Math.sin(T.t * 3.2 + o.ph)) * .03, o.rz, o.sc, o.sc, o.red ? .09 * Math.sin(T.t * 2.1 + o.ph) : 0);
}
const gather = T => { const G = T.G, S = G.S, c = G.L.start; mob(T, S.crowd ? 'crowd' : S.strike ? 'strike' : '', () => { if (!S.strike || S.crowd) return [c.x, c.y - 1]; const d = S.b.find(b => b.k === 'dock' && b.done >= 1), i = d ? door(T, d) : -1; if (i >= 0) return [i % G.n, i / G.n | 0]; if (!d) return [c.x, c.y - 1]; const [x, y] = G.mid(d); return [Math.floor(x), Math.floor(y)]; }); };
export const life = (T, dt, sp) => { traffic(T, dt, sp); trains(T, dt, sp); air(T, dt, sp); leaves(T, dt, sp); gather(T); };
