// An automatic player for Sumer. node bot-sumer.mjs [seed] [step 0-4] [years] [place] [--log]
import { SUMER as A } from '../mortar/js/ages/sumer-game.js'; import { Game, allAt } from '../mortar/js/sim.js';
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const FOCUS = ['mould', 'sickle', 'tokens', 'yeast', 'plough', 'wheel', 'furnace', 'writing', 'medicine', 'gates', 'loom', 'bitumen', 'bronze', 'seals', 'weights', 'school', 'sixty', 'arch', 'drains', 'ships', 'lifter', 'law', 'seeder', 'lyre'];
export function play(seed, lvl = 2, years = 40, place = 'ur', o = {}) {
  const G = Game.fresh(A, { seed, map: { size: 1, water: 2, hills: 2, forest: 2, soil: 2, stone: 2, wild: 2, ...o.map }, place, sl: { ...allAt(lvl), ...o.sl }, uid: 'bot' }), S = G.S, L = G.L, n = G.n, H = [], first = {}, ev = {}, bad = new Set(), keys = { n: 0 }; let won = 0, winY = 0, err = 0; const yr = () => +((S.t - 12) / 24).toFixed(1);
  G.on = (t, d) => { ev[t] = (ev[t] || 0) + 1; if (t === 'key') keys.n += d.n; if (t === 'goal') first[d.id] = yr(); if (t === 'idea' && A.ideas[d].key) first['*' + d] = yr(); if (t === 'work') first.work = yr(); if (t === 'log') { const m = /^(\d+|Someone) .*starved/.exec(d.t); if (m) ev.starved = (ev.starved || 0) + (+m[1] || 1); if (m && yr() < 2) ev.early = (ev.early || 0) + (+m[1] || 1); } if (o.log && t === 'log') console.log(yr(), d.t); };
  const c = L.start, cnt = k => S.b.filter(b => b.k === k).length, have = g => S.g[g] || 0, dist = (x, y) => Math.hypot(x - c.x - .5, y - c.y - .5);
  // squares beside a canal are kept for fields
  let near = new Uint8Array(n * n); const reserve = () => { near.fill(0); for (const i of S.can) { const x = i % n, y = i / n | 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (G.inb(x + a, y + b)) near[(y + b) * n + x + a] = 1; } };
  const spot = (k, score) => { let best = null; const [w, h] = G.size(k, 3), farm = k === 'field'; for (let y = 0; y <= n - h; y++) for (let x = 0; x <= n - w; x++) { if (G.occ[y * n + x] || !G.owned(x, y) || L.t[y * n + x] === 2) continue; let s = score(x + w / 2, y + h / 2, x, y); if (s <= -900) continue; if (!farm) for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { if (near[(y + b) * n + x + a]) s -= 2.5; if (k !== 'reed' && L.item[(y + b) * n + x + a] === 3) s -= 3; } if (best && s <= best[2]) continue; if (!G.can(k, x, y, 3)) best = [x, y, s]; } return best; };
  let want = null; // something that could not be placed, so more land is wanted
  const put = (k, score) => { if (G.open(k) || !G.afford(G.bcost(k))) return false; const p = spot(k, score); if (!p) { if (!['harbour', 'sluice', 'landing', 'clay', 'reed'].includes(k)) want = k; return false; } const r = G.build(k, p[0], p[1], 3); if (!r.why) reserve(); return !r.why; };
  const close = (x, y) => -dist(x, y), edge = (x, y) => -dist(x, y) - (dist(x, y) < 7 ? 6 : 0);
  const mid = b => G.mid(b), lacks = q => G.homes().filter(b => !b.has?.[q]);
  const serve = (k, min = 1) => { const d = A.b[k], l = lacks(d.serve).filter(h => !S.b.some(q => A.b[q.k].serve === d.serve && Math.hypot(mid(q)[0] - mid(h)[0], mid(q)[1] - mid(h)[1]) <= G.radius(q))); if (l.length < min) return false; const pts = l.map(mid); return put(k, (x, y) => { let s = 0; for (const [a, b] of pts) if (Math.hypot(a - x, b - y) <= d.r) s++; return s >= min ? s * 3 - dist(x, y) * .1 : -999; }); };
  const wetField = (x, y, X, Y) => { if (G.occ[Y * n + X + 2 * n + 2]) return -999; return G.drinks({ k: 'field', x: X, y: Y, r: 3 }) ? -dist(x, y) : -999; };
  // a straight canal from running water, with as many places for fields along it as can be had
  const free = (x, y) => G.inb(x, y) && G.owned(x, y) && !G.occ[y * n + x] && L.t[y * n + x] === 0 && !G.path[y * n + x] && !G.dyke[y * n + x];
  const slot = (x, y) => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (!free(x + a, y + b)) return false; return true; };
  const canal = () => { let best = null; const lim = 20 + (G.mod.flow || 0); for (let i = 0; i < n * n; i++) { if (!G.wet[i] || (G.dug[i] && (G.fd[i] || 0) > lim - 5)) continue; const x = i % n, y = i / n | 0; for (const [dx, dy] of N4) { if (!free(x + dx, y + dy)) continue; const l = []; let X = x + dx, Y = y + dy, fd = G.dug[i] ? G.fd[i] : 0; while (l.length < 16 && fd < lim && free(X, Y)) { l.push([X, Y]); X += dx; Y += dy; fd++; } if (l.length < 4) continue; let s = 0, used = 0; for (const side of [1, -1]) for (let k = 0; k + 3 <= l.length;) { const [a, b] = l[k]; const fx = dy ? (side > 0 ? a + 1 : a - 3) : (dx > 0 ? a : a - 2), fy = dx ? (side > 0 ? b + 1 : b - 3) : (dy > 0 ? b : b - 2); if (slot(fx, fy) && !G.watered({ k: 'field', x: fx, y: fy, r: 3 }, 1, true)) { s++; used = Math.max(used, k + 3); k += 3; } else k++; } if (!s) continue; const len = used, q = s * 10 - len * .7 - dist(...l[len >> 1]) * .5; if (!best || q > best.q) best = { q, l: l.slice(0, len) }; } } if (!best || S.m < best.l.length * 2 + 16) return false; for (const [x, y] of best.l) G.tool('canal', x, y, true); reserve(); return true; };
  const claim = () => { const l = [...Array(16).keys()].filter(i => G.claimable(i)); if (!l.length) return false; const d = a => Math.hypot(a % 4 * L.reg + L.reg / 2 - c.x, (a / 4 | 0) * L.reg + L.reg / 2 - c.y); l.sort((a, b) => d(a) - d(b)); if (G.claimCost(l[0]) > S.m) return false; return !G.claim(l[0]); };
  const harvests = []; let lastC = 0, lastY = -1, seasonT = -1;
  const turn = () => {
    const P = G.pop, sea = G.season, sl = S.sl, eatY = G.eats() * 24, fields = S.b.filter(b => b.k === 'field'); want = null; reserve();
    if (!S.focus) { S.focus = FOCUS.find(k => G.ready(k)) || Object.keys(A.ideas).find(k => G.ready(k)) || null; }
    if (S.story.told && A.story.steps[S.story.i]?.choice) G.storyNext(null, A.story.steps[S.story.i].choice[0][2]);
    if (S.canWin && !S.won) { G.settle(); won = yr(); winY = won; }
    // a tired field is left to rest, a few at a time
    if (sea === 1) { let k = 0; const max = Math.ceil(fields.length / 3.5); for (const b of fields.slice().sort((a, b) => (b.salt || 0) - (a.salt || 0))) { const r = sl.manage > 1 && (b.salt || 0) > .17 && k < max && G.days() > 14; if (r) k++; b.crop = r ? 'rest' : 'barley'; } }
    // canals need keepers
    if (sl.manage > 0 && S.can.length) { const cr = S.b.filter(b => b.k === 'crew').map(mid), open = S.can.filter(i => (S.silt[i] || 0) > .25 && !cr.some(m => Math.hypot(m[0] - i % n - .5, m[1] - (i / n | 0) - .5) < 11.5)); const over = S.can.length / (cr.length || .5) > 60 && S.can.some(i => (S.silt[i] || 0) > .6); if ((open.length > 2 || over) && P > 26) put('crew', (x, y) => { let s = 0; for (const i of open.length > 2 ? open : S.can) if (Math.hypot(x - i % n - .5, y - (i / n | 0) - .5) < 11.5) s++; return s ? s - dist(x, y) * .1 : -999; }); }
    for (const b of S.b) if (b.k === 'crew') b.p = 2;
    // food: fields first
    const per = [340, 310, 290, 265, 235][sl.money] * (1 + G.mod.crop), other = cnt('landing') * 110 + cnt('grove') * 90, needF = Math.max(3, Math.ceil((Math.max(eatY, G.room() * 12) * (1.3 + .08 * sl.manage) - other) / per * (sl.manage > 1 ? 1.2 : 1) * (place === 'dilmun' ? 1.1 : 1)) + (P > 40 ? 1 : 0));
    fields.forEach(b => b.p = 3);
    const wells = () => put('well', (x, y) => { let s = 0; for (let a = -5; a <= 5; a += 2) for (let b = -5; b <= 5; b += 2) if (free(Math.floor(x) + a, Math.floor(y) + b) && !G.inR('water', x + a, y + b)) s++; return s > 8 ? s - dist(x, y) * .5 : -999; });
    for (let q = 0; q < 2 && cnt('field') < needF; q++) if (!put('field', wetField)) { if (G.place.springs) { if (!wells()) want = 'field'; } else if (S.t - (S.digT || -99) < 6 || !(canal() && (S.digT = S.t))) want = 'field'; break; }
    const dry = fields.filter(b => !G.drinks(b)).length;
    // a granary near the far fields, where the walk counts
    if (sl.manage >= 3) { const far = fields.filter(b => G.distStore(b) > 10 && !S.b.some(q => (q.k === 'store' || q.k === 'store2') && Math.hypot(mid(q)[0] - mid(b)[0], mid(q)[1] - mid(b)[1]) < 10)); if (far.length >= 3 || (far.length && P < 80 && !cnt('store'))) put('store', (x, y) => { let s = 0; for (const b of far) if (Math.hypot(mid(b)[0] - x, mid(b)[1] - y) < 9) s++; return s ? s * 3 - dist(x, y) * .1 : -999; }); }
    // the basics
    const mud = S.b.filter(b => G.muddy(b) && !b.ruin), bricksLow = have('bricks') < 60 + P * .4;
    if (cnt('landing') < Math.min(6, 1 + P / 55)) put('landing', edge);
    if (P > 40 && cnt('grove') < Math.min(8, P / 60)) put('grove', edge);
    if (cnt('reed') < 1 + P / 170 || (have('reeds') < 25 && cnt('reed') < 3 + P / 50)) put('reed', (x, y) => { const k = G.itemsIn(x, y, 6, 3); return k > 2 ? Math.min(k, 8) - dist(x, y) * .3 - S.b.filter(b => b.k === 'reed' && Math.hypot(b.x - x, b.y - y) < 6).length * 5 : -999; });
    if (cnt('clay') < 1 + P / 160) put('clay', edge);
    if (cnt('bricks') < 1 + P / 130 || (have('bricks') < 15 && cnt('bricks') < 2 + P / 100 && have('clay') > 10)) put('bricks', edge);
    const cap = G.cap('barley'), foodNow = have('barley'); if (sl.manage > 1 && (cap < eatY * 1.15 || Object.values(S.g).some(v => v > cap * .97)) && cnt('store') + cnt('store2') < 2 + P / 40) { put('store2', close) || put('store', close); }
    // homes, packed close and in reach of water
    for (let q = 0; q < 3; q++) if (G.room() + S.b.filter(b => b.k === 'home' && b.done < 1).length * 4 < P + 5 + P * .08 && (G.days() > 5 || P < 40)) { put('home', (x, y) => -dist(x, y) * .35 + (G.inR('water', x, y) ? 6 : 0) + (G.inR('shrine', x, y) ? 2 : 0) + (G.inR('drink', x, y) ? 2 : 0) + (G.inR('market', x, y) ? 1 : 0)); }
    const hs = G.homes(), share = q => Math.max(2, Math.round(hs.length * q * (S.m > 800 ? .5 : 1)));
    serve('well', 1); if (P > 34) serve('tavern', share(.15)); if (P > 45) serve('shrine', share(.15)); if (P > 90) serve('market', share(.2)); if (P > 90) serve('heal', share(.2)); if (P > 150) serve('school', share(.2)); if (P > 170) serve('temple', share(.2));
    if (cnt('brew') < Math.min(cnt('tavern'), 1 + P / 200) && cnt('tavern')) put('brew', edge);
    if (P > 45 && !cnt('harbour') && !G.open('harbour')) { if (!put('harbour', close) && S.m > 200) want = 'harbour'; }
    if (P > 55 && cnt('fold') < 1 + P / 250) put('fold', edge); if (P > 60 && cnt('weave') < cnt('fold')) put('weave', edge);
    if (P > 40 && cnt('pot') < 1 + P / 250) put('pot', edge); if (P > 70 && cnt('bake') < P / 160) put('bake', close);
    if (sl.manage > 0 && P > 55) { const ms = S.b.filter(b => b.k === 'mend'), open = mud.filter(b => !ms.some(m => Math.hypot(mid(m)[0] - mid(b)[0], mid(m)[1] - mid(b)[1]) <= 8.2)); if (open.length > 9 || (!ms.length && mud.length > 8) || ms.length < mud.length / 45) put('mend', (x, y) => { let s = 0; for (const b of open.length > 9 ? open : mud) if (Math.hypot(mid(b)[0] - x, mid(b)[1] - y) <= 8) s++; return s - dist(x, y) * .1; }); }
    for (const b of S.b) if (b.k === 'mend') b.p = 2;
    if (P > 130 && !cnt('council')) put('council', close);
    if (P > 55 && cnt('smith') < 1 + P / 300) put('smith', edge); if (cnt('scribe') < Math.min(3, P / 150)) put('scribe', edge); if (P > 150 && cnt('gem') < P / 400) put('gem', edge);
    if (sl.goods > 2 && P > 150) { if (cnt('kiln') < 1 + P / 500) put('kiln', edge); if (cnt('oil') < P / 400) put('oil', edge); }
    if ((S.c.dead || 0) > 2 && !cnt('graves')) put('graves', edge); if (sl.crime > 1 && P > 90 && cnt('guard') < P / 220) put('guard', close);
    // no use making more of what is heaped up
    const enough = { reed: have('reeds') > 200 + P, clay: have('clay') > 120 + P * .5, bricks: have('bricks') > 300 + P * .5, fold: have('wool') > 80, pot: have('pots') > 30 + P * .1 };
    for (const b of S.b) if (b.k in enough) b.p = enough[b.k] ? 0 : (b.k === 'bricks' && bricksLow) || (b.k === 'reed' && have('reeds') < 20) || (b.k === 'clay' && have('clay') < 10) ? 2 : 1;
    // mend what is falling down
    for (const b of S.b.filter(b => b.ruin || (G.muddy(b) && (b.wear || 0) > .65)).sort((a, b) => (b.wear || 0) - (a.wear || 0)).slice(0, 4)) if (G.afford(G.againCost(b))) G.rebuild(b.id);
    // the great work, saved up for
    const work = S.b.find(b => A.b[b.k].stages), done = Object.values(S.works).includes('done');
    if (!work && P > 280) put('sluice', close) || put('zig', (x, y) => -dist(x, y) - 4) || put('tombs', close) || (want = 'zig');
    const u = work && !done && G.nextUp(work); if (u && !u.why && G.afford(u.cost)) G.upgrade(work.id);
    const keep = u ? u.cost.g : {}, bankM = P > 560 && done ? 2500 : u ? Math.min(u.cost.m, S.m * .7) : 0;
    // better homes
    let k = 0; const up = hs.filter(b => b.k === 'home').sort((a, b) => a.lv - b.lv || dist(a.x, a.y) - dist(b.x, b.y)), miss = {};
    for (const b of up) { const u = G.nextUp(b); if (!u || u.why) continue; if (!G.afford(u.cost)) { for (const g in u.cost.g) if (have(g) < u.cost.g[g]) miss[g] = Math.min(30, (miss[g] || 0) + u.cost.g[g]); continue; } if (k > 1 + P / 200 || S.m - u.cost.m < Math.max(15, bankM) || Object.entries(u.cost.g).some(([g, q]) => keep[g] && have(g) - q < keep[g])) continue; if (b.lv > 1 && G.days() < 4 && sea !== 0) continue; if (!G.upgrade(b.id)) k++; }
    // trade: what is spare goes out, what cannot be had here comes in
    if (cnt('harbour')) { for (const t of S.tasks) if (t.k === 'deal' && !t.gone && have(t.g) >= t.q * 1.3 && (t.g !== 'barley' || have('barley') > eatY)) G.fill(t);
      const left = [1, .25, .2, .65][sea] ?? 1, floor = { barley: eatY * [1.25, .95, .75, .6][sea] + 60, wool: 30, cloth: 12 + P * .03, pots: 20 + P * .1, beer: 40 + P * .1, fish: 60 + P * .3, dates: 60 + P * .3, oil: 10, jewels: 4, bricks: 250, tools: 45, tablets: 40 };
      const need = { timber: 4 + (keep.timber || 0) + (miss.timber || 0), copper: (cnt('smith') ? 12 : 0) + (keep.copper || 0), stone: (cnt('smith') || cnt('oil') ? 4 : 2) + (keep.stone || 0) + (miss.stone || 0), lapis: (cnt('gem') ? 6 : 0) + (keep.lapis || 0), tin: sl.goods >= 3 && cnt('smith') ? 4 : 0, barley: G.days() < 4 && sea !== 0 ? G.eats() * 8 : 0 };
      for (const b of G.bands) { if (!G.bandOpen(b)) continue; const t = S.tr[b.id]; for (const g in floor) { let q = Math.floor(have(g) - floor[g] - (keep[g] || 0)); if (q >= 3 && t.buy[g] && (S.m < 1500 || g !== 'barley')) { q = Math.min(q, Math.floor(t.left / G.price(b.id, g, false))); if (q >= 1) G.deal(b.id, g, q, false); } } for (const g in need) if (t.sell[g] && G.avail(g) && have(g) < need[g]) { const q = Math.min(Math.ceil(need[g] - have(g)), Math.floor((S.m - 20) / G.price(b.id, g, true))); if (q > 0) G.deal(b.id, g, q, true); } } }
    if (G.lawSlots() > S.laws.length) for (const k of ['widow', 'duty', 'measure', 'clear', 'tenth', 'ration']) if (!S.laws.includes(k)) { G.setLaw(k); break; }
    if (cnt('tavern') && (!S.showT || S.t - S.showT > 6) && have('beer') > 20) for (const k of ['lyre', 'flood', 'wrestle']) { const s = A.shows.find(q => q.id === k); if ((!s.idea || G.idea(s.idea)) && G.afford(G.costOf(s.cost))) { G.show(k); break; } }
    if (S.feast !== G.seasonNo && G.food() > G.feastCost() * 6 && S.mood < 75) G.feast();
    if (G.owed() > 0 && (S.bonds || 0) > 3 && G.slateIn() <= 0) G.cleanSlate();
    // more land when something will not fit, or when silver is lying idle
    if (((want && S.m > 60) || S.m > 900 + (S.c.claims || 0) * 150) && !(S.t - (S.claimT || 0) < 6)) if (claim()) S.claimT = S.t;
  };
  const led = {}, wrap = (m, k) => { const f = G[m]; if (!f) return; G[m] = function (...a) { const v = S.m, r = f.apply(G, a), d = S.m - v; if (d) { const q = (led[yrI()] ||= {}); q[k] = (q[k] || 0) + d; } return r; }; }, yrI = () => Math.max(0, Math.floor((S.t - 12) / 24)); if (o.led) for (const [m, k] of [['gain', 'share'], ['live', 'homes-keep'], ['deal', 'trade'], ['fill', 'contracts'], ['build', 'build'], ['upgrade', 'improve'], ['claim', 'claim'], ['storyNext', 'story'], ['checkTasks', 'asks'], ['rebuild', 'rebuild'], ['tool', 'canals']]) wrap(m, k);
  let T0 = -1, Y = -1; const end = 12 + years * 24; while (S.t < end) { try { G.step(.1); if (S.t - T0 > .5 && !(o.quit && yr() > o.quit && !(o.back && yr() > o.back))) { T0 = S.t; turn(); } } catch (e) { err++; if (err < 3) console.log('ERROR', e.stack.split('\n').slice(0, 4).join(' | ')); if (err > 20) break; } for (const k in S.g) if (!(S.g[k] >= -1e-6)) bad.add(k); if (!(S.pop > 0) || !(S.m >= -1e-6)) bad.add('pop/m'); const y = Math.floor((S.t - 12) / 24); if (y !== Y) { Y = y; const hs = G.homes(), F = S.b.filter(b => b.k === 'field'); H.push({ y, pop: Math.round(G.pop), room: G.room(), m: Math.round(S.m), mood: Math.round(S.mood), food: +G.days().toFixed(0), barley: Math.round(S.g.barley || 0), fields: F.length, dry: F.filter(b => !G.drinks(b)).length, salt: +(F.reduce((s, b) => s + (b.salt || 0), 0) / Math.max(1, F.length)).toFixed(2), canal: S.can.length, homes: [0, 1, 2, 3, 4].map(l => hs.filter(b => b.lv === l).length).join('/'), ruin: G.ruins().length, bonds: S.bonds || 0, ideas: Object.keys(S.ideas).length, idle: G.idle, land: S.own.length, keys: keys.n, bricks: Math.round(S.g.bricks || 0), short: Object.entries(S.short).filter(e => e[1] > .3).map(e => e[0]).join() }); } if (o.stop && S.won && S.t > 12 + (winY + .5) * 24) break; } return { led, G, H, ev, keys: keys.n, first, won, err, bad: [...bad] };
}
if (process.argv[1].endsWith('bot-sumer.mjs')) { const [seed = 'a', l = 2, y = 40, pl = 'ur'] = process.argv.slice(2), r = play(seed, +l, +y, pl, { log: process.argv.includes('--log'), led: 1 }); for (const h of r.H) if (h.y % 3 === 0 || h.y < 6) console.log(Object.entries(h).map(([k, v]) => k + ' ' + v).join('  ')); console.log('won in year', r.won, 'keystones', r.keys, JSON.stringify(r.first), 'starved', r.ev.starved || 0, 'errors', r.err, 'bad', r.bad.join()); for (const y in r.led) if (y % 4 === 0) console.log('silver', y, Object.entries(r.led[y]).map(([k, v]) => k + ' ' + Math.round(v)).join('  ')); const c = {}; for (const b of r.G.S.b) c[b.k] = (c[b.k] || 0) + 1; console.log(JSON.stringify(c)); console.log(JSON.stringify(Object.fromEntries(Object.entries(r.G.S.g).map(([k, v]) => [k, Math.round(v)])))); }
