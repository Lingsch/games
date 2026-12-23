// What is kept: the guild (knowledge, bank, records, contracts), the wizard (level, build, gear), and an expedition in progress.
import { PARTNERS, partnerShare, PERKS, SPELLS, COMBOS, UPGRADES, SLOTS, RARITY, AFFIX, RARE_AFFIX, BASES, UNIQUES, SETS, FAMILIARS, GUILD_LEVELS, GUILD_UNLOCK, MASTERY, MASTERY_UNLOCK,
  DISCOVERIES, CONTRACTS, CONTRACT_CUT, FEES, START_RUNES, RUNES, LOAN, RESEARCH, POTIONS, POTION_SLOTS, REGIONS, REGION_ORDER, CONTRACT_PAY, STREAK, streakTier, contractSlots, PRIZES, AFFIX_RUNE, NEEDS, ROADS, ALL_LANDS, FOES } from './data.js';
import { makeContract, met } from './contracts.js';
import { openJob } from './story.js';

import { tidy } from './hero.js';
import { lookOf, namesFor } from './gear.js';
export const KEY = 'luckluster-1';
export const S = { meta: null, char: null, run: null, settings: { autoAim: false, quality: 'high' }, toasts: [] };

export function newMeta() {
  return { v: 1, gxp: 0, glvl: 1, kp: 0, research: {}, mastery: Object.fromEntries(Object.keys(RUNES).map(r => [r, { xp: 0, lvl: 1 }])), disc: {}, seen: {}, tablets: 0,
    shelved: {}, bank: [], gold: 40, debt: 0, records: [], contracts: [], cleared: {}, merchant: [], uid: 1, deaths: 0, returns: 0, scenes: [], pages: [], jobs: {} };
}
export function newChar(name, look) { return { name, look, level: 1, xp: 0, build: null, potions: { hp: 0, mp: 0 }, equip: { weapon: null, offhand: null, robe: null, ring1: null, ring2: null, amulet: null, shoes: null, familiar: null } }; }

export function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.meta) { S.meta = d.meta; S.char = d.char; S.run = d.run || null; S.settings = { ...S.settings, ...(d.settings || {}) }; migrate(); return true; } } catch (e) { console.warn('load', e); }
  return false;
}
// saves from earlier builds: add what they are missing
function migrate() {
  const m = S.meta; m.kp = m.kp ?? Math.round(m.gxp || 0); m.research = m.research || {};
  for (const r in RUNES) m.mastery[r] = m.mastery[r] || { xp: 0, lvl: 1 };
  if (S.char) S.char.potions = S.char.potions || { hp: 0, mp: 0 };
  m.scenes = m.scenes || []; m.pages = m.pages || []; m.jobs = m.jobs || {}; if ((m.cleared.duhrmarrow || 0) >= 1 && !m.gone) m.stranger = 1;
  if (S.run) { S.run.region = S.run.region || 'duhrmarrow'; tallies(S.run); }
}
// what an expedition keeps count of (older saves have none of it)
export function tallies(run) { for (const k of ['slain', 'deep', 'gravesBy', 'cleanBy', 'dryBy', 'fin', 'clock', 'met']) run[k] = run[k] || {}; run.deep[run.region] = Math.max(run.deep[run.region] || 0, run.floor || 1); return run; }
// ---- which lands are open, and which roads lead on from here
export const regionOpen = k => !k || !NEEDS[k] || NEEDS[k].some(all => all.every(q => (S.meta.cleared[q] || 0) >= 1));
export const roadsFrom = k => (ROADS[k] || []).filter(q => NEEDS[q].some(all => all.every(z => z === k || (S.meta.cleared[z] || 0) >= 1)));
// ---- the guild's fee, which depends a little on who is running it
export const feeOf = k => { const e = S.meta && S.meta.ending; return e === 'chair' ? (k === 'finish' ? 0 : k === 'recall' ? .375 : FEES[k]) : e === 'broken' && k === 'death' ? .15 : FEES[k]; };
export const loanRate = () => (S.meta && S.meta.ending === 'broken' ? 0 : LOAN.rate);
export const pct = x => Math.round(x * 1000) / 10 + '%';
export function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, at: Date.now(), meta: S.meta, char: S.char, run: S.run, settings: S.settings })); } catch (e) { console.warn('save', e); } }
export function wipe() { localStorage.removeItem(KEY); S.meta = S.char = S.run = null; }
export const toast = (t, kind = '') => S.toasts.push({ t, kind });

// ---- knowledge (hidden: nothing here is ever shown as a number)
export const runeKnown = r => START_RUNES.includes(r) || (r === 'stone' && S.meta.disc.stone) || !!S.meta.research[r];
export const runeFound = r => !!S.meta.disc[r];
// a spell is offered once its rune is known, unless a discovery or a mastery level has to come first
export const spellKnown = id => { const sp = SPELLS[id]; if (!runeKnown(sp.rune)) return false; if (id === 'flamewall') return !!S.meta.disc.flamewall;
  for (const r in MASTERY_UNLOCK) for (const l in MASTERY_UNLOCK[r]) if (MASTERY_UNLOCK[r][l].spell === id) return mastery(r) >= +l; return true; };
