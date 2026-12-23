// An expedition: the floor, the wizard, the foes, the spells, the loot.
import { FAMILIARS, PARTNERS, partnerShare, ALL_LANDS, TAUNTS, SPELLS, COMBOS, UPGRADES, FOES, ELITE_AFFIX, REGIONS, TIER, RUNES } from './data.js';
import { tallies, feeOf, roadsFrom, contractDone, specOf, offerCount, S, save, toast, stats, runeMult, rankMult, xpNeed, spellKnown, comboKnown, upKnown, mastery, startRank, genItem, genFamiliar, itemValue, comeHome, discover, carried, addGuildXP } from './state.js';
import { makeFloor, makeArena, move, free, settle, roomAt, spotIn, rng, flowField, flowDir } from './world.js';
import * as RD from './render.js';
import { sfx } from './audio.js';
import * as VFX from './vfx.js';
import { AT_HOME, progress } from './contracts.js';

export const G = { on: false, map: null, P: null, foes: [], shots: [], hz: [], drops: [], chests: [], parts: [], tele: [], active: null, t: 0, shake: 0, events: [], st: null, fam: null, pause: 0 };
let R0 = Math.random;
// a friend's wizard, when there is one (coop.js fills this in). The host runs the foes; the guest is told about them
export const HK = { on: 0, host: 0, f: null, out: [], tick: null, foes: null, say: () => {}, end: () => {}, net: 0, room: -1, wave: 0 };
const guest = () => HK.on && !HK.host, hosting = () => HK.on && HK.host, STILL = { mx: 0, mz: 0, aim: false, aimA: 0, auto: false };
const ev = (type, data) => { const e = { type, ...data }; G.events.push(e); if (hosting() && (type === 'boss' || type === 'bossPhase')) HK.say({ k: 'ev', e }); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// the foes of the current floor (each floor of a region has its own mix)
const regionOf = () => REGIONS[S.run.region];
const mixOf = () => { const m = regionOf().mix; return m[Math.min(m.length - 1, S.run.floor - 1)]; };
const pickMix = (r, mix = mixOf()) => { let tot = 0; for (const [, w] of mix) tot += w; let x = r() * tot; for (const [k, w] of mix) if ((x -= w) <= 0) return k; return mix[0][0]; };
const GROUP = { rat: 2, moth: 2, wolf: 2, thornling: 3, glassmite: 3, crow: 3, sram: 2, leaf: 3, inkling: 3, ghound: 2, coinling: 3, seedling: 3, dawnfox: 3, rockcrab: 2, ticker: 3, tallymark: 2 };
const lastFloor = () => S.run.floor >= regionOf().floors;
const floorBoss = () => { const reg = regionOf(); return reg.mid && reg.mid.floor === S.run.floor ? reg.mid.boss : reg.boss; };

// who a boss calls on, so that they are ready too
const BRINGS = { boss: ['bones'], stag: ['wolf'], wyrm: ['glassmite'], colossus: ['glassmite'], choir: ['crow'], archivist: ['leaf', 'inkling', 'tome'], founder: ['debtor', 'coinling', 'collector', 'misrew'], oldoak: ['seedling'], leviathan: ['reefeel', 'rockcrab'], firstcounter: ['ticker', 'tallymark'] };
// ---- starting and resuming
export function startRun(region, tier, horde, partner, shared) {
  const seed = shared || (Math.random() * 1e9) | 0, reg = REGIONS[region];
  S.run = { region, regionName: reg.name, tier, seed, floor: 1, maxFloor: 1, cleared: [], purse: 0, bag: [], eggs: [], buffs: {}, tablets: 0, kills: 0, killsBy: {}, named: 0, roomsCleared: 0,
    nohit: 0, bossKilled: 0, graves: 0, chests: [], seen: [], firstKills: [], dmgBy: {}, banned: [], rerolls: 0, bans: 0, picks: [], pos: null, hp: null, mana: null, started: Date.now() }; if (horde) { S.run.horde = 1; S.run.wave = 0; S.run.hordeT = 0; } if (partner && PARTNERS[partner] && !HK.on) S.run.partner = partner; if (HK.on) S.run.coop = 1;
  const st = stats(); S.run.rerolls = (S.meta.glvl >= 2 ? 1 : 0) + st.reroll; S.run.bans = (S.meta.glvl >= 3 ? 1 : 0) + st.ban;
  enterFloor(true); save();
  if (!S.char.build) ev('startPick');
}
export function resumeRun() {
  // died, then left before the guild pulled you home: finish the death now
  if (S.run.dead || (S.run.hp != null && S.run.hp <= 0)) { enterFloor(false); G.P.hp = 0; home('death', S.run.dead || 'something in the dark'); return; }
  enterFloor(false); if (!S.char.build) ev('startPick'); else if (S.run.picks && S.run.picks.length) ev('levelUp'); }
function enterFloor(fresh) {
  const run = tallies(S.run), reg = REGIONS[run.region];
  G.taunt = null; G.map = run.horde ? makeArena(run.seed) : makeFloor(run.seed, run.floor, run.floor >= reg.floors, { mid: !!(reg.mid && reg.mid.floor === run.floor) }); G.horde = null; R0 = rng(run.seed + run.floor * 7 + (Date.now() & 1023));
  for (const i of run.cleared) if (G.map.rooms[i]) G.map.rooms[i].cleared = true;
  RD.buildLevel(G.map, run.region); RD.clearFell();
  VFX.clear(); G.foes = []; G.shots = []; G.hz = []; G.drops = []; G.chests = []; G.parts = []; G.tele = []; G.bolts = []; G.storm = null; G.met = []; G.wells = []; G.beams = []; G.nums = []; G.later = []; G.calls = 0; G.heat = 0; G.second = 0; G.active = null; G.shut = null; G.boss = null; G.bossDead = 0; G.stair = null; G.flowT = 0; G.casts = 0;
  G.st = stats(); const st = G.st; run.chests = run.chests || []; run.seen = run.seen || []; run.graves = run.graves || 0;
  for (const i of run.seen) if (G.map.rooms[i]) G.map.rooms[i].seen = true;
  // where to stand: the saved spot, unless it is inside a trap room that has not been beaten (then the start)
  let pos = { ...G.map.start };
  if (!fresh && run.pos) { const rm = roomAt(G.map, run.pos.x, run.pos.z, -1); if (!rm || rm.cleared || rm.type === 'pack' || rm.type === 'graves') pos = run.pos; }
  if (HK.on) { const dx = HK.host ? -.95 : .95; if (free(G.map, pos.x + dx * 1.5, pos.z)) pos = { x: pos.x + dx, z: pos.z }; }   // side by side, not in each other's boots
  G.P = { x: pos.x, z: pos.z, hp: fresh || run.hp == null ? st.hp : Math.min(run.hp, st.hp), mana: fresh || run.mana == null ? st.mana : run.mana, face: 0, ph: 0, mv: 0, at: 0, inv: 0, fl: 0, cds: {}, atk: {}, sel: 0, dash: null, ward: null, skin: 0, recall: 0, hitRoom: 0, slow: 0, dry: 0, burn: null, cyc: null, mend: null, rage: 0, stepT: 0 }; G.fk = 0; G.five = 1; G.storm = null; if (st.uniq.hartstine) G.P.ward = { n: 1, t: 9999, reflect: false, rune: 'wind' };
  // the stair is open from the start; the way home appears once the boss is down
  const last = G.map.rooms.find(r => r.type === 'stair' || r.type === 'boss'); if (last && (last.cleared || last.type === 'stair')) G.stair = { x: last.cx, z: last.cz, home: last.type === 'boss' && lastFloor(), next: last.type === 'boss' && lastFloor() ? roadsFrom(run.region) : [] };
  // chests: always one in the treasure room, and a plain one in one or two other rooms
  const cr = rng(run.seed * 7 + run.floor * 131), packs = G.map.rooms.filter(r => r.type === 'pack');
  for (const rm of G.map.rooms) if (rm.type === 'treasure') G.chests.push({ x: rm.cx, z: rm.cz, open: 0, rich: 1, room: rm.i });
  for (let k = 0; k < 1 + (cr() < .5 ? 1 : 0) && packs.length; k++) { const rm = packs.splice(Math.floor(cr() * packs.length), 1)[0]; G.chests.push({ x: rm.cx + (cr() - .5) * 4, z: rm.cz + (cr() - .5) * 4, open: 0, rich: 0, room: rm.i }); }
  G.chests = G.chests.filter(c => !run.chests.includes(run.floor + ':' + c.room));
  // make this region's figures now, not in the middle of a fight
  { const want = new Set([reg.spawner, floorBoss(), ...reg.named]); for (const m of run.horde ? reg.mix : [mixOf()]) for (const [k] of m) want.add(k); for (const k of [...want]) if (FOES[k].summons) want.add(FOES[k].summons); for (const k of BRINGS[floorBoss()] || []) want.add(k); RD.readyFoes([...want]); }
  HK.room = -1; if (HK.f) { HK.f.seen = 0; HK.f.x = pos.x; HK.f.z = pos.z; } if (!guest()) populate(); run.drankFloor = 0;
  G.fam = S.char.equip.familiar ? { x: pos.x + 1, z: pos.z, t: 0, kind: S.char.equip.familiar.fam.kind, col: FAMILIARS[S.char.equip.familiar.fam.kind].col } : null;
  G.ally = run.partner && PARTNERS[run.partner] ? { id: run.partner, hp: 1, down: 0, x: pos.x - 1.2, z: pos.z + .6, t: 1.5, face: 0, mv: 0, ph: 0, at: 0, mend: 8, orbs: [], said: {} } : null; if (G.ally) { if (fresh && run.floor === 1) ev('ally', { text: PARTNERS[run.partner].name + ': ' + PARTNERS[run.partner].say.go }); }
  G.on = true; G.t = 0; ev('floor');
}

// The dead already in the barrows: sleeping packs, and graves that raise more. Rooms whose dead are all down stay empty.
function populate() {
  const run = S.run, reg = REGIONS[run.region], T = 1 + .2 * (run.tier - 1), pr = rng(run.seed * 3 + run.floor * 17 + run.cleared.length);
  const pick = () => pickMix(pr);
  for (const rm of G.map.rooms) {
    if (rm.cleared && (rm.type === 'pack' || rm.type === 'graves') && run.cleared.includes(rm.i)) continue;
    if (rm.type === 'pack' || rm.type === 'graves') rm.cleared = false;
    if (rm.type === 'pack') { const n = 1 + (pr() < .55 ? 1 : 0); for (let p = 0; p < n; p++) { const s0 = spotIn(G.map, rm, pr, G.P.x, G.P.z, 4), size = Math.round((4 + pr() * 4) * T);
        for (let k = 0; k < size;) { const t = pick(), n = GROUP[t] || 1; for (let j = 0; j < n && k < size + 1; j++, k++) spawn(t, s0.x + (pr() - .5) * 3, s0.z + (pr() - .5) * 3, { room: rm.i, rise: 0, elite: !GROUP[t] && pr() < .03 + .02 * run.tier }); } } }
    if (rm.type === 'graves') { for (let g = 0; g < 2; g++) { const s0 = spotIn(G.map, rm, pr, rm.cx, rm.cz, 3); spawn(reg.spawner, s0.x, s0.z, { room: rm.i, rise: 0 }); }
      for (let k = 0; k < 3; k++) { const s0 = spotIn(G.map, rm, pr, G.P.x, G.P.z, 4); spawn(pick(), s0.x, s0.z, { room: rm.i, rise: 0 }); } }
  }
}
function wake(e) { if (e.aggro) return; e.aggro = 1; if (e.room != null) for (const o of G.foes) if (o.room === e.room && !o.dead) o.aggro = 1; }
function roomDone(i) { const rm = S.run && G.on && G.map.rooms[i]; if (!rm || rm.cleared) return; if (G.foes.some(e => !e.dead && e.room === i)) return; rm.cleared = true; S.run.cleared.push(i); save(); }
// pick which attack fires
export function selectAttack(i) { const b = build(); if (!b || !G.P || !b.attack.length) return; G.P.sel = ((i % b.attack.length) + b.attack.length) % b.attack.length; ev('select'); }
export const manaCost = id => { const sp = SPELLS[id] || COMBOS[id]; return sp.mana * (1 + .15 * (rankOf(id) - 1)) * (1 - ((G.st && G.st.thrift) || 0)); };

// ---- the build: what the wizard can cast
export const build = () => S.char.build;
export function newBuild() { S.char.build = { attack: [], def: [], ranks: {}, ups: {} }; return S.char.build; }
const isCombo = id => !!COMBOS[id];
const rankOf = id => { const b = build(); if (isCombo(id)) { const p = COMBOS[id].parts; return (rankOf(p[0]) + rankOf(p[1])) / 2; } return b.ranks[id] || 1; };
const owned = id => { const b = build(); return b.attack.includes(id) || b.def.includes(id) || b.attack.some(c => isCombo(c) && COMBOS[c].parts.includes(id)) || b.def.some(c => isCombo(c) && COMBOS[c].parts.includes(id)); };
const runesOfBuild = () => { const set = new Set(); const b = build(); for (const id of [...b.attack, ...b.def]) { const sp = SPELLS[id] || COMBOS[id]; (sp.runes || [sp.rune]).forEach(r => set.add(r)); } return set; };
const shelved = k => !!S.meta.shelved[k];

// gear that strengthens a rune also brings it up more often
const lean = (T, r) => 1 + Math.min(1.5, ((T && T[r]) || 0) / 40);
// the opening offer: one attack from three, one defence from three
export function startOffers(type) {
  const pool = Object.keys(SPELLS).filter(id => SPELLS[id].type === type && spellKnown(id));
  let open = pool.filter(id => !shelved(id)); if (open.length < Math.min(3, pool.length)) open = pool;
  const T = stats().tilt; return weightedPick(open, 3, id => (1 + .3 * (mastery(SPELLS[id].rune) - 1)) * lean(T, SPELLS[id].rune));
}
export function takeStart(id) { const b = build() || newBuild(), sp = SPELLS[id]; (sp.type === 'p' ? b.attack : b.def).push(id); b.ranks[id] = startRank(sp.rune); G.st = stats(); save(); }
function weightedPick(list, n, wf) { const out = [], L = list.slice(); while (out.length < n && L.length) { let t = 0; for (const x of L) t += wf(x); let r = R0() * t, i = 0; for (; i < L.length - 1; i++) if ((r -= wf(L[i])) <= 0) break; out.push(L.splice(i, 1)[0]); } return out; }

// level-up offers: new spells, rank-ups, combinations, upgrades
export function levelOffers() {
  const b = build(), st = G.st || stats(), run = S.run, C = [];
  const ban = k => run.banned.includes(k);
  for (const id in SPELLS) { const sp = SPELLS[id]; if (!spellKnown(id) || shelved(id) || ban('s:' + id)) continue;
    if (!owned(id)) { if ((sp.type === 'p' ? b.attack.length < st.aslots : b.def.length < st.dslots)) C.push({ k: 's:' + id, kind: 'spell', id, w: 1.2 + .3 * (mastery(sp.rune) - 1) }); }
    else if ((b.ranks[id] || 1) < 5) C.push({ k: 'r:' + id, kind: 'rank', id, w: 1.4 + .2 * (mastery(sp.rune) - 1) }); }
  for (const id in COMBOS) { const co = COMBOS[id], list = co.type === 'p' ? b.attack : b.def; if (!comboKnown(id) || ban('c:' + id)) continue; if (co.parts.every(p => list.includes(p))) C.push({ k: 'c:' + id, kind: 'combo', id, w: 2.2 }); }
  const runes = runesOfBuild();
  for (const id in UPGRADES) { const u = UPGRADES[id]; if (!upKnown(id) || shelved('u:' + id) || ban('u:' + id) || (b.ups[id] || 0) >= u.max || (u.need && !runes.has(u.need))) continue; C.push({ k: 'u:' + id, kind: 'up', id, w: 1 }); }
  for (const x of C) { const r = x.kind === 'up' ? UPGRADES[x.id].need : (SPELLS[x.id] || COMBOS[x.id]).rune; if (r) x.w *= lean(st.tilt, r); }
  return weightedPick(C, offerCount() + (st.lucky || 0) + (st.uniq.lastpage ? 1 : 0), x => x.w);
}
export function takeOffer(o) {
  const b = build();
  if (o.kind === 'spell') { const sp = SPELLS[o.id]; (sp.type === 'p' ? b.attack : b.def).push(o.id); b.ranks[o.id] = startRank(sp.rune); }
  else if (o.kind === 'rank') b.ranks[o.id] = Math.min(5, (b.ranks[o.id] || 1) + 1);
  else if (o.kind === 'combo') { const co = COMBOS[o.id], list = co.type === 'p' ? b.attack : b.def; const i = list.indexOf(co.parts[0]); list.splice(i, 1, o.id); list.splice(list.indexOf(co.parts[1]), 1); }
  else if (o.kind === 'up') b.ups[o.id] = (b.ups[o.id] || 0) + 1;
  const old = G.st; G.st = stats(); if (G.P) { G.P.hp += Math.max(0, G.st.hp - old.hp); G.P.mana = Math.min(G.st.mana, G.P.mana); }
  S.run.picks.shift(); save();
}
export function offerText(o) {
  if (o.kind === 'spell') { const sp = SPELLS[o.id]; return { name: sp.name, icon: sp.icon, rune: sp.rune, tag: (sp.type === 'p' ? 'New attack' : 'New defence') + ' · ' + RUNES[sp.rune].name, desc: sp.desc }; }
  if (o.kind === 'rank') { const sp = SPELLS[o.id], n = (build().ranks[o.id] || 1) + 1; return { name: sp.name + ' ' + roman(n), icon: sp.icon, rune: sp.rune, tag: 'Rank ' + n, desc: '+25% damage.' + (n === 3 ? ' ' + sp.r3 : n === 5 ? ' ' + sp.r5 : '') }; }
  if (o.kind === 'combo') { const co = COMBOS[o.id]; return { name: co.name, icon: co.icon, rune: co.rune, tag: 'Combine ' + co.parts.map(p => SPELLS[p].name).join(' + '), desc: co.desc + ' Frees a slot.' }; }
  const u = UPGRADES[o.id], n = (build().ups[o.id] || 0) + 1; return { name: u.name + (u.max > 1 ? ' ' + roman(n) : ''), icon: u.icon, rune: u.need || null, tag: 'Upgrade', desc: u.desc };
}
export const roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI'][Math.round(n)] || n;

// ---- player actions
export function defend(i) {
  const b = build(), P = G.P; if (!b || !P || P.hp <= 0) return; const id = b.def[i]; if (!id) return;
  if ((P.cds[id] || 0) > 0) return;
  const st = G.st, sp = SPELLS[id] || COMBOS[id], r = rankOf(id); if (st.setx.firstwright) { for (const k in P.atk) P.atk[k] = 0; P.haste = 4; } const base = sp.cd * (id === 'guststep' && r >= 3 ? .8 : 1) * (id === 'firering' && st.uniq.lantern ? .6 : 1);
  if (id !== 'guststep' && id !== 'blazingdash' && id !== 'earthsplitter') strike(id); P.cds[id] = base * (1 - st.cdr / 100); P.cdMax = P.cdMax || {}; P.cdMax[id] = P.cds[id]; P.recall = 0; sfx('defend', sp.rune, id); if (HK.on) HK.say({ k: 'fx', rune: sp.rune, r: (sp.gen && sp.gen.rad) || { firering: 3.5, quake: 4 }[id] || 1.5, act: moveOf(id, sp) });
  const area = 1 + st.area / 100;
  if (sp.gen) { genDefend(id, sp, r, area); return; }
  if (id === 'firering') { const rad = 3.5 * area * (r >= 3 ? 1.3 : 1); nova(P.x, P.z, rad, dmgOf('firering'), 'flame', { kb: 6, burn: dmgOf('firering') * .3 * (st.uniq.lantern ? 1.6 : 1) }); if (r >= 5) G.hz.push({ x: P.x, z: P.z, r: rad * .7, t: 3, dps: dmgOf('firering') * .5, rune: 'flame', col: '#ff7a2a' }); }
  else if (id === 'guststep' || id === 'blazingdash') dash(id, r);
  else if (id === 'windward') P.ward = { n: 3 + (r >= 3 ? 1 : 0), t: 6, reflect: r >= 5, rune: 'wind' };
  else if (id === 'flamewall') { const a = P.face, w = (r >= 5 ? 1.6 : 1.05) * area, t = (r >= 3 ? 6 : 4) * st.linger; for (let k = -3; k <= 3; k++) { const ox = Math.sin(a) * 3 + Math.cos(a) * k * w * 1.1, oz = Math.cos(a) * 3 - Math.sin(a) * k * w * 1.1; G.hz.push({ x: P.x + ox, z: P.z + oz, r: w, t, dps: dmgOf('flamewall') * 2, rune: 'flame', col: '#ff8a3a', wall: 1 }); } }
  else if (id === 'stoneskin') { P.skinRune = 'stone'; P.skin = r >= 3 ? 7 : 5; P.thorns = r >= 5; P.hp = Math.min(st.hp, P.hp + st.hp * .1); burst(P.x, P.z, '#c8a06a', 14); }
  else if (id === 'cyclone') P.cyc = { t: r >= 5 ? 9 : 6, n: r >= 3 ? 4 : 3, d: dmgOf('cyclone'), rune: 'wind', col: '#c8fff0', hits: new Map() };
  else if (id === 'bloodstorm') P.cyc = { t: 6, n: 4, d: dmgOf('bloodstorm'), rune: 'blood', col: '#ff4a5a', drain: .1, hits: new Map() };
  else if (id === 'quake') nova(P.x, P.z, 4 * area * (r >= 3 ? 1.25 : 1), dmgOf('quake'), 'stone', { stun: r >= 5 ? 2 : 1.2 });
  else if (id === 'earthsplitter') dash(id, r);
  else if (id === 'bloodpact') { const cost = st.hp * .15; P.hp = Math.max(1, P.hp - cost); P.mana = Math.min(st.mana, P.mana + (r >= 3 ? 80 : 60)); if (r >= 5) P.rage = 4; burst(P.x, P.z, '#d0303a', 16); }
  else if (id === 'crimson') P.mend = { t: 5, per: st.hp * (r >= 3 ? .35 : .25) / 5, touch: r >= 5 };
  else if (id === 'gravity' || id === 'collapse') { const L = 6; G.wells.push({ x: P.x + Math.sin(P.face) * L, z: P.z + Math.cos(P.face) * L, r: 5 * area, t: 3, pull: r >= 3 || id === 'collapse' ? 7 : 4.5, dps: dmgOf(id === 'collapse' ? 'gravity' : id), burst: id === 'collapse' ? dmgOf('collapse') : r >= 5 ? dmgOf('gravity') * 4 : 0, rune: id === 'collapse' ? 'flame' : 'star' }); }
  else if (id === 'timeslip') { const R2 = (r >= 5 ? 14 : 9) * area, T2 = r >= 3 ? 6 : 4; for (const e of G.foes) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < R2) e.slowT = e.boss ? T2 * .5 : T2; for (const sh of G.shots) if (sh.enemy && Math.hypot(sh.x - P.x, sh.z - P.z) < R2) { sh.vx *= .4; sh.vz *= .4; sh.life *= 2.5; } G.parts.push({ ring: 1, x: P.x, z: P.z, r: .3, R: R2, t: .6, T: .6, col: '#b9a6ff' }); }
  ev('cast', { id });
}
function dash(id, r) {
  const P = G.P, a = P.mv > .1 ? P.moveA : P.face; P.dash = { a, t: .2, spd: 28 * (G.st.uniq.galeweave ? 1.5 : 1), id, r, trail: 0 }; P.inv = Math.max(P.inv, .3); if (G.st.uniq.stormstep) { const x = P.x, z = P.z; later(.18, () => { G.bolts.push({ x, z, t: .28, s: R0() * 99 }); nova(x, z, 2.6, 22 * runeMult(G.st, 'storm'), 'storm', { stun: .6 }); sfx('thunder'); }); }
}
export function startRecall() { if (G.P && !G.P.recall) G.P.recall = 2.5; }
export function descend() {
  const run = S.run; if (!G.stair) return; if (guest() && !G.stair.home && !G.told) { HK.say({ k: 'down' }); return; }
  if (G.stair.home) { if (!run.drankFloor) { run.potionless = 1; run.dryBy[run.region] = 1; } return home('finish'); }
  if (!run.drankFloor) { run.potionless = 1; run.dryBy[run.region] = 1; }
  run.floor++; run.maxFloor = Math.max(run.maxFloor, run.floor); run.cleared = []; run.pos = null; run.hp = G.P.hp; run.mana = G.P.mana; if (hosting()) HK.say({ k: 'floor', floor: run.floor, region: run.region, seed: run.seed }); enterFloor(false); save();
}
// Finishing a region and pressing on into the next: the guild still takes its 10%, from the purse (anything short goes on your debt).
export function pressOn(to, shared) {
  const run = S.run; if (guest() && !shared) { HK.say({ k: 'on', to }); return; } if (!shared) if (!G.stair || !G.stair.home || !(G.stair.next || []).includes(to)) return;
  const fee = Math.ceil(carried().total * feeOf('finish')), paid = Math.min(run.purse, fee); run.purse -= paid; S.meta.debt += fee - paid;
  S.meta.cleared[run.region] = Math.max(S.meta.cleared[run.region] || 0, run.tier); run.fin[run.region] = Math.max(run.fin[run.region] || 0, run.tier); addGuildXP(30); if (run.region === 'duhrmarrow' && !S.meta.gone) S.meta.stranger = 1;
  if (!run.drankFloor) { run.potionless = 1; run.dryBy[run.region] = 1; }
  const nx = REGIONS[to]; run.region = to; run.regionName = nx.name; run.floor = 1; run.maxFloor = 1; run.cleared = []; run.seen = []; run.chests = []; run.pos = null; run.pressed = 1;
  run.seed = shared || (Math.random() * 1e9) | 0; run.hp = G.P.hp; run.mana = G.P.mana; if (hosting()) HK.say({ k: 'floor', press: 1, floor: 1, region: to, seed: run.seed }); enterFloor(false); save(); ev('pressed', { fee, name: nx.name });
}
export function usePotion(k) {
  const P = G.P, p = S.char.potions, st = G.st; if (!P || P.hp <= 0 || !p || !p[k]) return;
  if (k === 'hp') { if (P.hp >= st.hp) return; P.hp = Math.min(st.hp, P.hp + st.hp * .4); burst(P.x, P.z, '#ff6a6a', 14); }
  else { if (P.mana >= st.mana) return; P.mana = Math.min(st.mana, P.mana + 60); burst(P.x, P.z, '#7ad8ff', 14); }
  p[k]--; S.run.drankFloor = 1; ev('potion', { k }); sfx('potion');
}
function home(kind, cause) { if (!G.on) return; HK.end(kind); G.on = false; S.run.pos = null; const sum = comeHome(kind, cause); save(); ev('home', { sum }); }

