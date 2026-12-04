// An expedition: the floor, the wizard, the foes, the spells, the loot.
import { SPELLS, COMBOS, UPGRADES, FOES, ELITE_AFFIX, REGIONS, TIER, RUNES } from './data.js';
import { S, save, toast, stats, runeMult, rankMult, xpNeed, spellKnown, comboKnown, upKnown, mastery, startRank, genItem, genFamiliar, itemValue, comeHome, discover } from './state.js';
import { makeFloor, move, free, roomAt, spotIn, rng, flowField, flowDir } from './world.js';
import * as RD from './render.js';

export const G = { on: false, map: null, P: null, foes: [], shots: [], hz: [], drops: [], chests: [], parts: [], tele: [], active: null, t: 0, shake: 0, events: [], st: null, fam: null, pause: 0 };
let R0 = Math.random;
const ev = (type, data) => G.events.push({ type, ...data });
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// ---- starting and resuming
export function startRun(region, tier) {
  const seed = (Math.random() * 1e9) | 0, reg = REGIONS[region];
  S.run = { region, regionName: reg.name, tier, seed, floor: 1, maxFloor: 1, cleared: [], purse: 0, bag: [], eggs: [], buffs: {}, tablets: 0, kills: 0, killsBy: {}, named: 0, roomsCleared: 0,
    nohit: 0, bossKilled: 0, graves: 0, chests: [], seen: [], firstKills: [], dmgBy: {}, banned: [], rerolls: 0, bans: 0, picks: [], pos: null, hp: null, mana: null, started: Date.now() };
  const st = stats(); S.run.rerolls = (S.meta.glvl >= 2 ? 1 : 0) + st.reroll; S.run.bans = (S.meta.glvl >= 3 ? 1 : 0) + st.ban;
  enterFloor(true); save();
  if (!S.char.build) ev('startPick');
}
export function resumeRun() {
  // died, then left before the guild pulled you home: finish the death now
  if (S.run.dead || (S.run.hp != null && S.run.hp <= 0)) { enterFloor(false); G.P.hp = 0; home('death', S.run.dead || 'something in the dark'); return; }
  enterFloor(false); if (!S.char.build) ev('startPick'); else if (S.run.picks && S.run.picks.length) ev('levelUp'); }
function enterFloor(fresh) {
  const run = S.run, reg = REGIONS[run.region];
  G.map = makeFloor(run.seed, run.floor, run.floor >= reg.floors); R0 = rng(run.seed + run.floor * 7 + (Date.now() & 1023));
  for (const i of run.cleared) if (G.map.rooms[i]) G.map.rooms[i].cleared = true;
  RD.buildLevel(G.map, reg.style);
  G.foes = []; G.shots = []; G.hz = []; G.drops = []; G.chests = []; G.parts = []; G.tele = []; G.active = null; G.shut = null; G.boss = null; G.stair = null; G.flowT = 0;
  G.st = stats(); const st = G.st; run.chests = run.chests || []; run.seen = run.seen || []; run.graves = run.graves || 0;
  for (const i of run.seen) if (G.map.rooms[i]) G.map.rooms[i].seen = true;
  // where to stand: the saved spot, unless it is inside a trap room that has not been beaten (then the start)
  let pos = { ...G.map.start };
  if (!fresh && run.pos) { const rm = roomAt(G.map, run.pos.x, run.pos.z, -1); if (!rm || rm.cleared || rm.type === 'pack' || rm.type === 'graves') pos = run.pos; }
  G.P = { x: pos.x, z: pos.z, hp: fresh || run.hp == null ? st.hp : Math.min(run.hp, st.hp), mana: fresh || run.mana == null ? st.mana : run.mana, face: 0, ph: 0, mv: 0, at: 0, inv: 0, fl: 0, cds: {}, atk: {}, sel: 0, dash: null, ward: null, skin: 0, recall: 0, hitRoom: 0, slow: 0, dry: 0 };
  // the stair is open from the start; the way home appears once the boss is down
  const last = G.map.rooms.find(r => r.type === 'stair' || r.type === 'boss'); if (last && (last.cleared || last.type === 'stair')) G.stair = { x: last.cx, z: last.cz, home: last.type === 'boss' };
  // chests: always one in the treasure room, and a plain one in one or two other rooms
  const cr = rng(run.seed * 7 + run.floor * 131), packs = G.map.rooms.filter(r => r.type === 'pack');
  for (const rm of G.map.rooms) if (rm.type === 'treasure') G.chests.push({ x: rm.cx, z: rm.cz, open: 0, rich: 1, room: rm.i });
  for (let k = 0; k < 1 + (cr() < .5 ? 1 : 0) && packs.length; k++) { const rm = packs.splice(Math.floor(cr() * packs.length), 1)[0]; G.chests.push({ x: rm.cx + (cr() - .5) * 4, z: rm.cz + (cr() - .5) * 4, open: 0, rich: 0, room: rm.i }); }
  G.chests = G.chests.filter(c => !run.chests.includes(run.floor + ':' + c.room));
  // load this region's foe models now, not in the middle of a fight
  for (const [k] of reg.mix) for (let v = 0; v < 4; v++) RD.foeKind(FOES[k].model, FOES[k].anim, v);
  for (const k of [...reg.named, 'boss']) RD.foeKind(FOES[k].model, FOES[k].anim, 0);
  RD.spawnerKind(reg.style); populate();
  G.fam = S.char.equip.familiar ? { x: pos.x + 1, z: pos.z, t: 0, kind: S.char.equip.familiar.fam.kind } : null;
  if (G.fam) RD.familiarKind(G.fam.kind);
  G.on = true; G.t = 0; ev('floor');
}

// The dead already in the barrows: sleeping packs, and graves that raise more. Rooms whose dead are all down stay empty.
function populate() {
  const run = S.run, reg = REGIONS[run.region], T = 1 + .2 * (run.tier - 1), pr = rng(run.seed * 3 + run.floor * 17 + run.cleared.length);
  const pick = () => { let tot = 0; for (const [, w] of reg.mix) tot += w; let x = pr() * tot; for (const [k, w] of reg.mix) if ((x -= w) <= 0) return k; return reg.mix[0][0]; };
  for (const rm of G.map.rooms) {
    if (rm.cleared && (rm.type === 'pack' || rm.type === 'graves') && run.cleared.includes(rm.i)) continue;
    if (rm.type === 'pack' || rm.type === 'graves') rm.cleared = false;
    if (rm.type === 'pack') { const n = 1 + (pr() < .55 ? 1 : 0); for (let p = 0; p < n; p++) { const s0 = spotIn(G.map, rm, pr, G.P.x, G.P.z, 4), size = Math.round((4 + pr() * 4) * T);
        for (let k = 0; k < size; k++) { const t = pick(); spawn(t, s0.x + (pr() - .5) * 3, s0.z + (pr() - .5) * 3, { room: rm.i, rise: 0, elite: t !== 'rat' && pr() < .03 + .02 * run.tier }); } } }
    if (rm.type === 'graves') { for (let g = 0; g < 2; g++) { const s0 = spotIn(G.map, rm, pr, rm.cx, rm.cz, 3); spawn('grave', s0.x, s0.z, { room: rm.i, rise: 0 }); }
      for (let k = 0; k < 3; k++) { const s0 = spotIn(G.map, rm, pr, G.P.x, G.P.z, 4); spawn(pick(), s0.x, s0.z, { room: rm.i, rise: 0 }); } }
  }
}
function wake(e) { if (e.aggro) return; e.aggro = 1; if (e.room != null) for (const o of G.foes) if (o.room === e.room && !o.dead) o.aggro = 1; }
function roomDone(i) { const rm = G.map.rooms[i]; if (!rm || rm.cleared) return; if (G.foes.some(e => !e.dead && e.room === i)) return; rm.cleared = true; S.run.cleared.push(i); save(); }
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