export function research(r) { const m = S.meta, c = RESEARCH[r]; if (!runeFound(r) || m.research[r] || m.kp < c) return false; m.kp -= c; m.research[r] = 1; toast('The guild has finished its research. ' + RUNES[r].name + ' spells can now be offered to you.', 'know'); save(); return true; }
export function comboKnown(id) {
  if (S.meta.disc[id]) return true;
  for (const r in MASTERY_UNLOCK) for (const l in MASTERY_UNLOCK[r]) if (MASTERY_UNLOCK[r][l].combo === id && mastery(r) >= +l) return true;
  return false;
}
export const upKnown = id => { const u = UPGRADES[id]; return !u.locked || S.meta.disc[id]; };
export function addGuildXP(n) {
  const m = S.meta; m.gxp += Math.round(n); m.kp = (m.kp || 0) + Math.round(n);
  while (m.glvl < GUILD_LEVELS.length && m.gxp >= GUILD_LEVELS[m.glvl]) { m.glvl++; const u = GUILD_UNLOCK[m.glvl]; if (u) toast(u.say, 'know'); }
}
export function addMastery(rune, n) {
  const ms = S.meta.mastery[rune]; if (!ms) return; ms.xp += Math.round(n);
  while (ms.lvl < MASTERY.length && ms.xp >= MASTERY[ms.lvl]) { ms.lvl++; const u = (MASTERY_UNLOCK[rune] || {})[ms.lvl];
    toast('Your hand with ' + RUNES[rune].name + ' grows surer.' + (u && u.combo ? ' ' + COMBOS[u.combo].name + ' can now be formed.' : u && u.spell ? ' ' + SPELLS[u.spell].name + ' can now be offered.' : ''), 'know'); }
}
export function discover(id) { if (S.meta.disc[id]) return false; S.meta.disc[id] = 1; toast(DISCOVERIES[id].say, 'know'); addGuildXP(40); return true; }
export const mastery = r => (S.meta.mastery[r] || { lvl: 1 }).lvl;
export const startRank = r => 1 + Math.floor((mastery(r) - 1) / 2);
export const bankSize = () => (S.meta.glvl >= 4 ? 60 : S.meta.glvl >= 3 ? 48 : S.meta.glvl >= 2 ? 36 : 24);
export const beltSize = () => POTION_SLOTS + (S.meta.glvl >= 7 ? 1 : 0), offerCount = () => 3 + (S.meta.glvl >= 5 ? 1 : 0);

