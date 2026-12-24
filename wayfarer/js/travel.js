// Wayfarer: getting about. Three additions to the waystones and Dapple's cart:
// - A dungeon you have cleared (its keeper dead) joins the waystone network: the stones offer its entrance.
// - A Pocket Waystone (Harron sells them): use it out of doors and out of a fight, once a day, and it takes you to any
//   stone that knows you or any cleared entrance. Or set it down where you stand; it then counts as a stone itself,
//   until you set it down somewhere else.
// - Ferries on Dunmere: a bell-post at the dock, on Pearler's Rock, and on the south and west shores. Ring it and
//   Aldous's lad rows you to any other post for five coin (half an hour on the water).
import { G, S, X, on, dayOf } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { propMesh } from './propart.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { LAKE } from './world.js';
import { card, bind, open, close } from './ui.js';

export const KEEPERS = { deacon: ['catacombs', 'The Choir Catacombs'], foreman: ['mines', 'The Mines'], bonewright: ['ossuary', 'The Ossuary'], bigspider: ['oak', 'The Hollow Oak'], ratking: ['cellars', "The Smugglers' Cellars"] };
const cleared = () => S.world.cleared || (S.world.cleared = {});
on('kill', e => { const k = KEEPERS[e?.mk]; if (k && !cleared()[k[0]]) { cleared()[k[0]] = 1; X.toast?.(`${k[1]}: the waystones will remember its door.`, 'quest'); } });
function entrance(cell) { const c = G.cells.vale; const d = c.objs.find(o => o.kind === 'door' && o.to === cell && (cell !== 'cellars' || !o.at)); return d ? Gm.safeSpot(d.x + (d.x > 0 ? -2.5 : 2.5), d.z + 2.5) : null; }
export function places(except) {
  const c = G.cells.vale, out = [];
  for (const o of c.objs) if (o.kind === 'waystone' && S.world.ways[o.id] && o !== except) out.push({ id: 'w_' + o.id, n: o.name, at: Gm.safeSpot(o.x + 2.4, o.z + 2.4) });
  for (const k in cleared()) { const n = Object.values(KEEPERS).find(q => q[0] === k); const at = entrance(k); if (at && n) out.push({ id: 'd_' + k, n: `${n[1]} (the door)`, at }); }
  const ps = S.world.pocket; if (ps && except !== 'pocket') out.push({ id: 'pocket', n: 'Your pocket waystone', at: Gm.safeSpot(ps.x + 1.5, ps.z + 1.5) });
  return out;
}
function go(at) { close(); X.sfx?.('cast'); if (G.player.ride) X.getDown?.(true); Gm.enterCell('vale', at); }
X.waystone = ob => { const ws = places(ob), c = card({ title: ob.name, cls: 'sm', body: `<p class="say">Any stone that remembers you will take you to any other.</p><div class="rows">${ws.map(o => `<div class="row" data-a="go" data-id="${o.id}"><span class="n">${o.n}</span><span class="v">go</span></div>`).join('') || '<p class="dim">No other stone knows you yet. Touch them as you find them.</p>'}</div>`, foot: '<button data-a="close">Stay</button>' });
  bind(c, { go: d => go(ws.find(q => q.id === d.id).at) }); open(c, { name: 'way' }); };
// ---------- the pocket waystone ----------
let mark = null;
function drawMark() { const c = G.cells.vale, ps = S.world.pocket; if (mark) { mark.parent?.remove(mark); mark = null; } if (!c || !ps) return; const y = c.hgt(ps.x, ps.z), hd = propMesh('g_mark', M.world); if (hd) { hd.position.set(ps.x, y, ps.z); hd.rotation.y = ps.x; mark = hd; c.group.add(mark); return; } const g = new GB();
  g.push(ps.x, y, ps.z, 0); g.cyl(.12, .2, .55, 6, { p: [0, .27, 0], col: [0x6a7080, 0x9aa2b4] }); g.ico(.09, 0, { p: [0, .6, 0], col: 0x7fe0ff, glow: 1 }); g.pop(); mark = g.mesh(M.world); c.group.add(mark); }
