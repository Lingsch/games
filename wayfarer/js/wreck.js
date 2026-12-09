// Wayfarer: everything breaks (Build 7.4).
//   doors: a locked door can be broken in. Hit it: an axe or hammer does it in a few blows, anything else takes longer.
//     It is loud, it is a crime if the house is somebody's, and the door stays broken for three days. Locked chests too.
//   windows: every house has a front window that smashes; once it is out you can climb in through it.
//   fences, hay bales, clotheslines, scarecrows, market crates, sheds: all come apart, drop what they were made of,
//     burn if fire reaches them, and are put back by their owners in a few days.
//   soft earth: mounds of turned earth all over the world. A shovel opens one: coin, sometimes better, sometimes bones.
//   weak ground: near every place that goes down, a cracked slab. A hammer, mace or pick breaks it, and you drop into
//     the middle of the first floor instead of walking in at the door.
import * as THREE from './three.js';
import { G, S, X, on, hash2, dayOf, angDiff, TAU } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { TILE } from './atlas.js';
import { ITEMS } from './data.js';
import { EXTRA, PH, BUILDINGS } from './places.js';
import { landOf, inPlay, hgt } from './world.js';
import { DELVE } from './delve.js';

const W = () => S.world.wrecked || (S.world.wrecked = {});
const BR = [];      // every breakable thing outdoors: { id, x, z, yaw, r, hp, tool, build, drops, regrow, burn, owner, col, onBreak, name }
const add = o => { o.hp0 = o.hp; BR.push(o); return o; };
const wood = [0x6a4a2a, 0xa87a48];
const toolOk = (tool, w, t) => tool === 'blunt' ? t === 'hammer' || t === 'mace' || S.inv.some(e => ITEMS[e.id]?.tool === 'pick') : tool === 'blade' ? ['sword', 'dagger', 'axe', 'spear'].includes(t) : tool === 'dig' ? (w?.tool === 'shovel' || S.inv.some(e => ITEMS[e.id]?.tool === 'shovel')) : true;
function show(o, c) { if (o.mesh || !o.build) return; const g = new GB(); o.build(g); o.mesh = g.mesh(M.world); o.y = c.hgt(o.x, o.z); o.mesh.position.set(o.x, o.y - .03, o.z); o.mesh.rotation.y = o.yaw || 0; c.group.add(o.mesh); if (o.col) o.cc = c.col.add({ x: o.x, z: o.z, ...o.col, yaw: o.yaw || 0, low: true }); const d = W()[o.id]; o.gone = d != null && dayOf() - d < (o.regrow ?? 4); o.mesh.visible = !o.gone; if (o.cc) o.cc.off = o.gone; if (o.gone && o.after) o.after(o, c, true); }
function smash(o, how) { const c = G.cell; o.gone = true; W()[o.id] = dayOf(); if (o.mesh) o.mesh.visible = false; if (o.cc) o.cc.off = true; o.hp = o.hp0; V.burst(o.x, o.y + .7, o.z, o.dust || [.7, .55, .35], 14, 5); V.dust(o.x, o.y + .2, o.z, 10); X.sfx?.('land'); S.stats.wrecked = (S.stats.wrecked || 0) + 1;
  if (how !== 'fire') for (const [id, n, ch] of o.drops || []) if (ITEMS[id] && Math.random() < (ch ?? 1)) Gm.dropItem(id, n, o.x + (Math.random() - .5), o.z + (Math.random() - .5), true);
  if (o.owner && o.owner !== 'nobody') Gm.commit('theft', o.fine || 6); o.after?.(o, c, false); o.onBreak?.(o, how); }
