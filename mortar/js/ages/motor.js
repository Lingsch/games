// What the cities of cars have in common, from Los Angeles on, on top of city.js and hilly.js: freeways and their ramps, places to park, children who share desks, streets that are
// put up at once, gasoline from somewhere else, questions that have to be answered, rails that leave the land, and wrecks.
import { WATER } from '../land.js'; import { clamp, lerp } from '../util.js'; import { Hilly, N4, curve } from './hilly.js';
export { N4, curve }; export const YR = 96;
export class Motor extends Hilly {
  yield1() { return this.sl.money > 3 ? this.T.rich : super.yield1(); }
  dates() { return this.S.t / YR; }
  // ---- freeways run above everything that is low. Homes in the way are bought and torn down
  inFwy(i) { const b = this.occ[i] && this.byId.get(this.occ[i]); return b && b.k === 'home' ? b : null; }
  netWhy(k, i) { if (k !== 'fwy') return super.netWhy(k, i); if (this.nets.fwy[i]) return 'The freeway is here already'; if (this.occ[i] && !this.inFwy(i)) return 'A building is in the way, and it is too large to buy'; const l = this.lvl[i]; return this.beside(i, j => this.nets.fwy[j] && Math.abs(this.lvl[j] - l) > 2) ? 'It is too steep here for a freeway' : ''; }
  // what one square costs, with the home that has to go. `fwyK` is less than 1 when somebody else pays for a part of it
  fwyK() { return 1; }
  netCost(k, i, f, wet) { const c = super.netCost(k, i, f, k === 'fwy' && this.riv?.[i] ? 0 : wet); if (k === 'fwy') { const b = this.inFwy(i), q = this.fwyK(); if (q !== 1) c.m = Math.round(c.m * q); if (b) c.m += this.buyout(b); } return c; }
  buyout(b) { return Math.round((14 + (b.done < 1 ? 0 : this.hdef(b).m * .7 + (b.occ || 0) * 3.4)) * this.mk()); }
  // somebody's home was in the way. `gone` says who will not forget it
  gone() {}
  tool(k, x, y, on) { const S = this.S, i = y * this.n + x, b = on && k === 'fwy' ? this.inFwy(i) : null, q = b ? this.buyout(b) : 0, r = super.tool(k, x, y, on); if (r) return r; this.boughtM = q; if (k === 'fwy') { S.c.fwysq = Math.max(S.c.fwysq || 0, S.fwy.length); if (b) { const o = Math.round(b.occ || 0); this.remove(b.id, true); this.count('bought'); S.boughtN = (S.boughtN || 0) + o; this.gone(b); } } return ''; }
  // rails that leave your land go on to the edge of the map, with one bend at most, and never out into the ocean if there is another way
  outward(i) {
    const S = this.S, n = this.n, L = this.L; S.rsrc ||= []; let best = null; const go = (l, x, y, a, b, v) => { for (let k = 0; k < n; k++) { x += a; y += b; if (!this.inb(x, y)) return v; const j = y * n + x; if (this.occ[j]) return 1e9; l.push(j); v += L.t[j] === WATER ? this.riv?.[j] ? 3 : 14 : this.owned(x, y) ? 5 : 1; if (best && v > best.v) return 1e9; } return v; };
    for (const [a, b] of N4) { let x = i % n, y = i / n | 0, v = this.inb(x + a, y + b) && this.owned(x + a, y + b) ? 60 : 0; const head = []; for (let k = 0; k < n; k++) { for (const [c, d] of k ? [[b, a], [-b, -a]] : [[a, b]]) { const l = [...head], w = go(l, x, y, c, d, v + (k ? 6 : 0)); if (w < 1e8 && (!best || w < best.v)) best = { v: w, l }; } x += a; y += b; if (!this.inb(x, y)) break; const j = y * n + x; if (this.occ[j]) break; head.push(j); v += L.t[j] === WATER ? this.riv?.[j] ? 3 : 14 : this.owned(x, y) ? 5 : 1; if (best && v > best.v) break; } }
    let l = i; for (const j of best?.l || []) { this.scrub(j); if (!this.rail[j]) { this.rail[j] = 1; S.rail.push(j); } l = j; this.on('line', { x: j % n, y: j / n | 0 }); } S.rsrc.push(l);
  }
  can(k, x, y, r = 0, self = 0) {
    const d = this.A.b[k]; if (d?.macro) return this.canRow(k, x, y, r); const why = super.can(k, x, y, r, self); if (why || !d || d.clear || d.path || d.tool) return why; if (this.tiles({ k, x, y, r }).some(i => this.nets.fwy[i])) return 'The freeway runs here'; return k === 'ramp' && !this.beside(y * this.n + x, i => this.path[i]) ? 'A street has to lead to it' : '';
  }
  // ---- ten houses at once: five on each side of a new street
  rows(x, y, r) { const [w, h] = this.size(this.A.rowK || 'tract', r), l = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const side = w > h ? j : i; l.push([x + i, y + j, side === 1 ? -1 : w > h ? (side ? 3 : 1) : (side ? 2 : 0)]); } return l; }
  canRow(k, x, y, r) { let lo = 9, hi = 0; for (const [X, Y, s] of this.rows(x, y, r)) { if (s < 0 && this.inb(X, Y) && this.path[Y * this.n + X]) continue; const i = Y * this.n + X, w = s < 0 ? super.can('path', X, Y) : super.can('home', X, Y, 0) || (this.nets.fwy[i] ? 'The freeway runs here' : ''); if (w) return w; lo = Math.min(lo, this.lvl[i]); hi = Math.max(hi, this.lvl[i]); } return hi - lo > 1 ? 'The ground is too steep here' : ''; }
  putRow(l) { for (const [X, Y, s] of l) if (s < 0 && !this.path[Y * this.n + X]) this.setPath(X, Y, true); let n = 0; for (const [X, Y, s] of l) if (s >= 0) { const b = this.raw('home', X, Y, s); b.lv = 1; b.row = 1; b.done = .02 + .3 * this.R(); this.level(b); this.on('built', b); n++; } this.S.c.built = (this.S.c.built || 0) + n; this.count('b:home', n); this.count('tracts'); this.dirty = true; return n; }
  build(k, x, y, r = 3) {
    const d = this.A.b[k]; if (d?.macro) { const why = this.open(k) || this.canRow(k, x, y, r); if (why) return { why }; const c = this.bcost(k); if (!this.afford(c)) return { why: 'Not enough ' + this.lack(c).join(' and ') }; this.pay(c); const l = this.rows(x, y, r); this.putRow(l); const q = l.find(p => p[2] >= 0); return { b: this.byId.get(this.occ[q[1] * this.n + q[0]]) }; }
    if (!d?.as) return super.build(k, x, y, r); const why = this.open(k) || this.can(k, x, y, r); if (why) return { why }; const c = this.bcost(k); if (!this.afford(c)) return { why: 'Not enough ' + this.lack(c).join(' and ') }; this.pay(c); const b = this.raw('home', x, y, r); b.md = d.as; b.lv = 1; this.level(b); this.S.c.built = (this.S.c.built || 0) + 1; this.count('b:home'); this.count(d.cnt); this.on('built', b); return { b };
  }
  homeK() { return 1 + (this.mod.homec || 0); }
  bcost(k) { const c = super.bcost(k), d = this.A.b[k], q = d?.home || d?.as || d?.macro ? this.homeK() : 1; if (q !== 1) { c.m = Math.round(c.m * q); for (const g in c.g) c.g[g] = Math.max(1, Math.round(c.g[g] * q)); } return c; }
  nextUp(b) { if (b.md) return null; const u = super.nextUp(b); if (u?.cost && this.def(b).home) { const q = this.homeK(); u.cost.m = Math.round(u.cost.m * q); for (const g in u.cost.g) u.cost.g[g] = Math.max(1, Math.round(u.cost.g[g] * q)); } return u; }
  // nobody wants to live right beside a freeway
  valMore2(V) { const n = this.n, F = this.nets.fwy; for (const i of this.S.fwy) { const x = i % n, y = i / n | 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = Math.hypot(a, b); if (d > 2.3 || !this.inb(x + a, y + b)) continue; V[(y + b) * n + x + a] -= d < 1.2 ? .030 : .010; } } }
  // ---- who gets where. A ramp without a street, or alone on its freeway, goes nowhere
  reach() { const S = this.S; for (const b of S.b) { const d = this.def(b); if (b.done < 1 || d.wk) continue; if (d.tube) b.w = this.rimOf(b).some(i => this.path[i]) ? 1 : 0; else if (d.lot || d.fix && d.keep) b.w = 1; } super.reach(); this.fwyLoad(); }
  fwyLoad() { const cnt = {}, use = {}, R = []; for (const b of this.S.b) if (this.def(b).tube && b.on && b.w) { cnt[b.ln] = (cnt[b.ln] || 0) + 1; R.push([...this.mid(b), this.radius(b) + .4, b.ln, b]); b.us = 0; } let n = 0; for (const h of this.homes()) { h.fj = 0; h.fl = -1; if (!h.st) continue; const [x, y] = this.mid(h), q = R.filter(r => Math.hypot(r[0] - x, r[1] - y) <= r[2]).sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0]; if (!q) continue; const c = (h.occ || 0) * this.carShare(h); h.fl = q[3]; q[4].us += c; use[q[3]] = (use[q[3]] || 0) + c; n += c; } this.fwyN = n; this.fwyJ = {}; let a = 0; for (const l in cnt) { const k = (use[l] || 0) / (cnt[l] * this.T.fcap * (1 + (this.mod?.flow || 0) * .6)); this.fwyJ[l] = k; a += clamp(k - .8, 0, 1) * (use[l] || 0); } this.fwyA = n ? a / n : 0; for (const h of this.homes()) if (h.fl >= 0) h.fj = clamp((this.fwyJ[h.fl] || 0) - .8, 0, 1); }
  // how much of the traffic a home with a ramp still leaves on the streets
  stK(b) { return lerp(.34, .80, b.fj || 0); }
  // a street that does not lead to where the work is does not help anybody who drives
  traffic() {
    super.traffic(); const L = this.label(this.path), c = {}, at = (b, r) => { const [x, y] = this.mid(b), i = this.nearPath(x, y, r); return i < 0 ? -1 : L[i]; }; for (const b of this.S.b) { const d = this.def(b); if (!d.wk || b.done < 1 || !b.w) continue; const l = at(b, 3); if (l >= 0) c[l] = (c[l] || 0) + b.w; } const main = +(Object.entries(c).sort((p, q) => q[1] - p[1])[0]?.[0] ?? -1); let n = 0;
    for (const h of this.homes()) { h.cut = main >= 0 && !h.st && at(h, 3) !== main ? 1 : 0; if (h.cut) { h.jm = Math.max(h.jm || 0, .5 * this.carShare(h)); n++; } if (h.fj) h.jm = clamp(Math.max(h.jm || 0, h.fj * .8)); } this.cutN = n;
  }
  servedMore(hs) { let nf = 0; for (const b of hs) { const [x, y] = this.mid(b); b.has.gas = this.inR('gas', x, y) || this.inR('cars', x, y); b.has.ride = !!(b.st || b.yd); b.nf = this.byFwy(b) ? 1 : 0; nf += b.nf; this.near1?.(b); } this.beside5 = nf; this.schools(); this.parking(); this.grid(); }
  byFwy(b) { const n = this.n, x = b.x, y = b.y; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if ((a || c) && this.inb(x + a, y + c) && this.nets.fwy[(y + c) * n + x + a]) return true; return false; }
  carShare(b) { return Math.min(1, super.carShare(b) * (b.has?.gas ? 1.12 : .9)); }
  // children, and how many of them have to share a desk
  schools() { let c = 0; for (const b of this.S.b) if (b.k === 'school' && b.done >= 1 && b.w) c += 96 * Math.min(1, b.w / this.def(b).wk); c *= 1 + (this.mod.schoolk || 0); this.kids = this.S.pop * .21; this.desks = c; this.shifts = !c ? 0 : this.kids <= c ? 1 : this.kids <= c * 2 ? 2 : 3; }
  // ---- a place for the car. Every lot shares its spaces among the buildings around it
  wantsLot(b, d) { return d.w0lot ?? ((d.fn === 'office' ? d.wk * .62 : 0) + (d.serve === 'shop' ? 70 : 0) + (d.seats && !d.outdoor ? d.seats * .26 : 0) + (d.lotw || 0)); }
  parking() {
    const S = this.S, L = [], N = [], car = this.cars1 = clamp(this.homes().reduce((a, b) => a + (b.occ || 0) * this.carShare(b), 0) / Math.max(1, S.pop)); for (const b of S.b) { if (b.done < 1) continue; const d = this.def(b), q = this.wantsLot(b, d); b.pk = 1; if (d.lot) L.push([b, ...this.mid(b), d.lot * (1 + (this.mod?.parkk || 0)), q]); if (q) N.push([b, ...this.mid(b), Math.max(0, q * car * 1.5 - (d.lot || 0) * (1 + (this.mod?.parkk || 0)) - 3), 0]); }
    for (const l of L) { let left = l[3] - Math.min(l[3], l[4] * car * 1.5); const near = N.filter(q => q[0] !== l[0] && q[3] - q[4] > .1).map(q => [q, Math.hypot(q[1] - l[1], q[2] - l[2])]).filter(q => q[1] < 6.6).sort((p, q) => p[1] - q[1]); l[0].use = l[3] - left; for (const [q] of near) { const k = Math.min(left, q[3] - q[4]); q[4] += k; left -= k; l[0].use += k; if (left < .1) break; } } let a = 0, w = 0; for (const [b, , , need, got] of N) { b.pk = need > .5 ? clamp(got / need) : 1; const k = this.def(b).wk || 1; a += b.pk * k; w += k; } this.parkA = w ? a / w : 1;
  }
  office(b, D, k, d) { super.office(b, D, k * (.72 + .28 * (b.pk ?? 1)), d); if ((b.pk ?? 1) < .5) b.why ||= this.W.nopark; }
  eff(b, d) { let e = super.eff(b, d); if (b.mud > this.S.t) e *= .4; if (d.serve === 'shop') e *= .75 + .25 * (b.pk ?? 1); return e; }
  // ---- questions that have to be answered. Whoever does not answer gets the last answer
  ask(k, days = 8) { const S = this.S; if (S.cards[k]) return; S.cards[k] = { u: S.t + days }; if (this.W[k]) this.log(this.W[k], 'news'); this.on('card50', k); }
  cardsDay() { const S = this.S; for (const k in S.cards) if (S.t > S.cards[k].u) this.cardDo(k, this.A.last?.[k] ?? 0, true); }
  cardCost() { return 0; }
  wrecks() { const S = this.S; if (!this.sl.strife || this.cars < 40 || S.t - (S.wreckT || -99) < 40) return; if (this.R() < this.cars * .00005 * (1 + 2 * (this.jamAvg || 0)) * this.st1('strife') * Math.max(.2, 1 + (this.mod.crash || 0))) { const n = this.R() < .7 ? 1 : 2; S.wreckT = S.t; S.pop -= n; this.dead(n); this.count('wrecks', n); this.log(this.W.wreck(n), 'bad'); } }
  // ---- gasoline comes from somewhere else until there is a refinery, and then it costs more
  fillUp(d) { const S = this.S; if (!this.S.b.some(b => b.k === 'gasst' && b.done >= 1)) return; const need = (this.needs1?.gas || 0) * 3; if ((S.g.gas || 0) >= need || S.m < 25) return; const q = Math.min(need - (S.g.gas || 0), (this.needs1?.gas || 0) * 2.4 * d + .02), c = q * .44 * this.mk(); if (S.m < c + 10) return; S.m -= c; S.g.gas = (S.g.gas || 0) + q; this.gasBuy = lerp(this.gasBuy || 0, c / Math.max(1e-4, d), .1); }
  berths() { return 2.4 + this.S.pop / 170 + Math.max(0, this.mod.trade || 0) * 3; }
  dues(d) { const S = this.S, P = [...this.built('pier'), ...this.built('freight')], n = P.reduce((a, b) => a + (b.w || 0) / this.def(b).wk * (b.k === 'freight' ? 1.7 : 1), 0), q = !n ? 0 : Math.min(1, this.berths() / n) * this.T.dock * this.yield1(); let m = 0; for (const b of P) { const e = q * (b.w || 0) / this.def(b).wk * (b.k === 'freight' ? 1.7 : 1); b.earn = lerp(b.earn || 0, e, Math.min(1, d * 1.4)); m += e; } S.m += m * d; this.due1 = m; this.dueN = n; }
  // a shop without goods earns only half, and a motel beside a ramp earns more
  earnK(b, K) { if (K >= 0) return 1; const d = this.def(b), S = this.S; let q = 1; if (d.use) for (const g in d.use) if (this.avail(g) && (S.g[g] || 0) < 1 && (S.short?.[g] ?? 0) > .3) q = .5; if (b.k === 'motel' && this.rampNear(b)) q *= 1.5; return q; }
  rampNear(b) { const [x, y] = this.mid(b); return this.S.b.some(r => r.k === 'ramp' && r.on && r.done >= 1 && Math.hypot(this.mid(r)[0] - x, this.mid(r)[1] - y) < 4.6); }
  // nobody pays for a ride on the freeway
  fareK() { return [0, 1]; }
  // for a while everybody wants the same thing
  price(id, k, buy) { return super.price(id, k, buy) * (!buy && this.S.fashion?.g === k ? 1.9 : 1); }
  onWork() { this.dirty = true; }
  // a substation only hands on what a power station gives it
  onNow(b, d, on) { if (d.serve !== 'power') return on; const any = this.S.b.some(q => this.def(q).pw && q.done >= 1 && q.w); if (!d.pw && on && !any) b.why = 'There is no power station yet'; return super.onNow(b, d, on) && any; }
  lawSlots() { return 1 + Math.min(5, Math.floor(this.S.pop / 520)) + (this.mod.slots || 0); }
}
// a street from the first crossing to a place: with one bend if that is possible, and around whatever stands in the way
const street = (G, tx, ty) => {
  const c = G.L.start, n = G.n, A = [], free = (x, y) => G.inb(x, y) && (G.path[y * n + x] || !G.can('path', x, y)); for (let d = -3; d <= 3; d++) for (const [x, y] of [[c.x - 1, c.y + d], [c.x + d, c.y - 1]]) if (G.path[y * n + x]) A.push([x, y]); let best = null; const L = (x, y, o) => { const l = [], go = (X, Y) => { l.push([X, Y]); return free(X, Y); }; let X = x, Y = y; for (const k of o ? [0, 1] : [1, 0]) while (k ? Y !== ty : X !== tx) { if (k) Y += Math.sign(ty - Y); else X += Math.sign(tx - X); if (!go(X, Y)) return; } if (!best || l.length < best.length) best = l; };
  for (const [x, y] of A) { L(x, y, 0); L(x, y, 1); } if (!best) { const from = new Map(A.map(([x, y]) => [y * n + x, -1])), q = [...from.keys()]; for (let k = 0; k < q.length && !best; k++) { const i = q[k], x = i % n, y = i / n | 0; if (x === tx && y === ty) { best = []; for (let j = i; j >= 0; j = from.get(j)) best.unshift([j % n, j / n | 0]); break; } for (const [a, b] of N4) { const j = (y + b) * n + x + a; if (!from.has(j) && free(x + a, y + b)) { from.set(j, i); q.push(j); } } } } for (const [x, y] of best || []) G.setPath(x, y, true);
};
// a freight yard is there already. Its tracks come in from the edge of the land, and a street leads up to it
export const yard = G => {
  const c = G.L.start, S = G.S, n = G.n; for (let d = -3; d <= 3; d++) { G.setPath(c.x - 1, c.y + d, true); G.setPath(c.x + d, c.y - 1, true); } const ok = (x, y) => G.inb(x, y) && G.owned(x, y) && G.L.t[y * n + x] !== WATER && !G.occ[y * n + x]; let best = null;
  // the yard lies along the rails, which run straight to the nearest edge
  for (let y = c.y - 13; y <= c.y + 13; y++) { if (Math.abs(y - c.y) < 6) continue; for (let x = c.x - 9; x <= c.x + 5; x++) { let good = true; for (let i = 0; i < 4 && good; i++) for (let j = 0; j < 3; j++) if (!ok(x + i, y + j) || G.lvl[(y + j) * n + x + i] !== G.lvl[y * n + x]) { good = false; break; } if (!good) continue; for (const s of [1, -1]) { let k = s > 0 ? x + 3 : x, m = 0, up = 0; while (ok(k, y) && m < 60) { const a = G.lvl[y * n + k], b = G.lvl[y * n + clamp(k + s, 0, n - 1)]; if (Math.abs(a - b)) up++; k += s; m++; } if (m > 59 || G.inb(k, y) && G.owned(k, y)) continue; const v = m + up * 6 + Math.abs(Math.abs(y - c.y) - 8) * 2 + Math.abs(x + 2 - c.x); if (!best || v < best.v) best = { v, x, y, s, m }; } } }
  if (best) { const { x, y, s, m } = best, x0 = s > 0 ? x : x + 3, l = []; for (let k = 0; k < m + 3; k++) { const X = x0 + s * k; if (G.inb(X, y) && G.owned(X, y)) l.push(X); } for (const X of l.reverse()) { const i = y * n + X; G.scrub(i); G.rail[i] = 1; S.rail.push(i); if (G.border(i) && !S.rsrc.length) G.outward(i); } G.flow('rail'); const b = G.raw('freight', x, y + 1, 1), [w, h] = G.size('freight', 1); if (w !== 4) { G.mark(b, 0); b.r = 1; G.mark(b, b.id); } let r = 0; for (const q of [1, 3, 0, 2]) { const [a] = G.size('freight', q); if (a !== 4) continue; G.mark(b, 0); b.r = q; G.mark(b, b.id); if (G.touching('freight', x, y + 1, q) >= 3) { r = q; break; } } b.done = 1; b.cg = 'oil'; const ty = y > c.y ? y - 1 : y + 3; street(G, x + 1, ty); if (y > c.y) { for (const q of [1, 0, -1]) G.setPath(x + q, y - 1, true); G.setPath(x - 1, y, true); } } S.c.paths = 0;
};
