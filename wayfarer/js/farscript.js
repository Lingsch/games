// Wayfarer: the Far Lands generator (Build 7.9). Given a world seed and a place on the planet, it makes a land: its
// name, country, people, ruler, what is wrong there, the twist, and a whole quest line with its lines of talk. The
// same seed and place always give the same land. Nothing here touches the screen, so it can be run and checked
// outside the game. The words are in farwords.js; the planet, travel and terrain come in later builds.
import { PEOPLES, KINDS, RULERS, THREATS, TWISTS, STEPS, SHAPES, ITEMS_WANTED, WILD_A, WILD_B, NICKS, TRADES, NOTICES, RUMOURS, BARKS, TRADE_LINES } from './farwords.js';
import { SIDE, ROAD, EVENTS, FRONTS, GUILDS, NOTICES2, RUMOURS2, SIGNS, GRAVES, BOOKS } from './farwords2.js';
import { STEPS3, RULERS3, THREATS3, TWISTS3 } from './farwords3.js';
import { ZONES, RAVAGES, RAVAGE_WAYS } from './farzones.js';
import { ZONE_EVENTS, ZONE_JOBS } from './farwords4.js';
import { ZONE_EVENTS2, ZONE_JOBS2 } from './farwords5.js';
import { ZONE_EVENTS3 } from './farwords6.js';
import { ZONE_EVENTS4 } from './farwords7.js';
Object.assign(ZONE_EVENTS, ZONE_EVENTS2); Object.assign(ZONE_JOBS, ZONE_JOBS2);
for (const k in ZONE_EVENTS3) (ZONE_EVENTS[k] || (ZONE_EVENTS[k] = [])).push(...ZONE_EVENTS3[k]);
for (const k in ZONE_EVENTS4) (ZONE_EVENTS[k] || (ZONE_EVENTS[k] = [])).push(...ZONE_EVENTS4[k]);
import { ZONES2 } from './farzones2.js';
ZONES.push(...ZONES2);
export { ZONES, RAVAGES, RAVAGE_WAYS };
const ALLN = NOTICES.concat(NOTICES2), ALLR = RUMOURS.concat(RUMOURS2);
for (const k in STEPS3) STEPS[k].push(...STEPS3[k]); RULERS.push(...RULERS3); THREATS.push(...THREATS3); TWISTS.push(...TWISTS3);