// ---- gear
const pickW = (r, list) => { let t = 0; for (const [, w] of list) t += w; let x = r() * t; for (const [v, w] of list) if ((x -= w) <= 0) return v; return list[0][0]; };
const landOf = () => { if (S.run) return S.run.region; const L = ALL_LANDS.filter(q => S.meta.cleared[q]); return L.length ? L[(Math.random() * L.length) | 0] : 'duhrmarrow'; }, beenTo = (k, here) => k === here || (S.meta.cleared[k] || 0) >= 1;
export function genItem(r, tier = 1, boost = 0, slot = null, forceRar = null) { const forceSlot = slot;
  // Rarity. Shallow tier, about 14 drops a clear: roughly 2 blues a clear, a purple about one clear in four, legendaries and set pieces rarer still.
  // boost (named foes, the boss, rich chests, deeper tiers) raises the better rarities, the rarest most.
  const rar = forceRar ?? pickW(r, [[0, 84], [1, 14 * (1 + .6 * boost)], [2, 1.1 * (1 + 1.2 * boost)], [3, .25 * (1 + 1.5 * boost)], [4, .35 * (1 + 1.5 * boost)]]);
  if (!slot) slot = SLOTS[Math.floor(r() * 7)];
  const it = { id: S.meta.uid++, slot: slot === 'ring2' ? 'ring1' : slot, rar, tier, aff: {} }, far = landOf(), here = x => !x.from || beenTo(x.from, far), near = x => x.from && x.from === far ? 3 : 1;   // things from this land turn up most; things from lands you have not reached do not turn up
  if (rar === 3) { const U = pickW(r, UNIQUES.filter(u => here(u) && (!forceSlot || u.slot === it.slot)).map(u => [u, near(u)])) || UNIQUES[0]; it.slot = U.slot; it.uniq = U.id; it.name = U.name; }
  if (rar === 4) { const sk = pickW(r, Object.keys(SETS).filter(k => here(SETS[k])).map(k => [k, near(SETS[k])])), st = SETS[sk]; it.slot = st.slots[Math.floor(r() * st.slots.length)]; it.set = sk; }
  if (!it.name) { const b = namesFor(far, it.slot); it.name = b[Math.floor(r() * b.length)]; if (it.set) it.name = SETS[it.set].pre + ' ' + it.name.split(' ').pop(); }
  const elig = Object.keys(AFFIX).filter(k => (!AFFIX[k][3] || AFFIX[k][3].includes(it.slot) || (it.slot === 'ring1' && AFFIX[k][3].includes('ring2'))) && (!RARE_AFFIX[k] || rar >= 2) && (!AFFIX_RUNE[k] || runeKnown(AFFIX_RUNE[k])));
  const n = RARITY[rar].n; for (let i = 0; i < n && elig.length; i++) {
    const k = elig.splice(Math.floor(r() * elig.length), 1)[0], a = AFFIX[k]; it.aff[k] = a[1] === a[2] ? a[1] : Math.round((a[1] + r() * (a[2] - a[1])) * (1 + .25 * (tier - 1))); }
  return it;
}
export function genFamiliar(r, tier = 1) {
  const far = landOf(), kind = pickW(r, Object.keys(FAMILIARS).filter(k => !FAMILIARS[k].from || beenTo(FAMILIARS[k].from, far) || FAMILIARS[k].from === 'duhrmarrow').map(k => [k, FAMILIARS[k].from === far ? 3 : 1])), it = { id: S.meta.uid++, slot: 'familiar', rar: 1, tier, aff: {}, fam: { kind, lvl: 1, xp: 0 }, name: FAMILIARS[kind].name };
  const elig = ['pickup', 'gold', 'xp']; const k = elig[Math.floor(r() * 3)], a = AFFIX[k]; it.aff[k] = Math.round(a[1] + r() * (a[2] - a[1])); return it;
}
export const itemValue = it => Math.round((8 + 5 * Object.keys(it.aff).length) * RARITY[it.rar].v * (1 + .5 * (it.tier - 1)) * (it.fam ? 1 + .3 * (it.fam.lvl - 1) : 1));
export function affText(k, v) { const a = AFFIX[k]; return (a[0].startsWith('%') ? '+' + v + a[0] : '+' + v + a[0]); }

