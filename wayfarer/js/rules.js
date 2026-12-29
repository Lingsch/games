// Wayfarer: the rules that work on the save. Skills that rise by use, the pack, what you wear, effects, loot,
// the five crafts, prices, rest and levelling. Nothing here draws anything.
import { S, G, X, setState, clamp, mulberry32, strSeed, emit, dayOf } from './core.js';
import { SKILLS, SKILL_KEYS, RANKS, PEOPLES, CALLINGS, ITEMS, EFFECTS, LOOT, MATS } from './data.js';

// three journeys can be kept side by side; KEY is whichever one is being played
export const SLOTS = ['wayfarer-1', 'wayfarer-2', 'wayfarer-3']; export let KEY = SLOTS[0];
export const useSlot = i => { KEY = SLOTS[i] || SLOTS[0]; };
export const slotInfo = i => { try { const t = localStorage.getItem(SLOTS[i]); if (!t) return null; const o = JSON.parse(t); return o && o.skills ? { name: o.name || 'Wayfarer', lvl: o.lvl || 1, day: Math.floor((o.clock || 0) / 1440) + 1, old: (o.v || 1) < SAVE_V } : null; } catch (e) { return null; } };
export const SAVE_V = 2;      // Build 13.4: the new magic, skills and levelling need a new journey; older saves do not open
export function newGame(o) {
  const pe = PEOPLES[o.people], ca = CALLINGS[o.calling] || { kit: ['w_dagger_iron', 'c_tunic', 'p_heal'], spells: [] }, maj = (o.maj || ca.maj).slice(0, 5), skills = {};
  for (const k of SKILL_KEYS) skills[k] = { v: Math.max(1, 5 + (pe.sk[k] || 0)), xp: 0 }; for (const k of maj) skills[k].v += 20;
  setState({ v: SAVE_V, name: o.name || 'Wayfarer', people: o.people, calling: o.calling, maj, look: o.look || {}, clock: 8 * 60, cell: 'vale', pos: { x: 2, z: 62, yaw: Math.PI },
    base: { hp: pe.hp, mp: pe.mp, st: pe.st }, hp: pe.hp, mp: pe.mp, st: pe.st, lvl: 1, lvlPts: 0, lvlReady: false, attr: attrStart(o.people), need: { food: 0, rest: 0, cold: 0 }, skills, inv: [], eq: {}, gold: 30, spells: ca.spells.slice(), spell: ca.spells[0] || null, hot: [],
    fx: [], bounty: 0, quests: {}, journal: [], fac: {}, npc: {}, world: { fallOn: 1, picked: {}, cont: {}, taken: {}, unlocked: {}, dead: {}, lampsOut: {}, found: {}, ways: {}, flags: {}, drops: [] },
    ingr: {}, books: {}, runed: {}, powerDay: 0, mark: null, stats: { kills: 0, stolen: 0, murders: 0, jailed: 0 }, opts: deviceOpts() });
  for (const k of ca.kit) Array.isArray(k) ? addItem(k[0], k[1]) : addItem(k, 1);
  addItem('f_bread', 2); addItem('torch', 1); addItem('x_stones', 6);
  for (const e of S.inv.slice()) { const d = ITEMS[e.id]; if (d.type === 'weapon' && !S.eq.weapon && !d.tool) equip(e.id, true); else if (d.type === 'shield' && !ITEMS[S.eq.weapon]?.twoH) equip(e.id, true); else if (d.type === 'armor' && !S.eq[d.slot]) equip(e.id, true); else if (d.type === 'ammo') S.eq.ammo = e.id; }
  S.hot = [S.spells[0] ? { t: 'spell', id: S.spells[0] } : null, S.spells[1] ? { t: 'spell', id: S.spells[1] } : null, { t: 'item', id: 'p_heal' }, itemCount('p_mana') ? { t: 'item', id: 'p_mana' } : { t: 'item', id: 'f_bread' }].filter(Boolean);
}
export function save() { const p = G.player; if (p) { S.hp = p.hp; S.mp = p.mp; S.st = p.st; S.fx = p.fx.map(f => ({ id: f.id, mag: f.mag, t: f.t, a: f.a || 0 })); S.pos = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: +p.yaw.toFixed(2) }; S.cell = G.cell?.id || 'vale'; if (G.cell && !G.cell.outdoor) S.pos.out = G.cell.backTo; }
  const put = () => { localStorage.setItem(KEY, JSON.stringify(S)); return true; };
  try { return put(); } catch (e) { if (S.talkLog?.length > 60) { S.talkLog.splice(0, S.talkLog.length - 60); try { return put(); } catch (e2) { /* it was not that */ } }      // no room: the record of what has been said is the first thing to go
    console.warn('save failed', e); if (!(noRoom > Date.now())) { noRoom = Date.now() + 60000; X.toast?.('The game could not be saved. The browser has no more room for it.', 'warn'); } return false; } }