export function rng(a) { a |= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (s, x, y, k = 0) => { let h = (s | 0) ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(k | 0, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return h ^ h >>> 16; };
const pk = (r, a) => a[(r() * a.length) | 0];
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// some troubles need the right country, and each people has country it is most often found in (two times in three)
const WET = ['fjords', 'isles', 'coast', 'mangrove', 'abyss', 'riverland', 'swamp'], COLD = ['tundra', 'taiga', 'glacier', 'peaks', 'fjords', 'highland'];
const THREAT_KINDS = { kraken: ['fjords', 'isles', 'coast', 'mangrove', 'abyss'], pirates: ['fjords', 'isles', 'coast', 'mangrove', 'abyss', 'riverland'], flood: WET.concat(['terraces', 'orchard', 'savanna']), lich: WET, winter: COLD.concat(['steppe', 'orchard', 'blossom']), mine: ['peaks', 'canyon', 'highland', 'crystal', 'volcano', 'machine', 'mushroom', 'plateau'], green: ['jungle', 'swamp', 'redwood', 'bamboo', 'mangrove', 'fey', 'orchard', 'terraces'], gold: ['canyon', 'desert', 'peaks', 'saltflat', 'steppe', 'highland', 'plateau'], machine: ['machine', 'crystal', 'saltflat', 'desert', 'ruin', 'canyon', 'steppe'], fey: ['fey', 'highland', 'redwood', 'taiga', 'orchard', 'bamboo', 'swamp'], locust: ['savanna', 'steppe', 'riverland', 'orchard', 'terraces', 'desert', 'olive'], storm: ['floating', 'sky', 'isles', 'peaks', 'steppe', 'coast', 'plateau', 'abyss'] };
const HOME = { fjord: ['fjords', 'tundra', 'taiga', 'coast', 'glacier'], steppe: ['steppe', 'desert', 'saltflat', 'highland'], river: ['riverland', 'desert', 'ruin', 'saltflat'], jade: ['terraces', 'bamboo', 'peaks', 'riverland'], isles: ['isles', 'coast', 'volcano', 'abyss', 'mangrove'], sun: ['jungle', 'plateau', 'ruin', 'volcano', 'terraces'], mist: ['highland', 'fey', 'coast', 'orchard', 'swamp'], dune: ['desert', 'saltflat', 'canyon', 'olive'], frost: ['tundra', 'taiga', 'glacier', 'peaks'], savanna: ['savanna', 'riverland', 'jungle', 'desert'], marble: ['olive', 'isles', 'coast', 'ruin'], lotus: ['jungle', 'riverland', 'terraces', 'peaks', 'mangrove'], iron: ['peaks', 'volcano', 'mushroom', 'crystal', 'canyon'], crane: ['blossom', 'bamboo', 'isles', 'peaks', 'terraces'], bog: ['swamp', 'taiga', 'deadland', 'tundra'], mesa: ['canyon', 'desert', 'plateau', 'geyser'], star: ['machine', 'crystal', 'ruin', 'saltflat'], coral: ['abyss', 'isles', 'mangrove', 'coast'], ash: ['volcano', 'geyser', 'deadland', 'canyon'], cloud: ['floating', 'sky', 'peaks', 'plateau'], bone: ['deadland', 'ruin', 'swamp', 'tundra'], thorn: ['fey', 'redwood', 'bamboo', 'orchard', 'jungle'], horn: ['redwood', 'taiga', 'savanna', 'giant', 'highland'], salt: ['isles', 'coast', 'mangrove', 'abyss', 'fjords'] };
export const SIZES = { small: 8, medium: 16, large: 32, massive: 64 };       // lands round the world
export const NEED = { ship: 'a ship', horse: 'a horse', hook: 'a vine-hook', dragon: 'a dragon' };
function nameOf(r, P) { const b = pk(r, P.b); return pk(r, P.a) + b + (b === ' ' || b === '-' ? cap(pk(r, P.c)) : pk(r, P.c)); }
export const nameIn = (L, r) => nameOf(r, PEOPLES.find(p => p.id === L.people) || PEOPLES[0]);      // one more name of that land's people
// which way a place lies from the Vale, on a world that wraps: 'north' | 'south' | 'east' | 'west' | 'far'
export function dirOf(gx, gy, n) { const w = v => { v = ((v % n) + n) % n; return v > n / 2 ? v - n : v; }; const x = w(gx), y = w(gy); if (Math.abs(x) === n / 2 && Math.abs(y) === n / 2) return 'far'; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'west' : 'east') : (y < 0 ? 'north' : 'south'); }
export function distOf(gx, gy, n) { const w = v => { v = ((v % n) + n) % n; return v > n / 2 ? n - v : v; }; return Math.max(w(gx), w(gy)); }

export const BIOMES = ZONES.flatMap(z => z.biomes.map(b => ({ zone: z.id, name: b[0], lo: b[1], hi: b[2], grows: b[3] })));       // all two hundred
export function landAt(seed, gx, gy, size = 'medium') {
  const n = SIZES[size] || 16; gx = ((gx % n) + n) % n; gy = ((gy % n) + n) % n; const r = rng(mix(seed, gx, gy, 1)), dist = distOf(gx, gy, n), dir = dirOf(gx, gy, n);
  const Z = pk(r, ZONES), zi = ZONES.indexOf(Z); let P = PEOPLES.find(p => p.id === pk(r, Z.peoples)) || pk(r, PEOPLES); if (r() < .2) P = pk(r, PEOPLES); const RU = pk(r, RULERS);
  // one of each from the zone's pools of ten
  const qi = (r() * Z.quests.length) | 0, di = (r() * Z.dungeons.length) | 0, ti = (r() * Z.towns.length) | 0, mi = (r() * 10) | 0, QS = Z.quests[qi], DG = Z.dungeons[di], TW = Z.towns[ti];
  const bio = [zi * 10 + mi, zi * 10 + (mi * 3 + 1 + ((r() * 3) | 0)) % 10, (r() * BIOMES.length) | 0].filter((v, i, a) => a.indexOf(v) === i).map(i => BIOMES[i]);
  const town = nameOf(r, P) + pk(r, P.town), village = nameOf(r, P) + pk(r, P.town), rn = nameOf(r, P), rt = pk(r, P.titles), god = pk(r, P.god), noun = Z.name.split(' ').pop();
  const L = { seed, gx, gy, n, dist, dir, id: `far_${gx}_${gy}`, zone: Z.id, zoneName: Z.name, kind: Z.id, people: P.id, folk: P.folk, name: `the ${nameOf(r, P).replace(/[ -].*$/, '')} ${noun}`, biomes: bio, look: `mostly ${bio[0].name}, with ${bio.slice(1).map(b => b.name).join(' and ') || 'little else'}`, need: Z.need, town, village, god, oath: P.oath, food: P.food, drink: P.drink, greet: P.greet,
    picks: { quest: qi, dungeon: di, towns: ti, biomes: mi }, ruler: { name: rn, title: rt, kind: RU[0], desc: RU[1], wants: RU[2] }, questName: QS[0], threat: { id: Z.id + qi, name: QS[1], boss: QS[2], foes: QS[3], doing: QS[4], deep: DG[0] }, twist: r() < .75 ? QS[5] : pk(r, TWISTS),
    dungeon: { name: DG[0], odd: DG[1] }, places: { cities: TW[0], towns: TW[1], villages: TW[2], camps: TW[3], odd: TW[4] }, ravage: FRONT[dir] ? RAVAGES[FRONT[dir][0]] : null };
  // size, danger and the clock are rolled too: some lands are an afternoon, some a week; some are spikes
  const sz = r(); L.size = sz < .3 ? 'small' : sz < .7 ? 'middling' : sz < .92 ? 'big' : 'vast'; const base = 14 + dist * (60 / n) * 2.2; L.spike = r() < .14; L.level = Math.round(base * (L.spike ? 1.6 : .85 + r() * .3)); L.clock = [12, 20, 30, 45, 60, 90][(r() * 6) | 0];
  L.wilds = []; for (let i = 0; i < 6; i++) { let w; do w = wild(pk(r, WILD_A), pk(r, WILD_B)); while (L.wilds.includes(w)); L.wilds.push(w); }
  L.folkNames = []; for (let i = 0; i < 10; i++) { let nm; do nm = nameOf(r, P); while (L.folkNames.some(f => f.name === nm) || nm === rn); L.folkNames.push({ name: nm, trade: TRADES[(r() * TRADES.length) | 0] }); }
  L.threat.name = fill(L.threat.name, L, r);
  // the far side of the planet is hand-built (farmakers.js): the same in every world, and the hardest place in it
  if (dir === 'far') { L.makers = true; L.name = 'the Tally Ground'; L.zoneName = 'the Makers\' Ground'; L.town = 'the Counting House'; L.folk = 'nobody, and the machines they left'; L.size = 'big'; L.need = null; L.spike = true; L.level = Math.round((14 + dist * (60 / n) * 2.2) * 1.7); L.look = 'a ground ruled like a ledger, with a machine the size of a keep in the middle'; }
  return L;
}
// fill the tokens in a line for a land. r picks the things that vary line to line (which person, which place)
// a land or a trouble can have a name that is more than one thing: the Xiu Gods have a trouble, the Claimants are in the hall (17.3)
export const many = s => { const w = String(s || '').replace(/ (of|from|in|with|under|behind|below|who|that) .*$/, '').split(' ').pop(); return /^the /i.test(s) && /[^s'’]s$/.test(w) && !/(us|is|as)$/.test(w); };
const NUM = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], wild = (a, b) => a === 'the Three' ? `${a} ${b.endsWith('s') ? b : b.endsWith('ry') ? b.slice(0, -1) + 'ies' : b + 's'}` : `${a} ${b}`;      // the Three Kitchens, not the Three Kitchen
const VERB = { has: 'have', is: 'are', was: 'were', does: 'do' };
const agree = (t, L) => t.replace(/(\b(?:in|of|from|to|at|for|with|by|and|on|over|outside|across) )?\{(L|K|K2|B|D)\} (has|is|was|does)\b/gi, (m, p, k, v) => p || !many({ L: L.name, K: L.threat?.name, K2: L.ravage?.name, B: L.threat?.boss, D: L.threat?.deep }[k]) ? m : `{${k}} ${VERB[v]}`);
export function fill(t, L, r, fix = {}) { if (!t) return ''; const F = L.folkNames, o = fix.o || 0, one = k => fix[k] ?? (fix[k] = F[(o + (k === 'N' ? 0 : k === 'N2' ? 3 : 6) + ((r() * 3) | 0)) % F.length].name);
  for (let pass = 0; pass < 3 && t.includes('{'); pass++) t = agree(t, L).replace(/\{n\} of \{F\}/g, () => { const f = fix.F ?? (fix.F = pk(r, L.threat.foes)); return /^(three|two) /.test(f) ? f : `{n} ${/^(the|its|her|his|yourself)\b/.test(f) ? 'of ' : ''}${f}`; }).replace(/\{([A-Za-z0-9]+)\}(['’]s\b)?/g, (m, k, own, at, all) => { if (own) { const w = m === '{G}' + own ? L.god.split(',')[0] : fill(`{${k}}`, L, r, fix); return /[^s]s$/.test(w) ? w + own[0] : w + own; } switch (k) {
    case 'L': return L.name; case 'T': return L.town; case 'V': return L.village; case 'P': return L.folk; case 'R': return `${L.ruler.title} ${L.ruler.name}`; case 'Rn': return L.ruler.name; case 'Rt': return L.ruler.title; case 'Rdesc': return cap(L.ruler.desc); case 'G': return L.god.includes(',') && all[at + m.length] === ' ' ? L.god + ',' : L.god;
    case 'K': return L.threat.name; case 'K2': return L.ravage ? L.ravage.name : 'what is coming'; case 'B': return L.threat.boss; case 'F': return fix.F ?? (fix.F = pk(r, L.threat.foes)); case 'f': return (fix.f ?? (fix.f = 'one of ' + pk(r, L.threat.foes))); case 'D': return L.threat.deep; case 'doing': return L.threat.doing;
    case 'N': case 'N2': case 'N3': return one(k); case 'I': return fix.I ?? (fix.I = pk(r, ITEMS_WANTED)); case 'W': return fix.W ?? (fix.W = pk(r, L.wilds)); case 'n': return NUM[fix.n ?? (fix.n = 3 + ((r() * 8) | 0))] || String(fix.n); case 'nick': return fix.nick ?? (fix.nick = pk(r, NICKS));
    case 'trade': return fix.trade ?? (fix.trade = pk(r, TRADES)); case 'TRADE': return (fix.trade ?? (fix.trade = pk(r, TRADES))).toUpperCase(); case 'food': return L.food; case 'drink': return L.drink; case 'oath': return L.oath; case 'look': return L.look; case 'need': return L.need ? NEED[L.need] : 'good boots';
    case 'rumour': return fix.rumour ?? 'there is more of the world past here than anyone has walked'; default: return fix[k] ?? m; } });
  return t.replace(/\ba (?=[aeiou])(?!one\b|once\b|uni|us[ei]|eu)/g, 'an ').replace(/\bthe the\b/g, 'the').replace(/([^.][.!?]['"]?\s+)([a-z])/g, (m, p, q) => p + q.toUpperCase()); }
const line = (t, L, r, fix) => cap(fill(t, L, r, fix));
// the whole quest line for a land: 5 to 8 steps, each with a journal line, what is said to you, and what is said after
export function questLine(L, onward) { const r = rng(mix(L.seed, L.gx, L.gy, 2)), shape = pk(r, SHAPES), steps = [];
  for (let i = 0; i < shape.length; i++) { const kind = shape[i], v = pk(r, STEPS[kind]), fix = { rumour: onward ? onward[0].toLowerCase() + onward.slice(1).replace(/\.$/, '') : undefined, o: i }; steps.push({ kind, stage: (i + 1) * 10, text: line(v[0], L, r, fix), say: v[1].map(s => line(s, L, r, fix)), done: v[2].map(s => line(s, L, r, fix)), who: kind === 'meet' || kind === 'after' ? `${L.ruler.title} ${L.ruler.name}` : fix.N || L.folkNames[0].name, where: fix.W || null, want: fix.I ? { item: fix.I, n: fix.n || 3 } : null, foes: fix.F || null }); }
  return { id: 'fq_' + L.gx + '_' + L.gy, name: L.questName || line(pk(r, ['The Trouble in {T}', '{K}']), L, r), twist: line(L.twist, L, r), steps }; }
export function rumourOf(L, i = 0) { const r = rng(mix(L.seed, L.gx, L.gy, 30 + i)); return line(pk(r, ALLR), L, r); }
export function noticesOf(L, n = 5, day = 0) { const r = rng(mix(L.seed, L.gx, L.gy, 100 + day)), out = []; let g = 0; while (out.length < n && g++ < 60) { const q = pk(r, ALLN), top = /^(?:[A-Z][A-Z' ]+|\{\w+\}| )+/.exec(q)?.[0] || '', t = ((top ? fill(top, L, r).toUpperCase() : '') + fill(q.slice(top.length), L, r)).replace(/^[a-z]|[.!?] [a-z]/g, m => m.toUpperCase()); if (!out.includes(t)) out.push(t); } return out; }      // where a notice shouts, the names in it are shouted as well
export function barkOf(L, state, i) { const r = rng(mix(L.seed, L.gx, L.gy, 500 + i)); return line(pk(r, BARKS[state] || BARKS.whole), L, r); }
export const PEOPLE = { at: null };      // a town's other inhabitants, numbered from a thousand up (cityday.js)
export function personOf(L, i) { if (i >= 1000 && PEOPLE.at) return PEOPLE.at(L, i); const f = L.folkNames[i % L.folkNames.length], r = rng(mix(L.seed, L.gx, L.gy, 900 + i)); return { name: f.name, trade: f.trade, greet: line(pk(r, L.greet), L, r), lines: (TRADE_LINES[f.trade] || []).map(s => line(s, L, r)) }; }
// small jobs, things on the road, town events, signs, graves and books: i picks which, the same every time
export function sideJobs(L, n = 4) { const r = rng(mix(L.seed, L.gx, L.gy, 40)), zj = (ZONE_JOBS[L.zone] || []).slice(), pool = SIDE.slice(), out = []; while (out.length < Math.min(2, n) && zj.length) { const v = zj.splice((r() * zj.length) | 0, 1)[0], fix = { o: out.length * 2 + 1 }; out.push({ name: v[0], text: line(v[4], L, r, fix), say: v[1].map(s => line(s, L, r, fix)), done: v[2].map(s => line(s, L, r, fix)), kind: v[3], who: fix.N || L.folkNames[(out.length * 2 + 1) % 10].name, zone: 1 }); } while (out.length < n && pool.length) { const v = pool.splice((r() * pool.length) | 0, 1)[0], fix = { o: out.length * 2 + 1 }; out.push({ name: v[0], text: line(v[4], L, r, fix), say: v[1].map(s => line(s, L, r, fix)), done: v[2].map(s => line(s, L, r, fix)), kind: v[3], who: fix.N || L.folkNames[(out.length * 2 + 1) % 10].name }); } return out; }
export function roadMeet(L, i) { const r = rng(mix(L.seed, L.gx, L.gy, 2000 + i)), v = pk(r, ROAD), fix = {}; return { see: line(v[0], L, r, fix), more: line(v[1], L, r, fix), kind: v[2] }; }
export function eventOf(L, day) { const r = rng(mix(L.seed, L.gx, L.gy, 3000 + day)), ze = ZONE_EVENTS[L.zone] || [], v = ze.length && r() < .65 ? pk(r, ze) : pk(r, EVENTS), fix = {}; return { what: line(v[0], L, r, fix), todo: line(v[1], L, r, fix) }; }
export function signOf(L, i) { const r = rng(mix(L.seed, L.gx, L.gy, 4000 + i)); return line(pk(r, SIGNS), L, r); }
export function graveOf(L, i) { const r = rng(mix(L.seed, L.gx, L.gy, 5000 + i)); return line(pk(r, GRAVES), L, r); }
export function bookOf(L, i) { const r = rng(mix(L.seed, L.gx, L.gy, 6000 + i)), v = BOOKS[i % BOOKS.length]; return { name: line(v[0], L, r), text: line(v[1], L, r) }; }
export function guildsFor(L) { const r = rng(mix(L.seed, L.gx, L.gy, 7000)), pool = GUILDS.slice(), out = []; while (out.length < 3) { const v = pool.splice((r() * pool.length) | 0, 1)[0]; out.push({ kind: line(v[0], L, r), pitch: line(v[1], L, r), gives: line(v[2], L, r), trouble: line(v[3], L, r), founder: L.folkNames[7 + out.length].name }); } return out; }
export function frontLine(dir, state, i = 0) { const f = FRONTS[FRONT[dir]?.[0]]; return f && f[state] ? f[state][i % f[state].length] : ''; }
// the fronts: how far each fallen land's ruin has spread by a given day, and what that makes of a land
export const FRONT = { north: ['lich', 'the Gravelord\'s dead fleet'], west: ['gold', 'the gold rush'], south: ['green', 'the waking god\'s jungle'], east: ['titan', 'the many-headed titan'] };
export function frontState(L, world) { const f = world?.fronts?.[L.dir]; if (!f || f.over || L.dir === 'far') return 'whole'; const reach = Math.floor((world.day - f.day) / (f.pace || 6)) + 1 - (f.held || 0); return L.dist < reach ? 'ruined' : L.dist === reach ? 'battle' : L.dist === reach + 1 ? 'afraid' : 'whole'; }
export function describe(L) { return `${cap(L.name)}, in ${L.zoneName}: ${L.look}. ${cap(L.folk)} live here; their chief town is ${L.town}, and there is ${L.places.odd}. ${cap(fill(L.ruler.desc, L, rng(1)))}. The trouble: ${L.threat.name}, which is ${fill(L.threat.doing, L, rng(1))}.`; }
export function placesText(L) { const p = L.places, bit = (n, a, b) => n ? `${n} ${n === 1 ? a : b}` : null; return [bit(p.cities, 'city', 'cities'), bit(p.towns, 'town', 'towns'), bit(p.villages, 'village', 'villages'), bit(p.camps, 'camp', 'camps')].filter(Boolean).join(', ') + `, and ${p.odd}`; }
export const COUNTS = { zoneEvents: Object.values(ZONE_EVENTS).reduce((a, b) => a + b.length, 0), zoneJobs: Object.values(ZONE_JOBS).reduce((a, b) => a + b.length, 0), zones: ZONES.length, biomes: BIOMES.length, zoneQuests: ZONES.reduce((a, z) => a + z.quests.length, 0), zoneDungeons: ZONES.reduce((a, z) => a + z.dungeons.length, 0), zoneTownMixes: ZONES.reduce((a, z) => a + z.towns.length, 0), peoples: PEOPLES.length, kinds: KINDS.length, rulers: RULERS.length, threats: THREATS.length, twists: TWISTS.length, shapes: SHAPES.length, steps: Object.values(STEPS).reduce((a, b) => a + b.length, 0), notices: NOTICES.length, rumours: RUMOURS.length, barks: Object.values(BARKS).reduce((a, b) => a + b.length, 0), side: SIDE.length, road: ROAD.length, events: EVENTS.length, guilds: GUILDS.length, signs: SIGNS.length, graves: GRAVES.length, books: BOOKS.length, frontLines: Object.values(FRONTS).reduce((a, f) => a + f.afraid.length + f.battle.length + f.ruined.length, 0) };
COUNTS.notices += NOTICES2.length; COUNTS.rumours += RUMOURS2.length;