X.pocketStone = () => {
  const p = G.player, c = G.cell; if (G.menu) close();
  const canGo = c?.id === 'vale' && !(G.combatT > 0) && !G.threat && !p.swim && !p.boat, used = S.world.flags.pocketDay === dayOf(), ws = places('pocket');
  const k = card({ title: 'Pocket Waystone', cls: 'sm', body: `<p class="say">${S.world.pocket ? 'It remembers where you set it down.' : 'It remembers nowhere yet.'}${used ? ' It has carried you once today; it wants a day to remember the way.' : ''}</p>${canGo ? '' : '<p class="dim">Only out of doors in the Vale, and not with something after you.</p>'}
    <div class="rows">${!used && canGo ? ws.map(o => `<div class="row" data-a="go" data-id="${o.id}"><span class="n">${o.n}</span><span class="v">go</span></div>`).join('') : ''}${S.world.pocket && !used && canGo ? `<div class="row" data-a="go" data-id="pocket"><span class="n">Back to where you set it</span><span class="v">go</span></div>` : ''}${c?.outdoor && c.id === 'vale' ? '<div class="row" data-a="set"><span class="n">Set it down here</span></div>' : ''}</div>`, foot: '<button data-a="close">Put it away</button>' });
  bind(k, { go: d => { const all = places(null); const o = all.find(q => q.id === d.id); if (!o) return; S.world.flags.pocketDay = dayOf(); go(o.at); },
    set: () => { S.world.pocket = { x: +p.x.toFixed(1), z: +p.z.toFixed(1) }; drawMark(); close(); X.sfx?.('cast'); X.toast?.('You set the stone down. The others know about it now.'); } });
  open(k, { name: 'pocketstone' }); return true;
};
// ---------- ferries ----------
const POSTS = [['dock', 'Dunmere Dock'], ['rock', "Pearler's Rock"], ['south', 'the South Shore'], ['west', 'the Reed Bank']];
let posts = null;
function shore(dx, dz) { const c = G.cells.vale; for (let r = 20; r < 200; r += 1.5) { const x = LAKE.x + dx * r, z = LAKE.z + dz * r; if (c.hgt(x, z) > (c.water ?? 0) + .45) return { x: x + dx * 2.5, z: z + dz * 2.5 }; } return null; }
function placePosts() {
  const c = G.cells.vale; if (!c || posts) return; posts = []; const isl = c.spots.islet || { x: -58, z: 318 };
  const at = { dock: { x: -14, z: 226 }, rock: { x: isl.x + 4.5, z: isl.z + 5 }, south: shore(0, 1), west: shore(-1, 0) }, g = new GB();
  for (const [k, n] of POSTS) { const q = at[k]; if (!q) continue; const y = c.hgt(q.x, q.z); if (y < (c.water ?? 0) + .2) continue;
    const hd = propMesh('g_bell', M.world); if (hd) { hd.position.set(q.x, y, q.z); c.group.add(hd); } else { g.push(q.x, y, q.z, 0); g.cyl(.07, .08, 2.2, 6, { p: [0, 1.1, 0], col: 0x6a4628 }); g.box(.6, .06, .06, { p: [.25, 2.1, 0], col: 0x6a4628 }); g.cone(.13, .2, 8, { p: [.48, 1.92, 0], col: 0xc8a040 }); g.pop(); }
    const ob = { kind: 'ferry', id: k, x: q.x, y, z: q.z, r: 2, name: `Ferry bell, ${n}` }; c.objs.push(ob); posts.push(ob); c.col.add({ x: q.x, z: q.z, r: .25 }); }
  c.group.add(g.mesh(M.world));
}
X.ferry = ob => {
  const other = posts.filter(o => o !== ob), c = card({ title: 'The ferry', cls: 'sm', body: `<p class="say">You ring. In a while Aldous's lad rows over, looking as if he had been asleep. Five coin, anywhere on the lake.</p><div class="rows">${other.map(o => `<div class="row" data-a="go" data-id="${o.id}"><span class="n">${o.name.replace('Ferry bell, ', '')}</span><span class="v">5 coin</span></div>`).join('')}</div>`, foot: '<button data-a="close">Never mind</button>' });
  bind(c, { go: d => { if (S.gold < 5) { X.toast?.('It is five coin. He waits while you look for it, and then he has to row away.', 'warn'); return; } const o = posts.find(q => q.id === d.id); S.gold -= 5; S.clock += 30; S.stats.ferried = (S.stats.ferried || 0) + 1; close(); X.sfx?.('splash'); const vc = G.cells.vale, q = vc.hgt(o.x + .9, o.z + .9) > (vc.water ?? 0) + .2 ? { x: o.x + .9, z: o.z + .9 } : { x: o.x, z: o.z + .3 }; Gm.enterCell('vale', q); X.toast?.('You are half an hour on the water. The lad does not say anything. When you get there he holds the boat still for you, with both hands.'); } });
  X.sfx?.('bell'); open(c, { name: 'ferry' }); return true;
};
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); if (!posts && G.cells.vale) { placePosts(); drawMark(); } };
X.travelTest = { places, cleared, posts: () => posts, shore };
