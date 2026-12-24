// How New York looks as it changes: houses with boards in the windows, lots full of bricks, black bags along the curb, steam from a striped chimney in the middle of the street, trains that have been painted overnight,
// people with signs in front of a closed gate, cars in line at the pumps, children in the water of a hydrant, colored light on the wall behind the rope, snow that nobody clears away, and a man on a wire.
import { clamp } from '../util.js'; import { STACKS } from './d70-art.js'; import { traffic, trains, els, ELZ } from './d20-view.js'; import { lines, rapid, flights, eye, near, SKY } from './d50-view.js'; import { WATER } from '../land.js';
const PI = Math.PI, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], SHOW = { earth7: 0, march7: 1, marat7: 2, conc7: 3 }, CR = new Set(['parkp', 'ferry7', 'court7']);
export const streets = 1;
export const tag = (G, k, v = '', s = '') => { const t = [k === 'home' && G.S.look || '', v, s]; while (t.length && (t.at(-1) === '' || t.at(-1) === 0)) t.pop(); return t.length ? t.join('~') : null; };
const YEAR = new Set(['parkp', 'pool', 'beach7', 'gard7', 'tree7']), V3 = new Set(['groc', 'office', 'neon', 'billb7', 'school', 'store', 'bake', 'lots7', 'box7']);
const st = b => b.shell ? b.sw ? 'w' : 'e' : '', shut = b => b.cls && !b.loft && !b.cond7;
// a sign over the street needs current, day and night
const unlit = (G, b) => b.k === 'neon' && G.S.darkU > G.S.t;
export const grows = () => false;
export function key(G, b) { const d = G.def(b), m = d.model || b.k; if (b.k === 'home') return b.md ? [b.md === 1 ? 'room7' : 'proj7', 0, tag(G, 'home', b.id % 4)] : ['home', b.lv, tag(G, 'home', b.id % 4, st(b))]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; if (b.k === 'truckf') return [m, G.season]; if (b.k === 'slab7') return [m, b.lv || 0, tag(G, b.k, b.id % 2)]; const v = YEAR.has(b.k) ? G.season : b.k === 'church' ? b.god || 0 : V3.has(b.k) ? b.id % 3 : 0; return [m, 0, tag(G, b.k, v, shut(b) || unlit(G, b) ? 'c' : '')]; }
const where = G => { const l = G.S.last; return !l || !(l.u > G.S.t) ? '' : l.at !== 'any' ? l.at : ['parkp', 'ballp7'].find(k => G.S.b.some(b => b.k === k && b.done >= 1)) || ''; };
export const showing = (G, b) => { const k = where(G); return !!k && b.done >= 1 && b.k === k && b === G.S.b.find(q => q.k === k && q.done >= 1 && (q.w || !G.def(q).wk)); };
const struck = (G, b) => { const s = G.def(b).svc; return !!s && b.done >= 1 && G.S.str7?.[s] > G.S.t; }, wire = (G, b) => b.k === 'twin7' && G.S.wireU > G.S.t, worse = b => b.k === 'home' ? Math.round((1 - clamp(b.cd ?? 1)) * 5) : 0;
export const sig = (G, b) => (YEAR.has(b.k) || b.k === 'truckf' ? G.season : b.god || 0) + st(b) + worse(b) + (shut(b) ? 'c' : b.loft ? 'l' : '') + (struck(G, b) ? 's' : '') + (b.loo > G.S.t ? 'o' : '') + (wire(G, b) ? 'w' : '') + (unlit(G, b) ? 'n' : '') + (showing(G, b) ? 'h' + G.S.last.id : '');
export const worn = (G, b) => { const s = worse(b) / 5, h = b.k === 'home', t = (h ? 1 + (b.id * 37 % 11 - 5) * .010 : 1) * (1 - .22 * s), u = h ? 1 + (b.id * 53 % 7 - 3) * .007 : 1; return [t, t * (1 - .02 * s), t * u * (1 - .05 * s)]; };
export const extra = (G, b) => { const l = [], d = G.def(b), [w, h] = [d.w || 1, d.h || 1], q = (w - 1) * 10 + h; if (struck(G, b)) l.push(['pick70', q]); if (b.loo > G.S.t) l.push(['loo70', q]); if (b.loft && b.done >= 1) l.push(['loft70', q]); if (wire(G, b)) l.push(['wire70', 0, 5.50]); if (showing(G, b) && CR.has(b.k)) l.push(['c_' + b.k, SHOW[G.S.last.id] || 0]); return l.length ? l : null; };
export const ship = G => G.S.b.some(b => (b.k === 'cont7' || b.k === 'oilt7' || b.k === 'pier') && b.done >= 1) ? 'freight7' : null;
export const under = () => false;
export const lamp = G => G.S.darkU > G.S.t ? .06 : 1;
export const chimney = (G, b) => { const f = STACKS[b.k], q = f && !b.shell && !shut(b) && f(b.k === 'home' ? b.md ? 4 + b.md : b.lv : 0); if (!q) return null; const [X, Y, Z, s, d] = q, r = b.r * PI / 2, c = Math.cos(r), p = Math.sin(r), [cx, cy] = G.mid(b); return { x: cx + X * c - Y * p, y: cy + X * p + Y * c, z: Z, s, d, w: G.wind }; };
// ---- square by square. What lies in the streets is worked out every few seconds, and only where it has changed is anything drawn again
export function tile(G, i) { const n = G.n, x = i % n, y = i / n | 0, l = [], q = G.str7o?.get(i); lines(G, i, l, G.L.t[i] === WATER); if (G.nets.el[i]) { let m = 0; for (let k = 0; k < 4; k++) { const [a, b] = D4[k]; if (G.inb(x + a, y + b) && G.nets.el[i + a + b * n]) m |= 1 << k; } l.push(['elt', m]); } if (G.S.lots[i] && !G.occ[i]) l.push(['lot70', (x * 7 + y * 13) % 4, (x + y * 3) % 4]); if (q && G.path[i]) l.push(q); return l; }
function lie(G) {
  const S = G.S, n = G.n, M = new Map(), P = (x, y) => G.inb(x, y) && G.path[y * n + x], snow = S.snowU > S.t, hot = S.heat > 84 && !(S.darkU > S.t), gas = (S.line7 || 0) > .08, tr = S.tr7 || 0;
  const dir = (x, y) => { const X = P(x + 1, y) && P(x - 1, y), Y = P(x, y + 1) && P(x, y - 1), i = y * n + x, L = G.lvl; if (X === Y || X && (P(x, y + 1) || P(x, y - 1)) || Y && (P(x + 1, y) || P(x - 1, y))) return -1; return L && (X ? L[i + 1] !== L[i] || L[i - 1] !== L[i] : L[i + n] !== L[i] || L[i - n] !== L[i]) ? -1 : X ? 0 : 1; };
  for (let i = 0; i < n * n; i++) {
    if (!G.path[i] || G.L.t[i] === WATER || G.rail[i]) continue; const x = i % n, y = i / n | 0, d = dir(x, y); if (d < 0) continue; const h = (x * 11 + y * 7) % 31, k = (x * 5 + y * 3) % 7;
    if (snow && k < 5) { M.set(i, ['snow70', (x + y * 2) % 3, d]); continue; } if (h === 3 && !G.nets.el[i]) { M.set(i, ['cone70', 0, d + 2 * (k & 1)]); continue; }
    if (tr > .06) { const v = G.trAt(x + .5, y + .5); if (v > .06 && k < 1 + v * 9) { M.set(i, ['bag70', v < .22 ? 0 : v < .45 ? 1 : 2, d + 2 * (h & 1)]); continue; } }
    if (hot && h === 17 && S.b.length > 12) M.set(i, ['hyd70', 0, d + 2 * (k & 1)]);
  }
  // the line begins at the pump and goes around as many corners as it has to
  if (gas) for (const b of S.b) if (b.k === 'gasst' && b.done >= 1) { const [w, h] = G.size(b.k, b.r); let at = -1; for (let a = -1; a <= w && at < 0; a++) for (let c = -1; c <= h; c++) if (P(b.x + a, b.y + c)) { at = (b.y + c) * n + b.x + a; break; } if (at < 0) continue; let N = 2 + Math.round(S.line7 * 9); const seen = new Set([at]), Q = [at]; while (Q.length && N > 0) { const i = Q.shift(), x = i % n, y = i / n | 0, d = dir(x, y); if (d >= 0) { M.set(i, ['line70', 0, d]); N--; } for (const [a, c] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (P(x + a, y + c) && !seen.has(i + a + c * n)) { seen.add(i + a + c * n); Q.push(i + a + c * n); if (d >= 0) break; } } }
  return M;
}
function lying(T, dt) { T.s7 = (T.s7 ?? 0) - dt; if (T.s7 > 0) return; T.s7 = 2.4; const G = T.G, O = G.str7o || new Map(), M = G.str7o = lie(G); for (const [i, q] of M) { const o = O.get(i); if (!o || o[0] !== q[0] || o[1] !== q[1] || o[2] !== q[2]) T.tile(i); } for (const i of O.keys()) if (!M.has(i)) T.tile(i); }
// ---- what drives here
const CARS = ['auto76', 'auto70', 'auto76', 'auto71', 'auto710', 'auto76', 'auto72', 'auto77', 'auto73', 'auto76', 'auto711', 'auto74', 'auto712', 'auto76', 'auto75', 'auto713', 'auto78', 'auto79', 'auto76', 'auto714', 'auto715', 'auto717'], WORK = ['truck70', 'truck71', 'truck74', 'truck72', 'truck75', 'auto79', 'truck76', 'truck73', 'auto716', 'truck78', 'cart7', 'truck79', 'bike7', 'truck710', 'truck711'], FAST = ['auto70', 'auto72', 'truck78', 'auto76', 'auto73', 'auto710', 'auto74', 'truck74', 'auto75', 'auto77', 'truck79', 'auto71', 'auto78', 'truck72'];
const EL7 = [['els70', 'els70', 'els70'], ['els70', 'els71', 'els71'], ['els71', 'els72', 'els72'], ['els72', 'els73', 'els74']], HALL = [[1, .35, .75], [.35, .8, 1], [1, .85, .35], [.5, 1, .55]];
// ---- the air over the city
function sky(T, dt, sp, night) {
  const G = T.G, v = T.v, S = G.S; if (!v.gfx || !sp) return; T.sk = (T.sk || 0) - dt * sp; if (T.sk > 0) return; T.sk = .13; const W = G.wind, n = G.n, l = S.last, dark = S.darkU > S.t;
  if (S.snowU > S.t) for (let i = 0; i < 7; i++) v.puff({ x: v.tx + (Math.random() - .4) * v.hw * 2.3, y: v.ty + (Math.random() - .4) * v.hw * 2.3, z: .4 + Math.random() * 2, vx: -.9, vy: -.6, vz: -.8, s: .030, gs: .004, l: 1.5, c: [.98, .99, 1], a: .85 });
  // the pipes under the street are a hundred years old, and somewhere it always comes out
  if (G.str7o) for (const [i, q] of G.str7o) if (q[0] === 'cone70') { const x = i % n + .5, y = (i / n | 0) + .5; if (!near(v, x, y, 1.5) || Math.random() > (S.season === 3 ? .62 : .38)) continue; const r = q[2] * PI / 2, c = Math.cos(r), s = Math.sin(r); v.puff({ x: x + .10 * c - .22 * s, y: y + .10 * s + .22 * c, z: v.height(x, y) + .33, vx: W[0] * .24, vy: W[1] * .24, vz: .36, s: .07, gs: .32, l: 1.7, c: [.95, .96, .97], a: .34 }); }
  if (l && l.u > S.t && l.id === 'ships7' && night > .2 && Math.random() < .5) { const b = S.b.find(b => showing(G, b)); if (b) { const [cx, cy] = G.mid(b), r = b.r * PI / 2, d = 3 + Math.random() * 3.5, s = (Math.random() - .5) * 7, x = cx - d * Math.cos(r) - s * Math.sin(r), y = cy - d * Math.sin(r) + s * Math.cos(r), z = 2.6 + Math.random() * 2, c = SKY[Math.random() * 5 | 0]; for (let i = 0; i < 18; i++) { const a = i * PI / 9, q = 1.3 + Math.random() * .4; v.puff({ x, y, z, vx: q * Math.cos(a), vy: q * Math.sin(a), vz: q * Math.sin(a * 2) * .6 + .2, s: .08, gs: .02, l: 1.5, c, a: .95, g: 1 }); } } }
  for (const b of S.b) {
    if (b.done < 1 || !b.w && b.k !== 'court7' || b.shell || shut(b)) continue; const k = b.k; if (!STEAM[k] && !(night > .3 && !dark && LIGHT[k])) continue; const [x, y] = G.mid(b); if (!near(v, x, y)) continue; const r = b.r * PI / 2, c = Math.cos(r), q = Math.sin(r), P = (X, Y) => [x + X * c - Y * q, y + X * q + Y * c], z = v.height(x, y);
    if (STEAM[k] && Math.random() < .4) { const [X, Y] = P(STEAM[k][0], STEAM[k][1]); v.puff({ x: X, y: Y, z: z + STEAM[k][2], vx: W[0] * .22, vy: W[1] * .22, vz: .30, s: .06 * STEAM[k][3], gs: .24 * STEAM[k][3], l: 1.5, c: [.97, .97, .96], a: .36 }); }
    if (night > .3 && !dark && LIGHT[k] && Math.random() < .55) { const [X, Y] = P(LIGHT[k][0], (Math.random() - .5) * LIGHT[k][1]), h = HALL[(T.t * 2.1 + b.id | 0) % 4]; v.puff({ x: X, y: Y, z: z + LIGHT[k][2], vz: 0, s: .34, gs: .35, l: .42, c: h, a: .22, g: 1 }); }
  }
}
// where it steams: x, y, z, how much. And where colored light falls into the street: x, how wide, z
const STEAM = { roast7: [.25, -.20, 1.62, 1.5], vinyl7: [-1.05, -.55, 1.30, 1.3], sew: [-.44, .25, 1.24, 1], diner7: [-.55, -.10, .52, .7], pizza7: [-.10, -.24, .62, .6] }, LIGHT = { rope7: [.95, 1.2, .30], court7: [.2, 1.6, .22], salsa7: [.95, 1.4, .30], cellar7: [.45, .5, .25], roll7: [1.4, 1.6, .30], perf7: [1.0, 1.8, .30] };
export const life = (T, dt, sp, night = 0) => {
  const G = T.G, S = G.S, t = S.tag || 0, g = t < .12 ? 0 : t < .36 ? 1 : t < .64 ? 2 : 3, dark = S.darkU > S.t, snow = S.snowU > S.t, el = G.A.b.elst; if (T.tg7 !== g) { T.tg7 = g; const C = T.teams.get('els'); if (C) { C.sg = null; C.t = 0; } } lying(T, dt);
  traffic(T, dt, sp, { cars: CARS, work: WORK, barn: 'busg', bus: q => 'bus7' + q % 3, fire: 'truck77', w: .20, few: dark ? .35 : snow ? .22 : (S.line7 || 0) > .2 ? 1 - .5 * S.line7 : 1 }); trains(T, dt, sp); els(T, dt, dark ? 0 : sp * (snow ? .5 : 1), { net: 'el', of: d => d === el, beast: c => EL7[g][c % 3], cars: l => l > 9 ? 3 : 2, n: l => Math.min(3, 1 + l / 16 | 0), v: 1.7, z: ELZ }); rapid(T, dt, sp * (snow ? .4 : 1), FAST); if (!snow) { flights(T, dt, sp, 'airp', -9); eye(T, dt, sp, 'heli60', -9); } sky(T, dt, sp, night);
};
