// Wayfarer: what lies on a shelf is for sale (Build 18.0), and some more about things. Rod's design, 15 December (section 2): "An item for sale offers
// purchase in ordinary play. Sneaking permits theft." "Strength governs lifting separately from inventory capacity. Companions can help." "Rotate,
// position, release or throw it." "An abandoned goblet may remain on a sill, its owner may recognize and retrieve it, or a passerby may steal it."
// (Section 3): "Ledgers reflect actual accounts." "Read warrants and evidence records."
//   Asked for in game.js (things put down by hand) and everything.js (all the rest). S.world.sold[id] = the day on which you bought it off the shelf.
import { G, S, X, on, dayOf, hourOf, esc, openAir } from './core.js';
import * as Gm from './game.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { ROLE } from './cityfolk.js';
import { touchable } from './tags.js';
const { max, min, abs, round, floor, random, hypot, PI } = Math, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };

// ---------- for sale ----------
// who would take the money for it: somebody who trades, is here, is awake, and has nothing against you
function trader(own) { const p = G.player, c = G.cell; if (!own || !p || !c || p.sneak || G.combatT > 0 || p.dead) return null; const ok = e => !e.dead && !e.gone && !e.asleep && !e.hostilePC && !e.alarm && hypot(e.x - p.x, e.z - p.z) < 12;
  const n = NPCS[own]; if (n) { if (!n.sells?.length || n.guard || !npcAlive(own)) return null; const e = G.ents.find(e => e.key === own && ok(e)); return e ? { e, n, k: own } : null; }
  if (own === 'town' && c.city && ROLE[c.city.role] && !['temple', 'guard', 'seat', 'school', 'bank', 'baths', 'stable'].includes(c.city.role)) { const i = c.city.house?.keeper, e = G.ents.find(e => e.city?.room && e.city.q?.i === i && ok(e)); if (!e) return null; const L = c.city.land, k = `cshop_${L.gx}_${L.gy}_${c.city.i}`; return { e, n: { id: k, faction: 'none' }, k }; } return null; }
const shelfGood = id => {
  const item = ITEMS[id];
  return item && !item.quest && !item.unique && item.val > 0 && id !== 'gold' && !/^k_|_key$/.test(id);
};
X.shelfShut = (o, id) => !!(shelfGood(id) && !G.player?.sneak && X.shopClosed?.(NPCS[o.owner]));
X.forSale = (o, id, n = 1) => {
  if (!shelfGood(id) || X.shelfShut(o, id)) return null;
  const who = trader(o.owner);
  return who ? { n: max(1, round(R.buyPrice(ITEMS[id], who.n) * n)), who } : null;
};
const SOLD = ['That is {n}. Thank you.', 'It is {n}. Mind the step on your way out.', '{n}, please. I had just put that there.', 'Yes, you can have that one. It is {n}.', 'I would have wrapped it for you. It is {n}.', '{n}. There is another one at the back, if you like it.'];
// true: it has been paid for, and it is yours. false: there is not enough in your purse
X.buyShelf = (offer, _id, _quantity = 1, shelfId) => {
  const { n: price, who } = offer;
  if (X.shopClosed?.(who.n)) {
    X.toast?.('The shop is shut.', 'warn');
    return false;
  }
  if (S.gold < price) {
    X.toast?.(`It costs ${price} coin. You have ${S.gold}.`, 'warn');
    X.sfx?.('deny');
    return false;
  }
  if (NPCS[who.k] && X.payDisplay) {
    X.payDisplay(who.e, price);
  } else {
    S.gold -= price;
    const till = S.npc[who.k];
    if (till?.gold != null) till.gold += price;
  }
  R.gain?.('merc', .3 + price / 60);
  X.sfx?.('coin');
  if (shelfId) (S.world.sold ||= {})[shelfId] = dayOf();
  S.stats.shelf = (S.stats.shelf || 0) + 1;
  if ((who.e.saidT || 0) < G.time) {
    const e = who.e;
    e.saidT = G.time + 6;
    e.yaw = Math.atan2(G.player.x - e.x, G.player.z - e.z);
    const line = SOLD[floor(random() * SOLD.length)].replace('{n}', `${price} coin`);
    Gm.bark(e, line.replace(/^./, c => c.toUpperCase()));
  }
  return true;
};
// Bought shelf goods can return on a later visit once the shop is open.
function back(cell) {
  const sold = S.world.sold;
  if (!sold || !cell?.objs) return;
  for (const object of cell.objs) {
    if (!object.gone || sold[object.id] == null || dayOf() - sold[object.id] < 5) continue;
    if (X.shopClosed?.(NPCS[object.owner])) continue;
    delete S.world.taken?.[object.id];
    delete sold[object.id];
    object.gone = false;
    if (object.mesh) object.mesh.visible = true;
  }
}
on('enter', () => back(G.cell));
// somebody has fetched it, and it stands where it always stood
on('enter', () => { const B = S.world.thingsBack; if (!B?.length || !G.cell) return; for (const t of X.things?.IX?.get?.(G.cell)?.all || []) { const o = B.includes(t.id) && t.src.pot; if (!o || o.gone || t.x0 === undefined) continue; t.x = o.x = t.x0; t.y = o.y = t.y0; t.z = o.z = t.z0; if (o.mesh) o.mesh.position.set(o.x, o.y, o.z); } S.world.thingsBack = B.length > 40 ? B.slice(-20) : B; });

