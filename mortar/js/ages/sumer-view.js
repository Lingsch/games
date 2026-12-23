// How Sumer's things look as they change: fields through the year, salt, worn walls and ruins, ox teams and reapers.
import { CROPS } from './sumer.js';
import { clamp, lerp } from '../util.js';
// 0 bare, 1 ploughed, 2 young, 3 grown, 4 ripe, 5 stubble
export const stage = (G, b) => { const s = G.season; if (b.rest && b.rest === G.fy) return 0; if (s === 2) return (b.gr || 0) > .02 ? 2 : (b.sow || 0) > .12 ? 1 : 0; if (!((b.sow || 0) > .05)) return s === 1 && (b.cut || 0) > .1 ? 5 : 0; if (s === 3) return (b.gr || 0) < .52 ? 2 : 3; if (s === 0) return (b.cut || 0) > .5 ? 5 : (b.gr || 0) > .3 ? 4 : 3; return 5; };
export const saltStep = b => { const s = b.salt || 0; return s < .12 ? 0 : s < .30 ? 1 : s < .55 ? 2 : 3; };
const lookOf = G => G.S.look || G.place.look || null;
export function key(G, b) {
  const d = G.def(b); if (b.ruin) return ['ruin', 0, null, [1, 1.3, 0, 1.9][(d.w || 1) * (d.h || 1) - 1] || 1.9]; if (b.k === 'field') return ['field', (CROPS[b.crop]?.i || 0) * 10 + stage(G, b)]; if (b.k === 'shrine') return ['shrine', b.god || 0, G.place.look]; if (b.k === 'home') return ['home', b.lv, lookOf(G)]; if (d.stages) return [d.model || b.k, b.stage + (b.done >= 1 ? 1 : 0)]; return d.mud || d.model ? [d.model || b.k, 0, d.model ? null : G.place.look] : null;
}
export const sig = (G, b) => b.k === 'field' ? stage(G, b) + ',' + saltStep(b) + ',' + (b.crop || '') : (b.ruin ? 'r' : '') + (b.god || 0) + ',' + Math.floor((b.wear || 0) * 5) + ',' + G.lvl[b.y * G.n + b.x];
// walls that want mending are stained and pale
export const worn = (G, b) => { const w = b.wear || 0; if (b.ruin || !G.muddy(b)) return null; const k = clamp((w - .4) / .6), t = 1 + (b.id * 37 % 11 - 5) * .011, u = 1 + (b.id * 53 % 7 - 3) * .008; return [lerp(1, .80, k) * t, lerp(1, .74, k) * t, lerp(1, .70, k) * t * u]; };
export const extra = (G, b) => b.k === 'field' && b.done >= 1 && saltStep(b) ? [['salt', saltStep(b)]] : null;
// men with ox ploughs in the autumn, and people cutting barley in the spring
export function life(T, dt, sp) {
  const G = T.G, S = G.S, v = T.v, on = new Set(), M = T.teams, s = G.season; if (s === 2 || s === 0) for (const b of S.b) { if (b.k !== 'field' || !b.w || b.done < 1 || on.size > 9) continue; const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) > v.hw * 2) continue; if (s === 2 ? (b.sow || 0) < 1 && b.rest !== G.fy : (b.cut || 0) < 1 && b.sow > .05) on.add(b.id); }
  for (const [id, m] of M) if (!on.has(id) || m.s !== s) { for (const o of m.l) o.B.del(o.id); M.delete(id); } for (const id of on) {
    const b = G.byId.get(id), [cx, cy] = G.mid(b), z = v.height(cx, cy), rz = b.r * Math.PI / 2, c = Math.cos(rz), q = Math.sin(rz), at = (u, w) => [cx + u * c - w * q, cy + u * q + w * c]; let m = M.get(id); if (!m) { m = { s, u: (id * 3.7) % 18, l: [] }; const put = (B, sc) => { const o = { B, id: B.add(cx, cy, z, 0, sc), sc }; m.l.push(o); return o; }; if (s === 2) { put(T.beast('ox'), 1.35); put(T.beast('ox'), 1.35); put(T.man(id % 5, ''), 1.2); } else for (let i = 0; i < 3; i++) put(T.man((id + i) % 5, i ? '' : 'basket'), 1.2); M.set(id, m); }
    m.u += dt * sp * (s === 2 ? .55 : .16); if (s === 2) { const row = u => { const k = ((Math.floor(u / 2.5) % 9) + 9) % 9, f = (u % 2.5) / 2.5, d = k % 2 ? 1 - f : f; return [-1.25 + 2.5 * d, -1.15 + k * .29, k % 2 ? Math.PI : 0]; }, [u, w, a] = row(m.u), [u2, w2, a2] = row(Math.max(0, m.u - .55)); for (const [i, o] of m.l.entries()) { const g = i < 2, [x, y] = g ? at(u, w + (i ? .13 : -.13)) : at(u2, w2); o.B.set(o.id, x, y, z + (sp ? Math.abs(Math.sin(T.t * 6 + i * 2)) * .015 : 0) + .02, rz + (g ? a : a2), o.sc); } } else for (const [i, o] of m.l.entries()) { const [x, y] = at(-1.2 + ((m.u + i * .8) % 2.4), -.9 + i * .85); o.B.set(o.id, x, y, z + .02, rz + Math.PI / 2, o.sc, o.sc, .10 + .10 * Math.sin(T.t * 3.2 + i)); }
  }
}