// ---- damage
const COMBO_K = { firestorm: .55, starfall: .5, sandstorm: .45, bloodstorm: .7, earthsplitter: .9, collapse: .9 };
function dmgOf(id) { const sp = SPELLS[id] || COMBOS[id], st = G.st, P = G.P;
  const extra = (P && P.rage > 0 ? 1.3 : 1) * (st.uniq.pauper && S.run && S.run.purse < 20 ? 1.3 : 1) * (st.uniq.midas && S.run ? 1 + Math.min(.4, Math.floor(S.run.purse / 50) * .05) : 1) * (G.half ? .5 : 1) * (G.five || 1) * (st.uniq.fullcount ? 1 + Math.min(.45, Math.floor((G.fk || 0) / 10) * .03) : 1);
  if (isCombo(id)) { const p = sp.parts; return (dmgOf(p[0]) + dmgOf(p[1])) * (sp.k || COMBO_K[id] || .8) / (G.half ? .5 : 1) * (G.half ? .5 : 1); }
  return (sp.dmg || 0) * rankMult(rankOf(id)) * runeMult(st, sp.rune) * extra; }
const PLAIN = { uniq: {}, cold: 0, dot: 1, dotT: 1 };
function hit(e, d, rune, o = {}) {
  if (e.dead || e.rise > 0 || e.hidden) return; if (G.gh) return; if (G.st.uniq.undertow && !o.quiet && !o.foe) o = { ...o, kb: -2.6, fx: G.P.x, fz: G.P.z }; if (!e.aggro) wake(e); if (e.aff === 'shielded') d *= .6; if (e.boss && e.guard) d *= .5; const st0 = o.net ? PLAIN : G.st; if (e.slowT > 0 && st0.cold) d *= 1 + st0.cold;
  if (guest()) { HK.out.push([e.nid, Math.round(d * 10) / 10, rune, o.kb || 0, (o.burn || 0) * st0.dot, o.stun || 0, (o.bleed || 0) * st0.dot, o.slowT || 0, o.crush || 0, o.fx != null ? [Math.round(o.fx * 10) / 10, Math.round(o.fz * 10) / 10] : 0, o.quiet ? 1 : 0]); e.mine = G.t + .3; d = Math.min(d, Math.max(0, e.hp - e.max * .004)); }
  e.hp -= d; e.fl = Math.max(e.fl, .12 * Math.min(1, .3 + d / e.max * 3)); if (!o.net) S.run.dmgBy[rune] = (S.run.dmgBy[rune] || 0) + d;
  // a floating number, merged with this foe's last one if it is still fresh
  if (d >= .5) { const n = e.num; if (n && n.t < .18) n.v += d; else { e.num = { x: e.x, z: e.z, y: e.tall + .25 + (e.y > 0 ? e.y : 0), v: d, t: 0, col: RUNES[rune] ? RUNES[rune].glow : '#fff', dx: (R0() - .5) * .6 }; G.nums.push(e.num); } }
  if (!o.quiet) { sfx('hit', rune); VFX.impact(e.x, (e.y > 0 ? e.y : 0) + Math.min(1.5, e.tall * .5), e.z, rune, d > 30 ? 1 : 0); }
  if (!o.foe) { const st = G.st, P = G.P; if (st.uniq.bloodglass && P.hp > 0) P.hp = Math.min(st.hp, P.hp + d * .02); if (o.drain && P.hp > 0) P.hp = Math.min(st.hp, P.hp + d * o.drain); }
  if (guest()) { if (o.mint && R0() < o.mint) drop('gold', e, 1); return; }
  if (o.bleed) e.bleed = { dps: Math.max(o.bleed * st0.dot, e.bleed ? e.bleed.dps : 0), t: 4 * st0.dotT, r: rune };
  if (o.kb && !e.boss) { const a = Math.atan2(e.x - (o.fx ?? G.P.x), e.z - (o.fz ?? G.P.z)), k = o.kb / (e.named ? 3 : 1); e.kbx = Math.sin(a) * k; e.kbz = Math.cos(a) * k; }
  if (o.burn) e.burn = { dps: Math.max(o.burn * st0.dot, e.burn ? e.burn.dps : 0), t: 3 * st0.dotT };
  if (o.stun && !e.boss) e.stun = Math.max(e.stun || 0, o.stun * (e.named ? .4 : 1) * (G.st.uniq.stonecutter ? 1.5 : 1));
  if (e.hp > 0 && !e.boss) { const lim = Math.max(o.crush || 0, st0.uniq.finalclause ? .1 : 0) * (e.named ? .5 : 1); if (lim && e.hp < e.max * lim) { e.hp = 0; burst(e.x, e.z, '#ff5a7a', 14, 1); } }
  if (o.mint && R0() < o.mint) drop('gold', e, 1);
  if (e.hp <= 0) { if (o.zone) S.run.zoneKills = (S.run.zoneKills || 0) + 1; if (o.quiet) S.run.dotKills = (S.run.dotKills || 0) + 1; kill(e, rune, o.sp || CUR); if (o.coin) drop('gold', e, 2); }
}
// from one foe to the next nearest, and on
function chain(from, n, d, rune, o = {}) { const seen = new Set([from]); let cur = from; for (let j = 0; j < n; j++) { let nb = null, bd = 5.5; for (const e of G.foes) { if (e.dead || seen.has(e) || e.rise > 0 || e.hidden) continue; const q = Math.hypot(e.x - cur.x, e.z - cur.z); if (q < bd) { bd = q; nb = e; } } if (!nb) return; seen.add(nb); G.parts.push({ zap: 1, x: cur.x, z: cur.z, x2: nb.x, z2: nb.z, t: .16, T: .16, col: RUNES[rune].col }); hit(nb, d, rune, o); cur = nb; } }
function later(t, f) { G.later.push({ t, f }); }
// does something at (x, z) with radius r touch foe e? Long foes (the wyrm) are a chain of parts.
function touches(e, x, z, r) { if (e.parts) { for (const p of e.parts) if (p.y > -.2 && p.y < 3 && Math.hypot(p.x - x, p.z - z) < p.r + r) return true; return false; } return Math.hypot(e.x - x, e.z - z) < e.r + r; }
function nova(x, z, rad, d, rune, o = {}) { VFX.blast(x, z, rad, rune); if (G.gh) return; for (const e of G.foes) if (touches(e, x, z, rad)) hit(e, d, rune, { ...o, fx: x, fz: z }); G.parts.push({ ring: 1, x, z, r: .3, R: rad, t: .35, T: .35, col: RUNES[rune].col }); G.shake = Math.max(G.shake, .25); }
function burst(x, z, col, n = 8, y = .8) { for (let i = 0; i < n; i++) { const a = R0() * 6.28, s = 2 + R0() * 4; G.parts.push({ x, y, z, vx: Math.sin(a) * s, vy: 2 + R0() * 3, vz: Math.cos(a) * s, t: .5, T: .5, col, s: .1 + R0() * .08 }); } }
function kill(e, rune, sp) {
  if (!guest() && e.type === 'founder' && (e.lives ?? 2) > 0) { e.lives = (e.lives ?? 2) - 1; e.hp = e.max * (e.lives ? .75 : .6); e.act = { k: 'rewound', t: 1.6 }; e.cd = 0; ev('bossPhase', { name: FOES.founder.name }); G.shake = 1; burst(e.x, e.z, '#5affd8', 40, 2); for (const s of G.shots) if (s.enemy) s.life = 0; return; }
  if (hosting()) HK.say({ k: 'dead', id: e.nid, r: rune }); e.dead = 1; const E0 = e; if (HK.on && Math.hypot(e.x - G.P.x, e.z - G.P.z) > 11) e = { ...e, x: G.P.x, z: G.P.z, far: 1 };   // your share finds you, wherever it was earned
  if (e.boss) runeFind(1, e); else if (e.named) runeFind(.25, e); const run = S.run, T = TIER(run.tier), st = G.st, F = FOES[e.type];
  run.kills++; run.killsBy[rune] = (run.killsBy[rune] || 0) + 1; run.slain[e.type] = (run.slain[e.type] || 0) + 1; if (COMBOS[sp]) run.comboKills = (run.comboKills || 0) + 1;
  if (!S.meta.seen[e.type]) run.firstKills.push(e.type); S.meta.seen[e.type] = (S.meta.seen[e.type] || 0) + 1;
  if (st.killHeal) G.P.hp = Math.min(st.hp, G.P.hp + st.killHeal);
  if (rune === 'flame') { if (st.killMana) G.P.mana = Math.min(st.mana, G.P.mana + st.killMana); if (st.uniq.emberheart && !e.boss) setTimeout(() => { if (G.on && S.run) nova(e.x, e.z, 2, 15, 'flame'); }, 0); }
  burst(e.x, e.z, e.elite ? '#ffd27a' : '#d8ccb0', e.boss ? 30 : e.named ? 14 : 4);
  // the body breaks apart
  { const e = E0; VFX.death(e.x, e.z, e.boss ? 2.5 : e.named ? 1.5 : Math.min(1.2, e.scale), rune, F.gib || '#c8c0a8'); RD.fell(e, rune); }
  const gib = F.gib || '#c8c0a8', nC = e.boss ? 14 : e.named ? 8 : 3; for (let i = 0; i < nC; i++) { const a = R0() * 6.28, sp = 1.5 + R0() * 4; G.parts.push({ chunk: 1, x: e.x, y: .6 + R0() * (e.boss ? 2 : .8), z: e.z, vx: Math.sin(a) * sp, vy: 2 + R0() * 4, vz: Math.cos(a) * sp, t: 1.4, T: 1.4, col: i % 3 ? gib : '#3a3028', s: (e.boss ? .3 : .16) * (.6 + R0() * .8), rx: R0() * 6, ry: R0() * 6 }); }
  G.parts.push({ stain: 1, x: e.x, z: e.z, r: e.r * (e.boss ? 2.5 : 1.6), t: 4, T: 4, col: '#1a1410' });
  sfx(e.boss ? 'bossdie' : 'kill', F.gib);
  const xp = F.xp * (e.elite ? 4 : 1) * (1 + .2 * (run.tier - 1)) * (e.kid ? .5 : 1); for (let i = 0; i < Math.min(6, Math.ceil(xp / 3)); i++) drop('xp', e, xp / Math.min(6, Math.ceil(xp / 3)));
  const g = e.kid ? 0 : Math.floor((F.gold[0] + R0() * (F.gold[1] - F.gold[0])) * T.gold * (1 + st.gold / 100) * (e.elite ? 2 : 1) + R0()); if (g > 0) for (let i = 0; i < Math.min(8, g); i++) drop('gold', e, g / Math.min(8, g));
  const boost = T.loot + (e.elite ? .6 : 0) + (e.named ? 1 : 0) + (e.boss ? 1.6 : 0);
  if (e.boss) { for (let i = 0; i < 2 + (e.type === 'stag' ? 1 : 0); i++) drop('item', e, 0, genItem(R0, run.tier, boost)); drop('tablet', e); if (!S.meta.disc.eggOnce || R0() < .3) { S.meta.disc.eggOnce = 1; drop('egg', e); }
    if (e.type === 'stag') run.stagKilled = 1; else if (e.type === 'wyrm') run.wyrmKilled = 1; else if (e.type === 'colossus') run.colossusKilled = 1; else if (e.type === 'choir') run.choirKilled = 1; else if (e.type === 'archivist') run.archivistKilled = 1; else if (e.type === 'oldoak' || e.type === 'leviathan' || e.type === 'firstcounter') ; else if (e.type === 'founder') { run.founderKilled = 1; ev('ally', { text: 'The mark cracks from top to bottom. This time nothing puts him back.' }); } else run.bossKilled = 1; G.bossDead = 1; G.boss = null; bossDown(e); }
  else if (e.named) { run.named++; drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < .5) drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < .35) drop('tablet', e); }
  else if (e.elite) { if (R0() < .25) drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < (st.uniq.lastpage ? .2 : .1)) drop('tablet', e); }
  else if (!e.kid && R0() < .012 * (1 + T.loot)) drop('item', e, 0, genItem(R0, run.tier, boost));
  if (e.aff === 'vengeful') for (let i = 0; i < 8; i++) eshot(e.x, e.z, i / 8 * 6.28, 5, 8 * T.dmg, '#b9a6ff');
  if (F.spines) for (let i = 0; i < 6; i++) eshot(e.x, e.z, i / 6 * 6.283 + R0(), 6, e.dmg * .5, '#ff9aff', .22); G.fk = (G.fk || 0) + 1;
  if (F.spawner) { run.graves++; run.gravesBy[run.region] = (run.gravesBy[run.region] || 0) + 1; for (const c of G.foes) if (c.parent === E0) c.parent = null; }
  if (R0() < (e.boss ? 1 : e.named ? .4 : F.spawner ? .15 : .03) * (st.uniq.lastacorn ? 3 : 1) * (run.region === 'vale' ? 1.6 : 1)) drop('heal', e);
  if (e.room != null) setTimeout(() => roomDone(e.room), 0);
}
function bossDown(e) {
  if (e.type === 'boss' && !S.meta.disc.stone) discover('stone');
  if (e.type === 'stag' && !S.meta.disc.blood) discover('blood');
  G.shake = 1; for (let i = 0; i < 4; i++) burst(e.x + (R0() - .5) * 3, e.z + (R0() - .5) * 3, '#ffd34d', 20, 1.5);
  ev('bossDown');
}
function drop(kind, e, v = 0, it = null) { const a = R0() * 6.28, s = kind === 'item' || kind === 'tablet' || kind === 'egg' ? 1.2 + R0() : .4 + R0() * 1.4; G.drops.push({ kind, x: e.x + Math.sin(a) * s * .3, z: e.z + Math.cos(a) * s * .3, vx: Math.sin(a) * s * 2, vz: Math.cos(a) * s * 2, v, it, t: 0, pull: 0 }); }