const OLD5 = { fire: 1, wind: 1, stone: 1, blood: 1, star: 1 };
// ---- the numbers a wizard fights with
export function stats() {
  const c = S.char, run = S.run, b = c.build || { ups: {} }, U = b.ups || {};
  const s = { hp: 100, mana: 100, regen: 6.67, move: 4.4, cast: 0, dmg: 0, fire: 0, wind: 0, stone: 0, blood: 0, star: 0, taken: 1, thorns: 0, killMana: 0, area: 0, proj: 0, pierce: 0, cdr: 0, armor: 0, pickup: 2.6, gold: 0, xp: 0, reroll: 0, ban: 0, aslot: 0, dslot: 0, uniq: {}, killHeal: 0, searing: 0, rn: {}, tilt: {}, lucky: 0, setx: {} };
  const add = (aff, k = 1) => { for (const key in aff) { const v = aff[key] * k, ar = AFFIX_RUNE[key]; if (ar) { s.tilt[ar] = (s.tilt[ar] || 0) + v; if (!OLD5[key]) { s.rn[ar] = (s.rn[ar] || 0) + v; continue; } }
    switch (key) { case 'dmg': s.dmg += v; break; case 'fire': s.fire += v; break; case 'wind': s.wind += v; break; case 'stone': s.stone += v; break; case 'blood': s.blood += v; break; case 'star': s.star += v; break; case 'cast': s.cast += v; break;
      case 'mana': s.mana += v; break; case 'regen': s.regen *= 1 + v / 100; break; case 'hp': s.hp += v; break; case 'armor': s.armor += v; break; case 'move': s.move *= 1 + v / 100; break;
      case 'cdr': s.cdr += v; break; case 'area': s.area += v; break; case 'pickup': s.pickup *= 1 + v / 100; break; case 'gold': s.gold += v; break; case 'xp': s.xp += v; break;
      case 'proj': s.proj += Math.round(aff[key]); break; case 'pierceA': s.pierce += Math.round(aff[key]); break; case 'reroll': s.reroll += Math.round(aff[key]); break; case 'ban': s.ban += Math.round(aff[key]); break;
      case 'aslot': s.aslot += Math.round(aff[key]); break; case 'dslot': s.dslot += Math.round(aff[key]); break; case 'lucky': s.lucky += Math.round(aff[key]); break; } } };
  const sets = {};
  for (const sl of SLOTS) { const it = c.equip[sl]; if (!it) continue; add(it.aff); if (it.uniq) s.uniq[it.uniq] = 1; if (it.set) sets[it.set] = (sets[it.set] || 0) + 1; }
  if ((sets.barrowmoor || 0) >= 2) s.hp *= 1.15; if ((sets.barrowmoor || 0) >= 3) s.killHeal = 1;
  if ((sets.cinderborn || 0) >= 2) s.fire += 20; if ((sets.cinderborn || 0) >= 3) s.killMana = 2;
  if ((sets.stormcaller || 0) >= 2) s.cast += 15; if ((sets.stormcaller || 0) >= 3) { s.pierce += 1; s.cdr += 10; }
  if ((sets.starreader || 0) >= 2) s.mana += 25; let thriftX = 0; if ((sets.starreader || 0) >= 3) { s.regen *= 1.2; thriftX = .1; }
  const pair = (k, ...R) => { if ((sets[k] || 0) >= 2) for (const r of R) s.rn[r] = (s.rn[r] || 0) + 20; if ((sets[k] || 0) >= 3) s.setx[k] = 1; }; pair('stormchoir', 'storm', 'frost', 'echo'); pair('firstwright', 'script', 'ink', 'brass'); pair('ledgerbound', 'debt', 'gold', 'hour'); if ((sets.glassbound || 0) >= 2) s.pierce += 1; if ((sets.glassbound || 0) >= 3) s.setx.glassbound = 1;
  if (run && run.buffs) add(run.buffs, 1);
  s.dmg += 15 * (U.focus || 0); s.fire += 25 * (U.kindling || 0); s.wind += 25 * (U.tailwind || 0); s.stone += 25 * (U.bedrock || 0); s.proj += U.split || 0; s.pierce += U.pierce || 0;
  s.area += 20 * (U.wide || 0); s.cast += 12 * (U.quick || 0); s.mana += 25 * (U.well || 0); s.regen *= 1 + .25 * (U.spring || 0); s.hp += 25 * (U.vigor || 0); s.move *= 1 + .1 * (U.swift || 0);
  s.blood += 25 * (U.sanguine || 0); s.star += 25 * (U.astral || 0); s.killHeal += U.thirst || 0; for (const k in UPGRADES) if (UPGRADES[k].rune && U[k]) s.rn[UPGRADES[k].rune] = (s.rn[UPGRADES[k].rune] || 0) + 25 * U[k]; s.linger = 1 + .5 * (U.linger || 0) + (s.uniq.inkwell ? 1 : 0); s.dot = 1 + .4 * (U.wildfire || 0); s.dotT = s.uniq.compound ? 2 : 1; s.cold = (U.cold ? .2 : 0) + (s.uniq.winterheart ? .3 : 0);
  s.cdr += 12 * (U.ward || 0); s.thrift = Math.min(.5, .12 * (U.thrift || 0) + thriftX + (s.uniq.firststaff ? .2 : 0)); s.pickup *= 1 + .4 * (U.magnet || 0); s.searing = U.searing ? 1 : 0;
  if (s.uniq.bogiron) s.pierce += 2; if (s.uniq.ledger) s.gold += 50;
  if (s.uniq.hourglass) { s.cdr += 25; s.mana -= 15; } if (s.uniq.galeweave) s.move *= 1.15; if (s.uniq.wellspring) { s.regen *= 1.5; s.mana -= 20; }
  if (s.uniq.hartstine) s.move *= 1.16; if ((sets.firstcomer || 0) >= 2) s.dmg += 15; if ((sets.firstcomer || 0) >= 3) s.dmg += 2 * Object.keys(S.meta.cleared).length;
  if (s.uniq.fool) { s.dmg += 40; s.taken *= 1.25; } if (s.uniq.thornmail) s.thorns += 15;
  s.cdr = Math.min(50, s.cdr); s.armor = Math.min(60, s.armor); s.hp = Math.round(s.hp);
  s.aslots = 3 + s.aslot; s.dslots = 2 + s.dslot;
  if (run && run.horde && S.meta.perks) for (const id of S.meta.perks.on || []) if (PERKS[id]) PERKS[id].st(s);
  return s;
}
export const runeMult = (st, rune) => (1 + st.dmg / 100) * (1 + (rune === 'flame' ? st.fire : rune === 'wind' ? st.wind : rune === 'stone' ? st.stone : rune === 'blood' ? st.blood : rune === 'star' ? st.star : (st.rn && st.rn[rune]) || 0) / 100);
export const rankMult = n => 1 + .25 * ((n || 1) - 1);
export const xpNeed = L => Math.round(80 + 22 * L * (1 + .05 * L));

// ---- wealth carried home, and the guild's cut
export function carried() {
  const run = S.run, items = [];
  for (const sl of SLOTS) if (S.char.equip[sl]) items.push({ it: S.char.equip[sl], where: 'equip', sl });
  for (const it of run.bag) items.push({ it, where: 'bag' });
  for (const it of run.eggs || []) items.push({ it, where: 'egg' });
  const pots = potionValue(); return { purse: run.purse, items, pots, total: run.purse + pots + items.reduce((a, x) => a + itemValue(x.it), 0) };
}