let noRoom = 0;
function retireAppleClue(save){
  const flags=save.world.flags;
  if(flags){
    delete flags.harryAppleSeen;
    delete flags.harryAppleLead;
  }
  const retired=new Set([
    'HARRY is cut around the stalk of a red apple at Odda’s. The leg of the first R bends back toward the A.',
    'Odda says a boy called Harry marked his growing apples. His mother comes to Halwick to sharpen scissors.'
  ]);
  if(save.journal)save.journal=save.journal.filter(entry=>!retired.has(entry.t));
}
export function load() { try { const t = localStorage.getItem(KEY); if (!t) return false; const o = JSON.parse(t); if (!o || !o.skills || (o.v || 1) < SAVE_V) return false; o.world.drops = o.world.drops || []; o.runed = o.runed || {}; { const sk = o.skills, cp = (to, from) => { if (!sk[to] && sk[from]) sk[to] = { ...sk[from] }; }; cp('axe', 'hafted'); cp('mace', 'hafted'); cp('blast', 'elem'); cp('touch', 'elem'); cp('shaping', 'elem'); for (const k of SKILL_KEYS) if (!sk[k]) sk[k] = { v: 5, xp: 0 }; o.maj = (o.maj || []).map(k => k === 'hafted' ? 'mace' : k === 'elem' ? 'blast' : k); } o.attr = o.attr || attrStart(o.people); o.opts = { ...(o.opts || {}), ...deviceOpts() }; retireAppleClue(o); X.settleWear?.(o.eq); setState(o); trimPair(); X.gradeScan?.(); X.enchScan?.(); X.spellScan?.(); return true; } catch (e) { console.warn('load failed', e); return false; } }
const OPTS = 'wayfarer-opts';
export const deviceOpts = () => { try { return JSON.parse(localStorage.getItem(OPTS) || '{}') || {}; } catch (e) { return {}; } };
export const keepOpts = () => { try { localStorage.setItem(OPTS, JSON.stringify(S.opts || {})); } catch (e) { /* no storage: the setting lasts for this visit */ } };
export const hasSave = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };

// ---------- skills ----------
export const sk = k => S.skills[k]?.v ?? 5;
export const hasPerk = (k, rank) => X.perkGate ? X.perkGate(k, rank) : S.skills[k].v >= rank * 25;      // Build 14.1: outside magic, a perk counts once it is taken (perks.js)
export const xpNeed = v => 6 + Math.pow(v, 1.5) * .55;
// ---------- the seven stats ----------
// Build 14.0: eight attributes, Morrowind style. Every skill-up counts toward the next level (a major skill a whole
// point, a minor half); at ten you rise at once (no sleeping on it). Rising: pick three attributes, each goes up five.
export const ATTRS = [['str', 'Strength', 'sword', 'Hit harder up close; carry more.'], ['agi', 'Agility', 'bow', 'Shoot harder; more stamina.'], ['end', 'Endurance', 'heart', 'More health, and more each level; more stamina.'],
  ['int', 'Intelligence', 'book', 'More magicka.'], ['wil', 'Willpower', 'spark', 'Magicka comes back faster; spells bite harder.'], ['per', 'Personality', 'speech', 'Better prices; people warm to you sooner.'], ['luk', 'Luck', 'star', 'A little better at everything left to chance.'], ['spd', 'Speed', 'run', 'You move faster on foot.']];
const ATTR_PEOPLE = { human: { per: 10, luk: 5 }, varr: { agi: 10, end: 5, spd: 10 }, grael: { str: 10, end: 5, spd: -10 }, sallow: { int: 10, wil: 5 } };
export const attrStart = people => { const o = {}; for (const [k] of ATTRS) o[k] = 40 + ((ATTR_PEOPLE[people] || {})[k] || 0); return o; };
export const at = k => (S.attr?.[k] ?? 40) + (X.attrFx?.(k) || 0);
export const luck = () => (at('luk') - 40) * .15;      // added to any percentage chance
export const LVL_PTS = 3, LVL_STEP = 5;      // three picks, five each

export function gain(k, amt) {
  const s = S.skills[k]; if (!s || s.v >= 100 || !(amt > 0)) return; const maj = S.maj.includes(k); s.xp += amt * (maj ? 1.6 : 1) * (hasFxP('wellfed') ? 1.1 : 1) * (X.xpK?.(k) ?? 1);
  while (s.v < 100 && s.xp >= xpNeed(s.v)) { s.xp -= xpNeed(s.v); s.v++; S.lvlPts += maj ? 1 : .5; X.toast?.(`${SKILLS[k].n} is now ${s.v}`, 'skill'); X.sfx?.('skill');
    S.skillUps = (S.skillUps || 0) + 1; if (S.skillUps % 25 === 0) { S.perkBonus = (S.perkBonus || 0) + 1; X.toast?.('Twenty-five skills risen: a perk point for the practice.', 'perk'); }      // Build 15.5 (Rod): a perk point for every 25 skill-ups, as well as the level's
    if (s.v % 25 === 0) X.toast?.(`${RANKS[s.v / 25]} of ${SKILLS[k].n}. ${SKILLS[k].g === 'Magic' ? `${RANKS[s.v / 25]} spells are yours to cast.` : `A new perk can be taken: ${SKILLS[k].perks[s.v / 25 - 1]}.`}`, 'perk');
    if (S.lvlPts >= 10 && !S.lvlReady) { S.lvlReady = true; X.toast?.('You have learned enough to rise a level.', 'perk'); } }
}
export function levelUp(spend = {}) { S.lvl++; S.lvlPts -= 10; S.lvlReady = S.lvlPts >= 10; const A = S.attr || (S.attr = attrStart(S.people));
  if (typeof spend === 'string') spend = [{ hp: 'end', mp: 'int', st: 'agi' }[spend] || 'end'];
  const picks = (Array.isArray(spend) ? spend : Object.keys(spend).filter(k => spend[k] > 0)).filter((k, i, a) => a.indexOf(k) === i && ATTRS.some(x => x[0] === k)).slice(0, LVL_PTS);
  for (const k of picks) A[k] = Math.min(100, (A[k] ?? 40) + LVL_STEP); S.lvlLog = [...(S.lvlLog || []), picks].slice(-60);
  S.base.hp += 4 + Math.floor(at('end') / 10); S.base.mp += 3; S.base.st += 4; const p = G.player; if (p) { p.hp = maxHp(); p.mp = maxMp(); p.st = maxSt(); } }

