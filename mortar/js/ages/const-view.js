// How Constantinople's things look as they change: the color over each house, dry pipes, young mulberries, races, and the old wall.
import { stage, lifeOf } from './rome-view.js';
// five words that say how a thing looks: a look from the collection, which shade, dry or not, whose flag, and the city it stands in
export const tag = (G, k, v = '', q = '', c = '') => { const t = [k === 'home' && G.S.look || '', v, q, c, G.place.look || '']; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const dry = (G, b, d) => b.done >= 1 && (d.tank ? !b.fed || G.S.wat <= .5 : d.drink && !b.on) ? '1' : '';
export { stage };
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv, tag(G, 'home', b.id % 3, '', b.lv ? b.c || 0 : 0) || '']; if (d.coll) return null; const q = dry(G, b, d); if (d.stages) { const s = b.stage + (b.done >= 1 ? 1 : 0); return [m, s, tag(G, b.k, '', s > 3 ? q : '')]; }
  return [m, d.god ? b.god || 0 : d.faith ? b.faith || 0 : d.color ? b.col || 1 : b.k === 'mulb' ? (b.gr >= 1 ? 1 : 0) : 0, tag(G, b.k, '', q)];
}
export const showing = (G, b) => { const l = G.S.last; if (!l || !(l.u > G.S.t) || b.done < 1) return false; if (l.at === 'church') return b.k === 'church' && b === G.S.b.find(q => q.k === 'church' && q.done >= 1 && q.w); return G.S.works.hippo === 'done' && G.A.b.hippo.serve ? b.k === 'hippo' : b.k === 'course'; };
const racing = (G, b) => showing(G, b) && !!G.S.last.c;
export const sig = (G, b) => b.k === 'field' ? stage(G, b) : (b.c || 0) + ',' + (b.god || 0) + ',' + (b.faith || 0) + ',' + (b.col || 0) + (b.k === 'mulb' && b.gr >= 1 ? 'g' : '') + dry(G, b, G.def(b)) + (showing(G, b) ? 's' + G.S.last.id : '');
export const worn = (G, b) => { if (b.k !== 'home') return null; const t = 1 + (b.id * 37 % 11 - 5) * .010, u = 1 + (b.id * 53 % 7 - 3) * .007; return [t, t, t * u]; };
export const extra = (G, b) => showing(G, b) ? [['c_' + b.k, 0, 0, tag(G, b.k)]] : null;
export const ship = G => G.A.boats[G.S.sea?.length ? 2 : 1];
// people dress for the city they live in
export const dress = G => G.place.dress || '';
// the old land wall with its towers and gates, and the old aqueduct
export function tile(G, i) {
  if (!G.arc[i]) return []; const n = G.n, y = i / n | 0; if (G.wall[i]) { if (G.gate[i]) return [['gate']]; const near = G.gate[i + n] || G.gate[i - n]; return y % 5 === 2 && !near ? [['tower', y % 2]] : [['wall']]; } const A = G.L.aqua, up = A[1] - A[0] !== 1; return i === A[A.length - 1] ? [['aquaend']] : [['aqua', 0, up ? 1 : 0]];
}
const races = lifeOf({ course: [-.28, .92, [.24, .34, .44, .54], .52], hippo: [-.30, 1.10, [.28, .40, .52, .64], .70] }, (G, b) => !G.place.ride && racing(G, b));
// polo at Ctesiphon, and archers on horseback at Luoyang. They practice all year, and more of them come out on the day itself
const FIELD = { polo: { course: [.10, -.12, 1.45, .48], hippo: [0, .28, 1.85, .78] }, bows: { course: [.10, 0, 1.45, .22] } };
function ride(T, dt, sp) {
  const G = T.G, v = T.v, M = T.teams, F = FIELD[G.place.ride], on = new Set(); for (const b of G.S.b) if (F[b.k] && b.done >= 1 && (b.w || G.def(b).fix)) { const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 3) on.add('r' + b.id); } for (const [k, m] of M) if (m.own && !on.has(k)) { for (const o of m.l) o.B.del(o.id); M.delete(k); }
  for (const k of on) {
    const b = G.byId.get(+k.slice(1)), [X, Y, A, Q] = F[b.k], [cx, cy] = G.mid(b), z = v.height(cx, cy) + .03, rz = b.r * Math.PI / 2, c = Math.cos(rz), q = Math.sin(rz), polo = G.place.ride === 'polo', full = racing(G, b), want = full ? 4 : 2; let m = M.get(k); if (m && m.l.filter(o => !o.ball).length !== want) { for (const o of m.l) o.B.del(o.id); M.delete(k); m = null; } if (!m) { m = { own: 1, u: b.id * 3.7 % 20, l: [] }; for (let i = 0; i < want; i++) { const B = T.beast((polo ? 'polo' : 'bow') + i); m.l.push({ B, id: B.add(cx, cy, z, 0, 1) }); } if (polo) { const B = T.beast('ball'); m.l.push({ B, id: B.add(cx, cy, z, 0, 1), ball: 1 }); } M.set(k, m); }
    m.u += dt * sp * (full ? 1.15 : .75); const put = (o, x, y, a, h = 0) => o.B.set(o.id, cx + x * c - y * q, cy + x * q + y * c, z + h, rz + a, 1), P = polo ? u => [X + A * .92 * Math.sin(u * .53), Y + Q * .86 * Math.sin(u * .81 + 1.3)] : u => { const e = u * .62; return [X + A * Math.sin(e), Y + Q * .5 * Math.cos(e)]; };
    m.l.forEach((o, i) => { if (o.ball) { const [x, y] = P(m.u + .30); put(o, x, y, 0, .01 + (sp ? .05 * Math.abs(Math.sin(m.u * 3)) : 0)); return; } const u = polo ? m.u - .16 - i * .24 : m.u - i * (full ? 2.4 : 4.6), s = polo ? (i % 2 ? .10 : -.10) : (i % 2 ? .07 : -.07), [x, y] = P(u), [x1, y1] = P(u + .04), a = Math.atan2(y1 - y, x1 - x); put(o, x - Math.sin(a) * s, y + Math.cos(a) * s, a, sp ? Math.abs(Math.sin(T.t * 10 + i)) * .014 : 0); });
  }
}
export const life = (T, dt, sp) => { races(T, dt, sp); if (T.G.place.ride) ride(T, dt, sp); };
