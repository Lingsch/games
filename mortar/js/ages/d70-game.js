// The 1970s' own rules, on top of motor.js: notes that the city sells and has to buy back, eight services in five steps and the unions behind them, houses that grow old, stand empty and burn,
// factories that close and what moves into them, trash, trains that are painted overnight, places at night that get a name, visitors, two oil shocks, cold, snow, and one night without light.
import { WATER } from '../land.js'; import { clamp, lerp, tried } from '../util.js'; import { Motor, N4, YR, curve, yard } from './motor.js';
import { D70, CREEDS, ROUTES, SETS, COLOR, BANKS, GRADES, RESCUE, SVC, STEPF, STEPN, RENTS, CONDS, SAVES, BARREL, SCENES, at } from './d70.js';
const WANT = ['gas', 'beer', 'clothes', 'milk', 'meat', 'bread', 'grain', 'toys', 'vinyl', 'books', 'coffee', 'cars'], GK = ['tenants', 'landl', 'unions', 'banks', 'young'], SK = Object.keys(SVC), TERM = 48;
// the highest temperature of the day, month by month from March on
const WARM7 = [50, 61, 71, 80, 85, 84, 76, 65, 54, 43, 39, 41];
D70.creeds = CREEDS; D70.last = { leave: 1, strike: 2 }; D70.nets = { rail: 'rail', fwy: 'fwy', ave: 'avn', el: 'ele' };
export const TUNE = D70.tune = { pull: [2.05, 1.50, 1.05, .52, .28], strain: [7, 9, 11, 14, 18.5], tax: [-.20, -.09, .03, .50, 1.05], stop: [3000, 1400], big: 2400, good: .50, fine: .82, office: .46, cap: 46, heat: .040, climb: 0, dock: 2.4, rich: .95, fcap: 95, svc: .102, paper: 5.2, tour: .26 };
export class D70Game extends Motor {
  ground1() {
    const n = this.n, z = n * n, t = this.L.t, C = this.crk = new Uint8Array(z); for (const i of this.L.river || []) if (t[i] === WATER) C[i] = 1; this.topL = Math.max(...this.lvl);
    const D = this.kd = new Uint8Array(z).fill(99); let q = []; for (let i = 0; i < z; i++) if (C[i]) { D[i] = 0; q.push(i); } for (let d = 1; d < 6; d++) { const w = []; for (const i of q) for (const [a, b] of N4) { const x = i % n + a, y = (i / n | 0) + b, j = y * n + x; if (this.inb(x, y) && D[j] > d) { D[j] = d; w.push(j); } } q = w; }
  }
  // nobody pays for a view of a creek with oil on it
  sea0(i) { return this.L.t[i] === WATER && !(this.L.rset ||= new Set(this.L.river || [])).has(i); }
  spot(b) { const [x, y] = this.mid(b), n = this.n; return clamp(Math.floor(y), 0, n - 1) * n + clamp(Math.floor(x), 0, n - 1); }
  deep(k, x, y, r) { const [w, h] = this.size(k, r), [dx, dy] = [[-1, 0], [0, -1], [1, 0], [0, 1]][r], n = this.n; let q = 0; for (let i = 0; i < (dx ? h : w); i++) { const a = x + (dx > 0 ? w : dx < 0 ? -1 : i), b = y + (dy > 0 ? h : dy < 0 ? -1 : i); if (this.inb(a, b) && this.L.t[b * n + a] === WATER && !this.crk[b * n + a]) q++; } return q; }
  can(k, x, y, r = 0, self = 0) {
    const d = this.A.b[k]; if (d?.lot7) { const i = y * this.n + x; if (!this.inb(x, y)) return 'Off the edge of the land'; if (!this.S.lots[i]) return 'It needs an empty lot, where a house has stood'; } const why = super.can(k, x, y, r, self); if (why || !d || d.clear || d.path || d.tool) return why; return d.quay && this.deep(k, x, y, r) < d.along ? 'No ship gets this far. It has to lie at one of the rivers or at the harbor' : '';
  }
  // ---- empty lots. Where a house has stood there is a hole in the street until somebody builds on it, or plants something
  raw(k, x, y, r) { const b = super.raw(k, x, y, r); let ch = 0; for (const i of this.tiles(b)) if (this.S.lots[i]) { delete this.S.lots[i]; ch = 1; } if (k === 'home') b.cd = 1; if (ch) this.on('lot70', b); return b; }
  setPath(x, y, on) { const r = super.setPath(x, y, on), i = y * this.n + x; if (r && on && this.S.lots[i]) { delete this.S.lots[i]; this.on('lot70', { x, y }); } return r; }
  remove(id, quiet) { const b = this.byId.get(id), l = b && (b.k === 'home' && (b.done >= 1 || b.shell) || b.k === 'gard7') ? this.tiles(b) : []; if (b?.shell && !b._out) this.count('done7'); super.remove(id, quiet); for (const i of l) if (!this.nets.fwy[i]) this.S.lots[i] = Math.max(1, Math.floor(this.S.t)); if (l.length) this.on('lot70', b); }
  // ---- how a house is doing, and who lives in it
  hcap(b) { return b.shell ? 0 : super.hcap(b); }
  condOf(b) { return CONDS.findIndex(c => (b.cd ?? 1) >= c[0]); }
  nextUp(b) { if (b.shell || b.loft || b.cls) return null; return super.nextUp(b); }
  upgrade(id) { const r = super.upgrade(id), b = this.byId.get(id); if (!r && b?.k === 'home') b.cd = 1; return r; }
  // what an owner can put into a house: what the rule for rents leaves him, less when oil is expensive, more on a good street
  effort(b) { if (b.md === 2) return .34 + .24 * this.svcAll(); return RENTS[this.S.rent][2] / (1 + .13 * (this.barK() - 1)) * (.35 + 1.25 * clamp(b.val ?? .4, 0, 1.1)); }
  aim(b) { const f = [0, .6, 1, 1.18, 1.36][this.sl.fire]; if (!f) return 1; const w = (this.hdef(b).wear || 1) * Math.max(.35, 1 + (this.mod.wear7 || 0)) * f; return clamp(.10 + .86 * this.effort(b) / w - .045 * Math.min(3, b.shn || 0), .04, 1); }
  fixCost(b) { const H = this.hdef(b); return Math.max(3, Math.round((5 + (H.m || 60) * .26) * this.homeK() * this.mk() * clamp((1 - (b.cd ?? 1)) * 1.5, .1, 1.2))); }
  fix7(id) { const S = this.S, b = this.byId.get(id); if (!b || b.shell) return 'Nobody lives there'; if ((b.cd ?? 1) > .92) return 'There is nothing to repair'; const c = this.fixCost(b); if (S.m < c) return 'Not enough dollars'; S.m -= c; b.cd = 1; this.count('fixed7'); S.gm.tenants = Math.min(100, S.gm.tenants + .3); this.dirty = true; this.on('upgraded', b); return ''; }
  // the houses that need it most, as many as the money is enough for
  worst(k = 10) { return this.homes().filter(b => !b.shell && (b.cd ?? 1) < .52).sort((a, b) => (a.cd ?? 1) - (b.cd ?? 1)).slice(0, k); }
  fixAll(l = this.worst()) { let n = 0; for (const b of l) if (!this.fix7(b.id)) n++; return n; }
  // an empty house: 0 down with it, 1 the city repairs it, 2 for one dollar to people who repair it themselves
  saveCost(b, how) { const H = this.hdef(b), k = this.homeK() * this.mk(); return how === 0 ? { m: Math.round((7 + 4 * b.lv) * k), g: {} } : how === 2 ? { m: 0, g: {} } : { m: Math.round((14 + (H.m || 20) * .55) * k), g: { brick: Math.round((H.cost?.brick || 8) * .5) } }; }
  save7(id, how) {
    const S = this.S, b = this.byId.get(id); if (!b?.shell) return 'It is not empty'; if (b.sw) return 'Somebody is working on it already'; if (how === 2 && !this.idea('sweat')) return 'Needs the idea: ' + this.A.ideas.sweat.n; const c = this.saveCost(b, how); if (!this.afford(c)) return 'Not enough ' + this.lack(c).join(' and '); this.pay(c);
    if (how === 0) { this.gain('brick', 3 + 3 * b.lv); this.remove(id, true); this.on('dust70', b); return ''; } this.count('done7'); this.count('saved7'); this.dirty = true; if (how === 1) { b.shell = 0; b.cd = .92; b.done = .5; this.on('upgraded', b); return ''; } S.m += 1; this.count('sweat7'); b.sw = S.t + 14; S.gm.tenants = Math.min(100, S.gm.tenants + 2); this.on('upgraded', b); return '';
  }
  houseDay() {
    const S = this.S, R = this.R, f = [0, .5, 1, 1.25, 1.5][this.sl.fire], hs = this.homes(), sh = hs.filter(b => b.shell), out = []; let bad = 0, live = 0; for (const b of hs) { if (b.shell) { if (b.sw && S.t >= b.sw) { b.sw = 0; b.shell = 0; b.cd = 1; this.dirty = true; if (S.t - (S.swT ?? -99) > 20) { S.swT = S.t; this.log(this.W.sweat7, 'good'); } this.on('upgraded', b); } continue; }
      b.cd ??= .8; b.shn = 0; for (const q of sh) if (Math.abs(q.x - b.x) < 3.1 && Math.abs(q.y - b.y) < 3.1) b.shn++; const T = this.aim(b), k0 = this.condOf(b); b.cd = +clamp(b.cd + (T - b.cd) * (T > b.cd ? .016 : .0068)).toFixed(4); if (this.condOf(b) !== k0) this.on('cond70', b); live++; if (b.cd < .52) bad++; if (b.cd < .36 && !b.md && f && S.pop > 110 && S.t > 48) out.push(b); }
    this.badN = bad; this.badK = live ? bad / live : 0;
    // an owner who gives up takes the last rent, and then the light bulbs out of the hall
    let n = 0; for (const b of out) if (n < 2 && R() < .0062 * f * clamp((.38 - b.cd) / .14, .2, 1.6) * (S.gm.landl < 35 ? 1.35 : 1) * Math.max(.3, 1 + (this.mod.shellk || 0))) { b.shell = Math.max(1, S.t); b.occ = 0; n++; this.on('upgraded', b); } if (n) { this.dirty = true; S.shA = (S.shA || 0) + n; this.count('empt7', n); S.gm.tenants = Math.max(0, S.gm.tenants - .8 * n); }
    if (S.shA && S.t - (S.shT ?? -99) > 12) { S.shT = S.t; this.log(this.W.empty(S.shA), 'bad'); S.shA = 0; }
    // what stands empty burns easily, and more so when a fire company has been closed
    let bn = 0; const F = this.svcF('fire'); for (const b of sh) if (!b.sw && f && R() < .0042 * f * clamp(1.7 - .7 * F, .5, 2.2) * Math.max(.3, 1 + (this.mod.firek || 0) + .5 * this.mod.fire) * (this.fireNear(...this.mid(b)) ? .6 : 1.25)) { const [x, y] = this.mid(b); b._out = 1; this.remove(b.id, true); bn++; this.on('burnt70', [x, y]); for (const q of hs) if (q !== b && !q.shell && !q.burn && Math.hypot(this.mid(q)[0] - x, this.mid(q)[1] - y) < 1.6 && R() < .16 * (2 - Math.min(1.6, F))) this.ignite(q); }
    if (bn) { S.buA = (S.buA || 0) + bn; this.count('burnt7', bn); this.count('burned', bn); } if (S.buA && S.t - (S.buT ?? -99) > 10) { S.buT = S.t; this.log(this.W.burnt7(S.buA), 'bad'); S.buA = 0; }
    // once there is a law that the banks have to lend here, too, somebody from next door takes one over by himself now and then
    if ((this.mod.shellk || 0) < 0 && this.idea('sweat') && R() < -.5 * this.mod.shellk) { const l = sh.filter(b => !b.sw && this.byId.has(b.id)); if (l.length) this.save7(R.pick(l).id, 2); }
    this.shellN = this.homes().filter(b => b.shell).length; this.lotN = Object.keys(S.lots).length; S.c.shells = Math.max(S.c.shells || 0, this.shellN); S.c.lots7 = Math.max(S.c.lots7 || 0, this.lotN);
  }
  // ---- warm and cold. Every day has a highest temperature. What a home burns depends on it, and whether there is anything to burn
  heatDay() {
    const S = this.S, R = this.R, p = (((this.dates() % 1) + 1) % 1) * 12 - .5, j = Math.floor(p), base = lerp(WARM7[(j + 12) % 12], WARM7[(j + 13) % 12], p - j), summer = base > 78; S.hd = clamp((S.hd || 0) * .74 + R.r(-3.4, 3.5) * (summer ? .85 : 1.4), summer ? -8 : -13, summer ? 11 : 12); let h = base + S.hd - (S.coldU > S.t ? 15 : 0); const w = [0, .6, 1, 1.12, 1.24][this.sl.wild]; if (h > 84) h = 84 + (h - 84) * w; if (h < 34) h = 34 + (h - 34) * w; S.heat = Math.round(h);
  }
  hotK() { return this.sl.wild ? clamp((this.S.heat - 80) / 16, 0, 1.25) : 0; }
  coldK() { return clamp((62 - this.S.heat) / 26, 0, 1.4) * (1 + (this.mod?.fuelk || 0)) * (1 - this.saved()); }
  // a home whose boiler has given up needs no oil
  heatPop() { return this.heatN ?? this.S.pop; }
  coldDay() {
    const S = this.S, hs = this.homes(), frost = S.heat < 48 && this.sl.manage > 0, ill = [0, .5, 1, 1.4, 1.8][this.sl.ill]; let n = 0, p = 0, w = 0; for (const b of hs) { if (b.shell) { b.ch7 = 0; continue; } const dead = (b.cd ?? 1) < CONDS[2][0]; if (!dead) w += b.occ || 0; const c = frost && (dead || S.fuel < .55) ? 1 : 0; if (c !== (b.ch7 || 0)) { b.ch7 = c; this.on('cond70', b); } if (c) { n++; p += b.occ || 0; } } this.heatN = w; this.coldN = n; this.coldP = p; S.c.cold7 = Math.max(S.c.cold7 || 0, n);
    if (n) { S.wcold = (S.wcold || 0) + n; S.sick += p * .012 * ill; if (n > 1 && S.t - (S.heT ?? -99) > 30) { S.heT = S.t; this.log(this.W.heat7(n), 'bad'); } S.coA = (S.coA || 0) + p * .0005 * ill * clamp((48 - S.heat) / 14, 0, 2); if (S.coA >= 1) { const d = Math.floor(S.coA); S.coA -= d; S.pop = Math.max(8, S.pop - d); this.dead(d); this.log(this.W.cold7(d), 'bad'); } }
  }
  seasonMore(s, i) { const S = this.S; if (s === 3) S.wcold = 0; if (s === 0 && i > 0) { if (!S.wcold && this.homes().length > 7 && this.sl.manage > 0) { this.count('warm7'); this.buff('warm7', { mood: 1.5 }, 14, 'Every home has been warm all winter'); } S.wcold = 0; } }
  // ---- oil: what a barrel costs, how much of it comes, and how long it lasts
  barK() { return Math.max(.6, 1 + (this.mod?.barrk || 0)) * (curve(BARREL, this.dates()) / 3.2) ** .42; }
  shock() { const y = this.dates(); return this.sl.manage < 1 ? 0 : y > SH[0] && y < SH[1] ? clamp((y - SH[0]) * 14) : y > SH[2] && y < SH[3] ? .7 : 0; }
  cargoK(c) { return c === 'oil' ? this.barK() : 1; }
  slow(b) { return (b.cg || this.def(b).cargo?.[0]) === 'oil' ? 1 - .52 * this.shock() : 1; }
  price(id, k, buy) { return super.price(id, k, buy) * (k === 'oil' || k === 'gas' ? .4 + .6 * this.barK() : 1); }
  oilD() { return (this.S.g.oil || 0) / Math.max(.5, this.burn1 || 0); }
  saved() { return (this.S.sav || []).reduce((s, k) => s + SAVES[k][2], 0); }
  saver(k) { const S = this.S; S.sav = S.sav.includes(k) ? S.sav.filter(q => q !== k) : [...S.sav, k]; this.dirty = true; this.on('save70', k); return ''; }
  burnK() { return 1 - .8 * this.saved(); }
  oilDay() {
    const S = this.S, sh = this.shock(), T = clamp(sh * 1.15 + S.sav.reduce((s, k) => s + (SAVES[k][4].line7 || 0), 0) * (sh ? 1 : 0) + ((S.short?.gas || 0) > .3 ? (S.short.gas - .3) * .9 : 0)); S.line7 = lerp(S.line7 || 0, T, .35); if (S.t > 20 && this.oilD() < 5) this.count('oildays'); if (sh && !S.given['shk' + (this.dates() > 7 ? 2 : 1)]) { S.given['shk' + (this.dates() > 7 ? 2 : 1)] = 1; this.log(this.dates() > 7 ? this.W.shock2 : this.W.shock, 'bad'); this.on('shock70', 1); } if (!sh && S.given.shk1 && !S.given.eas1) { S.given.eas1 = 1; this.log(this.W.ease7, 'good'); this.on('shock70', 0); }
  }
  // gasoline is bought at the price of the day as long as nobody here makes it
  fillUp(d) { const S = this.S; if (!S.b.some(b => b.k === 'gasst' && b.done >= 1)) return; const need = (this.needs1?.gas || 0) * 3; if ((S.g.gas || 0) >= need || S.m < 25) return; const sh = 1 - .5 * this.shock(), q = Math.min(need - (S.g.gas || 0), (this.needs1?.gas || 0) * 2.4 * d * sh + .02), c = q * .40 * (.4 + .6 * this.barK()) * this.mk(); if (S.m < c + 10) return; S.m -= c; S.g.gas = (S.g.gas || 0) + q; this.gasBuy = lerp(this.gasBuy || 0, c / Math.max(1e-4, d), .1); }
  carK() { return 1 - .4 * (this.S.line7 || 0); }
  // ---- paper. A note brings money today, and in half a year it has to be bought back
  owed7() { return Math.round((this.S.notes || []).reduce((s, o) => s + o.q * (1 + o.r), 0)); }
  dueS7() { const S = this.S; return Math.round((S.notes || []).reduce((s, o) => s + (o.u && o.u - S.t < 6 ? o.q * (1 + o.r) : 0), 0)); }
  // how gladly anybody buys: what the banks think of cities in these years, and what they think of this one
  willing() { return this.S.bd7 ? 0 : curve(BANKS, this.dates()); }
  base7() { return 300 + this.S.pop * this.T.paper; }
  capN() { return Math.round(this.base7() * (.30 + .85 * this.S.trust) * Math.min(1, this.willing() * 1.15) / 10) * 10; }
  rateN() { return clamp(.035 + .13 * (1 - this.S.trust) + .10 * (1 - this.willing()) - (this.built('bank').some(b => b.w) ? .012 : 0) + (this.S.c.roll7 || 0) * .002, .03, .32); }
  sizesN() { const b = this.base7(), r = v => v < 200 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50; return [.10, .22, .45].map(k => r(b * k)); }
  gradeN() { return GRADES.find(g => this.S.trust >= g[0]) || GRADES.at(-1); }
  noteWhy(i) { const S = this.S, q = this.sizesN()[i]; if (S.bd7) return 'The board does not allow any new notes'; if (this.willing() < .05) return 'Nobody buys any notes now'; if (S.notes.length > 7) return 'Eight notes are enough, they say'; return this.owed7() + q * (1 + this.rateN()) > this.capN() ? 'They will not lend the city more than that' : ''; }
  sell(i) { const S = this.S, why = this.noteWhy(i); if (why) return why; const q = this.sizesN()[i], r = +this.rateN().toFixed(4); S.notes.push({ q, r, u: Math.round(S.t) + TERM, t: Math.round(S.t) }); S.m += q; this.count('notes7'); S.gm.banks = Math.min(100, S.gm.banks + 1); this.on('paper70', 'sell'); return ''; }
  // whoever pays earlier pays less interest
  nowN(o) { const f = o.u ? clamp((this.S.t - o.t) / TERM, .15, 1) : 1; return Math.round(o.q * (1 + o.r * f)); }
  payN(k) { const S = this.S, o = S.notes[k]; if (!o) return ''; const c = this.nowN(o); if (S.m < c) return 'Not enough dollars'; S.m -= c; S.notes.splice(k, 1); S.trust = Math.min(1, S.trust + .015); this.clear7(); this.on('paper70', 'pay'); return ''; }
  // the last note has been paid
  clear7() { const S = this.S; if (S.notes.length) return; this.count('board7'); if (S.bd7) { S.bd7 = null; S.bd0 = 0; S.trust = Math.max(S.trust, .42); this.log(this.W.free, 'good'); this.buff('free7', { mood: 3, arrive: .06 }, 30, 'The city owes nobody anything'); for (const g of GK) S.gm[g] = Math.min(100, S.gm[g] + 4); this.on('paper70', 'free'); this.dirty = true; } }
  paperDay() {
    const S = this.S, y = this.dates(); if (!S.given.shut7 && Math.floor(S.t) >= this.dayOf(at(1975, 3, 6)) && y < 6) { S.given.shut7 = 1; this.shutN(); } if (S.given.shut7 && !S.given.open7 && y > 6 && curve(BANKS, y) > .05) { S.given.open7 = 1; this.log(this.W.open, 'good'); this.on('paper70', 'open'); }
    if (S.bd7) this.boardDay(); else { let q = 0, n = 0; for (const o of [...S.notes]) if (S.t >= o.u) { const c = Math.round(o.q * (1 + o.r)); if (S.m >= c) { S.m -= c; S.notes.splice(S.notes.indexOf(o), 1); q += c; n++; continue; } o.n = (o.n || 0) + 1; if (this.willing() < .05 || o.n > 2 || this.owed7() > this.base7() * 1.05) { this.board0(); break; } const p = Math.floor(S.m * .5); S.m -= p; o.q = c - p; o.r = +clamp(this.rateN() * 1.2).toFixed(4); o.t = Math.round(S.t); o.u = o.t + TERM; S.trust = Math.max(.02, S.trust - .09); this.count('roll7'); this.log(this.W.roll(o.q), 'bad'); this.on('paper70', 'roll'); } if (n) { S.trust = Math.min(1, S.trust + .03 * n); this.log(this.W.due(q, n), 'good'); this.clear7(); this.on('paper70', 'due'); } }
    // what they think of the city: what it owes for its size, whether anything is left over at the end of the day, and how it has behaved
    const d = this.owed7() / this.base7(), T = clamp(.90 - .52 * clamp(d / .95, 0, 1.4) + (this.mod.trust || 0) - (S.m < 40 ? .14 : 0) - (S.gm.banks < 30 ? .08 : 0) - .3 * (1 - Math.min(1, curve(BANKS, y))) * (d > .1 ? 1 : .4)); if (!S.bd7) S.trust = clamp(lerp(S.trust, T, .022)); if (y > at(1976, 1, 1) && !S.notes.length && !S.c.free7) this.count('free7');
  }
  // the day on which nobody comes
  shutN() { const S = this.S; if (S.evd.close75 === undefined) this.log(this.W.closed, 'bad'); this.on('paper70', 'shut'); if (!S.bd7 && this.owed7() > S.m) this.board0(); }
  board0() { const S = this.S; if (S.bd7) return; S.bd7 = Math.max(1, S.t); for (const o of S.notes) o.u = 0; S.bd0 = this.owed7(); S.trust = Math.min(S.trust, .12); S.rsc = {}; for (const k of SK) if (S.svc[k] > 1) S.svc[k] = 1; S.gm.unions = Math.max(0, S.gm.unions - 9); S.gm.tenants = Math.max(0, S.gm.tenants - 5); S.gm.banks = Math.min(100, S.gm.banks + 3); this.log(this.W.board, 'bad'); this.dirty = true; this.on('paper70', 'board'); }
  // the board takes its share every day before anybody else gets anything
  boardDay() { const S = this.S, o = this.owed7(); if (!S.notes.length) return this.clear7(); const q = Math.min(o, Math.max(0, S.m - 30) * .16 + Math.max(0, this.net7 || 0) * .30); this.shareB = q; if (q >= 1) { S.m -= q; this.slash(q); } }
  slash(q) { const S = this.S; for (const o of [...S.notes]) { const c = o.q * (1 + o.r), p = Math.min(c, q); if (p >= c - .5) S.notes.splice(S.notes.indexOf(o), 1); else o.q = (c - p) / (1 + o.r); q -= p; if (q < .5) break; } this.clear7(); }
  rescueWhy(k) {
    const S = this.S; if (!S.bd7) return 'Nobody has to rescue you'; if (S.rsc[k]) return 'That has been done'; if (k === 'fund') return S.given.fund || S.gm.unions >= 34 ? '' : 'The unions do not trust you enough'; if (k === 'wash') { const cut = SK.filter(q => S.svc[q] < 2).length; return S.given.drop && !S.given.wash ? 'They have said no, in very large letters' : cut < 4 ? 'They want to see at least four services cut first' : S.given.wash || S.t - S.bd7 > 34 ? '' : 'They have not read your folder yet'; } return S.given[k] ? 'That has been done' : '';
  }
  rescue(k) { const S = this.S, why = this.rescueWhy(k), r = RESCUE[k]; if (why) return why; S.rsc[k] = 1; if (k === 'fare' || k === 'tuit') S.given[k] = 1; for (const g in r[4]) S.gm[g] = clamp(S.gm[g] + r[4][g] * (k === 'fund' && S.given.fund ? .5 : 1), 0, 100); this.count('rescues'); this.dirty = true; if (k === 'wash') this.log(this.W.loan, 'good'); this.on('paper70', k); this.slash(S.bd0 * r[3]); return ''; }
  // the city owes nothing when it is won
  winParts() { return [...super.winParts(), ['Nothing owed', this.owed7() ? 0 : 1, 1]]; }
  // ---- what the city pays for. Every service has five steps, and a strike takes all of it away for a while
  svcF(k) { const S = this.S; return STEPF[S.svc?.[k] ?? 2] * (S.str7?.[k] > S.t ? .12 : 1) * (this.broke ? .6 : 1); }
  svcAll() { let s = 0; for (const k of SK) s += SVC[k].w * this.svcF(k); return s; }
  // a village needs no fire department with nine ranks
  svcCost(k, step = this.S.svc[k]) { const p = this.S.pop; return this.T.svc * p * p / (p + 420) * SVC[k].w * STEPF[step] * [.62, .92, 1, .92, .95][this.sl.money]; }
  svcSum() { let s = 0; for (const k of SK) s += this.svcCost(k); return s; }
  svcWhy(k, v) { const S = this.S; return S.bd7 && v > 1 && v > S.svc[k] ? 'The board says no' : S.t < (S.svcT?.[k] || 0) ? 'Leave it for a few days first' : ''; }
  setSvc(k, v) { const S = this.S, was = S.svc[k]; v = clamp(v, 0, 4); if (v === was) return ''; const why = this.svcWhy(k, v); if (why) return why; S.svc[k] = v; (S.svcT ||= {})[k] = S.t + 3; const u = (STEPF[v] - STEPF[was]) * SVC[k].w; S.gm.unions = clamp(S.gm.unions + (u < 0 ? 38 : 16) * u, 0, 100); S.gm.banks = clamp(S.gm.banks - 14 * u, 0, 100); this.count(v < was ? 'cuts7' : 'more7'); this.dirty = true; this.on('svc70', k); return ''; }
  strikeDay() {
    const S = this.S, R = this.R, k = this.sl.strife; for (const q in S.str7) if (S.str7[q] <= S.t) { delete S.str7[q]; this.dirty = true; this.log(this.W.back7(SN[q]), 'good'); this.on('strike70', ''); } if (!k || S.cards.strike || Object.keys(S.str7).length || S.pop < 140 || S.t - (S.strT ?? 0) < 60 / k) return;
    const u = clamp((50 - S.gm.unions) / 32, 0, 1.3); if (u) for (const q of R.mix([...SK])) if (R() < .0030 * k * u * [1.8, 1.4, 1, .5, .25][S.svc[q]] * (S.bd7 ? 1.4 : 1) * Math.max(.25, 1 - 3 * (this.mod.calm || 0))) { this.walkout(q); break; }
  }
  walkout(q) { const S = this.S; S.str7[q] = S.t + 7; S.stK = q; S.strT = S.t; this.count('walkouts'); this.log(this.W.cutM(this.W.strikeN[q]), 'bad'); this.dirty = true; this.on('strike70', q); delete S.cards.strike; this.ask('strike', 5); }
  // ---- trash. Two garages are enough for a thousand people, if they are paid
  trashDay() {
    const S = this.S, F = this.svcF('trash') * (1 + (this.mod.trashk || 0)), G = S.b.filter(b => this.def(b).bags && b.done >= 1 && b.w); let c = 130; for (const b of G) c += 460 * b.w / this.def(b).wk; if (S.b.some(b => this.def(b).dump && b.done >= 1 && b.w)) c *= 1.3; const T = clamp(1 - c * F / Math.max(60, S.pop)) * (S.pop < 90 ? .2 : 1); S.tr7 = clamp(lerp(S.tr7 || 0, T, S.str7.trash > S.t ? .24 : .07)); if (Math.round(S.tr7 * 12) !== this.trK) { this.trK = Math.round(S.tr7 * 12); this.on('trash70', S.tr7); } this.bagL = G.map(b => [...this.mid(b), this.radius(b) + .3]);
  }
  trAt(x, y) { return (this.S.tr7 || 0) * ((this.bagL || []).some(q => Math.hypot(q[0] - x, q[1] - y) <= q[2]) ? .5 : 1); }
  // ---- trains, and who paints them
  trainOn() { return this.S.b.some(b => b.k === 'elst' && b.on && b.w && b.done >= 1); }
  yards() { return Math.min(3, this.S.b.reduce((s, b) => s + (this.def(b).yard && b.done >= 1 && b.w ? 1 : 0), 0)); }
  washCost() { return Math.round(3 + this.S.pop * .010 * this.mk()); }
  setWash(i) { const S = this.S; if (i === 2 && !this.built('court7').length && !this.built('lots7').length) return 'There is no wall that one could give them. Build a schoolyard court'; if (S.wash === i) return ''; S.wash = i; S.gm.young = clamp(S.gm.young + [2, -7, 6][i], 0, 100); S.gm.unions = clamp(S.gm.unions + [-1, 2, 0][i], 0, 100); this.count('wash7'); if (i) this.log(i === 1 ? this.W.wash7 : this.W.wall7, i === 1 ? 'news' : 'good'); this.dirty = true; this.on('tag70', i); return ''; }
  trainDay() {
    const S = this.S, on = this.trainOn(), y = clamp(S.gm.young / 60, .3, 1.4), up = on ? (this.dates() < 1 ? .006 : .016) * y * (this.yards() ? 1.25 : 1) : 0; if (S.wash === 1 && on) S.m = Math.max(0, S.m - this.washCost()); const was = S.tag; S.tag = clamp((S.tag || 0) + up * (S.wash === 2 ? .3 : 1) - (S.wash === 1 ? .075 : S.wash === 2 && S.tag > .30 ? .03 : 0)); if (on && S.tag > .35) this.count('tags7'); if (was < .5 && S.tag >= .5 && !S.given.paint) { S.given.paint = 1; this.log(this.W.paint7, 'news'); } if (Math.round(was * 8) !== Math.round(S.tag * 8)) this.on('tag70', S.wash);
  }
  fareK() { return this.S.given.fare ? [1.38, .88] : [1, 1]; }
  // ---- factories. Every year somebody finds out that it is cheaper somewhere else
  facs() { return this.S.b.filter(b => this.def(b).fac && b.done >= 1 && !b.cls); }
  leaveDay() {
    const S = this.S, R = this.R, k = [.35, .7, 1, 1.25, 1.5][this.sl.strife], l = this.facs().filter(b => !(b.stay > S.t)); if (!S.cards.leave && l.length && S.t > 100 && S.t - (S.lvT ?? 60) > 34 && R() < .0055 * k * Math.min(5, l.length) * (S.gm.unions > 74 ? 1.25 : 1)) { S.lvI = R.pick(l).id; S.lvT = S.t; this.ask('leave', 6); }
    // what becomes of the floor: painters first, and when the street has become a good one, somebody with a kitchen island
    for (const b of S.b) { if (!b.cls) continue; if (!b.loft && !b.cond7) { if (S.t - b.cls > 12 && (this.idea('loft') || this.dates() > 2.4) && R() < .055 * (1 + (this.mod.fame || 0))) { b.loft = Math.max(1, S.t); this.count('lofts7'); this.log(this.W.loft7, 'news'); this.dirty = true; this.on('upgraded', b); } } else if (b.loft && S.t - b.loft > 90 && this.valAt(b) > .70 && R() < .012) { b.loft = 0; b.cond7 = 1; this.log(SCENES.loft.end, 'news'); this.count('condo7'); this.dirty = true; this.on('upgraded', b); } }
  }
  closeF(b) { if (!b || b.cls) return; const S = this.S, d = this.def(b), p = d.wk; b.cls = Math.max(1, S.t); b.w = 0; b.stop = 0; this.count('gone7'); S.gm.unions = Math.max(0, S.gm.unions - 4); this.log(this.W.leave7(d.n.toLowerCase(), p), 'bad'); this.dirty = true; this.on('upgraded', b); }
  off(b) { return !!b.cls; } asleep(b) { return !!b.cls; }
  rest(b) { b.note = b.loft ? 'Somebody is hammering, and somebody else is playing the saxophone.' : b.cond7 ? 'Seven apartments, and in each of them an iron column that nobody is allowed to paint.' : 'The windows are gray, and a calendar is still hanging in the office.'; b.why = b.loft || b.cond7 ? '' : this.W.shut7; }
  // ---- places at night. Most of them need young people, and an address that nobody else wants
  placesOf(k) { return k === 'loft' ? this.S.b.filter(b => b.loft) : this.S.b.filter(b => this.def(b).scene === k && b.done >= 1 && (!this.def(b).wk || b.w)); }
  // how much the rest of the country hears of it. It comes straight from the places, and so it is there as soon as a city has been opened
  get fameN() { let s = 0; for (const k in this.S.sc7) s += this.S.sc7[k].f || 0; return Math.min(150, s * .29); }
  sceneDay() {
    const S = this.S, hs = this.homes(); let sum = 0; for (const k in SCENES) { const o = S.sc7[k] ||= { f: 0, n: 0 }, l = this.placesOf(k); if (!l.length) { o.f = Math.max(0, o.f - .7); if (o.f < 5) o.n = 0; sum += o.f; o.g = 0; continue; } let best = -9; for (const b of l) { const [x, y] = this.mid(b), v = this.valAt(b); let q = 0; for (const h of hs) if (h.lv < 3 && Math.hypot(this.mid(h)[0] - x, this.mid(h)[1] - y) < 9) q += h.occ || 0; const yg = clamp(q / 170), g = k === 'rope' ? .50 * clamp((v - .22) / .45) * (.45 + .55 * clamp((S.tour || 0) / 60)) : .50 * clamp(1 - (v - .40) / .40, -.6, 1) * (.35 + .65 * yg); if (g > best) { best = g; o.b = b.id; o.v = +v.toFixed(2); } }
      const T = o.T = S.dedU?.[k] > S.t ? 0 : 100 * clamp(best * (S.gm.young < 30 ? .6 : 1) / .42 + .05 * Math.min(3, l.length - 1)); o.g = T - o.f; o.f = clamp(o.f + (T - o.f) * (T > o.f ? .0085 * (1 + 1.6 * (this.mod.fame || 0)) : .016), 0, 100); const n = SCENES[k].n;
      if (o.f >= 25 && o.n < 1) { o.n = 1; this.count('scenes'); this.log(this.W.scene(n), 'good'); this.on('scene70', k); } if (o.f >= 62 && o.n < 2) { o.n = 2; this.log(this.W.big7(n), 'good'); this.on('scene70', k); } if (o.n && o.f < 14 && best < .06) { o.n = 0; (S.dedU ||= {})[k] = S.t + 40; this.log(`${SCENES[k].end} ${this.W.dead7}`, 'news'); this.on('scene70', k); } sum += o.f; }
    S.c.fameM = Math.max(S.c.fameM || 0, this.fameN); S.c.fame = Math.floor(S.c.fameM);
  }
  // ---- visitors. They come because of what one hears, and stay away because of what else one hears
  crime7() { return clamp(.5 - (this.mod?.safe || 0) * .7 - (this.serve?.guard?.length ? .16 : 0) + (58 - this.S.mood) / 90, 0, 1) * [0, .5, 1, 1.25, 1.5][this.sl.crime]; }
  tourDay() { const S = this.S; let q = 0; for (const b of S.b) { const d = this.def(b); if (d.tour && b.done >= 1 && (!d.wk || b.w) && (!d.stages || S.works[b.k] === 'done')) q += d.stages ? 12 : 8 * d.tour; } const T = (3 + (this.fameN || 0) * .5 + q) * Math.max(.2, 1 + (this.mod.tourk || 0)) * [1, 1.2, 1.1, .8][this.season] * (1 - .5 * (S.tr7 || 0)) * (1 - .5 * this.crime7()) * clamp(S.pop / 500, .12, 1.15) * (S.darkU > S.t ? .1 : 1); S.tour = lerp(S.tour || 0, T, .16); S.c.tourM = Math.max(S.c.tourM || 0, S.tour); }
  // ---- the night without light. What happens in it depends on how things were on the day before
  lit7(day) { const S = this.S; if (!this.sl.wild || S.darkU > S.t) return; if (!S.given.night77 && day >= this.dayOf(NIGHT)) { S.given.night77 = 1; if (day < this.dayOf(NIGHT) + 5) return this.nightOut(); } if (this.hotK() > .45 && this.power < .86 && this.pwS > 0 && S.pop > 200 && S.t - (S.darkT ?? -99) > 60 && this.R() < .22 * this.st1('wild')) this.nightOut(); }
  calm7() { const S = this.S, idle = (this.idle || 0) / Math.max(1, this.adults()); return clamp((S.mood - 38) / 34 - clamp((idle - .06) * 2, 0, .5) + .28 * (this.svcF('cops') - 1) + .4 * (this.mod.calm || 0) + (S.gm.tenants - 50) / 160 - .10 * this.hotK() - .25 * (this.poor || 0)); }
  shops7() { return this.S.b.filter(b => { const d = this.def(b); return b.done >= 1 && !b.cls && (d.serve === 'market' || d.serve === 'shop' || b.k === 'disc7' || d.serve === 'ale' || d.fn1 === 'shop'); }); }
  nightOut() {
    const S = this.S, R = this.R, l = R.mix(this.shops7()), c = this.sl.crime ? this.calm7() : 1, q = clamp(c + R.r(-.08, .08)), st = this.st1('crime'); S.darkU = Math.floor(S.t) + 1.9; S.darkT = S.t; this.count('nights7'); let n = 0; if (q < .60) n = Math.max(1, Math.round(l.length * (q < .30 ? .46 - .5 * q : .18 * (1 - q)) * Math.min(1.3, st))); n = Math.min(n, l.length); this.log(this.W.night, 'bad');
    for (const b of l.slice(0, n)) { b.done = Math.min(b.done, .35); b.loo = S.t + 8; S.m = Math.max(0, S.m - Math.round((8 + (this.def(b).m || 60) * .16) * this.mk())); this.on('upgraded', b); } S.nt7 = { n, q: +q.toFixed(2) }; S.mixT = S.t + 14; if (!n) { this.count('goodnight'); this.buff('night7', { mood: 4, births: .5, arrive: .05 }, 20, 'Everybody was on the street, and nothing happened'); for (const g of GK) S.gm[g] = Math.min(100, S.gm[g] + 3); }
    else { this.buff('night7', { mood: n > 4 ? -6 : -1.5, tourk: n > 4 ? -.2 : -.05 }, n > 4 ? 22 : 10, 'The night without light'); if (this.sl.fire) for (let k = 0; k < Math.ceil(n / 3); k++) { const h = this.homes().filter(b => !b.burn && (b.shell || (b.cd ?? 1) < .5)); if (h.length) this.ignite(R.pick(h)); } } S.ntU = S.t + 1.1; this.dirty = true; this.on('dark', 1); this.on('night70', { n, q });
  }
  // what one hears about it on the next morning
  dawn7() { const S = this.S, o = S.nt7; if (S.ntU && S.t >= S.ntU) { S.ntU = 0; this.log(!o.n ? this.W.nightGood : o.q >= .30 ? this.W.nightSome(o.n) : this.W.nightBad(o.n), o.n ? 'bad' : 'good'); } if (S.mixT && S.t >= S.mixT) { S.mixT = 0; if (S.given.mix) return; S.given.mix = 1; if (this.placesOf('court').length) { const q = S.sc7.court ||= { f: 0, n: 0 }; q.f = Math.min(100, q.f + 18); this.log(this.W.nightMix, 'news'); } } }
  hushNow() { return this.S.darkU > this.S.t; }
  pwK() { return this.S.darkU > this.S.t ? 0 : 1; }
  // fans and the first cooling machines all run on the same evening
  grid() { super.grid(); const h = this.hotK(); if (h) { let u = 0; for (const b of this.homes()) if (b.has?.power) u += (b.occ || 0) * [.004, .010, .022, .040, .052][b.lv] * h; for (const b of this.S.b) { const d = this.def(b); if (d.fn === 'office' && b.w && b.done >= 1) u += (d.el || 0) * .9 * h; } this.pwU += u; this.coolU = u; } else this.coolU = 0; if (this.S.sav.includes('signs')) this.pwU *= .95; this.power = this.pwU ? Math.min(1, this.pwS / this.pwU) : 1; }
  // ---- snow
  snowDay() { const S = this.S; if (this.season !== 3 || !this.sl.wild || S.snowU > S.t || S.heat > 37 || S.t - (S.snoT ?? 0) < 14 || this.R() > .05 * this.st1('wild')) return; S.snoT = S.t; S.snowU = S.t + this.R.r(1.2, 2.4); this.dirty = true; this.on('snow70', 1); }
  // ---- questions
  cardCost(k, i) { const S = this.S; if (k === 'strike') return i > 1 ? 0 : Math.round((20 + S.pop * .55 * SVC[S.stK]?.w * 6) * this.mk() * (i ? .5 : 1)); if (k === 'leave') { const b = this.byId.get(S.lvI); return i || !b ? 0 : Math.round((36 + (this.def(b).m || 100) * .62 + S.pop * .03) * this.mk()); } return 0; }
  cardWhy(k, i) { return k === 'strike' && i === 0 && this.S.bd7 ? 'The board says no' : ''; }
  cardDo(k, i, self) {
    const S = this.S, g = (q, v) => { S.gm[q] = clamp(S.gm[q] + v, 0, 100); }; if (!S.cards[k]) return ''; const no = this.cardWhy(k, i), c = this.cardCost(k, i); if (no) { if (!self) return no; i = 2; } else if (c && S.m < c) { if (!self) return 'Not enough dollars'; } else S.m -= c; delete S.cards[k]; this.count('cards70'); this.dirty = true;
    if (k === 'strike') { const q = S.stK; if (i === 0) { S.str7[q] = S.t; g('unions', 10); g('banks', -4); if (S.svc[q] < 2) S.svc[q]++; } else if (i === 1) { g('unions', 4); if (this.R() < .62) S.str7[q] = S.t; else S.str7[q] = Math.min(S.str7[q], S.t + 3); } else { g('unions', -3); g('banks', 3); } if (S.str7[q] <= S.t) { delete S.str7[q]; this.log(this.W.back7(SN[q]), 'good'); this.on('strike70', ''); } }
    if (k === 'leave') { const b = this.byId.get(S.lvI); if (b && !b.cls) { if (i === 0) { b.stay = S.t + 192; g('unions', 5); this.count('stay7'); this.log(this.W.stay7(this.def(b).n.toLowerCase()), 'good'); } else this.closeF(b); } } this.on('card50', ''); return '';
  }
  // ---- the numbers, the mood and the groups
  setRent(i) { const S = this.S; if (i === S.rent) return ''; if (S.t < (S.rentT || 0)) return 'People have to get used to the last rule first'; const a = RENTS[S.rent], b = RENTS[i]; S.rent = i; S.rentT = S.t + 14; S.gm.tenants = clamp(S.gm.tenants + (b[3] - a[3]) * 1.3, 0, 100); S.gm.landl = clamp(S.gm.landl + (b[4] - a[4]) * .7, 0, 100); this.count('rents7'); this.dirty = true; this.on('rent70', i); return ''; }
  modsMore(m, add) {
    const S = this.S, G = this.gm0, sh = this.shifts || 0, F = k => this.svcF(k), tr = S.tr7 || 0, ap = (this.jamAvg || 0), rule = RENTS[S.rent]; this.modsCity(add); m.arrive += this.pull() + [-.04, 0, .01, -.01, -.04][S.rent] - .10 * (S.darkU > S.t ? 1 : 0) + .0010 * (this.fameN || 0) + .012 * Math.min(4, this.placesOf('loft').length); m.tax += this.T.tax[this.sl.money] + (S.given.tuit ? .01 : 0); m.value += rule[5] * .22; m.sick += Math.min(.25, (this.avgSmoke || 0) * .22) + .14 * tr - .20 * (F('heal') - 1) + .3 * clamp((this.coldP || 0) / Math.max(20, S.pop)); m.fire += .06 + (m.firek || 0) + .30 * (1 - F('fire')) + .25 * (this.badK || 0);
    m.safe += .20 * (F('cops') - 1) - (m.crimek || 0) * .8 - clamp((this.poor || 0) * .30, 0, .28) - (S.darkU > S.t ? .3 : 0) - .02 * Math.min(8, this.shellN || 0); for (const k of S.sav) for (const q in SAVES[k][4]) if (q !== 'line7' && q !== 'mood') m[q] = (m[q] || 0) + SAVES[k][4][q]; const sk = this.shock(); for (const k of S.sav) m.mood += SAVES[k][3] * (sk ? .45 : 1) + (SAVES[k][4].mood || 0); if (S.sav.includes('lamps')) m.safe -= .05;
    m.ideas += .16 * (F('school') - 1) + .10 * (F('book') - 1) - (S.given.tuit ? .05 : 0) - (sh > 1 ? sh > 2 ? .20 : .11 : 0) + .02 * Math.min(4, this.placesOf('loft').length); m.schoolk = (m.schoolk || 0) + .4 * (F('school') - 1); m.move += (this.trainOn() ? .14 * (F('train') - 1) + .03 * this.yards() - (S.wash === 1 ? .015 : 0) : 0) - (S.snowU > S.t ? .28 : 0) - .10 * (S.line7 || 0); m.mood += .9 * (F('park') - 1) + .3 * (F('book') - 1) - 1.6 * tr - (this.badK || 0) * 1.2 + (S.wash === 2 ? .2 : 0); if (S.bd7) { m.build -= .12; m.slots = (m.slots || 0) - 1; } m.crash = (m.crash || 0) + (S.snowU > S.t ? 1.5 : 0);
    const own = S.b.length ? this.crime7() : 0; G.tenants += rule[3] * 2.4 - 9 * tr - 9 * (this.badK || 0) - 14 * clamp((this.coldP || 0) / Math.max(20, S.pop)) + 2.5 * (F('school') + F('heal') - 2) - (S.given.fare ? 2 : 0); G.landl += rule[4] * .9 - 5 * (this.barK() - 1) * .5 + 4 * clamp((this.richK ?? .3) - .2) - 4 * own - 3 * (F('fire') < .8 ? 1 : 0); G.unions += 20 * (this.svcAll() - 1) + 3 - 16 * clamp((this.idle || 0) / Math.max(20, this.adults()) - .10) - (S.bd7 ? 5 : 0) + (this.facs().length > 3 ? 2 : 0); G.banks += 4 - 11 * clamp(this.owed7() / this.base7(), 0, 1.3) + 5 * (S.trust - .6) - 5 * own + (S.bd7 ? 4 : 0) - 5 * (this.svcAll() - 1); G.young += -2 + Math.min(14, (this.fameN || 0) * .12) - (S.given.tuit ? 5 : 0) - (sh > 1 ? 3 : 0) + 4 * (F('book') - 1) + (S.wash === 1 ? -3 : S.wash === 2 ? 4 : 1) - (S.sl.war > 1 && this.dates() < 5.2 ? 3 : 0);
  }
  eff(b, d) { const S = this.S; let e = super.eff(b, d); if (d.svc) e *= clamp(.35 + .65 * this.svcF(d.svc), .15, 1.25); if (b.loo > S.t) e *= .4; if (d.fn === 'office' && S.sav.includes('sixty')) e *= .97; if (S.snowU > S.t && (d.truck || d.fn === 'ship')) e *= .7; return e; }
  servedMore(hs) { super.servedMore(hs); let r = 0, a = 0; for (const b of hs) { const o = b.occ || 0; a += o; if (b.lv > 2) r += o; } this.richK = a ? r / a : 0; }
  near1(b) { const [x, y] = this.mid(b); b.tr = this.trAt(x, y); b.shn ??= 0; }
  classOf(b) { const H = b.has || {}, c1 = b.cd ?? 1; if (b.shell) return 0; let c = b.md === 1 ? .8 : b.md === 2 ? 2 : [1.4, 2.9, 4.1, 5.2, 6][b.lv]; if (b.lv < 3) { if (!H.work) c -= b.lv < 2 ? .9 : .7; if (b.lv < 2) c += (H.learn ? .2 : 0) + (H.heal ? .15 : 0) + (H.power ? .2 : 0) + (H.ride ? .25 : 0) - (b.rent ? .4 : 0) - 1.2 * (this.S.gap || 0); c -= .25 * Math.min(4, b.shn || 0) + .5 * (b.tr || 0) + (b.nf ? .4 : 0); c = Math.min(c, 4.4); } return c - 1.7 * clamp((.62 - c1) / .5); }
  // ---- what an address is worth: the middle of the island, the rivers and the heights. A creek smells, and nobody wants to look at an empty house
  val0(i) { const n = this.n, x = i % n, y = i / n | 0, isl = x < n * .60 && y > n * .13, l = this.lvl[i], w = this.wd[i]; return .27 + .035 * Math.min(3, l) + (isl ? .055 + .05 * clamp(1 - Math.abs(y / n - .47) / .22) : 0) + (w < 7 ? .07 * (1 - w / 7) : 0) + this.see[i] * .05 + (this.L.tree[i] ? .015 : 0) - (this.kd[i] < 5 ? .10 * (1 - this.kd[i] / 6) : 0); }
  valMore2(V) {
    super.valMore2(V); const S = this.S, n = this.n, put = (x, y, r, v) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = Math.floor(x) + a, Y = Math.floor(y) + b, d = Math.hypot(a, b); if (d <= r + .3 && this.inb(X, Y)) V[Y * n + X] -= v * (1 - .6 * d / (r + .5)); } }; for (const b of S.b) if (b.shell && !b.sw || b.cls && !b.loft && !b.cond7) put(...this.mid(b), 3, b.shell ? .055 : .035); else if (b.loft || b.cond7) put(...this.mid(b), 3, -.03); for (const i in S.lots) put(i % n, i / n | 0, 2, .022); const t = S.tr7 || 0; if (t > .08) for (const b of this.homes()) { const [x, y] = this.mid(b); V[Math.floor(y) * n + Math.floor(x)] -= .12 * this.trAt(x, y); }
  }
  rents() {
    const S = this.S, k = [0, 0, .55, .4, 1.7][S.rent]; let q = 0; for (const b of this.homes()) { b.rent = k && !b.shell && b.lv < 2 && !b.md && b.val > (S.rent > 3 ? .56 : .68) ? 1 : 0; if (b.rent) q += (b.val - .5) * (b.occ || 0) * .012 * k; } S.pushA = (S.pushA || 0) + q; if (S.pushA >= 4 && S.t - (S.pushT ?? -99) > 20) { const n = Math.min(16, Math.floor(S.pushA)); S.pushA = 0; S.pushT = S.t; S.pop = Math.max(8, S.pop - n); this.count('pushed', n); S.gm.tenants = Math.max(0, S.gm.tenants - 2); this.log(this.W.push(n), 'bad'); this.on('leave', n); }
  }
  // better houses pay more, houses that nobody repairs pay late
  taxK(b) { return (1 + RENTS[this.S.rent][5]) * ((b.cd ?? 1) < .32 ? .55 : (b.cd ?? 1) < .52 ? .84 : 1); }
  // ---- through the day
  makes(g) { return this.S.b.reduce((a, b) => { const o = this.def(b).make; return a + (o?.out?.[g] && b.done >= 1 && b.w ? o.out[g] / o.days * Math.min(1, b.w / this.def(b).wk) : 0); }, 0); }
  urge(b) { const S = this.S, d = this.def(b); return d.fn === 'ship' ? (b.cg || 'oil') === 'oil' && (S.g.oil || 0) < 200 || b.cg === 'grain' && this.days() < 14 ? 15 : 8 : b.k === 'truckf' || b.k === 'fishm7' || b.k === 'meat7' ? 6 : b.k === 'powerst' || b.k === 'subst' ? 9 : d.bags ? 8 : d.move || d.dump ? 7 : d.scene ? 6 : b.k === 'superm' || b.k === 'groc' ? 8 : 0; }
  berths() { return super.berths() + (this.mod.trade || 0) * 2; }
  // what ships and trains leave behind in the city. A container port counts as four piers
  dues(d) { const S = this.S, V = { pier: 1, freight: 1.7, cont7: 3.4, oilt7: 1.5 }, P = S.b.filter(b => V[b.k] && b.done >= 1), n = P.reduce((a, b) => a + (b.w || 0) / this.def(b).wk * V[b.k], 0), q = !n ? 0 : Math.min(1, this.berths() / n) * this.T.dock * this.yield1(); let m = 0; for (const b of P) { const e = q * (b.w || 0) / this.def(b).wk * V[b.k]; b.earn = lerp(b.earn || 0, e, Math.min(1, d * 1.4)); m += e; } S.m += m * d; this.due1 = m; this.dueN = n; }
  // a hotel lives from visitors, and a cellar from what people say about it
  earnK(b, K) { if (K >= 0) return this.svcEarn(b); const d = this.def(b), S = this.S; let q = super.earnK(b, K); if (d.tour) q *= 1 - .4 * Math.min(1, d.tour) + .8 * Math.min(1, d.tour) * clamp((S.tour || 0) / 80, 0, 1.7); if (d.scene) q *= .55 + (S.sc7[d.scene]?.f || 0) / 72; if (b.loo > S.t) q *= .3; if (S.darkU > S.t) q *= .2; return q; }
  // a firehouse that has been cut costs less
  svcEarn(b) { const d = this.def(b); return d.svc ? clamp(STEPF[this.S.svc[d.svc]], .4, 1.4) : 1; }
  liveMore(d) {
    const S = this.S, m0 = this.m0 ?? S.m; this.liveCity(d, WANT); this.fillUp(d); this.dues(d); const c = this.svcSum(), can = Math.max(0, S.m); this.svcM = c; if (can < c * d) { S.m = 0; if (!this.broke) { this.broke = 1; this.dirty = true; this.on('paper70', 'broke'); } } else { S.m -= c * d; if (this.broke && S.m > c * 1.5) { this.broke = 0; this.dirty = true; } }
    const v = (S.tour || 0) * this.T.tour * this.yield1(); this.visM = v; S.m += v * d; let nm = 0; if (this.mod.night) nm += (this.built('cellar7').length * 3 + this.built('salsa7').length * 5) * this.mod.night; if (this.mod.shopk) nm += (this.built('dept7').length * 10 + this.built('disc7').length * 3 + this.built('superm').length * 2) * this.mod.shopk; for (const b of S.b) if (b.cond7) nm += 5; else if (b.loft) nm += .8; nm *= this.yield1(); this.nightM = nm; S.m += nm * d; this.m0 = S.m; this.net7 = lerp(this.net7 ?? S.n7 ?? 0, clamp((S.m - m0) / Math.max(1e-6, d), -400, 900), Math.min(1, d * .12)); S.n7 = +this.net7.toFixed(2);
  }
  moodOf(b, H, m) {
    const S = this.S, pk = this.sl.picky, c = b.cd ?? 1; m += RENTS[S.rent][3] * (b.lv < 3 ? .8 : -.15) + (c - .62) * (7 + pk * 1.2); if (b.ch7) m -= 9 + 2.5 * pk; m -= (b.tr || 0) * (4.4 + pk) + Math.min(5, (b.shn || 0) * 1.4); if (b.nf) m -= 2 + pk * .8; if ((this.shifts || 0) > 1 && b.has?.learn) m -= .8 * this.shifts; m -= (S.line7 || 0) * 5 * this.carShare(b); if (S.darkU > S.t) m -= 2; const h = this.hotK(); if (h) m -= h * (b.lv > 2 ? 1 : 3.2) * (.7 + .15 * pk) * (S.b.some(q => (q.k === 'pool' || q.k === 'beach7') && q.done >= 1 && q.w) ? .6 : 1); if (b.has?.ride && this.trainOn()) m += 1.6 * (this.svcF('train') - 1); return this.moodCity(b, H, m);
  }
  // the line under the avenue stands still as long as nobody lends the city anything
  construct(d) { const l = this.owedStop() ? this.S.b.filter(b => this.def(b).paper && b.done < 1).map(b => [b, b.done]) : []; super.construct(d); for (const [b, q] of l) { b.done = q; b.why = 'There is no money for it at the moment. The planks are lying over the hole'; } }
  owedStop() { return !!this.S.bd7 || !!this.S.given.shut7 && !this.S.given.open7; }
  dayMore(day) {
    const S = this.S; this.heatDay(); this.dayCity(day); this.houseDay(); this.coldDay(); this.oilDay(); this.paperDay(); this.strikeDay(); this.trashDay(); this.trainDay(); this.leaveDay(); this.sceneDay(); this.tourDay(); this.snowDay(); this.lit7(day); this.dawn7(); this.cardsDay(); this.rents(); this.wrecks();
    S.c.votes = Math.max(S.c.votes || 0, S.chief ? 1 : 0); S.c.guarded = Math.max(S.c.guarded || 0, this.homes().filter(b => b.has?.guard && !b.shell).length); if (day % 3 === 0) this.valT = undefined; if (S.boughtN > 0 && S.t - (S.boughtT ?? -99) > 4) { S.boughtT = S.t; this.log(this.W.bought(S.boughtN), 'bad'); this.on('leave', Math.min(12, S.boughtN)); S.boughtN = 0; } if (this.power < .72 && this.pwS > 0 && this.sl.strife && S.t - (S.brnT ?? -99) > 40 && !(S.darkU > S.t)) { S.brnT = S.t; this.log(this.W.blackout, 'bad'); this.on('dark', 1); }
  }
  gone(b) { const g = this.S.gm; g.tenants = Math.max(0, g.tenants - 1.2); g.landl = Math.max(0, g.landl - .4); }
  // ---- what some places make
  garden(b, D, k, d, sea) {
    const x = g => Math.max(.3, 1 + this.mod.crop * .6) * (1 + (this.mod['x_' + g] || 0)); if (b.k === 'meat7') { if ((this.S.g.meat || 0) >= (b.lim ?? this.limit('meat'))) { b.why = 'Enough in store for now'; return; } b.note = ['Lamb, for Easter.', 'Ice from the ceiling, and everybody is standing under it.', 'Turkeys, four thousand of them, in one week.', 'Oxen from Nebraska, frozen as hard as a door.'][sea]; this.gain('meat', [2.2, 2.0, 2.6, 2.3][sea] * k * (1 + (this.mod.x_meat || 0)), b); return; }
    b.note = ['Lettuce and radishes.', 'Tomatoes, corn and basil.', 'Pumpkins, and a sign on which it says how many.', 'Potatoes from the cellar, and fir trees until Christmas.'][sea]; this.gain('fruit', [4.6, 6.0, 5.0, 2.8][sea] * k * x('fruit'), b);
  }
  fishing(b, D, k, d, sea) { if ((this.S.g.fish || 0) >= (b.lim ?? this.limit('fish'))) { b.why = 'Enough in store for now'; return; } b.note = ['Shad from the river, for three weeks.', 'Bluefish, and clams by the bushel.', 'Striped bass, and a tuna as heavy as a piano.', 'Cod, and gloves without fingers.'][sea]; this.gain('fish', [2.6, 2.8, 2.9, 2.0][sea] * k * (1 + (this.mod.x_fish || 0)) * (this.S.snowU > this.S.t ? .4 : 1), b); }
  show(id) { const S = this.S, d = this.A.shows.find(s => s.id === id); if (d?.from && this.dates() < d.from) return 'The ships are still being painted. They come in the summer of 1976'; const r = super.show(id); if (!r && d?.fame) { const o = S.sc7[d.fame] ||= { f: 0, n: 0 }; o.f = Math.min(100, o.f + 5); } return r; }
  eventMore(e) {
    const S = this.S, sl = this.sl; if (e.shock) S.given['shk' + e.shock] = 1; if (e.ease) S.given.eas1 = 1; if (e.pap === 'day') S.given.fund = 1; if (e.pap === 'drop') { S.given.drop = 1; this.on('paper70', 'drop'); } if (e.pap === 'loan') S.given.wash = 1; if (e.cut7 && S.bd7) { for (const k of SK) if (S.svc[k] > 0) S.svc[k]--; this.count('cuts7', 8); } if (e.strike && sl.strife) this.walkout(e.strike); if (e.close7) { const b = this.facs().find(b => b.k === e.close7); if (b) this.closeF(b); }
    if (e.scene) { const k = e.scene === 'ropeless' ? 'rope' : e.scene, o = S.sc7[k]; if (e.scene === 'ropeless') { if (o) o.f = Math.max(0, o.f - 14); } else if (this.placesOf(k).length) { const q = S.sc7[k] ||= { f: 0, n: 0 }; q.f = Math.min(100, q.f + 14); } } if (e.presst) for (const b of this.built('press')) b.stop = S.t + e.presst * YR / 365; if (e.night) { S.given.night77 = 1; if (sl.wild) this.nightOut(); } if (e.snow && sl.wild) { S.snowU = S.t + e.snow; S.snoT = S.t; this.on('snow70', 1); } if (e.cold && sl.wild) S.coldU = S.t + e.cold; if (e.wire7) { S.wireU = S.t + 3; this.on('wire70', 1); } if (e.over) S.given.over = 1; if (e.gain) S.m += Math.round(e.gain * clamp(S.pop / 1200, .2, 1.4)); this.dirty = true;
  }
  taxLines() { const l = this.sl.tax, o = l < 1 ? [['all', 'One share from everyone']] : [...(l < 3 ? [['homes', 'Homes']] : [['small', 'Tenements and walk-ups'], ['big', 'Brownstones and better']]), ...(l < 2 ? [['trade', 'Work of every kind']] : [['banks', 'Offices, stores and hotels'], ['unions', 'Factories, docks and markets'], ['young', 'Records, galleries and cellars'], ['tenants', 'Bodegas, diners and bakeries']])]; if (l > 3) o.push(['guest', 'Tolls, on every trade']); return o; }
  jobDone(k, score) {
    const S = this.S, out = {}, q = clamp(score), y = 1 + this.dates() * .10, g = (p, v) => { S.gm[p] = Math.min(100, S.gm[p] + v); }, fame = (p, v) => { const o = S.sc7[p]; if (o) o.f = Math.min(100, o.f + v); }; S.jobs[k] = this.turnNo; this.count('jobs'); this.count('j:' + k); if (k === 'turn7') { this.buff('turn7', { fame: .04 + .10 * q, mood: .6 + 1.2 * q }, 14, 'Nobody has heard a hole'); g('young', 2 + 5 * q); fame('court', 2 + 7 * q); fame('rope', 1 + 3 * q); }
    if (k === 'stick7') { this.buff('stick7', { mood: 1 + 1.8 * q, crimek: -.02 - .05 * q }, 14, 'Two sewers'); g('tenants', 2 + 4 * q); } if (k === 'line7') { this.buff('line7', { mood: .5 + 1.1 * q, move: .02 + .04 * q }, 12, 'Everybody waits for his turn'); S.line7 = (S.line7 || 0) * (1 - .5 * q); g('unions', 1 + 3 * q); g('tenants', 1 + 2 * q); } if (k === 'wall7') { this.buff('wall7', { fame: .04 + .08 * q, value: .01 + .02 * q }, 16, 'Ninety feet of wall'); S.tag = Math.max(0, (S.tag || 0) - .06 - .14 * q); fame('court', 1 + 3 * q); g('young', 2 + 4 * q); }
    const m = Math.round((26 * tried(q) + 84 * q) * y); S.m += m; out.$ = m; return out;
  }
}
// when the oil is short: from the autumn of 1973 to the next spring, and once more in the summer of 1979
const SH = [at(1973, 10, 18), at(1974, 3, 18), at(1979, 6, 12), at(1979, 9, 5)], NIGHT = at(1977, 7, 13), SN = { cops: 'The policemen', fire: 'The firemen', trash: 'The trash men', school: 'The teachers', heal: 'The nurses and the orderlies', train: 'The train drivers', park: 'The gardeners', book: 'The librarians' };
D70.Game = D70Game; D70.purse = G => 38 + G.pop * .046; D70.walk = 9;
D70.begin = G => { const S = G.S, R = G.R; yard(G); for (const b of S.b) if (b.k === 'home') b.cd = +R.r(.62, .94).toFixed(3); S.heat = WARM7[0]; };
export { D70, ROUTES, SETS, COLOR, BANKS, GRADES, RESCUE, SVC, STEPF, STEPN, RENTS, CONDS, SAVES, BARREL, SCENES, SH, SN };