// ---------- the pack ----------
export const itemCount = id => id === 'gold' ? S.gold : (S.inv.find(i => i.id === id)?.n || 0);
// Each stolen unit travels with the mark of its theft. Ordinary units remain a count.
// Old saves know only the stolen count, so their unknown owners stay unknown.
function marks(e) {
  const s = Math.min(e.n, e.s || 0), a = (e.origins || []).slice(0, s);
  while (a.length < s) a.push(null);
  return a;
}
function marked(e, a) {
  e.s = a.length;
  if (e.s) e.origins = a; else delete e.origins;
}
// Associate the perception check with this transfer only. Two identical
// thefts on the same day can have entirely different witnesses.
const reports = new WeakMap();
export function theftUnits(source) {
  const ids = reports.get(source);
  reports.delete(source);
  return ids;
}
function stolenUnits(id, n, source) {
  if (!source || !n || id === 'gold') return [];
  S.stats.stolen = (S.stats.stolen || 0) + n;
  if (!source.owner || source.owner === 'nobody') return Array(n).fill(null);
  const ids = new Set();
  reports.set(source, ids);
  return Array.from({ length: n }, () => {
    const uid = 'p' + (S.world.propertyN = (S.world.propertyN || 0) + 1);
    const unit = { uid, item: id, owner: source.owner, source: source.id || source.cid || null, cell: G.cell?.id || S.cell, day: dayOf() };
    ids.add(uid);
    X.stolen?.(unit, ITEMS[id].val);
    return unit;
  });
}
// A source object is a new theft. An array is an existing transfer, with no new crime or stat.
export function addItem(id, n = 1, source = false) {
  if (!ITEMS[id] || n <= 0) return;
  if (id === 'gold') { S.gold += n; emit('item', id, n); return; }
  let e = S.inv.find(i => i.id === id);
  if (!e) S.inv.push(e = { id, n: 0, s: 0 });
  const incoming = Array.isArray(source) ? source.slice(0, n) : stolenUnits(id, n, source);
  if (incoming.length) marked(e, marks(e).concat(incoming));
  e.n += n;
  emit('item', id, n);
}
// Containers, pockets, merchant stock and evidence all use [item, count, optional marks].
export function putRow(list, id, n, origins = []) {
  let row = list.find(q => q[0] === id);
  if (!row) list.push(row = [id, 0]);
  row[1] += n;
  if (origins.length) row[2] = (row[2] || []).concat(origins);
}
export function takeRow(row, n, source = false, hotFirst = false) {
  if (!row || n < 1 || row[1] < n) return false;
  const [id, count, a = []] = row;
  const hot = hotFirst ? Math.min(n, a.length) : Math.max(0, n - (count - a.length));
  const origins = a.splice(0, hot);
  row[1] -= n;
  if (!a.length && row.length > 2) row.length = 2;
  addItem(id, n, origins.concat(stolenUnits(id, n - hot, source)));
  return true;
}
// whoever asks for fish does not mind which kind
export const FISHES = ['f_fish', 'f_mack', 'f_cod', 'f_bream', 'f_carp', 'f_reef'], fishCount = () => FISHES.reduce((a, k) => a + itemCount(k), 0), takeFish = n => { for (const k of FISHES) { const m = Math.min(n, itemCount(k)); if (m > 0) { removeItem(k, m); n -= m; } } };
// Two hands can share an item type, but they cannot share the last copy.
// Also repair saves made after a partial seizure by an older build.
function trimPair() {
  const id = S.eq?.left;
  if (!id || S.eq.weapon !== id || itemCount(id) >= 2) return false;
  delete S.eq.left;
  return true;
}
// Return the marks travelling with this quantity, or null on failure.
// Everyday use spends clean stock first. Fences take stolen stock first.
// An owner can instead request the exact unit by its mark.
export function takeItem(id, n = 1, prefer = false) {
  if (n <= 0) return null;
  if (id === 'gold') { if (S.gold < n) return null; S.gold -= n; return []; }
  const e = S.inv.find(i => i.id === id);
  if (!e || e.n < n) return null;
  const a = marks(e), exact = typeof prefer === 'string';
  const start = exact ? a.findIndex(m => m?.uid === prefer) : 0;
  if (start < 0 || (exact && n !== 1)) return null;
  const hot = prefer ? Math.min(n, a.length) : Math.max(0, n - (e.n - a.length));
  const moved = a.splice(start, hot);
  e.n -= n;
  marked(e, a);
  if (e.n <= 0) { S.inv.splice(S.inv.indexOf(e), 1); let ch = false; for (const k in S.eq) if (S.eq[k] === id) { delete S.eq[k]; ch = true; } if (ch) X.regear?.(); }
  else if (e.n === 1 && trimPair()) X.regear?.();
  return moved;
}
export function removeItem(id, n = 1) { return !!takeItem(id, n); }
export const isEquipped = id => { for (const k in S.eq) if (S.eq[k] === id) return true; return false; };
export function equip(id, quiet) {
  const d = ITEMS[id]; if (!d) return; let slot = null;
  if (d.type === 'weapon') { slot = 'weapon'; if (S.eq.left === id && itemCount(id) < 2) delete S.eq.left; if (d.twoH) { if (!X.bulwark?.()) delete S.eq.shield; delete S.eq.light; if (ITEMS[S.eq.left]?.twoH || !X.titanGrip?.()) delete S.eq.left; } } else if (d.type === 'shield') { slot = 'shield'; if (ITEMS[S.eq.weapon]?.twoH && !X.bulwark?.()) delete S.eq.weapon; delete S.eq.light; delete S.eq.left; }      // Build 14.4: S.eq.left is a weapon in the off hand
  else if (d.type === 'armor') slot = d.slot; else if (d.type === 'ammo') slot = 'ammo'; else if (d.wear) slot = d.wear === 'amulet' ? 'amulet' : S.eq.ring1 === id ? 'ring1' : S.eq.ring2 === id ? 'ring2' : !S.eq.ring1 ? 'ring1' : 'ring2'; else if (d.use === 'torch') { slot = 'light'; delete S.eq.shield; delete S.eq.left; if (ITEMS[S.eq.weapon]?.twoH) delete S.eq.weapon; }
  if (!slot) return; if (S.eq[slot] === id && slot !== 'weapon' && slot !== 'ammo') delete S.eq[slot]; else if (S.eq[slot] === id && slot === 'weapon') delete S.eq[slot]; else S.eq[slot] = id; if (!quiet) { X.regear?.(); X.sfx?.('equip'); }
}
export function gearOf(eq) { const g = {}, L = id => ITEMS[id]?.look; for (const k of ['weapon', 'shield', 'head', 'chest', 'legs', 'feet', 'hands', 'back']) if (eq[k] && L(eq[k])) g[k] = L(eq[k]); if (eq.left && L(eq.left)) g.offhand = L(eq.left); else if (eq.light) g.offhand = { type: eq.light === 'lantern' ? 'lantern' : 'torch' }; return g; }
export function carried() { let w = 0; for (const e of S.inv) { const d = ITEMS[e.id]; let wt = d.wt * e.n; if (d.type === 'armor' && isEquipped(e.id)) { if (d.cls === 'heavy') wt *= hasPerk('heavy', 3) ? 0 : hasPerk('heavy', 1) ? .5 : 1; else if (d.cls === 'light' && hasPerk('light', 2)) wt = 0; } w += wt; } return w; }
export const carryMax = () => S.world?.nocount ? 1e6 : Math.round((110 + maxSt() * .5 + (at('str') - 40) * 1.5 + fxP('feather')) * (hasPerk('athletics', 3) ? 1.25 : 1));
export const wearing = fac => { const c = ITEMS[S.eq.chest]; return !!c && c.faction === fac; };

