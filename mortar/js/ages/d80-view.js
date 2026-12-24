// How Tokyo looks as it changes: trains in the color of their line that come every two minutes, brick arches with a noodle counter underneath, cherry trees for one week, petals in the gutter, bags under a net,
// people in two straight lines, snow for which nobody has shoes, tiles on the street, a fence of white tin where a row of houses stood, signs that light up the wet asphalt, and a garden with a moat into which nobody is allowed.
import { clamp } from '../util.js'; import { STACKS } from './d80-art.js'; import { traffic, trains, els, ELZ } from './d20-view.js'; import { lines, rapid, flights, eye, near, SKY } from './d50-view.js'; import { WATER } from '../land.js';
const PI = Math.PI, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], SHOW = { hana8: 0, robo8: 1, miko8: 0, rake8: 1, bell8: 2, bon8: 0 }, CR = new Set(['parkp', 'church', 'playg']);
export const streets = 1;
export const tag = (G, k, v = '', s = '') => { const t = [k === 'home' && G.S.look || '', v, s]; while (t.length && (t.at(-1) === '' || t.at(-1) === 0)) t.pop(); return t.length ? t.join('~') : null; };
const TREE = new Set(['sakur8', 'parkp']), V3 = new Set(['office', 'groc', 'elec8', 'soba8', 'izak8', 'kissa8', 'guard', 'juku8', 'kara8', 'arcad8', 'capsu8', 'live8', 'neon', 'movie', 'elst', 'lotp', 'hydr', 'store', 'bake', 'school']), GLOW = new Set(['neon', 'vend8', 'pachi8', 'arcad8', 'kara8', 'disco8', 'elec8', 'depa8']);
// 0 green, 1 a week of blossoms, 2 red and yellow, 3 bare
const leaf = G => G.bloom() > .12 ? 1 : G.season === 3 ? 3 : G.season === 2 ? 2 : 0, unlit = (G, b) => GLOW.has(b.k) && G.S.darkU > G.S.t;
export const grows = () => false;
export function key(G, b) { const d = G.def(b), m = d.model || b.k; if (b.k === 'home') return b.md ? [b.md === 1 ? 'dorm8' : 'danch8', 0, tag(G, 'home', b.id % 3)] : ['home', b.lv, tag(G, 'home', b.id % 4)]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; if (b.k === 'slab8') return [m, b.lv || 0, tag(G, b.k, b.id % 3)]; const v = TREE.has(b.k) ? leaf(G) : b.k === 'church' ? b.god || 0 : V3.has(b.k) ? b.id % 3 : 0; return [m, 0, tag(G, b.k, v, unlit(G, b) ? 'c' : '')]; }
const where = G => { const l = G.S.last; return !l || !(l.u > G.S.t) ? '' : l.at !== 'any' ? l.at : ''; };
export const showing = (G, b) => { const k = where(G); return !!k && b.done >= 1 && b.k === k && b === G.S.b.find(q => q.k === k && q.done >= 1 && (q.w || !G.def(q).wk)); };
// people in front of a station, the more the fuller the trains are. Helmets on the first of September
const line = (G, b) => b.k !== 'elst' || !b.on || !b.w || !G.trainOn() ? 0 : clamp(Math.round((G.ln8?.[b.ln]?.l || 0) * 2.6), 1, 5) * 3, drill = (G, b) => G.S.dril8 > G.S.t + 93.4 && b.done >= 1 && (b.k === 'school' || b.k === 'cityh' || b.k === 'playg');
export const sig = (G, b) => (TREE.has(b.k) ? leaf(G) : b.god || 0) + (unlit(G, b) ? 'n' : '') + (line(G, b) ? 'q' + line(G, b) : '') + (drill(G, b) ? 'd' : '') + (showing(G, b) ? 'h' + G.S.last.id : '');
export const worn = (G, b) => { const h = b.k === 'home', t = h ? 1 + (b.id * 37 % 11 - 5) * .010 : 1, u = h ? 1 + (b.id * 53 % 7 - 3) * .007 : 1; return [t, t, t * u]; };
export const extra = (G, b) => { const l = [], d = G.def(b), [w, h] = [d.w || 1, d.h || 1], q = line(G, b); if (q) l.push(['line80', q]); if (drill(G, b)) l.push(['drll80', (w - 1) * 10 + h]); if (showing(G, b) && CR.has(b.k)) l.push(['c_' + b.k, SHOW[G.S.last.id] || 0]); return l.length ? l : null; };
export const ship = G => G.S.b.some(b => (b.k === 'cont8' || b.k === 'pier') && b.done >= 1) ? 'freight8' : null;
export const under = () => false;
export const lamp = G => G.S.darkU > G.S.t ? .06 : 1;
export const chimney = (G, b) => { const f = STACKS[b.k], q = f && f(b.k === 'home' ? b.md ? 4 + b.md : b.lv : 0); if (!q) return null; const [X, Y, Z, s, d] = q, r = b.r * PI / 2, c = Math.cos(r), p = Math.sin(r), [cx, cy] = G.mid(b); return { x: cx + X * c - Y * p, y: cy + X * p + Y * c, z: Z, s, d, w: G.wind }; };
// ---- the garden in the middle: lawns, pines, a path of gravel, a wall along the water, and the roofs of the palace
const keep = G => { if (G.kp8) return G.kp8; const l = [...G.keep], n = G.n, M = G.kp8 = new Map(); if (!l.length) return M; const mx = Math.round(l.reduce((s, i) => s + i % n, 0) / l.length), my = Math.round(l.reduce((s, i) => s + (i / n | 0), 0) / l.length); for (const i of l) { const x = i % n, y = i / n | 0, a = Math.abs(x - mx), b = Math.abs(y - my); M.set(i, a < 2 && b < 2 ? a || b ? -1 : 9 : x === mx + 2 && b < 3 || y === my && x > mx + 2 ? 5 : (x * 3 + y * 5) % 5); } return M; };
// ---- square by square
export function tile(G, i) {
  const n = G.n, x = i % n, y = i / n | 0, l = [], wet = G.L.t[i] === WATER, q = G.str8o?.get(i), at = ([a, b]) => G.inb(x + a, y + b) ? i + a + b * n : -1; if (G.keep?.has(i)) { const k = keep(G).get(i); if (k === 9) l.push(['pal80', 0]); else if (k >= 0) { l.push(['keep80', k]); let m = 0; for (let j = 0; j < 4; j++) { const o = at(D4[j]); if (o >= 0 && G.L.t[o] === WATER) m |= 1 << j; } if (m) l.push(['wall80', m]); } return l; }
  lines(G, i, l, wet);
  // above a street a bridge of concrete, over open ground arches of brick, and somebody has moved in under them
  if (G.nets.el[i]) { let m = 0; for (let k = 0; k < 4; k++) { const j = at(D4[k]); if (j >= 0 && G.nets.el[j]) m |= 1 << k; } const mast = (x + y) % 3 === 0 ? 16 : 0; l.push((m === 5 || m === 10) && !G.path[i] && !wet && !G.rail[i] && !G.nets.fwy[i] ? ['ela', m | mast | (x * 7 + y * 5) % 4 << 5] : ['elt', m | mast]); }
  if (G.S.fen8?.[i] && !G.occ[i] && !G.path[i]) l.push(['lot80', G.S.t - G.S.fen8[i] > 70 ? 1 : 0, (x + y * 3) % 4]); if (q && G.path[i]) l.push(q); return l;
}
// ---- what lies in the streets is worked out every few seconds, and only where it has changed is anything drawn again
function lie(G) {
  const S = G.S, n = G.n, M = new Map(), P = (x, y) => G.inb(x, y) && G.path[y * n + x], snow = S.snowU > S.t, typ = S.typU > S.t, tr = S.tr8 || 0, hit = S.qkM >= 5.6 && S.t - (S.qkL ?? -99) < 4, d8 = G.yearD(), fall = d8 > 8.5 && d8 < 14.5, C = fall ? S.b.filter(b => (TREE.has(b.k) || b.k === 'gard8') && b.done >= 1).map(b => [...G.mid(b), b.k === 'sakur8' ? 2.3 : 4]) : [];
  const dir = (x, y) => { const X = P(x + 1, y) && P(x - 1, y), Y = P(x, y + 1) && P(x, y - 1), i = y * n + x, L = G.lvl; if (X === Y || X && (P(x, y + 1) || P(x, y - 1)) || Y && (P(x + 1, y) || P(x - 1, y))) return -1; return L && (X ? L[i + 1] !== L[i] || L[i - 1] !== L[i] : L[i + n] !== L[i] || L[i - n] !== L[i]) ? -1 : X ? 0 : 1; };
  for (let i = 0; i < n * n; i++) {
    if (!G.path[i] || G.L.t[i] === WATER || G.rail[i]) continue; const x = i % n, y = i / n | 0, d = dir(x, y); if (d < 0) continue; const h = (x * 11 + y * 7) % 31, k = (x * 5 + y * 3) % 7;
    if (snow && k < 5) { M.set(i, ['snow80', (x + y * 2) % 3, d]); continue; } if (hit && k === 2) { M.set(i, ['brok80', h & 1, d]); continue; } if (typ && k === 4) { M.set(i, ['typh80', h % 4, d]); continue; }
    if (fall && C.some(q => Math.abs(q[0] - x - .5) < q[2] && Math.abs(q[1] - y - .5) < q[2])) { M.set(i, ['pet80', h % 4, d]); continue; } if (tr > .06) { const v = G.trAt(x + .5, y + .5); if (v > .06 && k < 1 + v * 9) M.set(i, ['bag80', v < .22 ? 0 : v < .45 ? 1 : 2, d + 2 * (h & 1)]); }
  }
  return M;
}
function lying(T, dt) { T.s8 = (T.s8 ?? 0) - dt; if (T.s8 > 0) return; T.s8 = 2.4; const G = T.G, O = G.str8o || new Map(), M = G.str8o = lie(G); for (const [i, q] of M) { const o = O.get(i); if (!o || o[0] !== q[0] || o[1] !== q[1] || o[2] !== q[2]) T.tile(i); } for (const i of O.keys()) if (!M.has(i)) T.tile(i); }
// ---- what drives here, and on the left
const CARS = ['auto80', 'auto86', 'auto81', 'auto80', 'auto83', 'auto812', 'auto82', 'auto810', 'auto84', 'auto813', 'auto80', 'auto811', 'auto89', 'auto814', 'auto81', 'auto815', 'auto84', 'auto87', 'auto816', 'auto88', 'auto817'], WORK = ['truck80', 'auto85', 'soba8', 'truck84', 'bike80', 'truck82', 'auto88', 'truck87', 'bike81', 'truck83', 'truck89', 'scoot8', 'truck86', 'bike83', 'truck81', 'auto85', 'truck85', 'bike82'], FAST = ['auto80', 'truck80', 'auto82', 'auto89', 'truck81', 'auto811', 'auto86', 'truck85', 'auto815', 'truck812', 'auto81', 'truck810', 'auto816', 'auto83', 'truck813', 'truck811'];
const PINK = [[1, .80, .86], [1, .90, .93], [.99, .72, .80]], HALL = [[1, .35, .60], [.35, .9, 1], [1, .85, .35], [.6, .5, 1]], LIGHT = new Set(['pachi8', 'arcad8', 'disco8', 'elec8', 'kara8', 'amus8', 'live8', 'neon']), STEAM = { soba8: [-.02, -.10, .56, .8], noodl8: [-.40, .20, 1.1, 1.3], bake: [-.3, .28, .7, .7], yaka8: [.2, .2, .5, .6] };
// ---- the air over the city
function sky(T, dt, sp, night) {
  const G = T.G, v = T.v, S = G.S; if (!v.gfx || !sp) return; T.sk = (T.sk || 0) - dt * sp; if (T.sk > 0) return; T.sk = .13; const W = G.wind, l = S.last, dark = S.darkU > S.t, R = Math.random, d8 = G.yearD();
  if (S.snowU > S.t) for (let i = 0; i < 7; i++) v.puff({ x: v.tx + (R() - .4) * v.hw * 2.3, y: v.ty + (R() - .4) * v.hw * 2.3, z: .4 + R() * 2, vx: -.9, vy: -.6, vz: -.8, s: .030, gs: .004, l: 1.5, c: [.98, .99, 1], a: .85 });
  // leaves, an umbrella and half of an advertisement, all of them flying the same way
  if (S.typU > S.t) for (let i = 0; i < 3; i++) v.puff({ x: v.tx + (R() - .8) * v.hw * 2, y: v.ty + (R() - .8) * v.hw * 2, z: .3 + R() * 1.6, vx: 3.4, vy: 2.2, vz: (R() - .5) * .5, s: .035, gs: 0, l: 1.1, c: R() < .7 ? [.42, .58, .30] : [.92, .94, .95], a: .9 });
  if (l && l.u > S.t && l.id === 'fire8' && night > .2 && R() < .62) { const b = S.b.find(b => ['yaka8', 'water8', 'pier', 'fishm8'].includes(b.k) && b.done >= 1), [cx, cy] = b ? G.mid(b) : [G.L.start.x, G.L.start.y], r = b ? b.r * PI / 2 : 0, d = b ? 3 + R() * 4 : 0, s = (R() - .5) * 9, x = cx - d * Math.cos(r) - s * Math.sin(r), y = cy - d * Math.sin(r) + s * Math.cos(r), z = 2.8 + R() * 2.4, c = SKY[R() * 5 | 0], e = SKY[R() * 5 | 0], N = 22, q0 = 1.3 + R() * .7; for (let i = 0; i < N; i++) { const a = i * 2.4, u = 1 - 2 * (i + .5) / N, p = Math.sqrt(1 - u * u); v.puff({ x, y, z, vx: q0 * p * Math.cos(a), vy: q0 * p * Math.sin(a), vz: q0 * u + .25, s: .085, gs: .02, l: 1.7, c: i % 3 ? c : e, a: .95, g: 1 }); } }
  for (const b of S.b) {
    if (b.done < 1) continue; const k = b.k, tr = d8 > 8 && d8 < 13.5 && TREE.has(k); if (!tr && (!b.w && G.def(b).wk || !STEAM[k] && !(night > .3 && !dark && LIGHT.has(k)))) continue; const [x, y] = G.mid(b); if (!near(v, x, y)) continue; const r = b.r * PI / 2, c = Math.cos(r), q = Math.sin(r), P = (X, Y) => [x + X * c - Y * q, y + X * q + Y * c], z = v.height(x, y), d = G.def(b), w = d.w || 1, h = d.h || 1;
    if (tr) { if (R() < (k === 'parkp' ? .8 : .34)) { const [X, Y] = P((R() - .5) * w * .8, (R() - .5) * h * .8); v.puff({ x: X, y: Y, z: z + .5 + R() * .2, vx: W[0] * .5 + (R() - .5) * .3, vy: W[1] * .5 + (R() - .5) * .3, vz: -.16, s: .034, gs: 0, l: 2.6, c: PINK[R() * 3 | 0], a: .95 }); } continue; }
    if (STEAM[k] && R() < .4) { const e = STEAM[k], [X, Y] = P(e[0], e[1]); v.puff({ x: X, y: Y, z: z + e[2], vx: W[0] * .22, vy: W[1] * .22, vz: .30, s: .06 * e[3], gs: .24 * e[3], l: 1.5, c: [.97, .97, .96], a: .36 }); }
    if (night > .3 && !dark && LIGHT.has(k) && R() < .5) { const [X, Y] = P(w / 2 + .12, (R() - .5) * h * .8), e = HALL[(T.t * 1.7 + b.id | 0) % 4]; v.puff({ x: X, y: Y, z: z + .24, vz: 0, s: .32, gs: .32, l: .46, c: e, a: .20, g: 1 }); }
  }
}
export const life = (T, dt, sp, night = 0) => {
  const G = T.G, S = G.S, dark = S.darkU > S.t, snow = S.snowU > S.t, typ = S.typU > S.t, el = d => d.tube && d.side === 'el'; if (T.tb8 !== S.tab8) { T.tb8 = S.tab8; const C = T.teams.get('els'); if (C) { C.sg = null; C.t = 0; } } lying(T, dt);
  traffic(T, dt, sp, { left: 1, cars: CARS, work: WORK, barn: 'busg', bus: q => 'bus8' + q % 3, fire: 'truck88', w: .32, few: dark ? .4 : snow ? .25 : typ ? .2 : 1 }); trains(T, dt, sp);
  els(T, dt, dark || typ ? 0 : sp * (snow ? .5 : 1), { net: 'el', of: el, gap: .88, beast: (c, k, n, q) => 'els8' + q % 5 + (k === 0 ? 'a' : k === n - 1 ? 'd' : k % 2 ? 'b' : 'c'), cars: l => l > 16 ? 5 : l > 10 ? 4 : 3, n: l => Math.max(1, Math.min(7, Math.round(l / [15, 11, 9, 7, 6][S.tab8]))), v: 2.1, z: ELZ }); rapid(T, dt, sp * (snow ? .4 : 1), FAST, 1); if (!snow && !typ) { flights(T, dt, sp, 'airp', -9); eye(T, dt, sp, 'heli60', -9); } sky(T, dt, sp, night);
};