// the opening offer: one attack from three, one defence from three
export function startOffers(type) {
  const pool = Object.keys(SPELLS).filter(id => SPELLS[id].type === type && spellKnown(id));
  let open = pool.filter(id => !shelved(id)); if (open.length < Math.min(3, pool.length)) open = pool;
  return weightedPick(open, 3, id => 1 + .3 * (mastery(SPELLS[id].rune) - 1));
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
  return weightedPick(C, 3, x => x.w);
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
  const st = G.st, sp = SPELLS[id] || COMBOS[id], r = rankOf(id), base = sp.cd * (id === 'guststep' && r >= 3 ? .8 : 1) * (id === 'firering' && st.uniq.lantern ? .6 : 1);
  P.cds[id] = base * (1 - st.cdr / 100); P.cdMax = P.cdMax || {}; P.cdMax[id] = P.cds[id]; P.recall = 0;
  const area = 1 + st.area / 100;
  if (id === 'firering') { const rad = 3.5 * area * (r >= 3 ? 1.3 : 1); nova(P.x, P.z, rad, dmgOf('firering'), 'flame', { kb: 6, burn: dmgOf('firering') * .3 * (st.uniq.lantern ? 1.6 : 1) }); if (r >= 5) G.hz.push({ x: P.x, z: P.z, r: rad * .7, t: 3, dps: dmgOf('firering') * .5, rune: 'flame', col: '#ff7a2a' }); }
  else if (id === 'guststep' || id === 'blazingdash') dash(id, r);
  else if (id === 'windward') P.ward = { n: 3 + (r >= 3 ? 1 : 0), t: 6, reflect: r >= 5 };
  else if (id === 'flamewall') { const a = P.face, w = (r >= 5 ? 1.6 : 1.05) * area, t = r >= 3 ? 6 : 4; for (let k = -3; k <= 3; k++) { const ox = Math.sin(a) * 3 + Math.cos(a) * k * w * 1.1, oz = Math.cos(a) * 3 - Math.sin(a) * k * w * 1.1; G.hz.push({ x: P.x + ox, z: P.z + oz, r: w, t, dps: dmgOf('flamewall') * 2, rune: 'flame', col: '#ff8a3a', wall: 1 }); } }
  else if (id === 'stoneskin') { P.skin = r >= 3 ? 7 : 5; P.thorns = r >= 5; P.hp = Math.min(st.hp, P.hp + st.hp * .1); burst(P.x, P.z, '#c8a06a', 14); }
  ev('cast', { id });
}
function dash(id, r) {
  const P = G.P, a = P.mv > .1 ? P.moveA : P.face; P.dash = { a, t: .2, spd: 28, id, r, trail: 0 }; P.inv = Math.max(P.inv, .3);
}
export function startRecall() { if (G.P && !G.P.recall) G.P.recall = 2.5; }
export function descend() {
  const run = S.run; if (!G.stair) return;
  if (G.stair.home) return home('finish');
  run.floor++; run.maxFloor = Math.max(run.maxFloor, run.floor); run.cleared = []; run.pos = null; run.hp = G.P.hp; run.mana = G.P.mana; enterFloor(false); save();
}
function home(kind, cause) { if (!G.on) return; G.on = false; S.run.pos = null; const sum = comeHome(kind, cause); save(); ev('home', { sum }); }