// ---------- effects and what they add up to ----------
const P = () => G.player;
export const fxSum = (list, id) => { let s = 0; for (const f of list) if (f.id === id) s += f.mag; return s; };
export const fxP = id => (P() ? fxSum(P().fx, id) : 0) + eqFx(id) + (X.perkFx?.(id) || 0);
export const hasFxP = id => !!P() && (P().fx.some(f => f.id === id) || (X.perkFx?.(id) || 0) > 0);
function eqFx(id) { let s = 0; for (const k in S.eq) { const d = ITEMS[S.eq[k]]; if (d?.fx && !Array.isArray(d.fx) && d.fx[id]) s += d.fx[id]; for (const r of runesOn(S.eq[k])) if (RUNE_FX[r][k === 'weapon' ? 'w' : 'a']?.[0] === id) s += RUNE_FX[r][k === 'weapon' ? 'w' : 'a'][1] * runeK(); } return s; }
export const maxHp = () => Math.round(S.base.hp + (at('end') - 40) + fxP('fortHp'));
export const maxMp = () => Math.round((S.base.mp + (at('int') - 40) * 1.2 + fxP('fortMp')) * (X.needK?.('mp') ?? 1));
export const maxSt = () => Math.round((S.base.st + (at('end') - 40) * .5 + (at('agi') - 40) * .5 + fxP('fortSt')) * (X.needK?.('st') ?? 1));
X.rulesMaxSt = () => maxSt();
export function armorRating() { let ar = 0, n = 0, light = 0; for (const slot of ['head', 'chest', 'legs', 'feet', 'hands', 'back', 'shield']) { const d = ITEMS[S.eq[slot]]; if (!d || !d.ar) continue; const s = d.cls === 'heavy' ? sk('heavy') : d.cls === 'light' ? sk('light') : d.cls === 'medium' ? (sk('heavy') + sk('light')) / 2 : 30; ar += d.ar * (.45 + s / 100 * .9) * (X.wearK?.(S.eq[slot]) ?? 1); if (slot !== 'shield' && slot !== 'back') { n++; if (d.cls === 'light') light++; } }
  if (light >= 4 && hasPerk('light', 4)) ar *= 1.5; if (hasPerk('leather', 4) && light) ar *= 1.1; ar *= X.treeAr?.() ?? 1; return ar + (X.bareAr?.() || 0) + fxP('armor') + fxP('stoneform'); }