// ---- spells that fire on their own while you aim
const SHOT = { firebolt: '#ff8a3a', ember: '#ffb347', galeblade: '#c8fff0', shard: '#d8b47a', crescent: '#ffb347', firestorm: '#ff9a3a', squall: '#e8fff8', boulder: '#a88a5a', leech: '#d0303a',
  hemorrhage: '#ff4a5a', starshard: '#d8ccff', lance: '#fff4c8', magmashard: '#ff6a2a', sandstorm: '#d8c08a', boilingblood: '#ff5a3a', starwind: '#d8ccff', bloodlance: '#ff6a8a' };
// a meteor: lands where you aimed after a moment
function meteor(x, z, d, rad, o = {}) { G.met.push({ sp: CUR, gh: G.gh ? 1 : 0, x, z, t: o.delay || .6, T: o.delay || .6, d, r: rad, rune: o.rune || 'flame', burn: o.burn ?? d * .3, ground: o.ground, col: o.col || '#ff7a2a', stun: o.stun, mint: o.mint, slowT: o.slowT }); }
// the far runes: one routine reads each spell's shape and casts it
const dimCol = (c, k = .4) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const genOf = (sp, r) => ({ ...sp.gen, ...(r >= 3 ? sp.gen.r3 : null), ...(r >= 5 ? sp.gen.r5 : null) });
function genAttack(id, a, k = 1) { const P = G.P, st = G.st, sp = SPELLS[id] || COMBOS[id], r = rankOf(id), area = 1 + st.area / 100, D = dmgOf(id) * k, x = P.x + Math.sin(a) * .6, z = P.z + Math.cos(a) * .6, g = genOf(sp, r), col = RUNES[sp.rune].col;
  if (g.echo && k === 1 && !G.gh) for (let i = 1; i <= g.echo; i++) later(.24 * i, () => { if (G.P.hp > 0) { CUR = id; try { genAttack(id, a, .62 / i ** .3); } finally { CUR = null; } } });
  if (g.kind === 'zone') { const d = g.dist || 6, zx = P.x + Math.sin(a) * d, zz = P.z + Math.cos(a) * d; G.hz.push({ sp: CUR, gh: G.gh ? 1 : 0, x: zx, z: zz, r: g.rad * area, t: g.t * st.linger, dps: D * (g.mul || 1), rune: sp.rune, col, slowT: g.slowT, drain: g.drain, mint: g.mint, strike: g.strike }); VFX.blast(zx, zz, g.rad * area * .7, sp.rune); return; }
  if (g.kind === 'nova') { nova(P.x + Math.sin(a) * (g.dist || 0), P.z + Math.cos(a) * (g.dist || 0), g.rad * area, D, sp.rune, { kb: g.kb, stun: g.stun }); return; }
  if (g.kind === 'fall') { const d = g.dist || 6; for (let i = 0; i < g.n + (g.n > 1 ? st.proj : 0); i++) { const q = R0() * 6.283, rr = i ? Math.sqrt(R0()) * g.spread * area : 0; meteor(P.x + Math.sin(a) * d + Math.sin(q) * rr, P.z + Math.cos(a) * d + Math.cos(q) * rr, D, g.rad * area, { delay: .42 + i * .17, rune: sp.rune, col, burn: D * (g.burn || 0), stun: g.stun, mint: g.mint, slowT: g.slowT }); } return; }
  const n = (g.n || 1) + (g.noProj ? 0 : st.proj);
  for (let i = 0; i < n; i++) { const b = g.ring ? a + i / n * 6.283 : a + (i - (n - 1) / 2) * (g.gap || .14); shot({ x, z, vx: Math.sin(b) * g.sp, vz: Math.cos(b) * g.sp, r: (g.r || .3) * (g.wide ? area : 1), dmg: D, rune: sp.rune, pierce: (g.pierce || 0) + st.pierce, life: g.life || 1, life0: g.life || 1, col, size: g.size || .3, kb: g.kb, stun: g.stun, slowT: g.slowT, home: g.home, drain: g.drain, bleed: g.bleed ? D * g.bleed : 0, boom: g.boom ? g.boom * area : 0, streak: g.streak, chain: g.chain, back: g.back, mint: g.mint, crush: g.crush, split: g.split, wake: g.wake ? { ...g.wake, rad: g.wake.rad * area, d: D * g.wake.mul, n: 0 } : null, ry: b }); } }
function genDefend(id, sp, r, area) { const P = G.P, st = G.st, g = genOf(sp, r), col = RUNES[sp.rune].col, D = dmgOf(id) || 0;
  if (g.rad) nova(P.x, P.z, g.rad * area, D, sp.rune, { kb: g.kb, stun: g.stun });
  if (g.ward) P.ward = { n: g.ward, t: g.t || 6, reflect: !!g.reflect, rune: sp.rune };
  if (g.skin) { P.skinRune = sp.rune; P.skin = g.skin; P.thorns = !!g.thorns; }
  if (g.rewind && P.hH && P.hH.length) P.hp = Math.max(P.hp, Math.min(st.hp, P.hH[0]));
  if (g.heal) P.hp = Math.min(st.hp, P.hp + st.hp * g.heal);
  if (g.hpCost) P.hp = Math.max(1, P.hp - st.hp * g.hpCost);
  if (g.mana) P.mana = Math.min(st.mana, P.mana + g.mana);
  if (g.cyc) P.cyc = { t: g.t || 6, n: g.cyc, d: D, rune: sp.rune, col, drain: g.drain, hits: new Map() };
  if (g.zone) G.hz.push({ x: P.x, z: P.z, r: g.zone * area, t: (g.t || 4) * st.linger, dps: D || dmgOf('firebolt') * .5 || 6, rune: sp.rune, col });
  if (g.cool) for (const k in P.atk) P.atk[k] = 0;
  if (g.dash) dash('guststep', r);
  burst(P.x, P.z, col, 16); }
// a rune tablet: the far runes are found, not taught. One from every boss out there, and now and then one from a chest or a named foe
function runeFind(ch, at) { const rs = (regionOf().runes || []).filter(r => !S.meta.research[r]); if (!rs.length || R0() > ch) return; const r = rs[(R0() * rs.length) | 0], m = S.meta; m.disc[r] = 1; m.research[r] = 1; m.mastery[r] = m.mastery[r] || { xp: 0, lvl: 1 };
  burst(at.x, at.z, RUNES[r].col, 30, 1.5); sfx('level'); ev('ally', { text: 'A rune tablet. ' + RUNES[r].name + ' is yours now. The guild will want to hear about it.' }); save(); }
let CUR = null;   // the spell being cast, so that what it throws knows what it is
function shot(o) { const s = { life: 1, hits: new Set(), pierce: 0, sp: CUR, gh: G.gh ? 1 : 0, ...o }, T = G.gh ? null : G.tip; if (T && CUR && !o.spiral && !G.half) s.tp = [T[0] - s.x, T[1] - .9, T[2] - s.z]; G.shots.push(s); }
// the wizard's move for each spell; far runes go by the shape of the spell
const MOVE = { firebolt: 'attack', ember: 'sweep', galeblade: 'sweep', shard: 'heave', meteor: 'lift', squall: 'gust', boulder: 'heave', leech: 'siphon', hemorrhage: 'siphon', starshard: 'spark', lance: 'snap', crescent: 'sweep', firestorm: 'whirl', magmashard: 'heave', sandstorm: 'gust', boilingblood: 'siphon', starfall: 'lift', starwind: 'sweep', bloodlance: 'snap', shout: 'gust', refrain: 'spark', cogsaw: 'heave', cointoss: 'sweep', stasis: 'ball', glacier: 'ball', blot: 'ball',
  firering: 'stamp', windward: 'ward', flamewall: 'gather', stoneskin: 'ward', cyclone: 'whirl', quake: 'stamp', bloodpact: 'pray', crimson: 'pray', gravity: 'gather', timeslip: 'crown', bloodstorm: 'whirl', collapse: 'gather' };
const moveOf = (id, sp) => MOVE[id] || (sp.gen ? (sp.type === 'p' ? (sp.gen.kind ? 'lift' : (sp.gen.n || 1) >= 3 ? 'sweep' : sp.gen.streak ? 'snap' : sp.gen.home ? 'spark' : 'attack') : sp.gen.rad ? 'stamp' : sp.gen.ward || sp.gen.skin ? 'ward' : sp.gen.cyc ? 'whirl' : sp.gen.zone ? 'gather' : 'crown') : 'attack');
function strike(id) { const P = G.P, sp = SPELLS[id] || COMBOS[id]; if (sp.gen && sp.gen.dash) return; P.cast = { act: moveOf(id, sp), t: 0, re: !!P.cast }; }
function castAttack(id, a) { if (HK.on && !G.gh && !G.half) HK.say({ k: 'cast', id, a: Math.round(a * 100) / 100 }); CUR = id; if (!G.half) strike(id); try { castIt(id, a); } finally { CUR = null; } }
function castIt(id, a) {
  if ((SPELLS[id] || COMBOS[id]).gen) return genAttack(id, a);
  const P = G.P, st = G.st, r = rankOf(id), pierce = st.pierce, area = 1 + st.area / 100, D = dmgOf(id), x = P.x + Math.sin(a) * .6, z = P.z + Math.cos(a) * .6, slow = st.uniq.bogiron ? .8 : 1;
  const spread = (n, gap, f) => { for (let i = 0; i < n; i++) f(a + (i - (n - 1) / 2) * gap); };
  if (id === 'firebolt') spread(1 + st.proj, .16, b => shot({ x, z, vx: Math.sin(b) * 15 * slow, vz: Math.cos(b) * 15 * slow, r: .3, dmg: D, rune: 'flame', pierce, burn: D * (r >= 3 ? .5 : .3), boom: r >= 5 ? 1.7 * area : 0, life: 1.1, col: SHOT.firebolt, size: .3 }));
  else if (id === 'ember') { const n = 5 + (r >= 3 ? 2 : 0) + st.proj * 2; spread(n, .9 / n * area, b => shot({ x, z, vx: Math.sin(b) * 12, vz: Math.cos(b) * 12, r: .25, dmg: D, rune: 'flame', pierce, burn: r >= 5 ? D * .4 : 0, life: .42 * area, col: SHOT.ember, size: .2 })); }
  else if (id === 'galeblade') { const w = (r >= 5 ? 1 : .55) * area, pairs = st.uniq.whistle ? 2 : 1; spread(1 + st.proj, .2, b => { for (let k = 0; k < pairs; k++) { const off = (k - (pairs - 1) / 2) * .7; shot({ x: x + Math.cos(b) * off, z: z - Math.sin(b) * off, vx: Math.sin(b) * 17 * slow, vz: Math.cos(b) * 17 * slow, r: w, dmg: D, rune: 'wind', pierce: 2 + (r >= 3 ? 1 : 0) + pierce, kb: 4, burn: st.searing ? D * .35 : 0, life: .8, col: SHOT.galeblade, cres: 1, size: w * 1.5, ry: b }); } }); }
  else if (id === 'shard') spread(1 + st.proj, .2, b => shot({ x, z, vx: Math.sin(b) * 10 * slow, vz: Math.cos(b) * 10 * slow, r: .38, dmg: D, rune: 'stone', pierce, stun: r >= 3 ? 1 : .6, split: r >= 5, life: 1.3, col: SHOT.shard, size: .36 }));
  else if (id === 'crescent') spread(1 + Math.floor(st.proj / 2), .25, b => shot({ x, z, vx: Math.sin(b) * 15, vz: Math.cos(b) * 15, r: 1.1 * area, dmg: D, rune: 'flame', pierce: 99, kb: 2, burn: D * .4, life: .9, col: SHOT.crescent, cres: 1, size: 1.7 * area, ry: b }));
  else if (id === 'firestorm') { const n = 8 + st.proj * 2; for (let i = 0; i < n; i++) shot({ x: P.x, z: P.z, spiral: { cx: P.x, cz: P.z, a: a + i / n * 6.28, t: 0, sp: 5.5 * area }, vx: 0, vz: 0, r: .4, dmg: D, rune: 'flame', pierce: 3 + pierce, burn: D * .4, life: 1.4, col: SHOT.firestorm, size: .3 }); }
  else if (id === 'meteor') { const L = 6.5; meteor(P.x + Math.sin(a) * L, P.z + Math.cos(a) * L, D, 2.4 * area * (r >= 3 ? 1.3 : 1), { ground: r >= 5 }); }
  else if (id === 'squall') { const n = r >= 5 ? 7 : 5; spread(n + st.proj, .12, b => shot({ x, z, vx: Math.sin(b + (R0() - .5) * .12) * 20, vz: Math.cos(b + (R0() - .5) * .12) * 20, r: .25, dmg: D, rune: 'wind', pierce: 1 + (r >= 3 ? 1 : 0) + pierce, kb: 1.5, burn: st.searing ? D * .35 : 0, life: .55, col: SHOT.squall, size: .16 })); }
  else if (id === 'boulder') spread(1 + st.proj, .3, b => shot({ x, z, vx: Math.sin(b) * 7, vz: Math.cos(b) * 7, r: (r >= 3 ? .85 : .65) * area, dmg: D, rune: 'stone', pierce: 99, kb: 5, stun: .3, life: 2.2, col: SHOT.boulder, size: (r >= 3 ? .8 : .6) * area, crumble: r >= 5, rehit: .5 }));
  else if (id === 'leech') spread(1 + st.proj, .16, b => shot({ x, z, vx: Math.sin(b) * 16, vz: Math.cos(b) * 16, r: .3, dmg: D, rune: 'blood', pierce: (r >= 5 ? 1 : 0) + pierce, drain: r >= 3 ? .12 : .08, life: 1.1, col: SHOT.leech, size: .28 }));
  else if (id === 'hemorrhage') { const n = 3 + (r >= 3 ? 2 : 0) + st.proj; spread(n, .5 / n * 2 * area, b => shot({ x, z, vx: Math.sin(b) * 15, vz: Math.cos(b) * 15, r: .22, dmg: D, rune: 'blood', pierce, bleed: D * (r >= 5 ? .9 : .5), life: .6, col: SHOT.hemorrhage, size: .17 })); }
  else if (id === 'starshard') { const n = 3 + (r >= 3 ? 1 : 0) + (r >= 5 ? 2 : 0) + st.proj; spread(n, .35, b => shot({ x, z, vx: Math.sin(b) * 11, vz: Math.cos(b) * 11, r: .25, dmg: D, rune: 'star', pierce, home: 7, life: 1.8, col: SHOT.starshard, size: .2 })); }
  else if (id === 'lance') { const n = (r >= 5 ? 2 : 1) + st.proj; spread(n, .12, b => shot({ x, z, vx: Math.sin(b) * 30, vz: Math.cos(b) * 30, r: (r >= 3 ? .5 : .32) * area, dmg: D, rune: 'star', pierce: 99, life: .6, col: SHOT.lance, size: .28, streak: 1 })); }
  else if (id === 'magmashard') spread(1 + st.proj, .2, b => shot({ x, z, vx: Math.sin(b) * 12, vz: Math.cos(b) * 12, r: .4, dmg: D, rune: 'stone', pierce, stun: .8, burn: D * .4, boom: 1.8 * area, life: 1.3, col: SHOT.magmashard, size: .4 }));
  else if (id === 'sandstorm') shot({ x, z, vx: Math.sin(a) * 4, vz: Math.cos(a) * 4, r: 1.5 * area, dmg: D, rune: 'wind', pierce: 999, kb: 1.2, life: 3.2, col: SHOT.sandstorm, size: 1.2 * area, rehit: .3, storm: 1, cres: 0 });
  else if (id === 'boilingblood') spread(1 + st.proj, .16, b => shot({ x, z, vx: Math.sin(b) * 16, vz: Math.cos(b) * 16, r: .32, dmg: D, rune: 'blood', pierce, drain: .1, burn: D * .4, boom: 1.6 * area, life: 1.1, col: SHOT.boilingblood, size: .32 }));
  else if (id === 'starfall') { const tx = P.x + Math.sin(a) * 6.5, tz = P.z + Math.cos(a) * 6.5; for (let i = 0; i < 5 + st.proj; i++) { const q = R0() * 6.28, rr = R0() * 2.8 * area; meteor(tx + Math.sin(q) * rr, tz + Math.cos(q) * rr, D, 1.6 * area, { delay: .5 + i * .15, rune: 'star', col: '#d8ccff', burn: 0 }); } }
  else if (id === 'starwind') spread(1 + Math.floor(st.proj / 2), .25, b => shot({ x, z, vx: Math.sin(b) * 18, vz: Math.cos(b) * 18, r: 1.4 * area, dmg: D, rune: 'star', pierce: 999, kb: 6, life: .8, col: SHOT.starwind, cres: 1, size: 2.1 * area, ry: b }));
  else if (id === 'bloodlance') spread(1 + st.proj, .12, b => shot({ x, z, vx: Math.sin(b) * 30, vz: Math.cos(b) * 30, r: .4 * area, dmg: D, rune: 'blood', pierce: 99, drain: .05, life: .6, col: SHOT.bloodlance, size: .3, streak: 1 }));
  P.at = .25; ev('cast', { id }); if (!G.half) sfx('cast', (SPELLS[id] || COMBOS[id]).rune, id);
  // the Twin-Tongued Wand: a copy behind you at half damage
  if (st.uniq.twintongue && !G.half && !G.gh) { G.half = 1; try { castAttack(id, a + Math.PI); } finally { G.half = 0; } }
}
let WHO = null;   // whose turn it is, so that what they throw has a name on it
function eshot(x, z, a, spd, dmg, col = '#9affe0', size = .3) { if (guest() && !HK.net) return {}; const s = { enemy: 1, src: WHO, x, z, vx: Math.sin(a) * spd, vz: Math.cos(a) * spd, r: size, dmg, life: 4, col, size }; G.shots.push(s); return s; }

