// Wayfarer: the deep place (Build 8.5). Every far land's deep place is now a dungeon you go down into: one to three
// floors of rooms from delve.js (fights, traps, levers, keys, braziers, a guardian), in the zone's own stone, and
// then a last chamber where the land's trouble has its master. The quest's "delve" step is done when you have seen
// the chamber, and the "boss" step when its master is dead. The door back out opens beside the doorway you came in by.
import { G, S, X, on, dayOf } from './core.js';
import { MOBS } from './data.js';
import { DELVE } from './delve.js';
import { dungeon } from './seadungeons.js';
import * as F from './farscript.js';
import { seedOf, sizeOf } from './far.js';
const cap = s => s[0].toUpperCase() + s.slice(1);
const THEME = { frost: 'white', storm: 'sea', isles: 'sea', plains: 'stone', sands: 'stone', canyon: 'stone', jungle: 'jungle', river: 'white', fen: 'sea', peaks: 'stone', fire: 'lava', sky: 'white', elder: 'jungle', dead: 'dead', machine: 'hum', under: 'hum', shire: 'stone', empire: 'white', giant: 'stone', bright: 'white', market: 'stone', dream: 'hum', godbones: 'dead', hive: 'jungle' };
const POOL = { frost: ['risen', 'wolf', 'skeleton'], storm: ['drowned', 'crab', 'pirate'], isles: ['crab', 'drowned', 'merrow'], plains: ['bandit', 'skeleton', 'wolf'], sands: ['skeleton', 'bandit', 'spider'], canyon: ['bandit', 'spider', 'rat'], jungle: ['spider', 'cultist', 'skeleton'], river: ['skeleton', 'cultist', 'drowned'], fen: ['drowned', 'risen', 'spider'], peaks: ['skeleton', 'wolf', 'golem'], fire: ['skeleton', 'cultist', 'golem'], sky: ['wraith', 'skeleton', 'cultist'], elder: ['spider', 'cultist', 'wraith'], dead: ['risen', 'skeleton', 'wraith'], machine: ['golem', 'rat', 'skeleton'], under: ['spider', 'rat', 'risen'], shire: ['cultist', 'rat', 'risen'], empire: ['skeleton', 'skelarcher', 'bandit'], giant: ['rat', 'spider', 'golem'], bright: ['skeleton', 'pirate', 'cultist'], market: ['bandit', 'rat', 'cultist'], dream: ['wraith', 'cultist', 'spider'], godbones: ['skeleton', 'cultist', 'risen'], hive: ['spider', 'stinger', 'rat'] };
const enc = n => String.fromCharCode(97 + (n % 26)) + String.fromCharCode(97 + Math.floor(n / 26));
export const keyOf = L => 'fd' + enc(L.gx) + enc(L.gy);
const fromKey = k => { const m = /^fd([a-z])([a-z])([a-z])([a-z])$/.exec(k); if (!m) return null; const d = (a, b) => a.charCodeAt(0) - 97 + (b.charCodeAt(0) - 97) * 26; return F.landAt(seedOf(), d(m[1], m[2]), d(m[3], m[4]), sizeOf()); };
const LS = id => { const f = S.world.far || (S.world.far = { lands: {} }); return f.lands[id] || (f.lands[id] = { q: 0, ph: 0, found: dayOf() }); };
// make sure the dungeon is on the books (also after a load, when only the key is known)
function ensure(key) { if (DELVE[key]) return DELVE[key]; const L = fromKey(key); if (!L) return null; const own = X.farDeepPool?.(L), pool = (own ? [...own, ...(POOL[L.zone] || ['skeleton']).slice(0, 1)] : POOL[L.zone] || ['skeleton', 'rat']).filter(m => MOBS[m]), g = pool[0] || 'skeleton'; DELVE[key] = { name: cap(L.dungeon.name), theme: THEME[L.zone] || 'stone', floors: L.size === 'vast' ? 3 : L.size === 'big' ? 2 : 1, R: L.size === 'small' ? 2 : 3, mobs: pool.length ? pool : ['rat'], mini: [g, `Keeper of ${L.dungeon.name}`], far: L.id }; X.farKitFor?.(L, DELVE[key]); return DELVE[key]; }
X.farDeepKey = L => { const k = keyOf(L); ensure(k); return k; };
const ARENA = ['#############', '#.....B.....#', '#...........#', '#..#.....#..#', '#...........#', '#.m.......m.#', '#...........#', '#..#.....#..#', '#...........#', '#.....E.....#', '#############'];
{ const b0 = X.buildCell; X.buildCell = id => { const m = /^(fd[a-z]{4})(_d\d)?$/.exec(id); if (m) ensure(m[1]); if (!m || m[2]) return b0?.(id) || null; const L = fromKey(id), D = DELVE[id]; if (!L) return b0?.(id) || null; const pool = D.mobs;
  const c = dungeon(id, `${D.name}: the heart`, ARENA, D.theme, { x: 0, z: 0 }, (cc, ch, x, z) => { if (ch === 'B') cc.mobs.push({ mob: X.farMaster?.(L) || (MOBS.sorrel ? 'sorrel' : pool[0]), x, z, boss: 1 }); if (ch === 'm') cc.mobs.push({ mob: pool[1] || pool[0], x, z }); });
  c.farDeep = L.id; const sp = (S.world.dvIn || {})[id]?.back; for (const o of c.objs) if (o.kind === 'door' && o.to === 'vale') { o.to = L.id; o.at = sp ? { x: sp.x, z: sp.z, yaw: 0 } : { x: 0, z: 10, yaw: Math.PI }; o.name = `Out, to ${L.town}`; } return c; }; }
on('enter', () => { const c = G.cell, p = G.player; if (!c?.farDeep) return; const s = LS(c.farDeep), L = fromKey(c.id); if (!L) return; if (!s.deepSeen) { s.deepSeen = dayOf(); if (!c.kit) X.toast?.(`${cap(L.dungeon.name)}: ${L.dungeon.odd}.`, 'quest'); }
  for (const e of G.ents) { if (e === p || !e.dkey || !e.dkey.startsWith(c.id + '_m') || e.fdDone) continue; e.fdDone = 1; const i = +e.dkey.slice((c.id + '_m').length), m = c.mobs[i], k = 1 + L.level * .05; e.hp = e.hpMax = Math.round(e.hpMax * k * (m?.boss ? 2.2 : 1)); e.dmgK = 1 + L.level * .035; e.lvl = L.level + (m?.boss ? 3 : 0); e.hostilePC = true; if (m?.boss) { e.name = cap(L.threat.boss); e.farBossOf = c.farDeep; e.mini = 1; { const pz = X.farPrize?.(L, 2); if (pz) (e.loot = e.loot || []).push([pz, 1]); } } else e.name = cap(String(L.threat.foes[i % 3]).replace(/s$/, '')); } });
on('kill', e => { if (!e?.farBossOf) return; const s = LS(e.farBossOf); s.bossDead = dayOf(); S.world.dead[e.dkey] = dayOf() + 9999; X.toast?.(`${e.name} is down. The way out is behind you.`, 'quest'); X.sfx?.('quest'); });
X.farDeepTest = { keyOf, fromKey, ensure };