// called from every swing (after touch.js has had its turn)
{ const s0 = X.swingWorld; X.swingWorld = (p, reach, arc, w, mv) => { s0?.(p, reach, arc, w, mv); const c = G.cell, t = w ? w.wtype : 'fist';
  if (c?.outdoor) for (const o of BR) { if (o.gone || !o.mesh) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > reach + o.r) continue; if (!mv?.aoe && d > .9 && Math.abs(angDiff(p.yaw, Math.atan2(o.x - p.x, o.z - p.z))) > arc + .5) continue;
    if (!toolOk(o.tool, w, t)) { X.toast?.(o.tool === 'blunt' ? 'That wants a hammer, a mace, or a pick in your pack.' : o.tool === 'dig' ? 'Soft, and turned not long ago. A shovel would open it.' : 'That wants an edge.', '', 'wrk' + o.tool); continue; }
    o.hp -= (t === 'axe' || t === 'hammer' ? 2 : t === 'fist' ? .5 : 1) * (mv?.fin ? 1.5 : 1) * (w?.twoH ? 1.4 : 1); V.dust(o.x, o.y + .5, o.z, 4); X.sfx?.('anvil'); G.hitStop = .04; X.wearUse?.('weapon', 1); if (o.mesh) { o.mesh.rotation.z = (Math.random() - .5) * .08; } if (o.hp <= 0) smash(o, 'hit'); }
  // doors and locked chests
  for (const o of c.objs) { if ((o.kind !== 'door' && o.kind !== 'container') || !(o.lock > 0)) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > reach + 1 || Math.abs(angDiff(p.yaw, Math.atan2(o.x - p.x, o.z - p.z))) > 1.2) continue; const lk = Gm.lockState(o); if (!lk || lk.key) continue;
    const id = o.lockId || o.cid; o.bash = (o.bash || 0) + (t === 'axe' || t === 'hammer' ? 2.2 : t === 'mace' ? 1.6 : t === 'fist' ? .4 : 1) * (mv?.fin ? 1.5 : 1) * (w?.twoH ? 1.3 : 1); V.dust(o.x, (o.y || 0) + 1, o.z, 5); X.sfx?.('anvil'); G.shake = Math.max(G.shake || 0, .2); X.wearUse?.('weapon', 2);
    for (const e of G.ents) if (e !== p && !e.dead && e.ai && Math.hypot(e.x - o.x, e.z - o.z) < 22) e.ai.alertT = Math.max(e.ai.alertT || 0, 3);      // it is not quiet
    if (o.bash >= 2 + lk.lvl * 2.5) { S.world.unlocked[id] = 1; S.world.unlocked[id + '@' + dayOf()] = 1; (S.world.bashed = S.world.bashed || {})[id] = dayOf(); o.bash = 0; V.burst(o.x, (o.y || 0) + 1.2, o.z, [.7, .5, .3], 16, 6); X.sfx?.('land'); G.shake = .5; X.toast?.(o.kind === 'door' ? 'The door gives. Everybody within three streets heard that.' : 'The lock tears out of the wood.', 'quest'); S.stats.bashed = (S.stats.bashed || 0) + 1; R.gain('athletics', 4); if (o.owner && o.owner !== 'nobody') Gm.commit('theft', 15); }
    else X.toast?.('It shudders. Keep at it; an axe or a hammer is quickest.', '', 'bashtip'); break; } }; }