// ---- potions: bought at the guild, three slots
export const potionCount = () => { const p = S.char.potions || {}; return (p.hp || 0) + (p.mp || 0); };
export const potionValue = () => { const p = S.char.potions || {}; return (p.hp || 0) * POTIONS.hp.price + (p.mp || 0) * POTIONS.mp.price; };
export function buyPotion(k) { const m = S.meta, p = S.char.potions; if (potionCount() >= beltSize() || m.gold < POTIONS[k].price) return false; m.gold -= POTIONS[k].price; p[k] = (p[k] || 0) + 1; save(); return true; }

// ---- contracts
// the board: posted contracts you may accept. Accepted ones stay until done or dropped.
const prizeFor = (r, C) => { const roll = r(), runes = Object.keys(S.meta.mastery).filter(k => runeKnown(k));
  if (roll < .34) return { k: 'gear', rar: C.gold >= 200 ? 2 : 1 };
  if (roll < .52) return { k: 'mastery', rune: runes[Math.floor(r() * runes.length)] || 'flame' };
  if (roll < .68) return { k: 'kn', n: Math.round(C.kn * 2.5) };
  if (roll < .8) return { k: 'egg' }; if (roll < .92) return { k: 'potions' }; return { k: 'waiver' }; };
export const specOf = ct => (ct.kind ? ct : CONTRACTS.find(x => x.id === ct.id));   // older saves hold contracts by name only
export function fillContracts(r = Math.random, fresh = false) {
  const m = S.meta; m.board = m.board || []; if (fresh) m.board = [];
  for (const ct of m.contracts) if (!ct.prize) ct.prize = prizeFor(r, specOf(ct));   // contracts from older saves
  const ctx = { m, open: ALL_LANDS.filter(regionOpen), runes: Object.keys(RUNES).filter(runeKnown), combos: Object.keys(COMBOS).some(comboKnown), company: placeOpen('hire') };
  while (m.board.length < 5) { const C = makeContract(r, ctx, [...m.contracts, ...m.board]); if (!C) break; C.prize = prizeFor(r, C); m.board.push(C); }
}
export function acceptContract(id) { const m = S.meta, i = m.board.findIndex(x => x.id === id); if (i < 0 || m.contracts.length >= contractSlots(m.glvl)) return false; m.contracts.push(m.board.splice(i, 1)[0]); fillContracts(); save(); return true; }
export function dropContract(id) { const m = S.meta, i = m.contracts.findIndex(x => x.id === id); if (i < 0) return; m.contracts.splice(i, 1); save(); }
export function prizeText(p, tierRar = 1) { if (!p) return ''; const P = PRIZES[p.k];
  if (p.k === 'gear') return `${RARITY[Math.max(p.rar, tierRar)].name} gear or better`; if (p.k === 'mastery') return `${RUNES[p.rune] ? RUNES[p.rune].name : 'Rune'} mastery`; if (p.k === 'kn') return `${p.n} guild knowledge`; return P.name; }
function givePrize(p, tierRar, tier) { const m = S.meta, r = Math.random, toBank = it => { if (m.bank.length < bankSize()) m.bank.push(it); else m.gold += itemValue(it); };
  if (!p) return; if (p.k === 'gear') { const rar = Math.max(p.rar, tierRar), up = r() < .2 ? 1 : 0; toBank(genItem(r, tier, 1, null, Math.min(rar + up, 2))); }
  else if (p.k === 'mastery') addMastery(p.rune, 160); else if (p.k === 'kn') addGuildXP(p.n); else if (p.k === 'egg') toBank(genFamiliar(r, tier));
  else if (p.k === 'potions') { const P = S.char.potions; while (potionCount() < beltSize()) { if ((P.hp || 0) <= (P.mp || 0)) P.hp = (P.hp || 0) + 1; else P.mp = (P.mp || 0) + 1; } }
  else if (p.k === 'waiver') m.waiver = 1; }
export function contractDone(c, run, kind) {
  if (c.kind) return met(c, run, kind);
  switch (c.id) { case 'boss': return !!run.bossKilled; case 'nohit': return !!run.nohit; case 'flame': return (run.killsBy.flame || 0) >= 60; case 'wind': return (run.killsBy.wind || 0) >= 60;
    case 'deep': return run.maxFloor >= 2; case 'elite': return (run.named || 0) >= 2; case 'tablet': return run.tablets > 0; case 'survive': return (run.graves || 0) >= 4;
    case 'third': return run.region === 'duhrmarrow' ? run.maxFloor >= 3 : !!run.pressed; case 'stag': return !!run.stagKilled; case 'ash': return run.region === 'brannoch' && run.maxFloor >= 3; case 'potionless': return !!run.potionless; case 'wyrm': return !!run.wyrmKilled; case 'colossus': return !!run.colossusKilled; case 'eyries': return run.region === 'vhalkenn' && (run.graves || 0) >= 5; case 'peak': return run.region === 'vhalkenn' && run.maxFloor >= 4; case 'choir': return !!run.choirKilled; case 'lecterns': return run.region === 'teskaroth' && (run.graves || 0) >= 6; case 'stacks': return run.region === 'teskaroth' && run.maxFloor >= 5; case 'archivist': return !!run.archivistKilled; case 'marks': return run.region === 'aurmouth' && (run.graves || 0) >= 6; case 'cellar': return run.region === 'aurmouth' && run.maxFloor >= 6; }
  return false;
}