// ---- damage
function dmgOf(id) { const sp = SPELLS[id] || COMBOS[id], st = G.st; if (isCombo(id)) { const p = sp.parts; return (dmgOf(p[0]) + dmgOf(p[1])) * (id === 'firestorm' ? .55 : .8); } return (sp.dmg || 0) * rankMult(rankOf(id)) * runeMult(st, sp.rune); }
function hit(e, d, rune, o = {}) {
  if (e.dead || e.rise > 0) return; if (!e.aggro) wake(e); if (e.aff === 'shielded') d *= .6; if (e.boss && e.guard) d *= .5;
  e.hp -= d; e.fl = .12; S.run.dmgBy[rune] = (S.run.dmgBy[rune] || 0) + d;
  if (o.kb && !e.boss) { const a = Math.atan2(e.x - (o.fx ?? G.P.x), e.z - (o.fz ?? G.P.z)), k = o.kb / (e.named ? 3 : 1); e.kbx = Math.sin(a) * k; e.kbz = Math.cos(a) * k; }
  if (o.burn) e.burn = { dps: Math.max(o.burn, e.burn ? e.burn.dps : 0), t: 3 };
  if (o.stun && !e.boss) e.stun = Math.max(e.stun || 0, o.stun * (e.named ? .4 : 1));
  if (e.hp <= 0) kill(e, rune);
}
function nova(x, z, rad, d, rune, o = {}) { for (const e of G.foes) if (Math.hypot(e.x - x, e.z - z) < rad + e.r) hit(e, d, rune, { ...o, fx: x, fz: z }); G.parts.push({ ring: 1, x, z, r: .3, R: rad, t: .35, T: .35, col: RUNES[rune].col }); G.shake = Math.max(G.shake, .25); }
function burst(x, z, col, n = 8, y = .8) { for (let i = 0; i < n; i++) { const a = R0() * 6.28, s = 2 + R0() * 4; G.parts.push({ x, y, z, vx: Math.sin(a) * s, vy: 2 + R0() * 3, vz: Math.cos(a) * s, t: .5, T: .5, col, s: .1 + R0() * .08 }); } }
function kill(e, rune) {
  e.dead = 1; const run = S.run, T = TIER(run.tier), st = G.st, F = FOES[e.type];
  run.kills++; run.killsBy[rune] = (run.killsBy[rune] || 0) + 1;
  if (!S.meta.seen[e.type]) { S.meta.seen[e.type] = 1; run.firstKills.push(e.type); }
  if (st.killHeal) G.P.hp = Math.min(st.hp, G.P.hp + 1);
  burst(e.x, e.z, e.elite ? '#ffd27a' : '#d8ccb0', e.boss ? 40 : e.named ? 20 : 7);
  const xp = F.xp * (e.elite ? 4 : 1) * (1 + .2 * (run.tier - 1)) * (e.kid ? .5 : 1); for (let i = 0; i < Math.min(6, Math.ceil(xp / 3)); i++) drop('xp', e, xp / Math.min(6, Math.ceil(xp / 3)));
  const g = e.kid ? 0 : Math.floor((F.gold[0] + R0() * (F.gold[1] - F.gold[0])) * T.gold * (1 + st.gold / 100) * (e.elite ? 2 : 1) + R0()); if (g > 0) for (let i = 0; i < Math.min(8, g); i++) drop('gold', e, g / Math.min(8, g));
  const boost = T.loot + (e.elite ? .6 : 0) + (e.named ? 1 : 0) + (e.boss ? 1.6 : 0);
  if (e.boss) { for (let i = 0; i < 2; i++) drop('item', e, 0, genItem(R0, run.tier, boost)); drop('tablet', e); if (!S.meta.disc.eggOnce || R0() < .3) { S.meta.disc.eggOnce = 1; drop('egg', e); } run.bossKilled = 1; G.boss = null; bossDown(e); }
  else if (e.named) { run.named++; drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < .5) drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < .35) drop('tablet', e); }
  else if (e.elite) { if (R0() < .25) drop('item', e, 0, genItem(R0, run.tier, boost)); if (R0() < .1) drop('tablet', e); }
  else if (!e.kid && R0() < .012 * (1 + T.loot)) drop('item', e, 0, genItem(R0, run.tier, boost));
  if (e.aff === 'vengeful') for (let i = 0; i < 8; i++) eshot(e.x, e.z, i / 8 * 6.28, 5, 8 * T.dmg, '#b9a6ff');
  if (e.type === 'grave') { run.graves++; for (const c of G.foes) if (c.parent === e) c.parent = null; }
  if (R0() < (e.boss ? 1 : e.named ? .4 : e.type === 'grave' ? .15 : .03)) drop('heal', e);
  if (e.room != null) setTimeout(() => roomDone(e.room), 0);
}
function bossDown(e) {
  if (!S.meta.disc.stone) discover('stone');
  G.shake = 1; for (let i = 0; i < 4; i++) burst(e.x + (R0() - .5) * 3, e.z + (R0() - .5) * 3, '#ffd34d', 20, 1.5);
  ev('bossDown');
}
function drop(kind, e, v = 0, it = null) { const a = R0() * 6.28, s = kind === 'item' || kind === 'tablet' || kind === 'egg' ? 1.2 + R0() : .4 + R0() * 1.4; G.drops.push({ kind, x: e.x + Math.sin(a) * s * .3, z: e.z + Math.cos(a) * s * .3, vx: Math.sin(a) * s * 2, vz: Math.cos(a) * s * 2, v, it, t: 0, pull: 0 }); }

// ---- spells that fire on their own while you aim
const SHOT = { firebolt: '#ff8a3a', ember: '#ffb347', galeblade: '#c8fff0', shard: '#d8b47a', crescent: '#ffb347', firestorm: '#ff9a3a' };
function shot(o) { G.shots.push({ life: 1, hits: new Set(), pierce: 0, ...o }); }
function castAttack(id, a) {
  const P = G.P, st = G.st, r = rankOf(id), pierce = st.pierce, area = 1 + st.area / 100, D = dmgOf(id), x = P.x + Math.sin(a) * .6, z = P.z + Math.cos(a) * .6, slow = st.uniq.bogiron ? .8 : 1;
  const spread = (n, gap, f) => { for (let i = 0; i < n; i++) f(a + (i - (n - 1) / 2) * gap); };
  if (id === 'firebolt') spread(1 + st.proj, .16, b => shot({ x, z, vx: Math.sin(b) * 15 * slow, vz: Math.cos(b) * 15 * slow, r: .3, dmg: D, rune: 'flame', pierce, burn: D * (r >= 3 ? .5 : .3), boom: r >= 5 ? 1.7 * area : 0, life: 1.1, col: SHOT.firebolt, size: .3 }));
  else if (id === 'ember') { const n = 5 + (r >= 3 ? 2 : 0) + st.proj * 2; spread(n, .9 / n * area, b => shot({ x, z, vx: Math.sin(b) * 12, vz: Math.cos(b) * 12, r: .25, dmg: D, rune: 'flame', pierce, burn: r >= 5 ? D * .4 : 0, life: .42 * area, col: SHOT.ember, size: .2 })); }
  else if (id === 'galeblade') { const w = (r >= 5 ? 1 : .55) * area, pairs = st.uniq.whistle ? 2 : 1; spread(1 + st.proj, .2, b => { for (let k = 0; k < pairs; k++) { const off = (k - (pairs - 1) / 2) * .7; shot({ x: x + Math.cos(b) * off, z: z - Math.sin(b) * off, vx: Math.sin(b) * 17 * slow, vz: Math.cos(b) * 17 * slow, r: w, dmg: D, rune: 'wind', pierce: 2 + (r >= 3 ? 1 : 0) + pierce, kb: 4, burn: st.searing ? D * .35 : 0, life: .8, col: SHOT.galeblade, cres: 1, size: w * 1.5, ry: b }); } }); }
  else if (id === 'shard') spread(1 + st.proj, .2, b => shot({ x, z, vx: Math.sin(b) * 10 * slow, vz: Math.cos(b) * 10 * slow, r: .38, dmg: D, rune: 'stone', pierce, stun: r >= 3 ? 1 : .6, split: r >= 5, life: 1.3, col: SHOT.shard, size: .36 }));
  else if (id === 'crescent') spread(1 + Math.floor(st.proj / 2), .25, b => shot({ x, z, vx: Math.sin(b) * 15, vz: Math.cos(b) * 15, r: 1.1 * area, dmg: D, rune: 'flame', pierce: 99, kb: 2, burn: D * .4, life: .9, col: SHOT.crescent, cres: 1, size: 1.7 * area, ry: b }));
  else if (id === 'firestorm') { const n = 8 + st.proj * 2; for (let i = 0; i < n; i++) shot({ x: P.x, z: P.z, spiral: { cx: P.x, cz: P.z, a: a + i / n * 6.28, t: 0, sp: 5.5 * area }, vx: 0, vz: 0, r: .4, dmg: D, rune: 'flame', pierce: 3 + pierce, burn: D * .4, life: 1.4, col: SHOT.firestorm, size: .3 }); }
  P.at = .25; ev('cast', { id });
}
function eshot(x, z, a, spd, dmg, col = '#9affe0', size = .3) { G.shots.push({ enemy: 1, x, z, vx: Math.sin(a) * spd, vz: Math.cos(a) * spd, r: size, dmg, life: 4, col, size }); }