// ---------- how much you can lift, and who takes the other end ----------
const BIG = { table: 1, bench: 1, desk: 1, drawers: 1, chest: 1, cupboard: 1, pew: 1, larder: 1, shelf: 1, rack: 1, loom: 1, statue: 1 }, friend = () => { const p = G.player; return G.ents.find(e => !e.dead && !e.gone && !e.asleep && (e.comp || e.follower) && e !== p && e.t !== 'summon' && hypot(e.x - p.x, e.z - p.z) < 6); };
const reachOf = () => .52 + max(0, (R.at?.('str') ?? 40) - 20) / 100 * .6;
X.strong = t => { if (!BIG[t.k] || openAir(G.cell)) return false; const w = max(t.hx, t.hz), a = reachOf(); return t.h < 2.1 && w < a + (friend() ? .4 : 0) && w < 1.35; };
X.liftedBig = t => { const w = max(t.hx, t.hz), f = w >= reachOf() && friend(); if (f) { X.toast?.(`${f.name} takes the other end.`); } return w > .62; };
{ const m0 = X.moveK; X.moveK = p => (m0?.(p) ?? 1) * (p === G.player && p.carry?.T && max(p.carry.T.hx, p.carry.T.hz) > .62 ? .6 : 1); }
// while it is in your arms: the key for rolling turns it
{ const c0 = X.carryTick; X.carryTick = I => { const p = G.player, o = p?.carry; if (o && I.roll) { o.turn = ((o.turn || 0) + PI / 4) % (PI * 2); I.roll = false; X.sfx?.('ui'); } const r = c0 ? c0(I) : false; if (o?.mesh && p.carry === o && o.turn) o.mesh.rotation.y += o.turn; return r; }; }

// ---------- what is left lying about ----------
// Things of somebody's that you have carried off and left somewhere: they come and get them, or somebody else does, or they stay there.
on('time', () => { const T = S.world?.things; if (!T || S.world.leftDay === dayOf()) return; S.world.leftDay = dayOf(); for (const id in T) { const r = T[id]; if (!r.m || !r.own) continue; if (r.far === undefined || r.far < 5) continue; const n = dayOf() - (r.on ?? dayOf()); if (n < 2) continue; const u = hash(id + dayOf()) % 100; if (u < 30 && npcAlive(r.own)) { const s = S.npc[r.own] = S.npc[r.own] || {}; s.found = [r.nm || 'something', dayOf()]; delete r.m; delete r.own; delete r.far; (S.world.thingsBack = S.world.thingsBack || []).push(id); } else if (u > 82 - 34 * (X.want?.() || 0)) { delete r.m; delete r.own; r.g = dayOf(); } } });
{ const p0 = X.potDown; X.potDown = o => { p0?.(o); const t = o.T, r = t && S.world.things?.[t.id]; if (!r?.m || !t.owner || !NPCS[t.owner]) return; if (t.x0 === undefined) return; r.own = t.owner; r.nm = String(t.name || '').toLowerCase(); r.on = dayOf(); r.far = round(hypot(t.x - t.x0, t.z - t.z0)); }; }
const FOUND = ['Somebody had carried my {x} away and left it standing about. I have brought it in again. It has not come to any harm.', 'I went and fetched my {x}. It was not where I keep it. I am not saying that it was you.', 'My {x} is back. A neighbour had seen it, and told me. I should like it to stay where it is now.'];
{ const g0 = X.greet; X.greet = k => { const s = S.npc?.[k]; if (s?.found && dayOf() - s.found[1] < 6) { const [x] = s.found; delete s.found; return FOUND[hash(k + x) % 3].replace('{x}', x); } return g0?.(k); }; }

