// Wayfarer: who holds the world (Build 17.4). Rod's design, 15 December (questions 119 to 153): "the Far Lands and competing powers". Some rulers out
// there are not content with one land. From the day a journey begins a few of them take in their neighbours, go to war, make friends, lose
// lands again and swallow each other, whether you are there or not, and the four ruins press in on all of them from the sides.
//   Everything comes from the world's seed and the day, so the same world always goes the same way until you put your hand to it.
//   A realm is one letter on a map of letters (W.own: one for each land, '.' for a land that answers to nobody). The four ruins are L, G, V and T,
//   other realms are a, b, c..., and Y is yours (yours.js).
// Nothing in this file touches the screen. How a realm looks and what its people say is in realmtown.js and realmwords.js.
import { G, S, X, dayOf, emit } from './core.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
import { FORMS, KINDOF, LORDKIND } from './realmwords.js';
const { min, max, abs, floor, round, pow, sqrt } = Math;
export const RUIN = { lich: 'L', gold: 'G', green: 'V', titan: 'T' }, RUINK = { L: 'lich', G: 'gold', V: 'green', T: 'titan' };
// ---------- what a ruler is like, and what comes of it ----------
// grow: how fast they take in free lands. war: how ready they are to fight for the rest. keep: how well they keep their word. hard: how they treat what they have won
export const TEMPER = {
  careful: { grow: .8, war: .12, keep: .9, hard: .2 }, proud: { grow: 1.1, war: .6, keep: .5, hard: .5 }, devout: { grow: 1, war: .35, keep: .85, hard: .4 }, trading: { grow: 1.05, war: .15, keep: .6, hard: .3 }, cruel: { grow: 1.2, war: .85, keep: .2, hard: 1 },
  just: { grow: .9, war: .22, keep: 1, hard: .1 }, restless: { grow: 1.25, war: .7, keep: .45, hard: .5 }, weary: { grow: .6, war: .08, keep: .75, hard: .3 }, scheming: { grow: 1.1, war: .42, keep: .25, hard: .6 }, grieving: { grow: .9, war: .5, keep: .65, hard: .4 } };