// ---- foes
function spawn(type, x, z, o = {}) {
  const F = FOES[type], T = TIER(S.run.tier), e = { type, x, z, hp: F.hp * T.hp, max: F.hp * T.hp, spd: F.spd, dmg: F.dmg * T.dmg, r: F.r, ph: R0() * 6, at: 0, cd: 1 + R0(), fl: 0, rise: .8, kbx: 0, kbz: 0, face: 0, mv: 0, v: (R0() * 4) | 0, named: F.named, boss: F.boss, ...o };
  if (e.elite) { e.hp *= 4; e.max *= 4; e.aff = e.aff || Object.keys(ELITE_AFFIX)[(R0() * 4) | 0]; if (e.aff === 'swift') e.spd *= 1.4; }
  e.kind = F.spawner ? 's:spawner' : RD.foeKind(F.model, F.anim, e.v); e.scale = (F.scale || 1) * (e.elite ? 1.22 : 1); if (e.aggro == null) e.aggro = e.room == null ? 1 : 0;
  G.foes.push(e); return e;
}
const BUDGET = { rat: 1, bones: 2, drowned: 3, wight: 3 };
function startRoom(rm) {
  const run = S.run, i = G.map.rooms.indexOf(rm), tierK = 1 + .25 * (run.tier - 1);
  G.active = rm; G.shut = new Set(rm.ring); rm.waves = []; G.P.hitRoom = 0;
  if (rm.type === 'boss') { rm.bossT = 1.4; rm.budget = 0; }
  else { rm.budget = Math.round((26 + 10 * (run.floor - 1)) * tierK); if (rm.type === 'elite') rm.named = REGIONS[run.region].named[(run.seed + run.floor) % 2]; }
  rm.waveT = .6; ev('roomStart', { type: rm.type });
}
function spawnWave(rm) {
  const run = S.run, mix = REGIONS[run.region].mix, P = G.P; let pts = Math.min(rm.budget, 12 + run.floor * 3 + run.tier * 2);
  if (rm.named) { const s = spotIn(G.map, rm, R0, P.x, P.z, 7); spawn(rm.named, s.x, s.z); rm.named = null; }
  while (pts > 0 && rm.budget > 0) { let tot = 0; for (const [, w] of mix) tot += w; let x = R0() * tot, t = mix[0][0]; for (const [k, w] of mix) if ((x -= w) <= 0) { t = k; break; }
    const c = BUDGET[t]; pts -= c; rm.budget -= c; const s = spotIn(G.map, rm, R0, P.x, P.z, 5);
    const n = t === 'rat' ? 2 : 1; for (let k = 0; k < n; k++) spawn(t, s.x + k * .8, s.z, { elite: t !== 'rat' && R0() < .035 + .02 * run.tier }); }
}
function clearRoom(rm) {
  const run = S.run, i = G.map.rooms.indexOf(rm); rm.cleared = true; G.active = null; G.shut = null; run.cleared.push(i); run.roomsCleared++;
  if (!G.P.hitRoom && rm.type !== 'start') run.nohit = 1;
  if (rm.type === 'boss') { G.stair = { x: rm.cx, z: rm.cz, home: 1 }; }
  else G.chests.push({ x: rm.cx, z: rm.cz, open: 0, rich: 1, room: i });
  ev('roomClear'); save();
}