// ---------- books that say what is really so ----------
const nm = k => NPCS[k]?.name || cap(String(k)), days = d => { const n = dayOf() - d; return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
function watchBook() { const L = [], W = S.world, dead = Object.keys(S.npc).filter(k => S.npc[k]?.dead && typeof S.npc[k].dead === 'number' && NPCS[k]).sort((a, b) => S.npc[b].dead - S.npc[a].dead).slice(0, 4), miss = (W.missing || []).slice(-5).reverse();
  L.push(S.bounty > 0 ? `Wanted: ${S.name}. ${round(S.bounty)} coin. To be brought in alive. Whoever wrote it has drawn your nose rather badly.` : 'Wanted: nobody from here, at present. The Gilt are down in one line, and there is a sum next to it that has been put up twice.');
  for (const m of miss) L.push(`Missing: ${(ITEMS[m.item]?.name || 'something').toLowerCase()}, the property of ${nm(m.owner)}. Last seen ${days(m.day)}${m.where ? `, ${m.where}` : ''}.`); if (!miss.length) L.push('Missing: one ladder. That is from the spring, and it has been underlined.');
  for (const k of dead) L.push(`Dead: ${nm(k)}, ${days(S.npc[k].dead)}. ${W.byMe?.[k] != null && W.seenMe ? `By the hand of ${S.name}. There are witnesses.` : 'It is not known who did it.'}`);
  const jail = Object.keys(S.npc).filter(k => S.npc[k]?.jail > dayOf()).map(nm); L.push(jail.length ? `In the cells: ${jail.join(', ')}.` : 'In the cells: nobody. The blankets have been aired.'); L.push('Rounds: the square at every full hour. The four gates at dusk and at dawn. The lane behind the smithy only if somebody remembers it, and somebody has written that next to it, too.'); return ['The Watch-book', L]; }
function bankBook() { const L = [], W = S.world, B = W.biz || {}, T = ['odda', 'marta', 'hetta', 'mabel', 'bram', 'haskett'].filter(k => NPCS[k]); for (const k of T) { if (!npcAlive(k)) { L.push(`${nm(k)}: closed. Deceased.`); continue; } const b = B[k], g = S.npc[k]?.gold ?? NPCS[k].gold ?? 0; L.push(`${nm(k)}: ${round(g)} coin in hand. ${b?.mine ? `The business belongs to ${S.name}.` : b?.shut ? 'Shut. Nothing further is to be lent.' : b?.tight ? 'Behind with the payments. Has asked for time.' : 'In good order.'}`); }
  const missing = (W.missing || []).length; if (missing) L.push(`Losses reported by customers: ${missing}. It is higher than it was in the same month last year.`); L.push(`${S.name}: ${S.gold > 2000 ? 'has never been in. Would be welcome.' : S.gold > 300 ? 'no account. Pays in coin.' : 'no account. Nothing to be got there.'}`); L.push('At the bottom it has all been added up, and somebody has put a dot under every figure.'); return ['The accounts of Mott and Nephew', L]; }
// the book in the watch-house and the ledger of the bank say what is true; a desk has the book on top the first time, and its drawers the second
X.page = t => { const c = G.cell, f = c?.id === 'in_watch' ? watchBook : c?.id === 'in_bank' ? bankBook : null; if (!f || !/ledger|book|journal|papers|scroll|record|register|desk/i.test(t.k + ' ' + (t.name || ''))) return null; if (/desk/i.test(t.k)) { const n = G.pageSeen || (G.pageSeen = {}), id = c.id + t.id; n[id] = (n[id] || 0) + 1; if (n[id] % 2 === 0) return null; } return f(); };
X.waresTest = { trader, back, friend, reachOf, watchBook, bankBook, hash }; void abs; void min; void hourOf; void esc; void touchable;
