// The 1960s' own rules, on top of motor.js: how hot it is and what is cold, ground that sinks under its own wells, bayous and storms, twelve pieces of land with oil under them or not,
// doors that are closed to every fourth person, mosquitoes, and twelve flights that are led from here.
import { WATER } from '../land.js'; import { clamp, lerp, tried } from '../util.js'; import { Motor, N4, YR, curve, yard } from './motor.js';
import { D60, CREEDS, ROUTES, SETS, COLOR, FLIGHTS, WARM, HEATS, LEASES, DAYS, DOORS, at } from './d60.js';
const WANT = ['gas', 'beer', 'clothes', 'milk', 'meat', 'fish', 'bread', 'fruit', 'plast', 'acs', 'cars', 'cans', 'books', 'coffee'], GK = ['subs', 'space', 'chan', 'suite', 'wards'], FT = 3;
D60.creeds = CREEDS; D60.last = { zone: 1, trouble: 0, slant: 0 }; D60.nets = { rail: 'rail', fwy: 'fwy', ave: 'avn', bayw: 'bayw', tunn: 'tunn' };
export const TUNE = D60.tune = { pull: [2.05, 1.50, 1.05, .52, .28], strain: [7, 9, 11, 14, 18.5], tax: [-.20, -.09, .03, .10, .34], stop: [3000, 1400], big: 2400, good: .50, fine: .82, office: .46, cap: 46, heat: .020, climb: 0, dock: 2.4, rich: .95, fcap: 95, tele: .011, gov: .95, barrel: 1.70, sink: .0062, plant: 26 };
export class D60Game extends Motor {
  ground1() {
    const n = this.n, z = n * n, t = this.L.t, R = this.riv = new Uint8Array(z), C = this.chn = new Uint8Array(z); for (const i of this.L.river || []) if (t[i] === WATER) R[i] = 1; for (const i of this.L.chan || []) if (t[i] === WATER) C[i] = 1;
    // how far a square is from the next bayou or the channel, and from the open bay
    const far = (f, max) => { const D = new Uint8Array(z).fill(99); let q = []; for (let i = 0; i < z; i++) if (f(i)) { D[i] = 0; q.push(i); } for (let d = 1; d < max; d++) { const w = []; for (const i of q) for (const [a, b] of N4) { const x = i % n + a, y = (i / n | 0) + b, j = y * n + x; if (this.inb(x, y) && D[j] > d) { D[j] = d; w.push(j); } } q = w; } return D; };
    this.bd = far(i => R[i] || C[i], 12); this.sd = far(i => t[i] === WATER && !R[i] && !C[i], 60); this.snk = new Float32Array(z); this.hotF = new Float32Array(z); this.topL = Math.max(...this.lvl); this.sunk();
  }
  // only the bay and the small lake are water that one pays for a view of
  sea0(i) { return this.L.t[i] === WATER && !(this.L.rset ||= new Set([...this.L.river || [], ...this.L.chan || []])).has(i); }
  spot(b) { const [x, y] = this.mid(b), n = this.n; return clamp(Math.floor(y), 0, n - 1) * n + clamp(Math.floor(x), 0, n - 1); }
  // ---- lines of its own: a bayou can be made wider, and a tunnel can be dug under a street
  netWhy(k, i) {
    if (k === 'bayw') return this.nets.bayw[i] ? 'It is wide already' : this.riv[i] ? '' : 'Only a bayou can be made wider'; if (k !== 'tunn') return super.netWhy(k, i); if (this.nets.tunn[i]) return 'There is a tunnel here already'; if (!this.path[i]) return 'A tunnel has to run under a street'; const x = i % this.n, y = i / this.n | 0;
    return this.beside(i, j => this.nets.tunn[j]) || this.S.b.some(b => this.downtown(b) && Math.abs(this.mid(b)[0] - x) < 4 && Math.abs(this.mid(b)[1] - y) < 4) ? '' : 'Nobody would use it here. Begin beside offices, a bank, a hotel or a mall';
  }
  // when it has to rain, and when the radios are silent
  rainNow() { const S = this.S, o = S.storm; return o?.hit ? 1 : S.wetU > S.t ? .8 : o && o.u - S.t < .8 ? .4 : 0; }
  hushNow() { return !!this.S.storm?.hit || this.S.darkU > this.S.t; }
  downtown(b) { const d = this.def(b); return d.fn === 'office' || b.k === 'hotel6' || b.k === 'mallc' || b.k === 'cityh'; }
  // the bayous are two squares wide, and one stroke digs on both sides
  tool(k, x, y, on) {
    const S = this.S, r = super.tool(k, x, y, on); if (r) return r; if (k === 'bayw' && on) for (const [a, c] of N4) { const j = (y + c) * this.n + x + a; if (this.inb(x + a, y + c) && this.riv[j] && !this.nets.bayw[j] && this.owned(x + a, y + c)) { const q = this.lineCost(k, j); if (S.m < q.m) break; S.m -= q.m; this.nets.bayw[j] = 1; S.bayw.push(j); this.count('bayws'); this.on('line', { x: x + a, y: y + c }); break; } } return '';
  }
  netCost(k, i, f, wet) { const c = k === 'bayw' ? 15 : k === 'tunn' ? 30 : 0; return c ? { m: Math.round(c * f * Math.max(.5, 1 - (this.mod['cheap_' + k] || 0))), ...(k === 'tunn' ? { q: 2, g: 'cement' } : {}) } : super.netCost(k, i, f, wet); }
  gone(b) { const g = this.S.gm; g.subs = Math.max(0, g.subs - (b.lv > 1 ? 1.3 : .2)); g.wards = Math.max(0, g.wards - (b.lv > 1 ? .2 : 1.2)); }
  // how many squares of the water side lie at water that is deep enough for a ship
  deep(k, x, y, r) { const [w, h] = this.size(k, r), [dx, dy] = [[-1, 0], [0, -1], [1, 0], [0, 1]][r], n = this.n; let q = 0; for (let i = 0; i < (dx ? h : w); i++) { const a = x + (dx > 0 ? w : dx < 0 ? -1 : i), b = y + (dy > 0 ? h : dy < 0 ? -1 : i); if (this.inb(a, b) && this.L.t[b * n + a] === WATER && !this.riv[b * n + a]) q++; } return q; }
  can(k, x, y, r = 0, self = 0) {
    const why = super.can(k, x, y, r, self), d = this.A.b[k]; if (why || !d || d.clear || d.path || d.tool) return why; if (d.pier && this.tiles({ k, x, y, r }).some(i => this.riv[i]) || d.quay && this.deep(k, x, y, r) < d.along) return 'No ship gets this far. It has to lie at the channel or at the bay';
    // once there is a law about it, nothing that stinks or roars may be put up beside homes
    if (this.S.zone === 1 && !self && (d.stink || d.noise > 2) && !d.fix) { const [w, h] = this.size(k, r), q = 4.5 + (d.noise || 0) * .4; if (this.homes().some(b => Math.abs(b.x - x - w / 2 + .5) < q + w / 2 - 1 && Math.abs(b.y - y - h / 2 + .5) < q + h / 2 - 1)) return 'The zoning law does not allow this so close to homes'; } return '';
  }
  // ---- the heat. Every day has a highest temperature, and every square is a little hotter or cooler than that
  heatDay() {
    const S = this.S, R = this.R, p = (((this.dates() % 1) + 1) % 1) * 12 - .5, j = Math.floor(p), base = lerp(WARM[(j + 12) % 12], WARM[(j + 13) % 12], p - j), summer = base > 88; S.hd = clamp((S.hd || 0) * .74 + R.r(-3.3, 3.4) * (summer ? .62 : 1.5), summer ? -5 : -14, summer ? 7 : 11); let h = base + S.hd - (S.coldU > S.t ? 27 : 0) - (S.wetU > S.t ? 5 : 0); if (h > 84) h = 84 + (h - 84) * [0, .6, 1, 1.12, 1.24][this.sl.wild]; S.heat = Math.round(h);
    if (S.heat >= 94) { this.count('hotdays'); S.c.coolh = Math.max(S.c.coolh || 0, this.homes().filter(b => (b.ice || 0) > .6 && b.done >= 1).length); }
  }
  hotN() { let k = 0; HEATS.forEach((h, i) => { if (this.S.heat >= h[0]) k = i; }); return k; }
  // asphalt keeps the sun until midnight. Trees, lawns and water give it back
  heatMap() {
    const S = this.S, n = this.n, z = n * n, key = S.b.length * 1e4 + Math.floor(S.t); if (this.hotK === key) return; this.hotK = key; const A = new Float32Array(z), B = new Float32Array(z), F = this.hotF, L = this.L, tr = Math.max(0, 1 - (this.mod.coolst || 0)); for (let i = 0; i < z; i++) A[i] = this.nets.fwy[i] ? 1.2 : this.path[i] ? .85 : L.t[i] === WATER ? -.9 : L.tree[i] ? -.62 : this.occ[i] ? .34 : 0;
    for (const b of S.b) { const d = this.def(b); if (b.done >= 1 && (d.hotg || d.coolg)) for (const i of this.tiles(b)) A[i] = d.hotg ? 1.5 : -1.7; } for (let y = 0; y < n; y++) { let s = 0; for (let x = -2; x < n; x++) { if (x + 2 < n) s += A[y * n + x + 2]; if (x > 2) s -= A[y * n + x - 3]; if (x >= 0) B[y * n + x] = s; } } for (let x = 0; x < n; x++) { let s = 0; for (let y = -2; y < n; y++) { if (y + 2 < n) s += B[(y + 2) * n + x]; if (y > 2) s -= B[(y - 3) * n + x]; if (y >= 0) { const v = s / 25 * 6.5; F[y * n + x] = v > 0 ? v * tr : v; } } }
  }
  smoke() { super.smoke(); this.heatMap(); }
  // ---- the cold. A cooling plant takes care of everything in its circle, as far as it reaches. Whoever is outside of it has a machine of his own, or sweats
  chilling() {
    const S = this.S, hot = this.hot = this.sl.wild ? clamp((S.heat - 78) / 20, 0, 1.25) : 0, hs = this.homes(), W = []; let u = 0, tot = 0; for (const b of S.b) { b.cp = 0; const d = this.def(b); if (d.wk && b.done >= 1 && !d.fix && !d.chill) W.push([b, ...this.mid(b), d.acd || .35]); } for (const b of hs) W.push([b, ...this.mid(b), .05 * (b.occ || 0) + .1]);
    for (const p of S.b) { const d = this.def(p); if (!d.chill) continue; p.use = 0; if (p.done < 1 || !p.w) continue; const cap = p.capc = this.T.plant * Math.min(1, p.w / d.wk) * (1 + (this.mod.coolk || 0) * 2), [x, y] = this.mid(p), r = this.radius(p) + .4, l = W.filter(q => !q[0].cp && Math.hypot(q[1] - x, q[2] - y) <= r).sort((a, b) => (this.def(b[0]).acd ? 1 : 0) - (this.def(a[0]).acd ? 1 : 0) || Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y)); for (const q of l) { if (p.use + q[3] > cap) continue; p.use += q[3]; q[0].cp = 1; } const z = d.el * (.15 + .85 * Math.min(1, hot) * p.use / cap); u -= d.el - z; tot += z; }
    // machines of their own: they need twice as much current for the same cold
    for (const b of hs) if (!b.cp && b.has?.power) { const z = (b.occ || 0) * (this.hdef(b).ac || 0) * .046 * hot; u += z; tot += z; } for (const b of S.b) { const d = this.def(b); if (d.acd && !b.cp && b.w && b.done >= 1) { u += d.acd * 1.9 * hot; tot += d.acd * 1.9 * hot; } } this.coolU = u; this.coolT = tot;
  }
  office(b, D, k, d) { super.office(b, D, k * (b.tn ? 1.125 : 1), d); }
  earnK(b, K) { return super.earnK(b, K) * (K < 0 && b.tn ? 1.125 : 1); }
  // machines for the window go into shops and workshops that no cooling plant reaches, a few of them on every hot day
  winDay() { const S = this.S, h = this.hot || 0; if (h < .12) { this.winU = (S.g.acs || 0) > 1 ? 1 : 0; return; } let n = 0; for (const b of S.b) { const d = this.def(b); if (d.wk && b.w && b.done >= 1 && !b.cp && !d.acd && d.fn !== 'ship' && d.fn !== 'garden') n++; } const q = n * .012 * h; this.winU = (S.g.acs || 0) > q ? 1 : 0; if (this.winU) S.g.acs -= q; }
  grid() { super.grid(); this.dig60(); if (this.wellA === undefined) { this.oilM(0); this.surf(); this.sunk(); this.fogN(); } this.chilling(); this.pwU = Math.max(0, this.pwU + this.coolU); this.power = this.pwU ? Math.min(1, this.pwS / this.pwU) : 1; const k = clamp((this.power - .5) / .4); let a = 0, o = 0; for (const b of this.homes()) { b.ice = b.cp ? 1 : b.has?.power ? (this.hdef(b).ac || 0) * k : 0; a += (b.occ || 0) * b.ice; o += b.occ || 0; } this.iceA = o ? a / o : 0; }
  // a tunnel counts as soon as it joins two buildings downtown: nobody has to go out at noon, and shops down there do well
  dig60() { const L = this.lab.tunn, c = {}; for (const b of this.S.b) { b.tn = 0; if (!L || b.done < 1 || !this.downtown(b)) continue; const i = [...this.tiles(b), ...this.rimOf(b)].find(i => this.nets.tunn[i]); if (i !== undefined) (c[L[i]] ||= []).push(b); } let n = 0; for (const k in c) if (c[k].length > 1) for (const b of c[k]) { b.tn = 1; n++; } this.tunN = n; }
  // how far the heat gets at a place of work: a hall full of computers stops, a baker only becomes slower. Whoever has a cooling machine in store hangs it in the window
  sweat(b, d) { const h = this.hot || 0; if (h < .05 || d.fn === 'ship') return 1; const c = b.cp ? 1 : Math.max(d.acd ? clamp((this.power - .5) / .4) : 0, this.winU && !d.acd ? .8 : 0, b.tn ? .5 : 0); return 1 - (d.acd ? Math.min(.72, .34 + .2 * d.acd) : .17) * Math.min(1.1, h) * (1 - c); }
  // ---- the ground. Whoever pumps lets it down, a little every day, and it does not come up again. Everything here is in feet
  sunk() { const S = this.S, n = this.n, F = this.snk.fill(0); let a = 0, o = 0; const put = (x, y, v) => { const r = 7.5; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const X = Math.floor(x) + i, Y = Math.floor(y) + j, u = Math.hypot(i, j) / r; if (u < 1 && this.inb(X, Y)) F[Y * n + X] += v * (1 - u * u) ** 2; } }; for (const b of S.b) if (b.sk > .02) put(...this.mid(b), b.sk); for (const [x, y, v] of S.sink || []) put(x, y, v); for (const h of this.homes()) { h.sn = F[this.spot(h)]; a += h.sn * (h.occ || 0); o += h.occ || 0; } this.sinkA = o ? a / o : 0; this.sinkM = Math.max(0, ...F); }
  // who gets water out of a bayou or out of the lake, and not out of the ground
  surf() { const S = this.S, lake = S.works.lake6 === 'done', P = S.b.filter(b => b.k === 'plantw' && b.done >= 1 && b.w).map(b => [...this.mid(b), this.radius(b) + .15]); let sf = 0; for (const h of this.homes()) { const [x, y] = this.mid(h); h.sf = lake || P.some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? 1 : 0; if (h.sf) sf += h.occ || 0; } this.surfN = sf; }
  sinkDay() {
    const S = this.S, lake = S.works.lake6 === 'done', k = this.T.sink * Math.max(.2, 1 + (this.mod.sinkl || 0)) * [0, .55, 1, 1.25, 1.6][this.sl.fire], hs = this.homes(); this.surf();
    if (!lake && k) for (const b of S.b) { const d = this.def(b); if (!d.well && !d.sinkk || b.done < 1 || d.wk && !b.w) continue; let q = d.well ? d.well * .6 : d.sinkk; if (d.serve === 'water') { const [x, y] = this.mid(b), r = this.radius(b) + .15; let p = 0; for (const h of hs) if (!h.sf && Math.hypot(this.mid(h)[0] - x, this.mid(h)[1] - y) <= r) p += h.occ || 0; q = Math.min(1.7, p / 55); } b.sk = +((b.sk || 0) + q * k).toFixed(4); } this.sunk();
    // cracks go through streets, garages and beds
    if (this.sinkM > 2.5 && this.sl.fire && this.R() < .012 * this.sinkM) { const l = S.b.filter(b => b.done >= 1 && !this.def(b).fix && !this.def(b).stages && this.snk[this.spot(b)] > 2); if (l.length) { const b = this.R.pick(l), c = Math.round((10 + (this.def(b).m || 40) * .10) * this.mk()); S.m = Math.max(0, S.m - c); if (!this.def(b).home) b.done = .8; this.count('cracks'); this.on('upgraded', b); if (S.t - (S.crackT ?? -99) > 34) { S.crackT = S.t; this.log(this.W.sinkS, 'bad'); } } }
  }
  remove(id, quiet) { const b = this.byId.get(id); if (b?.sk > .05) { const [x, y] = this.mid(b), q = (this.S.sink ||= []).find(p => Math.hypot(p[0] - x, p[1] - y) < 2.5); if (q) q[2] = +(q[2] + b.sk).toFixed(3); else this.S.sink.push([+x.toFixed(1), +y.toFixed(1), b.sk]); } super.remove(id, quiet); }
  elev(i) { return 2 + this.lvl[i] * FT - this.snk[i]; }
  // how much wider bayous, pumps and clean ditches take away from the water at a square
  drain(i) { const n = this.n, x = i % n, y = i / n | 0; let all = 0, wide = 0; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) { const X = x + a, Y = y + b; if (this.inb(X, Y) && this.riv[Y * n + X]) { all++; if (this.nets.bayw[Y * n + X]) wide++; } } let q = all ? 2.1 * wide / all : 0; if (this.pumpL.some(p => Math.hypot(p[0] - x - .5, p[1] - y - .5) <= p[2])) q += 1.7; return q + (this.mod.drainl || 0) * 1.8; }
  // which squares are under water when the bayous stand `h` feet higher than usual, and the bay `s` feet
  under(h, s = 0) {
    this.pumpL = this.S.b.filter(b => this.def(b).drain && b.done >= 1 && b.w && this.power > .4).map(b => [...this.mid(b), this.radius(b) + .3]); const n = this.n, t = this.L.t, l = []; for (let i = 0; i < n * n; i++) { if (t[i] === WATER) continue; const e = this.elev(i), a = h ? h - this.bd[i] * .52 : -9, b = s ? Math.max(s - this.sd[i] * .40, this.bd[i] < 9 ? s * .78 - this.sd[i] * .07 - this.bd[i] * .6 : -9) : -9, w = Math.max(a, b); if (w > e && w - this.drain(i) * (b > a ? .5 : 1) > e) l.push(i); } return l;
  }
  // ---- rain. A cloudburst fills the bayous within an hour, and whatever has sunk is under water first
  rainDay() {
    const S = this.S, R = this.R, st = this.st1('fire'), warm = S.heat > 68; if (S.wetU > S.t) { S.mq = Math.min(1, S.mq + (warm ? .16 : .03)); return; } if (S.storm?.hit || S.t - (S.rainT ?? 0) < 8 || R() > [.045, .075, .065, .035][this.season]) return; S.rainT = S.t; S.wetU = S.t + R.r(1.2, 2.6); this.pour(st ? 1.1 + R() ** 1.4 * 2.3 * Math.min(1.3, .5 + st * .5) : 0);
  }
  pour(h, s = 0) { const l = h || s ? this.under(h, s) : []; this.wet1 = l; this.on('rain60', { h, n: l.length }); return l.length ? this.soak(l, s) : 0; }
  // what stands in the water: homes are miserable, and everything else is closed until it has been cleaned
  soak(l, s) {
    const S = this.S, F = new Set(l), hit = []; for (const b of S.b) { const d = this.def(b); if (b.done < 1 || d.stages || d.dec && d.fix || d.pier) continue; const T = this.tiles(b), k = T.filter(i => F.has(i)).length; if (k * 3 >= T.length) hit.push(b); } let c = 0; for (const b of hit) { const d = this.def(b); b.mud = S.t + (s ? 9 : 5); c += (d.home ? 4 + 5 * b.lv : 6 + (d.m || 60) * .05) * this.mk() * (s ? 1.6 : 1); if (!d.home && !d.fix) b.done = Math.min(b.done, s ? .55 : .75); this.on('upgraded', b); }
    S.m = Math.max(0, S.m - Math.round(c * .5)); S.mudU = S.t + (s ? 9 : 5); this.count('floods'); this.dirty = true; this.on('flood60', l); if (hit.length && !s) this.log(this.W.flood(hit.length), 'bad'); return hit.length;
  }
  // ---- hurricanes. Somebody sees them, days before, and nobody knows where they will go
  // who was lost is only known when the water has gone down
  foundDay() { const S = this.S, f = S.found; if (!f || S.t < f.u) return; S.found = null; const n = Math.min(f.n, Math.max(0, S.pop - 8)); if (n > 0) { S.pop -= n; this.dead(n); this.count('stormdead', n); this.log(this.W.gone6(n), 'bad'); } else { this.count('stormok'); this.buff('stormok', { mood: 2.2 }, 10, 'Everybody is still there'); for (const g of GK) S.gm[g] = Math.min(100, S.gm[g] + 2); } }
  stormDay() {
    this.foundDay(); const S = this.S, R = this.R, st = this.st1('wild'), o = S.storm; if (o) { if (S.t >= o.u) { if (!o.hit) this.landfall(); else if (S.t > o.hit + 1.6) { S.storm = null; this.dirty = true; this.on('storm60', null); } } else { o.odds = clamp(lerp(o.odds, o.go ? .97 : .04, .30), 0, 1); this.on('storm60', o); } return; }
    if (!st || S.t - (S.stormT ?? 0) < 34 || S.t < 60) return; const p = (((this.dates() % 1) + 1) % 1) * 12; if (p < 4.4 || p > 7.6 || R() > .028 * st) return; this.gale(R() < .52, 1 + (R() < .5 * st ? 1 : 0) + (R() < .22 * st ? 1 : 0));
  }
  gale(go, k, name, far) { const S = this.S, R = this.R, wx = S.b.some(b => this.def(b).wx && b.w && b.done >= 1), d = far || (wx ? 3.95 : 1.95), N = NAMES[Math.floor(this.dates()) % NAMES.length]; S.storm = { u: S.t + d, t0: S.t, k: clamp(k, 1, 3), go, odds: go ? .5 + R() * .2 : .34 + R() * .24, n: name || R.pick(N), p: {} }; S.stormT = S.t; this.count('storms'); this.dirty = true; this.on('storm60', S.storm); this.log(`${S.storm.n}: ${this.W.stormS(Math.round(d))}`, 'bad'); }
  // what one can do before it comes. All of it costs money, also when it turns away
  coast() { let n = 0; for (const b of this.homes()) if (this.sd[this.spot(b)] < 15) n += b.occ || 0; return Math.round(n); }
  prepCost(k) { const S = this.S, m = this.mk(); return Math.round((k === 'board' ? 20 + S.b.length * .85 : k === 'leave' ? 14 + this.coast() * .75 : 24 + this.shelN() * .10) * m); }
  shelN() { return this.S.b.reduce((a, b) => a + (b.done >= 1 && this.def(b).shel || 0), 0) + (this.S.works.dome === 'done' ? 600 : 0); }
  prep(k) { const S = this.S, o = S.storm; if (!o || o.hit) return 'There is no storm out there'; if (o.p[k]) return 'That has been done'; if (k === 'shel' && !this.shelN()) return 'You need a school for that'; if (k === 'leave' && !this.coast()) return 'Nobody lives near the bay'; const c = this.prepCost(k); if (S.m < c) return 'Not enough dollars'; S.m -= c; o.p[k] = 1; this.count('preps'); this.dirty = true; this.on('storm60', o); return ''; }
  landfall() {
    const S = this.S, R = this.R, o = S.storm, st = this.st1('wild'); o.hit = S.t; if (!o.go) { S.storm = null; this.dirty = true; this.on('storm60', null); this.log(`${o.n}: ${this.W.stormOff}`, 'good'); this.buff('stormoff', { mood: 1.2 }, 5, 'It has turned away'); return; }
    S.wetU = S.t + 2.4; S.mq = Math.min(1, S.mq + .4); this.log(`${o.n}: ${this.W.stormOn(o.k)}`, 'bad'); const s = this.sl.fire ? [0, 4.6, 8.2, 12][o.k] * Math.min(1.2, st) : 0; this.pour([0, 2.6, 3.6, 4.6][o.k] * Math.min(1.2, st), s);
    let n = 0; for (const b of [...S.b]) { const d = this.def(b); if (b.done < 1 || d.stages || d.fix && !d.tube) continue; const p = .050 * o.k * st * Math.max(.3, 1 + (this.mod.storml || 0)) * (o.p.board ? .45 : 1) * (d.home ? [1.2, .8, .6, .5, .4][b.lv] : 1) * (b.md === 1 ? 3 : 1); if (R() < p) { n++; if (d.home) b.mud = Math.max(b.mud || 0, S.t + 7); else b.done = Math.min(b.done, .5); this.on('upgraded', b); } } if (o.k > 1) S.darkU = S.t + 1.4 * o.k;
    // people. Those who have left are far away, and those in a school are dry
    let risk = 0; const room = o.p.shel ? this.shelN() : 0; for (const b of this.homes()) { const wet = b.mud > S.t + 3; if (!wet) continue; if (o.p.leave && this.sd[this.spot(b)] < 15) continue; risk += b.occ || 0; } risk = Math.max(0, risk - room); const dead = Math.min(Math.round(S.pop * .05), Math.round(risk * [0, .006, .016, .034][o.k] * st * (.6 + .8 * R()))); S.found = { u: S.wetU, n: dead };
    this.count('stormhit'); this.dirty = true; this.on('storm60', o); this.on('wind60', n);
  }
  // ---- mosquitoes come out of standing water, and one summer they bring something with them
  fogN() { const S = this.S; const M = S.b.filter(b => this.def(b).mosq && b.w && b.done >= 1).map(b => [...this.mid(b), this.radius(b)]); let c = 0, a = 0; for (const b of this.homes()) { const [x, y] = this.mid(b); b.fog = M.some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? 1 : 0; a += b.occ || 0; if (b.fog) c += b.occ || 0; } this.fogA = a ? c / a : 0; }
  mosqDay() {
    const S = this.S, R = this.R, k = this.sl.ill ? Math.max(.1, 1 + (this.mod.mosqk || 0)) : 0, warm = clamp((S.heat - 66) / 20), wet = Math.min(.12, this.built('rice').length * .02) + (S.mudU > S.t ? .1 : 0); S.mq = clamp(lerp(S.mq || 0, (.14 + wet) * warm, .13) * (warm ? 1 : .6) * (k < 1 ? .86 + .14 * k : 1)); this.fogN();
    if (S.mq * k > .34) { this.count('mosqd'); if (S.t - (S.mqT ?? -99) > 60) { S.mqT = S.t; this.log(this.W.mosq, 'bad'); } } if (S.sleU > S.t) { const q = S.pop * .0012 * (.25 + S.mq) * (1 - .88 * this.fogA) * [0, .4, 1, 1.5, 2][this.sl.ill]; S.sleA = (S.sleA || 0) + q; S.sick += q * 5; if (S.sleA > 1 + R() * 3) { const n = Math.floor(S.sleA); S.sleA -= n; S.pop = Math.max(8, S.pop - n); this.dead(n); this.count('sled', n); if (S.t - (S.sleL ?? -99) > 12) { S.sleL = S.t; this.log(this.W.sle(n), 'bad'); } } }
  }
  // ---- land with oil under it, or not
  leaseK() { return Math.max(.4, 1 + (this.mod.lease || 0)) * this.mk(); }
  leaseCost(i) { return Math.round(LEASES[i][2] * (96 + this.S.pop * .045) * this.leaseK()); }
  listenCost(i) { return Math.round((18 + LEASES[i][3] * 3.2) * this.mk()); }
  drillCost(i, sl) { const L = LEASES[i], t = L[3]; return { m: Math.round(t * (L[4] === 'sea' ? 46 : L[4] === 'swamp' ? 30 : 21) * (sl ? .5 : 1) * this.leaseK()), g: { bits: Math.ceil(t * .6), steel: Math.ceil(t * (L[4] === 'sea' ? 3 : 1.1)) } }; }
  drillWhy(i, sl) { const c = this.drillCost(i, sl), S = this.S; return S.m < c.m ? 'Not enough dollars' : this.sl.goods > 0 && (S.g.steel || 0) < c.g.steel ? 'Not enough steel' : ''; }
  // whoever makes drill bits himself pays a third less
  lease(i) { const S = this.S, o = S.ls[i], c = this.leaseCost(i); if (o.own) return 'It is yours already'; if (S.m < c) return 'Not enough dollars'; S.m -= c; o.own = +S.t.toFixed(1); this.count('leases'); this.on('oil60', { i }); return ''; }
  listen(i) { const S = this.S, o = S.ls[i], c = this.listenCost(i); if (!o.own) return 'Lease it first'; if (o.sv || o.lu) return 'Somebody has listened to it already'; if (S.m < c) return 'Not enough dollars'; S.m -= c; o.lu = S.t + 2.4; o.ex = S.ear ? 1 : 0; S.ear = 0; this.count('listens'); this.on('oil60', { i }); return ''; }
  drill(i, sl) { const S = this.S, o = S.ls[i]; if (!o.own) return 'Lease it first'; if (o.dr) return 'They are drilling already'; if (o.fl) return 'There is a well on it already'; if (o.dry && !sl) return 'It is dry'; if (sl && (o.sl || S.given.slant)) return 'Nobody does that any more'; const why = this.drillWhy(i, sl); if (why) return why; const c = this.drillCost(i, sl); let m = c.m; if ((S.g.bits || 0) >= c.g.bits) { S.g.bits -= c.g.bits; m = Math.round(m * .68); } S.m -= m; if (this.sl.goods > 0) S.g.steel -= c.g.steel; o.dr = 1e-4; if (sl) o.sl = 1; this.count('drills'); this.on('oil60', { i }); return ''; }
  allow() { return curve(DAYS, this.dates()); }
  oilDay() {
    const S = this.S, R = this.R; let sum = 0; S.ls.forEach((o, i) => { const L = LEASES[i]; if (o.lu && S.t >= o.lu) { o.lu = 0; const v = o.ex ? (o.q ? .97 : .03) : clamp((o.q ? .68 : .32) + R.r(-.30, .30)); o.sv = +v.toFixed(2); this.on('oil60', { i }); }
      if (o.dr && !(S.storm?.hit)) { o.dr += 1 / (L[3] * .62) * (o.sl && o.dry ? 1.6 : 1) * (L[4] !== 'land' && S.wetU > S.t ? .3 : 1); if (o.dr >= 1) { o.dr = 0; const q = o.dry ? (R() < .62 ? R.r(6, 20) : 0) : o.q; if (q) { o.fl = +q.toFixed(1); o.f0 = o.fl; o.dry = 0; this.count('gush'); this.log(this.W.gush(L[0], Math.round(q * 40)), 'good'); this.buff('gush' + i, { mood: 1, trade: .02 }, 10, 'Somebody has struck oil'); S.gm.suite = Math.min(100, S.gm.suite + 3); this.on('gush60', { i }); if (o.sl) o.slu = S.t + R.r(20, 60); } else { o.dry = 1; this.count('dryh'); this.log(this.W.dry(L[0]), 'bad'); this.on('oil60', { i, dry: 1 }); } } }
      // the men with the compass come to every well that has been drilled at a slant, sooner or later
      if (o.slu && S.t > o.slu && !S.cards.slant) { o.slu = 0; S.slI = i; this.ask('slant', 5); }
      if (o.fl) { o.fl = +(o.fl * .9984).toFixed(3); if (!o.shut) sum += o.fl; } }); const a = this.allow(); this.wellQ = sum; this.wellA = sum * a;
  }
  // the oil runs through a pipe to whoever needs it, and the rest is sold on the same day
  oilM(d) { const S = this.S, q = this.wellA ??= (this.wellQ = (S.ls || []).reduce((s, o) => s + (o.fl && !o.shut ? o.fl : 0), 0)) * this.allow(); if (!q) { this.oilIn = 0; return; } const room = Math.max(0, Math.min(this.stockTo('oil') * .8, this.cap('oil') * .9) - (S.g.oil || 0)), own = Math.min(room / Math.max(1e-6, d), q * .5); S.g.oil = (S.g.oil || 0) + own * d; const m = (q - own) * this.T.barrel * this.yield1() * (.78 + .35 * this.rate('suite') * 2) * (1 + (this.mod.trade || 0) * .3); S.m += m * d; this.oilIn = m; }
  // ---- doors. Each of them can be opened on any day, and the law opens the rest
  shut() { return Object.keys(DOORS).filter(k => !this.S.door[k]); }
  doorWhy(k) { const S = this.S; return S.door[k] ? 'It is open' : S.t < (S.doorT || 0) ? 'Give people a few days to get used to the last one' : ''; }
  openDoor(k) { const S = this.S, why = this.doorWhy(k), D = DOORS[k]; if (why) return why; S.door[k] = Math.max(1, Math.floor(S.t)); S.doorT = S.t + 8; this.count('doors'); ['subs', 'suite', 'wards'].forEach((g, i) => { S.gm[g] = clamp(S.gm[g] + D[3][i], 0, 100); }); this.buff('door:' + k, { mood: D[3][0] < -5 ? -1.2 : -.4 }, 12, D[0] + ': people are talking about it'); S.sitU = 0; this.log(D[2], 'good'); this.dirty = true; this.on('door60', k); return ''; }
  byLaw(l) { const S = this.S; let n = 0; for (const k of l) if (!S.door[k]) { S.door[k] = -1; n++; } if (n) { this.count('lawdoors', n); this.dirty = true; this.on('door60', ''); } }
  sitDay() { const S = this.S, c = this.shut().length, k = this.sl.strife; if (S.sitU && S.t > S.sitU) { S.sitU = 0; this.dirty = true; this.on('sit60', 0); } if (!k || c < 2 || S.sitU || S.t - (S.sitT ?? 0) < 40 / k || this.R() > .010 * k * c * .25 * (1.6 - S.gm.wards / 100)) return; this.sitin(); }
  sitin(i = -1, told) { const S = this.S; if (i < 0) { const l = ['count', 'movie', 'school'].map((k, j) => S.door[k] ? -1 : j).filter(j => j >= 0); if (!l.length) return; i = this.R.pick(l); } S.sitT = S.t; S.sitU = S.t + 5; S.sitK = i; this.count('sitins'); if (!told) this.log(this.W.sit[i], 'news'); this.dirty = true; this.on('sit60', i + 1); }
  // ---- flights. What a flight needs before it can go: people who have practiced it, a computer that has calculated it, and a ship that has been built
  hallN(k) { return this.S.b.reduce((a, b) => a + (this.def(b)[k] && b.done >= 1 && b.w ? b.w / this.def(b).wk * this.eff(b, this.def(b)) : 0), 0); }
  spaceOn() { return this.S.b.some(b => this.def(b).spc && b.done >= 1 && b.w); }
  // when history is set to its real dates, nothing goes up earlier than it did
  dayF(i) { return this.sl.events >= 2 ? this.dayOf(FLIGHTS[i].from) : 0; }
  flyDay() {
    const S = this.S, g = S.gm; if (S.given.fire && S.wire < 1) { const k = this.hallN('simh') || 0; S.wire = Math.min(1, S.wire + ((this.partN = this.built('partsl').reduce((a, b) => a + (b.w || 0) / 9, 0)) * .030 + this.hallN('comp') * .016 + this.hallN('sim') * .010 + (this.spaceOn() ? .010 : 0))); if (S.wire >= 1) { S.wire = 1; this.log(this.W.wires, 'good'); this.on('fly60', { wires: 1 }); } }
    if (!this.spaceOn()) return; S.fl ||= { i: S.flg.length ? S.flg.length : 0, tr: 0, cp: 0, e: 0 }; const f = S.fl, F = FLIGHTS[f.i]; if (!F) return; if (f.i > 5 && !S.given.fire && this.sl.events < 2) { this.event1('fire67', Math.floor(S.t)); this.wire0(); }
    if (S.fly) return; const st = this.wait6(); f.tr = Math.min(1, f.tr + this.hallN('sim') / F.w * (st ? .4 : 1)); f.cp = Math.min(1, f.cp + this.hallN('comp') / (F.h * .42)); const q = Math.min(F.q - f.e, S.g.equip || 0, F.q * .25); if (q > 0) { f.e = +(f.e + q).toFixed(3); S.g.equip -= q; } if (this.readyF() > .86 && !f.said && !this.goWhy()) { f.said = 1; this.on('fly60', { ready: 1 }); }
  }
  wire0() { const S = this.S; if (S.given.fire) return; S.given.fire = 1; S.wire = 0; if (S.fl) { S.fl.tr *= .6; S.fl.cp *= .7; } this.log(this.W.fireS, 'bad'); this.on('fly60', { fire: 1 }); }
  // everything waits until the wires have been looked at
  wait6() { return this.S.given.fire && this.S.wire < 1 && (this.S.fl?.i ?? 0) < FLIGHTS.length; }
  readyF() { const f = this.S.fl, F = f && FLIGHTS[f.i]; return F ? Math.min(.99, .46 * f.tr + .24 * f.cp + .30 * Math.min(1, f.e / F.q)) : 0; }
  // how likely it is that something goes wrong up there
  riskF(r = this.readyF()) { const F = FLIGHTS[this.S.fl?.i ?? 0]; return F ? clamp(F.k + .72 * (1 - r) - (this.mod.luck || 0) + (this.sl.picky - 2) * .02, .03, .92) : 0; }
  goWhy() {
    const S = this.S, f = S.fl, F = f && FLIGHTS[f.i]; if (!F) return 'There is nothing to launch'; if (S.fly) return 'One of them is up there already'; if (!this.spaceOn()) return 'Nobody is working in the space center'; if (this.wait6()) return 'Every wire has to be looked at first'; if (S.t < this.dayF(f.i)) return `Washington wants it in ${this.when(this.dayF(f.i) + .5)}`; if (f.e < F.q - .01) return 'The equipment is not complete yet'; if (f.tr < .4) return 'They have hardly practiced it'; if (f.cp < .3) return 'Nobody has calculated the way back'; if (S.storm?.hit || S.storm && S.storm.u - S.t < 1) return 'A hurricane is coming, and nobody is sitting at the consoles'; if (S.darkU > S.t) return 'There is no current in the space center'; return '';
  }
  launch() { const S = this.S, R = this.R, why = this.goWhy(); if (why) return why; const f = S.fl, F = FLIGHTS[f.i], r = this.readyF(), len = 2.4 + F.days * .16, bad = R() < this.riskF(r); S.fly = { i: f.i, t0: S.t, u: S.t + len, bad: bad ? S.t + len * (.22 + R() * .4) : 0, r: +r.toFixed(2) }; this.count('launched'); this.log(this.W.launch(F.n), 'news'); this.on('fly60', { go: 1, i: f.i }); this.dirty = true; return ''; }
  flightHour() {
    const S = this.S, q = S.fly; if (!q) return; if (q.bad && S.t >= q.bad && !q.asked) { q.asked = 1; q.u = Math.max(q.u, S.t + 2.6); this.ask('trouble', 1.6); this.on('fly60', { trouble: 1, i: q.i }); return; } if (S.cards.trouble) return; if (S.t >= q.u) this.splash(!q.lost);
  }
  // they are down in the water, and a helicopter is over them
  splash(ok) {
    const S = this.S, q = S.fly, F = FLIGHTS[q.i], f = S.fl, land = F.land && ok; S.fly = null; S.flg.push({ i: q.i, d: Math.floor(S.t), ok: ok ? 1 : 0, r: q.r }); this.dirty = true;
    if (ok) {
      const pay = Math.round((70 + 26 * q.i + (F.land ? 260 : 0)) * this.yield1()); S.m += pay; this.addIdeas(6 + q.i); this.count('flown'); S.fl = { i: q.i + 1, tr: 0, cp: 0, e: 0 }; S.gm.space = Math.min(100, S.gm.space + 6); for (const g of GK) S.gm[g] = Math.min(100, S.gm[g] + (F.land ? 6 : 1)); this.buff('flight', { mood: 1.4 + .2 * q.i + (F.land ? 4 : 0), arrive: .05 + .01 * q.i, ideas: .03 }, F.land ? 40 : 14, `“${F.n}”`); this.log(this.W.home(F.n), 'good'); if (F.land) { if (!S.c.moon) { S.moonT = S.t; this.key(60, 'On the moon'); } this.count(this.dates() < at(1970, 1, 1) ? 'moon' : 'moonl'); }
    } else { this.count('earlyf'); S.fl = { i: q.i, tr: +(f.tr * .55).toFixed(3), cp: +(f.cp * .6).toFixed(3), e: 0 }; S.gm.space = Math.max(0, S.gm.space - 4); this.buff('flight', { mood: .5 }, 8, 'They are home, and well'); this.log(this.W.early(F.n), 'news'); }
    this.on('fly60', { home: ok ? 1 : -1, i: q.i, land: land ? 1 : 0 });
  }
  // ---- questions
  cardCost(k, i) { return k === 'slant' && i === 0 ? Math.round((90 + LEASES[this.S.slI || 0][3] * 22) * this.mk()) : k === 'zone' && i !== 1 ? Math.round((24 + this.S.pop * .05) * this.mk()) : 0; }
  // how good each answer is, when something has gone wrong up there
  oddsT(i) { const q = this.S.fly; if (!q || !i) return 0; const L = (this.mod.luck || 0), c = this.hallN('comp'); return i === 1 ? clamp(.26 + .30 * q.r + L, .1, .85) : clamp(.22 + .24 * q.r + .20 * Math.min(1.5, c) + L * 1.3, .1, .92); }
  cardWhy(k, i) { return k === 'trouble' && i === 2 && !this.S.b.some(b => this.def(b).comp && b.done >= 1 && b.w) ? 'Nobody is in the computer hall' : ''; }
  cardDo(k, i, self) {
    const S = this.S, R = this.R, g = (q, v) => { S.gm[q] = clamp(S.gm[q] + v, 0, 100); }, c = this.cardCost(k, i); if (!S.cards[k]) return ''; const no = this.cardWhy(k, i); if (no) { if (!self) return no; i = 0; } if (c && S.m < c) { if (!self) return 'Not enough dollars'; } else S.m -= c; delete S.cards[k]; this.count('cards60'); this.dirty = true;
    if (k === 'zone') { const p = clamp(.44 + (i === 0 ? .20 : i === 2 ? -.20 : 0) + (S.gm.subs - S.gm.suite) * .004, .08, .92), yes = R() < p; S.zone = yes ? 1 : 2; if (i === 0) { g('subs', 5); g('suite', -5); } if (i === 2) { g('subs', -5); g('suite', 5); g('wards', -1); } this.count('zoned'); this.log(this.W.zoneT[yes ? 0 : 1], 'news'); }
    if (k === 'slant') { const o = S.ls[S.slI || 0], won = i > 0 && R() < .35; if (i === 0) { o.fl = 0; o.dry = 1; o.cls = 1; g('suite', -2); g('chan', 1); } else if (!won) { o.fl = 0; o.dry = 1; o.cls = 1; S.gm.suite = Math.max(0, S.gm.suite - 7); this.buff('slant60', { trade: -.05, mood: -1 }, 30, 'A trial about a crooked hole'); } this.log(this.W.slantT[won ? 2 : i ? 1 : 0], won ? 'good' : 'bad'); this.on('oil60', {}); }
    if (k === 'trouble') { const q = S.fly; if (q) { if (i === 0) { q.lost = 1; q.u = S.t + .5; } else { const ok = R() < this.oddsT(i); q.lost = ok ? 0 : 1; if (ok) { this.count('saves'); g('space', 3); q.saved = i; } else { g('space', -4); q.u = S.t + .5; } this.on('fly60', { saved: ok ? 1 : -1, i: q.i }); } } }
    this.on('card50', ''); return '';
  }
  // ---- the bomb, which does not fall
  fearDay() { const S = this.S; if (!this.sl.war) { S.fear = 0; return; } const hs = this.homes(); let c = 0, a = 0; for (const b of hs) { const o = b.occ || 0, [x, y] = this.mid(b); a += o; if (S.b.some(q => this.def(q).calmf && q.done >= 1 && Math.hypot(this.mid(q)[0] - x, this.mid(q)[1] - y) <= this.radius(q))) c += o; } this.sirenK = a ? c / a : 0; S.fear = clamp(lerp(S.fear, Math.max(2, (this.sl.war > 1 ? 26 : 15) * (this.dates() < 3.2 ? 1.25 : .7) * (1 + (this.mod.fear || 0)) * (1 - .5 * this.sirenK)), .035), 0, 100); }
  // ---- the numbers, the mood and the groups
  modsMore(m, add) {
    const S = this.S, G = this.gm0, sh = this.shifts || 0, c = this.shut().length, hot = this.hot || 0, ice = this.iceA || 0, bug = (S.mq || 0) * (1 - .82 * (this.fogA || 0)); this.modsCity(add); m.arrive += this.pull() - c * .015; m.tax += this.T.tax[this.sl.money]; m.fire += .03; m.sick += Math.min(.25, (this.avgSmoke || 0) * .22) + hot * (1 - ice) * .13 + bug * .16; m.safe -= clamp((this.poor || 0) * .32, 0, .28) + (S.darkU > S.t ? .15 : 0);
    for (const k in DOORS) if (S.door[k]) add(DOORS[k][4]); m.mood -= c * .16 * [.3, .6, 1, 1.2, 1.5][this.sl.strife] + (S.fear || 0) * .045 + (bug > .3 ? bug * 2.4 : 0); if (S.sitU > S.t) { m.shopk -= .25; m.mood -= .7; } if (sh > 1) m.ideas -= sh > 2 ? .22 : .12; if (S.wetU > S.t) m.move -= .2; if (S.zone === 1) { m.value += .04; m.homec += .05; m.build -= .05; } if (S.zone === 2) { m.homec -= .04; m.build += .08; }
    const up = S.flg.filter(f => f.ok).length; G.subs += 4 - 8 * (this.jamAvg || 0) - (sh > 1 ? 3 : 0) - Math.min(6, (this.beside5 || 0) * .3) - 7 * hot * (1 - ice) - bug * 5 + (S.zone === 1 ? 4 : S.zone === 2 ? -2 : 0); G.space += (S.given.spc ? this.spaceOn() ? 2 : -7 : 0) + Math.min(10, up * 1.1) - (this.wait6() && S.given.fire ? 4 : 0); G.chan += 4 - 24 * clamp((this.idle || 0) / Math.max(20, this.adults()) - .10) - 6 * hot; G.suite += 5 + 3 * ((this.parkA ?? 1) - .6) - 5 * (this.jamAvg || 0) + Math.min(5, (this.wellA || 0) * .06) + (S.zone === 1 ? -5 : 0); G.wards += 7 - 3.1 * c - 9 * (this.poor || 0);
    // whoever has opened a door hears about it for a while
    for (const k in DOORS) if (S.door[k] > 0) { const f = clamp(1 - (S.t - S.door[k]) / 70); if (f) ['subs', 'suite', 'wards'].forEach((g, i) => { G[g] += DOORS[k][3][i] * f * (i < 2 ? 1.1 : .5); }); }
  }
  // a hall of computers never stands still, and in summer the machines that make it cold come first
  pwK() { return this.S.darkU > this.S.t ? 0 : 1; }
  eff(b, d) { const S = this.S; let e = super.eff(b, d) * this.sweat(b, d); if (e < .72 && (this.hot || 0) > .5 && !b.cp) b.why ||= this.W.hot; if (d.sinkk) e *= lerp(.62, 1.1, clamp((this.allow() - .24) / .45)); if (d.serve === 'shop' && S.sitU > S.t) e *= .75; return e; }
  near1(b) { b.ht = this.S.heat + this.hotF[this.spot(b)]; b.sn = this.snk[this.spot(b)]; }
  classOf(b) { const S = this.S, H = b.has || {}; let c = b.md === 1 ? .7 : b.md === 2 ? 2.5 : [1.1, 2.7, 4.1, 5.1, 6][b.lv]; if (b.lv < 3) { if (!H.work) c -= b.lv < 2 ? 1 : .8; if (b.lv < 2) c += (H.learn ? .2 : 0) + (H.heal ? .15 : 0) + (H.power ? .2 : 0) + (H.ride ? .2 : 0) - (b.rent ? .4 : 0) - 1.4 * (S.gap || 0); c -= (b.nf ? .4 : 0) + Math.min(.5, (b.sn || 0) * .06) + (b.mud > S.t ? .3 : 0); c = Math.min(c, 4.4); } return c; }
  // ---- what an address is worth: high ground, pines, and the bay. The channel smells, and nobody likes a cellar that cannot be dry
  val0(i) { const l = this.lvl[i], w = this.sd[i], b = this.bd[i]; return .275 + .045 * Math.min(3, l) + (w < 11 ? .16 * (1 - w / 11) : 0) + this.see[i] * .07 + (this.L.tree[i] ? .02 : 0) - Math.min(.10, this.snk[i] * .013) - (b < 5 && this.nearC(i) ? .07 : 0); }
  nearC(i) { const n = this.n, C = this.chD ||= (() => { const D = new Uint8Array(n * n); for (let j = 0; j < n * n; j++) if (this.chn[j]) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const x = j % n + a, y = (j / n | 0) + b; if (this.inb(x, y)) D[y * n + x] = 1; } return D; })(); return C[i]; }
  // ---- through the day
  makes(g) { return this.S.b.reduce((a, b) => { const o = this.def(b).make; return a + (o?.out?.[g] && b.done >= 1 && b.w ? o.out[g] / o.days * Math.min(1, b.w / this.def(b).wk) : 0); }, 0); }
  urge(b) { const S = this.S, d = this.def(b); return d.fn === 'ship' ? (b.cg || 'oil') === 'oil' && (S.g.oil || 0) < 160 || b.cg === 'grain' && this.days() < 14 ? 15 : 8 : b.k === 'truckf' || b.k === 'rice' || b.k === 'ranch' || b.k === 'shrimpb' ? 6 : b.k === 'powerst' || b.k === 'subst' ? 9 : d.chill ? 6 + 4 * (this.hot || 0) : d.spc || d.sim || d.comp ? 5 : b.k === 'derr' || b.k === 'refin' ? 5 : d.move || d.mosq ? 7 : b.k === 'superm' || b.k === 'groc' ? 8 : 0; }
  // Washington pays everybody who works on the flights, a little less once somebody has been there
  gov(d) { const S = this.S; let m = 0; for (const b of S.b) { const D = this.def(b); if (D.cat !== 'space' || !b.w || b.done < 1) continue; const e = b.w * this.T.gov * (D.make ? .5 : 1) * this.yield1() * (S.c.moon ? .75 : 1); b.earn = lerp(b.earn || 0, e, Math.min(1, d * 1.4)); m += e; } S.m += m * d; this.govM = m; }
  // tankers take along whatever the city has too much of
  tankers(d) { const S = this.S; let sum = 0; for (const b of this.built('tankd')) { b.earn = b.earn || 0; const w = (b.w || 0) / this.def(b).wk; if (!w) continue; let g = null, best = 0; for (const [k, q] of [['plast', .34], ['gas', .30], ['oil', .55]]) { const o = (S.g[k] || 0) - this.limit(k) * q, v = o * this.A.goods[k].v; if (o > 1 && v > best) { best = v; g = k; } } if (!g) { b.why = 'Nothing is left over that it could take along'; b.earn = lerp(b.earn, 0, Math.min(1, d)); continue; } const q = Math.min((g === 'plast' ? 9 : 34) * w * d, (S.g[g] || 0) - this.limit(g) * .3), m = q * this.A.goods[g].v * .80 * this.yield1() * (1 + (this.mod.trade || 0) * .4); S.g[g] -= q; S.m += m; b.note = `Loading ${this.A.goods[g].n.toLowerCase()}.`; b.earn = lerp(b.earn, m / d, Math.min(1, d * 1.4)); sum += m / d; this.count('shipped', q); } this.tankM = sum; }
  liveMore(d) {
    const S = this.S; this.liveCity(d, WANT); this.fillUp(d); this.dues(d); this.oilM(d); this.tankers(d); this.gov(d); this.flightHour(); const n = k => this.built(k).filter(b => b.w).length; if (this.mod.night) S.m += (n('blues') * 6 + n('honky') * 5 + n('bowl') * 4) * this.mod.night * d * this.yield1(); if (this.mod.shopk) S.m += (n('mallc') * 10 + n('dealer') * 3 + n('superm') * 2) * this.mod.shopk * d * this.yield1(); let r = 0; for (const b of this.homes()) if (b.yd) r += (b.occ || 0) * .26 * (1 - .55 * this.carShare(b)); this.riders = r; const fare = r * .052 * this.yield1(); this.fareM = fare; S.m += fare * d;
  }
  moodOf(b, H, m) { const S = this.S, pk = this.sl.picky, h = this.sl.wild ? clamp((S.heat + this.hotF[this.spot(b)] - 84) / 12, 0, 1.6) : 0; m -= h * (1 - (b.ice || 0)) * (2.6 + pk * .8); if (b.nf) m -= 2 + pk * .8; if (b.mud > S.t) m -= 11; if (b.sn > 3) m -= Math.min(4, (b.sn - 3) * .7); if ((this.shifts || 0) > 1 && b.has?.learn) m -= .8 * this.shifts; if ((S.short?.gas || 0) > .4) m -= 4 * this.carShare(b); if (S.darkU > S.t) m -= 3; return this.moodCity(b, H, m); }
  dayMore(day) {
    const S = this.S; this.heatDay(); this.winDay(); this.dayCity(day); { const l = Object.keys(DOORS).filter(k => !S.door[k] && this.dates() > DOORS[k][5] + .01); if (l.length) this.byLaw(l); } this.stormDay(); this.rainDay(); this.sinkDay(); this.mosqDay(); this.oilDay(); this.flyDay(); this.sitDay(); this.fearDay(); this.cardsDay(); this.rents(); this.wrecks(); S.c.votes = Math.max(S.c.votes || 0, S.chief ? 1 : 0); S.c.tracth = S.b.filter(b => b.k === 'home' && b.done >= 1 && !b.md && b.lv >= 1).length; if (day % 4 === 0) this.valT = undefined;
    if (S.boughtN > 0 && S.t - (S.boughtT ?? -99) > 4) { S.boughtT = S.t; this.log(this.W.bought(S.boughtN), 'bad'); this.on('leave', Math.min(12, S.boughtN)); S.boughtN = 0; } if (this.power < .72 && this.pwS > 0 && this.sl.strife && S.t - S.darkT > 40 && !(S.darkU > S.t)) { S.darkT = S.t; this.log(this.W.blackout, 'bad'); this.on('dark', 1); } if (this.dates() > at(1963, 4, 1)) S.given.tall = 1;
  }
  open(k) { const d = this.A.b[k]; return d?.cat === 'space' && !this.S.given.spc ? 'Washington has not chosen a city yet' : super.open(k); }
  nextUp(b) { const u = super.nextUp(b); if (u && !u.stage && b.k === 'tower' && !this.S.given.tall && !this.idea('tall')) u.why = 'Needs the idea: ' + this.A.ideas.tall.n; return u; }
  // ---- what some places make
  garden(b, D, k, d, sea) {
    const x = g => Math.max(.3, 1 + this.mod.crop * .6) * (1 + (this.mod['x_' + g] || 0)); if (b.k === 'rice') { b.note = ['An airplane is sowing it, from ten feet up.', 'The water stands in it, a foot deep, with herons.', 'Machines are cutting it on dry ground.', 'Geese from Canada are eating what is left.'][sea]; this.gain('grain', [6, 13, 19, 3][sea] * k * x('grain'), b); return; }
    if (b.k === 'ranch') { b.note = ['Calves, and one that is nobody\'s.', 'They are standing in the pond up to their bellies.', 'The fat ones are being loaded.', 'Hay, and a cold wind.'][sea]; this.gain('meat', [3.0, 2.6, 3.8, 3.0][sea] * k * x('meat'), b); return; } b.note = ['Strawberries and new potatoes.', 'Watermelons, okra and tomatoes.', 'Sweet potatoes.', 'Collards, and they are better after the first frost.'][sea]; this.gain('fruit', [5.2, 5.8, 4.8, 3.6][sea] * k * x('fruit'), b);
  }
  fishing(b, D, k, d, sea) { if (this.S.storm && this.S.storm.u - this.S.t < 1.5) { b.why = 'They have tied up the boats, with twice as many ropes'; return; } if ((this.S.g.fish || 0) >= (b.lim ?? this.limit('fish'))) { b.why = 'Enough in store for now'; return; } b.note = ['Brown shrimp, small and sweet.', 'They stay out for two weeks.', 'White shrimp, the best of the year.', 'Oysters, because shrimp do not like it cold.'][sea]; this.gain('fish', [3.2, 4.0, 4.4, 2.6][sea] * k * (1 + (this.mod.x_fish || 0)), b); }
  off(b) { return b.mud > this.S.t && !this.def(b).home; }
  rest(b) { b.why = ''; b.note = 'It is full of mud and water.'; }
  show(id) { if (this.A.shows.find(s => s.id === id)?.flown && !(this.S.c.flown > 0)) return 'Nobody has come home from up there yet'; return super.show(id); }
  event1(k, day) { if (k === 'fire67' && this.S.given.fire) return; super.event1(k, day); }
  eventMore(e) {
    const S = this.S, sl = this.sl; if (e.sit !== undefined && !(e.sit < 2 && S.door[['count', 'movie'][e.sit]])) this.sitin(e.sit, 1); if (e.spc) S.given.spc = 1; if (e.open && e.quiet) { for (const k of e.open) if (!S.door[k]) { S.door[k] = +S.t.toFixed(2); this.count('doors'); } this.dirty = true; } else if (e.open) this.byLaw(e.open); if (e.storm && sl.wild) { S.storm = null; this.gale(true, e.storm, e.name, 3.95); } if (e.slant) { const i = S.ls.findIndex(o => o.slu); S.given.slant = 1; if (i >= 0) { S.ls[i].slu = 0; S.slI = i; this.ask('slant', 6); } } if (e.zone && !S.zone) this.ask('zone', 8); if (e.tall) S.given.tall = 1; if (e.sle && sl.ill) { S.sleU = S.t + 18; S.mq = Math.max(S.mq || 0, .5); } if (e.wire) this.wire0(); if (e.cold) S.coldU = S.t + e.cold; if (e.fear && sl.war) S.fear = Math.min(100, S.fear + e.fear); if (e.over) { S.given.over = 1; if (S.c.moon) this.count('intime'); } if (e.gain) S.m += Math.round(e.gain * clamp(S.pop / 1200, .2, 1.4)); this.dirty = true;
  }
  taxLines() { const l = this.sl.tax, o = l < 1 ? [['all', 'One share from everyone']] : [...(l < 3 ? [['homes', 'Homes']] : [['small', 'Shotgun and brick houses'], ['big', 'Ranch houses and better']]), ...(l < 2 ? [['trade', 'Work of every kind']] : [['suite', 'Offices, malls and oil'], ['chan', 'Factories, docks and breweries'], ['space', 'The space center and its suppliers'], ['wards', 'Bakeries, farms and kitchens'], ['subs', 'Dairies, cafeterias and schools']])]; if (l > 3) o.push(['guest', 'Tolls, on every trade']); return o; }
  jobDone(k, score) {
    const S = this.S, out = {}, q = clamp(score), y = 1 + this.dates() * .10, g = (p, v) => { S.gm[p] = Math.min(100, S.gm[p] + v); }; S.jobs[k] = this.turnNo; this.count('jobs'); this.count('j:' + k); if (k === 'poll6') { this.buff('poll6', { luck: .03 + .09 * q, ideas: .02 + .04 * q }, 16, 'Everybody at the consoles has slept'); g('space', 2 + 5 * q); if (S.fl) S.fl.cp = Math.min(1, S.fl.cp + .06 + .14 * q); } if (k === 'dock6') { this.buff('dock6', { luck: .03 + .08 * q, mood: .4 + .8 * q }, 16, 'Softer than an egg on a table'); g('space', 1 + 3 * q); if (S.fl) S.fl.tr = Math.min(1, S.fl.tr + .06 + .14 * q); }
    if (k === 'bronc6') { this.buff('bronc6', { mood: 1 + 1.8 * q, trade: .02 + .04 * q }, 14, 'Eight seconds'); g('suite', 1 + 4 * q); g('chan', 1 + 4 * q); } if (k === 'ear6') { S.ear = q > .45 ? 1 : S.ear || 0; this.buff('ear6', { lease: -.05 - .12 * q, mood: .3 + .5 * q }, 16, 'Somebody who can hear it'); g('suite', 2 + 4 * q); } const m = Math.round((26 * tried(q) + 84 * q) * y); S.m += m; out.$ = m; return out;
  }
}
// what hurricanes are called, year by year. Until now every one of them has been a woman
const NAMES = [['Abby', 'Cleo', 'Ethel', 'Florence'], ['Anna', 'Debbie', 'Inga', 'Jenny'], ['Alma', 'Becky', 'Celia', 'Ella'], ['Arlene', 'Cindy', 'Debra', 'Edith'], ['Brenda', 'Dora', 'Gladys', 'Hilda'], ['Anna', 'Carol', 'Elena', 'Debbie'], ['Alma', 'Celia', 'Faith', 'Greta'], ['Chloe', 'Doria', 'Fern', 'Heidi'], ['Abby', 'Candy', 'Dolly', 'Edna'], ['Blanche', 'Eve', 'Holly', 'Laurie']];
// how likely it is that there is oil under each piece of land, and how much
const UNDER = [[.60, 11], [.62, 13], [.52, 12], [.42, 34], [.24, 17], [.52, 9], [.56, 20], [.36, 13], [.52, 22], [.62, 36], [.66, 46], [.56, 62]];
D60.Game = D60Game; D60.purse = G => 38 + G.pop * .046; D60.walk = 9;
D60.begin = G => {
  const S = G.S, R = G.R; yard(G); const l = UNDER.map(([p, q]) => R() < p ? +(q * R.r(.6, 1.45)).toFixed(1) : 0); for (const [a, b, k] of [[0, 6, 2], [6, 12, 3]]) for (let t = 0; t < 40 && l.slice(a, b).filter(Boolean).length < k; t++) { const i = R.i(a, b - 1); if (!l[i]) l[i] = +(UNDER[i][1] * R.r(.6, 1.2)).toFixed(1); } S.ls = l.map(q => ({ q })); S.heat = WARM[0];
};
export { D60, ROUTES, SETS, COLOR, FLIGHTS, WARM, HEATS, LEASES, DAYS, DOORS };