export const armorKinds = () => { const o = { heavy: 0, light: 0 }; for (const slot of ['head', 'chest', 'legs', 'feet', 'hands']) { const d = ITEMS[S.eq[slot]]; if (d && o[d.cls] !== undefined) o[d.cls]++; else if (d?.cls === 'medium') { o.heavy += .5; o.light += .5; } } return o; };      // medium armour is half of each: mail over leather teaches you both
// add an effect to something alive: [id, magnitude, seconds]. Zero seconds = at once.
export function applyFx(e, [id, mag, dur], src) {
  const mx = e === P() ? { hp: maxHp(), mp: maxMp(), st: maxSt() } : { hp: e.hpMax, mp: e.mpMax || 50, st: 100 };
  if (!dur) { if (id === 'heal') e.hp = Math.min(mx.hp, e.hp + mag); else if (id === 'mana') e.mp = Math.min(mx.mp, e.mp + mag); else if (id === 'stam') e.st = Math.min(mx.st, e.st + mag); return; }
  const cur = e.fx.find(f => f.id === id); if (cur) { cur.mag = Math.max(cur.mag, mag); cur.t = Math.max(cur.t, dur); } else e.fx.push({ id, mag, t: dur, a: 0 });      // plain numbers only: effects are saved with the player
}
// once a frame for everything alive: returns harm done over time (so the caller can credit kills)
export function tickFx(e, dt) {
  const me = e === P(), mx = me ? { hp: maxHp(), mp: maxMp(), st: maxSt() } : { hp: e.hpMax, mp: e.mpMax || 50, st: 100 }; let harm = 0;
  for (let i = e.fx.length - 1; i >= 0; i--) { const f = e.fx[i]; f.t -= dt; f.a += dt;
    while (f.a >= 1) { f.a -= 1; if (f.id === 'heal' || f.id === 'regen') e.hp = Math.min(mx.hp, e.hp + f.mag); else if (f.id === 'mana') e.mp = Math.min(mx.mp, e.mp + f.mag); else if (f.id === 'stam') e.st = Math.min(mx.st, e.st + f.mag);
      else if (f.id === 'poison' || f.id === 'burn') harm += f.mag; else if (f.id === 'drainSt') e.st = Math.max(0, e.st - f.mag); else if (f.id === 'drainMp') e.mp = Math.max(0, e.mp - f.mag); }
    if (f.t <= 0) e.fx.splice(i, 1); }
  return harm;
}
export function useItem(id) {
  const d = ITEMS[id], p = P(); if (!d || !itemCount(id)) return false; X.onUse?.(id); if (X.useOther?.(id, d)) return true;
  if (d.type === 'potion' || d.type === 'food') { if (d.poison) { if (X.coat) X.coat(id); else { S.poisoned = id; X.toast?.('Your next blow will carry it.'); } removeItem(id); return true; } for (const f of d.fx) applyFx(p, cookFx(f, d)); removeItem(id); X.sfx?.(d.type === 'food' ? 'eat' : 'drink'); if (d.type === 'food') X.ate?.(d); if (d.raw && Math.random() < .25) { applyFx(p, ['drainSt', 3, 20]); X.toast?.('That was raw. You regret it.'); } return true; }
  if (d.type === 'ingr') { const k = S.ingr[id] || 0; S.ingr[id] = k | 1; applyFx(p, [d.fx[0], EFFECTS[d.fx[0]].buff ? 5 : 3, EFFECTS[d.fx[0]].buff ? 20 : 4]); removeItem(id); X.toast?.(`${d.name}: ${EFFECTS[d.fx[0]].n}.`); gain('alchemy', 1); return true; }
  if (d.type === 'book') { if (d.skill && !S.books[id]) { S.books[id] = 1; gain(d.skill, xpNeed(sk(d.skill)) + 1); } else S.books[id] = 1; emit('read', id); X.book?.(d); return true; }
  if (d.use === 'bedroll') { if (!G.cell?.outdoor) { X.toast?.('Not indoors. There are beds for that.', 'warn'); return false; } if (G.threat || G.combatT > 0) { X.toast?.('Not with something hunting you.', 'warn'); return false; } X.sleep?.({ name: 'Bedroll' }); return true; }
  if (d.use === 'whistle') return !!X.whistle?.();
  if (d.use === 'hook') return !!X.hookUse?.();
  if (d.use === 'rod') return !!X.fish?.();
  if (d.use === 'picto') return !!X.picto?.();
  if (d.use === 'glider') return !!X.glide?.();
  if (d.use === 'stick') return !!X.throwStick?.();
  if (d.use === 'barrel') return !!X.barrel?.();
  if (d.use === 'camp') return !!X.makeCamp?.();
  if (d.use === 'throw') return !!X.throwVarr?.();
  if (d.use === 'reed') return !!X.windReed?.();
  if (d.use === 'spyglass') return !!X.spyglass?.();
  if (d.use === 'squib') return !!X.squib?.(); if (d.use === 'busk') return !!X.busk?.(); if (d.use === 'crowseed') return !!X.crowSeed?.(); if (d.use === 'stone') return !!X.throwStone?.(); if (d.use === 'pocketstone') return !!X.pocketStone?.();
  if (d.type === 'weapon' || d.type === 'shield' || d.type === 'armor' || d.type === 'ammo' || d.use === 'torch' || d.wear) { equip(id); return true; }
  return false;
}
const cookFx = (f, d) => { if (d.type !== 'food') return f; const q = [...f]; if (q[2] && hasPerk('cooking', 2)) q[2] *= 2; if (S.world?.spoon && q[1] && !EFFECTS[q[0]]?.bad) q[1] *= 2; return q; };      // the spoon: last.js

