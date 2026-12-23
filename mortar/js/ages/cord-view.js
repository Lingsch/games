// How Moorish Spain's things look as they change: whose door it is, dry channels, young trees, wheels that turn, and riders on the riding ground.
import { CROPS } from './cord.js';
import { stage, lifeOf } from './rome-view.js';
const CK = Object.keys(CROPS);
// four words that say how a thing looks: a look from the collection, which shade, dry or not, and whose door it is
export const tag = (G, k, v = '', q = '', f = '') => { const t = [k === 'home' && G.S.look || '', v, q, f]; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const dry = (G, b, d) => b.done >= 1 && d.drink && !b.on ? '1' : '';
// how far a garden has got: young, growing, or ready to pick
export const grown = (G, b) => { const c = CROPS[b.crop || 'greens'], s = G.season; if (b.done < 1 || (c.y && (b.gr || 0) < 1)) return c.y && (b.gr || 0) > .5 ? 1 : 0; const best = Math.max(...c.sea); if (c.sea[s] >= best * .8) return 2; if (c.y) return 1; return c.sea[s] ? 1 : c.sea[(s + 1) % 4] >= best * .8 ? 1 : 0; };
export { stage };
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv, tag(G, 'home', b.id % 3, '', b.f || 0)]; if (d.coll) return null; if (b.k === 'garden') return ['garden', CK.indexOf(b.crop || 'greens') * 10 + grown(G, b), tag(G, b.k, '', (b.wat || 0) < .3 && !b.hand ? '1' : '')]; if (b.k === 'olives') return ['olives', (b.gr || 0) >= 1 ? 1 : 0]; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; return [m, d.spin ? 1 : 0, tag(G, b.k, '', dry(G, b, d))];
}
export const showing = (G, b) => { const l = G.S.last; return !!l && l.u > G.S.t && b.done >= 1 && b.k === l.at && b === G.S.b.find(q => q.k === l.at && q.done >= 1); };
export const sig = (G, b) => b.k === 'field' ? stage(G, b) : b.k === 'garden' ? (b.crop || '') + grown(G, b) + ((b.wat || 0) < .3 && !b.hand ? 'd' : '') : b.k === 'olives' ? ((b.gr || 0) >= 1 ? 1 : 0) : (b.f || 0) + dry(G, b, G.def(b)) + (showing(G, b) ? 's' + G.S.last.id : '');
export const worn = (G, b) => { if (b.k !== 'home') return null; const t = 1 + (b.id * 37 % 11 - 5) * .008, u = 1 + (b.id * 53 % 7 - 3) * .006; return [t, t, t * u]; };
export const extra = (G, b) => showing(G, b) ? [['c_' + b.k, G.S.last.id === 'midsummer' ? 1 : 0]] : null;
export const ship = G => G.A.boats[G.S.due > 0 ? 2 : 1];
// a channel square knows which of its neighbors it joins. Under a street it runs below slabs
export function tile(G, i) {
  if (!G.arc[i]) return []; const n = G.n, x = i % n, y = i / n | 0; let m = 0; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([a, b], k) => { if (!G.inb(x + a, y + b)) return; const j = (y + b) * n + x + a, q = G.arc[j] ? null : G.byId.get(G.occ[j]); if (G.arc[j] || (q && G.def(q).lift)) m |= 1 << k; }); return [[G.path[i] ? 'chanc' : 'chan', m || 5, 0, 0, G.wetc[i] ? '' : '~~1']];
}
const farm = lifeOf({}, () => false);
// the wheels turn with the river: quickly in winter and spring, slowly in summer
const AXLE = { noria: ['wheel0', -.72, .42, .55], mill: ['wheel1', -.74, .24, 1.0], paperm: ['wheel2', -.74, .20, 1.15] };
function wheels(T, dt, sp) {
  const G = T.G, v = T.v, M = T.teams, on = new Set(), S = [1.1, .55, .95, 1.1][G.season]; for (const b of G.S.b) { const A = AXLE[b.k]; if (!A || b.done < .5) continue; const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 4) on.add('w' + b.id); } for (const [k, m] of M) if (k[0] === 'w' && !on.has(k)) { for (const o of m.l) o.B.del(o.id); M.delete(k); }
  for (const k of on) { const b = G.byId.get(+k.slice(1)), [id, X, Z, q] = AXLE[b.k], [cx, cy] = G.mid(b), rz = b.r * Math.PI / 2, px = cx + X * Math.cos(rz), py = cy + X * Math.sin(rz); let m = M.get(k); if (!m) { const B = T.beast(id); M.set(k, m = { own: 1, a: b.id * 1.7, l: [{ B, id: B.add(px, py, Z, rz, 1) }] }); m.new = 1; } const go = b.done >= 1 && (b.k === 'noria' || b.w); if (go) m.a += dt * sp * q * S; if (go || m.new) { m.l[0].B.roll(m.l[0].id, px, py, Z + v.height(cx, cy) * 0, rz, m.a); m.new = 0; } }
}
// two or four riders after a ball
function riders(T, dt, sp) {
  const G = T.G, v = T.v, M = T.teams, on = new Set(); for (const b of G.S.b) if (b.k === 'maydan' && b.done >= 1 && b.w) { const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 3) on.add('r' + b.id); } for (const [k, m] of M) if (k[0] === 'r' && !on.has(k)) { for (const o of m.l) o.B.del(o.id); M.delete(k); }
  for (const k of on) {
    const b = G.byId.get(+k.slice(1)), [cx, cy] = G.mid(b), z = v.height(cx, cy) + .03, rz = b.r * Math.PI / 2, c = Math.cos(rz), q = Math.sin(rz), full = showing(G, b), want = full ? 4 : 2; let m = M.get(k); if (m && m.l.filter(o => !o.ball).length !== want) { for (const o of m.l) o.B.del(o.id); M.delete(k); m = null; } if (!m) { m = { own: 1, u: b.id * 3.7 % 20, l: [] }; for (let i = 0; i < want; i++) { const B = T.beast('rider' + i); m.l.push({ B, id: B.add(cx, cy, z, 0, 1) }); } const B = T.beast('ball'); m.l.push({ B, id: B.add(cx, cy, z, 0, 1), ball: 1 }); M.set(k, m); }
    m.u += dt * sp * (full ? 1.15 : .75); const put = (o, x, y, a, h = 0) => o.B.set(o.id, cx + x * c - y * q, cy + x * q + y * c, z + h, rz + a, 1), P = u => [.30 + 1.30 * Math.sin(u * .53), .50 * Math.sin(u * .81 + 1.3)];
    m.l.forEach((o, i) => { if (o.ball) { const [x, y] = P(m.u + .30); put(o, x, y, 0, .01 + (sp ? .05 * Math.abs(Math.sin(m.u * 3)) : 0)); return; } const u = m.u - .16 - i * .24, s = i % 2 ? .10 : -.10, [x, y] = P(u), [x1, y1] = P(u + .04), a = Math.atan2(y1 - y, x1 - x); put(o, x - Math.sin(a) * s, y + Math.cos(a) * s, a, sp ? Math.abs(Math.sin(T.t * 10 + i)) * .014 : 0); });
  }
}
export const life = (T, dt, sp) => { farm(T, dt, sp); wheels(T, dt, sp); riders(T, dt, sp); };
