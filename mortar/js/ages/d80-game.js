// The 1980s' own rules, on top of motor.js: land that costs more every morning, a bank that lends money on it and wants it back, lots that one buys and sells, trains that are measured in seconds,
// things that are invented, grow old and are sold abroad, when one goes home, ground that shakes, old houses of wood, and an island that is made of trash.
import { WATER, GRASS } from '../land.js'; import { clamp, lerp, tried } from '../util.js'; import { Motor, N4, YR, curve, yard } from './motor.js';
import { D80, CREEDS, ROUTES, SETS, TAPE, YEN, RATE, LAND, LEND, BANKER, TABLES, LASTS, HOURS, THINGS8, SELL, LOTS, at } from './d80.js';
const WANT = ['gas', 'beer', 'clothes', 'milk', 'meat', 'bread', 'grain', 'toys', 'gadg', 'books', 'coffee', 'cars', 'fish', 'tuna', 'timber'], GK = ['tenants', 'shops', 'makers', 'unions', 'banks'];
// the highest temperature of the day, month by month from March on
const WARM8 = [55, 65, 73, 78, 84, 88, 80, 71, 62, 53, 50, 51];
D80.creeds = CREEDS; D80.last = { shark: 1, melon: 1 }; D80.nets = { rail: 'rail', fwy: 'fwy', ave: 'avn', el: 'ele' };
export const TUNE = D80.tune = { pull: [2.05, 1.50, 1.05, .52, .28], strain: [7, 9, 11, 14, 18.5], tax: [-.20, -.09, .03, .50, 1.05], stop: [3000, 1400], fare: .6, big: 2400, good: .50, fine: .82, office: .42, cap: 46, heat: .034, climb: 0, dock: 2.4, rich: .95, fcap: 95, svc: .095, tour: .26, land: 14, sqm: 2.4, tcap: 40, trn: 1.0, exp: .18, out: 3.2, lab: 1.5, sq: 15, offl: .07 };
// a station that is still being dug is not one
const HUB0 = { ...D80.b.hub8, tube: 0 };
export class D80Game extends Motor {
  // whoever rides pays for it, and that is a good part of what the city lives on
  fareK() { return [this.T.fare, 1]; }
  // land that was made out of trash is land from then on
  ground0() { for (const i of this.S.isl8 ||= []) { this.L.t[i] = GRASS; this.L.tree[i] = 0; this.L.item[i] = 0; } super.ground0(); }
  ground1() { const n = this.n, c = this.L.start; this.keep = new Set(this.L.keep || []); this.topL = Math.max(...this.lvl); this.made = new Set(this.S.isl8); const K = this.mid0 = new Float32Array(n * n); for (let i = 0; i < n * n; i++) K[i] = clamp(1 - Math.hypot(i % n - c.x, (i / n | 0) - c.y) / (n * .36)); }
  // one likes to look at the bay. A canal between two walls of concrete is something else
  sea0(i) { return this.L.t[i] === WATER && !(this.L.rset ||= new Set(this.L.river || [])).has(i); }
  def(b) { return b.k === 'hub8' && this.S.works.hub8 !== 'done' ? HUB0 : super.def(b); }
  spot(b) { const [x, y] = this.mid(b), n = this.n; return clamp(Math.floor(y), 0, n - 1) * n + clamp(Math.floor(x), 0, n - 1); }
  deep(k, x, y, r) { const [w, h] = this.size(k, r), [dx, dy] = [[-1, 0], [0, -1], [1, 0], [0, 1]][r], n = this.n; let q = 0; for (let i = 0; i < (dx ? h : w); i++) { const a = x + (dx > 0 ? w : dx < 0 ? -1 : i), b = y + (dy > 0 ? h : dy < 0 ? -1 : i); if (this.inb(a, b) && this.sea0(b * n + a)) q++; } return q; }
  can(k, x, y, r = 0, self = 0) {
    const d = this.A.b[k], why = super.can(k, x, y, r, self); if (why || !d) return why; if (this.keep.size && (d.tool ? this.keep.has(y * this.n + x) : this.tiles({ k, x, y, r }).some(i => this.keep.has(i)))) return 'This garden is not for sale, and there is nobody whom one could ask'; if (d.clear || d.path || d.tool) return why; if (d.newl) { const T = this.tiles({ k, x, y, r }); let q = 0; for (const i of T) if (this.made.has(i)) q++; if (q < T.length * .55) return `It has to stand on land that was made of trash. ${q ? `${q} of its ${T.length} squares do, and ${Math.ceil(T.length * .55)} are enough` : 'Build the place where the trucks tip, and wait'}`; }
    return d.quay && !d.fill && this.deep(k, x, y, r) < d.along ? 'No ship gets this far. It has to lie at the bay' : '';
  }
  // whoever builds buys the land first, and that costs more every year. A home needs less of it than it looks
  bcost(k) { const c = super.bcost(k), d = this.A.b[k] || {}; if (d.tool || d.path || d.clear || !(d.w || d.home || d.as)) return c; c.m += Math.round((d.w || 1) * (d.h || 1) * this.T.sqm * this.landK() * this.mk() * (d.home || d.as || d.macro ? .7 : d.cat === 'beauty' ? .5 : 1)); return c; }
  // ---- what a square of land costs. Far out hardly anything of it is noticed, and in the best places more than all of it
  landK(y = this.dates()) { return curve(LAND, y); }
  cen(v) { return clamp(1.5 * (v - .22), .06, 1.25); }
  price8(v) { return 1 + (this.landK() - 1) * this.cen(v); }
  pays(b) { return (this.hdef(b).pay || 9) + (this.mod?.pay8 || 0); }
  dear(b) { return Math.max(0, this.price8(b.val ?? .4) - this.pays(b)); }
  rising(y = this.dates()) { return this.landK(y + .04) >= this.landK(y) - 1e-4; }
  landV() { return Math.round(this.landK() * this.S.pop ** .75 * this.T.land + this.lotsV()); }
  lendK() { return clamp(curve(LEND, this.dates()) + (this.mod?.lend || 0), .05, .9); }
  limit8() { return Math.floor(this.landV() * this.lendK() / 10) * 10; }
  maxLoan() { return this.limit8(); }
  rate8() { return (curve(RATE, this.dates()) + (this.built('bank').some(b => b.w) ? 1.2 : 2)) / 100; }
  interest() { return this.S.loan * this.rate8() / 16; }
  room8() { return Math.max(0, this.limit8() - this.S.loan); }
  sizes8() { const r = this.room8(), f = v => v < 200 ? Math.floor(v / 10) * 10 : Math.floor(v / 50) * 50; return [...new Set([.25, .5, 1].map(k => f(r * k)))].filter(v => v >= 20); }
  borrow(q) { const S = this.S; if (q > this.room8() + .5) return 'The bank will not lend you more than that'; S.loan += q; S.m += q; this.count('loan8'); S.gm.banks = Math.min(100, S.gm.banks + 2); this.log(this.W.lent(q + ' million yen'), 'news'); this.on('bank8', 'lent'); return ''; }
  repay(q) { const S = this.S; q = Math.min(Math.ceil(q), Math.ceil(S.loan)); if (q <= 0) return ''; if (S.m < q) return 'Not enough ' + this.moneyN; S.m -= q; S.loan = Math.max(0, S.loan - q); if (S.loan < .5) { S.loan = 0; this.count('free8'); this.log(this.W.free8, 'good'); } this.on('bank8', 'paid'); return ''; }
  bankDay() {
    const S = this.S, y = this.dates(), over = this.over8 = Math.max(0, S.loan - this.limit8()); if (over > 10) { if (!S.call8) { S.call8 = Math.max(1, S.t); S.due8 = 0; this.log(this.W.call8, 'bad'); this.on('bank8', 'call'); } const q = Math.max(4, over * .020), p = Math.min(q, Math.max(0, S.m)); this.call1 = q; S.m -= p; S.loan = Math.max(0, S.loan - p); S.due8 = p < q * .8 ? (S.due8 || 0) + 1 : Math.max(0, (S.due8 || 0) - .5); if (S.due8 > 8) { S.due8 = 2; this.seize(); } } else { this.call1 = 0; if (S.call8 && !over) { S.call8 = 0; S.due8 = 0; if (S.loan) this.log(this.W.calm8, 'good'); this.on('bank8', 'calm'); } }
    if (!S.given.peak && y > at(1990, 9, 20)) { S.given.peak = 1; if (S.evd.peak90 === undefined) this.log(this.W.peak8, 'news'); } if (!S.given.burst && y > at(1991, 9, 1)) { S.given.burst = 1; if (S.evd.burst91 === undefined) this.log(this.W.burst8, 'bad'); } if (!S.given.half && y > at(1987, 10, 1) && y < 6) { S.given.half = 1; this.log(this.W.yen82, 'news'); }
  }
  // whoever cannot pay loses a building, and the bank does not begin with the smallest one
  seize() { const S = this.S, l = S.b.filter(b => { const d = this.def(b); return b.done >= 1 && !d.stages && !d.serve && (d.m || 0) > 90 && (d.fn === 'office' || d.cat === 'night' || d.cat === 'trade'); }).sort((a, b) => this.def(b).m - this.def(a).m); let b = l[0]; if (!b) b = this.homes().filter(b => b.lv > 2).sort((a, b) => b.lv - a.lv)[0]; if (!b) return; const d = this.def(b), v = Math.round((d.home ? this.hdef(b).m : d.m) * .8 * this.mk()); S.loan = Math.max(0, S.loan - v); this.count('took8'); this.log(this.W.took8(d.home ? this.hdef(b).n.toLowerCase() : d.n.toLowerCase()), 'bad'); this.remove(b.id, true); this.on('bank8', 'took'); }
  // ---- lots. Three are on offer, up to six are yours, and what they are worth goes along with everything else
  lotP(o) { return Math.max(1, Math.round(o.v * this.landK() / o.k * (o.w || 1))); }
  lotsV() { return (this.S.lot8 || []).reduce((s, o) => s + this.lotP(o), 0); }
  offer8() { const S = this.S, R = this.R, k = R.pick(LOTS.map((_, i) => i).filter(i => ![...S.off8, ...S.lot8].some(o => o.i === i))), L = LOTS[k]; S.off8.push({ i: k, v: Math.round((34 + S.pop * .10) * L[1] ** .8 * L[2] * R.r(.86, 1.16) * this.landK()), k: this.landK(), w: 1, u: Math.round(S.t) + R.i(20, 44) }); }
  lotsDay(day) {
    const S = this.S, R = this.R, up = this.rising(); S.off8 = S.off8.filter(o => o.u > S.t); if (S.pop > 60 && S.off8.length < 3 && day >= S.offT) { this.offer8(); S.offT = day + R.i(3, 9); this.on('lots8'); } if (day % 6 === 0) for (const o of S.lot8) o.w = +clamp((o.w || 1) * (up ? R.r(.972, 1.034) : R.r(.945, 1.012)), .55, 1.6).toFixed(4); if (this.mod.lotk) S.m -= this.lotsV() * .0004;
    // when nobody buys any more, one puts it into the window and waits
    for (const o of [...S.lot8]) if (o.s && S.t >= o.s) { const q = Math.round(this.lotP(o) * .9); this.gone8(o, q); }
  }
  buyLot(i) { const S = this.S, o = S.off8[i]; if (!o) return ''; if (S.lot8.length > 5) return 'Six lots are enough, says your deputy'; const c = this.lotP(o); if (S.m < c) return 'Not enough ' + this.moneyN; S.m -= c; S.off8.splice(i, 1); S.lot8.push({ i: o.i, v: c, k: this.landK(), w: 1, p: c, t: Math.round(S.t) }); this.count('lots8'); this.log(this.W.bought8(LOTS[o.i][0].toLowerCase(), c + ' million yen'), 'news'); this.on('bank8', 'lot'); return ''; }
  sellLot(i) { const S = this.S, o = S.lot8[i]; if (!o) return ''; if (o.s) return this.W.nobuy8; if (!this.rising()) { o.s = S.t + this.R.r(6, 16); this.on('lots8'); return ''; } this.gone8(o, Math.round(this.lotP(o) * .97)); return ''; }
  gone8(o, q) { const S = this.S; S.m += q; S.lot8 = S.lot8.filter(p => p !== o); this.count('sold8'); S.c.lotM = (S.c.lotM || 0) + q - o.p; if (q >= o.p * 2) this.count('lotx2'); this.log(this.W.sold8(LOTS[o.i][0].toLowerCase(), q + ' million yen', q >= o.p), q >= o.p ? 'good' : 'bad'); this.on('bank8', 'sold'); }
  // ---- trains. How full they are, how late they are, and how many days it has been going well
  radius(b) { const r = super.radius(b); return b.k === 'elst' ? r + (b.bk ? 2 : 0) : r; }
  reach() { const B = this.S.b.filter(b => this.def(b).bike && b.done >= 1).map(b => this.mid(b)); for (const b of this.S.b) if (b.k === 'elst') { const [x, y] = this.mid(b); b.bk = B.some(q => Math.hypot(q[0] - x, q[1] - y) < 3.2) ? 1 : 0; } super.reach(); this.load8(); }
  // only ramps have to do with cars
  fwyLoad() { const cnt = {}, use = {}, R = []; for (const b of this.S.b) if (b.k === 'ramp' && b.on && b.w && b.done >= 1) { cnt[b.ln] = (cnt[b.ln] || 0) + 1; R.push([...this.mid(b), this.radius(b) + .4, b.ln, b]); b.us = 0; } for (const h of this.homes()) { h.fj = 0; h.fl = -1; if (!h.st || !R.length) continue; const [x, y] = this.mid(h), q = R.filter(r => Math.hypot(r[0] - x, r[1] - y) <= r[2]).sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0]; if (!q) continue; const c = (h.occ || 0) * this.carShare(h); h.fl = q[3]; q[4].us += c; use[q[3]] = (use[q[3]] || 0) + c; } this.fwyJ = {}; for (const l in cnt) this.fwyJ[l] = (use[l] || 0) / (cnt[l] * this.T.fcap * (1 + (this.mod?.flow || 0) * .6)); for (const h of this.homes()) if (h.fl >= 0) h.fj = clamp((this.fwyJ[h.fl] || 0) - .8, 0, 1); }
  stops() { return this.S.b.filter(b => { const d = this.def(b); return d.tube && d.side === 'el' && b.on && b.w && b.done >= 1; }); }
  load8() {
    const L = this.ln8 = {}, T = TABLES[this.S.tab8]; let n = 0; for (const b of this.stops()) { const [x, y] = this.mid(b), o = L[b.ln] ||= { n: 0, p: 0, j: 0, q: [] }, k = b.k === 'hub8' ? 6 : 1; o.n += k; n += k; o.q.push([x, y, this.radius(b) + .4, b]); b.us8 = 0; } this.nst8 = n; const near = (x, y) => { let best = null; for (const l in L) for (const q of L[l].q) { const d = Math.hypot(q[0] - x, q[1] - y); if (d <= q[2] && (!best || d < best[0])) best = [d, l, q[3]]; } return best; };
    for (const h of this.homes()) { h.l8 = -1; if (!n) continue; const [x, y] = this.mid(h), q = near(x, y); if (!q) continue; const c = (h.occ || 0) * .52 * (1 - .45 * this.carShare(h)); L[q[1]].p += c; q[2].us8 += c; h.l8 = +q[1]; } if (n) for (const w of this.WP || []) { if (!w[6]) continue; const q = near(w[1], w[2]); if (q) L[q[1]].j += w[3]; }
    let r = 0, a = 0, m = 0; for (const l in L) { const o = L[l]; o.r = Math.min(o.p, o.j * 1.15); o.c = o.n * this.T.tcap * T[2] * (1 + (this.mod?.pack8 || 0)); o.l = o.r / Math.max(1, o.c); r += o.r; a += o.r * o.l; m = Math.max(m, o.l); } this.rid8 = r; this.full8 = r ? a / r : 0; this.fulM8 = m; for (const h of this.homes()) h.ld8 = h.l8 >= 0 ? L[h.l8].l : 0;
  }
  trainOn() { return (this.nst8 || 0) > 1 && this.rid8 > 0; }
  yards() { return Math.min(2, this.S.b.reduce((s, b) => s + (this.def(b).yard && b.done >= 1 && b.w && b.on !== false ? 1 : 0), 0)); }
  // seconds, and where they come from
  lateBy() {
    const S = this.S, L = this.full8 || 0, l = [[TABLES[S.tab8][0], TABLES[S.tab8][4]], [LASTS[S.lst8][0], LASTS[S.lst8][3]]]; if (L > 1.5) l.push(['Doors that do not close', 26 * (L - 1.5) ** 1.25]); if (S.snowU > S.t) l.push(['Snow', 60]); if (S.typU > S.t) l.push(['A typhoon', 90]); if (S.qkU > S.t) l.push(['The tracks are being looked at', 60]); if (this.rainy()) l.push(['Umbrellas', 3]); if (this.power < .9 && this.pwS > 0) l.push(['Too little current', (.9 - this.power) * 160]); if (this.mod?.late8) l.push(['The news', this.mod.late8]); let q = Math.max(2, l.reduce((s, o) => s + o[1], 0)) * [.25, .8, 1, 1.08, 1.18][this.sl.manage], k = 1; const Y = this.yards(); if (Y) k -= .33 + .09 * (Y - 1); k *= Math.max(.3, 1 - (this.mod?.ontime || 0)); if (k < .995) l.push(['Hammers, pointing and white gloves', q * (k - 1)]); return [q * k, l];
  }
  trainDay() {
    const S = this.S, on = this.trainOn(); if (!on) { S.late8 = lerp(S.late8, 8, .2); return; } const [q] = this.lateBy(), was = S.late8; S.late8 = lerp(S.late8, q, .3); if (S.late8 < 20 && this.rid8 > 40) { S.on8 = (S.on8 || 0) + 1; S.c.onM = Math.max(S.c.onM || 0, S.on8); if (S.on8 >= 30 && !S.given.on30) { S.given.on30 = 1; this.log(this.W.onq8, 'good'); this.on('train8', 'on'); } } else if (S.late8 >= 20) S.on8 = Math.max(0, (S.on8 || 0) - 5);
    if (S.late8 > 45 && was <= 45 && S.t - (S.ltT ?? -99) > 24) { S.ltT = S.t; this.log(this.W.late8(Math.round(S.late8)), 'bad'); this.on('train8', 'late'); } if (this.fulM8 > 1.8) { this.count('full8'); if (!S.given.glov) { S.given.glov = 1; this.log(this.W.glov8, 'news'); this.on('train8', 'glov'); } } if (this.fulM8 > 2.4 && S.t - (S.flT ?? -99) > 60) { S.flT = S.t; this.log(this.W.full8, 'bad'); }
  }
  train1() { return !this.trainOn() ? 0 : TABLES[this.S.tab8][3] * this.nst8 * this.T.trn * this.mk(); }
  setTab(i) { const S = this.S; if (S.tab8 === i) return ''; if (S.t < (S.tabT || 0)) return 'It has only just been printed. Leave it for a few days'; S.tab8 = i; S.tabT = S.t + 4; this.count('tabs8'); this.dirty = true; this.on('train8', 'table'); return ''; }
  setLast(i) { const S = this.S; if (S.lst8 === i) return ''; if (S.t < (S.lstT || 0)) return 'People have to get used to the last one first'; const d = i - S.lst8; S.lst8 = i; S.lstT = S.t + 6; S.gm.shops = clamp(S.gm.shops + 3 * d, 0, 100); S.gm.unions = clamp(S.gm.unions - 3 * d, 0, 100); this.dirty = true; this.on('train8', 'last'); return ''; }
  setHours(i) { const S = this.S; if (S.hr8 === i) return ''; if (S.t < (S.hrT || 0)) return 'Give it a week or two first'; const d = i - S.hr8; S.hr8 = i; S.hrT = S.t + 10; S.gm.unions = clamp(S.gm.unions - 5 * d, 0, 100); S.gm.makers = clamp(S.gm.makers + 4 * d, 0, 100); S.gm.banks = clamp(S.gm.banks + 2 * d, 0, 100); S.gm.tenants = clamp(S.gm.tenants - 3 * d, 0, 100); this.dirty = true; this.on('hours8', i); return ''; }
  // how much is going on after dark
  nightK() { return LASTS[this.S.lst8][2] * HOURS[this.S.hr8][4]; }
  // ---- things. A laboratory works one out, and from the day on which it is ready it gets older
  nov(k) { const a = Math.max(0, this.S.t - (this.S.devT8[k] ?? this.S.t)); return .34 + .66 * Math.exp(-Math.max(0, a - 24) / 72); }
  yenK() { return curve(YEN, this.dates()) / 238; }
  // what comes back for something that is worth one: abroad in dollars, and here only if people have anything left over
  sellK() { const a = SELL[this.S.sel8][2]; return a * this.yenK() * 1.15 + (1 - a) * (.62 + .36 * clamp(this.S.mood / 64)); }
  devP(k = this.S.cur8) { return this.A.goods.gadg.v * THINGS8[k].p * this.nov(k) * this.sellK(); }
  // what a laboratory could begin with today
  list8() { const y = this.dates(); return Object.keys(THINGS8).filter(k => !this.S.dev8[k] && y >= THINGS8[k].at); }
  labs8() { return this.S.b.filter(b => b.k === 'lab8' && b.done >= 1); }
  labK() { let s = 0; this.labs8().map(b => (b.w || 0) / this.def(b).wk).sort((a, b) => b - a).forEach((q, i) => { s += q * .8 ** i; }); return s * this.T.lab * Math.max(.3, 1 + (this.mod?.dev8 || 0)); }
  setRes(k) { const S = this.S; if (k && !this.list8().includes(k)) return S.dev8[k] ? 'It is ready already' : 'Nobody has had this idea yet'; if (k && !this.labs8().length) return 'You need a laboratory'; S.res8 = k || null; this.dirty = true; this.on('new8', ''); return ''; }
  setCur(k) { const S = this.S; if (!S.dev8[k]) return 'It has not been invented yet'; if (S.cur8 === k) return ''; if (S.t < (S.curT || 0)) return 'The machines have only just been changed over'; S.cur8 = k; S.curT = S.t + 5; S.oldT = 0; this.dirty = true; this.on('new8', ''); return ''; }
  setSell(i) { const S = this.S; if (S.sel8 === i) return ''; S.sel8 = i; this.on('new8', ''); return ''; }
  labDay() {
    const S = this.S, k = S.res8; if (k) { const q = this.labK(); S.rsp8[k] = +((S.rsp8[k] || 0) + q).toFixed(2); if (S.rsp8[k] >= THINGS8[k].w) this.invent(k); } if (this.nov(S.cur8) < .52 && !S.oldT && this.built('asm8').length) { S.oldT = 1; this.log((this.R() < .4 ? this.W.out8 : this.W.old8(THINGS8[S.cur8].n.toLowerCase())), 'news'); }
  }
  invent(k) { const S = this.S; S.dev8[k] = 1; S.devT8[k] = Math.round(S.t); S.res8 = null; delete S.rsp8[k]; this.count('dev8'); this.count('things8'); S.gm.makers = Math.min(100, S.gm.makers + 4); this.log(this.W.new8(THINGS8[k].n.toLowerCase()), 'good'); this.dirty = true; this.on('new8', k); }
  // what leaves the city over water and rails. It is sold by itself, as far as there is room on the ships
  shipOut(d) {
    const S = this.S, V = { pier: 1, freight: 1.7, cont8: 3.4 }; let c = 0; for (const b of S.b) if (V[b.k] && b.done >= 1 && b.w && (b.k !== 'freight' || b.on)) c += V[b.k] * b.w / this.def(b).wk; c = this.outC = c * this.T.out * (1 + (this.mod.trade || 0)) * (S.snowU > S.t ? .5 : 1); let room = c * d, m = 0; const K = this.sellK() * this.T.exp * this.yield1(); for (const [g, keep, w] of [['cars', 3, 4], ['gadg', 14, 1], ['chips', 40, 1], ['toys', 24, 1]]) { const h = (S.g[g] || 0) - keep; if (h <= 0 || room <= 0) continue; const q = Math.min(h, room / w); S.g[g] -= q; room -= q * w; m += q * (g === 'gadg' ? this.devP() / Math.max(.01, this.sellK()) : this.A.goods[g].v) * K; S.c['x:' + g] = (S.c['x:' + g] || 0) + q; } S.m += m; this.expM = lerp(this.expM ?? 0, m / Math.max(1e-6, d), Math.min(1, d * .5));
  }
  price(id, k, buy) { return super.price(id, k, buy) * (k === 'gadg' ? clamp(THINGS8[this.S.cur8].p * this.nov(this.S.cur8), .34, 3) : 1); }
  // ---- trash, and what becomes of it. Whatever does not burn is tipped into the bay, and after a while one can stand on it
  trashDay() {
    const S = this.S, G = S.b.filter(b => this.def(b).bags && b.done >= 1 && b.w), F = this.fill1 = S.b.find(b => this.def(b).fill && b.done >= 1 && b.w), I = S.b.filter(b => this.def(b).incin && b.done >= 1 && b.w).length, burn = this.burn8 = clamp(I * 950 / Math.max(60, S.pop)) * .9; let c = 130; for (const b of G) c += 480 * b.w / this.def(b).wk; c *= (1 + (this.mod.trashk || 0)) * (F || burn > .5 ? 1.2 : .9); const T = clamp(1 - c / Math.max(60, S.pop)) * (S.pop < 90 ? .2 : 1); S.tr8 = clamp(lerp(S.tr8 || 0, T, .07)); if (Math.round(S.tr8 * 12) !== this.trK) { this.trK = Math.round(S.tr8 * 12); this.on('trash8', S.tr8); } this.bagL = G.map(b => [...this.mid(b), this.radius(b) + .3]);
    if (F) { const q = this.tip8 = S.pop * .0105 * (1 - S.tr8) * (1 - burn) * F.w / this.def(F).wk * (S.works.isle8 === 'done' ? 1.4 : 1); S.tra8 = (S.tra8 || 0) + q; let n = 0; while (S.tra8 >= this.T.sq && n < 3) { const i = this.nextSq(F); if (i < 0) { S.tra8 = this.T.sq; this.fullB = 1; break; } this.fullB = 0; S.tra8 -= this.T.sq; this.fill8(i); n++; } if (n) { S.mdA = (S.mdA || 0) + n; } } else this.tip8 = 0;
    if (S.mdA && S.t - (S.mdT ?? -99) > (S.c.fill8 > 12 ? 48 : 12)) { S.mdT = S.t; this.log(this.W.made8(S.mdA), 'good'); S.mdA = 0; }
  }
  trAt(x, y) { return (this.S.tr8 || 0) * ((this.bagL || []).some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? .5 : 1); }
  // where the next square of the bay is filled up: a block in front of the place where the trucks tip, from the shore outward, so that something can stand on it one day.
  // It keeps away from the berths, so that ships still get out
  nextSq(F) {
    const n = this.n, [w, h] = this.size(F.k, F.r), [dx, dy] = [[-1, 0], [0, -1], [1, 0], [0, 1]][F.r], [mx, my] = this.mid(F), cx = mx + dx * (w / 2 + 5.5), cy = my + dy * (h / 2 + 5.5), Q = this.S.b.filter(b => { const D = this.def(b); return (D.quay || D.over || D.pier) && b !== F; }).map(b => [b.x, b.y, ...this.size(b.k, b.r)]); let best = -1, bv = 1e9;
    for (let a = -15; a <= 15; a++) for (let b = -15; b <= 15; b++) { const x = Math.floor(cx) + a, y = Math.floor(cy) + b, i = y * n + x; if (!this.inb(x, y) || this.L.t[i] !== WATER || !this.owned(x, y) || this.occ[i] || this.path[i] || this.nets.el[i] || this.nets.fwy[i] || this.rail[i]) continue; if (!this.beside(i, j => this.L.t[j] !== WATER)) continue; if (Q.some(q => x > q[0] - 4 && x < q[0] + q[2] + 3 && y > q[1] - 4 && y < q[1] + q[3] + 3)) continue; const u = Math.abs(x + .5 - cx) / (dx ? 4.6 : 5.6), v = Math.abs(y + .5 - cy) / (dy ? 4.6 : 5.6), e = Math.max(u, v); if (e > 2.6) continue; const s = Math.max(1, e) * 10 + Math.hypot(x - mx, y - my) * .30; if (s < bv) { bv = s; best = i; } } return best;
  }
  fill8(i) { const S = this.S; this.L.t[i] = GRASS; this.L.tree[i] = 0; this.L.item[i] = 0; this.lvl[i] = 0; S.isl8.push(i); this.made.add(i); this.count('fill8'); S.c.land8 = S.isl8.length; this.refl = 1; this.dirty = true; this.on('fill8', i); }
  // ---- the ground. It shakes a little all the time, and now and then it does more than that
  shake(m, big) {
    const S = this.S, R = this.R, dr = S.dril8 > S.t ? .15 : 0, k = clamp((m - 5.2) / 2.2, 0, 1.25) ** 1.6 * this.st1('wild') * Math.max(.15, 1 + (this.mod.quakek || 0) - dr); S.qkM = m; S.qkL = S.t; this.on('quake8', m); if (m < 5.6) { if (m > 4.3 && (S.c.quake8 || 0) < 40) { this.count('quake8'); const t = this.W.quake; this.log(t[Math.min(t.length - 1, Math.floor((m - 4.3) / .33))], 'news'); } return; }
    this.count('quake8'); this.count('strong8'); S.qkU = S.t + (m > 6.2 ? 1.2 : .5); const hs = this.homes(), M = S.b.filter(b => b.k === 'mast8' && b.done >= 1).map(b => [...this.mid(b), this.radius(b) + .3]), P = S.b.filter(b => this.def(b).refuge && b.done >= 1).map(b => [...this.mid(b), (this.radius(b) + 2) * this.def(b).refuge]); let n = 0, hurt = 0, lit = 0; const warn = (x, y) => M.some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? .75 : 1, safe = (x, y) => P.some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? .4 : 1;
    const hit = []; for (const b of hs) { const w = this.hdef(b).wood || .06, [x, y] = this.mid(b); let c = 0; if (w > .3) for (const q of hs) if (q !== b && (this.hdef(q).wood || 0) > .3 && Math.abs(q.x - b.x) < 1.6 && Math.abs(q.y - b.y) < 1.6) c++; const p = k * .30 * w * (1 + .22 * c) * warn(x, y); if (R() < p) { hit.push([b, w]); hurt += (b.occ || 0) * .05 * w * safe(x, y); } if (w > .3 && this.sl.fire && R() < k * .036 * w * (1 + .2 * c) * (this.season === 3 ? 1.5 : 1) * warn(x, y) * Math.max(.2, 1 + (this.mod.firek || 0)) && lit < 2 + S.pop / 500) { lit++; hit.push([b, -1]); } }
    for (const [b, w] of hit) { if (!this.byId.has(b.id)) continue; if (w < 0) { b.burn = 1; this.on('burn', b); continue; } n++; if (b.lv === 0 && !b.md && R() < .34) { const [x, y] = this.mid(b); this.remove(b.id, true); this.on('dust8', [x, y]); } else { b.done = Math.min(b.done, w > .3 ? .35 : .7); this.on('upgraded', b); } } for (const b of S.b) if (!this.def(b).home && b.done >= 1 && !this.def(b).stages && R() < k * .025) { b.done = Math.min(b.done, .6); n++; this.on('upgraded', b); }
    const dead = Math.min(Math.round(hurt), Math.max(0, Math.floor(S.pop * .03))); if (dead) { S.pop -= dead; this.dead(dead); } this.count('shaken', n); this.log(n > 12 ? this.W.quake3(n, m) : this.W.quake2(n, m), 'bad'); if (lit) this.log(this.W.qfire(lit), 'bad'); else if (m >= 6) this.count('calmq'); this.buff('quake8', { mood: n > 12 ? -4 : -1.5, arrive: -.05 }, 8, 'The ground has moved'); this.dirty = true;
  }
  quakeDay(day) {
    const S = this.S, R = this.R, w = this.sl.wild; const f = (((this.dates() % 1) + 1) % 1) * 96; if (Math.abs(f - 48.4) < .51 && !(S.dril8 > S.t) && this.idea('drill')) { S.dril8 = S.t + 95; if ((S.c.drills || 0) < 3) this.log(this.W.drill8, 'news'); this.count('drills'); this.buff('drill8', { quakek: -.05, mood: .3 }, 40, 'Everybody knows where the gas is turned off'); this.on('drill8'); }
    if (!w || S.t < S.quT) return; const big = S.pop > 150 && S.t > 140 && S.t - (S.bigT ?? 0) > 150 && R() < [0, .06, .10, .15, .20][w]; S.quT = S.t + R.r(9, 30); if (big) { S.bigT = S.t; this.shake(+R.r(5.7, 6.4 + .18 * w).toFixed(1), 1); } else this.shake(+(3.2 + 2.2 * R() ** 1.8).toFixed(1));
  }
  wood8() { let n = 0, a = 0; for (const b of this.homes()) { const o = b.occ || 0; a += o; if ((this.hdef(b).wood || 0) > .9) n += o; } return a ? n / a : 0; }
  // ---- the weather: heat, two weeks of blossoms, three of rain, typhoons, and once in a while snow, for which nobody here has any shoes
  yearD() { return (((this.dates() % 1) + 1) % 1) * 96; }
  rainy() { const d = this.yearD(); return d > 26 && d < 36.5; }
  rainNow() { const S = this.S; if (S.typU > S.t) return 1; if (S.snowU > S.t || !this.rainy()) return 0; const d = Math.floor(S.t), k = (d * 7919 + (S.seed ? String(S.seed).length : 3) * 31) % 10; return k < 7 ? .30 + .05 * k : 0; }
  bloom() { const d = this.yearD(); return d > 6 && d < 12.5 ? clamp((d - 6) / 1.6) * clamp((12.5 - d) / 2.4) : 0; }
  heatDay() {
    const S = this.S, R = this.R, p = (((this.dates() % 1) + 1) % 1) * 12 - .5, j = Math.floor(p), base = lerp(WARM8[(j + 12) % 12], WARM8[(j + 13) % 12], p - j), summer = base > 78; S.hd = clamp((S.hd || 0) * .74 + R.r(-3, 3.2) * (summer ? .85 : 1.2), -9, 10); let h = base + S.hd - (S.coldU > S.t ? 10 : 0); const w = [0, .6, 1, 1.12, 1.24][this.sl.wild]; if (h > 84) h = 84 + (h - 84) * w; S.heat = Math.round(h); if (S.heat > 94 && !S.given.hot) { S.given.hot = 1; this.log(this.W.heat8, 'news'); }
  }
  hotK() { return this.sl.wild ? clamp((this.S.heat - 80) / 15, 0, 1.25) : 0; }
  coldK() { return clamp((62 - this.S.heat) / 24, 0, 1.2); }
  weatherDay() {
    const S = this.S, R = this.R, d = this.yearD(), w = this.sl.wild, y = this.cal(); if (d > 7 && d < 8.1 && S.blY !== y) { S.blY = y; if ((S.c.blooms || 0) < 1) this.log(this.W.bloom8, 'news'); this.count('blooms'); this.on('bloom8', 1); } if (d > 11 && d < 12.1 && S.flY !== y) { S.flY = y; if (S.c.blooms < 2) this.log(this.W.fall8, 'news'); } if (d > 30 && d < 31.1 && !S.given.wet) { S.given.wet = 1; this.log(this.W.rain8, 'news'); } if (d > 80 && d < 81.1 && S.blN !== y) { S.blN = y; this.log((S.c.bells || 0) < 1 ? this.W.bell8 : this.W.closed8, 'news'); this.count('bells'); this.on('bell8'); }
    if (w && d > 46 && d < 62 && !(S.typU > S.t) && S.t - (S.tyT ?? -99) > 10 && R() < .055 * this.st1('wild')) { S.tyT = S.t; S.typU = S.t + R.r(1, 1.8); S.typE = 1; this.log(this.W.typh, 'bad'); this.dirty = true; this.on('typh8', 1); } if (S.typE && S.t > S.typU) { S.typE = 0; let n = 0; for (const b of this.homes()) if (b.lv < 2 && !b.md && R() < .012 * this.st1('wild') * (1 - .5 * (this.mod.quakek ? 1 : 0))) { b.done = Math.min(b.done, .7); n++; this.on('upgraded', b); } this.log(this.W.typh2(Math.max(1, n)), 'news'); this.on('typh8', 0); }
    if (this.season === 3 && w && !(S.snowU > S.t) && S.heat < 42 && S.t - (S.snoT ?? 0) > 20 && R() < .03 * this.st1('wild')) { S.snoT = S.t; S.snowU = S.t + R.r(.8, 1.6); this.dirty = true; this.on('snow8', 1); }
  }
  // ---- when it is too hot. After lunch all of the machines are switched on again, at the same minute
  dark1() {
    const S = this.S; if (S.darkU > S.t) return; S.darkU = S.t + .9; S.darkT = S.t; this.count('dark8'); this.log(this.W.dark8, 'bad'); const n = Math.min(this.built('superm').length + this.built('groc').length, 1 + Math.floor(S.pop / 260)), good = S.mood > 52; if (n && !good) { S.m = Math.max(0, S.m - 6 * n); this.log(this.W.darkBad(n), 'bad'); this.buff('dark8', { mood: -2 }, 8, 'Three and a half hours without light'); } else { this.log(this.W.darkGood, 'news'); this.buff('dark8', { mood: 1 }, 6, 'Three and a half hours without light'); } this.dirty = true; this.on('dark', 1);
  }
  lit8() { const S = this.S; if (!this.sl.wild || S.darkU > S.t) return; if (this.hotK() > .45 && this.power < .86 && this.pwS > 0 && S.pop > 200 && S.t - (S.darkT ?? -99) > 50 && this.R() < .22 * this.st1('wild')) this.dark1(); }
  hushNow() { return this.S.darkU > this.S.t; }
  pwK() { return this.S.darkU > this.S.t ? 0 : 1; }
  grid() { super.grid(); const h = this.hotK(); let u = 0; if (h) { for (const b of this.homes()) if (b.has?.power) u += (b.occ || 0) * [.008, .018, .034, .050, .064][b.lv] * h; for (const b of this.S.b) { const d = this.def(b); if (d.fn === 'office' && b.w && b.done >= 1) u += (d.el || 0) * 1.0 * h; } } this.coolU = u; this.pwU = Math.max(0, (this.pwU + u) * Math.max(.5, 1 + (this.mod?.elk || 0))); this.power = this.pwU ? Math.min(1, this.pwS / this.pwU) : 1; }
  // ---- two gentlemen who come by themselves
  cardDay() {
    const S = this.S, R = this.R, y = this.dates(); if (Object.keys(S.cards).length || S.pop < 200) return;
    if (y > 2.6 && y < 7.5 && S.t - (S.shT ?? 0) > 70 && R() < .012 * clamp(this.landK() - 1, 0, 2.4)) { const l = this.homes().filter(b => (this.hdef(b).wood || 0) > .4 && !b.row && b.val > .42 && !(b.kept > S.t)).sort((a, b) => b.val - a.val), a = l[0]; if (a) { const g = l.filter(b => Math.abs(b.x - a.x) + Math.abs(b.y - a.y) < 4).slice(0, 5); S.shT = S.t; S.shk = { l: g.map(b => b.id), q: Math.round(g.length * this.price8(a.val) * (46 + S.pop * .055) / 10) * 10 }; this.ask('shark', 8); return; } }
    if (y > 2.8 && y < 7.05 && S.t - (S.meT ?? 0) > 96 && this.room8() > 80 && S.loan < this.limit8() * .6 && R() < .02) { S.meT = S.t; S.mel = this.sizes8().at(-2) || this.sizes8().at(-1) || 0; if (S.mel) this.ask('melon', 8); }
  }
  cardWhy() { return ''; }
  cardDo(k, i, self) {
    const S = this.S, g = (q, v) => { S.gm[q] = clamp(S.gm[q] + v, 0, 100); }; if (!S.cards[k]) return ''; delete S.cards[k]; this.count('cards8'); this.dirty = true;
    if (k === 'shark') { const l = (S.shk?.l || []).map(id => this.byId.get(id)).filter(Boolean); if (i === 0 && l.length) { let n = 0; for (const b of l) { n += b.occ || 0; const [x, y] = this.mid(b); (S.fen8 ||= {})[b.y * this.n + b.x] = Math.max(1, Math.round(S.t)); this.remove(b.id, true); this.on('dust8', [x, y]); } n = Math.round(n * .5); S.pop = Math.max(8, S.pop - n); this.on('leave', Math.min(12, n)); S.m += S.shk.q; g('tenants', -7); g('banks', 4); this.count('rows8'); this.log(this.W.shkA(Math.max(2, n)), 'bad'); } else { for (const b of l) b.kept = S.t + 190; g('tenants', 6); g('shops', 2); g('banks', -3); this.count('kept8'); this.log(this.W.shkB, 'good'); } S.shk = null; }
    if (k === 'melon') { if (i === 0) { const q = Math.min(S.mel, Math.floor(this.room8())); if (q > 0) { this.borrow(q); this.log(this.W.melA, 'news'); } } else { this.buff('melon8', { mood: .8 }, 8, 'A very good melon'); if (!self) this.log(this.W.melB, 'news'); } S.mel = 0; } this.on('card50', ''); return '';
  }
  // ---- the numbers, the mood and the groups
  onTime() { return this.trainOn() && this.S.late8 < 20 && this.rid8 > 40; }
  modsMore(m, add) {
    const S = this.S, G = this.gm0, L = LASTS[S.lst8], H = HOURS[S.hr8], on = this.trainOn(), lt = on ? S.late8 : 14, tr = S.tr8 || 0, bad = on ? clamp((lt - 40) / 60) : 0; this.modsCity(add); m.arrive += this.pull() + (on ? .02 : 0) - .10 * (S.darkU > S.t ? 1 : 0); m.tax += this.T.tax[this.sl.money]; m.sick += Math.min(.25, (this.avgSmoke || 0) * .22) + .12 * tr + H[5]; m.fire += .08 + (m.firek || 0) + .22 * this.wood8(); m.births -= [0, 0, .15, .4][S.hr8];
    m.safe += .10 - (m.crimek || 0) * .8 - clamp((this.poor || 0) * .24, 0, .22) - (S.darkU > S.t ? .1 : 0); m.make += H[2] - 1; m.office += (H[2] - 1) * 1.2; m.mood += L[4] - 1.4 * tr + 2.4 * this.bloom() - 1.5 * bad; m.move -= .22 * (S.snowU > S.t ? 1 : 0) + .16 * (S.typU > S.t ? 1 : 0) + .10 * bad; if (this.onTime()) { m.move += .07; m.trade += .04; m.make += .04; m.office += .04; m.mood += 1; } m.crash = (m.crash || 0) + (S.snowU > S.t ? 2 : 0) - .3;
    const y = this.yenK(), sh = this.shifts || 0; m.ideas -= sh > 1 ? sh > 2 ? .18 : .09 : 0; G.tenants += 2 - 9 * tr - 10 * clamp((this.dearP || 0) * 1.2) - [-4, 0, 4, 10][S.hr8] + (this.onTime() ? 2 : 0) - 2 * bad; G.shops += [-7, 0, 4, 6][S.lst8] + [-4, 0, 2, 1][S.hr8] + 2; G.makers += [-6, 0, 5, 7][S.hr8] - 9 * clamp(1 - y, 0, .5) + 3 + 5 * (this.nov(S.cur8) - .6); G.unions += [7, 1, -6, -13][S.hr8] - [-2, 0, 1, 4, 8][S.tab8] - [-2, 0, 2, 5][S.lst8] - 14 * clamp((this.idle || 0) / Math.max(20, this.adults()) - .10); G.banks += 3 + 6 * clamp(S.loan / Math.max(40, this.limit8() || 1), 0, 1) - (this.over8 > 10 ? 9 : 0) + (this.rising() ? 2 : -6);
  }
  eff(b, d) { const S = this.S; let e = super.eff(b, d); if (S.darkU > S.t && d.el) e *= .5; if (S.snowU > S.t && (d.truck || d.fn === 'ship')) e *= .7; if (S.typU > S.t && d.quay) e *= .3; if (d.dev8) b.note = `${THINGS8[S.cur8].n}.`; return e; }
  servedMore(hs) { super.servedMore(hs); let a = 0, dr = 0, q = 0; for (const b of hs) { const o = b.occ || 0, d = b.dr8 = this.dear(b); a += o; dr += o * Math.min(1.5, d); if (d > .15) q += o; } this.dearP = a ? dr / a : 0; this.dearN = q; this.richK = a ? hs.reduce((s, b) => s + (b.lv > 2 ? b.occ || 0 : 0), 0) / a : 0; }
  near1(b) { const [x, y] = this.mid(b); b.tr = this.trAt(x, y); }
  classOf(b) { const H = b.has || {}; let c = b.md === 1 ? 1.2 : b.md === 2 ? 2.4 : [1.2, 2.9, 4.1, 5.2, 6][b.lv]; if (b.lv < 3) { if (!H.work) c -= b.lv < 2 ? .9 : .7; if (b.lv < 2) c += (H.learn ? .2 : 0) + (H.heal ? .15 : 0) + (H.power ? .2 : 0) + (H.ride ? .3 : 0) - 1.2 * (this.S.gap || 0); if (!b.lv && !H.bath) c -= .6; c -= .5 * (b.tr || 0) + (b.nf ? .4 : 0) + .4 * Math.min(1, b.dr8 || 0); c = Math.min(c, 4.4); } return c; }
  // ---- what an address is worth: how near it is to the middle, how high it lies, and whether one sees the bay
  val0(i) { const l = this.lvl[i], w = this.wd[i]; return .245 + .13 * this.mid0[i] + .028 * Math.min(4, l) + (w < 7 ? .05 * (1 - w / 7) : 0) + this.see[i] * .06 + (this.L.tree[i] ? .015 : 0) - (this.made.has(i) ? .04 : 0); }
  valMore2(V) {
    super.valMore2(V); const n = this.n, put = (x, y, r, v) => { const R = Math.ceil(r); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const X = Math.floor(x) + a, Y = Math.floor(y) + b, d = Math.hypot(a, b); if (d <= r && this.inb(X, Y)) V[Y * n + X] += v * (1 - .7 * d / (r + .5)); } };
    // five minutes from the station on foot, say the advertisements, and mean twelve
    for (const b of this.stops()) put(...this.mid(b), 5.4, b.k === 'hub8' ? .14 : .075); const t = this.S.tr8 || 0; if (t > .08) for (const b of this.homes()) { const [x, y] = this.mid(b); V[Math.floor(y) * n + Math.floor(x)] -= .10 * this.trAt(x, y); }
  }
  rents() {
    const S = this.S; let q = 0; for (const b of this.homes()) { const d = b.dr8 || 0; b.rent = d > .25 && !b.md ? 1 : 0; if (d > .1) q += Math.min(1.6, d) * (b.occ || 0) * .0052; } S.pushA = (S.pushA || 0) + q; if (S.pushA >= 4 && S.t - (S.pushT ?? -99) > 16) { const n = Math.min(18, Math.floor(S.pushA)); S.pushA = 0; S.pushT = S.t; S.pop = Math.max(8, S.pop - n); this.count('pushed', n); S.gm.tenants = Math.max(0, S.gm.tenants - 1.5); this.log(this.W.push(n), 'bad'); this.on('leave', Math.min(12, n)); }
  }
  taxK(b) { return 1 + .05 * (this.price8(b.val ?? .4) - 1); }
  carK() { return Math.max(.2, 1 + (this.mod?.cars || 0)); }
  office(b, D, k, d) { super.office(b, D, k * (1 + this.T.offl * (this.price8(this.valAt(b)) - 1)) * (this.S.darkU > this.S.t ? .2 : 1), d); }
  // ---- through the day
  makes(g) { return this.S.b.reduce((a, b) => { const o = this.def(b).make; return a + (o?.out?.[g] && b.done >= 1 && b.w ? o.out[g] / o.days * Math.min(1, b.w / this.def(b).wk) : 0); }, 0); }
  urge(b) { const S = this.S, d = this.def(b); return d.fn === 'ship' ? (b.cg || 'oil') === 'oil' && (S.g.oil || 0) < 200 || b.cg === 'grain' && this.days() < 14 ? 15 : 8 : b.k === 'radis8' || b.k === 'fishm8' ? 6 : b.k === 'powerst' || b.k === 'subst' ? 9 : d.bags ? 8 : d.move || d.fill || d.incin || d.yard ? 7 : b.k === 'lab8' ? 6 : b.k === 'asm8' ? 3 : b.k === 'superm' || b.k === 'groc' || b.k === 'shote8' ? 8 : 0; }
  berths() { return super.berths() + (this.mod.trade || 0) * 2; }
  dues(d) { const S = this.S, V = { pier: 1, freight: 1.7, cont8: 3.4 }, P = S.b.filter(b => V[b.k] && b.done >= 1), n = P.reduce((a, b) => a + (b.w || 0) / this.def(b).wk * V[b.k], 0), q = !n ? 0 : Math.min(1, this.berths() / n) * this.T.dock * this.yield1(); let m = 0; for (const b of P) { const e = q * (b.w || 0) / this.def(b).wk * V[b.k]; b.earn = lerp(b.earn || 0, e, Math.min(1, d * 1.4)); m += e; } S.m += m * d; this.due1 = m; this.dueN = n; }
  stopBy(b, r = 4.4) { const [x, y] = this.mid(b); return this.stops().some(q => Math.hypot(this.mid(q)[0] - x, this.mid(q)[1] - y) < r + (q.k === 'hub8' ? 3 : 0)); }
  // a tavern lives from the hour of the last train, a hotel from visitors, and a department store from whoever changes trains beside it
  earnK(b, K) { if (K >= 0) return 1; const d = this.def(b), S = this.S; let q = super.earnK(b, K); if (d.tour) q *= 1 - .4 * Math.min(1, d.tour) + .8 * Math.min(1, d.tour) * clamp((S.tour || 0) / 80, 0, 1.7); if (d.eve) q *= this.nightK(); if (d.last) q *= [1.35, 1.1, 1, .8][S.lst8] * [.6, .9, 1.25, 1.5][S.hr8]; if (d.serve === 'shop' && this.stopBy(b, 5.4)) q *= 1.5; else if ((d.eve || d.serve === 'ale' || b.k === 'elec8') && this.stopBy(b)) q *= 1.2; if (S.darkU > S.t) q *= .3; if (S.typU > S.t) q *= .5; return q; }
  // what the ward spends on schools, lamps and streets, and nobody has ever seen the bill
  ward() { const p = this.S.pop; return this.T.svc * p * p / (p + 420) * [.62, .92, 1, .92, .95][this.sl.money]; }
  slow(b) { return (b.cg || this.def(b).cargo?.[0]) === 'oil' && this.S.given.gulf > this.S.t ? .8 : 1; }
  cargoK(c) { return (c === 'oil' ? this.S.given.gulf > this.S.t ? 1.5 : this.dates() > 3 && this.dates() < 7 ? .85 : 1 : 1) * (c === 'grain' ? 1 : lerp(1, this.yenK(), .4)); }
  tourDay() { const S = this.S; let q = 0; for (const b of S.b) { const d = this.def(b); if (d.tour && b.done >= 1 && (!d.wk || b.w) && (!d.stages || S.works[b.k] === 'done')) q += d.stages ? 14 * d.tour : 9 * d.tour; } const T = (4 + q + (this.nst8 || 0) * .6 + 10 * this.bloom()) * Math.max(.2, 1 + (this.mod.tourk || 0)) * [1.25, 1, 1.15, .8][this.season] * (1 - .4 * (S.tr8 || 0)) * clamp(S.pop / 500, .12, 1.15) * (S.darkU > S.t || S.typU > S.t ? .3 : 1) * lerp(1, 1 / Math.max(.4, this.yenK()), -.25); S.tour = lerp(S.tour || 0, Math.max(0, T), .16); S.c.tourM = Math.max(S.c.tourM || 0, S.tour); }
  liveMore(d) {
    const S = this.S, m0 = this.m0 ?? S.m; this.liveCity(d, WANT); this.fillUp(d); this.dues(d); this.shipOut(d); const c = this.wardM = this.ward(), t = this.trM = this.train1(); S.m = Math.max(Math.min(0, S.m), S.m - (c + t) * d);
    const v = (S.tour || 0) * this.T.tour * this.yield1(); this.visM = v; S.m += v * d; let nm = 0; if (this.mod.shopk) nm += (this.built('depa8').length * 10 + this.built('elec8').length * 3 + this.built('shote8').length * 4 + this.built('superm').length * 2 + this.built('groc').length + this.built('vend8').length * .5) * this.mod.shopk; nm *= this.yield1(); this.nightM = nm; S.m += nm * d; this.m0 = S.m; this.net8 = lerp(this.net8 ?? S.n8 ?? 0, clamp((S.m - m0) / Math.max(1e-6, d), -400, 900), Math.min(1, d * .12)); S.n8 = +this.net8.toFixed(2);
  }
  moodOf(b, H, m) {
    const S = this.S, pk = this.sl.picky; m += HOURS[S.hr8][3] * (b.lv > 1 ? 1.15 : .7) - Math.min(11, (b.dr8 || 0) * (4.4 + pk)); m -= (b.tr || 0) * (3.8 + pk); if (b.nf) m -= 2 + pk * .8; if ((this.shifts || 0) > 1 && b.has?.learn) m -= .8 * this.shifts; if (b.ld8 > 1.5) m -= Math.min(7, (b.ld8 - 1.5) * (3 + pk)); if (S.darkU > S.t) m -= 2; const h = this.hotK(); if (h) m -= h * (b.lv > 1 && b.has?.power ? .8 : 2.8) * (.7 + .15 * pk) * (S.b.some(q => q.k === 'pool' && q.done >= 1 && q.w) ? .6 : 1); if (this.rainy()) m -= .6; if (b.has?.ride && this.trainOn()) m += S.late8 < 20 ? .8 : -Math.min(3, (S.late8 - 20) * .03 * (1 + pk)); if (b.lv === 0 && !b.md) m += b.has?.bath ? 1.5 : 0; return this.moodCity(b, H, m);
  }
  dayMore(day) {
    const S = this.S; this.heatDay(); this.weatherDay(); this.dayCity(day); this.trainDay(); this.bankDay(); this.lotsDay(day); this.labDay(); this.trashDay(); this.quakeDay(day); this.tourDay(); this.lit8(); this.cardDay(); this.cardsDay(); this.rents(); this.wrecks(); if (this.refl && day % 4 === 0) { this.refl = 0; const L = this.lvl; Motor.prototype.ground0.call(this); void L; }
    S.c.votes = Math.max(S.c.votes || 0, S.chief ? 1 : 0); S.c.paths8 = S.path.length; for (const i in S.fen8) if (this.occ[i] || this.path[i]) delete S.fen8[i]; if (day % 3 === 0) this.valT = undefined; if (S.boughtN > 0 && S.t - (S.boughtT ?? -99) > 4) { S.boughtT = S.t; this.log(this.W.bought(S.boughtN), 'bad'); this.on('leave', Math.min(12, S.boughtN)); S.boughtN = 0; } if (this.power < .72 && this.pwS > 0 && this.sl.strife && S.t - (S.brnT ?? -99) > 40 && !(S.darkU > S.t)) { S.brnT = S.t; this.log(this.W.blackout, 'bad'); this.on('dark', 1); }
  }
  gone(b) { const g = this.S.gm; g.tenants = Math.max(0, g.tenants - 1.2); }
  // ---- what some places make
  garden(b, D, k, d, sea) { const x = Math.max(.3, 1 + this.mod.crop * .6) * (1 + (this.mod.x_fruit || 0)); b.note = ['Bamboo shoots, dug out before the sun sees them.', 'Eggplants, cucumbers, and melons in a net.', 'Persimmons, and sweet potatoes.', 'White radishes, hanging in a row to dry, like socks.'][sea]; this.gain('fruit', [4.6, 6.0, 5.4, 3.4][sea] * k * x, b); }
  fishing(b, D, k, d, sea) {
    if ((this.S.g.fish || 0) >= (b.lim ?? this.limit('fish'))) { b.why = 'Enough in store for now'; return; } b.note = ['Sea bream, for every wedding.', 'Eel, on the day of the ox, against the heat.', 'Pike, thin as a knife, with a slice of radish.', 'Yellowtail, and hands that no longer feel anything.'][sea]; const q = [2.8, 2.6, 3.0, 2.7][sea] * k * (1 + (this.mod.x_fish || 0) + (this.mod.fishk || 0)) * (this.S.typU > this.S.t ? .2 : 1); this.gain('fish', q, b); if (this.avail('tuna') && (this.S.g.tuna || 0) < this.limit('tuna')) this.gain('tuna', q * .16, b);
  }
  show(id) { const d = this.A.shows.find(s => s.id === id); if (d?.from && this.dates() < d.from) return 'The robot is still taking piano lessons. It opens in March 1985'; return super.show(id); }
  // ---- what has a date
  eventMore(e) {
    const S = this.S, sl = this.sl; if (e.yen8) { S.given.yen = 1; this.on('yen8'); } if (e.dark8 && sl.wild) this.dark1(); if (e.quake8 && sl.wild) { S.bigT = S.t; this.shake(e.quake8, 1); } if (e.snow && sl.wild) { S.snowU = S.t + e.snow; S.snoT = S.t; this.on('snow8', 1); } if (e.cold && sl.wild) S.coldU = S.t + e.cold; if (e.shock8) S.given.gulf = S.t + 50; if (e.over) S.given.over = 1; if (e.gain) S.m += Math.round(e.gain * clamp(S.pop / 1200, .2, 1.4)); if (e.lend8) this.on('bank8', 'letter'); this.dirty = true;
  }
  winParts() { return [...super.winParts(), ['Nothing owed', this.S.loan > 0 ? 0 : 1, 1], ['Days on time', Math.min(30, Math.floor(this.S.on8 || 0)), 30]]; }
  yr8() { return this.dates(); }
  taxLines() { const l = this.sl.tax, o = l < 1 ? [['all', 'One share from everyone']] : [...(l < 3 ? [['homes', 'Homes']] : [['small', 'Wooden rooms and tiled roofs'], ['big', 'Mansions and better']]), ...(l < 2 ? [['trade', 'Work of every kind']] : [['banks', 'Offices and hotels'], ['makers', 'Factories and laboratories'], ['shops', 'Stores, taverns and halls'], ['unions', 'Docks, trains and markets'], ['tenants', 'Bathhouses, fields and small places']])]; if (l > 3) o.push(['guest', 'Tolls, on every trade']); return o; }
  jobDone(k, score) {
    const S = this.S, out = {}, q = clamp(score), y = 1 + this.dates() * .10, g = (p, v) => { S.gm[p] = Math.min(100, S.gm[p] + v); }; S.jobs[k] = this.turnNo; this.count('jobs'); this.count('j:' + k); if (k === 'push8') { this.buff('push8', { ontime: .04 + .14 * q, mood: .4 + 1 * q }, 14, 'White gloves'); S.late8 = Math.max(2, S.late8 * (1 - .4 * q)); g('unions', 2 + 4 * q); }
    if (k === 'claw8') { this.buff('claw8', { mood: 1 + 1.8 * q, shopk: .02 + .05 * q }, 14, 'The claw'); g('shops', 2 + 4 * q); } if (k === 'tuna8') { out.fish = Math.round(16 + 60 * q); if (this.avail('tuna')) out.tuna = Math.round(4 + 26 * q); for (const p in out) this.gain(p, out[p]); this.buff('tuna8', { mood: .6 + 1.2 * q }, 10, 'Five in the morning'); g('unions', 1 + 2 * q); g('shops', 2 + 3 * q); } if (k === 'stop8') { this.buff('stop8', { ontime: .05 + .12 * q, move: .01 + .03 * q }, 16, 'To the second'); if (this.trainOn() && q > .5) S.on8 = (S.on8 || 0) + Math.round(3 * q); g('unions', 2 + 4 * q); g('tenants', 1 + 2 * q); }
    const m = Math.round((26 * tried(q) + 84 * q) * y); S.m += m; out.$ = m; return out;
  }
}
D80.Game = D80Game; D80.purse = G => 38 + G.pop * .046; D80.walk = 9;
D80.begin = G => { yard(G); G.S.heat = WARM8[0]; };
export { D80, ROUTES, SETS, TAPE, YEN, RATE, LAND, LEND, BANKER, TABLES, LASTS, HOURS, THINGS8, SELL, LOTS, at };
