// How Rome's things look as they change: floors, colors, dry pipes, arches by height, crowds in the seats, races and harvests.
import { clamp } from '../util.js';
// 0 bare, 1 ploughed, 2 young, 3 grown, 4 ripe, 5 stubble
export const stage = (G, b) => { const s = G.season, sow = b.sow || 0; if (s === 2) return sow > .12 ? 1 : 5; if (!(sow > .05)) return s === 1 && b.cut > .1 ? 5 : 0; return s === 3 ? 2 : s === 0 ? 3 : (b.cut || 0) > .5 ? 5 : 4; };
const lookOf = G => G.S.look || G.place.look || '', dry = (G, b, d) => (d.tank || d.pipe || d.dom) && b.done >= 1 && !b.on ? '~0~1' : '';
export function key(G, b) {
  const d = G.def(b), m = d.model || b.k; if (b.k === 'field') return ['field', stage(G, b)]; if (b.k === 'home') return ['home', b.lv ? b.lv * 10 + G.floors(b) : 0, lookOf(G) + '~' + b.id % 3]; if (d.dec || d.coll) return null; const q = dry(G, b, d); if (d.stages) { const s = b.stage + (b.done >= 1 ? 1 : 0); return [m, s, s > 3 && q ? q : null]; } return [m, b.k === 'shrine' ? b.god || 0 : b.k === 'prayer' ? b.faith || 0 : 0, (lookOf(G) + q) || null];
}
// how a level of home is written in a model's name, when no one house is meant
export const homeLv = lv => lv ? lv * 10 + 4 : 0;
export const showing = (G, b) => { const l = G.S.last; if (!l || !(l.u > G.S.t)) return false; if (b.k === l.at) return l.at !== 'arena' || G.S.works.colosseum !== 'done'; return b.k === 'colosseum' && l.at === 'arena' && G.S.works.colosseum === 'done'; };
export const sig = (G, b) => b.k === 'field' ? stage(G, b) : (b.fl || 0) + ',' + (b.god || 0) + ',' + (b.faith || 0) + ',' + G.lvl[b.y * G.n + b.x] + (b.on ? 'w' : '') + (showing(G, b) ? 's' + G.S.last.id : '');
export const worn = (G, b) => { if (b.k !== 'home') return null; const t = 1 + (b.id * 37 % 11 - 5) * .010, u = 1 + (b.id * 53 % 7 - 3) * .007; return [t, t, t * u]; };
export const extra = (G, b) => { if (b.done < 1) return null; if (showing(G, b)) return [['c_' + b.k, G.S.last.id === 'beasts' ? 1 : 0]]; return null; };
// which ship calls at the harbor. None in winter
export const ship = G => G.season === 3 ? null : G.S.sea?.length || G.sent() ? 'grain' : 'barge';
export const fixed = G => G.springs.map((s, i) => ['spring', s.x + .5, s.y + .5, i * 1.7]);
// ---- the water works, square by square: [model, height, turn, lift, look]
export function tile(G, i) {
  const n = G.n, x = i % n, y = i / n | 0, l = []; if (G.arc[i]) {
    const wl = Math.max(G.alt[i], G.lvl[i]), h = clamp(wl - G.lvl[i], 0, 8), look = G.awl[i] >= 0 ? '' : '~0~1', D = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => G.inb(x + a, y + b) && G.arc[(y + b) * n + x + a]), road = G.path[i] && h >= 1; if (road) l.push(['span', h, D[1] || D[3] ? 1 : 0, 0, look]); else { l.push(['pier', h, D[1] || D[3] ? (D[0] || D[2] ? 0 : 1) : 0, 0, look]); D.forEach((on, r) => { if (on) l.push(['arm', h, r, 0, look]); }); }
  }
  if (G.sew[i] && G.path[i]) l.push(['grate', 0, 0, .012]); return l;
}
// ---- oxen in the autumn, reapers in summer, and four teams going around while there are races
// where the races run: the middle of the track, half its straight, the lanes, and how big the teams are
export const lifeOf = (TRACK, racing, PL = 2, RP = 1) => (T, dt, sp) => {
  const G = T.G, S = G.S, v = T.v, on = new Map(), M = T.teams, s = G.season; for (const b of S.b) { if (b.done < 1 || on.size > 8) continue; const kind = b.k === 'field' && b.w && (s === PL ? (b.sow || 0) < 1 : s === RP && (b.cut || 0) < 1 && b.sow > .05) ? (s === PL ? 'plow' : 'reap') : TRACK[b.k] && racing(G, b) ? 'race' : ''; if (!kind) continue; const [x, y] = G.mid(b); if (Math.hypot(x - v.tx, y - v.ty) < v.hw * 2 + 3) on.set(b.id, kind); }
  for (const [id, m] of M) if (!m.own && on.get(id) !== m.kind) { for (const o of m.l) o.B.del(o.id); M.delete(id); }
  for (const [id, kind] of on) {
    const b = G.byId.get(id), [cx, cy] = G.mid(b), z = v.height(cx, cy), rz = b.r * Math.PI / 2, c = Math.cos(rz), q = Math.sin(rz), at = (u, w) => [cx + u * c - w * q, cy + u * q + w * c]; let m = M.get(id); if (!m) { m = { kind, u: (id * 3.7) % 18, l: [] }; const put = (B, sc) => m.l.push({ B, id: B.add(cx, cy, z, 0, sc), sc }); if (kind === 'race') for (let i = 0; i < 4; i++) put(T.beast('team' + i), TRACK[b.k][3]); else if (kind === 'plow') { put(T.beast('ox'), 1.3); put(T.beast('ox'), 1.3); put(T.man(id % 5, ''), 1.2); } else for (let i = 0; i < 3; i++) put(T.man((id + i) % 5, i ? '' : 'basket'), 1.2); M.set(id, m); }
    m.u += dt * sp * (kind === 'plow' ? .55 : kind === 'race' ? 1.7 : .16);
    if (kind === 'race') m.l.forEach((o, i) => { const [ox, X, LANES] = TRACK[b.k], R = LANES[i], L = 4 * X + 2 * Math.PI * R; let u = ((m.u * (1 + .05 * Math.sin(m.u * .13 + i * 2)) + i * .3) % L + L) % L, x, y, a; if (u < 2 * X) { x = -X + u; y = -R; a = 0; } else if ((u -= 2 * X) < Math.PI * R) { const e = u / R - Math.PI / 2; x = X + R * Math.cos(e); y = R * Math.sin(e); a = e + Math.PI / 2; } else if ((u -= Math.PI * R) < 2 * X) { x = X - u; y = R; a = Math.PI; } else { u -= 2 * X; const e = u / R + Math.PI / 2; x = -X + R * Math.cos(e); y = R * Math.sin(e); a = e + Math.PI / 2; } const [wx, wy] = at(ox + x, y); o.B.set(o.id, wx, wy, z + .02 + (sp ? Math.abs(Math.sin(T.t * 11 + i)) * .012 : 0), rz + a, o.sc); if (sp && Math.random() < .12) v.puff({ x: wx, y: wy, z: z + .04, vz: .12, s: .10, gs: .35, l: .7, c: [.80, .70, .50], a: .4 }); });
    else if (kind === 'plow') { const row = u => { const k = ((Math.floor(u / 2.5) % 9) + 9) % 9, f = (u % 2.5) / 2.5, d = k % 2 ? 1 - f : f; return [-1.25 + 2.5 * d, -1.15 + k * .29, k % 2 ? Math.PI : 0]; }, [u, w, a] = row(m.u), [u2, w2, a2] = row(Math.max(0, m.u - .55)); m.l.forEach((o, i) => { const g = i < 2, [x, y] = g ? at(u, w + (i ? .13 : -.13)) : at(u2, w2); o.B.set(o.id, x, y, z + (sp ? Math.abs(Math.sin(T.t * 6 + i * 2)) * .015 : 0) + .02, rz + (g ? a : a2), o.sc); }); }
    else m.l.forEach((o, i) => { const [x, y] = at(-1.2 + ((m.u + i * .8) % 2.4), -.9 + i * .85); o.B.set(o.id, x, y, z + .02, rz + Math.PI / 2, o.sc, o.sc, .10 + .10 * Math.sin(T.t * 3.2 + i)); });
  }
};
export const life = lifeOf({ circus: [0, 1.95, [.30, .385, .47, .555], .62] }, showing);
