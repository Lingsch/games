// Wayfarer: the deep places fill up again (Build 18.0). Rod's design, 15 December (section 5): "Cleared dungeons. Renewal can include ordinary enemies,
// bosses and unique treasure within the same 29-day limit. Keep story consequences distinct from repeatable encounters."
//   What lives down there has always come back after some days. Now the chests do too, twenty-six days after you first opened that place, and where a
// story has been told to its end something else has moved into the last chamber. The story stays as you left it.
//   S.world.visits[cell] = {from: the day you first came since it was last full, n: how many times it has filled up}
import { G, S, X, on, dayOf, openAir, strSeed } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { ITEMS, MOBS, LOOT } from './data.js';
import { variant } from './grades.js';
const { round, max, floor } = Math, WAIT = 26;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const NAMES = ['The New Tenant', 'The One in the Far Corner', 'Whoever Lives Here Now', 'The Lodger', 'The One with the Keys', 'The Late Arrival', 'The Second Owner', 'The One Who Stayed', 'The Caretaker', 'The One Who Heard That It Was Empty'];
const SAY = ['Somebody has been down here since you were. There are other footprints over yours.', 'It has been a month, and the place has not been empty. You can smell a fire.', 'Things have been moved. Whoever did it has filled up what you had emptied.'];
const V = () => S.world.visits || (S.world.visits = {}), deep = c => !!c && !openAir(c) && (c.dungeon || c.hole || c.farDeep);
// (what you have left in a chest yourself stays in it)
export function refill(c, n) {
  if (!deep(c) || X.homeStorage?.(c.id) || c.steadRoom) return 0;
  const seen = new Set();
  for (const o of c.objs || []) {
    if (o.kind !== 'container' || !o.cid || seen.has(o.cid) || o.cid === 'evidence' || o.cid.startsWith('home_')) continue;
    const was = S.world.cont?.[o.cid];
    if (!was || (!o.again && (!LOOT[o.loot] || o.items?.length))) continue;
    seen.add(o.cid);
    const fresh = o.again ? o.again() : R.rollLoot(LOOT[o.loot], strSeed(`${o.cid}|r${n}`));
    const target = new Map();
    for (const [id, m] of fresh) {
      const d = ITEMS[id];
      if (!d || d.quest || d.unique || d.key || m <= 0) continue;
      target.set(id, (target.get(id) || 0) + m);
    }
    // Replenish a depleted stack. Repeated visits must never compound unclaimed
    // gold or strip player deposits, including units carrying a theft mark.
    for (const [id, m] of target) {
      const count = was.reduce((v, a) => v + (a[0] === id ? a[1] : 0), 0);
      if (count < m && (count || was.length < 15)) R.putRow(was, id, m - count);
    }
  }
  return seen.size;
}
export function tenant(c, n) { const q = c.heart?.q, L = q?.L, at = c.spots?.end; if (!L || !at) return null; const pool = [...(X.farPool?.(L) || []), 'bandit'].filter(k => MOBS[k]), mk = pool[hash(q.key + n) % pool.length], p = Gm.safeSpot(at.x, at.z - 1), e = Gm.spawnMob(mk, p.x, p.z, { r: 3 }); e.name = NAMES[hash(q.key + 'n' + n) % NAMES.length]; e.mini = 1; e.tenant = q.key; e.tenantCycle = n; e.hostilePC = true; e.hp = e.hpMax = round(e.hpMax * (1 + L.level * .05) * 2); e.dmgK = 1 + L.level * .035; e.lvl = L.level + 3; for (let i = 0; i < 2; i++) { const s = Gm.safeSpot(at.x - 3 + i * 6, at.z + 1), m = Gm.spawnMob(pool[hash(q.key + n + i) % pool.length], s.x, s.z, { r: 3 }); m.hostilePC = true; m.hp = m.hpMax = round(m.hpMax * (1 + L.level * .05) * .8); m.dmgK = 1 + L.level * .03; m.lvl = L.level; } return e; }
function queueTenant(c, v) {
  const n = v.n;
  setTimeout(() => {
    if (G.cell === c && V()[c.id] === v && v.boss && v.n === n && !G.ents.some(e => e.tenant)) tenant(c, n);
  }, 60);
}
on('enter', () => {
  const c = G.cell;
  if (!S.world || !deep(c)) return;
  const d = dayOf(), v = V()[c.id];
  if (!v) { V()[c.id] = { from: d, n: 0 }; return; }
  const h = c.heart && S.world.holes?.[c.heart.q.key], over = h && h.st >= 40;
  if (d - v.from < WAIT) { if (over && v.boss) queueTenant(c, v); return; }
  v.n++; v.from = d;
  const k = refill(c, v.n);
  if (over) { v.boss = 1; queueTenant(c, v); }
  if (k || over) X.toast?.(SAY[hash(c.id + v.n) % SAY.length], '');
});
on('kill', e => {
  if (!e?.tenant) return;
  const c = G.cell, v = V()[c?.id], q = c?.heart?.q, L = q?.L;
  if (!L || !v?.boss || e.tenant !== q.key || e.tenantCycle !== v.n) return;
  v.boss = 0; e.tenant = null;
  const n = v?.n || 1, id = X.farPrize?.(L, n * 3 + hash(c.id) % 7), g = L.level > 30 ? 2 : 1, coin = 40 + L.level * 6; S.gold += coin; X.sfx?.('coin'); if (id && ITEMS[id]) { let it = id; try { variant(id + '+' + g); it = ITEMS[id + '+' + g] ? id + '+' + g : id; } catch { it = id; } R.addItem(it, 1); X.toast?.(`${coin} coin, and ${ITEMS[it].name}.`, 'loot'); } else X.toast?.(`${coin} coin.`, 'loot'); S.stats.tenants = (S.stats.tenants || 0) + 1; });
X.renewTest = { refill, tenant, V, WAIT, NAMES, deep }; void max; void floor;
