// How Manchester's things look as they change: soot, crops, pumps without a handle, canals and rails square by square, boats behind horses, trains, and smoke that goes where the wind goes.
import { lifeOf } from './rome-view.js';
import { WATER } from '../land.js';
import { clamp, lerp } from '../util.js';
import { STACKS } from './mills-art.js';
const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], UP = .2, PI = Math.PI, sst = u => { const t = clamp((u - .32) / .36); return t * t * (3 - 2 * t); }, face = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * Math.min(1, k); };
// oats: 0 bare, 1 ploughed, 2 young, 3 grown, 4 ripe, 5 stubble. Sown in spring and cut in autumn
export const stage = (G, b) => { const s = G.season, w = b.sow || 0; return s === 0 ? (w > .9 ? 2 : w > .12 ? 1 : 0) : s === 1 ? (w > .05 ? 3 : 0) : s === 2 ? ((b.cut || 0) > .5 || !(w > .05) ? 5 : 4) : 0; };
export const tag = (G, k, v = '') => { const t = [k === 'home' && G.S.look || '', v]; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const state = (G, b) => { switch (b.k) { case 'spuds': return [1, 2, 3, 0][G.season]; case 'garden': return [1, 2, 1, 0][G.season]; case 'church': return b.god || 0; case 'wheel': return 1; case 'pump': return b.shut ? 1 : 0; case 'pit': return 1; case 'mill': return b.lv || 0; case 'engine': return (b.lv || 0) + (G.mod?.near ? 3 : 0); } return 0; };
// every second and third house is a little different
const VAR = new Set(['home', 'bake', 'ale', 'jenny', 'press', 'school', 'store', 'mill', 'shed', 'engine', 'foundry', 'brew', 'cornm', 'warden', 'soup', 'printw']);
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv, tag(G, 'home', b.id % 3)]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; return [m, state(G, b), VAR.has(b.k) ? tag(G, b.k, b.id % 3) : null];
}
export const showing = (G, b) => { const l = G.S.last; return !!l && l.u > G.S.t && b.done >= 1 && b.k === l.at && b === G.S.b.find(q => q.k === l.at && q.done >= 1 && (q.w || !G.def(q).wk)); };
const soot = b => Math.round(clamp(b.so || 0) * 6);
export const sig = (G, b) => (b.k === 'field' ? stage(G, b) : state(G, b)) + 's' + soot(b) + (b.ch ? 'c' : '') + (showing(G, b) ? 'h' + G.S.last.id : '');
export const worn = (G, b) => { const s = soot(b) / 6, t = (b.k === 'home' ? 1 + (b.id * 37 % 11 - 5) * .010 : 1) * (1 - .44 * s), u = b.k === 'home' ? 1 + (b.id * 53 % 7 - 3) * .007 : 1; return [t, t * (1 + .010 * s), t * u * (1 + .035 * s)]; };
export const extra = (G, b) => { const l = []; if (b.ch && b.done >= 1) l.push(['sickflag', 0]); if (showing(G, b)) l.push(['c_' + b.k, ['fifth', 'tea'].includes(G.S.last.id) ? 1 : 0]); return l.length ? l : null; };
export const ship = G => G.A.boats[1];
// where smoke comes out of a building, how thick and how black it is, and which way it goes
export const chimney = (G, b) => { const f = STACKS[b.k]; if (!f) return null; const [X, Y, Z, s, d] = f(b.k === 'home' ? b.lv : state(G, b)), r = b.r * PI / 2, c = Math.cos(r), q = Math.sin(r), [cx, cy] = G.mid(b); return { x: cx + X * c - Y * q, y: cy + X * q + Y * c, z: Z, s: s * (b.hot ? 1.3 : 1), d, w: G.wind }; };
// ---- the canal and the rails, square by square: [model, which one, turn, lift]
const roadX = (G, i) => { const n = G.n, x = i % n, y = i / n | 0, p = (a, b) => G.inb(x + a, y + b) && G.path[(y + b) * n + x + a]; return p(1, 0) || p(-1, 0); };
const across = (G, i, m) => { const e = m & 5, s = m & 10; return e && !s ? 1 : s && !e ? 0 : roadX(G, i) ? 0 : 1; };
// where a line joins another one the train goes round a bend: first the straight way through, then the bend, toward the side that the edge of the map is on
export function points(G, i, m) { const l = [0, 1, 2, 3].filter(k => m >> k & 1); if (l.length !== 3) return [m]; const j = l.find(k => !(m >> (k + 2) % 4 & 1)), p = ways(G, G.rail, G.S.rsrc).get(i) ?? -1, d = p < 0 ? -1 : D4.findIndex(([a, b]) => a + b * G.n === p - i); return [m & ~(1 << j), ...(d < 0 || d === j ? l.filter(k => k !== j) : [d]).map(k => 1 << j | 1 << k)]; }
export function tile(G, i) {
  const n = G.n, x = i % n, y = i / n | 0, l = [], S = G.S, wet = G.L.t[i] === WATER, road = G.path[i], at = k => { const X = x + D4[k][0], Y = y + D4[k][1]; return G.inb(X, Y) ? Y * n + X : -1; };
  if (G.cut[i]) { let m = 0; const up = []; for (let k = 0; k < 4; k++) { const j = at(k); if (j < 0 ? (S.csrc || []).includes(i) : G.cut[j]) m |= 1 << k; if (j >= 0 && G.cut[j] && G.lvl[j] > G.lvl[i]) up.push(k); } l.push(['can', m]); for (const k of up) l.push(['lock', 0, k]); if (road) l.push(['cbr', 0, across(G, i, m)]); }
  if (G.rail[i]) { let m = 0, v = 0, p = 1; for (let k = 0; k < 4; k++) { const j = at(k), on = j < 0 ? (S.rsrc || []).includes(i) : G.rail[j]; if (on) m |= 1 << k; v += ((on && j >= 0 ? clamp(G.lvl[j] - G.lvl[i], -1, 1) : 0) + 1) * p; p *= 3; } const deck = wet || G.cut[i], r = across(G, i, m); const P = points(G, i, m), slope = q => { let s = 0, p = 1; for (let k = 0; k < 4; k++) { s += (q >> k & 1 ? Math.floor(v / p) % 3 : 1) * p; p *= 3; } return s; }, bent = q => q === 3 || q === 6 || q === 12 || q === 9, ok = P.every(q => !bent(q) || slope(q) === 40); for (const q of ok ? P : [m]) l.push(['trk', q + 16 * (ok ? slope(q) : v), 0, deck ? .05 : 0]); if (deck) l.push(['trb', 0, 1 - r]); else if (road) l.push(['xing', 0, 1 - r]); }
  return l;
}
// somebody who walks over a canal goes up and down again
export const hump = (G, x, y) => { const i = Math.floor(y) * G.n + Math.floor(x); if (!G.cut?.[i] || !G.path[i]) return 0; let m = 0; D4.forEach(([a, b], k) => { if (G.inb(Math.floor(x) + a, Math.floor(y) + b) && G.cut[i + a + b * G.n]) m |= 1 << k; }); const u = across(G, i, m) ? y % 1 : x % 1; return .16 * Math.max(0, Math.cos((u * 2 - 1) * PI / 2)) ** .8 + .012; };
// ---- things that turn: the water wheel, and the wheel over a coal pit
const AXLE = { wheel: ['wheel5', -.72, 0, .18, 1.0], pit: ['pitw', .10, .28, .94, 2.6, 1] };
function turning(T, dt, sp) {
  const G = T.G, v = T.v, M = T.teams, on = new Set(), ice = (G.S.ice || 0) > G.S.t; for (const b of G.S.b) { if (!AXLE[b.k] || b.done < .5) continue; const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 4) on.add('w' + b.id); } for (const [k, m] of M) if (k[0] === 'w' && !on.has(k)) { for (const o of m.l) o.B.del(o.id); M.delete(k); }
  for (const k of on) { const b = G.byId.get(+k.slice(1)), [id, X, Y, Z, q, side] = AXLE[b.k], [cx, cy] = G.mid(b), r0 = b.r * PI / 2, c = Math.cos(r0), s = Math.sin(r0), px = cx + X * c - Y * s, py = cy + X * s + Y * c, z = Z + v.height(cx, cy), rz = r0 + (side ? PI / 2 : 0); let m = M.get(k); if (!m) { const B = T.beast(id); M.set(k, m = { own: 1, a: b.id * 1.7, l: [{ B, id: B.add(px, py, z, rz, 1) }], new: 1 }); } const go = b.done >= 1 && b.w && !(side ? 0 : ice); if (go) m.a += dt * sp * q * (side ? Math.sin(T.t * .35 + b.id) : 1); if (go || m.new) { m.l[0].B.roll(m.l[0].id, px, py, z, rz, m.a); m.new = 0; } }
}
// ---- the shortest way along a canal or along the rails, from the edge of the map to every square of it
export function ways(G, A, src) { const n = G.n, P = new Map(), q = []; for (const i of src || []) if (A[i]) { P.set(i, -1); q.push(i); } for (let k = 0; k < q.length; k++) { const i = q[k]; for (const [a, b] of D4) { const x = i % n + a, y = (i / n | 0) + b, j = y * n + x; if (G.inb(x, y) && A[j] && !P.has(j)) { P.set(j, i); q.push(j); } } } return P; }
export const back = (P, i) => { const l = []; while (i >= 0) { l.push(i); i = P.get(i); } return l.reverse(); };
// the squares of the line that touch a building
export const touch = (G, b, A) => { const n = G.n, [w, h] = G.size(b.k, b.r), l = []; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) { if ((i < 0 || i === w) === (j < 0 || j === h)) continue; const x = b.x + i, y = b.y + j; if (G.inb(x, y) && A[y * n + x]) l.push(y * n + x); } return l; };
// narrow boats go from the edge of the map to a wharf and back again, each behind a horse
function canal(T, dt, sp) {
  const G = T.G, v = T.v, S = G.S, n = G.n, M = T.teams, C = M.get('canal') || { own: 1, l: [], m: [], t: 0 }; M.set('canal', C); C.t -= dt; if (C.t <= 0) { C.t = 1.5; const W = S.b.filter(b => G.def(b).side === 'cut' && b.done >= 1 && b.on && b.w), P = W.length ? ways(G, G.cut, S.csrc) : null; C.go = W.map(b => { const l = touch(G, b, G.cut).filter(i => P.has(i)).map(i => back(P, i)).sort((a, b) => a.length - b.length)[0]; return l?.length > 2 ? l : null; }).filter(Boolean); }
  const want = C.go.length ? Math.min(v.gfx ? 7 : 4, 1 + Math.ceil(C.go.length * 1.4)) : 0, ice = (S.ice || 0) > S.t, off = m => { m.B.del(m.id); m.H.del(m.h); m.R.del(m.r); }; while (C.m.length < want) { const k = (C.k = (C.k || 0) + 1) % 3; C.m.push({ k, w: T.t < 4 ? 0 : C.m.length * 5 + 1, way: null }); } while (C.m.length > want) { const m = C.m.pop(); if (m.B) off(m); }
  for (const m of C.m) {
    if (!m.way) { m.w -= dt * sp; if (m.w > 0) continue; m.way = T.R.pick(C.go); const early = T.t < 14 && !m.old; m.old = 1; m.u = early ? T.R() * (m.way.length - 1) : 0; m.d = early && T.R() < .5 ? -1 : 1; m.w = 0; if (!m.B) { m.B = T.beast('narrow' + m.k); m.H = T.beast('tow'); m.R = T.beast('rope'); m.id = m.B.add(0, 0, -9, 0, .001); m.h = m.H.add(0, 0, -9, 0, .001); m.r = m.R.add(0, 0, -9, 0, .001); } }
    const l = m.way, e = l.length - 1; if (l.some(i => !G.cut[i])) { off(m); m.B = null; m.way = null; m.w = 3; continue; } if (m.w > 0) m.w -= dt * sp; else if (!ice) { m.u += dt * sp * .55 * m.d; if (m.d > 0 && m.u >= e) { m.u = e; m.d = -1; m.w = 5 + T.R() * 6; } else if (m.d < 0 && m.u <= 0) { off(m); m.B = null; m.way = null; m.w = 2 + T.R() * 9; continue; } }
    const p = u => { u = clamp(u, 0, e); const i = Math.min(e, Math.floor(u)), j = Math.min(e, i + 1), f = u - i; return [lerp(l[i] % n, l[j] % n, f) + .5, lerp(l[i] / n | 0, l[j] / n | 0, f) + .5]; }, at = u => { const [a, b] = p(u - .4), [c, d] = p(u + .4); return [(a + c) / 2, (b + d) / 2, Math.atan2(d - b, c - a)]; }, z = u => { u = clamp(u, 0, e); const i = Math.min(e, Math.floor(u)), j = Math.min(e, i + 1); return lerp(G.lvl[l[i]], G.lvl[l[j]], clamp((u - i - .2) / .6)) * UP; };
    const [x0, y0, a0] = at(m.u), sd = m.d * -.13, x = x0 - Math.sin(a0) * sd, y = y0 + Math.cos(a0) * sd, rz = a0 + (m.d < 0 ? PI : 0), here = l[Math.round(m.u)], low = G.path[here] || G.rail[here] ? .34 : 1; m.a = m.a === undefined ? rz : face(m.a, rz, dt * sp * 2.2 + .001); const zz = z(m.u) + .012 + .003 * Math.sin(T.t * 1.5 + m.k); m.B.set(m.id, x, y, zz, m.a, 1, low);
    const [hx0, hy0, h0] = at(m.u + m.d * 1.25), hx = hx0 - Math.sin(h0) * .425, hy = hy0 + Math.cos(h0) * .425, hz = v.height(clamp(hx, 0, n - .01), clamp(hy, 0, n - .01)) + .03, go = m.w <= 0 && sp > 0 && !ice; m.H.set(m.h, hx, hy, hz + (go ? Math.abs(Math.sin(T.t * 6 + m.k)) * .012 : 0), h0 + (m.d < 0 ? PI : 0), 1.05); const bx = x + .56 * Math.cos(m.a), by = y + .56 * Math.sin(m.a), dx = hx - bx, dy = hy - by, q = Math.hypot(dx, dy); m.R.set(m.r, bx, by, (zz + .10 * low + hz + .15) / 2, Math.atan2(dy, dx), q, 1);
  }
}
// a place on the rails: u squares along a way, on the straight, around a bend, or up a slope
const LV = (G, i) => G.lvl ? G.lvl[i] : 0;
export function track(G, l, u) {
  const n = G.n, e = l.length - 1, k = clamp(Math.floor(u), 0, e), f = u - k, i = l[k], x = i % n + .5, y = (i / n | 0) + .5, go = (a, b) => [b % n - a % n, (b / n | 0) - (a / n | 0)], b1 = k < e ? go(i, l[k + 1]) : null, A = k ? go(l[k - 1], i) : b1 || [1, 0], B = b1 || A, ha = k ? LV(G, l[k - 1]) - LV(G, i) : 0, hb = k < e ? LV(G, l[k + 1]) - LV(G, i) : 0, z = (LV(G, i) + (f < .5 ? ha * sst(.5 - f) : hb * sst(f - .5))) * UP + (G.L.t[i] === WATER || G.cut?.[i] ? .05 : 0);
  if (A[0] === B[0] && A[1] === B[1]) return [x + A[0] * (f - .5), y + A[1] * (f - .5), z, Math.atan2(A[1], A[0])]; const s = A[0] * B[1] - A[1] * B[0], a = Math.atan2(-B[1], -B[0]) + s * f * PI / 2; return [x + (B[0] - A[0]) / 2 + .5 * Math.cos(a), y + (B[1] - A[1]) / 2 + .5 * Math.sin(a), z, a + s * PI / 2];
}
// one train at a time comes in on each line, stands for a while, and backs out again
const LOAD = { goodsy: ['wagon0', 'wagon1', 'wagon2', 'wagon1', 'wagon0'], station: ['wagon3', 'wagon4', 'wagon3', 'wagon4'] };
function trains(T, dt, sp) {
  const G = T.G, S = G.S, M = T.teams, C = M.get('rail') || { own: 1, l: [], m: new Map(), t: 0, k: 0 }; M.set('rail', C); C.t -= dt; if (C.t <= 0) { C.t = 1.5; C.go = []; const Y = S.b.filter(b => G.def(b).side === 'rail' && b.done >= 1 && b.on && b.w); if (Y.length && S.loco.some(l => l.w < 1)) for (const s of S.rsrc || []) { const P = ways(G, G.rail, [s]), w = Y.map(b => { const l = touch(G, b, G.rail).filter(i => P.has(i)).map(i => back(P, i)).sort((a, b) => a.length - b.length)[0]; return l ? [b.k, l] : null; }).filter(q => q && q[1].length > 2); if (w.length) C.go.push([s, w]); } }
  const off = m => { for (const o of m.o) o.B.del(o.id); }, runs = S.loco.filter(l => l.w < 1); for (const [s, m] of C.m) if (!C.go.some(q => q[0] === s)) { off(m); C.m.delete(s); }
  for (const [s, w] of C.go) {
    let m = C.m.get(s); if (!m) C.m.set(s, m = { o: [], w: T.t < 4 ? 0 : 1.5 }); if (!m.way) { m.w -= dt * sp; if (m.w > 0) continue; const [kind, way] = T.R.pick(w), lo = runs[C.k++ % runs.length], L = LOAD[kind], q = 3 + C.k % (L.length - 2); m.way = way; m.d = 1; m.o = [['loco' + S.loco.indexOf(lo) % 4, 0], ['tender', .50], ...L.slice(0, q).map((k, i) => [k, .88 + i * .43])].map(([k, at]) => { const B = T.beast(k); return { B, id: B.add(0, 0, -9, 0, .001), at }; }); m.len = m.o.at(-1).at + .3; m.u = T.t < 6 ? way.length * .6 : 0; m.w = 0; }
    const l = m.way, e = l.length - .15; if (l.some(i => !G.rail[i])) { off(m); m.o = []; m.way = null; m.w = 4; continue; } let v = 0; if (m.w > 0) m.w -= dt * sp; else { v = clamp(.35 + (m.d > 0 ? e - m.u : m.u < 1.5 ? 1.5 : Math.max(.2, e - m.u + .3)) * .8, .3, 2.3); m.u += dt * sp * v * m.d; if (m.d > 0 && m.u >= e) { m.u = e; m.d = -1; m.w = 6; } else if (m.d < 0 && m.u < -.3) { off(m); m.o = []; m.way = null; m.w = Math.max(2, 16 / runs.length); continue; } }
    for (const o of m.o) { const u = m.u - o.at - .12, [x, y, z, a] = track(G, l, u), on = u > .16; o.B.set(o.id, x, y, on ? z + .034 : -9, a, on ? 1 : .001); if (!o.at && on && v && sp && Math.random() < .22 && T.v.gfx) T.v.puff({ x: x + .145 * Math.cos(a), y: y + .145 * Math.sin(a), z: z + .60, vx: G.wind[0] * .3, vy: G.wind[1] * .3, vz: .5, s: .10, gs: .42, l: 1.7, c: [.90, .90, .90], a: .5 }); }
  }
}
const farm = lifeOf({}, () => false, 0, 2);
export const life = (T, dt, sp) => { farm(T, dt, sp); turning(T, dt, sp); canal(T, dt, sp); trains(T, dt, sp); };