// ---------- loot and containers ----------
export function rollLoot(table, seed) { const r = seed != null ? mulberry32(seed) : Math.random, out = []; for (const [id, ch, mx] of table) if (r() < ch) out.push([id, mx ? 1 + Math.floor(r() * mx * .999) : 1]); return out; }
export function contOf(ob) { let c = S.world.cont[ob.cid]; if (!c) { c = (ob.items || []).map(a => a.slice()); if (ob.loot && LOOT[ob.loot]) for (const [id, n] of rollLoot(LOOT[ob.loot], strSeed(ob.cid))) { const e = c.find(q => q[0] === id); if (e) e[1] += n; else c.push([id, n]); } S.world.cont[ob.cid] = c; } return c; }

// ---------- crafting ----------
// each recipe: { out:[id,n], need:[[id,n]..], sk: skill, lv: skill needed, xp }
const R = (st, out, need, lv = 0, xp = 6) => ({ st, out: Array.isArray(out) ? out : [out, 1], need, lv, xp });
export const RECIPES = [
  R('smith', 'g_iron', [['o_iron', 2]], 0, 4), R('smith', 'g_steel', [['g_iron', 2], ['m_wood', 1]], 25, 8), R('smith', 'g_silver', [['o_silver', 2]], 50, 10), R('smith', 'g_kiln', [['g_steel', 1], ['o_ember', 1]], 50, 14),
  R('smith', ['lockpick', 4], [['g_iron', 1]], 0, 4), R('smith', ['arrow_iron', 20], [['g_iron', 1], ['m_wood', 1]], 0, 5), R('smith', ['arrow_silver', 20], [['g_silver', 1], ['m_wood', 1]], 50, 9), R('smith', ['arrow_crow', 15], [['g_iron', 1], ['m_wood', 1], ['x_crowfeather', 2]], 15, 6),
  R('smith', 'a_helm_iron', [['g_iron', 2], ['m_leather', 1]], 0, 8), R('smith', 'a_cuirass_iron', [['g_iron', 5], ['m_leather', 2]], 10, 14), R('smith', 'a_greaves_iron', [['g_iron', 3], ['m_leather', 1]], 5, 10), R('smith', 'a_sabatons_iron', [['g_iron', 2], ['m_leather', 1]], 0, 8), R('smith', 'a_gaunt_iron', [['g_iron', 2], ['m_leather', 1]], 0, 8),
  R('smith', 'sh_kite', [['g_iron', 3], ['m_wood', 1]], 15, 10), R('smith', 'a_helm_steel', [['g_steel', 2], ['m_leather', 1]], 25, 14), R('smith', 'a_cuirass_steel', [['g_steel', 5], ['m_leather', 2]], 35, 22), R('smith', 'a_cuirass_kiln', [['g_kiln', 5], ['m_leather', 2]], 60, 34), R('smith', 't_pick', [['g_iron', 2], ['m_wood', 1]], 0, 6),
  R('tan', 'm_leather', [['m_hide', 1]], 0, 3), R('tan', 'm_leather', [['m_wolfpelt', 1]], 0, 3), R('tan', 'm_leather', [['m_boarhide', 1]], 0, 3), R('tan', ['m_leather', 2], [['m_deerhide', 1]], 0, 4), R('tan', ['m_leather', 4], [['m_bearpelt', 1]], 20, 8),
  R('tan', 'a_cap', [['m_leather', 2]], 0, 6), R('tan', 'a_gloves', [['m_leather', 1]], 0, 5), R('tan', 'a_boots', [['m_leather', 2]], 0, 6), R('tan', 'a_breeches', [['m_leather', 3]], 5, 8), R('tan', 'a_jerkin', [['m_leather', 4]], 10, 10), R('tan', 'sh_round', [['m_leather', 2], ['m_wood', 2]], 10, 8),
  R('tan', 'a_bark_cap', [['m_leather', 2], ['i_antler', 1]], 50, 16), R('tan', 'a_bark_vest', [['m_leather', 5], ['i_antler', 2], ['i_tusk', 2]], 60, 26),
  R('cook', 'f_roast', [['f_meat', 1]], 0, 3), R('cook', 'f_grilled', [['f_fish', 1]], 0, 3), R('cook', ['f_grilled', 2], [['f_pike', 1]], 5, 5), R('cook', 'f_smokedeel', [['f_eel', 1], ['m_wood', 1]], 15, 6), R('cook', 'f_roastduck', [['f_duck', 1]], 10, 5), R('cook', 'f_bread', [['i_wheat', 3]], 0, 3), R('cook', 'f_pie', [['f_turnip', 2], ['i_wheat', 2]], 10, 6), R('cook', 'f_stew', [['f_meat', 1], ['f_turnip', 1], ['i_tuskroot', 1]], 25, 9),
  R('cook', 'f_jam', [['i_hollin', 3], ['i_honey', 1]], 15, 7), R('cook', 'f_eggs', [['f_egg', 2]], 0, 3), R('cook', 'f_honeycake', [['i_wheat', 2], ['i_honey', 1], ['f_egg', 1]], 25, 8), R('cook', 'f_sunbread', [['i_wheat', 3], ['i_sunwort', 1]], 20, 7),
  R('cook', 'f_pikepie', [['f_pike', 1], ['i_wheat', 2]], 30, 9), R('cook', 'f_huntpot', [['f_meat', 2], ['f_turnip', 1], ['i_tuskroot', 1]], 35, 10), R('cook', 'f_emberstew', [['f_meat', 1], ['f_turnip', 1], ['i_ashthistle', 2]], 45, 11),
  R('cook', 'f_duskcap', [['i_duskcap', 2], ['f_fish', 1]], 30, 9), R('cook', 'f_feast', [['f_roastduck', 1], ['f_pie', 1], ['f_cheese', 1], ['f_ale', 1]], 60, 16), R('cook', 'f_ham', [['f_meat', 3], ['m_wood', 1]], 40, 10), R('cook', ['f_ration', 2], [['f_meat', 1], ['i_wheat', 2]], 5, 5),
  R('cook', ['f_grilled', 2], [['f_cod', 1]], 0, 4), R('cook', 'f_grilled', [['f_mack', 1]], 0, 3), R('cook', 'f_grilled', [['f_bream', 1]], 0, 4), R('cook', 'f_grilled', [['f_reef', 1]], 0, 4), R('cook', ['f_grilled', 2], [['f_carp', 1]], 5, 4), R('cook', ['f_grilled', 8], [['f_tuna', 1]], 15, 10), R('cook', 'f_chowder', [['f_cod', 1], ['f_turnip', 1]], 12, 6), R('cook', 'f_chowder', [['f_oyster', 3], ['f_turnip', 1]], 15, 7), R('cook', 'f_chowder', [['f_crab', 1], ['f_turnip', 1]], 15, 6),
  R('smith', ['k_whet', 2], [['o_iron', 1]], 0, 4), R('tan', 'k_armorkit', [['m_hide', 1], ['m_leather', 1]], 10, 7), R('tan', ['k_bandage', 2], [['m_cloth', 1]], 0, 3),
];
for (const [mk, m] of Object.entries(MATS)) { if (mk === 'rusty' || mk === 'bark' || mk === 'lamp') continue; const ing = mk === 'kiln' ? 'g_kiln' : 'g_' + mk, lv = m.need || 0;
  for (const [w, n, extra] of [['dagger', 1, ['m_leather', 1]], ['sword', 2, ['m_leather', 1]], ['axe', 2, ['m_wood', 1]], ['mace', 3, ['m_wood', 1]], ['hammer', 4, ['m_wood', 2]], ['spear', 1, ['m_wood', 2]]]) RECIPES.push(R('smith', `w_${w}_${mk}`, [[ing, n], extra], lv + (n > 2 ? 10 : 0), 8 + n * 3 + lv * .2)); }
