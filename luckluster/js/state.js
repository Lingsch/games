// What is kept: the guild (knowledge, bank, records, contracts), the wizard (level, build, gear), and an expedition in progress.
import { SPELLS, COMBOS, UPGRADES, SLOTS, RARITY, AFFIX, RARE_AFFIX, BASES, UNIQUES, SETS, FAMILIARS, GUILD_LEVELS, GUILD_UNLOCK, MASTERY, MASTERY_UNLOCK,
  DISCOVERIES, CONTRACTS, CONTRACT_CUT, FEES, START_RUNES, RUNES, LOAN, RESEARCH, POTIONS, POTION_SLOTS } from './data.js';

export const KEY = 'luckluster-1';
export const S = { meta: null, char: null, run: null, settings: { autoAim: false, quality: 'high' }, toasts: [] };

export function newMeta() {
  return { v: 1, gxp: 0, glvl: 1, kp: 0, research: {}, mastery: { flame: { xp: 0, lvl: 1 }, wind: { xp: 0, lvl: 1 }, stone: { xp: 0, lvl: 1 }, blood: { xp: 0, lvl: 1 }, star: { xp: 0, lvl: 1 } }, disc: {}, seen: {}, tablets: 0,
    shelved: {}, bank: [], gold: 40, debt: 0, records: [], contracts: [], cleared: {}, merchant: [], uid: 1, deaths: 0, returns: 0 };
}
export function newChar(name, look) { return { name, look, level: 1, xp: 0, build: null, potions: { hp: 0, mp: 0 }, equip: { weapon: null, offhand: null, robe: null, ring1: null, ring2: null, amulet: null, shoes: null, familiar: null } }; }

export function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.meta) { S.meta = d.meta; S.char = d.char; S.run = d.run || null; S.settings = { ...S.settings, ...(d.settings || {}) }; migrate(); return true; } } catch (e) { console.warn('load', e); }
  return false;
}
// saves from earlier builds: add what they are missing
function migrate() {
  const m = S.meta; m.kp = m.kp ?? Math.round(m.gxp || 0); m.research = m.research || {};
  for (const r of ['flame', 'wind', 'stone', 'blood', 'star']) m.mastery[r] = m.mastery[r] || { xp: 0, lvl: 1 };
  if (S.char) S.char.potions = S.char.potions || { hp: 0, mp: 0 };
  if (S.run) { S.run.region = S.run.region || 'duhrmarrow'; }
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, at: Date.now(), meta: S.meta, char: S.char, run: S.run, settings: S.settings })); } catch (e) { console.warn('save', e); } }
export function wipe() { localStorage.removeItem(KEY); S.meta = S.char = S.run = null; }
export const toast = (t, kind = '') => S.toasts.push({ t, kind });

// ---- knowledge (hidden: nothing here is ever shown as a number)
export const runeKnown = r => START_RUNES.includes(r) || (r === 'stone' && S.meta.disc.stone) || !!S.meta.research[r];
export const runeFound = r => !!S.meta.disc[r];
// a spell is offered once its rune is known, unless a discovery or a mastery level has to come first
export const spellKnown = id => { const sp = SPELLS[id]; if (!runeKnown(sp.rune)) return false; if (id === 'flamewall') return !!S.meta.disc.flamewall;
  for (const r in MASTERY_UNLOCK) for (const l in MASTERY_UNLOCK[r]) if (MASTERY_UNLOCK[r][l].spell === id) return S.meta.mastery[r].lvl >= +l; return true; };