// ---- foes
function spawn(type, x, z, o = {}) {
  const F = FOES[type], T = TIER(S.run.tier), two = HK.on ? 1.55 : 1, e = { type, x, z, hp: F.hp * T.hp * two, max: F.hp * T.hp * two, spd: F.spd, dmg: F.dmg * T.dmg, r: F.r, ph: R0() * 6, at: 0, cd: 1 + R0(), fl: 0, rise: .8, kbx: 0, kbz: 0, face: 0, mv: 0, v: (R0() * 4) | 0, named: F.named, boss: F.boss, ...o };
  if (e.elite) { e.hp *= 4; e.max *= 4; e.aff = e.aff || Object.keys(ELITE_AFFIX)[(R0() * 4) | 0]; if (e.aff === 'swift') e.spd *= 1.4; }
  e.size = e.elite ? 1.22 : 1; e.ranged = F.ranged || F.caster ? 1 : 0; e.tall = RD.tall(e); e.scale = e.tall / 1.8; if (e.aggro == null) e.aggro = e.room == null ? 1 : 0;
  settle(G.map, e, e.r * .8, G.shut, G.active && within(e, G.active, 1) ? G.active : null); G.foes.push(e); return e;
}
const BUDGET = { rat: 1, bones: 2, drowned: 3, wight: 3, ghoul: 2, moth: 1, bogwight: 3, wolf: 1, hound: 2, ashwraith: 3, troll: 5, cinderwing: 2, thornling: 1,
  glassmite: 1, gspider: 2, shardwing: 2, lenswraith: 3, mirrorwright: 3, cgolem: 5, sram: 2, crow: 1, gharpy: 3, thunderling: 3, chanter: 3, rimebound: 3, cairn: 6, leaf: 1, inkling: 1, ghound: 3, scribe: 4, tome: 3, oeye: 4, sentinel: 7, debtor: 2, coinling: 1, giltmoth: 2, misrew: 4, collector: 4, sealwraith: 4, keeper: 7, lgolem: 10, seedling: 1, dawnfox: 1, puffseed: 4, bristler: 3, strider: 3, firstfolk: 4, mossback: 8, rockcrab: 2, spineback: 2, moonjelly: 4, reefeel: 3, tidesinger: 5, lureeye: 5, coralman: 10, ticker: 1, tallymark: 2, counter: 6, underworm: 4, openeye: 6, borrower: 6, hollowgiant: 12 };
function startRoom(rm) {
  const run = S.run, i = G.map.rooms.indexOf(rm), tierK = 1 + .25 * (run.tier - 1);
  G.active = rm; G.shut = new Set(rm.ring); rm.waves = []; G.P.hitRoom = 0; sfx('seal');
  if (rm.type === 'boss') { rm.bossT = 1.4; rm.budget = 0; }
  else { rm.budget = Math.round((26 + 10 * (run.floor - 1)) * tierK); if (rm.type === 'elite') { const nm = regionOf().named; rm.named = nm[(run.seed + run.floor) % nm.length]; } }
  rm.waveT = .6; ev('roomStart', { type: rm.type });
}
function spawnWave(rm) {
  const run = S.run, mix = mixOf(), P = G.P; let pts = Math.min(rm.budget, 12 + run.floor * 3 + run.tier * 2);
  if (rm.named) { const s = spotIn(G.map, rm, R0, P.x, P.z, 7); spawn(rm.named, s.x, s.z); rm.named = null; }
  while (pts > 0 && rm.budget > 0) { let tot = 0; for (const [, w] of mix) tot += w; let x = R0() * tot, t = mix[0][0]; for (const [k, w] of mix) if ((x -= w) <= 0) { t = k; break; }
    const c = BUDGET[t] || 2; pts -= c; rm.budget -= c; const s = spotIn(G.map, rm, R0, P.x, P.z, 5);
    const n = GROUP[t] || 1; for (let k = 0; k < n; k++) spawn(t, s.x + k * .8, s.z, { elite: !GROUP[t] && R0() < .035 + .02 * run.tier }); }
}
const within = (e, rm, m = 1) => e.x >= rm.x0 - m && e.x <= rm.x1 + m && e.z >= rm.z0 - m && e.z <= rm.z1 + m;
function clearRoom(rm) {
  const run = S.run, i = G.map.rooms.indexOf(rm); rm.cleared = true; G.active = null; G.shut = null; run.cleared.push(i); run.roomsCleared++;
  if (!G.P.hitRoom && rm.type !== 'start') { run.nohit = 1; run.cleanBy[run.region] = 1; }
  if (rm.type === 'boss') { G.stair = { x: rm.cx, z: rm.cz, home: lastFloor() ? 1 : 0, next: lastFloor() ? roadsFrom(run.region) : [] }; }
  else G.chests.push({ x: rm.cx, z: rm.cz, open: 0, rich: 1, room: i });
  ev('roomClear'); save();
}

