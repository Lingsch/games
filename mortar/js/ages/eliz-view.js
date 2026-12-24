// How London's things look as they change: orchards and hops through the year, the ship on the slip, red crosses, the old wall, sails and wheels that turn, and your own ships at anchor.
import { stage, lifeOf } from './rome-view.js';
import { GUILDS } from './eliz.js';
import { WATER } from '../land.js';
const GK = Object.keys(GUILDS);
export { stage };
export const tag = (G, k, v = '') => { const t = [k === 'home' && G.S.look || '', v]; return t.some(x => x !== '' && x !== 0) ? t.join('~') : null; };
const grown = (G, b) => (b.gr || 0) < 1 ? 0 : [2, 3, 4, 1][G.season], hops = G => [1, 2, 2, 0][G.season], slip = G => { const q = G.S.build; return q ? q.p < .22 ? 1 : q.p < .55 ? 2 : q.p < .92 ? 3 : 4 : 0; };
const state = (G, b) => b.k === 'orchard' ? grown(G, b) : b.k === 'hopg' ? hops(G) : b.k === 'yard' ? slip(G) : b.k === 'hall' ? Math.max(0, GK.indexOf(b.gu || 'cloth')) : 0;
// every second and third house is a little different
const VAR = new Set(['home', 'bake', 'tavern', 'weave', 'pewt', 'print', 'apoth', 'watch', 'school', 'smith', 'brew', 'store', 'fishers']);
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv, tag(G, 'home', b.id % 3)]; if (d.coll) return null; if (d.stages) return [m, b.stage + (b.done >= 1 ? 1 : 0)]; return [m, d.spin ? 1 : state(G, b), VAR.has(b.k) ? tag(G, b.k, b.id % 3) : null];
}
export const showing = (G, b) => { const l = G.S.last; if (!l || !(l.u > G.S.t) || b.done < 1) return false; if (l.at === 'play') { const g = G.S.works.globe === 'done'; return b.k === (g ? 'globe' : 'play') && (g || b === G.S.b.find(q => q.k === 'play' && q.done >= 1 && q.w)); } return b.k === l.at && b === G.S.b.find(q => q.k === l.at && q.done >= 1 && q.w); };
export const sig = (G, b) => (b.k === 'field' ? stage(G, b) : state(G, b)) + (b.pe ? 'x' + G.S.pest.shut : '') + (showing(G, b) ? 's' + G.S.last.id : '');
export const worn = (G, b) => { if (b.k !== 'home') return null; const t = 1 + (b.id * 37 % 11 - 5) * .010, u = 1 + (b.id * 53 % 7 - 3) * .007; return [t, t, t * u]; };
// the old bridge goes on to the other bank by itself. These are the squares that it crosses, and boats keep out of them
const far = (G, b) => { const [w, h] = G.size(b.k, b.r), n = G.n, on = []; let k = 0; for (; k < 10; k++) { let wet = 0; for (let i = 0; i < 2; i++) { const [x, y] = b.r === 3 ? [b.x + i, b.y + h + k] : b.r === 1 ? [b.x + i, b.y - 1 - k] : b.r === 2 ? [b.x + w + k, b.y + i] : [b.x - 1 - k, b.y + i]; if (!G.inb(x, y)) return [0, []]; if (G.L.t[y * n + x] === WATER) { wet++; on.push(y * n + x); } } if (!wet) break; } return k < 10 ? [k, on] : [0, []]; };
export const barred = G => { const b = G.S.b.find(b => b.k === 'bridgeh' && (b.stage || 0) + (b.done >= 1 ? 1 : 0) > 0); return new Set(b ? far(G, b)[1] : []); };
export const extra = (G, b) => { const l = []; if (b.k === 'bridgeh' && (b.stage || 0) + (b.done >= 1 ? 1 : 0) > 0) { const n = far(G, b)[0]; if (n) l.push(['bridgex', n]); } if (b.pe && b.done >= 1) l.push(['redcross', (G.S.pest.shut ? 1 : 0) + (b.lv > 2 ? 2 : 0)]); if (showing(G, b)) l.push(['c_' + b.k, G.S.last.id === 'maypole' ? 1 : 0]); return l.length ? l : null; };
export const ship = G => G.A.boats[1];
// the old wall: which of its neighbors a square joins, with a tower now and then, and a gate where the road goes through
export function tile(G, i) {
  if (!G.wall[i]) return []; const n = G.n, x = i % n, y = i / n | 0, N = [[1, 0], [0, 1], [-1, 0], [0, -1]]; if (G.gate[i]) { let r = 0; N.forEach(([a, b], k) => { if (G.inb(x + a, y + b) && G.inn[(y + b) * n + x + a]) r = (k + 2) % 4; }); return [['cgate', 0, r]]; } let m = 0; N.forEach(([a, b], k) => { if (G.inb(x + a, y + b) && G.wall[(y + b) * n + x + a]) m |= 1 << k; }); const st = m === 5 || m === 10, near = N.some(([a, b]) => G.inb(x + a, y + b) && G.gate[(y + b) * n + x + a]); return [['cwall', (m || 5) + (st && !near && (x * 3 + y * 5) % 7 === 0 ? 16 : 0)]];
}
const farm = lifeOf({}, () => false);
// windmills and water wheels
const AXLE = { windm: ['sails', .26, .66, .85, 1], paperh: ['wheel3', -.76, .24, 1.0], pump: ['wheel4', -.70, .14, 1.1] };
function turning(T, dt, sp) {
  const G = T.G, v = T.v, M = T.teams, on = new Set(); for (const b of G.S.b) { const A = AXLE[b.k]; if (!A?.[0] || b.done < .5) continue; const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 4) on.add('w' + b.id); } for (const [k, m] of M) if (k[0] === 'w' && !on.has(k)) { for (const o of m.l) o.B.del(o.id); M.delete(k); }
  for (const k of on) { const b = G.byId.get(+k.slice(1)), [id, X, Z, q] = AXLE[b.k], [cx, cy] = G.mid(b), rz = b.r * Math.PI / 2, px = cx + X * Math.cos(rz), py = cy + X * Math.sin(rz), z = Z + v.height(cx, cy); let m = M.get(k); if (!m) { const B = T.beast(id); M.set(k, m = { own: 1, a: b.id * 1.7, l: [{ B, id: B.add(px, py, z, rz, 1) }], new: 1 }); } const go = b.done >= 1 && b.w; if (go) m.a += dt * sp * q * (b.k === 'windm' ? .7 + .5 * Math.sin(T.t * .11 + b.id) : 1); if (go || m.new) { m.l[0].B.roll(m.l[0].id, px, py, z, rz, m.a); m.new = 0; } }
}
// ships that are at home lie at anchor in front of the quay
function port(T) {
  const G = T.G, S = G.S, M = T.teams, n = G.n, q = S.b.find(b => b.k === 'quay' && b.done >= 1), home = q ? S.fleet.filter(s => !s.out).map(s => s.n) : [], sig = home.join() + (q ? q.id + ',' + q.x : ''); if (T.portS === sig && [...M.keys()].filter(k => k[0] === 'd').length === home.length) return; T.portS = sig; for (const [k, m] of M) if (k[0] === 'd') { for (const o of m.l) o.B.del(o.id); M.delete(k); } if (!home.length) return;
  const [cx, cy] = G.mid(q), free = (x, y) => { let k = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = x + a, Y = y + b; if (!G.inb(X, Y) || G.L.t[Y * n + X] !== WATER || G.path[Y * n + X]) return -1; k++; } return k; }, l = []; for (let r = 2; r < 12 && l.length < home.length; r++) for (let y = (cy - r) | 0; y <= cy + r; y++) for (let x = (cx - r) | 0; x <= cx + r; x++) { if (l.length >= home.length) break; const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d < r - 1 || d >= r || free(x, y) < 0 || l.some(([a, b]) => Math.hypot(a - x, b - y) < 2.1)) continue; l.push([x, y]); }
  const rz = q.r * Math.PI / 2 + Math.PI / 2; l.forEach(([x, y], i) => { const B = T.boat('ship'); M.set('d' + home[i], { own: 1, l: [{ B, id: B.add(x + .5, y + .5, -.05, rz + (i % 3 - 1) * .12, 1.05) }] }); });
}
export const life = (T, dt, sp) => { farm(T, dt, sp); turning(T, dt, sp); port(T); };
