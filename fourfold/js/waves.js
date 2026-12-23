// Fourfold: what comes down the road, wave by wave. The same seed always gives the same waves, so the next one can be shown ahead.
import { RNG, hash, clamp } from './core.js';
import { FOES, BOSSES, COMMON, HOMES } from './foes.js';
// hp, dmg, spd, gold, leak: shares of the everyday figure. waves: how many in each act of a run.
export const DIFFS = [
  { id: 'veasy', n: 'Very easy', waves: [10, 15, 20], hp: .66, dmg: .54, spd: .92, gold: 1.25, leak: .6, d: 'Short maps and gentle enemies. For looking around.' },
  { id: 'easy', n: 'Easy', waves: [15, 20, 25], hp: .96, dmg: .8, spd: .96, gold: 1.12, leak: .8, d: 'Room for mistakes.' },
  { id: 'normal', n: 'Normal', waves: [20, 25, 30], hp: 1.36, dmg: 1.1, spd: 1, gold: 1, leak: 1, d: 'You need a plan.' },
  { id: 'hard', n: 'Hard', waves: [25, 30, 35], hp: 1.46, dmg: 1.23, spd: 1.04, gold: .96, leak: 1.15, d: 'Longer maps. Your plan has to hold together.' },
  { id: 'vhard', n: 'Very hard', waves: [35, 40, 45], hp: 1.72, dmg: 1.36, spd: 1.08, gold: .92, leak: 1.3, d: 'The longest maps. Everything has to work.' },
];
export const THEMES = {
  mixed: { n: 'Mixed', d: 'A bit of everything.' }, rush: { n: 'Rush', d: 'Quick ones. Slows and stuns help.', r: ['fast'] }, swarm: { n: 'Swarm', d: 'Many and small. Area damage helps.', r: ['swarm'] }, heavy: { n: 'Heavies', d: 'Few and tough. Single-target damage helps.', r: ['heavy', 'giant'] },
  air: { n: 'Flyers', d: 'They fly over blockers and ground effects.', r: ['flyer'] }, ranged: { n: 'Shooters', d: 'They strike towers from afar. Healing and shields help.', r: ['shooter', 'caster'] }, armor: { n: 'Armored', d: 'Physical damage slides off. Magic and sundering help.', r: ['armor'] },
  sneak: { n: 'Sneaks', d: 'Unseen until a tower stands close.', r: ['sneak'] }, raid: { n: 'Raid', d: 'They stop to fight your towers.', r: ['raider'] }, court: { n: 'Elites', d: 'Fewer, but each has a power of its own.', r: [] }, boss: { n: 'Boss', d: '', r: [] }, march: { n: 'Long march', d: 'They keep coming.', r: ['grunt'] },
};
const FIRST = { grunt: 1, swarm: 2, fast: 2, shooter: 3, armor: 4, raider: 4, flyer: 4, support: 5, heavy: 6, sneak: 6, caster: 7, giant: 11 };
const NEED = ['grunt', 'swarm', 'fast', 'shooter', 'armor', 'raider', 'flyer', 'support', 'heavy', 'sneak', 'caster', 'giant'];
export class Waves {
  // o: map, act, seed, waves (total, or 0 for endless), elite (a harder map), boss (the act's last map), fold
  constructor(o) { this.o = o; const g = this.g = new RNG(o.seed ^ 0x5bd1e995), land = o.map.land; const pool = new Set([`fz_${land}_a`, `fz_${land}_b`, ...HOMES[land]].filter(k => FOES[k])); const have = new Set([...pool].map(k => FOES[k].role));
    for (const r of NEED) if (!have.has(r)) { const L = COMMON.filter(k => FOES[k].role === r); if (L.length) pool.add(g.pick(L)); } for (let i = 0; i < 3; i++) pool.add(g.pick(COMMON)); this.pool = [...pool]; this.roles = {}; for (const k of this.pool) (this.roles[FOES[k].role] ||= []).push(k);
    this.bosses = g.shuffle(BOSSES.filter(b => !b.startsWith('fz_'))); this.master = FOES[`fz_${land}_m`] ? `fz_${land}_m` : this.bosses[0]; this.s0 = g.f() * 4294967296 >>> 0; this.cache = new Map(); }
  early(n) { return this.o.act > 1 ? n + 2 + (this.o.act - 2) * 3 : n; }
  themeOf(n) { if (n % 5 === 0) return 'boss'; const g = new RNG(hash('t' + this.s0 + ':' + Math.floor(n / 5))), q = this.early(n), L = g.shuffle(['mixed', 'rush', 'swarm', 'march', ...(q > 3 ? ['armor', 'air', 'raid', 'ranged'] : []), ...(q > 5 ? ['heavy', 'sneak'] : []), ...(q > 9 ? ['court', 'heavy', 'air'] : [])]); if (n === 1) return 'mixed'; const uniq = [...new Set(L)]; return uniq[n % 5 - 1] || 'mixed'; }
  // how much comes: points of enemy
  points(n) { const e = this.o.elite ? 1.18 : 1; return (6.5 + 2.15 * n - .012 * n * n * (n < 60 ? 1 : 60 / n)) * e * (this.o.count || 1); }
  wave(n) { let w = this.cache.get(n); if (w) return w; const g = new RNG(hash('w' + this.s0 + ':' + n)), th = this.themeOf(n), T = THEMES[th], q = this.early(n), P = this.points(n), list = [], np = this.o.map.paths.length; let left = P, t = .5; const groups = [];
    const pickOf = r => { const L = this.roles[r]; return L ? g.pick(L) : null; }, open = Object.keys(this.roles).filter(r => (FIRST[r] || 1) <= q && r !== 'boss'); let elites = 0;
    const put = (k, c, o = {}) => { const f = FOES[k]; groups.push({ k, c, gap: o.gap ?? clamp(.95 / Math.sqrt(f.spd) * (f.sz || 1) * (f.role === 'swarm' ? .42 : 1), .2, 2.6), ...o }); left -= f.w * c * (o.elite ? 2.6 : 1); };
    if (th === 'boss') { const last = this.o.waves && n >= this.o.waves, i = n / 5 - 1, b = last || (this.o.waves ? false : n % 25 === 0) ? this.master : this.bosses[i % this.bosses.length]; put(b, 1, { boss: 1 }); left = P * .5; if (last && this.o.boss) { put(this.bosses[(i + 3) % this.bosses.length], 1, { boss: 1, hpk: .55 }); left = P * .6; } if (!this.o.waves && n >= 40) { put(this.bosses[(i + 5) % this.bosses.length], 1, { boss: 1 }); left = P * .6; } }
    const lead = T.r?.filter(r => this.roles[r] && (FIRST[r] || 1) <= q + 1) || []; if (lead.length) { const share = th === 'march' ? .8 : .66, till = P * (1 - share); let guard = 0; while (left > till && guard++ < 12) { const k = pickOf(g.pick(lead)), f = FOES[k]; put(k, Math.max(1, Math.round((left - till) * g.r(.45, .8) / f.w))); } }
    if (th === 'court') { const c = clamp(1 + Math.floor(q / 7), 1, 7); for (let i = 0; i < c; i++) { const k = pickOf(g.pick(open.filter(r => r !== 'swarm' && r !== 'giant'))); put(k, 1, { elite: 1, affixN: q > 18 ? 2 : 1 }); elites++; } }
    let guard = 0; while (left > .6 && guard++ < 14 && groups.length < 9) { const r = g.weighted(open, r => ({ grunt: 3, swarm: 1.6, fast: 1.6, shooter: 1.3, armor: 1.3, raider: 1.2, flyer: 1.1, support: q > 6 ? 1 : .4, heavy: .9, sneak: .7, caster: .9, giant: .35 }[r] || 1)); const k = pickOf(r), f = FOES[k]; if (f.w > left * 1.5) continue; put(k, Math.max(1, Math.round(Math.min(left, P * g.r(.16, .36)) / f.w))); }
    // the odd elite among ordinary waves, and more of them on elite maps
    if (th !== 'boss' && th !== 'court' && q > 6 && g.chance((this.o.elite ? .75 : .32) + q * .006)) { const G = groups.filter(z => FOES[z.k].role !== 'swarm' && !z.elite); if (G.length) { const z = g.pick(G); groups.push({ k: z.k, c: this.o.elite && q > 10 ? 2 : 1, elite: 1, affixN: 1 + (q > 16 ? 1 : 0) + (q > 34 ? 1 : 0), gap: 2 }); } }
    if (n > 3 && th !== 'boss' && g.chance(.1)) groups.push({ k: 'greasepig', c: 1, gap: 1, prize: 1 });
    // in what order, and how close together
    const order = g.shuffle(groups.filter(z => !z.boss)), B = groups.filter(z => z.boss); if (B.length) order.splice(Math.min(order.length, 1), 0, ...B); const span = clamp(11 + n * .32, 11, 26), raw = order.reduce((s, z) => s + z.c * z.gap, 0), k2 = raw > span ? Math.max(.34, span / raw) : 1; let pi = g.i(np);
    order.forEach((z, i) => { let at = t; for (let j = 0; j < z.c; j++) { list.push({ t: +at.toFixed(2), k: z.k, path: np > 1 ? (z.c > 3 ? (pi + j) % np : pi) : 0, ...(z.elite ? { elite: true, affixN: z.affixN } : {}), ...(z.hpk ? { hpk: z.hpk } : {}), ...(z.boss ? { off: 0 } : {}) }); at += z.gap * k2; } pi = (pi + 1) % np; t = th === 'march' || g.chance(.4) ? at + .3 : Math.max(t + .8, t + (at - t) * .62); });
    const sum = new Map(); for (const z of groups) { const id = z.k + (z.elite ? '*' : ''); const s = sum.get(id) || { k: z.k, n: 0, elite: !!z.elite, boss: !!z.boss }; s.n += z.c; sum.set(id, s); }
    w = { n, theme: th, list, show: [...sum.values()].sort((a, b) => b.boss - a.boss || b.elite - a.elite || b.n * FOES[b.k].w - a.n * FOES[a.k].w) }; this.cache.set(n, w); return w; }
}
// the end-of-wave purse, and how enemies grow through a map of N waves (endless goes on growing past it)
export const purse = (n, act = 1) => Math.round(26 + 6.4 * n + (act - 1) * 10);
// H: how much health the last wave has over the first on a map of 20 waves; He: how that grows with longer maps, by act; Hd, Hde: the same for harm. act, Ha: what each act adds at the start
// and to the growth; step: each map of a run on top. boss: the share of its full health a boss has, by act: at the start, more with every wave, at most. The last set is for Endless,
// which goes on growing past its 25th wave (HE). Measured with fourfold-dev/safety.mjs, so that ordinary waves press harder and harder and every boss is a test
export const GROW = { H: 12, He: [1.2, 1.2, .95], Hd: 4.4, Hde: 1.1, HE: 8.8, act: [1, 1.32, 1.44, 1.2], Ha: [1, 1.2, 1.06], step: 1.115, dact: 1.12, dstep: 1.055, boss: [[-.17, .084, 1.55], [-.15, .09, 1.7], [-.1, .095, 1.6], [.1, .06, 9]] };
export function growth(N, act, step) { const G = GROW, k = N ? act - 1 : 3, n = N || 25, H = N ? G.H * Math.pow(n / 20, G.He[k]) * G.Ha[k] : G.HE, D = G.Hd * Math.pow(n / 20, G.Hde); return { hp0: G.act[k] * Math.pow(G.step, step || 0), hp: Math.pow(H, 1 / (n - 1)), dmg0: Math.pow(G.dact, act - 1) * Math.pow(G.dstep, step || 0), dmg: Math.pow(D, 1 / (n - 1)), gold0: 1, gold: 1.012, boss: G.boss[k] }; }