// ---------- what there is to break ----------
const KITS = {
  bale: { r: 1, hp: 2, tool: 'any', burn: 1, col: { r: .85 }, drops: [['f_apple', 1, .1], ['gold', 2, .2]], dust: [.9, .8, .4], build: g => { g.cyl(.8, .8, 1.3, 12, { p: [0, .8, 0], r: [0, 0, Math.PI / 2], col: [0xc8a040, 0xf0d070], tile: TILE.thatch, uvS: .6 }); for (const s of [-.35, .35]) g.cyl(.82, .82, .08, 12, { p: [s, .8, 0], r: [0, 0, Math.PI / 2], col: 0x7a5a36, open: true }); } },
  line: { r: 1.9, hp: 1, tool: 'blade', burn: 1, drops: [['m_cloth', 1, .9], ['m_cloth', 1, .4]], dust: [.9, .9, .9], build: g => { for (const s of [-1, 1]) g.cyl(.05, .07, 2.1, 5, { p: [s * 1.8, 1.05, 0], col: wood }); g.box(3.6, .02, .02, { p: [0, 2, 0], col: 0xd8d0b8 }); const cs = [0xf0f0e8, 0x3f8f52, 0xc8443a, 0x2f6fb0, 0xe8b830]; for (let i = 0; i < 4; i++) g.plane(.6, .8 + (i % 2) * .3, { p: [-1.2 + i * .8, 1.55 - (i % 2) * .15, 0], col: cs[(i * 3) % 5], ds: 1, sway: .35 }); } },
  crow: { r: .9, hp: 2, tool: 'any', burn: 1, col: { r: .3 }, drops: [['m_cloth', 1, .6], ['x_stick', 1, .5]], build: g => { g.cyl(.05, .06, 2.2, 5, { p: [0, 1.1, 0], col: wood }); g.box(1.6, .06, .06, { p: [0, 1.6, 0], col: wood }); g.box(.6, .8, .3, { p: [0, 1.4, 0], col: [0x8a5a34, 0xb8823a] }); g.sph(.24, 7, 5, { p: [0, 2.1, 0], col: 0xe8d8a8 }); g.cone(.34, .3, 7, { p: [0, 2.4, 0], col: 0x6a4a2a }); } },
  shed: { r: 1.9, hp: 9, tool: 'any', burn: 1, col: { hw: 1.3, hd: 1.1 }, fine: 20, drops: [['m_wood', 3, 1], ['m_wood', 2, .6], ['g_iron', 1, .25], ['lockpick', 2, .3], ['gold', 9, .5]], build: g => { g.box(2.6, 2, 2.2, { p: [0, 1, 0], col: wood, tile: TILE.planks, uvS: .6 }); g.box(3, .12, 2.7, { p: [0, 2.15, 0], r: [.16, 0, 0], col: [0x5a4028, 0x8a6a3a], tile: TILE.planks, uvS: .6 }); g.plane(.9, 1.6, { p: [0, .85, 1.11], col: 0x4a3020, tile: TILE.door, uvFit: 1 }); } },
  stall: { r: 1.6, hp: 4, tool: 'any', burn: 1, col: { hw: 1.2, hd: .6 }, fine: 12, drops: [['m_wood', 2, 1], ['f_apple', 2, .6], ['f_bread', 1, .4], ['gold', 5, .4]], build: g => { g.box(2.4, .9, 1.1, { p: [0, .45, 0], col: wood, tile: TILE.planks, uvS: .7 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.cyl(.05, .05, 2.3, 5, { p: [sx * 1.15, 1.15, sz * .5], col: wood }); g.box(2.7, .08, 1.5, { p: [0, 2.3, 0], r: [.2, 0, 0], col: [0xc8443a, 0xf0f0e8], tile: TILE.cloth, uvS: 1 }); for (let i = 0; i < 4; i++) g.sph(.13, 6, 5, { p: [-.8 + i * .5, 1, .1], col: [0xe8504a, 0xffd040, 0x6ab86a][i % 3] }); } },
  mound: { r: 1.1, hp: 2, tool: 'dig', regrow: 30, dust: [.5, .38, .25], build: g => { g.sph(1, 8, 5, { p: [0, 0, 0], s: [.95, .22, .8], col: [0x5a4028, 0x8a6a48] }); g.sph(.2, 5, 4, { p: [.3, .2, .2], s: [1, .5, 1], col: 0x4a3420 }); } },
  slab: { r: 1.9, hp: 6, tool: 'blunt', regrow: 9999, dust: [.6, .6, .62], build: g => { g.box(3.4, .22, 3.4, { p: [0, .1, 0], col: [0x5a5a62, 0x9a9aa4], tile: TILE.stone, uvS: .4 }); g.box(.07, .03, 3, { p: [.3, .23, 0], r: [0, .5, 0], col: 0x101014 }); g.box(.07, .03, 2.2, { p: [-.6, .23, .4], r: [0, -.8, 0], col: 0x101014 }); g.box(.07, .03, 1.4, { p: [.9, .23, -.7], r: [0, 1.3, 0], col: 0x101014 }); } },
};
const LOOT = { vale: ['gem_garnet', 'j_ring_copper', 'p_heal', 'lockpick'], north: ['gem_pearl', 'j_ring_silver', 'p_heal2', 'x_spyglass'], west: ['x_humore', 'gem_garnet', 'j_ring_gold', 'o_silver'], south: ['m_jagpelt', 'gem_pearl', 'j_amulet_gold', 'p_heal2'], east: ['o_ember', 'gem_star', 'r_flame', 'g_kiln'] };
EXTRA.push(cell => {
  const { yOf } = PH, B = Object.values(BUILDINGS), clear = (x, z, r) => !B.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.w, b.d) / 2 + r) && inPlay(x, z, 4) && yOf(x, z) > .6;
  for (const b of B) { if (!b.w) continue; const land = landOf(b.x, b.z), sd = hash2(b.x * .53, b.z * .29, 3), s = Math.sin(b.yaw), c = Math.cos(b.yaw), at = (lx, lz) => ({ x: b.x + lx * c + lz * s, z: b.z - lx * s + lz * c }), flatAt = q => Math.abs(yOf(q.x, q.z) - b.y) < .7;
    // out the back: a clothesline, hay, a shed, a scarecrow
    const back = at((sd - .5) * 3, -b.d / 2 - 3.2); if (clear(back.x, back.z, 1.5) && flatAt(back)) { const k = b.kind === 'house' || b.kind === 'home' || !b.kind ? (sd < .55 ? 'line' : land === 'vale' || land === 'north' ? 'bale' : 'shed') : sd < .4 ? 'shed' : sd < .7 ? 'bale' : 'line'; add({ ...KITS[k], id: 'wk_' + b.key + '_b', x: back.x, z: back.z, yaw: b.yaw + (k === 'line' ? 0 : sd * 3), owner: b.owner, name: k }); }
    if (land === 'vale' && sd > .6) { const q = at(b.w / 2 + 4, -b.d / 2 - 1); if (clear(q.x, q.z, 1.2) && flatAt(q)) add({ ...KITS.crow, id: 'wk_' + b.key + '_c', x: q.x, z: q.z, yaw: b.yaw, owner: b.owner }); }
    if ((land === 'vale' || land === 'north') && sd > .25 && sd < .6) for (let i = 0; i < 2; i++) { const q = at(-b.w / 2 - 2.6 - i * 1.9, -b.d / 2 - 1.2); if (clear(q.x, q.z, 1) && flatAt(q)) add({ ...KITS.bale, id: 'wk_' + b.key + '_h' + i, x: q.x, z: q.z, yaw: b.yaw + i, owner: b.owner }); }
    if (['store', 'inn'].includes(b.kind)) { const q = at(b.w / 2 + 2.4, b.d / 2 + 2.2); if (clear(q.x, q.z, 1.4) && flatAt(q)) add({ ...KITS.stall, id: 'wk_' + b.key + '_s', x: q.x, z: q.z, yaw: b.yaw, owner: b.owner }); }
    // the front window: it breaks, and then it is a way in
    { const dxo = b.o?.doorX ?? 0, lx = (dxo > 0 ? -1 : 1) * (b.w * .5 - 1.5), q = at(lx, b.d / 2 + .25); if (Math.abs(lx - dxo) > 1.6) add({ id: 'wk_' + b.key + '_w', x: q.x, z: q.z, yaw: b.yaw, r: .9, hp: 1, tool: 'any', regrow: 3, owner: b.owner, fine: 10, key: b.key, dust: [.8, .9, 1], build: g => g.box(.02, .02, .02, { p: [0, -1, 0], col: 0 }),
        after: (o, c2, quiet) => { if (!o.hole) { const g = new GB(); g.plane(.92, .92, { p: [0, b.y - c2.hgt(o.x, o.z) + .5 + (b.o?.h || 3) * .58, -.1], col: 0x0a0a10, ds: 1 }); for (let i = 0; i < 5; i++) g.poly([[-.4 + i * .2, .3, 0], [-.3 + i * .2, .3, 0], [-.35 + i * .2, .55 + (i % 2) * .2, 0]], { p: [0, 0, 0], col: 0xdff0ff, ds: 1 }); o.hole = g.mesh(M.world); o.hole.position.set(o.x, c2.hgt(o.x, o.z), o.z); o.hole.rotation.y = o.yaw; c2.group.add(o.hole); } o.hole.visible = true;
          if (!o.ob) { o.ob = { kind: 'touch', id: o.id, x: o.x + Math.sin(o.yaw) * .6, y: c2.hgt(o.x, o.z), z: o.z + Math.cos(o.yaw) * .6, r: 1.6, name: 'A Broken Window', verb: 'Climb in', act: () => { if (!o.gone) { X.toast?.('Mended.'); return; } X.sfx?.('door'); Gm.enterCell('in_' + o.key, { back: { x: G.player.x, z: G.player.z, yaw: o.yaw }, trespass: !!(b.owner && b.owner !== 'nobody') }); } }; c2.objs.push(o.ob); } o.ob.r = 1.6; if (!quiet) { X.sfx?.('equip'); for (const e of G.ents) if (e.ai && !e.dead && Math.hypot(e.x - o.x, e.z - o.z) < 16) e.ai.alertT = 3; } } }); } }
  // soft earth, all over
  let nm = 0; for (let gz = -1560; gz < 380; gz += 46) for (let gx = -1800; gx < 620; gx += 46) { const h1 = hash2(gx * .13, gz * .07, 21); if (h1 > .3) continue; const x = gx + hash2(gx, gz, 22) * 40, z = gz + hash2(gx, gz, 23) * 40; if (!clear(x, z, 4) || yOf(x, z) < 1) continue; const land = landOf(x, z), id = 'md_' + gx + '_' + gz;
    add({ ...KITS.mound, id, x, z, yaw: h1 * 20, land, onBreak: o => { const r = Math.random(), L = LOOT[o.land] || LOOT.vale; Gm.dropItem('gold', 8 + ((Math.random() * 30) | 0) + (S.lvl || 1) * 3, o.x, o.z, true); if (r < .45) { const it = L[(Math.random() * L.length) | 0]; if (ITEMS[it]) Gm.dropItem(it, 1, o.x + .4, o.z, true); } else if (r > .9 && G.cell.outdoor) { const e = Gm.spawnMob(o.land === 'north' ? 'drowned' : 'risen', o.x + 1, o.z + 1, {}); e.hostilePC = true; e.ai.tgt = G.player; X.toast?.('Something was buried here that did not want digging up.', 'warn'); } R.gain('forage', 4); S.stats.dug = (S.stats.dug || 0) + 1; } }); nm++; }
  // weak ground over the places that go down
  const SPOT = { kell: 'fortkell', lighthouse: 'lighthouse', deepcut: 'deepcut', thronedeep: 'throne', titanheart: 'titanseat', emberdeep: 'cragholm', steps: 'sunshrine', grim: 'fortgrim', warshaft: 'liftHead', mines: 'mines', catacombs: 'graveyard', ossuary: 'ossuary', oak: 'hollowoak' };
  let ns = 0; for (const id in SPOT) { if (!DELVE[id]) continue; const s = cell.spots[SPOT[id]]; if (!s) continue; let q = null; for (let a = 0; a < 12 && !q; a++) { const ang = hash2(s.x, s.z, 5) * TAU + a * .52, x = s.x + Math.sin(ang) * 17, z = s.z + Math.cos(ang) * 17; if (clear(x, z, 3) && Math.abs(yOf(x, z) - yOf(s.x, s.z)) < 2.5) q = { x, z }; } if (!q) continue;
    add({ ...KITS.slab, id: 'slab_' + id, x: q.x, z: q.z, yaw: hash2(q.x, q.z, 2) * 3, delve: id, after: (o, c2) => { if (!o.pit) { const g = new GB(); g.cyl(1.5, 1.3, .1, 9, { p: [0, .06, 0], col: 0x050508 }); g.torus(1.55, .2, 5, 9, { p: [0, .08, 0], r: [Math.PI / 2, 0, 0], col: [0x4a4a52, 0x8a8a94] }); o.pit = g.mesh(M.world); o.pit.position.set(o.x, c2.hgt(o.x, o.z), o.z); c2.group.add(o.pit); o.ob = { kind: 'touch', id: o.id, x: o.x, y: c2.hgt(o.x, o.z), z: o.z, r: 2.2, name: 'A Hole in the Ground', verb: 'Drop in', act: () => X.dropIn(o) }; c2.objs.push(o.ob); } }, onBreak: () => X.toast?.('The slab falls in. A long way down, something echoes.', 'quest') }); ns++; }
  cell.wreckN = BR.length; cell.moundN = nm; cell.slabN = ns;
});
// dropping in from above: you land in the middle of the first floor, and it hurts a little
X.dropIn = o => { const id = o.delve, p = G.player; (S.world.dvIn = S.world.dvIn || {})[id] = { cell: 'vale', back: { x: o.x + 2.5, z: o.z, yaw: 0 } }; const L = X.delveTest.layout(id, 1), N = L.meta.N, rm = L.meta.rooms[Math.floor(L.meta.rooms.length / 2)], px = i => (i - N / 2) * 4 + 2; Gm.enterCell(id + '_d1', { x: px(rm.i0 + 4), z: px(rm.j0 + 4) + 4 }); C.damage(null, p, Math.min(p.hp - 1, 8 + (S.lvl || 1)), { el: 'phys' }); G.shake = .6; X.toast?.('You land badly, somewhere in the middle of it.', 'warn'); S.stats.droppedIn = (S.stats.droppedIn || 0) + 1; };
// showing, burning and mending
let tW = 0;
{ const t0 = X.fightTick; X.fightTick = dt => { t0?.(dt); if ((tW -= dt) > 0) return; tW = .7; const c = G.cell, p = G.player; { const b = S.world.bashed; if (b) for (const k in b) if (dayOf() - b[k] >= 3) { delete b[k]; delete S.world.unlocked[k]; } } if (!c?.outdoor) return;
  for (const o of BR) { const near = Math.abs(o.x - p.x) < 150 && Math.abs(o.z - p.z) < 150; if (!near) continue; if (!o.mesh) show(o, c); else if (o.gone && dayOf() - (W()[o.id] ?? -99) >= (o.regrow ?? 4)) { o.gone = false; o.mesh.visible = true; if (o.cc) o.cc.off = false; if (o.hole) o.hole.visible = false; if (o.ob && !o.delve) o.ob.r = 0; }
    if (o.burn && !o.gone) for (const b of c.burns || []) if (Math.hypot(b.x - o.x, b.z - o.z) < b.r + o.r * .6) { o.heat = (o.heat || 0) + 1; V.fire(o.x, o.y + 1, o.z, 1.2); if (o.heat >= 3) { o.heat = 0; smash(o, 'fire'); X.ignite?.(o.x, o.z, 1, 1.6); } break; } } }; }
X.wreckTest = { BR, smash, show };