export const STATION_SKILL = { smith: 'smith', tan: 'leather', cook: 'cooking', alch: 'alchemy', rune: 'rune' };
export const canCraft = r => sk(STATION_SKILL[r.st]) >= r.lv && (X.recipeOk?.(r) ?? true) && r.need.every(([id, n]) => itemCount(id) >= n);
export function craft(r) { if (!canCraft(r)) return false; for (const [id, n] of r.need) removeItem(id, n); let n = X.craftN?.(r, r.out[1]) ?? r.out[1]; if (r.st === 'tan' && r.out[0] === 'm_leather' && hasPerk('leather', 2)) n *= 2; addItem(X.craftGrade ? X.craftGrade(r) : r.out[0], n); gain(STATION_SKILL[r.st], r.xp); X.sfx?.(r.st === 'smith' ? 'anvil' : 'craft'); emit('craft', r.out[0]); return true; }
// alchemy: two or three ingredients; the effect they share decides the bottle
export const ALCH = { heal: 'p_heal', mana: 'p_mana', stam: 'p_stam', nightEye: 'p_night', invis: 'p_unseen', feather: 'p_feather', resFire: 'p_fire', poison: 'p_poison', ward: 'p_charm', fortHp: 'p_vigor', fortMp: 'p_mind', fortSt: 'p_wind', fortDmg: 'p_tusk', armor: 'p_hide', swift: 'p_swift', waterBr: 'p_mere', resFrost: 'p_frost', regen: 'p_regen' };
export const knownFx = id => { const d = ITEMS[id], m = S.ingr[id] || 0, n = hasPerk('alchemy', 4) ? 4 : hasPerk('alchemy', 3) ? 3 : hasPerk('alchemy', 1) ? 2 : 1; return d.fx.map((f, i) => (m & (1 << i)) || (m && i < n) ? f : null); };
export function brew(ids) {
  const cnt = {}; for (const id of ids) for (const f of new Set(ITEMS[id].fx)) cnt[f] = (cnt[f] || 0) + 1; const shared = Object.keys(cnt).filter(f => cnt[f] >= 2);
  for (const id of ids) removeItem(id, 1); gain('alchemy', shared.length ? 7 : 2);
  if (!shared.length) { X.toast?.('It congeals into something nobody should drink.'); return null; }
  for (const id of ids) ITEMS[id].fx.forEach((f, i) => { if (shared.includes(f)) S.ingr[id] = (S.ingr[id] || 0) | (1 << i); });
  const f = shared.find(x => ALCH[x]) || shared[0]; let out = ALCH[f]; if (!out) { X.toast?.(`It smells of ${EFFECTS[f].n.toLowerCase()}, and of failure.`); return null; }
  if (out === 'p_heal' && sk('alchemy') >= 50) out = 'p_heal2'; const n = hasPerk('alchemy', 4) && Math.random() < .4 ? 2 : 1; addItem(out, n); X.sfx?.('craft'); emit('craft', out); return [out, n];
}
// runes: cut into whatever is in a slot. w = on a weapon, a = on armor: [effect, strength]
export const RUNE_FX = { flame: { w: ['runeFire', 6], a: ['resFrost', 30], n: 'Flame' }, wind: { w: ['runeSwift', 12], a: ['swift', 6], n: 'Wind' }, stone: { w: ['runeStagger', 18], a: ['armor', 7], n: 'Stone' }, blood: { w: ['runeLeech', 8], a: ['fortHp', 18], n: 'Blood' }, star: { w: ['runeHoly', 9], a: ['fortMp', 22], n: 'Star' } };
export function cutRune(runeItem, slot) { const r = ITEMS[runeItem]?.rune, target = S.eq[slot]; if (!r || !target || !itemCount(runeItem)) return false; removeItem(runeItem, 1); const a = S.runed[target], b = S.runed2?.[target], two = S.runed2 || (S.runed2 = {}); if (!a) S.runed[target] = r; else if (!b && hasPerk('rune', 2)) two[target] = r; else { if (b) { S.runed[target] = b; two[target] = r; } else S.runed[target] = r; if (hasPerk('rune', 4) && ITEMS['r_' + a]) addItem('r_' + a, 1); } X.runeCut?.(r); gain('rune', 14); X.sfx?.('anvil'); X.regear?.(); return true; }
// what is cut into a thing: one rune, or two for whoever has learned it (Build 17.2)
export const runesOn = id => id ? [S.runed?.[id], S.runed2?.[id]].filter(r => r && RUNE_FX[r]) : [];
const runeK = () => (1 + sk('rune') / 100) * (hasPerk('rune', 1) ? 1.25 : 1);
export const weaponRunes = () => { const l = runesOn(S.eq.weapon).map(r => [RUNE_FX[r].w[0], RUNE_FX[r].w[1] * runeK()]); if (l.length) return l; const h = X.weaponHit?.(); return h ? [h] : []; };
export const weaponRune = () => weaponRunes()[0] || null;
export const moveRunes = (from, to) => { for (const T of [S.runed, S.runed2]) if (T?.[from]) { T[to] = T[from]; if (!itemCount(from)) delete T[from]; } };