// nothing solid between two spots
function inSight(x, z, x2, z2) { const n = Math.ceil(Math.hypot(x2 - x, z2 - z)); for (let i = 1; i < n; i++) if (!free(G.map, x + (x2 - x) * i / n, z + (z2 - z) * i / n)) return false; return true; }
// ---- the frame
export function update(dt, inp) {
  if (!G.on || (G.pause && !HK.on)) return; const idle = HK.on && G.pause; if (idle) { inp = STILL; if (G.P) G.P.inv = Math.max(G.P.inv, .4); } const run = S.run, P = G.P, st = G.st, map = G.map; G.t += dt;
  if (P.hp <= 0) return;
  run.clock[run.region] = (run.clock[run.region] || 0) + dt;
  if ((G.ctT = (G.ctT || 0) - dt) <= 0) { G.ctT = 1; for (const ct of S.meta.contracts) if (!AT_HOME[ct.kind] && !run.met[ct.id] && contractDone(ct, run)) { run.met[ct.id] = 1; ev('ally', { text: 'Contract met: ' + specOf(ct).text }); sfx('chest'); } }
  // movement
  const shut = G.shut; let mx = inp.mx, mz = inp.mz; const ml = Math.hypot(mx, mz);
  if (P.recall && (ml > .2)) { P.recall = 0; ev('recallCancel'); }
  if (P.dash) { const d = P.dash, s = d.spd * dt; move(map, P, Math.sin(d.a) * s, Math.cos(d.a) * s, .35, shut); d.t -= dt;
    if (d.id === 'blazingdash' && (d.trail -= dt) <= 0) { d.trail = .04; G.hz.push({ x: P.x, z: P.z, r: 1 * (1 + st.area / 100), t: 2.5, dps: dmgOf('blazingdash') * .6, rune: 'flame', col: '#ff7a2a' }); }
    if (d.t <= 0) { P.dash = null; if (d.id === 'blazingdash') nova(P.x, P.z, 3.2 * (1 + st.area / 100), dmgOf('blazingdash'), 'flame', { kb: 5, burn: dmgOf('blazingdash') * .3 }); else if (d.id === 'earthsplitter') { nova(P.x, P.z, 4.5 * (1 + st.area / 100), dmgOf('earthsplitter'), 'stone', { stun: 1.5, kb: 3 }); G.shake = .6; } else if (d.r >= 5) nova(P.x, P.z, 2.5, 6, 'wind', { kb: 7 }); } }
  else if (ml > .05) { const k = Math.min(1, ml), spd = st.move * (P.slow > 0 ? .6 : 1) * (P.recall ? 0 : 1); P.moveA = Math.atan2(mx, mz); move(map, P, mx / ml * k * spd * dt, mz / ml * k * spd * dt, .35, shut); P.mv = k; P.ph += dt * 9 * k; }
  else P.mv = 0;
  P.slow -= dt; P.inv -= dt; P.fl = Math.max(0, P.fl - dt * 4); P.at = Math.max(0, P.at - dt); if (P.skin > 0) P.skin -= dt; if (P.ward && (P.ward.t -= dt) <= 0) P.ward = null;
  for (const k in P.cds) P.cds[k] = Math.max(0, P.cds[k] - dt * (1 + 0));
  // mana: the usual trickle while you move or fight; stand still without casting for 5 seconds and it floods back
  P.rest = (P.mv > 0 || P.dash) ? 0 : (P.rest || 0) + dt; P.focus = P.rest >= (st.uniq.greatpearl ? .1 : 1) && P.mana < st.mana;
  if (P.focus) P.mana = Math.min(st.mana, P.mana + st.mana * .25 * (st.uniq.greatpearl ? 1.5 : 1) * (st.regen / 6.67) * dt);   // Rod, 2026-12-06: nothing while moving; a quarter of the pool a second once you have stood still for one
  // what is happening to the wizard: burning, mending, rage, the cyclone, burning footprints
  if (P.burn) { P.burn.t -= dt; P.hp -= P.burn.dps * dt * st.taken; if (R0() < dt * 8) G.parts.push({ x: P.x, y: 1, z: P.z, vx: 0, vy: 2, vz: 0, t: .4, T: .4, col: '#ff8a3a', s: .1 }); if (P.burn.t <= 0) P.burn = null; if (P.hp <= 0) { P.hp = .01; hurtPlayer(1, 'fire'); } }
  if (P.mend) { P.hp = Math.min(st.hp, P.hp + P.mend.per * dt); if ((P.mend.t -= dt) <= 0) P.mend = null; }
  if (P.rage > 0) P.rage -= dt;
  if (st.uniq.cinderstep && P.mv > .2 && (P.stepT -= dt) <= 0) { P.stepT = .3; G.hz.push({ x: P.x, z: P.z, r: .7, t: 2, dps: 8, rune: 'flame', col: '#ff7a2a' }); }
  if (P.cyc) { const c = P.cyc; c.t -= dt; for (let i = 0; i < c.n; i++) { const a = G.t * 4 + i / c.n * 6.28, bx = P.x + Math.sin(a) * 1.9, bz = P.z + Math.cos(a) * 1.9;
      for (const e of G.foes) { if (e.dead || e.rise > 0 || Math.hypot(e.x - bx, e.z - bz) > e.r + .6) continue; const last = c.hits.get(e) || -9; if (G.t - last < .4) continue; c.hits.set(e, G.t); hit(e, c.d, c.rune, { kb: 3, fx: P.x, fz: P.z, drain: c.drain }); } }
    if (c.t <= 0) P.cyc = null; }
  if (G.later.length) { for (const q of G.later) q.t -= dt; const go = G.later.filter(q => q.t <= 0); G.later = G.later.filter(q => q.t > 0); for (const q of go) q.f(); }
  if (P.haste > 0) P.haste -= dt; if (st.uniq.ninthbell) { P.bell = Math.max(0, (P.bell || 0) - dt); if (P.hp > 0 && P.hp < st.hp / 3 && !P.bell) { P.bell = 60; nova(P.x, P.z, 7, 1, 'echo', { stun: 3 }); sfx('defend', 'echo'); } }
  // meteors land; wells pull
  for (const m of G.met) { m.t -= dt; if (m.t <= 0 && !m.done) { m.done = 1; if (m.gh) { VFX.blast(m.x, m.z, m.r, m.rune); continue; } nova(m.x, m.z, m.r, m.d, m.rune, { sp: m.sp, burn: m.burn, kb: 3, stun: m.stun, mint: m.mint }); if (m.slowT) for (const e of G.foes) if (touches(e, m.x, m.z, m.r)) e.slowT = Math.max(e.slowT || 0, m.slowT); burst(m.x, m.z, m.col, 16, .5); G.shake = Math.max(G.shake, .35); if (m.ground) G.hz.push({ x: m.x, z: m.z, r: m.r * .7, t: 3 * st.linger, dps: m.d * .3, rune: 'flame', col: '#ff7a2a' }); } }
  G.met = G.met.filter(m => !m.done);
  for (const w of G.wells) { w.t -= dt; for (const e of G.foes) { if (e.dead || e.rise > 0 || e.boss || FOES[e.type].spawner) continue; const dx = w.x - e.x, dz = w.z - e.z, d = Math.hypot(dx, dz); if (d > w.r || d < .3) continue; move(map, e, dx / d * w.pull * dt, dz / d * w.pull * dt, e.r * .8, shut); }
    if ((w.tick = (w.tick || 0) - dt) <= 0) { w.tick = .5; for (const e of G.foes) if (!e.dead && Math.hypot(e.x - w.x, e.z - w.z) < w.r) hit(e, w.dps * .5, 'star'); }
    if (w.t <= 0 && w.burst) nova(w.x, w.z, w.r * .8, w.burst, w.rune, { burn: w.rune === 'flame' ? w.burst * .3 : 0, kb: 6 }); }
  G.wells = G.wells.filter(w => w.t > 0);
  // aim: the right stick or the mouse; auto-aim takes the nearest foe
  let aim = null; if (inp.aim) aim = inp.aimA;
  if ((S.settings.autoAim && !idle) || inp.auto) { let best = null, bd = 13; for (const e of G.foes) { if (e.dead || e.rise > 0 || e.hidden) continue; const d = dist(e, P) + (e.aggro ? 0 : 4); if (d < bd && inSight(P.x, P.z, e.x, e.z)) { bd = d; best = e; } } if (P.dry > 0 && !inp.aim) P.hold = 1; if (P.hold && (P.mana > st.mana * .6 || inp.aim)) P.hold = 0; if (best && !P.hold && (!inp.aim || inp.auto)) aim = Math.atan2(best.x - P.x, best.z - P.z); }
  if (aim != null) P.face = aim; else if (ml > .05) P.face = P.moveA;
  G.aimA = aim;
  const b = build();
  // only the selected attack fires; it costs mana every cast, and the bar refills slowly
  if (b) { for (const id of b.attack) P.atk[id] = Math.max(0, (P.atk[id] || 0) - dt); if (P.sel >= b.attack.length) P.sel = 0;
    const id = b.attack[P.sel]; P.dry = Math.max(0, P.dry - dt); if (aim == null || P.dry > 0) G.heat = Math.max(0, G.heat - dt * .25);
    if (id && aim != null && !P.recall && !P.dash && P.atk[id] <= 0) { const sp = SPELLS[id] || COMBOS[id], cost = manaCost(id);
      const freeB = st.uniq.countedboots && (P.rest || 0) >= 2, free8 = freeB || (st.uniq.starborn && (G.casts + 1) % 8 === 0); G.five = (st.uniq.fifthstroke && (G.casts + 1) % 5 === 0 ? 2 : 1) * (freeB ? 1.5 : 1);
      if (free8 || P.mana >= cost) { if (!free8) P.mana -= cost; P.rest = 0; G.casts++; G.heat = st.uniq.clockheart ? Math.min(.35, (G.heat || 0) + .035) : 0; G.calls++; P.atk[id] = sp.cd / ((1 + st.cast / 100) * (1 + G.heat) * (P.haste > 0 ? 1.25 : 1)); castAttack(id, aim); if (st.uniq.echochamber && G.calls % 5 === 0) later(.16, () => { if (P.hp > 0) castAttack(id, aim); }); if (st.setx.stormchoir && G.calls % 4 === 0) { let best = null, bd = 10; for (const e of G.foes) { if (e.dead || e.rise > 0 || e.hidden) continue; const d = dist(e, P); if (d < bd) { bd = d; best = e; } } if (best) { G.bolts.push({ x: best.x, z: best.z, t: .28, s: R0() * 99 }); nova(best.x, best.z, 1.8, 18 * runeMult(st, 'storm'), 'storm', { stun: .3 }); } } } else P.dry = .4; } }
  // recall
  if (P.recall) { P.recall -= dt; if (R0() < .5) G.parts.push({ x: P.x + (R0() - .5) * 1.4, y: 0, z: P.z + (R0() - .5) * 1.4, vx: 0, vy: 3, vz: 0, t: .7, T: .7, col: '#ffd34d', s: .08 }); if (P.recall <= 0) { P.recall = 0; return home('recall'); } }
  // rooms
  if (!G.active && !guest()) { let rm = roomAt(map, P.x, P.z, 1.6); if (HK.f && HK.f.seen && (!rm || rm.cleared)) rm = roomAt(map, HK.f.x, HK.f.z, 1.6); if (rm && !rm.cleared && (rm.type === 'trap' || rm.type === 'elite' || rm.type === 'boss')) startRoom(rm); }
  // what you have seen, for the map
  for (const rm of map.rooms) if (!rm.seen && P.x > rm.x0 - 3 && P.x < rm.x1 + 3 && P.z > rm.z0 - 3 && P.z < rm.z1 + 3) { rm.seen = true; run.seen.push(rm.i); }
  // the dead find their way to you
  if ((G.flowT -= dt) <= 0) { G.flowT = .25; flowField(map, P.x, P.z, 90, shut, HK.f && HK.f.seen ? HK.f : null); }
  const rm = G.active;
  if (rm && !guest()) {
    if (rm.type === 'boss') { if (rm.bossT > 0 && (rm.bossT -= dt) <= 0) { const bt = floorBoss(), e = spawn(bt, rm.cx, rm.z0 + 6); e.rise = 1.4; G.boss = e; ev('boss', { name: FOES[bt].name }); sfx('boss'); } }
    else { rm.waveT -= dt; let alive = 0; for (const e of G.foes) if (!e.dead && within(e, rm, 0)) alive++; rm.alive = alive; if (rm.budget > 0 && (rm.waveT <= 0 || alive <= 2)) { spawnWave(rm); rm.waveT = 9; } }
    if (rm.type === 'boss' ? (rm.bossT <= 0 && !G.foes.some(e => !e.dead && e.boss) && G.bossDead) : (rm.budget <= 0 && !rm.alive && rm.waveT < 8)) { G.foes = G.foes.filter(e => !e.dead); clearRoom(rm); }
  }
  if (guest()) HK.foes(dt); else updateFoes(dt); updateBeams(dt); updateShots(dt); updateHazards(dt); updateDrops(dt); updateFamiliar(dt); updateAlly(dt);
  // chests and the stair
  for (const c of G.chests) if (!c.open && Math.hypot(c.x - P.x, c.z - P.z) < 1.6) { c.open = 1; run.opened = (run.opened || 0) + 1; if (c.room != null) run.chests.push(run.floor + ':' + c.room); const T = TIER(run.tier); { const g = Math.round((c.rich ? 5 + R0() * 2 : 3 + R0() * 2) * T.gold * (1 + st.gold / 100)), n = Math.min(g, 6); for (let i = 0; i < n; i++) drop('gold', c, g / n); } runeFind(c.rich ? .2 : .07, c); if (c.rich || R0() < .35) drop('item', c, 0, genItem(R0, run.tier, T.loot + (c.rich ? 1 : 0))); if (c.rich && R0() < .3) drop('tablet', c); burst(c.x, c.z, '#ffd27a', 16); ev('chest'); sfx('chest'); }
  G.onStair = G.stair && Math.hypot(G.stair.x - P.x, G.stair.z - P.z) < 2;
  // particles
  for (const p of G.parts) { p.t -= dt; if (p.ring || p.stain) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= (p.chunk ? 16 : 9) * dt;
    if (p.chunk) { p.rx += dt * 8; p.ry += dt * 6; if (p.y < p.s * .5) { p.y = p.s * .5; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } } }
  for (const n of G.nums) n.t += dt; G.nums = G.nums.filter(n => n.t < .9);
  VFX.update(dt); G.dtFx = dt;
  G.parts = G.parts.filter(p => p.t > 0); if (G.parts.length > 420) G.parts.splice(0, G.parts.length - 420);
  G.shake = Math.max(0, G.shake - dt * 2.5);
  run.pos = { x: P.x, z: P.z }; run.hp = P.hp; run.mana = P.mana; if (HK.tick) HK.tick(dt);
}
function hurtPlayer(d, src, melee) {
  if (G.P.remote) { if (!(G.P.hp > 0)) return false; HK.say({ k: 'hurt', d: Math.round(d * 10) / 10, src, id: melee ? melee.nid : 0 }); return true; }
  const P = G.P, st = G.st; if (P.inv > 0 || P.dash || P.hp <= 0) return false;
  if (st.uniq.trackless && src === 'burning ground') d *= .5;
  if (P.ward) { P.ward.n--; burst(P.x, P.z, '#c8fff0', 8); if (P.ward.n <= 0) P.ward = null; return 'ward'; }
  if (st.uniq.lowtide && P.mv <= 0) d *= .67;
  d *= (1 - st.armor / 100) * (P.skin > 0 ? .5 : 1) * st.taken; P.hp -= d; sfx('hurt'); VFX.impact(P.x, 1, P.z, 'blood'); P.inv = .45; P.fl = 1; P.hitRoom = 1; G.shake = Math.max(G.shake, .35); ev('hurt');
  if (P.recall) { P.recall = 0; ev('recallCancel'); }
  if (melee && P.thorns && P.skin > 0 && melee.hp) hit(melee, 20, 'stone');
  if (melee && st.thorns && melee.hp) hit(melee, st.thorns, 'stone');
  if (melee && P.mend && P.mend.touch && melee.hp) hit(melee, 0, 'blood', { bleed: 8 });
  if (P.hp <= 0 && st.uniq.secondhour && G.second !== S.run.floor) { G.second = S.run.floor; P.hp = st.hp / 3; P.inv = 2; nova(P.x, P.z, 5, 10, 'hour', { stun: 1.5, kb: 6 }); sfx('defend', 'hour'); ev('ally', { text: 'The robe takes the moment back. It will not do it again on this floor.' }); }
  if (P.hp <= 0) { P.hp = 0; S.run.dead = src || 'something in the dark'; S.run.hp = 0; save(); burst(P.x, P.z, '#ffd34d', 30, 1); setTimeout(() => home('death', src), 1100); }
  return true;
}
function updateFoes(dt) {
  const me = G.P, pal = HK.f && HK.f.seen && HK.f.hp > 0 ? HK.f : null, map = G.map, shut = G.shut, T = TIER(S.run.tier);
  try { for (const e of G.foes) {
    const P = G.P = pal && Math.hypot(pal.x - e.x, pal.z - e.z) < Math.hypot(me.x - e.x, me.z - e.z) ? pal : me, proom = roomAt(map, P.x, P.z, -1);
    if (e.dead) continue; e.fl = Math.max(0, e.fl - dt); e.at = Math.max(0, e.at - dt * 2);
    if (e.rise > 0) { e.rise -= dt; continue; }
    if (e.burn) { const d = e.burn.dps * dt; e.burn.t -= dt; if (e.burn.t <= 0) e.burn = null; hit(e, d, 'flame', { quiet: 1 }); if (e.dead) continue; if (R0() < dt * 6) G.parts.push({ x: e.x, y: 1, z: e.z, vx: 0, vy: 2, vz: 0, t: .4, T: .4, col: '#ff8a3a', s: .1 }); }
    if (e.bleed) { const d = e.bleed.dps * dt; e.bleed.t -= dt; if (e.bleed.t <= 0) e.bleed = null; hit(e, d, 'blood', { quiet: 1 }); if (e.dead) continue; if (R0() < dt * 5) G.parts.push({ x: e.x, y: .9, z: e.z, vx: 0, vy: -1, vz: 0, t: .4, T: .4, col: '#d0303a', s: .09 }); }
    const slowK = e.slowT > 0 ? .4 : 1; if (e.slowT > 0) { e.slowT -= dt; e.cd += dt * .6; }
    if (e.kbx || e.kbz) { move(map, e, e.kbx * dt * 6, e.kbz * dt * 6, e.r * .8, shut); e.kbx *= .82; e.kbz *= .82; if (Math.abs(e.kbx) + Math.abs(e.kbz) < .05) e.kbx = e.kbz = 0; }
    // twice a second: nobody stays stuck in a wall, whatever threw them there
    if (!e.hidden && !e.st && (e.chk = (e.chk == null ? R0() * .5 : e.chk) - dt) <= 0) { e.chk = .5; settle(map, e, e.r * .8, shut, G.active && within(e, G.active, 1) ? G.active : null); }
    if (e.stun > 0) { e.stun -= dt; e.mv = 0; continue; }
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, F = FOES[e.type]; WHO = F.name;
    let want = 0; e.cd -= dt;
    // the sleeping wake when you come near, and wake their whole room
    if (!e.aggro) { if (d < 8.5 || (d < 13 && proom && proom.i === e.room)) wake(e); else { e.mv = 0; continue; } }
    // a restless grave raises the dead while you are near it
    if (F.spawner) { e.at = Math.max(0, e.at - dt); if (d < 17 && e.cd <= 0) { const kids = G.foes.filter(c => !c.dead && c.parent === e).length; e.cd = 3.4 / (1 + .15 * (S.run.tier - 1));
        if (kids < 4) { const t = pickMix(R0); const c = spawn(t, e.x + (R0() - .5) * 2, e.z + (R0() - .5) * 2, { parent: e, kid: 1, rise: .7 }); c.aggro = 1; burst(e.x, e.z, '#b48cff', 8, .4); } } continue; }
    if (e.boss) { bossAI(e, dt, d); continue; }
    if (F.ranged) { want = d > 8 ? 1 : d < 5 ? -1 : 0; if (e.cd <= 0 && d < 12) { e.cd = 2.2; e.at = 1; const sh = eshot(e.x, e.z, Math.atan2(dx, dz), F.fastbolt ? 13 : 7.5, e.dmg, F.firebolt ? '#ff7a2a' : F.slows ? '#7affc8' : F.fastbolt ? '#fff4c8' : '#9affe0');
        if (F.blinker && R0() < .4) { const a = R0() * 6.28, rr = 6 + R0() * 3, nx = P.x + Math.sin(a) * rr, nz = P.z + Math.cos(a) * rr; if (free(map, nx, nz) && free(map, nx + .5, nz) && free(map, nx - .5, nz)) { burst(e.x, e.z, '#e8dcff', 10); e.x = nx; e.z = nz; burst(e.x, e.z, '#e8dcff', 10); } } if (F.slows) sh.slows = 1; if (F.firebolt) sh.puddle = 1; } }
    else if (F.caster) { want = d > 7 ? 1 : d < 4 ? -.6 : 0; if (e.cd <= 0) { e.cd = 2.2; e.at = 1; for (let k = -1; k <= 1; k++) eshot(e.x, e.z, Math.atan2(dx, dz) + k * .3, 6, e.dmg, F.summons === 'wolf' ? '#ff7a2a' : '#b6ff3a'); if (R0() < .4 && G.foes.filter(f => !f.dead).length < 30) for (let k = 0; k < 3; k++) spawn(F.summons || 'rat', e.x + (R0() - .5) * 2, e.z + (R0() - .5) * 2); } }
    else if (F.slammer) { want = d > 2 ? 1 : 0; if (e.cd <= 0 && d < 5) { e.cd = 4; e.at = 1; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 3.4, t: .8, T: .8, col: '#ff4a3a', dmg: e.dmg * 1.3, src: F.name }); } }
    else if (F.breather && e.breath) { const b = e.breath; b.t -= dt; e.mv = 0; e.face = b.a; if (b.t <= 0) { for (let i = 0; i < 9; i++) { const q = b.a + (i - 4) * .1; eshot(e.x, e.z, q, 9, e.dmg * .45, '#ff8a3a', .3).puddle = i % 3 === 0 ? 1 : 0; } e.breath = null; } continue; }
    else if (F.breather && e.cd <= 0 && d < 9) { e.cd = 4.5; e.at = 1; e.breath = { a: Math.atan2(dx, dz), t: .6 }; G.tele.push({ cone: 1, x: e.x, z: e.z, a: e.breath.a, r: 6, t: .6, T: .6 }); continue; }
    else if (F.diver && e.dive) { const c = e.dive; c.t -= dt; move(map, e, Math.sin(c.a) * 10 * dt, Math.cos(c.a) * 10 * dt, e.r * .6, shut); e.mv = 1; e.ph += dt * 14; if (d < e.r + .6 && !c.hit) { c.hit = 1; hurtPlayer(e.dmg, F.name, e); } if (c.t <= 0) e.dive = null; e.face = c.a; continue; }
    else if (F.diver && e.cd <= 0 && d < 8 && d > 2.5) { e.cd = 3.5 + R0(); e.dive = { a: Math.atan2(dx, dz), t: .5 }; e.at = 1; continue; }
    else if (F.charger && e.charge) { const c = e.charge; c.t -= dt; if (c.t > 0 && c.go) { move(map, e, Math.sin(c.a) * 13 * dt, Math.cos(c.a) * 13 * dt, e.r * .8, shut); e.mv = 1; e.ph += dt * 14; if (d < e.r + .7 && !c.hit) { c.hit = 1; hurtPlayer(e.dmg * 1.3, F.name, e); } } else if (c.t <= 0 && !c.go) { c.go = 1; c.t = .55; } else if (c.t <= 0) e.charge = null; e.face = c.a; continue; }
    else { want = 1; if (F.charger && e.cd <= 0 && d < 10 && d > 3) { e.cd = 5; e.charge = { a: Math.atan2(dx, dz), t: .75 }; G.tele.push({ line: 1, x: e.x, z: e.z, a: e.charge.a, len: 10, w: e.r * 2, t: .75, T: .75 }); continue; } }
    // melee
    const reach = e.r + .75;
    if (!F.ranged && !F.caster && d < reach + .2) { want = 0; if (e.wind == null && e.cd <= 0) { e.wind = .35; e.at = 1; } }
    if (e.wind != null) { e.wind -= dt * slowK; if (e.wind <= 0) { e.wind = null; e.cd = 1.0; if (d < reach + .5 && hurtPlayer(e.dmg, F.name, e) === true && F.ignites) P.burn = { dps: 4 * T.dmg, t: 3 }; } }
    // steer: straight at you when close, otherwise along the paths of the floor; keep apart from each other
    let ux = dx / d, uz = dz / d; if (want > 0 && d > 3) { const a = flowDir(map, e.x, e.z); if (a != null) { ux = Math.sin(a); uz = Math.cos(a); } }
    let sx = ux * want, sz = uz * want;
    if (F.flyer) { const w = Math.sin(G.t * 3 + e.ph * 2); sx += -uz * w * .8; sz += ux * w * .8; }   // moths and wings weave as they come
    for (const o of G.foes) { if (o === e || o.dead || Math.abs(o.x - e.x) > 2 || Math.abs(o.z - e.z) > 2) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), m = e.r + o.r; if (od < m && od > .001) { sx += ox / od * (m - od) * 2; sz += oz / od * (m - od) * 2; } }
    const sl = Math.hypot(sx, sz); if (sl > .01) { const spd = e.spd * (e.wind != null ? .2 : 1) * slowK; move(map, e, sx / Math.max(1, sl) * spd * dt, sz / Math.max(1, sl) * spd * dt, e.r * .8, shut); e.mv = Math.min(1, sl); e.ph += dt * 8 * e.spd / 2.5; }
    else e.mv = 0;
    e.face = Math.atan2(dx, dz);
    if (e.aff === 'burning' && (e.trail = (e.trail || 0) - dt) <= 0) { e.trail = .5; G.hz.push({ x: e.x, z: e.z, r: .8, t: 2.5, edps: 6 * T.dmg, col: '#ff5a1a' }); }
  } } finally { G.P = me; }
  WHO = null; G.foes = G.foes.filter(e => !e.dead || false);
}
// The Barrow-Reeve: sweeps when close, throws rings of bone, raises the dead, and brings graves down on you.
function bossAI(e, dt, d) {
  const kit = FOES[e.type].kit; if (kit === 'stag') return stagAI(e, dt, d); if (kit === 'wyrm') return wyrmAI(e, dt); if (kit === 'colossus') return colossusAI(e, dt, d); if (kit === 'choir') return choirAI(e, dt, d); if (kit === 'archivist') return archivistAI(e, dt, d); if (kit === 'founder') return founderAI(e, dt, d); if (kit === 'oak') return oakAI(e, dt, d); if (kit === 'leviathan') return leviathanAI(e, dt, d); if (kit === 'counter') return counterAI(e, dt, d);
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .72 : 1;
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase'); G.shake = .8; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z);
  if (e.act) { const a = e.act; a.t -= dt; e.mv = 0;
    if (a.k === 'sweep' && a.t <= 0) { if (d < 3.6 && Math.abs(angDiff(Math.atan2(P.x - e.x, P.z - e.z), a.a)) < 1.1) hurtPlayer(e.dmg * 1.4, FOES.boss.name, e); e.act = null; e.cd = .8 * k; }
    else if (a.k === 'volley' && a.t <= 0) { const n = ph2 ? 18 : 12; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.28 + G.t, 6, e.dmg * .8, '#d8ccb0', .35); if (ph2 && !a.twice) { a.twice = 1; a.t = .5; } else { e.act = null; e.cd = 1.2 * k; } }
    else if (a.k === 'summon' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && f.type === 'bones').length; for (let i = 0; i < Math.min(4, 10 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 3); spawn('bones', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'slam' && a.t <= 0) { e.act = null; e.cd = 1.4 * k; }
    return; }
  if (e.cd > 0) { const spd = e.spd * (ph2 ? 1.25 : 1); if (d > 2.6) { move(map, e, Math.sin(e.face) * spd * dt, Math.cos(e.face) * spd * dt, e.r * .8, G.shut); e.mv = 1; e.ph += dt * 6; } else e.mv = 0; return; }
  const roll = R0();
  if (d < 3.6) { e.act = { k: 'sweep', t: .65 * k, a: e.face }; e.at = 1; G.tele.push({ cone: 1, x: e.x, z: e.z, a: e.face, r: 3.6, t: .65 * k, T: .65 * k }); }
  else if (roll < .35) { e.act = { k: 'volley', t: .7 }; e.at = 1; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 1.6, t: .7, T: .7, col: '#d8ccb0' }); }
  else if (roll < .55) { e.act = { k: 'summon', t: .9 }; e.at = 1; burst(e.x, e.z, '#b9a6ff', 20); }
  else { e.act = { k: 'slam', t: 1.0 }; const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) { const x = P.x + (i ? (R0() - .5) * 6 : 0), z = P.z + (i ? (R0() - .5) * 6 : 0); G.tele.push({ circle: 1, x, z, r: 2.2, t: 1.0, T: 1.0, col: '#ff4a3a', dmg: e.dmg * 1.5 }); } }
}
// The Cinder Stag: charges through you, rings the clearing with fire, calls its wolves, and stamps the ground into flame.
function stagAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .7 : 1, name = FOES.stag.name;
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase', { name }); G.shake = .8; }
  if (e.act) { const a = e.act; a.t -= dt;
    if (a.k === 'charge') { if (!a.go) { e.mv = 0; e.face = a.a; if (a.t <= 0) { a.go = 1; a.t = .9; } }
      else { move(map, e, Math.sin(a.a) * 16 * dt, Math.cos(a.a) * 16 * dt, e.r * .8, G.shut); e.mv = 1; e.ph += dt * 16; if (R0() < dt * 20) G.hz.push({ x: e.x, z: e.z, r: .9, t: 3, edps: 8 * TIER(S.run.tier).dmg, col: '#ff5a1a' });
        if (d < e.r + .8 && !a.hit) { a.hit = 1; hurtPlayer(e.dmg * 1.5, name, e); } if (a.t <= 0) { e.act = null; e.cd = 1.2 * k; } } return; }
    e.mv = 0;
    if (a.k === 'ring' && a.t <= 0) { const n = ph2 ? 20 : 14; for (let i = 0; i < n; i++) { const sh = eshot(e.x, e.z, i / n * 6.28 + G.t * .5, 5.5, e.dmg * .7, '#ff7a2a', .38); sh.puddle = i % 4 === 0 ? 1 : 0; } e.act = null; e.cd = 1.3 * k; }
    else if (a.k === 'call' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && f.type === 'wolf').length; for (let i = 0; i < Math.min(ph2 ? 6 : 4, 12 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 4); spawn('wolf', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'stamp' && a.t <= 0) { e.act = null; e.cd = 1.2 * k; }
    return; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z);
  if (e.cd > 0) { if (d > 4) { move(map, e, Math.sin(e.face) * e.spd * dt, Math.cos(e.face) * e.spd * dt, e.r * .8, G.shut); e.mv = 1; e.ph += dt * 7; } else e.mv = 0; return; }
  const roll = R0();
  if (roll < .38) { e.act = { k: 'charge', t: .8 * k, a: e.face }; e.at = 1; G.tele.push({ line: 1, x: e.x, z: e.z, a: e.face, len: 14, w: 2.2, t: .8 * k, T: .8 * k }); }
  else if (roll < .62) { e.act = { k: 'ring', t: .7 }; e.at = 1; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 2, t: .7, T: .7, col: '#ff7a2a' }); }
  else if (roll < .78) { e.act = { k: 'call', t: .9 }; e.at = 1; burst(e.x, e.z, '#ff7a2a', 20); }
  else { e.act = { k: 'stamp', t: 1.0 }; const n = ph2 ? 6 : 4; for (let i = 0; i < n; i++) { const x = P.x + (i ? (R0() - .5) * 7 : 0), z = P.z + (i ? (R0() - .5) * 7 : 0); G.tele.push({ circle: 1, x, z, r: 2.4, t: 1.0, T: 1.0, col: '#ff4a3a', dmg: e.dmg * 1.4, fire: 1, src: name }); } }
}
// The Prism Wyrm: swims under the sand, bursts out in a long arc and dives back in, spraying glass where it breaks the surface.
// It can only be hurt while it is above the sand. Its body is a chain of parts that follow the head.
function wyrmAI(e, dt) {
  const P = G.P, rm = G.active, ph2 = e.hp < e.max * .5, k = ph2 ? .75 : 1, T = TIER(S.run.tier);
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase', { name: FOES.wyrm.name }); }
  e.hist = e.hist || []; if (!e.st) { e.st = 'under'; e.t = 1.2; e.y = -1; }
  const clampRoom = () => { if (!rm) return; e.x = Math.max(rm.x0 + 1.5, Math.min(rm.x1 - 1.5, e.x)); e.z = Math.max(rm.z0 + 1.5, Math.min(rm.z1 - 1.5, e.z)); };
  const shards = n => { for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.28 + R0(), 6.5, e.dmg * .6, '#9ae8f0', .3); burst(e.x, e.z, '#d8c08a', 18, .3); G.shake = Math.max(G.shake, .4); };
  if (e.st === 'under') { e.hidden = 1; e.y = -1; const a = Math.atan2(P.x - e.x, P.z - e.z); e.x += Math.sin(a) * 7 * dt; e.z += Math.cos(a) * 7 * dt; clampRoom();
    if (R0() < dt * 14) G.parts.push({ x: e.x + (R0() - .5), y: .1, z: e.z + (R0() - .5), vx: 0, vy: 1.5, vz: 0, t: .5, T: .5, col: '#d8c08a', s: .14 });
    if ((e.t -= dt) <= 0) { e.st = 'rumble'; e.t = .55; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 1.8, t: .55, T: .55, col: '#d8c08a' }); } }
  else if (e.st === 'rumble') { if ((e.t -= dt) <= 0) { e.st = 'arc'; e.T = 1.9 * k; e.t = e.T; e.sx = e.x; e.sz = e.z; e.a0 = Math.atan2(P.x - e.x, P.z - e.z) + (R0() - .5) * .6; e.len = 10 + R0() * 3; e.hidden = 0; shards(ph2 ? 12 : 8); } }
  else if (e.st === 'arc') { const u = 1 - e.t / e.T; e.x = e.sx + Math.sin(e.a0) * e.len * u; e.z = e.sz + Math.cos(e.a0) * e.len * u; clampRoom(); e.y = Math.sin(Math.PI * u) * 4.2 - .3; e.face = e.a0;
    if ((e.t -= dt) <= 0) { e.st = 'under'; e.t = (1.2 + R0()) * k; shards(ph2 ? 12 : 8); if (ph2) for (let i = 0; i < 3; i++) spawn('glassmite', e.x + (R0() - .5) * 2, e.z + (R0() - .5) * 2); } }
  // the body: points left behind by the head, a part every ~1 m
  const lp = e.hist[e.hist.length - 1]; if (!lp || Math.hypot(lp.x - e.x, lp.z - e.z) > .35 || Math.abs(lp.y - e.y) > .3) { e.hist.push({ x: e.x, z: e.z, y: e.y }); if (e.hist.length > 40) e.hist.shift(); }
  e.parts = [{ x: e.x, z: e.z, y: e.y, r: 1.0 }]; for (let i = 1; i <= 9; i++) { const p = e.hist[e.hist.length - 1 - i * 3]; if (!p) break; e.parts.push({ x: p.x, z: p.z, y: p.y, r: .8 - i * .04 }); }
  for (const p of e.parts) if (p.y > -.2 && p.y < 1.6 && Math.hypot(p.x - P.x, p.z - P.z) < p.r + .4) { hurtPlayer(e.dmg * T.dmg / T.dmg, FOES.wyrm.name, null); break; }
}
// The Glass Colossus: slams the ground and throws glass outward, rains glass, sweeps the room with prism beams, and calls glassmites.
function colossusAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .7 : 1, name = FOES.colossus.name;
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase', { name }); G.shake = .8; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z);
  if (e.act) { const a = e.act; a.t -= dt; e.mv = 0;
    if (a.k === 'slam' && a.t <= 0) { const n = ph2 ? 20 : 14; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.28, 7, e.dmg * .55, '#9ae8f0', .32); e.act = null; e.cd = 1.2 * k; }
    else if (a.k === 'beams' && a.t <= 0) { const n = ph2 ? 5 : 3, a0 = R0() * 6.28; for (let i = 0; i < n; i++) G.beams.push({ x: e.x, z: e.z, a: a0 + i / n * 6.28, len: 15, w: .8, t: 2.2, spin: (ph2 ? .7 : .5) * (R0() < .5 ? 1 : -1), dmg: e.dmg * .5, warm: .8, src: name }); e.act = null; e.cd = 2.6 * k; }
    else if (a.k === 'call' && a.t <= 0) { for (let i = 0; i < (ph2 ? 6 : 4); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 4); spawn('glassmite', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'rain' && a.t <= 0) { e.act = null; e.cd = 1.2 * k; }
    return; }
  if (e.cd > 0) { if (d > 3.5) { move(map, e, Math.sin(e.face) * e.spd * dt, Math.cos(e.face) * e.spd * dt, e.r * .8, G.shut); e.mv = 1; e.ph += dt * 5; } else e.mv = 0; return; }
  const roll = R0();
  if (d < 5 || roll < .25) { e.act = { k: 'slam', t: .9 * k }; e.at = 1; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 4.2, t: .9 * k, T: .9 * k, col: '#ff4a3a', dmg: e.dmg * 1.2, src: name }); }
  else if (roll < .55) { e.act = { k: 'beams', t: .3 }; e.at = 1; }
  else if (roll < .7) { e.act = { k: 'call', t: .9 }; e.at = 1; burst(e.x, e.z, '#9ae8f0', 20); }
  else { e.act = { k: 'rain', t: 1.1 }; const n = ph2 ? 10 : 7; for (let i = 0; i < n; i++) { const x = P.x + (i ? (R0() - .5) * 8 : 0), z = P.z + (i ? (R0() - .5) * 8 : 0); G.tele.push({ circle: 1, x, z, r: 1.8, t: 1.1, T: 1.1, col: '#9ae8f0', dmg: e.dmg * 1.1, src: name }); } }
}
// The Wind-Choir: three singers under a ring of pipes. A verse is turning arms of wind; the chorus calls lightning down where you stand;
// when it draws breath it drags you in for a thunderclap, and between songs it lets the storm carry it somewhere else.
function choirAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .75 : 1, name = FOES.choir.name, C = '#5a9cf0';
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase', { name }); G.shake = .8; }
  e.face += dt * (ph2 ? 1.4 : .9); e.mv = 0;
  if (e.act) { const a = e.act; a.t -= dt;
    if (a.k === 'verse') { a.f -= dt; if (a.f <= 0) { a.f = .16; a.rot += .19 * a.dir; const arms = ph2 ? 5 : 3; for (let i = 0; i < arms; i++) eshot(e.x, e.z, a.rot + i / arms * 6.283, 6.2, e.dmg * .5, C, .3); } if (a.t <= 0) { e.act = null; e.cd = 1.4 * k; } }
    else if (a.k === 'chorus') { a.f -= dt; if (a.f <= 0 && a.n > 0) { a.f = .32 * k; a.n--; const lead = a.n % 2 ? 1.2 : 0, x = P.x + Math.sin(P.moveA || 0) * lead * (P.mv || 0) * 3 + (R0() - .5) * 1.6, z = P.z + Math.cos(P.moveA || 0) * lead * (P.mv || 0) * 3 + (R0() - .5) * 1.6; G.tele.push({ circle: 1, x, z, r: 1.7, t: .85, T: .85, col: C, dmg: e.dmg * 1.1, src: name, bolt: 1 }); } if (a.t <= 0) { e.act = null; e.cd = 1.2 * k; } }
    else if (a.k === 'breath') { const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz) || 1; if (a.t > .25 && l > 1.5) move(map, P, dx / l * 4.6 * dt, dz / l * 4.6 * dt, .35, G.shut); if (R0() < dt * 30) { const an = R0() * 6.28, r = 5 + R0() * 4; burst(e.x + Math.sin(an) * r, e.z + Math.cos(an) * r, C, 1, 1.2); }
      if (a.t <= 0) { G.shake = .6; const n = ph2 ? 24 : 16; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.283, 8, e.dmg * .5, C, .32); e.act = null; e.cd = 1.5 * k; } }
    else if (a.k === 'call' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && f.type === 'crow').length; for (let i = 0; i < Math.min(ph2 ? 7 : 5, 14 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 4); spawn('crow', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'drift') { if (a.t <= 0) { burst(e.x, e.z, C, 24, 1.5); e.x = a.x; e.z = a.z; burst(e.x, e.z, C, 24, 1.5); e.act = null; e.cd = .5; } }
    return; }
  if (e.cd > 0) { if (d > 7) { const fa = Math.atan2(P.x - e.x, P.z - e.z); move(map, e, Math.sin(fa) * e.spd * dt, Math.cos(fa) * e.spd * dt, e.r * .8, G.shut); } return; }
  const roll = R0(); e.at = 1; e.songs = (e.songs || 0) + 1;
  if (ph2 && e.songs % 3 === 0) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 6); e.act = { k: 'drift', t: .6, x: s.x, z: s.z }; G.tele.push({ circle: 1, x: s.x, z: s.z, r: 2, t: .6, T: .6, col: C }); }
  else if (roll < .32) { e.act = { k: 'verse', t: ph2 ? 3.4 : 2.8, f: .5, rot: R0() * 6.28, dir: R0() < .5 ? 1 : -1 }; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 2.2, t: .5, T: .5, col: C }); }
  else if (roll < .6) { e.act = { k: 'chorus', t: ph2 ? 3.4 : 2.6, f: .3, n: ph2 ? 9 : 6 }; }
  else if (roll < .84) { e.act = { k: 'breath', t: 1.9 * k }; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 4.6, t: 1.9 * k, T: 1.9 * k, col: '#ff4a3a', dmg: e.dmg * 1.5, src: name }); }
  else { e.act = { k: 'call', t: .9 }; burst(e.x, e.z, C, 20); }
}
// The Last Archivist: he shelves (walls of pages cross the room with one gap), redacts (the floor is struck out in a pattern, then the other half),
// silences (a mark that follows you and eats your mana), and sends his library after you. Past half, the shelves come from two sides.
function archivistAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .75 : 1, name = FOES.archivist.name, C = '#c8862a', V = '#b48cff';
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase', { name }); G.shake = .8; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z); e.mv = 0;
  const wall = (ang) => { const gap = (R0() - .5) * 9, px = Math.cos(ang), pz = -Math.sin(ang), ox = P.x - Math.sin(ang) * 11, oz = P.z - Math.cos(ang) * 11; for (let i = -9; i <= 9; i++) { const u = i * .95; if (Math.abs(u - gap) < 1.7) continue; const s = eshot(ox + px * u, oz + pz * u, ang, 5.2, e.dmg * .6, C, .34); s.life = 5; } };
  if (e.act) { const a = e.act; a.t -= dt;
    if (a.k === 'shelve') { a.f -= dt; if (a.f <= 0 && a.n > 0) { a.n--; a.f = 1.25 * k; wall(a.a); if (ph2) wall(a.a + 1.5708); a.a += Math.PI; } if (a.t <= 0) { e.act = null; e.cd = 1.5 * k; } }
    else if (a.k === 'redact') { if (!a.two && a.t <= 1.1) { a.two = 1; for (const [x, z] of a.b) G.tele.push({ circle: 1, x, z, r: 1.9, t: 1.0, T: 1.0, col: '#ff4a3a', dmg: e.dmg * 1.2, src: name }); } if (a.t <= 0) { e.act = null; e.cd = 1.3 * k; } }
    else if (a.k === 'silence') { a.f -= dt; if (a.f <= 0 && a.n > 0) { a.n--; a.f = .7; G.tele.push({ circle: 1, x: P.x, z: P.z, r: 1.8, t: .9, T: .9, col: '#5ab8ff', dmg: e.dmg * .5, src: name, drain: 30 }); } if (a.t <= 0) { e.act = null; e.cd = 1.2 * k; } }
    else if (a.k === 'call' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && (f.type === 'leaf' || f.type === 'tome')).length; for (let i = 0; i < Math.min(ph2 ? 6 : 4, 12 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 4); spawn(i % 3 === 2 ? 'tome' : 'leaf', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    return; }
  if (e.cd > 0) { if (d > 8) move(map, e, Math.sin(e.face) * e.spd * dt, Math.cos(e.face) * e.spd * dt, e.r * .8, G.shut); else if (d < 4) move(map, e, -Math.sin(e.face) * e.spd * dt, -Math.cos(e.face) * e.spd * dt, e.r * .8, G.shut); return; }
  const roll = R0(); e.at = 1;
  if (roll < .34) { e.act = { k: 'shelve', t: ph2 ? 4.2 : 3.6, f: .3, n: 3, a: R0() * 6.283 }; burst(e.x, e.z, C, 16, 2); }
  else if (roll < .62) { const A = [], B = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) ((i + j) & 1 ? B : A).push([P.x + i * 3.1, P.z + j * 3.1]); e.act = { k: 'redact', t: 2.3, b: B }; for (const [x, z] of A) G.tele.push({ circle: 1, x, z, r: 1.9, t: 1.1, T: 1.1, col: '#ff4a3a', dmg: e.dmg * 1.2, src: name }); }
  else if (roll < .82) { e.act = { k: 'silence', t: ph2 ? 3.4 : 2.4, f: .2, n: ph2 ? 4 : 3 }; burst(e.x, e.z, '#5ab8ff', 16, 2); }
  else { e.act = { k: 'call', t: .9 }; burst(e.x, e.z, V, 20); }
}
// The Founder: he does not leave his chair. He charges fees (fans of coin), calls in the debt (the ground you just walked is rewound and bursts),
// sends collectors, and forecloses (a ring that closes on him). Kill him and the mark puts him back, twice, faster each time.
function founderAI(e, dt, d) {
  const P = G.P, map = G.map, lives = e.lives ?? 2, k = [.6, .8, 1][lives], name = FOES.founder.name, C = '#c8862a', Tl = '#5affd8';
  e.face = Math.atan2(P.x - e.x, P.z - e.z); e.mv = 0;
  const tr = e.trail = e.trail || []; e.trT = (e.trT || 0) - dt; if (e.trT <= 0) { e.trT = .2; tr.push({ x: P.x, z: P.z }); if (tr.length > 22) tr.shift(); }
  if (e.act) { const a = e.act; a.t -= dt;
    if (a.k === 'rewound') { if (a.t <= 0) { const n = 20 + (2 - lives) * 6; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.283, 6.5, e.dmg * .5, Tl, .32); e.act = null; e.cd = .8; } }
    else if (a.k === 'fee') { a.f -= dt; if (a.f <= 0 && a.n > 0) { a.n--; a.f = .45 * k; const w = 5 + (2 - lives); for (let i = 0; i < w; i++) eshot(e.x, e.z, e.face + (i - (w - 1) / 2) * .16, 8.5, e.dmg * .55, C, .3); } if (a.t <= 0) { e.act = null; e.cd = 1.3 * k; } }
    else if (a.k === 'debt') { if (a.t <= 0) { e.act = null; e.cd = 1.2 * k; } }
    else if (a.k === 'collect' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && !f.boss).length; for (let i = 0; i < Math.min(3 + (2 - lives), 10 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 5); spawn(i === 0 ? 'collector' : 'coinling', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'foreclose') { const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz) || 1; if (a.t > .3 && l > 4.6) move(map, P, dx / l * 3.4 * dt, dz / l * 3.4 * dt, .35, G.shut); if (a.t <= 0) { G.shake = .6; e.act = null; e.cd = 1.4 * k; } }
    return; }
  if (e.cd > 0) return;
  const roll = R0(); e.at = 1;
  if (roll < .34) e.act = { k: 'fee', t: 2.2 * k + .6, f: .4, n: 3 + (2 - lives) };
  else if (roll < .62 && tr.length > 12) { e.act = { k: 'debt', t: 2.4 }; const st = Math.max(1, Math.floor(tr.length / (6 + (2 - lives) * 2))); for (let i = 0, j = 0; i < tr.length; i += st, j++) { const q = tr[i]; G.tele.push({ circle: 1, x: q.x, z: q.z, r: 1.6, t: .9 + j * .2, T: .9 + j * .2, col: Tl, dmg: e.dmg * 1.1, src: name }); } }
  else if (roll < .8) { e.act = { k: 'foreclose', t: 2.0 * k + .4 }; const T = 2.0 * k + .4; for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283; G.tele.push({ circle: 1, x: e.x + Math.sin(an) * 7.5, z: e.z + Math.cos(an) * 7.5, r: 2.6, t: T, T, col: '#ff4a3a', dmg: e.dmg * 1.3, src: name }); } G.tele.push({ circle: 1, x: e.x, z: e.z, r: 3.2, t: T, T, col: '#ff4a3a', dmg: e.dmg * 1.3, src: name }); }
  else { e.act = { k: 'collect', t: .9 }; burst(e.x, e.z, C, 20, 2); }
}
// prism beams: a short warning, then they sweep
// a line of water with one gap in it
function wave(x, z, a, spd, dmg, src) { const gap = (R0() - .5) * 9; for (let o = -10; o <= 10; o += .95) { if (Math.abs(o - gap) < 1.75) continue; const X = x + Math.cos(a) * o, Z = z - Math.sin(a) * o; if (!free(G.map, X, Z)) continue; const s = eshot(X, Z, a, spd, dmg, '#5ad0ff', .42); s.life = 5; s.src = src; s.wave = 1; } sfx('defend', 'frost'); }
// it counts whatever is standing still once. Anything that moves it has to count again
function tick(t, dmg, src) { G.tele.push({ circle: 1, x: G.P.x, z: G.P.z, r: 1.7, t, T: t, col: '#ffd86a', dmg, src, still: 1, follow: 1 }); sfx('cast', 'hour'); }
const phase2 = (e, at) => { if (!e.ph2 && e.hp < e.max * at) { e.ph2 = 1; ev('bossPhase', { name: FOES[e.type].name }); G.shake = .5; } return e.ph2; };
// The Oldest Tree: it does not hurry. Roots run along the ground at you, acorns fall and come up as seedlings, and its leaves come off in spirals.
function oakAI(e, dt, d) {
  const P = G.P, ph2 = phase2(e, .5), k = ph2 ? .74 : 1, name = FOES.oldoak.name; e.mv = 0;
  if (e.act) { const a = e.act; a.t -= dt; if (a.k === 'shed') { a.f -= dt; if (a.f <= 0) { a.f = .10; a.a += .40; const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) eshot(e.x, e.z, a.a + i / n * 6.283, 5.2, e.dmg * .38, '#ffd86a', .28); } }
    if (a.t <= 0) { if (a.k === 'acorns') for (const q of a.s) if (G.foes.filter(f => !f.dead).length < 14) spawn('seedling', q[0], q[1], { rise: .7 }); e.act = null; e.cd = 1.0 * k; } return; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z);
  if (e.cd > 0) { if (d > 3.4) { move(G.map, e, Math.sin(e.face) * e.spd * dt, Math.cos(e.face) * e.spd * dt, 1.1, G.shut); e.mv = 1; } return; }
  const roll = R0(); e.at = 1;
  if (d < 4.8 && roll < .5) { e.act = { k: 'slam', t: .95 * k }; G.tele.push({ circle: 1, x: e.x + Math.sin(e.face) * 2.2, z: e.z + Math.cos(e.face) * 2.2, r: 3.5, t: .95 * k, T: .95 * k, col: '#ff6a3a', dmg: e.dmg * 1.15, src: name }); }
  else if (roll < .66) { const m = ph2 ? 2 : 1; e.act = { k: 'roots', t: 1.35 * k }; for (let j = -m; j <= m; j++) for (let i = 1; i <= 8; i++) { const a = e.face + j * .40, r = 1.2 + i * 1.75, x = e.x + Math.sin(a) * r, z = e.z + Math.cos(a) * r; if (free(G.map, x, z)) G.tele.push({ circle: 1, x, z, r: 1.1, t: .5 + i * .10, T: .5 + i * .10, col: '#9ad04a', dmg: e.dmg * .75, src: 'a root', snare: 1 }); } }
  else if (roll < .84) { const s = [], n = ph2 ? 10 : 7; for (let i = 0; i < n; i++) { const q = R0() * 6.283, r = i ? 1.5 + R0() * 5 : 0, x = P.x + Math.sin(q) * r, z = P.z + Math.cos(q) * r; if (!free(G.map, x, z)) continue; G.tele.push({ circle: 1, x, z, r: 1.35, t: 1.0 + i * .10, T: 1.0 + i * .10, col: '#ffb04a', dmg: e.dmg * .7, src: 'an acorn' }); if (i % 3 === 0) s.push([x, z]); } e.act = { k: 'acorns', t: 1.5, s }; }
  else e.act = { k: 'shed', t: ph2 ? 3.2 : 2.4, f: 0, a: R0() * 6 };
}
// The Leviathan: it comes up through the ground, does one or two things, goes under, and comes up somewhere closer. The sea follows it.
function leviathanAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = phase2(e, .5), k = ph2 ? .74 : 1, name = FOES.leviathan.name, B = '#5ad0ff'; e.mv = 0; e.sink = e.sink || 0;
  if (e.act) { const a = e.act; a.t -= dt;
    if (a.k === 'dive') { if (!a.up) { e.sink = Math.min(1, e.sink + dt * 1.7); a.t = 9; if (e.sink >= 1) { e.hidden = 1; a.up = 1; const q = R0() * 6.283, r = 1 + R0() * 2.4; let x = P.x + Math.sin(q) * r, z = P.z + Math.cos(q) * r; if (!free(map, x, z) || (G.active && !within({ x, z }, G.active))) { x = P.x; z = P.z; } a.x = x; a.z = z; a.t = a.T = 1.15 * k + .35; G.tele.push({ circle: 1, x, z, r: 3.2, t: a.T, T: a.T, col: B, dmg: e.dmg * 1.2, src: name }); } }
      else if (a.t <= 0) { e.x = a.x; e.z = a.z; e.hidden = 0; e.act = { k: 'rise', t: .5 }; G.shake = .8; burst(e.x, e.z, B, 40, 1.5); const n = ph2 ? 18 : 12; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.283, 6, e.dmg * .4, B, .32); } }
    else if (a.k === 'rise') { e.sink = Math.max(0, e.sink - dt * 2.8); if (a.t <= 0) { e.sink = 0; e.act = null; e.cd = .7 * k; } }
    else if (a.k === 'breath') { const u = 1 - a.t / a.T, q = a.a + (-.85 + 1.7 * u) * a.s; e.face = q; if ((a.f -= dt) <= 0) { a.f = .06; eshot(e.x + Math.sin(q), e.z + Math.cos(q), q, 11, e.dmg * .42, B, .36); } if (a.t <= 0) { e.act = null; e.cd = .8 * k; } }
    else if (a.k === 'waves') { if ((a.f -= dt) <= 0 && a.n > 0) { a.n--; a.f = 1.25 * k; wave(e.x, e.z, Math.atan2(P.x - e.x, P.z - e.z), ph2 ? 6.4 : 5.4, e.dmg * .5, name); } if (a.t <= 0) { e.act = null; e.cd = .9 * k; } }
    else if (a.t <= 0) { const n = G.foes.filter(f => !f.dead && !f.boss).length; for (let i = 0; i < Math.min(ph2 ? 5 : 4, 10 - n); i++) { const s = spotIn(map, G.active || map.rooms[0], R0, P.x, P.z, 4); spawn(i % 2 ? 'rockcrab' : 'reefeel', s.x, s.z); } e.act = null; e.cd = .9 * k; }
    return; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z); if (e.cd > 0) return; e.n = (e.n || 0) + 1; e.at = 1; const roll = R0();
  if (e.n % 3 === 0 || d > 11) e.act = { k: 'dive', t: 9 };
  else if (roll < .42) { const T = 1.7 * k; e.act = { k: 'breath', t: T, T, f: .45, a: e.face, s: R0() < .5 ? 1 : -1 }; G.tele.push({ cone: 1, x: e.x, z: e.z, a: e.face, r: 7, t: .45, T: .45 }); }
  else if (roll < .8) { const n = ph2 ? 4 : 3; e.act = { k: 'waves', t: n * 1.25 * k + .2, f: .3, n }; }
  else e.act = { k: 'call', t: .8 };
}
// The First Counter: it stamps, sweeps a light about, writes its mark on the ground in five strokes, and counts. When it counts, hold still.
function counterAI(e, dt, d) {
  const P = G.P, ph2 = phase2(e, .5), k = ph2 ? .76 : 1, name = FOES.firstcounter.name, C = '#ffd86a'; e.mv = 0;
  if (e.act) { const a = e.act; a.t -= dt; if (a.k === 'count') { if ((a.f -= dt) <= 0 && a.n > 0) { a.n--; a.f = 1.0 * k; tick(.92 * k, e.dmg * .75, name); } } if (a.t <= 0) { if (a.k === 'call') { const n = G.foes.filter(f => !f.dead && !f.boss).length; for (let i = 0; i < Math.min(5, 11 - n); i++) { const s = spotIn(G.map, G.active || G.map.rooms[0], R0, P.x, P.z, 5); spawn(i < 3 ? 'ticker' : 'tallymark', s.x, s.z); } } e.act = null; e.cd = .95 * k; } return; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z); if (e.cd > 0) { if (d > 5) { move(G.map, e, Math.sin(e.face) * e.spd * dt, Math.cos(e.face) * e.spd * dt, 1.3, G.shut); e.mv = 1; } return; }
  e.n = (e.n || 0) + 1; e.at = 1; const roll = R0();
  if (e.n % 4 === 0) { const n = ph2 ? 4 : 3; e.act = { k: 'count', t: n * 1.0 * k + .3, f: .1, n }; if (!e.said) { e.said = 1; ev('ally', { text: 'It is counting. Hold still each time the ring closes.' }); } }
  else if (roll < .34) { e.act = { k: 'stamp', t: 1.3 * k }; for (let i = 0; i < (ph2 ? 5 : 3); i++) { const r = i * 1.5 * (P.mv || 0), a = P.moveA || 0; G.tele.push({ circle: 1, x: P.x + Math.sin(a) * r + (R0() - .5) * i, z: P.z + Math.cos(a) * r + (R0() - .5) * i, r: 2.2, t: .7 * k + i * .22, T: .7 * k + i * .22, col: '#ff8a3a', dmg: e.dmg, src: name }); } }
  else if (roll < .64) { const th = R0() * 6.283, cx = P.x, cz = P.z, row = (o, a, len, t0) => { for (let q = -len; q <= len; q += 1.55) { const x = cx + Math.cos(th) * o + Math.sin(a) * q, z = cz - Math.sin(th) * o + Math.cos(a) * q; if (free(G.map, x, z)) G.tele.push({ circle: 1, x, z, r: .92, t: t0, T: t0, col: '#ff7a3a', dmg: e.dmg * .8, src: 'a stroke of the tally' }); } }; for (let i = 0; i < 4; i++) row((i - 1.5) * 3.1, th, 7, (.8 + i * .26) * k); row(0, th + 1.02, 8, 2.15 * k); e.act = { k: 'strokes', t: 2.4 * k }; }
  else if (roll < .86) { const sp = (R0() < .5 ? 1 : -1) * (ph2 ? .95 : .75), n = ph2 ? 2 : 1; for (let i = 0; i < n; i++) G.beams.push({ x: e.x, z: e.z, a: e.face + 1.1 * -Math.sign(sp) + i * Math.PI, spin: sp, len: 17, w: .7, t: 3.4, warm: .8, dmg: e.dmg * .55, src: name }); e.act = { k: 'beams', t: 4.1 }; }
  else e.act = { k: 'call', t: .8 };
}
function updateBeams(dt) {
  const P = G.P; for (const b of G.beams) { if (b.warm > 0) { b.warm -= dt; continue; } b.t -= dt; b.a += b.spin * dt;
    const dx = Math.sin(b.a), dz = Math.cos(b.a), px = P.x - b.x, pz = P.z - b.z, along = px * dx + pz * dz, off = Math.abs(px * dz - pz * dx);
    if (along > 0 && along < b.len && off < b.w && (b.tick = (b.tick || 0) - dt) <= 0) { b.tick = .3; hurtPlayer(b.dmg, b.src); } }
  G.beams = G.beams.filter(b => b.t > 0);
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return d; };
function updateShots(dt) {
  const P = G.P, map = G.map, st = G.st;
  for (const s of G.shots) {
    s.life -= dt; if (s.life <= 0) continue;
    if (s.back && s.life < s.life0 * .5) { if (!s.turned) { s.turned = 1; s.hits.clear(); s.life += .5; } const dx = P.x - s.x, dz = P.z - s.z, l = Math.hypot(dx, dz) || 1, sp = Math.hypot(s.vx, s.vz); s.vx += (dx / l * sp - s.vx) * Math.min(1, dt * 7); s.vz += (dz / l * sp - s.vz) * Math.min(1, dt * 7); if (l < .8) { s.life = 0; continue; } }
    if (s.wake && (s.wake.n -= dt) <= 0) { s.wake.n = .16; G.hz.push({ x: s.x, z: s.z, r: s.wake.rad, t: s.wake.t * st.linger, dps: s.wake.d, rune: s.rune, col: s.col, slowT: s.wake.slowT }); }
    if (s.spiral) { const q = s.spiral; q.t += dt; const rr = 1 + q.sp * q.t, a = q.a + q.t * 2.6; s.x = q.cx + Math.sin(a) * rr; s.z = q.cz + Math.cos(a) * rr; }
    else {
      if (s.home) { let best = null, bd = 10; for (const e of G.foes) { if (e.dead || e.rise > 0 || s.hits.has(e)) continue; const dd = Math.hypot(e.x - s.x, e.z - s.z); if (dd < bd) { bd = dd; best = e; } }
        if (best) { const want = Math.atan2(best.x - s.x, best.z - s.z), cur = Math.atan2(s.vx, s.vz), sp = Math.hypot(s.vx, s.vz), na = cur + Math.max(-s.home * dt, Math.min(s.home * dt, angDiff(want, cur))); s.vx = Math.sin(na) * sp; s.vz = Math.cos(na) * sp; } }
      if (s.rehit && (s.rt = (s.rt || 0) - dt) <= 0) { s.rt = s.rehit; s.hits.clear(); }
      s.x += s.vx * dt; s.z += s.vz * dt;
      if (!free(map, s.x, s.z) && !s.cres && !s.storm) { s.life = 0; if (s.boom && !s.gh) nova(s.x, s.z, s.boom, s.dmg * .5, s.rune); if (s.puddle) G.hz.push({ x: s.x - s.vx * .05, z: s.z - s.vz * .05, r: .9, t: 3, edps: 5 * TIER(S.run.tier).dmg, col: '#ff5a1a' }); burst(s.x, s.z, s.col, 4, .6); continue; } }
    if (s.life <= dt && s.crumble) { s.crumble = 0; for (let i = 0; i < 4; i++) shot({ x: s.x, z: s.z, vx: Math.sin(i * 1.57 + .78) * 9, vz: Math.cos(i * 1.57 + .78) * 9, r: .3, dmg: s.dmg * .5, rune: 'stone', stun: .4, life: .6, col: s.col, size: .3 }); }
    if (s.enemy) { if (s.life <= dt && s.puddle) G.hz.push({ x: s.x, z: s.z, r: .9, t: 3, edps: 5 * TIER(S.run.tier).dmg, col: '#ff5a1a' });
      if (Math.hypot(s.x - P.x, s.z - P.z) < s.r + .4) { if (st.uniq.mirrorcoat && P.inv <= 0 && !P.dash && R0() < .34) { s.enemy = 0; s.vx *= -1.4; s.vz *= -1.4; s.rune = 'wind'; s.hits = new Set(); s.life = 2; burst(P.x, P.z, '#e8dcff', 8); continue; } const h = hurtPlayer(s.dmg, s.src || 'a thrown curse'); if (h === true && s.slows) P.slow = st.uniq.trackless ? .8 : 1.6; if (h && s.puddle) G.hz.push({ x: P.x, z: P.z, r: .9, t: 2.5, edps: 5 * TIER(S.run.tier).dmg, col: '#ff5a1a' }); if (h === 'ward' && P.ward && P.ward.reflect) { s.enemy = 0; s.vx *= -1.4; s.vz *= -1.4; s.rune = 'wind'; s.hits = new Set(); s.life = 2; } else if (h) s.life = 0; } continue; }
    for (const e of G.foes) { if (e.dead || e.rise > 0 || e.hidden || s.hits.has(e)) continue; if (touches(e, s.x, s.z, s.r)) {
      if (s.gh) { s.hits.add(e); VFX.impact(e.x, 1, e.z, s.rune); if (s.pierce-- <= 0) { s.life = 0; break; } continue; }
      s.hits.add(e); hit(e, s.dmg, s.rune, { sp: s.sp, kb: s.kb, burn: s.burn, stun: s.stun, drain: s.drain, bleed: s.bleed, slowT: s.slowT, mint: s.mint, crush: s.crush, fx: s.x - s.vx * .05, fz: s.z - s.vz * .05 }); if (st.setx.glassbound && s.sp) s.dmg *= 1.2;
      { const c = (s.chain || 0) + (st.uniq.stormneedle && s.sp && SPELLS[s.sp] ? 1 : 0); if (c && !(s.sprung > 1)) { s.sprung = (s.sprung || 0) + 1; chain(e, c, s.dmg * .6, s.rune, { stun: s.stun, slowT: s.slowT }); } }
      if (st.uniq.prismwand && s.sp && !s.kid && !s.streak && !s.spiral && !s.storm) { s.kid = 1; const a0 = Math.atan2(s.vx, s.vz), v = Math.hypot(s.vx, s.vz); for (const k of [-.5, .5]) shot({ x: s.x, z: s.z, vx: Math.sin(a0 + k) * v, vz: Math.cos(a0 + k) * v, r: s.r * .8, dmg: s.dmg * .4, rune: s.rune, life: .45, col: s.col, size: s.size * .7, hits: new Set([e]), sp: s.sp, kid: 1 }); } if (s.slowT) e.slowT = Math.max(e.slowT || 0, s.slowT); burst(s.x, s.z, s.col, 3, .9);
      if (s.boom) { nova(s.x, s.z, s.boom, s.dmg * .5, s.rune, { sp: s.sp, stun: s.stun }); if (s.slowT) for (const q of G.foes) if (!q.dead && touches(q, s.x, s.z, s.boom)) q.slowT = Math.max(q.slowT || 0, s.slowT); s.boom = 0; }
      if (s.split) { s.split = 0; const a0 = Math.atan2(s.vx, s.vz); for (const k of [-.6, 0, .6]) shot({ x: s.x, z: s.z, vx: Math.sin(a0 + k) * 9, vz: Math.cos(a0 + k) * 9, r: .25, dmg: s.dmg * .4, rune: s.rune, life: .5, col: s.col, size: .2, hits: new Set([e]) }); }
      if (s.pierce-- <= 0) { s.life = 0; break; } } }
  }
  G.shots = G.shots.filter(s => s.life > 0); if (G.shots.length > 400) G.shots.splice(0, G.shots.length - 400);
  // telegraphs land
  for (const t of G.tele) { t.t -= dt; if (t.follow) { t.x = P.x; t.z = P.z; } if (t.t <= 0 && t.still && !t.done) { t.done = 1; if (P.mv > .1 || P.dash) { hurtPlayer(t.dmg, t.src); G.shake = Math.max(G.shake, .4); } else { P.mana = Math.min(st.mana, P.mana + 8); burst(P.x, P.z, '#ffe8a0', 10); } sfx('ui'); continue; } if (t.t <= 0 && t.dmg && !t.done) { t.done = 1; if (Math.hypot(P.x - t.x, P.z - t.z) < t.r) { hurtPlayer(t.dmg, t.src || FOES.boss.name); if (t.snare) P.slow = Math.max(P.slow, 1.5); } if (t.drain && Math.hypot(P.x - t.x, P.z - t.z) < t.r) { P.mana = Math.max(0, P.mana - t.drain); burst(P.x, P.z, '#5ab8ff', 14); } if (t.ward) G.hz.push({ x: t.x, z: t.z, r: t.r * .85, t: 4.5, edps: t.ward, col: '#b48cff' });
    if (t.bolt) { G.bolts.push({ x: t.x, z: t.z, t: .28, s: R0() * 99 }); VFX.blast(t.x, t.z, t.r, 'wind'); G.shake = Math.max(G.shake || 0, .3); sfx('thunder'); for (const f of G.foes) if (!f.dead && !f.boss && Math.hypot(f.x - t.x, f.z - t.z) < t.r + f.r) hit(f, t.dmg * .8, 'wind'); } if (t.fire) G.hz.push({ x: t.x, z: t.z, r: t.r * .6, t: 3, edps: 6 * TIER(S.run.tier).dmg, col: '#ff5a1a' }); burst(t.x, t.z, t.fire ? '#ff7a2a' : '#a89a78', 14, .3); G.shake = Math.max(G.shake, .4); } }
  G.tele = G.tele.filter(t => t.t > 0); if (G.bolts.length) { for (const b of G.bolts) b.t -= dt; G.bolts = G.bolts.filter(b => b.t > 0); }
}
// Horde (Build 4.8, after Solomon's Boneyard): no way out. Waves come from the edge of the dark, bigger and nastier the longer you last.
// Every fifth wave brings one of the region's named; every seventh, something that keeps making more; every four minutes, the boss.
function edgeSpot(a) { const P = G.P; for (const d of [15, 13, 11, 9, 7]) for (const da of [0, .5, -.5, 1, -1]) { const x = P.x + Math.sin(a + da) * d, z = P.z + Math.cos(a + da) * d; if (free(G.map, x, z) && free(G.map, x + .6, z) && free(G.map, x - .6, z)) return { x, z }; } return spotIn(G.map, G.map.rooms[0], R0, P.x, P.z, 7); }
// The Bookmaker: the guild's man on the field. He cannot be touched. He walks the arena, takes bets out loud, and whistles up more wherever he stops.
function tauntTick(dt) { const Q = G.taunt = G.taunt || { x: G.P.x + 8, z: G.P.z + 4, tx: G.P.x + 8, tz: G.P.z + 4, face: 0, ph: 0, mv: 0, at: 0, wait: 3, say: 14 }, P = G.P;
  Q.at = Math.max(0, Q.at - dt * 1.5); Q.say -= dt; if (Q.say <= 0) { Q.say = 24 + R0() * 14; ev('ally', { text: 'The Bookmaker: ' + TAUNTS[(R0() * TAUNTS.length) | 0] }); }
  const dx = Q.tx - Q.x, dz = Q.tz - Q.z, d = Math.hypot(dx, dz);
  if (d > .5) { Q.mv = 1; Q.ph += dt * 6; Q.face = Math.atan2(dx, dz); move(G.map, Q, dx / d * 2.4 * dt, dz / d * 2.4 * dt, .4); Q.stuck = (Q.stuck || 0) + dt; if (Q.stuck > 9) { Q.tx = Q.x; Q.tz = Q.z; } return; }
  Q.mv = 0; Q.stuck = 0; Q.wait -= dt; Q.face = Math.atan2(P.x - Q.x, P.z - Q.z);
  if (Q.wait <= 0) { Q.wait = 7 + R0() * 4; Q.at = 1; const reg = regionOf(), mix = reg.mix[Math.min(reg.mix.length - 1, Math.floor(S.run.hordeT / 90))], t = pickMix(R0, mix), n = (GROUP[t] || 1) + 1; for (let k = 0; k < n; k++) spawn(t, Q.x + Math.sin(k * 2.1) * 1.4, Q.z + Math.cos(k * 2.1) * 1.4); burst(Q.x, Q.z, '#c8a03a', 14, 1);
    const a = R0() * 6.283, r = 6 + R0() * 8; Q.tx = Math.max(14, Math.min(50, P.x + Math.sin(a) * r)); Q.tz = Math.max(14, Math.min(50, P.z + Math.cos(a) * r)); } }