export function research(r) { const m = S.meta, c = RESEARCH[r]; if (!runeFound(r) || m.research[r] || m.kp < c) return false; m.kp -= c; m.research[r] = 1; toast('The guild has finished its research. ' + RUNES[r].name + ' spells can now be offered to you.', 'know'); save(); return true; }
export function comboKnown(id) {
  if (S.meta.disc[id]) return true;
  for (const r in MASTERY_UNLOCK) for (const l in MASTERY_UNLOCK[r]) if (MASTERY_UNLOCK[r][l].combo === id && S.meta.mastery[r].lvl >= +l) return true;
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
export const bankSize = () => (S.meta.glvl >= 3 ? 48 : S.meta.glvl >= 2 ? 36 : 24);

// ---- gear
const pickW = (r, list) => { let t = 0; for (const [, w] of list) t += w; let x = r() * t; for (const [v, w] of list) if ((x -= w) <= 0) return v; return list[0][0]; };
export function genItem(r, tier = 1, boost = 0, slot = null, forceRar = null) {
  // Rarity. Shallow tier, about 14 drops a clear: roughly 2 blues a clear, a purple about one clear in four, legendaries and set pieces rarer still.
  // boost (named foes, the boss, rich chests, deeper tiers) raises the better rarities, the rarest most.
  const rar = forceRar ?? pickW(r, [[0, 84], [1, 14 * (1 + .6 * boost)], [2, 1.1 * (1 + 1.2 * boost)], [3, .25 * (1 + 1.5 * boost)], [4, .35 * (1 + 1.5 * boost)]]);
  if (!slot) slot = SLOTS[Math.floor(r() * 7)];
  const it = { id: S.meta.uid++, slot: slot === 'ring2' ? 'ring1' : slot, rar, tier, aff: {} };
  if (rar === 3) { const u = UNIQUES.filter(u => u.slot === it.slot); const U = u.length ? u[Math.floor(r() * u.length)] : UNIQUES[Math.floor(r() * UNIQUES.length)]; it.slot = U.slot; it.uniq = U.id; it.name = U.name; }
  if (rar === 4) { const keys = Object.keys(SETS), sk = keys[Math.floor(r() * keys.length)], st = SETS[sk]; it.slot = st.slots[Math.floor(r() * st.slots.length)]; it.set = sk; }
  if (!it.name) { const b = BASES[it.slot]; it.name = b[Math.floor(r() * b.length)]; if (it.set) it.name = SETS[it.set].pre + ' ' + it.name.split(' ').pop(); }
  const elig = Object.keys(AFFIX).filter(k => (!AFFIX[k][3] || AFFIX[k][3].includes(it.slot) || (it.slot === 'ring1' && AFFIX[k][3].includes('ring2'))) && (!RARE_AFFIX[k] || rar >= 2));
  const n = RARITY[rar].n; for (let i = 0; i < n && elig.length; i++) {
    const k = elig.splice(Math.floor(r() * elig.length), 1)[0], a = AFFIX[k]; it.aff[k] = a[1] === a[2] ? a[1] : Math.round((a[1] + r() * (a[2] - a[1])) * (1 + .25 * (tier - 1))); }
  return it;
}
export function genFamiliar(r, tier = 1) {
  const kinds = Object.keys(FAMILIARS), kind = kinds[Math.floor(r() * kinds.length)], it = { id: S.meta.uid++, slot: 'familiar', rar: 1, tier, aff: {}, fam: { kind, lvl: 1, xp: 0 }, name: FAMILIARS[kind].name };
  const elig = ['pickup', 'gold', 'xp']; const k = elig[Math.floor(r() * 3)], a = AFFIX[k]; it.aff[k] = Math.round(a[1] + r() * (a[2] - a[1])); return it;
}
export const itemValue = it => Math.round((8 + 5 * Object.keys(it.aff).length) * RARITY[it.rar].v * (1 + .5 * (it.tier - 1)) * (it.fam ? 1 + .3 * (it.fam.lvl - 1) : 1));
export function affText(k, v) { const a = AFFIX[k]; return (a[0].startsWith('%') ? '+' + v + a[0] : '+' + v + a[0]); }

// ---- the numbers a wizard fights with
export function stats() {
  const c = S.char, run = S.run, b = c.build || { ups: {} }, U = b.ups || {};
  const s = { hp: 100, mana: 100, regen: 6.67, move: 4.4, cast: 0, dmg: 0, fire: 0, wind: 0, stone: 0, blood: 0, star: 0, taken: 1, thorns: 0, killMana: 0, area: 0, proj: 0, pierce: 0, cdr: 0, armor: 0, pickup: 2.6, gold: 0, xp: 0, reroll: 0, ban: 0, aslot: 0, dslot: 0, uniq: {}, killHeal: 0, searing: 0 };
  const add = (aff, k = 1) => { for (const key in aff) { const v = aff[key] * k;
    switch (key) { case 'dmg': s.dmg += v; break; case 'fire': s.fire += v; break; case 'wind': s.wind += v; break; case 'stone': s.stone += v; break; case 'blood': s.blood += v; break; case 'star': s.star += v; break; case 'cast': s.cast += v; break;
      case 'mana': s.mana += v; break; case 'regen': s.regen *= 1 + v / 100; break; case 'hp': s.hp += v; break; case 'armor': s.armor += v; break; case 'move': s.move *= 1 + v / 100; break;
      case 'cdr': s.cdr += v; break; case 'area': s.area += v; break; case 'pickup': s.pickup *= 1 + v / 100; break; case 'gold': s.gold += v; break; case 'xp': s.xp += v; break;
      case 'proj': s.proj += Math.round(aff[key]); break; case 'pierceA': s.pierce += Math.round(aff[key]); break; case 'reroll': s.reroll += Math.round(aff[key]); break; case 'ban': s.ban += Math.round(aff[key]); break;
      case 'aslot': s.aslot += Math.round(aff[key]); break; case 'dslot': s.dslot += Math.round(aff[key]); break; } } };
  const sets = {};
  for (const sl of SLOTS) { const it = c.equip[sl]; if (!it) continue; add(it.aff); if (it.uniq) s.uniq[it.uniq] = 1; if (it.set) sets[it.set] = (sets[it.set] || 0) + 1; }
  if ((sets.barrowmoor || 0) >= 2) s.hp *= 1.15; if ((sets.barrowmoor || 0) >= 3) s.killHeal = 1;
  if ((sets.cinderborn || 0) >= 2) s.fire += 20; if ((sets.cinderborn || 0) >= 3) s.killMana = 2;
  if ((sets.stormcaller || 0) >= 2) s.cast += 15; if ((sets.stormcaller || 0) >= 3) { s.pierce += 1; s.cdr += 10; }
  if ((sets.starreader || 0) >= 2) s.mana += 25; let thriftX = 0; if ((sets.starreader || 0) >= 3) { s.regen *= 1.2; thriftX = .1; }
  if (run && run.buffs) add(run.buffs, 1);
  s.dmg += 15 * (U.focus || 0); s.fire += 25 * (U.kindling || 0); s.wind += 25 * (U.tailwind || 0); s.stone += 25 * (U.bedrock || 0); s.proj += U.split || 0; s.pierce += U.pierce || 0;
  s.area += 20 * (U.wide || 0); s.cast += 12 * (U.quick || 0); s.mana += 25 * (U.well || 0); s.regen *= 1 + .25 * (U.spring || 0); s.hp += 25 * (U.vigor || 0); s.move *= 1 + .1 * (U.swift || 0);
  s.blood += 25 * (U.sanguine || 0); s.star += 25 * (U.astral || 0); s.killHeal += U.thirst || 0;
  s.cdr += 12 * (U.ward || 0); s.thrift = Math.min(.5, .12 * (U.thrift || 0) + thriftX); s.pickup *= 1 + .4 * (U.magnet || 0); s.searing = U.searing ? 1 : 0;
  if (s.uniq.bogiron) s.pierce += 2; if (s.uniq.ledger) s.gold += 50;
  if (s.uniq.hourglass) { s.cdr += 25; s.mana -= 15; } if (s.uniq.galeweave) s.move *= 1.15; if (s.uniq.wellspring) { s.regen *= 1.5; s.mana -= 20; }
  if (s.uniq.fool) { s.dmg += 40; s.taken *= 1.25; } if (s.uniq.thornmail) s.thorns += 15;
  s.cdr = Math.min(50, s.cdr); s.armor = Math.min(60, s.armor); s.hp = Math.round(s.hp);
  s.aslots = 3 + s.aslot; s.dslots = 2 + s.dslot;
  return s;
}
export const runeMult = (st, rune) => (1 + st.dmg / 100) * (1 + (rune === 'flame' ? st.fire : rune === 'wind' ? st.wind : rune === 'stone' ? st.stone : rune === 'blood' ? st.blood : rune === 'star' ? st.star : 0) / 100);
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
export function buyPotion(k) { const m = S.meta, p = S.char.potions; if (potionCount() >= POTION_SLOTS || m.gold < POTIONS[k].price) return false; m.gold -= POTIONS[k].price; p[k] = (p[k] || 0) + 1; save(); return true; }

// ---- contracts
export function fillContracts(r = Math.random) {
  const m = S.meta; while (m.contracts.length < 3) { const pool = CONTRACTS.filter(c => !m.contracts.some(x => x.id === c.id) && (!c.need || m.cleared.duhrmarrow)); m.contracts.push({ id: pool[Math.floor(r() * pool.length)].id }); }
}
export function contractDone(c, run) {
  switch (c.id) { case 'boss': return !!run.bossKilled; case 'nohit': return !!run.nohit; case 'flame': return (run.killsBy.flame || 0) >= 60; case 'wind': return (run.killsBy.wind || 0) >= 60;
    case 'deep': return run.maxFloor >= 2; case 'elite': return (run.named || 0) >= 2; case 'tablet': return run.tablets > 0; case 'survive': return (run.graves || 0) >= 4;
    case 'third': return run.region === 'duhrmarrow' ? run.maxFloor >= 3 : !!run.pressed; case 'stag': return !!run.stagKilled; case 'ash': return run.region === 'brannoch' && run.maxFloor >= 3; case 'potionless': return !!run.potionless; case 'wyrm': return !!run.wyrmKilled; case 'colossus': return !!run.colossusKilled; }
  return false;
}

// ---- coming home. kind: death, recall, finish. Returns a summary for the return screen; the fee is settled there.
export function comeHome(kind, cause) {
  const run = S.run, c = S.char, m = S.meta, rate = FEES[kind], w = carried(), fee = Math.ceil(w.total * rate);
  const sum = { kind, cause, rate, fee, wealth: w.total, purse: run.purse, done: [], know: [], lost: kind === 'death', region: run.regionName, bossName: { brannoch: 'The Cinder Stag', glasmuir: 'The Glass Colossus' }[run.region] || 'The Barrow-Reeve' };
  // contracts
  for (const ct of m.contracts.slice()) if (contractDone(ct, run)) { const C = CONTRACTS.find(x => x.id === ct.id); const pay = Math.round(C.gold * (1 + .4 * (run.tier - 1))); sum.done.push({ text: C.text, gold: pay, cut: Math.round(pay * CONTRACT_CUT) }); addGuildXP(C.kn); m.contracts.splice(m.contracts.indexOf(ct), 1); }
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
    m.deaths++; m.records.unshift({ at: Date.now(), name: c.name, level: c.level, where: run.regionName + ', floor ' + run.floor, tier: run.tier, cause: cause || 'unknown', spells: [...b.attack, ...b.def].map(id => [id, b.ranks[id] || 0]), ranks: { ...b.ranks }, kills: run.kills });
    if (m.records.length > 60) m.records.length = 60;
  }
  m.tablets += run.tablets; if (m.tablets >= 3) discover('searing');
  sum.know = S.toasts.slice(before).map(t => t.t);
  m.returns++;
  // the character: a death rewinds spells and levels; recall and finish keep them
  if (kind === 'death') { c.level = 1; c.xp = 0; c.build = null; }
  if (kind === 'finish') { const k = run.region; m.cleared[k] = Math.max(m.cleared[k] || 0, run.tier); }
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
  S.run = null; fillContracts(); refreshMerchant(); save();
}
export function refreshMerchant(r = Math.random) { if (S.meta.glvl < 3) return; S.meta.merchant = []; for (let i = 0; i < 4; i++) S.meta.merchant.push(genItem(r, Math.max(1, S.meta.cleared.duhrmarrow || 1), 1)); }
export function takeLoan() { const lv = Math.min(LOAN.amount.length, S.meta.glvl) - 1, a = LOAN.amount[lv]; S.meta.gold += a; S.meta.debt += Math.round(a * (1 + LOAN.rate)); save(); return a; }
export const SHELVE_COST = 40;