// ---------- trade ----------
export const dispOf = n => { const st = S.npc[n.id] || {}; let d = (n.disp ?? 50) + (st.disp || 0) + (at('per') - 40) * .25 + fxP('charm') * .5 + (S.fac[n.faction] > 0 ? 15 : 0) - Math.min(40, S.bounty / 25) + (X.repDisp?.(n) || 0) + (X.dispK?.(n) || 0); if (PEOPLES[S.people].outcast && n.people !== 'sallow' && !n.kind) d -= 15; if (n.people && n.people === S.people && S.people !== 'human') d += 10; return clamp(Math.round(d), 0, 100); };
export const buyPrice = (d, n) => Math.max(1, Math.ceil(d.val * (clamp(2.0 - sk('merc') * .008 - (at('per') - 40) * .004 - dispOf(n) * .005 - (hasPerk('merc', 1) ? .1 : 0) - (X.priceK?.(n, d) || 0), 1.05, hasPerk('merc', 4) ? 1.4 : 2.2) + (X.shopMarkup?.(n, d) || 0))));      // Build 15.0: Mercantile, not Speech
export const sellPrice = (d, n) => Math.max(d.val ? 1 : 0, Math.floor(d.val * clamp(.22 + sk('merc') * .004 + (at('per') - 40) * .002 + dispOf(n) * .002 + (hasPerk('merc', 1) ? .06 : 0) + (hasPerk('merc', 3) ? .08 : 0) + (X.priceK?.(n, d) || 0) * .6, .1, .9)));
export const journal = text => { S.journal.unshift({ d: dayOf(), t: text }); if (S.journal.length > 140) S.journal.length = 140; X.toast?.('Journal updated', 'quest'); };