function hordeTick(dt) { tauntTick(dt); const run = S.run, H = G.horde = G.horde || { next: 2.5, bossAt: (run.bossN || 0) * 240 + 240 }, reg = regionOf(); run.hordeT += dt; H.next -= dt;
  const mins = run.hordeT / 60, alive = G.foes.reduce((n, f) => n + (f.dead ? 0 : 1), 0), hard = f => { if (f) { f.hp *= 1 + mins * .14; f.max = f.hp; f.dmg *= 1 + mins * .05; } return f; };
  if (H.next <= 0 && alive < 75) { run.wave++; const mix = reg.mix[Math.min(reg.mix.length - 1, Math.floor(mins / 1.5))], a0 = R0() * 6.283; let pts = 8 + run.wave * 1.5 + run.tier * 3;
    while (pts > 0) { const t = pickMix(R0, mix); pts -= BUDGET[t] || 2; const s = edgeSpot(a0 + (R0() - .5) * 1.8), n = GROUP[t] || 1; for (let k = 0; k < n; k++) hard(spawn(t, s.x + k * .7, s.z, { elite: !GROUP[t] && R0() < .03 + mins * .006 })); }
    if (run.wave % 5 === 0) { const s = edgeSpot(a0 + 3.14); hard(spawn(reg.named[((run.wave / 5 - 1) | 0) % reg.named.length], s.x, s.z)); }
    if (run.wave % 7 === 0) { const s = edgeSpot(a0 + 1.57); hard(spawn(reg.spawner, s.x, s.z, { rise: 0 })); }
    H.next = Math.max(3.5, 9 - mins * .5) * (alive < 6 ? .5 : 1); ev('wave', { n: run.wave }); }
  if (run.hordeT >= H.bossAt && !G.boss) { const bt = reg.boss, s = edgeSpot(R0() * 6.283), e = spawn(bt, s.x, s.z); e.hp *= 1 + (run.bossN || 0) * .6; e.max = e.hp; e.rise = 1.4; G.boss = e; run.bossN = (run.bossN || 0) + 1; H.bossAt += 240; ev('boss', { name: FOES[bt].name }); sfx('boss'); } }
