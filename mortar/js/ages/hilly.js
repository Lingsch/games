// A city with cars on ground that goes up and down, on top of city.js: every square has a height, a building stands level, and from high up one sees farther.
import { WATER } from '../land.js'; import { clamp } from '../util.js'; import { City, N4 } from './city.js';
export { N4 };
const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
export class Hilly extends City {
  ground0() {
    const S = this.S, n = this.n, z = n * n, t = this.L.t; this.lvl = new Uint8Array(z); if (this.L.lvl) this.lvl.set(this.L.lvl); S.lev ||= {}; for (const i in S.lev) this.lvl[i] = S.lev[i]; this.both = this.path;
    // how far it is to the water, and how much of it one sees from a square
    const D = this.wd = new Uint8Array(z).fill(99); let q = []; for (let i = 0; i < z; i++) if (this.sea0(i)) { D[i] = 0; q.push(i); } for (let d = 1; d < 90; d++) { const w = []; for (const i of q) for (const [a, b] of N4) { const x = i % n + a, y = (i / n | 0) + b, j = y * n + x; if (this.inb(x, y) && D[j] > d) { D[j] = d; w.push(j); } } q = w; }
    const V = this.see = new Float32Array(z); for (let i = 0; i < z; i++) { if (t[i] === WATER) continue; const x = i % n, y = i / n | 0, l = this.lvl[i]; let s = 0; for (const [a, b] of DIR) for (let k = 1; k < 15; k++) { const X = x + a * k, Y = y + b * k; if (!this.inb(X, Y)) break; const j = Y * n + X; if (this.sea0(j)) { s += k < 5 ? 1 : .7; break; } if (this.lvl[j] > l) break; } V[i] = s / 8; } this.ground1?.();
  }
  // what counts as water that one likes to look at
  sea0(i) { return this.L.t[i] === WATER; }
  up(b) { return this.lvl[b.y * this.n + b.x]; }
  can(k, x, y, r = 0, self = 0) {
    const why = super.can(k, x, y, r, self), d = this.A.b[k]; if (why || !d || d.path || d.clear || d.tool || d.span) return why; let lo = 9, hi = 0; for (const i of this.tiles({ k, x, y, r })) if (this.L.t[i] !== WATER) { lo = Math.min(lo, this.lvl[i]); hi = Math.max(hi, this.lvl[i]); } if (d.high && hi < Math.min(d.high, this.topL ?? 9)) return 'It has to stand higher up on a hill'; return hi - lo > (d.stages ? 3 : 1) ? 'The ground is too steep here' : '';
  }
  build(k, x, y, r = 3) { const o = super.build(k, x, y, r); if (o.b) this.level(o.b); return o; }
  move(id, x, y, r) { const why = super.move(id, x, y, r); if (!why) this.level(this.byId.get(id)); return why; }
  // the ground under a building is raised to its highest corner. A great work digs as much as it heaps up
  level(b) { const D = this.def(b); if (D.span) return; const T = this.tiles(b).filter(i => this.L.t[i] !== WATER); if (!T.length) return; const l = T.map(i => this.lvl[i]).sort((p, q) => p - q), hi = D.stages ? l[l.length >> 1] : l.at(-1), ch = T.filter(i => this.lvl[i] !== hi); if (ch.length) { for (const i of ch) this.S.lev[i] = this.lvl[i] = hi; this.on('raise', ch); this.on('built', b); } }
  st1(k) { return [0, .5, 1, 1.35, 1.7][this.sl[k]]; }
}
// a value between fixed points in time
export const curve = (T, y) => { let a = T[0]; for (const b of T) { if (y <= b[0]) return a === b ? b[1] : a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); a = b; } return a[1]; };
