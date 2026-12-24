// Sumer's own rules, on top of the shared ones in sim.js: canals and silt, floods, fields and salt, debts on clay tablets,
// mudbrick that wears away, a city that rises on its ruins, and the favour of the gods.
import { Game } from '../sim.js'; import { WATER, GRASS } from '../land.js'; import { clamp, lerp, tried } from '../util.js'; import { SUMER, GODS, CROPS } from './sumer.js';
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], MAXUP = 6;
export class SumerGame extends Game {
  setup() {
    const S = this.S, n = this.n, z = n * n; this.dug = new Uint8Array(z); this.lvl = new Uint8Array(z); this.dyke = new Uint8Array(z); this.wet = new Uint8Array(z); this.under = new Uint8Array(z); this.bands = (this.place.bandIds || []).map(k => this.A.bands.find(b => b.id === k)).filter(Boolean); this.gods = GODS[this.place.gods] || GODS.sumer;
    for (const i of S.can) { this.dug[i] = 1; this.L.t[i] = WATER; this.L.tree[i] = 0; this.L.item[i] = 0; } for (const i in S.lev) this.lvl[i] = S.lev[i]; for (const i of S.dyk) this.dyke[i] = 1; this.flow();
  }
  get fy() { return Math.floor((this.S.t + 12) / 24); }
  homes() { return super.homes().filter(b => !b.ruin); }
  movable(b) { return b.k === 'home' ? b.lv < 1 : !!this.def(b).dec; }
  muddy(b) { const d = this.def(b); return d.home ? b.lv > 0 : !!d.mud; }
  tiles(b) { const [w, h] = this.size(b.k, b.r), l = []; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) l.push((b.y + j) * this.n + b.x + i); return l; }
  // ---- water: from the river along every canal that is not choked, until it gives out
  flow() {
    const n = this.n, t = this.L.t, S = this.S, D = new Int16Array(n * n), lim = (20 + (this.mod?.flow || 0)) * (1 - Math.min(.8, this.mod?.low || 0)); let q = []; this.wet.fill(0); for (let i = 0; i < n * n; i++) if (t[i] === WATER && !this.dug[i]) this.wet[i] = 1; const nb = (i, f) => { const x = i % n, y = i / n | 0; for (const [a, b] of N4) if (this.inb(x + a, y + b)) f((y + b) * n + x + a); }; for (const i of S.can) if ((S.silt[i] || 0) < 1) { let r = 0; nb(i, j => { if (this.wet[j] === 1 && !this.dug[j]) r = 1; }); if (r) { D[i] = 1; q.push(i); } } for (const i of q) this.wet[i] = 1; while (q.length) { const w = []; for (const i of q) if (D[i] < lim) nb(i, j => { if (this.dug[j] && !D[j] && (S.silt[j] || 0) < 1) { D[j] = D[i] + 1; this.wet[j] = 1; w.push(j); } }); q = w; } this.fd = D; this.fieldsDirty = true;
  }
  // is there running water within r squares: any water, or only a canal
  watered(b, r = 1, canal = false) { const [w, h] = this.size(b.k, b.r || 0); for (let x = b.x - r; x < b.x + w + r; x++) for (let y = b.y - r; y < b.y + h + r; y++) if (this.inb(x, y)) { const i = y * this.n + x; if (this.wet[i] && (!canal || this.dug[i])) return true; } return false; }
  // a field drinks from a canal. Beside the Nile the river will do, and on an island only springs are sweet
  drinks(b) { const r = 1 + (this.mod?.reach || 0); if (this.place.springs) { const [x, y] = this.mid(b); return (this.serve?.water || []).some(([a, c]) => Math.hypot(a - x, c - y) <= 5.2 + r); } return this.watered(b, r, !this.place.bank); }
  can(k, x, y, r = 0, self = 0) {
    const i = y * this.n + x, d = this.A.b[k]; if (d?.tool || d?.path) { if (!this.inb(x, y)) return 'Off the edge of the land'; if (!this.owned(x, y)) return 'You have not claimed this land yet'; if (this.occ[i]) return 'Something is already here'; if (this.dyke[i]) return d.tool === 'levee' ? 'There is a levee here already' : 'There is a levee here'; const w = this.L.t[i] === WATER; if (d.path) return this.path[i] ? 'Already a path' : ''; if (w) return this.dug[i] ? 'There is a canal here already' : 'This is the river'; if (d.tool === 'levee' && this.path[i]) return 'There is a path here'; return ''; }
    const why = super.can(k, x, y, r, self); if (why || d?.clear) return why; const [w, h] = this.size(k, r); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (this.dyke[(y + b) * this.n + x + a]) return 'There is a levee here'; if (k === 'harbour' && !this.watered({ k, x, y, r }, 1)) return 'There is no water in this canal'; return '';
  }
  setPath(x, y, on) { const i = y * this.n + x, br = on && this.inb(x, y) && this.L.t[i] === WATER; if (br && this.S.m < 3) return false; if (!super.setPath(x, y, on)) return false; if (br) { this.S.m -= 3; this.count('bridges'); } return true; }
  tool(k, x, y, on) { return k === 'canal' ? this.dig(x, y, on) : this.bank(x, y, on); }
  dig(x, y, on) {
    const S = this.S, i = y * this.n + x; if (on) { const w = this.can('canal', x, y); if (w) return w; if (S.m < 2) return 'Not enough silver'; S.m -= 2; this.scrub(i); this.dug[i] = 1; this.L.t[i] = WATER; S.can.push(i); this.count('canals'); } else { if (!this.dug[i]) return 'There is no canal here'; this.dug[i] = 0; this.L.t[i] = GRASS; S.can = S.can.filter(j => j !== i); delete S.silt[i]; } this.near.clear(); this.flow(); this.dirty = true; this.on('canal', { x, y }); return '';
  }
  bank(x, y, on) { const S = this.S, i = y * this.n + x; if (on) { const w = this.can('levee', x, y); if (w) return w; if (S.m < 3) return 'Not enough silver'; S.m -= 3; this.scrub(i); this.dyke[i] = 1; S.dyk.push(i); this.count('levees'); } else { if (!this.dyke[i]) return 'There is no levee here'; this.dyke[i] = 0; S.dyk = S.dyk.filter(j => j !== i); } this.on('levee', { x, y }); return ''; }
  // ---- the numbers this age adds
  modsMore(m, add) { const c = {}; for (const b of this.S.b) { const d = this.def(b); if (b.done >= 1 && !b.ruin) { if (d.fx1) add(d.fx1); if (d.god && b.w) { const g = b.god || 0; c[g] = (c[g] || 0) + 1; if (c[g] <= 3) add(this.gods[g][2]); } } }
    this.pace(m);
  }
  // how fast families come, and how much silver the city takes, by difficulty and by how big it has grown
  pace(m) {
    const sl = this.sl, pop = this.S.pop, big = clamp((pop - 150) / 200), grow = [.25, .12, 0, -.05, 0][sl.picky] - [.2, .15, .35, .43, .3][sl.picky] * big; m.arrive += grow; m.births += grow; m.tax -= [.45, .3, 0, 0, 0][sl.money] * clamp((pop - 60) / 150);
  }
  // until the city can work copper, clay sickles and wooden hoes are all anyone expects
  eff(b, d) { const e = super.eff(b, d), bare = this.sl.goods >= 1 && d.cat !== 'care' && !d.make?.out?.tools && (this.S.g.tools || 0) < 1; return bare && !this.idea('furnace') ? e / .78 : e; }
  served() {
    this.near.clear(); const S = this.S; this.mends = []; this.crews = []; for (const b of S.b) if (b.done >= 1 && !b.ruin && b.w) { const d = this.def(b); if (d.mend) this.mends.push([b, ...this.mid(b), this.radius(b)]); if (d.crew) this.crews.push([b, ...this.mid(b), this.radius(b)]); } for (const b of S.b) b.up = this.lvl[b.y * this.n + b.x]; const f = [this.mod.flow, this.mod.low, this.mod.reach].join(); if (f !== this.lastFlow) { this.lastFlow = f; this.flow(); this.on('canal', {}); }
  }
  radius(b) { return super.radius(b) + (this.def(b).serve ? .3 * (this.lvl[b.y * this.n + b.x] || 0) : 0); }
  lawSlots() { return 1 + Math.min(4, Math.floor(this.S.pop / 130)) + (this.S.b.some(b => b.k === 'council' && b.done >= 1 && !b.ruin) ? 1 : 0); }
  backCost() { return super.backCost() * 3; } get slotStep() { return 130; }
  taxLines() { const l = this.sl.tax, o = l < 1 ? [['all', 'One share from everyone']] : [...(l < 3 ? [['homes', 'Homes']] : [['small', 'Huts and brick houses'], ['big', 'Yard houses and better']]), ...(l < 2 ? [['trade', 'Work of every kind']] : [['farm', 'The share of the harvest'], ['make', "The makers' share"], ['merch', "The merchants' share"]])]; if (l > 3) o.push(['guest', 'The harbor toll, on every trade']); return o; }
  // ---- fields. A farming year runs from one sowing to the next
  off(b) { if (b.ruin) return true; if (b.k === 'field') { const s = this.season; if (s === 1 || (s === 2 && b.sow >= 1) || (s === 0 && b.cut >= 1) || (b.rest === this.fy)) return true; if (s === 3) return true; } if (b.k === 'grove') return this.season !== 2; return false; }
  rest(b, d) { if (b.ruin) { b.why = 'It has crumbled'; return; } b.why = ''; if (b.k !== 'field') return; const s = this.season; b.note = b.rest === this.fy ? 'Resting this year. The salt is going down.' : s === 1 ? 'Cut and empty until sowing time.' : s === 2 ? 'Sown.' : s === 3 ? 'Growing.' : 'The harvest is in.'; }
  urge(b) { return b.k === 'field' ? (this.season === 0 ? 12 : 8) : b.k === 'grove' ? 6 : 0; }
  crop0(b) { return CROPS[b.crop] || CROPS.barley; }
  dryWhy() { return this.place.springs ? 'No well is near enough to water this field' : 'No canal brings water to this field'; }
  quality(b) { const c = this.crop0(b); return clamp(c.q[0] - c.q[1] * (b.salt || 0), .04, 1); }
  field(b, D, k, d, sea) {
    const c = this.crop0(b); b.note = ''; if (sea === 2) { b.note = 'Sowing'; b.sow = Math.min(1, (b.sow || 0) + k / D.wk / 3.4); if (!this.drinks(b)) b.why = this.dryWhy(); return; } if (sea !== 0) return; if (!(b.sow > .05)) { b.why = 'Nothing was sown here'; return; } b.note = 'Harvesting'; const s = Math.min(1 - (b.cut || 0), k / D.wk / 3.2); if (s <= 0) return; b.cut = (b.cut || 0) + s; const y = c.y * s * b.sow * clamp(b.gr || 0) * this.quality(b) * (1 + this.mod.crop) * (1 + (this.S.fav - 50) / 500) * (b.mud1 ? 1.12 : 1) * (b.bound ? 1.05 : 1) * [1.25, 1.1, 1, .95, .9][this.sl.money]; this.settle1(b, c, y);
    if (b.cut >= .999 && b.hy !== this.fy) { b.hy = this.fy; b.cut = 1; this.count('harvests'); b.salt = clamp((b.salt || 0) + c.salt * (b.wat ?? 1) * Math.max(.2, 1 + this.mod.salt) * [0, .4, 1, 1.25, 1.5][this.sl.manage], 0, 1); b.mud1 = 0; }
  }
  // what a family owes comes out of the crop before anything else
  settle1(b, c, y) { const S = this.S; if (b.crop && b.crop !== 'barley') { this.gain(c.out, y, b); return; } const due = Math.min(b.debt || 0, y * .19); b.debt = Math.max(0, (b.debt || 0) - due); if (S.lend === 'palace') { this.gain('barley', y, b); S.m += due * this.rate1() / (1 + this.rate1()) * .4; } else { this.gain('barley', y - due, b); S.gm.merch = Math.min(100, S.gm.merch + due * .004); } }
  grove(b, D, k) { if (b.why = !this.place.springs && !this.watered(b, 5) ? 'No water near these palms' : '') return; this.gain('dates', 11 * k * (1 + this.mod.crop * .5), b); this.gain('timber', .05 * k, b); }
  rate1() { return this.S.laws.includes('fifth') ? Math.min(.2, this.S.rate ?? .33) : this.S.lend === 'palace' ? this.S.rate : .33; }
  seasonMore(s) {
    const S = this.S, F = S.b.filter(b => b.k === 'field' && b.done >= 1); if (s === 1) { let k = 0; for (const b of F) { if (b.sow > .1 && (b.cut || 0) < .9 && b.rest !== this.fy) k++; if (b.debt > .5) b.debt *= 1 + this.rate1(); } if (k) this.log(`Grain was left standing in ${k} ${k > 1 ? 'fields' : 'field'}. There were not enough hands at harvest.`, 'bad'); this.bondage(F); }
    if (s === 2) { this.sprout(); const fy = this.fy; for (const b of F) { if (b.rest && b.rest === fy - 1) b.salt = Math.max(0, (b.salt || 0) - .17); b.sow = 0; b.gr = 0; b.cut = 0; b.wat = 0; b.gd = 0; const r = +b.rot || 0; if (b.crop === 'rest' || (r && fy % r === b.id % r)) { b.rest = fy; continue; } b.rest = 0; if (S.sl.money < 1) continue; const need = 40; if (S.lend === 'palace') { if ((S.g.barley || 0) < need * 1.5) continue; S.g.barley -= need; } b.debt = (b.debt || 0) + need * (1 + this.rate1()); } }
  }
  // reeds come back where they grew before, once nothing stands there
  sprout() { const S = this.S, up = new Set(); for (const i of S.clr) if (this.it0[i] === 3 && !this.occ[i] && !this.path[i] && !this.dug[i] && !this.dyke[i] && this.L.t[i] === GRASS && this.R() < .5) up.add(i); if (!up.size) return; S.clr = S.clr.filter(i => !up.has(i)); for (const i of up) { this.L.item[i] = 3; this.on('tile', i); } }
  bondage(F) { const S = this.S, ok = !S.laws.includes('free'); let k = 0; for (const b of F) { if ((b.debt || 0) < 150) continue; if (ok && !b.bound) { b.bound = 1; k++; } else if (!ok) b.debt = 150; } if (k) { this.log(`${k > 1 ? k + ' families have' : 'A family has'} gone into bondage for a debt of barley.`, 'bad'); S.gm.farm = Math.max(0, S.gm.farm - 4 * k); } S.bonds = F.filter(b => b.bound).length; }
  owed() { return Math.round(this.S.b.reduce((s, b) => s + (b.debt || 0), 0)); }
  slateIn() { return Math.max(0, Math.ceil(this.S.slate + 120 - this.S.t)); }
  cleanSlate(story) { const S = this.S; if (!story && this.slateIn() > 0) return 'It is too soon. Nobody would lend again'; const o = this.owed(), n = S.bonds || 0; for (const b of S.b) { b.debt = 0; b.bound = 0; } S.bonds = 0; S.slate = S.t; S.gm.farm = Math.min(100, S.gm.farm + 24); S.gm.merch = Math.max(0, S.gm.merch - 20); this.buff('slate', { mood: 7, arrive: .3 }, 16, 'The debts were wiped clean'); this.count('slates'); this.log(`The debts are wiped clean: ${o} barley${n ? `, and ${n} ${n > 1 ? 'families come' : 'family comes'} home` : ''}.`, 'good'); this.on('slate'); return ''; }
  // ---- mudbrick
  wearDay() {
    const S = this.S, base = .0040 * (1 + this.mod.mud) * [0, .35, 1, 1.3, 1.6][this.sl.manage] * [1, .5, .9, 2.1][this.season]; let gone = 0; if (base <= 0) return; const M = (this.mends || []).filter(m => m[0].w); for (const m of M) { m[0].why = ''; m[4] = m[0].w * 16; }
    for (const b of S.b) { if (b.done < 1 || b.ruin || !this.muddy(b)) continue; let k = 1; const [x, y] = this.mid(b); for (const m of M) if (m[4] > 0 && Math.hypot(m[1] - x, m[2] - y) <= m[3] + .2) { const q = .045 * (this.def(b).home ? 1 + b.lv * .4 : 1.6); if ((S.g.bricks || 0) < q) { m[0].why = 'Waiting for mudbricks'; continue; } S.g.bricks -= q; m[4]--; m[0].made = (m[0].made || 0) + 1; k = .4; break; } b.mended = k < 1; b.wear = (b.wear || 0) + base * k * (.75 + .5 * ((b.id * 37 % 17) / 17)); if (b.wear >= 1) { this.crumble(b); gone++; } }
    if (gone) this.log(gone > 1 ? `${gone} buildings have crumbled. You can build again on top of them.` : `A ${this.def(this.lastRuin).home ? 'house' : this.def(this.lastRuin).n.toLowerCase()} has crumbled. You can build again on top of it.`, 'bad');
  }
  crumble(b) { b.ruin = 1; b.wear = 1; b.occ = 0; b.w = 0; b.burn = 0; this.lastRuin = b; this.dirty = true; this.count('crumbled'); this.on('ruin', b); }
  againCost(b) { const d = this.def(b), c = { g: {}, m: 0 }, add = q => { for (const g in q.g) c.g[g] = (c.g[g] || 0) + q.g[g]; c.m += q.m; }; if (d.home) for (let i = 0; i <= b.lv; i++) add(this.costOf(this.A.homes[i].cost, this.A.homes[i].m)); else add(this.costOf(d.cost, d.m || 0)); const k = .42 * (1 + this.mod.rebuild); for (const g in c.g) { c.g[g] = Math.ceil(c.g[g] * k); if (g === 'reeds' && c.g[g] < 3) delete c.g[g]; } c.m = Math.round(c.m * k * .6); return c; }
  // clears what is left and builds the same thing one step higher
  rebuild(id) { const b = this.byId.get(id); if (!b || !this.muddy(b)) return 'This cannot be rebuilt'; if (!b.ruin && (b.wear || 0) < .3) return 'The walls are still good'; const c = this.againCost(b); if (!this.afford(c)) return 'Not enough ' + this.lack(c).join(' and '); this.pay(c); this.raiseGround(this.tiles(b)); b.ruin = 0; b.wear = 0; b.done = .3; this.count('rebuilt'); this.dirty = true; this.on('upgraded', b); return ''; }
  raiseGround(l) { const S = this.S, n = this.n, ch = new Set(); let q = l.filter(i => this.lvl[i] < MAXUP); for (const i of q) { this.lvl[i]++; ch.add(i); } while (q.length) { const w = []; for (const i of q) for (const [a, b] of N4) { const x = i % n + a, y = (i / n | 0) + b; if (!this.inb(x, y)) continue; const j = y * n + x; if (this.L.t[j] === WATER || this.lvl[j] >= this.lvl[i] - 1) continue; const o = this.byId?.get(this.occ[j]); if (o && (o.k === 'field' || o.k === 'grove' || o.k === 'fold')) continue; this.lvl[j] = this.lvl[i] - 1; ch.add(j); w.push(j); } q = w; } for (const i of ch) S.lev[i] = this.lvl[i]; this.on('raise', [...ch]); }
  ruins() { return this.S.b.filter(b => b.ruin); }
  height() { const l = this.homes(); return l.length ? l.reduce((s, b) => s + this.lvl[b.y * this.n + b.x], 0) / l.length : 0; }
  // ---- the flood
  water(day, sea, fr) {
    const S = this.S, fs = this.place.floodSea || 0; if (sea !== fs || day % this.yearLen !== fs * 6 + 3 || S.t < 14) return; const good = !!this.place.gentle, R = this.R; let f = R.r(.12, .62); if (R() < .24) f += R.r(.2, .45); f = f * (1 + Math.max(-.6, this.mod.flood)) * (good ? .9 : [.0, .55, 1, 1.25, 1.5][this.sl.fire] || 0) * (1 - Math.min(.8, this.mod.low)); S.fl = f; if (f < .22) { if (fr || good) this.log(this.place.storms ? 'The winter storms stayed out at sea.' : 'The river stayed low this year.', 'news'); return; } this.spread(f, good);
  }
  // every square a flood of this height would cover
  floodMap(f) {
    const n = this.n, reach = Math.round(f * 7), D = new Int16Array(n * n).fill(-1), out = []; let q = []; for (let i = 0; i < n * n; i++) if (this.L.t[i] === WATER && !this.dug[i]) { D[i] = 0; q.push(i); } const high = f > 1.05 ? 2 : 1; while (q.length) { const w = []; for (const i of q) { if (D[i] >= reach) continue; const x = i % n, y = i / n | 0; for (const [a, b] of N4) { if (!this.inb(x + a, y + b)) continue; const j = (y + b) * n + x + a; if (D[j] >= 0 || this.dyke[j] || this.lvl[j] >= high) continue; D[j] = D[i] + 1; w.push(j); if (this.L.t[j] !== WATER) out.push(j); } } q = w; } return out;
  }
  spread(f, good) {
    const S = this.S, reach = Math.round(f * 7), out = this.floodMap(f); this.under.fill(0); for (const i of out) this.under[i] = 1; S.wetU = S.t + 1.5; let hurt = 0, wet = 0; for (const b of S.b) { const k = this.tiles(b).filter(i => this.under[i]).length; if (!k) continue; if (b.k === 'field') { wet++; if (this.place.storms) { b.salt = Math.min(1, (b.salt || 0) + .06); continue; } b.salt = Math.max(0, (b.salt || 0) - (good ? .16 : .06)); b.mud1 = 1; if (!good && this.season === 0 && (b.cut || 0) < 1) b.gr = (b.gr || 0) * (1 - .35 * f); continue; } if (['landing', 'harbour', 'grove', 'sluice', 'reed', 'clay', 'crew'].includes(b.k) || this.def(b).dec) continue; hurt++; if (b.k === 'home' && b.lv < 1) b.done = Math.min(b.done, good ? .7 : .35); else if (this.muddy(b)) { b.wear = Math.min(.97, (b.wear || 0) + (good ? .06 : .30) * f); if (f > .7 && !good) b.done = Math.min(b.done, .55); } else b.done = Math.min(b.done, .6); }
    for (const i of S.can) S.silt[i] = Math.min(.96, (S.silt[i] || 0) + .14 * f * [0, .3, 1, 1.2, 1.4][this.sl.manage]); this.count('floods'); this.dirty = true; this.on('flood', out); const sea = this.place.storms, in1 = hurt ? `, and ${hurt} ${hurt > 1 ? 'buildings are' : 'building is'} standing in it` : ''; this.log(f > .8 ? sea ? `A great storm. The sea is ${reach} squares in from the beach${in1}.` : `A great flood. The water is ${reach} squares in from the river${in1}.` : `${sea ? 'The sea has come over the beach' : 'The river has come over its banks'}${hurt ? ` and into ${hurt} ${hurt > 1 ? 'buildings' : 'building'}` : ''}.${wet ? sea ? ' The fields it covers will have more salt in them.' : ' The fields it covers will have less salt and good black mud.' : ''}`, hurt ? 'bad' : 'news');
  }
  // ---- through the day
  liveMore(d) {
    const S = this.S, sl = S.sl; if (this.season === 3 || (this.season === 2 && this.sfrac % 1 > .6)) { const w = this.season === 3; for (const b of S.b) if (b.k === 'field' && b.sow > 0 && b.rest !== this.fy) { const ok = this.drinks(b), k = d / (w ? 6 : 30); b.gr = Math.min(1, (b.gr || 0) + k * (ok ? 1.02 : .34)); b.gd = (b.gd || 0) + d; b.wat = ((b.wat || 0) * (b.gd - d) + (ok ? 1 : .3) * d) / b.gd; if (!ok) b.why = this.dryWhy(); } }
    // what better homes use up
    const need = {}; for (const b of this.homes()) { const w = this.A.homes[b.lv].want; for (const g in w) if (this.avail(g)) need[g] = (need[g] || 0) + (b.occ || 0) * w[g]; } for (const b of S.b) { const u = this.def(b).use; if (u && b.w) for (const g in u) if (this.avail(g)) need[g] = (need[g] || 0) + u[g]; } for (const g of ['pots', 'beer', 'cloth', 'oil', 'jewels', 'tablets']) { const q = (need[g] || 0) * d; if (!q) { S.short[g] = 0; continue; } const a = Math.min(q, S.g[g] || 0); S.g[g] = (S.g[g] || 0) - a; S.short[g] = lerp(S.short[g] || 0, 1 - a / q, Math.min(1, d * .5)); } this.needs1 = need;
    // offerings and the favour of the gods
    const o = S.off || 0, ask = this.eats() * o * d, got = Math.min(ask, S.g.barley || 0); S.g.barley = (S.g.barley || 0) - got; const cover = this.priests(), want = clamp(14 + 48 * cover + 30 * clamp(o / .06) * (ask ? got / ask : 1) + 26 * this.mod.favour + (S.feast === this.seasonNo ? 8 : 0), 0, 100); S.fav = lerp(S.fav, want, Math.min(1, d * .07)); this.cover = cover;
    if (S.gm && S.fav < 25 && S.pop > 80 && this.R() < d * .03) { this.log('The priests say the gods have turned their faces away from the city.', 'bad'); S.gm.priest = Math.max(0, S.gm.priest - 6); }
  }
  // how much of the city its priests can look after
  priests() { const S = this.S; let pr = 0; for (const b of S.b) if (b.w && !b.ruin) pr += b.k === 'temple' ? 3 * b.w / 3 * 3 : b.k === 'shrine' ? 1.2 : 0; return clamp(pr / Math.max(1, S.pop / 34)); }
  moodOf(b, H, m) { const S = this.S, pk = this.sl.picky; for (const g in H.want || {}) if (this.avail(g)) m += (S.short[g] || 0) > .35 ? -(3 + 1.2 * pk) : .8; m += Math.min(5, (b.up || 0) * .9) + (S.fav - 50) * .10 - Math.min(12, (S.bonds || 0) * 1.1); if ((b.wear || 0) > .7) m -= 5; return m - [0, 2, 7, 7, 6][pk] * clamp((S.pop - 60) / 100); }
  dayMore(day, sea) {
    const S = this.S, sl = S.sl; this.wearDay(); this.hands = clamp((this.idle || 0) / Math.max(8, S.pop * .3)) * .5; if (S.wetU && S.t > S.wetU) { S.wetU = 0; this.under.fill(0); this.on('dry'); }
    const sr = .0052 * Math.max(.1, 1 + this.mod.silt) * [0, .3, 1, 1.25, 1.5][sl.manage]; let ch = 0; if (sr > 0 && S.can.length) { const w = (this.crews || []).map(c => [...c, (c[0].w || 0) * .30]); for (const i of S.can) { let q = (S.silt[i] || 0) + sr; const x = i % this.n + .5, y = (i / this.n | 0) + .5; if (q > .08) for (const c of w) if (c[4] > 0 && Math.hypot(c[1] - x, c[2] - y) <= c[3]) { const f = Math.min(c[4], q - .02, .10); q -= f; c[4] -= f; if (q < .05) break; } const a = (S.silt[i] || 0) >= 1; S.silt[i] = Math.min(1, +q.toFixed(4)); if (a !== (S.silt[i] >= 1)) ch++; } if (ch) { this.flow(); this.on('canal', {}); const k = S.can.filter(i => S.silt[i] >= 1).length; if (k && (S.sWarn ?? -99) < S.t - 8) { S.sWarn = S.t; this.log(`${k} squares of canal are choked with silt. A canal keepers' yard digs them out.`, 'bad'); } } }
  }
  happen(day) { const n = this.S.bf.length, l = this.S.log.length; super.happen(day); const e = this.S.bf.length !== n && this.S.bf[this.S.bf.length - 1]; if (e && e.id === 'ev:storm') for (const i of this.S.can) this.S.silt[i] = Math.min(.96, (this.S.silt[i] || 0) + .12); return l; }
  nextUp(b) { const u = super.nextUp(b); if (u && (b.wear || 0) > .85) u.why ||= 'The walls are too worn. Rebuild it first'; return u; }
  // ---- fire: reed goes up, brick does not
  ignite(b) { if (b.lv > 0 && this.R() < .7) return; super.ignite(b); }
  jobFree(k) { return super.jobFree(k); }
  jobDone(k, score) { const S = this.S, out = {}, q = clamp(score), y = 1 + this.year * .06; S.jobs[k] = this.seasonNo; if (k === 'plough') { const F = S.b.filter(b => b.k === 'field'); for (const b of F) if (this.season === 2 && b.rest !== this.fy) b.sow = Math.min(1, (b.sow || 0) + .5 * q); this.buff('ploughed', { crop: .10 * q }, 24, 'You drove the oxen'); S.gm.farm = Math.min(100, S.gm.farm + 7 * q); out.barley = Math.round((20 * tried(q) + 50 * q) * y); } if (k === 'tablet') { this.addIdeas(4 + 14 * q); S.gm.priest = Math.min(100, S.gm.priest + 5 * q); if (this.avail('tablets')) out.tablets = Math.round(2 * tried(q) + 6 * q); } if (k === 'game') { this.buff('game', { mood: 2 + 5 * q }, 6, q > .6 ? 'You won at the game' : 'You played the game'); S.gm.merch = Math.min(100, S.gm.merch + 6 * q); } if (k === 'seal') { this.count('sealcut'); this.buff('sealcut', { trade: .08 }, 24, 'A new seal'); S.gm.merch = Math.min(100, S.gm.merch + 6); } for (const g in out) this.gain(g, out[g]); const m = Math.round((8 * tried(q) + 34 * q) * y); S.m += m; out.$ = m; return out; }
}
SUMER.Game = SumerGame; SUMER.purse = G => 32 + G.pop * .13;
// the first canal is already there when you arrive: from the river out into empty land, with room for fields on both sides
SUMER.begin = G => {
  const c = G.L.start, n = G.n, L = G.L; for (let d = -2; d <= 2; d++) G.setPath(c.x - 1, c.y + d, true); if (G.place.springs) return; let best = null;
  for (let i = 0; i < n * n; i++) { if (L.t[i] !== WATER) continue; const x = i % n, y = i / n | 0; if (Math.hypot(x - c.x, y - c.y) > 20) continue; for (const [dx, dy] of N4) { const l = []; let X = x + dx, Y = y + dy, s = 0; while (l.length < 9 && G.inb(X, Y) && G.owned(X, Y) && L.t[Y * n + X] === GRASS && !G.occ[Y * n + X] && !G.path[Y * n + X]) { l.push([X, Y]); for (const o of [-3, -2, -1, 1, 2, 3]) { const a = X + dy * o, b = Y + dx * o; if (G.inb(a, b) && G.owned(a, b) && L.t[b * n + a] === GRASS && !G.occ[b * n + a]) s++; } X += dx; Y += dy; } if (l.length < 6) continue; const [mx, my] = l[l.length >> 1], d = Math.hypot(mx - c.x, my - c.y), q = s - Math.abs(d - 8) * 2.4 - (d < 5.5 ? 40 : 0); if (!best || q > best.q) best = { q, l }; } }
  if (best) for (const [x, y] of best.l) { const i = y * n + x; G.scrub(i); G.dug[i] = 1; L.t[i] = WATER; G.S.can.push(i); } G.flow();
};
export { SUMER, GODS, CROPS };