// ---- coming home. kind: death, recall, finish. Returns a summary for the return screen; the fee is settled there.
export function comeHome(kind, cause) {
  const run = S.run, c = S.char, m = S.meta, waived = !!m.waiver, pcut = run.partner && PARTNERS[run.partner] ? partnerShare(run.partner, run.partnerDowns) : 0, off = (stats().setx.ledgerbound ? .05 : 0) + (kind === 'death' && m.glvl >= 8 ? .05 : 0), rate = Math.max(kind === 'finish' && m.ending === 'chair' ? 0 : .02, Math.min(.95, feeOf(kind) * (waived ? .5 : 1) + pcut - off)), w = carried(), fee = Math.ceil(w.total * rate); m.waiver = 0;
  const sum = { kind, cause, rate, waived, fee, wealth: w.total, purse: run.purse, done: [], know: [], lost: kind === 'death', region: run.regionName, bossName: (FOES[(REGIONS[run.region] || {}).boss] || {}).name || 'The boss' };
  tallies(run); if (kind === 'finish') run.fin[run.region] = Math.max(run.fin[run.region] || 0, run.tier);
  // contracts
  // a death still pays, at the trust you had; then the streak is gone. Any other return builds it, one step per contract.
  m.streak = m.streak || 0; const st0 = m.streak;
  for (const ct of m.contracts.slice()) if (contractDone(ct, run, kind)) { const C = specOf(ct); if (kind !== 'death') m.streak++;
    const T = streakTier(kind === 'death' ? st0 : m.streak), pay = Math.round(C.gold * CONTRACT_PAY * (1 + .4 * (run.tier - 1)) * T.k * (m.ending === 'guild' ? 1.2 : 1));
    givePrize(ct.prize, T.rar, run.tier); if (T.extra) givePrize({ k: 'egg' }, 1, run.tier);
    sum.done.push({ text: C.text, gold: pay, cut: Math.round(pay * CONTRACT_CUT), prize: prizeText(ct.prize, T.rar) + (T.extra ? ' + a familiar egg' : ''), streak: kind === 'death' ? st0 : m.streak, tier: T.name }); addGuildXP(C.kn); m.contracts.splice(m.contracts.indexOf(ct), 1); }
  m.bestStreak = Math.max(m.bestStreak || 0, m.streak); sum.streak = m.streak; sum.streakLost = kind === 'death' && st0 > 0 ? st0 : 0; if (kind === 'death') m.streak = 0;
  // knowledge from the return. Death teaches most.
  const before = S.toasts.length, b = c.build || { attack: [], def: [], ranks: {} };
  addGuildXP(kind === 'death' ? 40 + 10 * c.level + 15 * run.maxFloor : kind === 'finish' ? 30 : 12);
  addGuildXP(15 * run.tablets);
  for (const id of run.firstKills || []) addGuildXP(['boss', 'stag', 'wyrm', 'colossus'].includes(id) ? 30 : 6);
  if ((run.graves || 0) >= 6) discover('star');
  const used = {}; for (const id of [...b.attack, ...b.def]) { const sp = SPELLS[id] || COMBOS[id]; for (const rn of (sp.runes || [sp.rune])) used[rn] = (used[rn] || 0) + 1; }
  for (const rn in m.mastery) { let x = (run.dmgBy[rn] || 0) * .02; if (kind === 'death' && used[rn]) x += 50 * used[rn] + 6 * c.level; else if (used[rn]) x *= 1.2; if (x) addMastery(rn, x); }
  // specific discoveries
  if (kind === 'death') {
    if ((b.ranks.firebolt || 0) >= 5 || (b.ranks.ember || 0) >= 5) discover('flamewall');
    if ((b.ranks.firebolt || 0) >= 3 && (b.ranks.galeblade || 0) >= 3) discover('crescent');
    m.deaths++; m.records.unshift({ at: Date.now(), name: c.name, level: c.level, where: run.regionName + (run.horde ? ', horde wave ' + run.wave : ', floor ' + run.floor), tier: run.tier, cause: cause || 'unknown', spells: [...b.attack, ...b.def].map(id => [id, b.ranks[id] || 0]), ranks: { ...b.ranks }, kills: run.kills });
    if (m.records.length > 60) m.records.length = 60;
  }
  if ((run.zoneKills || 0) >= 25) discover('linger'); if ((run.dotKills || 0) >= 20) discover('wildfire');
  if (run.region === 'brannoch' && (run.graves || 0) >= 4 && runeKnown('stone')) discover('magmashard'); if (run.region === 'glasmuir' && run.maxFloor >= 3) discover('sandstorm'); if (run.region === 'vhalkenn' && run.maxFloor >= 4 && runeKnown('frost') && runeKnown('storm')) discover('hailstorm'); if (run.region === 'teskaroth' && run.maxFloor >= 4 && runeKnown('script')) discover('covenant'); if (kind === 'death' && /Founder|footsteps/.test(cause || '') && runeKnown('hour')) discover('goldenhour');
  m.tablets += run.tablets; if (m.tablets >= 3) discover('searing');
  sum.know = S.toasts.slice(before).map(t => t.t);
  m.returns++; if (pcut) toast(PARTNERS[run.partner].name + ' took ' + Math.round(pcut * 100) + ' in the hundred, as agreed.');
  if (run.horde) { m.horde = m.horde || {}; const h = m.horde[run.region] || { wave: 0, kills: 0, time: 0 }; m.horde[run.region] = { wave: Math.max(h.wave, run.wave || 0), kills: Math.max(h.kills, run.kills || 0), time: Math.max(h.time, Math.round(run.hordeT || 0)) }; }
  // work for the woman on the street is counted over as many trips as it takes
  { const q = openJob(m); if (q) { const n = run.gravesBy[q.job.region] || 0; if (n) m.jobs[q.id] = (m.jobs[q.id] || 0) + n; } }
  // the character: a death rewinds spells and levels; recall and finish keep them
  if (kind === 'death') { c.level = 1; c.xp = 0; c.build = null; }
  if (kind === 'finish') { const k = run.region; m.cleared[k] = Math.max(m.cleared[k] || 0, run.tier);
    if (k === 'aurmouth' && !m.ending) m.endPending = 1; }
  if ((m.cleared.duhrmarrow || 0) >= 1 && !m.gone) m.stranger = 1;
  sum.items = w.items; sum.owed = fee;
  return sum;
}
// pay the fee: from the purse first, then by selling what the player picks, then from the bank, then on credit
export function payFee(sum, sold, fromBank) {
  const run = S.run, m = S.meta; let owed = sum.fee, purse = run.purse;
  const p = Math.min(purse, owed); purse -= p; owed -= p;
  let saleGold = 0; for (const x of sold) { saleGold += itemValue(x.it); if (x.where === 'equip') S.char.equip[x.sl] = null; else if (x.where === 'egg') run.eggs.splice(run.eggs.indexOf(x.it), 1); else run.bag.splice(run.bag.indexOf(x.it), 1); }
  const s2 = Math.min(saleGold, owed); owed -= s2; purse += saleGold - s2;
  if (owed > 0 && fromBank) { const b = Math.min(m.gold, owed); m.gold -= b; owed -= b; }
  if (owed > 0) { m.debt += owed; owed = 0; }
  m.gold += purse;
  // the bag goes into the bank (anything that does not fit is sold)
  for (const it of run.bag) { if (m.bank.length < bankSize()) m.bank.push(it); else m.gold += itemValue(it); }
  for (const e of run.eggs || []) { if (m.bank.length < bankSize()) m.bank.push(e); else m.gold += itemValue(e); }
  for (const d of sum.done) m.gold += d.gold - d.cut;
  // the guild collects on any debt
  let collected = 0; if (m.debt > 0) { collected = Math.min(m.debt, Math.floor(m.gold * .5)); m.debt -= collected; m.gold -= collected; }
  sum.collected = collected;
  S.run = null; fillContracts(Math.random, true); refreshMerchant(); save();
}
export function refreshMerchant(r = Math.random) { if (S.meta.glvl < 3) return; const best = Math.max(1, ...Object.values(S.meta.cleared)); S.meta.merchant = []; for (let i = 0; i < 4 + (S.meta.glvl >= 6 ? 2 : 0); i++) S.meta.merchant.push(genItem(r, Math.max(1, best), 1)); }
export function takeLoan() { const lv = Math.min(LOAN.amount.length, S.meta.glvl) - 1, a = LOAN.amount[lv]; S.meta.gold += a; S.meta.debt += Math.round(a * (1 + loanRate())); save(); return a; }
export const SHELVE_COST = 40;