export const TEMPERS = Object.keys(TEMPER), temperOf = L => KINDOF[L.ruler.kind] || 'careful';
// twelve pairs of colours: the cloth, and what is sewn on it. None of them is a ruin's
export const COLS = [[0xa8242c, 0xf0c848], [0x24407c, 0xf4f0e4], [0x2c6a3a, 0xf2d270], [0x6a3a86, 0xe4dcf0], [0xe8e2d2, 0x9a2430], [0x1f7f86, 0xf6ecc8], [0xd8702a, 0x2a2430], [0x7a1f3c, 0xe8c9a0], [0x4a8fc8, 0xfaf4dc], [0x5c4630, 0xf0dcae], [0xe6b42c, 0x3a2a4a], [0x3c4652, 0xdfe6ea]];
export const EMS = ['tower', 'ship', 'tree', 'sun', 'star', 'wheel', 'hammer', 'crown', 'wolf', 'hand', 'key', 'crane'];
// ---------- the map of letters ----------
export const nOf = () => F.SIZES[sizeOf()] || 16, wrap = (v, n) => ((v % n) + n) % n, at = (x, y, n = nOf()) => wrap(y, n) * n + wrap(x, n), xy = (i, n = nOf()) => [i % n, (i / n) | 0], idxOf = L => L.gy * L.n + L.gx, landI = i => { const n = nOf(), [x, y] = xy(i, n); return F.landAt(seedOf(), x, y, sizeOf()); };
const sect = new Map();
export function sectors(n) { let s = sect.get(n); if (s) return s; s = { dir: [], dist: [], nb: [] }; for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0; s.dir.push(i ? F.dirOf(x, y, n) : 'home'); s.dist.push(F.distOf(x, y, n)); s.nb.push([at(x, y - 1, n), at(x + 1, y, n), at(x, y + 1, n), at(x - 1, y, n)]); } sect.set(n, s); return s; }
const mix = (a, b, c) => { let h = (a | 0) ^ Math.imul(b | 0, 374761393) ^ Math.imul(c | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return h ^ h >>> 16; };
export const RW = () => S.world?.realms || null;
// what the lord of a ruin is like in this world: one of ten, always the same one, and some of them are in more of a hurry than others
export const lordI = k => abs(mix(seedOf(), 977, k.charCodeAt(0) * 131 + k.length)) % 10; X.lordNature = k => LORDKIND[k]?.[lordI(k)];
X.ruinPace = k => round(60 / ((LORDKIND[k]?.[lordI(k)]?.[1] || 1) * (RW()?.pace || 1))) / 10;      // days for each land
// how fast the world moves: a setting (System), once the first of its clocks has run out
export const paceOpen = () => !!S.world?.realms && (!S.world.fallOn || S.world.vfall?.regionalWaveDay != null || !!S.plus);
export function setPace(v) { const w = RW(); if (!w) return; w.pace = v; const fr = S.world.far?.fronts || {}; for (const d in fr) if (!fr[d].over && fr[d].pace < 900) X.farPace?.(fr[d], X.ruinPace(X.ruinOf?.(d) || 'lich')); }
X.worldPace = { open: paceOpen, set: setPace, get: () => RW()?.pace || 1 };
export const realm = c => RW()?.R[c] || null, ownerI = i => RW()?.own[i] || '.', ownerOf = L => L && !L.makers && RW() ? ownerI(idxOf(L)) : '.', realmOf = L => { const c = ownerOf(L); return c === '.' ? null : realm(c); };
export const realmCounts = W => counts(W.own); const counts = own => { const c = {}; for (const ch of own) if (ch !== '.' && ch !== '#') c[ch] = (c[ch] || 0) + 1; return c; };
// who stands together: the one at the top, those who answer to it, and its sworn friends with theirs. Each land is counted once
export function bloc(c, W = RW()) { const top = (q, k = 0) => k < 9 && W.R[q]?.over && W.R[W.R[q].over] ? top(W.R[q].over, k + 1) : q, t = top(c), out = new Set(); const under = q => { if (out.has(q)) return; out.add(q); for (const k in W.R) if (W.R[k].over === q && !W.R[k].end) under(k); }; under(t); for (const a of W.R[t]?.ally || '') if (W.R[a] && !W.R[a].end) under(top(a)); return out; }
export function share(c, W = RW()) { if (!W) return 0; const n = counts(W.own); let t = 0; for (const q of bloc(c, W)) t += n[q] || 0; return t / (W.n * W.n - 2); }
export const countOf = c => counts(RW()?.own || '')[c] || 0;
// ---------- how a world begins ----------
const HOWMANY = { 8: 3, 16: 6, 32: 9, 64: 14 };
function nameFor(L, form, r) { const T = L.town, f = FORMS[form], A = f.names; return A[(r() * A.length) | 0].replace('{T}', T).replace('{N}', L.name.replace(/^the (\S+) .*$/, '$1')); }
export function found(L, r, used, o = {}) { const t = temperOf(L), k = L.ruler.kind, form = o.form || (/council|elected|farmer/.test(k) ? 'council' : /pious|priest|saint|oracle/.test(k) ? 'temple' : /merchant|miser|gambler/.test(k) || L.zone === 'market' ? 'company' : /warlord|general|bandit/.test(k) ? 'banner' : ['steppe', 'horn', 'mesa', 'frost', 'bog'].includes(L.people) ? 'clans' : L.zone === 'empire' ? 'empire' : 'crown'); let col, em, g = 0; do col = (r() * COLS.length) | 0; while (used.has('c' + col) && g++ < 40); do em = (r() * EMS.length) | 0; while (used.has('e' + em) && g++ < 90); used.add('c' + col); used.add('e' + em);
  let name, h = 0; do name = nameFor(L, form, r); while (used.has(name) && h++ < 20); used.add(name); return { name, form, seat: idxOf(L), lead: [L.ruler.title, L.ruler.name], temper: t, col, em, str: round((.85 + r() * .4) * 100) / 100, ex: 0, ally: '', over: '', you: 0, wars: {} }; }
export function begin(day) { const n = nOf(), seed = seedOf(), q = sectors(n), r = F.rng(mix(seed, n, 7741)), W = { v: 1, n, day, own: '.'.repeat(n * n), R: {}, log: [], hold: {}, pace: 1 }, own = W.own.split(''), used = new Set(), seats = [];
  own[0] = '#'; own[(n / 2) * n + n / 2] = '#'; const want = HOWMANY[n] || 6; let g = 0;
  while (seats.length < want && g++ < 4000) { const i = (r() * n * n) | 0; if (own[i] !== '.' || q.dist[i] < 2 || q.dir[i] === 'far' || seats.some(s => { const dx = abs(s % n - i % n), dy = abs(((s / n) | 0) - ((i / n) | 0)); return max(min(dx, n - dx), min(dy, n - dy)) < max(2, floor(n / 5) - floor(g / 900)); })) continue; const L = F.landAt(seed, i % n, (i / n) | 0, sizeOf()); if (g < 2500 && TEMPER[temperOf(L)].grow < .85) continue; const c = String.fromCharCode(97 + seats.length); W.R[c] = found(L, r, used); W.R[c].born = day - 200; own[i] = c; seats.push(i); }
  W.day = day - 1;      // each of them has been at it for a while already
  for (const c in W.R) { let m = 1 + ((r() * n / 5) | 0) * (TEMPER[W.R[c].temper].grow > 1 ? 1 : .6); while (m-- > 0) grab(W, own, c, r); } W.own = own.join(''); return W; }
// one more free land for c, beside what it has; the nearer to the seat the likelier
function grab(W, own, c, r) { const q = sectors(W.n), A = []; for (let i = 0; i < own.length; i++) if (own[i] === c) for (const j of q.nb[i]) if (own[j] === '.' && !safe(W, j)) A.push(j); if (!A.length) return -1; const s = W.R[c].seat, n = W.n, far = i => { const dx = abs(s % n - i % n), dy = abs(((s / n) | 0) - ((i / n) | 0)); return min(dx, n - dx) + min(dy, n - dy); }; let b = -1, bs = 1e9; for (let k = 0; k < 3; k++) { const j = A[(r() * A.length) | 0], d = far(j); if (d < bs) { bs = d; b = j; } } own[b] = c; return b; }
// a land where you have a hall in good order is let alone (until you raise a banner of your own there)
const safe = (W, i) => { const s = S.world?.far?.lands?.[`far_${i % W.n}_${(i / W.n) | 0}`]; return !!s?.guild && !!X.farGuildOk?.(`far_${i % W.n}_${(i / W.n) | 0}`) || !!X.fellowSent?.(`far_${i % W.n}_${(i / W.n) | 0}`); };
// ---------- one day ----------
export const say = (W, day, k, i, a = '', b = '') => { W.log.push([day, k, i, a, b]); if (W.log.length > 90) W.log.splice(0, W.log.length - 90); };
export const muscle = (W, n, c) => { let m = 0; for (const q in W.R) if (q === c || W.R[q].over === c) m += (n[q] || 0) * W.R[q].str * (q === c ? 1 : .6); return m; };
export const atWar = (W, a, b) => !!W.R[a]?.wars?.[b], friends = (W, a, b) => (W.R[a]?.ally || '').includes(b) || W.R[a]?.over === b || W.R[b]?.over === a || !!W.R[a]?.over && W.R[a].over === W.R[b]?.over;
export function declare(W, day, a, b, quiet) { if (a === b || atWar(W, a, b)) return; const A = W.R[a], B = W.R[b]; A.ally = A.ally.replace(b, ''); B.ally = B.ally.replace(a, ''); A.wars[b] = day; B.wars[a] = day; if (!quiet) say(W, day, 'war', B.seat, a, b); }
export function truce(W, day, a, b) { delete W.R[a].wars[b]; delete W.R[b].wars[a]; if (a === 'Y' || b === 'Y') reconcileOrders(W); (W.R[a].quiet = W.R[a].quiet || {})[b] = day + 60; (W.R[b].quiet = W.R[b].quiet || {})[a] = day + 60; say(W, day, 'truce', W.R[b].seat, a, b); }
// A turn works on a private copy of the map. Check control when the new
// borders are committed, or immediately for a treaty signed between turns.
export function befriend(W, day, a, b) {
  ally(W, day, a, b);
  reconcile(W, day);
}
function ally(W, day, a, b) { if ((W.R[a].ally || '').includes(b)) return; W.R[a].ally += b; W.R[b].ally += a; say(W, day, 'ally', W.R[b].seat, a, b); }
// c has nothing left, or bends the knee
export function finish(W, day, c, by, bow) {
  settle(W, day, c, by, bow);
  reconcile(W, day);
}
function settle(W, day, c, by, bow) {
  const R = W.R[c];
  if (!R || R.end || c === by) return;
  // Clear both sides, even if the defeated ruler's books were incomplete.
  for (const q of Object.values(W.R)) {
    delete q.wars[c];
    if (q.ally.includes(c)) q.ally = q.ally.replaceAll(c, '');
    if (!bow && q.over === c) q.over = '';
  }
  R.wars = {}; R.ally = ''; R.over = bow ? by : '';
  if (!bow) R.end = day;
  else if (W.R[by]?.over === c) W.R[by].over = '';
  say(W, day, bow ? 'bow' : 'end', R.seat, c, by);
  reconcileOrders(W);
}
// A march was ordered against one ruler, never against the next owner.
function reconcileOrders(W) {
  const y = W.R.Y;
  if (!y) return;
  const enemy = o => !!(W.R[o] && !W.R[o].end && y.wars[o]);
  if (y.offer && !enemy(y.offer.o)) y.offer = null;
  if (y.march) {
    const owner = W.own[y.march.i];
    if (!enemy(owner) || (y.march.o && y.march.o !== owner)) y.march = null;
    else y.march.o = owner;
  }
  if (y.threats?.length) y.threats = y.threats.filter(t => W.own[t.i] === 'Y' && enemy(t.o));
}
// After a handover or a load, keep every surviving capital on its own land.
// A subject contributes strength to its ruler already. It cannot also lend
// that same army as an independent ally.
export function reconcile(W, day = W.day) {
  // Close only the expeditions already marching when their lord fell. This
  // also repairs saves made between the defeat and the following morning.
  const fronts = S.world?.far?.fronts;
  for (const dir in fronts) {
    const f = fronts[dir];
    if (!f || f.over) continue;
    const c = RUIN[X.ruinOf?.(dir)], lord = W.R[c];
    if (!lord?.end || f.day > lord.end) continue;
    // Never undo a story ending chosen by the player.
    if (campaign(c) && W.log.some(([d, event, , who, by]) =>
        d === lord.end && event === 'end' && who === c && RUINK[by])) {
      recoverTown(W, c, lord.end);
      delete lord.end;
    } else f.over = lord.end;
  }
  for (const [c, q] of Object.entries(W.R)) {
    if (q.end) continue;
    if (q.over && (!W.R[q.over] || W.R[q.over].end || q.over === c)) q.over = '';
    if (q.ally) q.ally = [...new Set(q.ally)].filter(o => o !== c && W.R[o] && !W.R[o].end &&
      W.R[o].ally.includes(c) && !q.over && !W.R[o].over && !q.wars[o]).join('');
    if (!q.ruin && W.own[q.seat] !== c) {
      const next = W.own.indexOf(c);
      if (next >= 0) q.seat = next;
    }
  }
  reconcileOrders(W);
  if (W.last) return;
  // Only sovereign powers can lead. Count a shared territory once, preserve
  // the first qualifying day and leave the story itself to the quest.
  const held = counts(W.own);
  for (const [c, q] of Object.entries(W.R)) {
    if (q.end || q.over) continue;
    let lands = 0;
    for (const member of bloc(c, W)) lands += held[member] || 0;
    const fraction = lands / (W.n * W.n - 2);
    if (fraction >= .7) {
      W.last = { day, by: c, share: fraction };
      say(W, day, 'most', q.seat ?? 0, c);
      return;
    }
  }
}
// An older save can have a job to turn in and no envoy left. Restore the
// exact last town only if the same rival still holds it and nothing has
// been built or liberated there since.
function recoverTown(W, c, day) {
  if (W.own.includes(c)) return;
  const loss = [...W.log].reverse().find(([d, event, i, by, who]) =>
    d === day && event === 'won' && who === c && RUINK[by]);
  if (!loss) return;
  const [, , i, by] = loss, [x, y] = xy(i, W.n), town = S.world.far.lands?.[`far_${x}_${y}`];
  if (W.own[i] !== by || town?.freed || town?.guild || safe(W, i)) return;
  W.own = W.own.slice(0, i) + c + W.own.slice(i + 1);
}
// A player serving a lord or fighting the Long War still needs that front.
function campaign(c) {
  const k = RUINK[c], far = S.world?.far, stage = S.quests?.['war_' + k]?.st;
  return far?.rav?.id === k || far?.worldRav === k || (stage > 0 && stage < 99);
}
// Keep the beaten army to face a larger power, or to keep its subjects
// under the same banner. Otherwise losing the last town ends the invasion.
function retain(W, cnt, winner, loser) {
  if (Object.values(W.R).some(q => q.over === loser)) return true;
  return Object.keys(RUINK).some(k => !W.R[k]?.end && !W.R[k]?.over && cnt[k] > cnt[winner]);
}
export function step(W, day) { const n = W.n, q = sectors(n), own = W.own.split(''), r = F.rng(mix(seedOf(), day, 1771)), pc = W.pace ?? 1, far = S.world?.far, fr = far?.fronts || {}, lands = far?.lands || {}, id = i => `far_${i % n}_${(i / n) | 0}`;
  // the ruins: what lies behind each front is theirs, but for what somebody has set free, or holds against them. A realm that is strong enough can stand in the way for a month at a time
  const on = {}; let cnt = counts(own); for (const dir in fr) { const f = fr[dir], c = f && !f.over && RUIN[X.ruinOf?.(dir)]; if (!c || day < f.day) continue; on[c] = dir; if (!W.R[c] || W.R[c].end) W.R[c] = { name: '', ruin: RUINK[c], temper: 'cruel', str: 1, ex: 0, ally: '', over: '', you: 0, wars: {}, seat: 0, born: day };
    const reach = far.worldRav ? 99 : floor((day - f.day) / (f.pace || 6)) + 1 - (f.held || 0); for (let i = 1; i < own.length; i++) { if (own[i] === '#' || own[i] === c || q.dir[i] !== dir || q.dist[i] >= reach || RUINK[own[i]]) continue; const s = lands[id(i)]; if (s?.freed || s?.held && day - s.held < 30 || W.hold[i] && day - W.hold[i] < 30 || safe(W, i)) continue; const o = own[i];
      if (o !== '.' && W.R[o]) { const m = pow(muscle(W, cnt, o), 1.3); if (r() < m / (m + 4 + (cnt[c] || 0) * .35) * .92) { W.hold[i] = day; say(W, day, 'hold', i, o, c); continue; } say(W, day, 'lost', i, o, c); cnt[o]--; } own[i] = c; cnt[c] = (cnt[c] || 0) + 1; } }
  for (let i = 0; i < own.length; i++) { const c = own[i]; if (!RUINK[c]) continue; const s = lands[id(i)], dir = on[c]; if (!dir || s?.freed || s?.held && day - s.held < 30) { own[i] = '.'; continue; } if (q.dir[i] === dir && !far.worldRav) { const f = fr[dir]; if (q.dist[i] >= floor((day - f.day) / (f.pace || 6)) + 1 - (f.held || 0)) own[i] = '.'; } }      // set free, pushed back, or beaten
  for (const c in RUINK) if (W.R[c] && !W.R[c].end && !on[c]) settle(W, day, c, '', false);
  for (const i in W.hold) if (day - W.hold[i] >= 30) delete W.hold[i];
  cnt = counts(own); const mu = {}, live = Object.keys(W.R).filter(c => !W.R[c].end); for (const c of live) { mu[c] = muscle(W, cnt, c) + (RUINK[c] ? 5 : 0); if (!cnt[c] && c !== 'Y' && !RUINK[c]) settle(W, day, c, '', false); }
  if (pc > 0) for (const c of live) { const R = W.R[c]; if (R.end || RUINK[c] || c === 'Y') continue; const t = TEMPER[R.temper] || TEMPER.careful, m = cnt[c] || 0;
    // it takes in what is free beside it
    R.ex = (R.ex || 0) + pc * t.grow * .045 * pow(m, .8); let stuck = false; while (R.ex >= 1) { R.ex -= 1; const j = grab(W, own, c, r); if (j < 0) { stuck = true; R.ex = 0; break; } cnt[c]++; say(W, day, 'take', j, c); }
    // who it touches
    R.edge = null;
    const nb = {}; for (let i = 0; i < own.length; i++) if (own[i] === c) for (const j of q.nb[i]) { const o = own[j]; if (o !== c && W.R[o]) { if (RUINK[o]) { (R.edge = R.edge || []).push(j); continue; } nb[o] = (nb[o] || 0) + 1; } } const wars = Object.keys(R.wars);
    if (!R.over && wars.length < 2) for (const o in nb) { const O = W.R[o]; if (friends(W, c, o) || R.wars[o] || (R.quiet?.[o] || 0) > day || o === 'Y' && O.shield > day) continue; const odds = mu[c] / (mu[c] + (mu[o] || .1)); if (r() < pc * t.war * (stuck ? .03 : .010) * max(0, odds - .28) * 2) { declare(W, day, c, o); break; } }
    for (const o in nb) if (!friends(W, c, o) && !R.wars[o] && !R.over && !W.R[o].over && o !== 'Y' && c !== 'Y') { const foe = live.find(e => e !== c && e !== o && (R.wars[e] || W.R[o].wars[e]) && mu[e] > min(mu[c], mu[o])); if (r() < pc * (foe ? .02 : .0022) * (t.keep + .2) && R.ally.length < 2 && W.R[o].ally.length < 2) ally(W, day, c, o); }
    for (const o of R.ally) if (o !== 'Y' && r() < pc * .004 * (1 - t.keep)) { R.ally = R.ally.replace(o, ''); W.R[o].ally = W.R[o].ally.replace(c, ''); say(W, day, 'part', W.R[o].seat, c, o); }
    // now and then it takes a town back from a ruin
    if (R.edge) { const j = R.edge[(r() * R.edge.length) | 0], o = own[j], k = pow(mu[c], 1.2); if (o && RUINK[o] && r() < pc * .05 * k / (k + mu[o])) { own[j] = c; W.hold[j] = day; cnt[c]++; cnt[o]--; say(W, day, 'free', j, c, o); } delete R.edge; }
    // some of what it has goes its own way again
    if (m > 6 && r() < pc * .0035 * sqrt(m) * (.4 + t.hard)) { const E = []; for (let i = 0; i < own.length; i++) if (own[i] === c && i !== R.seat && q.nb[i].some(j => own[j] !== c)) E.push(i); if (E.length) { const i = E[(r() * E.length) | 0]; own[i] = '.'; cnt[c]--; say(W, day, 'leave', i, c); } } }
  // the ruins do not love one another either: where two of them meet, sooner or later they fight
  if (pc > 0) for (const a in RUINK) for (const b in RUINK) if (a < b && cnt[a] > 3 && cnt[b] > 3 && !atWar(W, a, b) && !(W.R[a].quiet?.[b] > day) && !W.R[a].over && !W.R[b].over && r() < pc * .02 && own.some((o, i) => o === a && q.nb[i].some(j => own[j] === b))) declare(W, day, a, b);
  // the wars
  if (pc > 0) for (const a of live) for (const b in W.R[a].wars) { if (a > b || W.R[a].end || W.R[b]?.end) continue; const A = W.R[a], B = W.R[b], since = day - A.wars[b], ma = pow(mu[a] + helpOf(W, mu, a, b), 1.4), mb = pow((mu[b] || .1) + helpOf(W, mu, b, a), 1.4), odds = ma / (ma + mb);
    const big = !!RUINK[a] && !!RUINK[b]; for (let go = pc * (big ? .16 : .10) * sqrt(min(cnt[a] || 1, cnt[b] || 1) + 1); go > 0; go--) if (r() < go) { const [w, l] = r() < odds ? [a, b] : [b, a], E = []; for (let i = 0; i < own.length; i++) if (own[i] === l && !safe(W, i) && q.nb[i].some(j => own[j] === w)) E.push(i); const P = E.filter(i => i !== W.R[l].seat), i = (P.length ? P : E)[(r() * (P.length || E.length)) | 0];
      if (i !== undefined && big && campaign(l)) {
        const k = RUINK[l], quest = S.world.war?.[k], stage = S.quests?.['war_' + k]?.st;
        if (cnt[l] === 1 || (stage === 10 && quest?.first === id(i)) ||
            ((stage === 70 || stage === 80) && quest?.lordAt === id(i))) {
          truce(W, day, w, l);
          break;
        }
      }
      if (i !== undefined && !(l === 'Y' && Y_holds(W, i, day, w)) && !(w === 'Y' && !X.yoursWins?.())) { own[i] = w; cnt[w] = (cnt[w] || 0) + 1; cnt[l]--; say(W, day, 'won', i, w, l); if (!cnt[l]) settle(W, day, l, w, big && retain(W, cnt, w, l)); else if (cnt[l] <= max(1, cnt[w] * .12) && l !== 'Y' && r() < 1.1 - (TEMPER[W.R[w].temper]?.hard ?? .3)) settle(W, day, l, w, true); if (W.R[l].end || W.R[l].over) break; } else break; }
    if (atWar(W, a, b) && !big && since > 35 && r() < pc * .03 && !(a === 'Y' || b === 'Y')) truce(W, day, a, b); }
  W.own = own.join(''); W.day = day; reconcile(W);
}
const helpOf = (W, mu, a, b) => { let t = 0; for (const o of W.R[a].ally) if (!friends(W, o, b)) t += (mu[o] || 0) * .4; return t; };
const Y_holds = (W, i, day, winner) => X.yoursHolds?.(W, i, day, winner) || false;
// ---------- keeping up with the calendar ----------
export function catchUp(most = 400) { const today = dayOf(); if (!S.world) return; let W = S.world.realms; if (!W) W = S.world.realms = begin(today); if (W.n !== nOf()) return; reconcile(W); let k = 0; const from = W.day; while (W.day < today && k++ < most) step(W, W.day + 1); if (W.day < today) W.day = today; if (from !== W.day) emit('realmDays', from, W.day); }
X.realmHold = L => { const W = RW(), t = W?.hold?.[idxOf(L)]; return t !== undefined && dayOf() - t < 30; };
X.realmOf = realmOf;
// the ruin that has a land: '' if it is known that none has it, undefined while there is nothing to go by (an older journey, on its first day)
X.realmRuin = L => { const W = RW(); if (!W || !L || L.makers || W.n !== nOf()) return undefined; const s = S.world.far?.lands?.[L.id || `far_${L.gx}_${L.gy}`]; if (s?.freed) return ''; const i = L.gy * W.n + L.gx, k = RUINK[W.own[i]]; if (k) return k; return W.day >= dayOf() ? '' : undefined; };
let tW = 0; { const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if ((tW -= dt) > 0 || !S.world || !G.player || !G.cell) return; tW = 2.5; catchUp(); }; }
X.realmTest = { begin, step, share, bloc, counts, TEMPER, temperOf, catchUp, RW, landI, sectors, declare, truce, befriend, finish, muscle, HOWMANY };