function updateHazards(dt) {
  const P = G.P; P.hT = (P.hT || 0) - dt; if (P.hT <= 0) { P.hT = .5; (P.hH = P.hH || []).push(P.hp); if (P.hH.length > 8) P.hH.shift(); } if (S.run.horde && !guest()) hordeTick(dt); else if (S.run.horde) S.run.hordeT += dt;
  if (regionOf().echoes && !G.boss && !guest()) { const tr = G.trail = G.trail || []; G.trT = (G.trT || 0) - dt; if (G.trT <= 0) { G.trT = .25; tr.push({ x: P.x, z: P.z }); if (tr.length > 14) tr.shift(); }
    G.storm = (G.storm ?? 7) - dt; if (G.storm <= 0 && tr.length > 10) { G.storm = 9 + R0() * 4 - Math.min(3, S.run.floor * .3); for (let i = 0; i < 4; i++) { const q = tr[i * 3]; G.tele.push({ circle: 1, x: q.x, z: q.z, r: 1.5, t: 1.0 + i * .3, T: 1.0 + i * .3, col: '#5affd8', dmg: 20 * TIER(S.run.tier).dmg, src: 'your own footsteps' }); } } }
  if (regionOf().wards && !G.boss && !guest()) { G.storm = (G.storm ?? 6) - dt; if (G.storm <= 0) { G.storm = 7 + R0() * 4 - Math.min(2.5, S.run.floor * .3); G.tele.push({ circle: 1, x: P.x + Math.sin(P.moveA || 0) * (P.mv || 0) * 2.5, z: P.z + Math.cos(P.moveA || 0) * (P.mv || 0) * 2.5, r: 2.3, t: 1.4, T: 1.4, col: '#b48cff', dmg: 12 * TIER(S.run.tier).dmg, src: 'an old ward', ward: 7 * TIER(S.run.tier).dmg }); } }
  // the Old Lands: roots that come up where you are going, a sea that keeps trying to arrive, and a count you must hold still for
  { const L = regionOf(); if (L.old && !G.boss && !guest()) { const awake = G.foes.some(f => !f.dead && f.aggro && Math.hypot(f.x - P.x, f.z - P.z) < 14), k = TIER(S.run.tier).dmg; G.storm = (G.storm ?? 5) - (awake ? dt : dt * .15); if (G.storm <= 0) {
      if (L.roots) { G.storm = 6 + R0() * 4; for (let i = 0; i < 2 + (S.run.floor > 2 ? 1 : 0); i++) { const q = i ? R0() * 6.283 : P.moveA || 0, r = i ? 2 + R0() * 2.5 : (P.mv || 0) * 2.6; G.tele.push({ circle: 1, x: P.x + Math.sin(q) * r, z: P.z + Math.cos(q) * r, r: 1.7, t: 1.2 + i * .15, T: 1.2 + i * .15, col: '#9ad04a', dmg: 22 * k, src: 'the roots', snare: 1 }); } }
      else if (L.waves) { G.storm = 9 + R0() * 5; const a = R0() * 6.283; wave(P.x - Math.sin(a) * 10, P.z - Math.cos(a) * 10, a, 5.2, 24 * k, 'the tide'); if (!S.run.seaSaid) { S.run.seaSaid = 1; ev('ally', { text: 'The sea is trying to arrive. There is always a way through it.' }); } }
      else if (L.counts) { G.storm = 11 + R0() * 6; tick(1.7, 30 * k, 'the count'); if (!S.run.cntSaid) { S.run.cntSaid = 1; ev('ally', { text: 'It is counting. Hold still until it has finished with you.' }); } } } } }
  if (regionOf().storm && !G.boss && !guest()) { G.storm = (G.storm ?? 5) - dt; if (G.storm <= 0) { G.storm = 5.5 + R0() * 4 - Math.min(2, S.run.floor * .3); const n = 1 + (R0() < .3 + S.run.floor * .06 ? 1 : 0); for (let i = 0; i < n; i++) G.tele.push({ circle: 1, x: P.x + (R0() - .5) * 7, z: P.z + (R0() - .5) * 7, r: 1.9, t: 1.2, T: 1.2, col: '#bfe0ff', dmg: 16 * TIER(S.run.tier).dmg, src: 'the storm', bolt: 1 }); } }
  for (const h of G.hz) { h.t -= dt; h.tick = (h.tick || 0) - dt; if (h.tick > 0) continue; h.tick = .25; if (h.gh) continue;
    if (h.edps) { if (Math.hypot(P.x - h.x, P.z - h.z) < h.r + .3) hurtPlayer(h.edps * .5, 'burning ground'); continue; }
    for (const e of G.foes) if (!e.dead && Math.hypot(e.x - h.x, e.z - h.z) < h.r + e.r) { hit(e, h.dps * .25, h.rune, { burn: !h.rune || h.rune === 'flame' ? h.dps * .3 : 0, zone: 1, sp: h.sp, drain: h.drain, mint: h.mint, quiet: h.rune && h.rune !== 'flame' && R0() < .6 }); if (h.slowT) e.slowT = Math.max(e.slowT || 0, h.slowT); }
    if (h.strike && R0() < .3) { const q = R0() * 6.283, d = Math.sqrt(R0()) * h.r, x = h.x + Math.sin(q) * d, z = h.z + Math.cos(q) * d; G.bolts.push({ x, z, t: .22, s: R0() * 99, k: .7 }); for (const e of G.foes) if (!e.dead && Math.hypot(e.x - x, e.z - z) < e.r + 1.1) hit(e, h.dps * .8, h.rune, { stun: .25 }); } }
  G.hz = G.hz.filter(h => h.t > 0);
}
function updateDrops(dt) {
  const P = G.P, st = G.st, run = S.run;
  for (const d of G.drops) {
    d.t += dt; if (d.vx || d.vz) { d.x += d.vx * dt; d.z += d.vz * dt; d.vx *= .9; d.vz *= .9; if (Math.abs(d.vx) + Math.abs(d.vz) < .05) d.vx = d.vz = 0; }
    const dd = Math.hypot(P.x - d.x, P.z - d.z);
    if ((d.kind === 'xp' || d.kind === 'gold' || (d.kind === 'heal' && P.hp < st.hp)) && d.t > .3 && (dd < st.pickup || d.pull)) { d.pull = 1; const s = Math.min(1, dt * 14); d.x += (P.x - d.x) * s; d.z += (P.z - d.z) * s; }
    if (dd < (d.kind === 'item' || d.kind === 'tablet' || d.kind === 'egg' ? 1.1 : .6) && d.t > .3) {
      if (d.kind === 'xp') { gainXP(d.v); sfx('xp'); }
      else if (d.kind === 'heal') { if (P.hp >= st.hp) continue; P.hp = Math.min(st.hp, P.hp + st.hp * .15); burst(P.x, P.z, '#ff6a6a', 8); }
      else if (d.kind === 'gold') { run.purse += Math.max(1, Math.round(d.v)); if (st.uniq.tithe) P.hp = Math.min(st.hp, P.hp + 2); ev('gold'); sfx('gold'); }
      else if (d.kind === 'item') { if (run.bag.length >= 20) { if (!d.warned) { d.warned = 1; toast('Your bag is full.'); } continue; } run.bag.push(d.it); ev('loot', { it: d.it }); sfx('loot', d.it.rar); }
      else if (d.kind === 'tablet') { run.tablets++; ev('tablet'); }
      else if (d.kind === 'egg') { run.eggs.push(genFamiliar(R0, run.tier)); ev('egg'); }
      d.gone = 1; }
  }
  G.drops = G.drops.filter(d => !d.gone);
}
function gainXP(v) {
  const c = S.char, st = G.st; c.xp += v * (1 + st.xp / 100);
  while (c.xp >= xpNeed(c.level)) { c.xp -= xpNeed(c.level); c.level++; S.run.picks.push(1); G.P.hp = Math.min(st.hp, G.P.hp + st.hp * .25); ev('levelUp'); sfx('level'); burst(G.P.x, G.P.z, '#ffd34d', 24, 1.2); }
  const f = c.equip.familiar; if (f && f.fam) { f.fam.xp += v * .5; if (f.fam.xp >= 40 * f.fam.lvl) { f.fam.xp = 0; f.fam.lvl++; toast(f.name + ' grows stronger.'); } }
}
// The hired partner: keeps near you, steps back from anything close, and fights with one rune. It gets a rank each time you level.
function updateAlly(dt) { const A = G.ally, P = G.P; if (!A) return; const D = PARTNERS[A.id], rank = 1 + (S.run.picks ? S.run.picks.length : 0), pow = (1 + .22 * (rank - 1)) * TIER(S.run.tier).hp ** .5;
  // they can go down. The guild rewinds them, and adds it to their share
  if (A.down > 0) { A.down -= dt; if (A.down <= 0) { A.hp = 1; A.x = P.x - 1; A.z = P.z + .5; A.orbs = []; burst(A.x, A.z, '#5affd8', 18, 1.2); ev('ally', { text: D.name + ' is rewound. Their share is now ' + Math.round(partnerShare(A.id, S.run.partnerDowns) * 100) + ' in the hundred.' }); } return; }
  { const mx = 170 * (1 + .25 * (rank - 1)) * (1 + ALL_LANDS.indexOf(S.run.region) * .5) * TIER(S.run.tier).dmg; let dmg = 0; for (const e of G.foes) { if (e.dead || e.rise > 0 || !e.dmg) continue; if (Math.hypot(e.x - A.x, e.z - A.z) < e.r + .6) dmg += e.dmg * (e.boss ? .7 : .45) * dt; }
    for (const s of G.shots) if (s.enemy && s.life > 0 && Math.hypot(s.x - A.x, s.z - A.z) < s.r + .4) { dmg += s.dmg * .6; s.life = 0; }
    if (dmg) A.hp -= dmg / mx; else A.hp = Math.min(1, A.hp + dt * .02);
    if (A.hp <= 0) { A.down = 14; S.run.partnerDowns = (S.run.partnerDowns || 0) + 1; burst(A.x, A.z, D.col, 24, 1.2); sfx('hurt'); ev('ally', { text: D.name + ' is down. The guild is rewinding. It goes on the bill.' }); return; } }
  // where to stand: off your shoulder, and away from the nearest thing with teeth
  let near = null, nd = 99, tgt = null, td = 10; for (const e of G.foes) { if (e.dead || e.rise > 0 || e.spawner && e.hp <= 0) continue; const d = Math.hypot(e.x - A.x, e.z - A.z); if (d < nd) { nd = d; near = e; } if (d < td) { td = d; tgt = e; } }
  let tx = P.x + Math.sin(P.face + 2.4) * 2.2, tz = P.z + Math.cos(P.face + 2.4) * 2.2; if (near && nd < 3) { tx = A.x + (A.x - near.x) / nd * 2; tz = A.z + (A.z - near.z) / nd * 2; }
  const dx = tx - A.x, dz = tz - A.z, dl = Math.hypot(dx, dz), far = Math.hypot(P.x - A.x, P.z - A.z);
  if (far > 16) { A.x = P.x - 1; A.z = P.z + .5; burst(A.x, A.z, D.col, 12); } else if (dl > .4) { const sp = Math.min(dl * 3, far > 6 ? 7.5 : 5) * dt; move(G.map, A, dx / dl * sp, dz / dl * sp, .35, G.shut); A.mv = 1; A.ph += dt * 9; if (!tgt) A.face = Math.atan2(dx, dz); } else A.mv = 0;
  A.at = Math.max(0, A.at - dt * 3); if (tgt) A.face = Math.atan2(tgt.x - A.x, tgt.z - A.z);
  for (const o of A.orbs) { o.t -= dt; if (o.t <= 0) { VFX.blast(o.x, o.z, o.r, 'flame'); for (const e of G.foes) if (!e.dead && Math.hypot(e.x - o.x, e.z - o.z) < o.r + e.r) hit(e, o.dmg, 'flame'); } } A.orbs = A.orbs.filter(o => o.t > 0);
  if (G.boss && !A.said.boss) { A.said.boss = 1; ev('ally', { text: D.name + ': ' + D.say.boss }); }
  if (D.rune === 'stone') { A.mend -= dt; if (A.mend <= 0 && !tgt && P.hp < G.st.hp * .85) { A.mend = 9; P.hp = Math.min(G.st.hp, P.hp + G.st.hp * (.06 + .01 * rank)); burst(P.x, P.z, '#9be36b', 10); A.at = 1; } }
  A.t -= dt; if (A.t > 0 || !tgt) return; A.at = 1;
  if (D.rune === 'flame') { A.t = 1.5; const T = Math.max(.2, Math.min(.6, td / 14)); A.orbs.push({ x: tgt.x, z: tgt.z, x0: A.x, z0: A.z, t: T, T, r: 1.7 + (rank >= 3 ? .5 : 0), dmg: 16 * pow }); sfx('cast', 'flame'); }
  else if (D.rune === 'wind') { A.t = .8; let from = A, cur = tgt; const seen = new Set(), jumps = 2 + (rank >= 3 ? 1 : 0) + (rank >= 5 ? 1 : 0); for (let j = 0; j < jumps && cur; j++) { seen.add(cur); hit(cur, 9 * pow * (1 - j * .15), 'wind'); G.parts.push({ zap: 1, x: from.x, z: from.z, x2: cur.x, z2: cur.z, t: .14, T: .14, col: D.col }); from = cur; let nb = null, bd = 4.5; for (const e of G.foes) { if (e.dead || seen.has(e) || e.rise > 0) continue; const d = Math.hypot(e.x - cur.x, e.z - cur.z); if (d < bd) { bd = d; nb = e; } } cur = nb; } }
  else { if (td > 5.5) { A.t = .2; return; } A.t = 1.3; let n = 0; for (const e of G.foes) { if (e.dead || e.rise > 0) continue; const d = Math.hypot(e.x - A.x, e.z - A.z); if (d > 5.5) continue; let da = Math.atan2(e.x - A.x, e.z - A.z) - A.face; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < .6) { hit(e, 24 * pow, 'stone'); burst(e.x, e.z, D.col, 5); if (++n >= 3 + (rank >= 3 ? 2 : 0)) break; } } for (let i = 0; i < 5; i++) { const a = A.face + (i - 2) * .22; G.parts.push({ zap: 1, x: A.x, z: A.z, x2: A.x + Math.sin(a) * 5, z2: A.z + Math.cos(a) * 5, t: .1, T: .1, col: D.col }); } }
}
function updateFamiliar(dt) {
  const f = G.fam, P = G.P; if (!f) return; const it = S.char.equip.familiar; if (!it) return;
  const tx = P.x + Math.sin(P.face + 2.2) * 1.4, tz = P.z + Math.cos(P.face + 2.2) * 1.4; f.x += (tx - f.x) * Math.min(1, dt * 4); f.z += (tz - f.z) * Math.min(1, dt * 4);
  if (f.lunge) { const L = f.lunge; L.t -= dt; f.x += (L.x - f.x) * Math.min(1, dt * 16); f.z += (L.z - f.z) * Math.min(1, dt * 16); if (L.t <= 0) f.lunge = null; }
  f.t -= dt; if (f.t > 0) return;
  if (f.kind === 'sapling') { f.t = 4; const st = G.st, lv = it.fam.lvl; if (P.hp < st.hp) { P.hp = Math.min(st.hp, P.hp + st.hp * (.02 + .005 * lv)); burst(P.x, P.z, '#9be36b', 6); } return; }
  let best = null, bd = 8; for (const e of G.foes) { if (e.dead || e.rise > 0) continue; const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < bd) { bd = d; best = e; } }
  if (!best) return; const lv = it.fam.lvl, a = Math.atan2(best.x - f.x, best.z - f.z); f.at = 1; f.aimA = a;
  if (f.kind === 'crow' || f.kind === 'cat' || f.kind === 'mimic') { if (f.kind === 'crow') for (const e of G.foes) if (!e.dead && e.rise <= 0 && Math.hypot(e.x - f.x, e.z - f.z) < 8 && e.hp < best.hp) best = e; f.t = f.kind === 'crow' ? 1.8 : 1.3; if (f.kind !== 'crow' && Math.hypot(best.x - P.x, best.z - P.z) > 6) return; f.lunge = { x: best.x, z: best.z, t: .16 }; hit(best, (f.kind === 'crow' ? 11 + 5 * lv : 6 + 3 * lv), f.kind === 'crow' ? 'storm' : f.kind === 'cat' ? 'ink' : 'gold', { bleed: f.kind === 'cat' ? 3 + lv : 0, coin: f.kind === 'mimic', kb: 2, fx: f.x, fz: f.z }); return; }
  if (f.kind === 'tome') { f.t = 1.2; shot({ sp: 'tome', x: f.x, z: f.z, vx: Math.sin(a) * 9, vz: Math.cos(a) * 9, r: .25, dmg: 5 + 2 * lv, rune: 'script', home: 7, life: 1.8, col: '#f0d8a0', size: .2 }); return; }
  if (f.kind === 'wisp') { f.t = 1.1; hit(best, 6 + 3 * lv, 'wind'); G.parts.push({ zap: 1, x: f.x, z: f.z, x2: best.x, z2: best.z, t: .12, T: .12, col: '#c8ffb0' }); }
  else if (f.kind === 'storm') { f.t = 1.6; let cur = best, from = f; const done = new Set(); for (let j = 0; j < 3 && cur; j++) { done.add(cur); hit(cur, 5 + 2 * lv, 'wind'); G.parts.push({ zap: 1, x: from.x, z: from.z, x2: cur.x, z2: cur.z, t: .14, T: .14, col: '#e8f0ff' }); from = cur;
      let nb = null, nd = 5; for (const e of G.foes) { if (e.dead || done.has(e)) continue; const dd = Math.hypot(e.x - cur.x, e.z - cur.z); if (dd < nd) { nd = dd; nb = e; } } cur = nb; } }
  else if (f.kind === 'tide') { f.t = 1.3; shot({ sp: 'tide', x: f.x, z: f.z, vx: Math.sin(a) * 10, vz: Math.cos(a) * 10, r: .25, dmg: 4 + 2 * lv, rune: 'wind', slowT: 2, life: 1.1, col: '#7ad8ff', size: .2 }); }
  else if (f.kind === 'pebble') { f.t = 1.5; shot({ sp: 'pebble', x: f.x, z: f.z, vx: Math.sin(a) * 10, vz: Math.cos(a) * 10, r: .25, dmg: 5 + 2 * lv, rune: 'stone', stun: .35, life: 1.1, col: '#c8a06a', size: .2 }); }
  else { f.t = 1.4; shot({ sp: 'sprite', x: f.x, z: f.z, vx: Math.sin(a) * 11, vz: Math.cos(a) * 11, r: .22, dmg: 4 + 2 * lv, rune: 'flame', burn: 2 + lv, life: 1, col: '#ffb347', size: .18 }); }
}
// for testing from the console: kill everything in the current fight
G.spawnTest = (type, dx = 5, dz = 0) => { const e = spawn(type, G.P.x + dx, G.P.z + dz, { rise: 0 }); e.aggro = 1; return e; };
G.killAll = () => { for (const e of G.foes) if (!e.dead && e.rise <= 0) hit(e, 1e9, 'flame'); };
export function hpFrac(e) { return Math.max(0, e.hp / e.max); }

// what coop.js may do in here
export const CO = { spawn, kill, eshot, within, hit, hurt: (d, src, by) => { if (G.on && G.P && !G.P.remote) hurtPlayer(d, src, by); }, descend,
  ghost(id, a) { const f = HK.f, me = G.P, cur = CUR; if (!f || !G.on || !(SPELLS[id] || COMBOS[id])) return; G.gh = 1; G.P = f; try { castAttack(id, a); } catch (e) { console.warn('ghost', e.message); } finally { G.P = me; G.gh = 0; CUR = cur; } },
  shut(rm) { G.active = rm; G.shut = new Set(rm.ring); G.P.hitRoom = 0; sfx('seal'); ev('roomStart', { type: rm.type }); }, clear(rm) { if (rm.type === 'boss') G.bossDead = 1; if (G.active === rm || !rm.cleared) clearRoom(rm); },
  toFloor(n) { const run = S.run; if (!run.drankFloor) { run.potionless = 1; run.dryBy[run.region] = 1; } run.floor = n; run.maxFloor = Math.max(run.maxFloor, n); run.cleared = []; run.pos = null; run.hp = G.P.hp; run.mana = G.P.mana; enterFloor(false); save(); }, pressed: (to, seed) => pressOn(to, seed) };