// ---- the guild's doors (Rod, 2026-12-05): a new wizard has the Rewind Chamber and the Gate. Everything else is earned.
export const PLACE_NEED = {
  vault: { ok: m => m.returns >= 1, no: 'The Vault keeps nothing for a wizard who has brought nothing back.', yes: 'You came back. The Vault has opened an account in your name.' },
  records: { ok: m => m.deaths >= 1, no: 'The Hall of Records has no page for you. You have not died yet.', yes: 'Your first death is on file. The Hall of Records is open to you.' },
  apoth: { ok: m => m.returns >= 3, no: 'The Apothecary does not sell to strangers. Come back a little more often.', yes: 'The Apothecary has decided you will live long enough to be a customer.' },
  board: { ok: m => m.returns >= 2, no: 'The Contract Hall gives work to wizards the guild knows. It does not know you yet.', yes: 'The guild knows your name now. The Contract Hall will give you work.' },
  count: { ok: m => m.returns >= 4 || m.debt > 0, no: 'The Counting House does not open a ledger for so little.', yes: 'The Counting House has opened a ledger in your name. This is not a kindness.' },
  archive: { ok: m => m.glvl >= 2, no: 'The Archive is shut. The guild has not learned enough from you to fill it.', yes: 'The Archive has unbarred its doors.' },
  hire: { ok: m => (m.cleared.duhrmarrow || 0) >= 1, no: "The Debtors' Yard does not rent to wizards who have finished nothing.", yes: "The Debtors' Yard will rent you company now. They take a share." },
  merchant: { ok: m => m.glvl >= 3, no: 'The Merchant has not come to this street yet. He follows the money.', yes: 'The Merchant has set up his stall.' },
};
export const placeOpen = k => !PLACE_NEED[k] || !!PLACE_NEED[k].ok(S.meta);
// doors that opened since the last look (announced once)
export function newDoors() { const m = S.meta, first = !m.opened, out = []; m.opened = m.opened || {}; for (const k in PLACE_NEED) if (placeOpen(k) && !m.opened[k]) { m.opened[k] = 1; if (!first || (m.returns + m.deaths) <= 1) out.push(PLACE_NEED[k].yes); } return out; }