// ---- the frame
export function update(dt, inp) {
  if (!G.on || G.pause) return; const run = S.run, P = G.P, st = G.st, map = G.map; G.t += dt;
  if (P.hp <= 0) return;
  // movement
  const shut = G.shut; let mx = inp.mx, mz = inp.mz; const ml = Math.hypot(mx, mz);
  if (P.recall && (ml > .2)) { P.recall = 0; ev('recallCancel'); }
  if (P.dash) { const d = P.dash, s = d.spd * dt; move(map, P, Math.sin(d.a) * s, Math.cos(d.a) * s, .35, shut); d.t -= dt;
    if (d.id === 'blazingdash' && (d.trail -= dt) <= 0) { d.trail = .04; G.hz.push({ x: P.x, z: P.z, r: 1 * (1 + st.area / 100), t: 2.5, dps: dmgOf('blazingdash') * .6, rune: 'flame', col: '#ff7a2a' }); }
    if (d.t <= 0) { P.dash = null; if (d.id === 'blazingdash') nova(P.x, P.z, 3.2 * (1 + st.area / 100), dmgOf('blazingdash'), 'flame', { kb: 5, burn: dmgOf('blazingdash') * .3 }); else if (d.r >= 5) nova(P.x, P.z, 2.5, 6, 'wind', { kb: 7 }); } }
  else if (ml > .05) { const k = Math.min(1, ml), spd = st.move * (P.slow > 0 ? .6 : 1) * (P.recall ? 0 : 1); P.moveA = Math.atan2(mx, mz); move(map, P, mx / ml * k * spd * dt, mz / ml * k * spd * dt, .35, shut); P.mv = k; P.ph += dt * 9 * k; }
  else P.mv = 0;
  P.slow -= dt; P.inv -= dt; P.fl = Math.max(0, P.fl - dt * 4); P.at = Math.max(0, P.at - dt); if (P.skin > 0) P.skin -= dt; if (P.ward && (P.ward.t -= dt) <= 0) P.ward = null;
  for (const k in P.cds) P.cds[k] = Math.max(0, P.cds[k] - dt * (1 + 0));
  P.mana = Math.min(st.mana, P.mana + st.regen * dt);
  // aim: the right stick or the mouse; auto-aim takes the nearest foe
  let aim = null; if (inp.aim) aim = inp.aimA;
  if (S.settings.autoAim || inp.auto) { let best = null, bd = 13; for (const e of G.foes) { if (e.dead || e.rise > 0) continue; const d = dist(e, P); if (d < bd) { bd = d; best = e; } } if (best && (!inp.aim || inp.auto)) aim = Math.atan2(best.x - P.x, best.z - P.z); }
  if (aim != null) P.face = aim; else if (ml > .05) P.face = P.moveA;
  G.aimA = aim;
  const b = build();
  // only the selected attack fires; it costs mana every cast, and the bar refills slowly
  if (b) { for (const id of b.attack) P.atk[id] = Math.max(0, (P.atk[id] || 0) - dt); if (P.sel >= b.attack.length) P.sel = 0;
    const id = b.attack[P.sel]; P.dry = Math.max(0, P.dry - dt);
    if (id && aim != null && !P.recall && !P.dash && P.atk[id] <= 0) { const sp = SPELLS[id] || COMBOS[id], cost = manaCost(id);
      if (P.mana >= cost) { P.mana -= cost; P.atk[id] = sp.cd / (1 + st.cast / 100); castAttack(id, aim); } else P.dry = .4; } }
  // recall
  if (P.recall) { P.recall -= dt; if (R0() < .5) G.parts.push({ x: P.x + (R0() - .5) * 1.4, y: 0, z: P.z + (R0() - .5) * 1.4, vx: 0, vy: 3, vz: 0, t: .7, T: .7, col: '#ffd34d', s: .08 }); if (P.recall <= 0) { P.recall = 0; return home('recall'); } }
  // rooms
  if (!G.active) { const rm = roomAt(map, P.x, P.z, 1.6); if (rm && !rm.cleared && (rm.type === 'trap' || rm.type === 'elite' || rm.type === 'boss')) startRoom(rm); }
  // what you have seen, for the map
  for (const rm of map.rooms) if (!rm.seen && P.x > rm.x0 - 3 && P.x < rm.x1 + 3 && P.z > rm.z0 - 3 && P.z < rm.z1 + 3) { rm.seen = true; run.seen.push(rm.i); }
  // the dead find their way to you
  if ((G.flowT -= dt) <= 0) { G.flowT = .25; flowField(map, P.x, P.z, 90, shut); }
  const rm = G.active;
  if (rm) {
    if (rm.type === 'boss') { if (rm.bossT > 0 && (rm.bossT -= dt) <= 0) { const e = spawn('boss', rm.cx, rm.z0 + 6); e.rise = 1.4; G.boss = e; ev('boss', { name: FOES.boss.name }); } }
    else { rm.waveT -= dt; const alive = G.foes.filter(e => !e.dead).length; if (rm.budget > 0 && (rm.waveT <= 0 || alive <= 2)) { spawnWave(rm); rm.waveT = 9; } }
    if (rm.type === 'boss' ? (rm.bossT <= 0 && !G.foes.some(e => !e.dead && e.boss) && run.bossKilled) : (rm.budget <= 0 && !G.foes.some(e => !e.dead))) { G.foes = G.foes.filter(e => !e.dead); clearRoom(rm); }
  }
  updateFoes(dt); updateShots(dt); updateHazards(dt); updateDrops(dt); updateFamiliar(dt);
  // chests and the stair
  for (const c of G.chests) if (!c.open && Math.hypot(c.x - P.x, c.z - P.z) < 1.6) { c.open = 1; if (c.room != null) run.chests.push(run.floor + ':' + c.room); const T = TIER(run.tier); { const g = Math.round((c.rich ? 5 + R0() * 2 : 3 + R0() * 2) * T.gold * (1 + st.gold / 100)), n = Math.min(g, 6); for (let i = 0; i < n; i++) drop('gold', c, g / n); } if (c.rich || R0() < .35) drop('item', c, 0, genItem(R0, run.tier, T.loot + (c.rich ? 1 : 0))); if (c.rich && R0() < .3) drop('tablet', c); burst(c.x, c.z, '#ffd27a', 16); ev('chest'); }
  G.onStair = G.stair && Math.hypot(G.stair.x - P.x, G.stair.z - P.z) < 2;
  // particles
  for (const p of G.parts) { p.t -= dt; if (!p.ring) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 9 * dt; } }
  G.parts = G.parts.filter(p => p.t > 0); if (G.parts.length > 300) G.parts.splice(0, G.parts.length - 300);
  G.shake = Math.max(0, G.shake - dt * 2.5);
  run.pos = { x: P.x, z: P.z }; run.hp = P.hp; run.mana = P.mana;
}
function hurtPlayer(d, src, melee) {
  const P = G.P, st = G.st; if (P.inv > 0 || P.dash || P.hp <= 0) return false;
  if (P.ward) { P.ward.n--; burst(P.x, P.z, '#c8fff0', 8); if (P.ward.n <= 0) P.ward = null; return 'ward'; }
  d *= (1 - st.armor / 100) * (P.skin > 0 ? .5 : 1); P.hp -= d; P.inv = .45; P.fl = 1; P.hitRoom = 1; G.shake = Math.max(G.shake, .35); ev('hurt');
  if (P.recall) { P.recall = 0; ev('recallCancel'); }
  if (melee && P.thorns && P.skin > 0 && melee.hp) hit(melee, 20, 'stone');
  if (P.hp <= 0) { P.hp = 0; S.run.dead = src || 'something in the dark'; S.run.hp = 0; save(); burst(P.x, P.z, '#ffd34d', 30, 1); setTimeout(() => home('death', src), 1100); }
  return true;
}
function updateFoes(dt) {
  const P = G.P, map = G.map, shut = G.shut, T = TIER(S.run.tier), proom = roomAt(map, P.x, P.z, -1);
  for (const e of G.foes) {
    if (e.dead) continue; e.fl = Math.max(0, e.fl - dt); e.at = Math.max(0, e.at - dt * 2);
    if (e.rise > 0) { e.rise -= dt; continue; }
    if (e.burn) { const d = e.burn.dps * dt; e.burn.t -= dt; if (e.burn.t <= 0) e.burn = null; hit(e, d, 'flame'); if (e.dead) continue; if (R0() < dt * 6) G.parts.push({ x: e.x, y: 1, z: e.z, vx: 0, vy: 2, vz: 0, t: .4, T: .4, col: '#ff8a3a', s: .1 }); }
    if (e.kbx || e.kbz) { move(map, e, e.kbx * dt * 6, e.kbz * dt * 6, e.r * .8, shut); e.kbx *= .82; e.kbz *= .82; if (Math.abs(e.kbx) + Math.abs(e.kbz) < .05) e.kbx = e.kbz = 0; }
    if (e.stun > 0) { e.stun -= dt; e.mv = 0; continue; }
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, F = FOES[e.type];
    let want = 0; e.cd -= dt;
    // the sleeping wake when you come near, and wake their whole room
    if (!e.aggro) { if (d < 8.5 || (d < 13 && proom && proom.i === e.room)) wake(e); else { e.mv = 0; continue; } }
    // a restless grave raises the dead while you are near it
    if (F.spawner) { e.at = Math.max(0, e.at - dt); if (d < 17 && e.cd <= 0) { const kids = G.foes.filter(c => !c.dead && c.parent === e).length; e.cd = 3.4 / (1 + .15 * (S.run.tier - 1));
        if (kids < 4) { const mix = REGIONS[S.run.region].mix, t = mix[Math.floor(R0() * mix.length)][0]; const c = spawn(t, e.x + (R0() - .5) * 2, e.z + (R0() - .5) * 2, { parent: e, kid: 1, rise: .7 }); c.aggro = 1; burst(e.x, e.z, '#b48cff', 8, .4); } } continue; }
    if (e.boss) { bossAI(e, dt, d); continue; }
    if (F.ranged) { want = d > 8 ? 1 : d < 5 ? -1 : 0; if (e.cd <= 0 && d < 12) { e.cd = 2.2; e.at = 1; eshot(e.x, e.z, Math.atan2(dx, dz), 7.5, e.dmg); } }
    else if (F.caster) { want = d > 7 ? 1 : d < 4 ? -.6 : 0; if (e.cd <= 0) { e.cd = 2.2; e.at = 1; for (let k = -1; k <= 1; k++) eshot(e.x, e.z, Math.atan2(dx, dz) + k * .3, 6, e.dmg, '#b6ff3a'); if (R0() < .4 && G.foes.filter(f => !f.dead).length < 30) for (let k = 0; k < 3; k++) spawn('rat', e.x + (R0() - .5) * 2, e.z + (R0() - .5) * 2); } }
    else if (F.charger && e.charge) { const c = e.charge; c.t -= dt; if (c.t > 0 && c.go) { move(map, e, Math.sin(c.a) * 13 * dt, Math.cos(c.a) * 13 * dt, e.r * .8, shut); e.mv = 1; e.ph += dt * 14; if (d < e.r + .7 && !c.hit) { c.hit = 1; hurtPlayer(e.dmg * 1.3, F.name, e); } } else if (c.t <= 0 && !c.go) { c.go = 1; c.t = .55; } else if (c.t <= 0) e.charge = null; e.face = c.a; continue; }
    else { want = 1; if (F.charger && e.cd <= 0 && d < 10 && d > 3) { e.cd = 5; e.charge = { a: Math.atan2(dx, dz), t: .75 }; G.tele.push({ line: 1, x: e.x, z: e.z, a: e.charge.a, len: 10, w: e.r * 2, t: .75, T: .75 }); continue; } }
    // melee
    const reach = e.r + .75;
    if (!F.ranged && !F.caster && d < reach + .2) { want = 0; if (e.wind == null && e.cd <= 0) { e.wind = .35; e.at = 1; } }
    if (e.wind != null) { e.wind -= dt; if (e.wind <= 0) { e.wind = null; e.cd = 1.0; if (d < reach + .5) hurtPlayer(e.dmg, F.name, e); } }
    // steer: straight at you when close, otherwise along the paths of the floor; keep apart from each other
    let ux = dx / d, uz = dz / d; if (want > 0 && d > 3) { const a = flowDir(map, e.x, e.z); if (a != null) { ux = Math.sin(a); uz = Math.cos(a); } }
    let sx = ux * want, sz = uz * want;
    for (const o of G.foes) { if (o === e || o.dead || Math.abs(o.x - e.x) > 2 || Math.abs(o.z - e.z) > 2) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), m = e.r + o.r; if (od < m && od > .001) { sx += ox / od * (m - od) * 2; sz += oz / od * (m - od) * 2; } }
    const sl = Math.hypot(sx, sz); if (sl > .01) { const spd = e.spd * (e.wind != null ? .2 : 1); move(map, e, sx / Math.max(1, sl) * spd * dt, sz / Math.max(1, sl) * spd * dt, e.r * .8, shut); e.mv = Math.min(1, sl); e.ph += dt * 8 * e.spd / 2.5; }
    else e.mv = 0;
    e.face = Math.atan2(dx, dz);
    if (e.aff === 'burning' && (e.trail = (e.trail || 0) - dt) <= 0) { e.trail = .5; G.hz.push({ x: e.x, z: e.z, r: .8, t: 2.5, edps: 6 * T.dmg, col: '#ff5a1a' }); }
  }
  G.foes = G.foes.filter(e => !e.dead || false);
}
// The Barrow-Reeve: sweeps when close, throws rings of bone, raises the dead, and brings graves down on you.
function bossAI(e, dt, d) {
  const P = G.P, map = G.map, ph2 = e.hp < e.max * .5, k = ph2 ? .72 : 1;
  if (ph2 && !e.ph2) { e.ph2 = 1; ev('bossPhase'); G.shake = .8; }
  e.face = Math.atan2(P.x - e.x, P.z - e.z);
  if (e.act) { const a = e.act; a.t -= dt; e.mv = 0;
    if (a.k === 'sweep' && a.t <= 0) { if (d < 3.6 && Math.abs(angDiff(Math.atan2(P.x - e.x, P.z - e.z), a.a)) < 1.1) hurtPlayer(e.dmg * 1.4, FOES.boss.name, e); e.act = null; e.cd = .8 * k; }
    else if (a.k === 'volley' && a.t <= 0) { const n = ph2 ? 18 : 12; for (let i = 0; i < n; i++) eshot(e.x, e.z, i / n * 6.28 + G.t, 6, e.dmg * .8, '#d8ccb0', .35); if (ph2 && !a.twice) { a.twice = 1; a.t = .5; } else { e.act = null; e.cd = 1.2 * k; } }
    else if (a.k === 'summon' && a.t <= 0) { const n = G.foes.filter(f => !f.dead && f.type === 'bones').length; for (let i = 0; i < Math.min(4, 10 - n); i++) { const s = spotIn(map, G.active, R0, P.x, P.z, 3); spawn('bones', s.x, s.z); } e.act = null; e.cd = 1 * k; }
    else if (a.k === 'slam' && a.t <= 0) { e.act = null; e.cd = 1.4 * k; }
    return; }
  if (e.cd > 0) { const spd = e.spd * (ph2 ? 1.25 : 1); if (d > 2.6) { move(map, e, Math.sin(e.face) * spd * dt, Math.cos(e.face) * spd * dt, e.r * .8, G.shut); e.mv = 1; e.ph += dt * 6; } else e.mv = 0; return; }
  const roll = R0();
  if (d < 3.6) { e.act = { k: 'sweep', t: .65 * k, a: e.face }; e.at = 1; G.tele.push({ cone: 1, x: e.x, z: e.z, a: e.face, r: 3.6, t: .65 * k, T: .65 * k }); }
  else if (roll < .35) { e.act = { k: 'volley', t: .7 }; e.at = 1; G.tele.push({ circle: 1, x: e.x, z: e.z, r: 1.6, t: .7, T: .7, col: '#d8ccb0' }); }
  else if (roll < .55) { e.act = { k: 'summon', t: .9 }; e.at = 1; burst(e.x, e.z, '#b9a6ff', 20); }
  else { e.act = { k: 'slam', t: 1.0 }; const n = ph2 ? 5 : 3; for (let i = 0; i < n; i++) { const x = P.x + (i ? (R0() - .5) * 6 : 0), z = P.z + (i ? (R0() - .5) * 6 : 0); G.tele.push({ circle: 1, x, z, r: 2.2, t: 1.0, T: 1.0, col: '#ff4a3a', dmg: e.dmg * 1.5 }); } }
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; return d; };
function updateShots(dt) {
  const P = G.P, map = G.map;
  for (const s of G.shots) {
    s.life -= dt; if (s.life <= 0) continue;
    if (s.spiral) { const q = s.spiral; q.t += dt; const rr = 1 + q.sp * q.t, a = q.a + q.t * 2.6; s.x = q.cx + Math.sin(a) * rr; s.z = q.cz + Math.cos(a) * rr; }
    else { s.x += s.vx * dt; s.z += s.vz * dt; if (!free(map, s.x, s.z) && !s.cres) { s.life = 0; if (s.boom) nova(s.x, s.z, s.boom, s.dmg * .5, s.rune); burst(s.x, s.z, s.col, 4, .6); continue; } }
    if (s.enemy) { if (Math.hypot(s.x - P.x, s.z - P.z) < s.r + .4) { const h = hurtPlayer(s.dmg, 'a thrown curse'); if (h === 'ward' && P.ward && P.ward.reflect) { s.enemy = 0; s.vx *= -1.4; s.vz *= -1.4; s.rune = 'wind'; s.hits = new Set(); s.life = 2; } else if (h) s.life = 0; } continue; }
    for (const e of G.foes) { if (e.dead || e.rise > 0 || s.hits.has(e)) continue; if (Math.hypot(e.x - s.x, e.z - s.z) < e.r + s.r) {
      s.hits.add(e); hit(e, s.dmg, s.rune, { kb: s.kb, burn: s.burn, stun: s.stun, fx: s.x - s.vx * .05, fz: s.z - s.vz * .05 }); burst(s.x, s.z, s.col, 3, .9);
      if (s.boom) { nova(s.x, s.z, s.boom, s.dmg * .5, s.rune); s.boom = 0; }
      if (s.split) { s.split = 0; const a0 = Math.atan2(s.vx, s.vz); for (const k of [-.6, 0, .6]) shot({ x: s.x, z: s.z, vx: Math.sin(a0 + k) * 9, vz: Math.cos(a0 + k) * 9, r: .25, dmg: s.dmg * .4, rune: s.rune, life: .5, col: s.col, size: .2, hits: new Set([e]) }); }
      if (s.pierce-- <= 0) { s.life = 0; break; } } }
  }
  G.shots = G.shots.filter(s => s.life > 0); if (G.shots.length > 400) G.shots.splice(0, G.shots.length - 400);
  // telegraphs land
  for (const t of G.tele) { t.t -= dt; if (t.t <= 0 && t.dmg && !t.done) { t.done = 1; if (Math.hypot(P.x - t.x, P.z - t.z) < t.r) hurtPlayer(t.dmg, FOES.boss.name); burst(t.x, t.z, '#a89a78', 14, .3); G.shake = Math.max(G.shake, .4); } }
  G.tele = G.tele.filter(t => t.t > 0);
}
function updateHazards(dt) {
  const P = G.P;
  for (const h of G.hz) { h.t -= dt; h.tick = (h.tick || 0) - dt; if (h.tick > 0) continue; h.tick = .25;
    if (h.edps) { if (Math.hypot(P.x - h.x, P.z - h.z) < h.r + .3) hurtPlayer(h.edps * .5, 'burning ground'); continue; }
    for (const e of G.foes) if (!e.dead && Math.hypot(e.x - h.x, e.z - h.z) < h.r + e.r) hit(e, h.dps * .25, h.rune, { burn: h.dps * .3 }); }
  G.hz = G.hz.filter(h => h.t > 0);
}
function updateDrops(dt) {
  const P = G.P, st = G.st, run = S.run;
  for (const d of G.drops) {
    d.t += dt; if (d.vx || d.vz) { d.x += d.vx * dt; d.z += d.vz * dt; d.vx *= .9; d.vz *= .9; if (Math.abs(d.vx) + Math.abs(d.vz) < .05) d.vx = d.vz = 0; }
    const dd = Math.hypot(P.x - d.x, P.z - d.z);
    if ((d.kind === 'xp' || d.kind === 'gold' || (d.kind === 'heal' && P.hp < st.hp)) && d.t > .3 && (dd < st.pickup || d.pull)) { d.pull = 1; const s = Math.min(1, dt * 14); d.x += (P.x - d.x) * s; d.z += (P.z - d.z) * s; }
    if (dd < (d.kind === 'item' || d.kind === 'tablet' || d.kind === 'egg' ? 1.1 : .6) && d.t > .3) {
      if (d.kind === 'xp') gainXP(d.v);
      else if (d.kind === 'heal') { if (P.hp >= st.hp) continue; P.hp = Math.min(st.hp, P.hp + st.hp * .15); burst(P.x, P.z, '#ff6a6a', 8); }
      else if (d.kind === 'gold') { run.purse += Math.max(1, Math.round(d.v)); ev('gold'); }
      else if (d.kind === 'item') { if (run.bag.length >= 20) { if (!d.warned) { d.warned = 1; toast('Your bag is full.'); } continue; } run.bag.push(d.it); ev('loot', { it: d.it }); }
      else if (d.kind === 'tablet') { run.tablets++; ev('tablet'); }
      else if (d.kind === 'egg') { run.eggs.push(genFamiliar(R0, run.tier)); ev('egg'); }
      d.gone = 1; }
  }
  G.drops = G.drops.filter(d => !d.gone);
}
function gainXP(v) {
  const c = S.char, st = G.st; c.xp += v * (1 + st.xp / 100);
  while (c.xp >= xpNeed(c.level)) { c.xp -= xpNeed(c.level); c.level++; S.run.picks.push(1); G.P.hp = Math.min(st.hp, G.P.hp + st.hp * .25); ev('levelUp'); burst(G.P.x, G.P.z, '#ffd34d', 24, 1.2); }
  const f = c.equip.familiar; if (f && f.fam) { f.fam.xp += v * .5; if (f.fam.xp >= 40 * f.fam.lvl) { f.fam.xp = 0; f.fam.lvl++; toast(f.name + ' grows stronger.'); } }
}
function updateFamiliar(dt) {
  const f = G.fam, P = G.P; if (!f) return; const it = S.char.equip.familiar; if (!it) return;
  const tx = P.x + Math.sin(P.face + 2.2) * 1.4, tz = P.z + Math.cos(P.face + 2.2) * 1.4; f.x += (tx - f.x) * Math.min(1, dt * 4); f.z += (tz - f.z) * Math.min(1, dt * 4);
  f.t -= dt; if (f.t > 0) return; let best = null, bd = 8; for (const e of G.foes) { if (e.dead || e.rise > 0) continue; const d = Math.hypot(e.x - f.x, e.z - f.z); if (d < bd) { bd = d; best = e; } }
  if (!best) return; const lv = it.fam.lvl, a = Math.atan2(best.x - f.x, best.z - f.z);
  if (f.kind === 'wisp') { f.t = 1.1; hit(best, 6 + 3 * lv, 'wind'); G.parts.push({ zap: 1, x: f.x, z: f.z, x2: best.x, z2: best.z, t: .12, T: .12, col: '#c8ffb0' }); }
  else { f.t = 1.4; shot({ x: f.x, z: f.z, vx: Math.sin(a) * 11, vz: Math.cos(a) * 11, r: .22, dmg: 4 + 2 * lv, rune: 'flame', burn: 2 + lv, life: 1, col: '#ffb347', size: .18 }); }
}
// ---- drawing the world
export function draw() {
  if (!G.on && !G.dying) return; const P = G.P, fx = RD.fx, t = G.t;
  if (P) RD.draw('hero', P.x, 0, P.z, P.face, 1, P.ph, P.dash ? 1 : P.mv, P.at * 4, P.fl * .8 + (P.inv > 0 && P.inv % .2 < .1 ? .3 : 0));
  // where your spells will fly: a short trail of motes on the ground
  if (P && G.aimA != null && !P.dash) for (let i = 1; i <= 4; i++) fx.orb(P.x + Math.sin(G.aimA) * (1 + i * .9), .12, P.z + Math.cos(G.aimA) * (1 + i * .9), .09 - i * .012, '#ffe2a8');
  if (P && P.ward) for (let i = 0; i < P.ward.n; i++) { const a = t * 3 + i / P.ward.n * 6.28; fx.orb(P.x + Math.sin(a) * 1, 1.1, P.z + Math.cos(a) * 1, .14, '#c8fff0'); }
  if (P && P.skin > 0) fx.ring(P.x, P.z, 1.0, '#c8a06a', .3);
  if (P && P.recall) fx.ring(P.x, P.z, .4 + (2.5 - P.recall) * .5, '#ffd34d');
  for (const e of G.foes) { if (e.dead) continue; const y = e.rise > 0 ? -e.rise * 1.6 : 0; RD.draw(e.kind, e.x, y, e.z, e.face, e.scale, e.ph, e.mv, e.at, e.fl * 6 + (e.stun > 0 ? .25 : 0));
    if (e.elite) fx.ring(e.x, e.z, e.r * 1.6, ELITE_AFFIX[e.aff].col); if (e.burn) fx.flame(e.x, e.z, .5, '#ff7a2a'); }
  if (G.fam) RD.draw('fam:' + G.fam.kind, G.fam.x, .6 + Math.sin(t * 3) * .15, G.fam.z, P.face, 1, t * 4, 0, 0, 0);
  for (const s of G.shots) { if (s.cres) fx.crescent(s.x, .9, s.z, s.size, s.col, s.ry); else { fx.orb(s.x, .9, s.z, s.size, s.col); fx.halo(s.x, .05, s.z, s.size * 2.5, s.col); } }
  for (const h of G.hz) { if (h.wall || h.dps || h.edps) { for (let k = 0; k < 2; k++) fx.flame(h.x + Math.sin(t * 7 + k * 3 + h.x) * h.r * .4, h.z + Math.cos(t * 5 + k * 2 + h.z) * h.r * .4, (h.wall ? 1.4 : .7) * (.7 + .3 * Math.sin(t * 12 + k)), h.col); fx.disc(h.x, h.z, h.r, h.col); } }
  for (const tl of G.tele) { const k = 1 - tl.t / tl.T; if (tl.circle) { fx.disc(tl.x, tl.z, tl.r * k, tl.col || '#ff4a3a'); fx.ring(tl.x, tl.z, tl.r, tl.col || '#ff4a3a'); } else if (tl.line) { for (let i = 1; i <= 6; i++) fx.disc(tl.x + Math.sin(tl.a) * i * tl.len / 6, tl.z + Math.cos(tl.a) * i * tl.len / 6, tl.w * .55, '#ff4a3a'); } else if (tl.cone) { for (let i = -2; i <= 2; i++) fx.disc(tl.x + Math.sin(tl.a + i * .35) * tl.r * .6, tl.z + Math.cos(tl.a + i * .35) * tl.r * .6, tl.r * .35 * (.5 + k * .5), '#ff4a3a'); } }
  for (const p of G.parts) { const k = p.t / p.T; if (p.ring) fx.ring(p.x, p.z, p.r + (p.R - p.r) * (1 - k), p.col); else if (p.zap) { for (let i = 0; i <= 5; i++) fx.orb(p.x + (p.x2 - p.x) * i / 5 + (R0() - .5) * .3, 1 + (R0() - .5) * .3, p.z + (p.z2 - p.z) * i / 5, .08, p.col); } else fx.orb(p.x, p.y, p.z, p.s * k + .02, p.col); }
  for (const d of G.drops) { const bob = Math.sin(t * 4 + d.x) * .1;
    if (d.kind === 'xp') fx.gem(d.x, .35 + bob, d.z, .22, '#7ad8ff', t * 2); else if (d.kind === 'heal') { fx.orb(d.x, .45 + bob, d.z, .22, '#ff4a4a'); fx.halo(d.x, .05, d.z, .6, '#ff4a4a'); } else if (d.kind === 'gold') fx.coin(d.x, .2, d.z, .3, t * 3 + d.x);
    else if (d.kind === 'item') { fx.beam(d.x, d.z, 3, ['#d8d4cc', '#4aa8ff', '#b46aff', '#ff9a2a', '#5ad07a'][d.it.rar]); fx.gem(d.x, .5 + bob, d.z, .35, ['#d8d4cc', '#4aa8ff', '#b46aff', '#ff9a2a', '#5ad07a'][d.it.rar], t); }
    else if (d.kind === 'tablet') { RD.draw('s:tablet', d.x, bob, d.z, t, 1); fx.beam(d.x, d.z, 3, '#ffd27a'); }
    else if (d.kind === 'egg') { RD.draw('s:egg', d.x, bob, d.z, t * .5, 1); fx.beam(d.x, d.z, 3, '#c8ffb0'); } }
  for (const c of G.chests) RD.draw(c.open ? 's:chestOpen' : 's:chest', c.x, 0, c.z, 0, 1.1);
  if (G.stair) { RD.draw('s:stair', G.stair.x, 0, G.stair.z, 0, 1); fx.ring(G.stair.x, G.stair.z, 1.5 + Math.sin(t * 3) * .1, G.stair.home ? '#ffd34d' : '#8affe0'); }
  // a sealed trap room: rune-light bars across every way out
  if (G.active) { const W = G.map.W; for (const k of G.active.ring) { const x = k % W, z = Math.floor(k / W); if ((x + z) % 2) continue; fx.beam(x + .5, z + .5, 2.2 + Math.sin(t * 4 + x) * .2, '#b48cff', .1); } }
  for (const e of G.foes) if (!e.dead && FOES[e.type].spawner) { fx.ring(e.x, e.z, 1.3 + Math.sin(t * 3 + e.x) * .1, '#b48cff'); if (e.cd < .6 && e.aggro) fx.disc(e.x, e.z, 1.2, '#b48cff'); }
}
// for testing from the console: kill everything in the current fight
G.killAll = () => { for (const e of G.foes) if (!e.dead && e.rise <= 0) hit(e, 1e9, 'flame'); };
export function hpFrac(e) { return Math.max(0, e.hp / e.max); }
