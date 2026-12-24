// How Houston looks as it changes: bayous that are widened and rise over their banks, stairs that go down into cold air, steam over the cooling plants, flares at the channel, shrimp boats and tankers,
// a truck that makes fog, wagons and riders in February, boards in front of windows, a storm with rain that comes from the side, a city without light, and a small dot that crosses the night while everybody holds his breath.
import { WATER } from '../land.js'; import { clamp } from '../util.js'; import { STACKS } from './d60-art.js'; import { traffic, trains } from './d20-view.js'; import { lines, rapid, flights, eye, dot, near } from './d50-view.js'; import { at as day } from './d60.js';
const PI = Math.PI, D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], SHOW = { azalt: 0, june: 1, trailr: 2, tickp: 3 };
export const streets = 1;
export const tag = (G, k, v = '') => { const t = [k === 'home' && G.S.look || '', v]; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const tl = b => b.done >= 1 ? b.lv || 0 : Math.max(0, (b.lv || 0) - 1), VAR = new Set(['school', 'bake', 'store', 'cold', 'office', 'neon', 'cantin']);
const state = (G, b) => { switch (b.k) { case 'rice': case 'ranch': case 'truckf': case 'parkp': case 'pool': return G.season; case 'church': return b.god || 0; case 'tower': return tl(b); case 'pier': return b.id % 5; case 'groc': return b.id % 3; } return 0; };
export const grows = b => b.k === 'tower' && b.lv > 0 && b.done < 1;
export function key(G, b) { const d = G.def(b), m = d.model || b.k; if (b.k === 'home') return b.md === 1 ? ['trail', 0, tag(G, 'trail', b.id % 3)] : b.md === 2 ? ['gapt', 0, tag(G, 'gapt', b.id % 3)] : ['home', b.lv, tag(G, 'home', b.id % 4)]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; return [m, state(G, b), VAR.has(b.k) ? tag(G, b.k, b.id % 3) : null]; }
const where = G => { const l = G.S.last; return !l || !(l.u > G.S.t) ? '' : l.at !== 'any' ? l.at : ['parkp', 'fball'].find(k => G.S.b.some(b => b.k === k && b.done >= 1)) || ''; };
export const showing = (G, b) => { const k = where(G); return !!k && b.done >= 1 && b.k === k && b === G.S.b.find(q => q.k === k && q.done >= 1 && (q.w || !G.def(q).wk)); };
const soot = b => Math.round(clamp(b.so || 0) * 5), CR = new Set(['parkp', 'fball', 'hall6']), sold = (G, b) => b.row && b.done >= 1 && b.lv === 1 && (b.occ || 0) < 3, storm = G => { const o = G.S.storm; return !o ? 0 : o.hit ? 2 : 1; }, boards = (G, b) => { const o = G.S.storm; return !!o && !!o.p.board && (b.k === 'home' || G.def(b).wk) && b.done >= 1; };
export const sig = (G, b) => state(G, b) + 's' + soot(b) + (b.mud > G.S.t ? b.mud > G.S.t + 4 ? 'M' : 'm' : '') + (sold(G, b) ? 'v' : '') + (boards(G, b) ? 'b' : '') + (showing(G, b) ? 'h' + G.S.last.id : '') + (b.dr ? 'd' : '');
export const worn = (G, b) => { const s = soot(b) / 5, h = b.k === 'home', t = (h ? 1 + (b.id * 37 % 11 - 5) * .009 : 1) * (1 - .18 * s), u = h ? 1 + (b.id * 53 % 7 - 3) * .007 : 1; return [t, t * (1 - .01 * s), t * u * (1 - .06 * s)]; };
export const extra = (G, b) => { const l = [], d = G.def(b), [w, h] = [d.w || 1, d.h || 1]; if (b.mud > G.S.t) { l.push(['mud6', (w - 1) * 10 + h]); if (b.mud > G.S.t + 4) l.push(['bord', (w - 1) * 10 + h]); } if (boards(G, b)) l.push(['wood6', (w - 1) * 10 + h]); if (sold(G, b)) l.push(['sold6', 0]); if (grows(b)) l.push(['crane20', 0, 2.03]); if (showing(G, b) && CR.has(b.k)) l.push(['c_' + b.k, SHOW[G.S.last.id] || 0]); return l.length ? l : null; };
export const ship = G => { const S = G.S, on = k => S.b.some(b => b.k === k && b.done >= 1); return on('tankd') ? 'tanker6' : on('pier') ? 'freight5' : null; };
// a ship does not fit into a bayou
export const barred = G => G.rset6 ||= new Set(G.L.river || []);
export const under = () => false;
export const lamp = G => G.S.darkU > G.S.t ? .06 : 1;
export const chimney = (G, b) => { const f = STACKS[b.k], q = f && f(b.k === 'home' ? b.md ? 1 : b.lv : 0); if (!q) return null; const [X, Y, Z, s, d] = q, r = b.r * PI / 2, c = Math.cos(r), p = Math.sin(r), [cx, cy] = G.mid(b); return { x: cx + X * c - Y * p, y: cy + X * p + Y * c, z: Z, s, d, w: G.wind }; };
// ---- square by square: streets, rails and freeways as in the fifties, and what belongs to this city
const wetOn = G => G.S.wetU + 1.4 > G.S.t && !!G.wet1?.length;
export function tile(G, i) {
  const n = G.n, x = i % n, y = i / n | 0, l = [], wet = G.L.t[i] === WATER, at = ([a, b]) => G.inb(x + a, y + b) ? (y + b) * n + x + a : -1;
  if (G.riv?.[i] && G.nets.bayw[i]) { let m = 0; for (let k = 0; k < 4; k++) { const j = at(D4[k]); if (j < 0 || G.L.t[j] === WATER) m |= 1 << k; } if (m < 15) l.push(['byw', m]); }
  lines(G, i, l, wet); if (wet) return l;
  if (wetOn(G) && (G.wetS ||= new Set(G.wet1)).has(i) && !G.occ[i]) l.push(['flo6', (x * 7 + y * 13) % 9 < 5 ? 0 : (x * 7 + y * 13) % 9 - 4 > 3 ? 3 : (x * 7 + y * 13) % 9 - 4]);
  // stairs at the ends of a tunnel, and at every sixth square of it
  if (G.nets.tunn[i] && G.path[i]) { let m = 0, c = 0; for (let k = 0; k < 4; k++) { const j = at(D4[k]); if (j >= 0 && G.nets.tunn[j]) { m |= 1 << k; c++; } } if (c < 2 || (x * 3 + y * 5) % 7 === 0) { const f = q => { const j = at(D4[q]); return j >= 0 && !G.path[j]; }, v = [1, 3, 0, 2].find(f); if (v !== undefined) l.push(['tun6', 0, v - 1]); } }
  // where the ground has gone down by the height of a man, the street breaks
  if (G.path[i] && G.snk[i] > 3.2 && (x * 11 + y * 7) % 13 === 0) l.push(['crk6', (x + y) % 2]);
  return l;
}
// ---- what drives here
const CARS = ['auto60', 'auto61', 'auto67', 'auto62', 'auto69', 'auto63', 'auto68', 'auto64', 'auto610', 'auto65', 'auto60', 'auto612', 'auto61', 'auto613', 'auto66', 'auto614', 'auto63', 'auto611'], WORK = ['truck60', 'truck61', 'auto69', 'truck63', 'truck66', 'truck62', 'truck65', 'auto613'], FAST = ['auto60', 'auto68', 'truck61', 'auto61', 'auto69', 'auto62', 'auto610', 'auto64', 'truck62', 'auto67', 'auto63', 'truck66', 'auto65', 'auto613'], RIDE = ['wagon6', 'horse6', 'horse7', 'wagon6', 'horse8', 'horse6', 'horse7'];
const LEAVE = [...FAST, ...FAST.filter(k => k[0] === 'a'), 'bus60', 'bus61'], RADIO = -9, SAT = -9, JET = -9;
// ---- the sky over the city
function sky(T, dt, sp, night) {
  const G = T.G, v = T.v, S = G.S; if (!v.gfx || !sp) return; T.sk = (T.sk || 0) - dt * sp; if (T.sk > 0) return; T.sk = .13; const st = storm(G), W = G.wind;
  // rain from the side, leaves, and pieces of roofs
  if (st === 2 || S.wetU > S.t && S.stormU > S.t) { for (let i = 0; i < 9; i++) { const x = v.tx + (Math.random() + .1) * v.hw * 2.2, y = v.ty + (Math.random() - .2) * v.hw * 2.2, q = i === 0; v.puff({ x, y, z: .2 + Math.random() * 1.6, vx: -6.4, vy: -4.2, vz: q ? .3 : -.5, s: q ? .05 : .035, gs: q ? .01 : .30, l: q ? 1.1 : .55, c: q ? [.36, .42, .24] : [.80, .86, .90], a: q ? .9 : .30 }); } }
  else if (st === 1 && S.storm.u - S.t < 1.2) for (let i = 0; i < 2; i++) { const x = v.tx + (Math.random() + .1) * v.hw * 2, y = v.ty + (Math.random() - .2) * v.hw * 2; v.puff({ x, y, z: .2 + Math.random() * .6, vx: -2.8, vy: -1.8, vz: .1, s: .04, gs: .02, l: 1.3, c: [.42, .48, .28], a: .8 }); }
  const cold = clamp(((S.heat || 60) - 62) / 26);
  for (const b of S.b) {
    if (b.done < 1 || !b.w) continue; const k = b.k; if (!(k === 'refin' || k === 'petro' || k === 'steelm' || k === 'drvin' || k === 'chill' || k === 'chamb' || k === 'mosq')) continue; const [x, y] = G.mid(b); if (!near(v, x, y)) continue; const r = b.r * PI / 2, c = Math.cos(r), q = Math.sin(r), P = (X, Y) => [x + X * c - Y * q, y + X * q + Y * c], z = v.height(x, y);
    if (k === 'refin' && Math.random() < .8) { const [X, Y] = P(.70, .92); v.puff({ x: X + .04 * (Math.random() - .5), y: Y, z: z + 1.98, vx: W[0] * .5, vy: W[1] * .5, vz: .5, s: .10, gs: .05, l: .5, c: [1, .62, .22], a: .85, g: 1 }); }
    if (k === 'petro') for (const [u, w] of FLARE) if (Math.random() < .6) { const [X, Y] = P(u, w); v.puff({ x: X + .03 * (Math.random() - .5), y: Y, z: z + 1.80, vx: W[0] * .5, vy: W[1] * .5, vz: .45, s: .09, gs: .05, l: .5, c: [1, .66, .26], a: .85, g: 1 }); }
    if (k === 'steelm' && night > .3 && Math.random() < .3) v.puff({ x: x + (Math.random() - .5) * 2, y: y + (Math.random() - .5) * 1.4, z: z + 1.2, vx: W[0] * .3, vy: W[1] * .3, vz: .4, s: .4, gs: .5, l: 2.6, c: [1, .52, .22], a: .22, g: 1 });
    if (k === 'drvin' && night > .25 && Math.random() < .7) { const [X, Y] = P(-1.7, (Math.random() - .5) * 2); const h = Math.random(); v.puff({ x: X, y: Y, z: z + .8, vz: 0, s: .8, gs: .3, l: .35, c: h < .4 ? [.6, .75, 1] : h < .7 ? [.95, .9, .75] : [.7, .5, .8], a: .20, g: 1 }); }
    // what the cooling plant takes out of the houses it breathes out above its roof
    if (k === 'chill' && Math.random() < .25 + .75 * cold) for (const w of [-.62, 0, .62]) { const [X, Y] = P(.92, w); v.puff({ x: X, y: Y, z: z + .62, vx: W[0] * .4, vy: W[1] * .4, vz: .34, s: .16, gs: .36, l: 1.5, c: [.95, .97, .98], a: .10 + .22 * cold }); }
    if (k === 'mosq' && S.season !== 3 && Math.random() < .3) { const [X, Y] = P(1.0, -.4); v.puff({ x: X, y: Y, z: z + .12, vx: W[0] * .2, vy: W[1] * .2, vz: .05, s: .16, gs: .5, l: 1.8, c: [.92, .94, .92], a: .30 }); }
  }
}
const FLARE = [[-1.55, 1.18], [.52, 1.18]];
export const life = (T, dt, sp, night = 0) => {
  const G = T.G, S = G.S, wet = wetOn(G), bus = S.b.some(b => b.k === 'busg' && b.done >= 1 && b.w), fog = S.b.some(b => b.k === 'mosq' && b.done >= 1 && b.w) && (S.heat || 0) > 72, ride = S.last && S.last.u > S.t && S.last.id === 'trailr', o = S.storm, away = !!o && !o.hit && !!o.p.leave;
  // the water has come, or gone again
  const w = wet ? S.rainT + '|' + (o?.hit || 0) + '|' + G.wet1.length : ''; if (T.wet6 !== w) { const old = T.wetL || []; T.wet6 = w; G.wetS = null; T.wetL = wet ? [...G.wet1] : []; for (const i of new Set([...old, ...T.wetL])) T.tile(i); } if (T.bw6 !== S.bayw.length) { const first = T.bw6 === undefined; T.bw6 = S.bayw.length; if (!first) for (const i of G.L.river || []) T.tile(i); } if (T.tn6 !== S.tunn.length) { const first = T.tn6 === undefined; T.tn6 = S.tunn.length; if (!first) for (const i of S.tunn) T.tile(i); }
  traffic(T, dt, sp, { cars: CARS, work: ride ? RIDE : fog ? [...WORK, 'truck64', 'truck64'] : WORK, barn: 'busg', bus: q => 'bus6' + (q >> 1) % 2, fire: 'fire5', w: .20, few: o?.hit ? .12 : S.alert > 1 || S.noCar > S.t ? .5 : wet ? .6 : 1 }); trains(T, dt, sp); rapid(T, dt, sp * (o?.hit ? .3 : 1), away ? LEAVE : FAST); if (!o?.hit) { flights(T, dt, sp, 'iah', JET); eye(T, dt, sp, 'heli60', RADIO); } sky(T, dt, sp, night); dot(T, dt, sp, night, S.fly && !S.fly.lost ? SAT : 99, 12); void bus; void day;
};