// ---- what you may wear. Most of it has to be earned; the words say how.
const did = r => m => (m.cleared[r] || 0) >= 1, horde = n => m => Object.values(m.horde || {}).some(h => h.wave >= n);
export const WARDROBE = {
  hat: { 4: ['The storm hat is for wizards who have silenced the Wind-Choir.', did('vhalkenn')], 6: ['The lamp mitre is given when the guild reaches its third level.', m => m.glvl >= 3], 8: ['The dark cowl is for those who have died ten times.', m => m.deaths >= 10], 9: ['The moon cone belongs to those who know the Star rune.', () => runeKnown('star')], 10: ['The turban is worn by those who have crossed Glasmuir.', did('glasmuir')], 11: ['The circlet is for a wizard ten contracts deep in the guild\'s trust.', m => (m.bestStreak || 0) >= 10], 12: ['The bone crown was the Barrow-Reeve\'s. Take it from him.', did('duhrmarrow')], 13: ['The skull helm is for a wizard who has stood to the tenth wave of a horde.', horde(10)], 14: ['The dream helm is kept in Teskaroth, behind the Last Archivist.', did('teskaroth')] },
  cloak: { 2: ['The gravewarden\'s cloak is buried in Duhrmarrow.', did('duhrmarrow')], 3: ['Starfall is woven once you know the Star rune.', () => runeKnown('star')], 4: ['The leaf cloak grows back after Brannoch burns.', did('brannoch')], 5: ['The white fur comes down from Vhalkenn with whoever survives it.', did('vhalkenn')], 6: ['The relic cloak is for ten rune tablets brought home.', m => m.tablets >= 10], 7: ['The feathered cloak is for the fifteenth wave of a horde.', horde(15)], 8: ['The sky cloak is for a hand grown sure with Wind.', () => mastery('wind') >= 4], 9: ['The storm cloak is for those who have found the Storm rune.', () => runeKnown('storm')], 10: ['The market cloak costs nothing. You only have to be seen holding two thousand gold.', m => m.gold >= 2000 || m.rich], 11: ['Ermine is for whoever has stood beneath the guild and come back up.', did('aurmouth')] },
};
export function newWear() { const m = S.meta, first = !m.worn, out = []; m.worn = m.worn || {}; for (const k in WARDROBE) for (const i in WARDROBE[k]) if (canWear(k, i) && !m.worn[k + i]) { m.worn[k + i] = 1; if (!first) out.push([k, +i]); } return out; }
export const canWear = (k, i) => { const w = WARDROBE[k] && WARDROBE[k][i]; return !w || !!(S.meta && w[1](S.meta)); };
// how the wizard looks with what is worn on top: a robe and a staff show, unless the player would rather they did not
export function wearing(c = S.char) { const L = { ...tidy(c.look) }; for (const k of ['hat', 'cloak']) if (!canWear(k, L[k])) L[k] = 0; if (S.settings.showGear !== false) { const w = c.equip.weapon, r = c.equip.robe, o = c.equip.offhand; if (w) L.staff = lookOf(w); if (r) L.robe = lookOf(r); if (o) { const k = lookOf(o); L.off = 1 + k; if (!k) L.offc = o.rar > 1 ? RARITY[o.rar].col : '#7ad8ff'; } } return L; }
