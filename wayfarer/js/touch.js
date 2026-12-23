// Wayfarer: a world you can touch (Build 7.0).
//   trees: an axe fells any tree in three or four blows (other blades take much longer; hammers do not). It falls, leaves
//     a stump and firewood (apples from an apple tree), and grows back in five days. Bushes, ferns, scrub and reeds go
//     down to any blade in one cut.
//   rocks: a hammer or mace breaks boulders (so does any weapon if you carry a pick). Stone to throw, sometimes ore,
//     now and then a gem. The boulder is back in eight days.
//   pots: walk up to one and press Use with nothing else in reach to lift it. Attack throws it (it breaks on what it
//     hits, and hurts); Use or Block sets it down where you stand, and it stays there.
//   fire: swing with a lit torch in your off hand and the ground in front of you catches. Fire eats bushes and ferns.
//   grass: cut grass now and then hides a herb as well as a coin.
import * as THREE from './three.js';
import { G, S, X, on, dayOf, angDiff, TAU } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { ITEMS } from './data.js';
import { PR, propsNear, rebuildChunkAt } from './world.js';
import { heavyMesh, stoolMesh, jugMesh, crateMesh } from './dress.js';

const TREE = /^(oak|pine|birch|apple|willow|dead|jtree|palm|seapine)/, BUSH = /^(bush|fern|scrub|spine|reeds|heather)/, ROCK = /^(rock|redrock|basalt|searock)/;
const kindOf = t => TREE.test(t) ? 'tree' : BUSH.test(t) ? 'bush' : ROCK.test(t) ? 'rock' : null;
const F = () => S.world.felled || (S.world.felled = {});
const GROW = { tree: 5, bush: 3, rock: 8 };
// what a prop looks like now: itself, a stump, or nothing
X.propType = p => { const d = S.world?.felled?.[p.id]; if (d == null) { if (p.col && p.col.off && p.felled) { p.col.off = false; p.felled = false; } return p.t; } const k = kindOf(p.t);
  if (dayOf() - d >= GROW[k]) { delete S.world.felled[p.id]; if (p.col) p.col.off = false; p.felled = false; p.hp = null; return p.t; }
  if (p.col) p.col.off = true; p.felled = true; return k === 'tree' && PR.stump ? 'stump' : null; };
const falls = [];
function fell(p, k, by) {
  F()[p.id] = dayOf(); p.hp = null; if (p.col) p.col.off = true; p.felled = true; rebuildChunkAt(p.x, p.z); S.stats.felled = (S.stats.felled || 0) + 1;
  if (k === 'tree') { const made = X.wildGeo?.(p.t), gb = new GB(); if (!made) gb.stamp(PR[p.t].pr, 0, 0, 0, 0, 1); const m = made ? new THREE.Mesh(made, M.world) : gb.mesh(M.world), g = new THREE.Group(); m.scale.setScalar(p.s); g.add(m); g.position.set(p.x, p.y, p.z); const pl = G.player, a = Math.atan2(p.x - pl.x, p.z - pl.z); g.rotation.y = a; m.rotation.y = p.ry - a; G.cell.group.add(g); falls.push({ g, m, t: 0, x: p.x, z: p.z, a });
    X.sfx?.('land'); const n = 2 + ((Math.random() * 3) | 0); Gm.dropItem('m_wood', n, p.x + Math.sin(a) * 2, p.z + Math.cos(a) * 2, true); if (p.t === 'apple' && ITEMS.f_apple) Gm.dropItem('f_apple', 2 + ((Math.random() * 3) | 0), p.x + Math.sin(a) * 3, p.z + Math.cos(a) * 3, true); if (by) { R.gain('athletics', 4); R.gain('axe', 3); } }
  else if (k === 'bush') { for (let i = 0; i < 10; i++) V.leaf(p.x + (Math.random() - .5), p.y + .4 + Math.random() * .6, p.z + (Math.random() - .5), by === 'fire' ? [.25, .2, .15] : [.35, .65, .25]); if (by !== 'fire') { X.sfx?.('pick'); if (Math.random() < .25) Gm.dropItem(Math.random() < .5 ? 'm_wood' : 'gold', 1, p.x, p.z, true); } }
  else { V.burst(p.x, p.y + .6, p.z, [.7, .68, .62], 16, 6); V.dust(p.x, p.y + .3, p.z, 12); G.shake = Math.max(G.shake || 0, .3); X.sfx?.('anvil'); const r = Math.random(); if (ITEMS.x_stones) Gm.dropItem('x_stones', 2 + ((Math.random() * 3) | 0), p.x, p.z, true); if (r < .22) Gm.dropItem(Math.random() < .7 ? 'o_iron' : 'o_copper', 1, p.x + .5, p.z, true); else if (r < .26) Gm.dropItem('gem_garnet', 1, p.x + .5, p.z, true); R.gain('athletics', 5); R.gain('mace', 3); }
}
// called from every swing of the player's weapon
X.swingWorld = (p, reach, arc, w, mv) => {
  const c = G.cell; if (!c?.outdoor) return; const t = w ? w.wtype : 'fist', blade = t === 'sword' || t === 'dagger' || t === 'axe' || t === 'spear', blunt = t === 'hammer' || t === 'mace', pick = S.inv.some(e => ITEMS[e.id]?.tool === 'pick');
  if (S.eq.light === 'torch' && c.outdoor) X.ignite?.(p.x + Math.sin(p.yaw) * 1.6, p.z + Math.cos(p.yaw) * 1.6);
  let done = false;
  for (const q of propsNear(p.x, p.z, reach + 2.2)) { const k = kindOf(q.t); if (!k || q.felled || F()[q.id] != null) continue; const d = Math.hypot(q.x - p.x, q.z - p.z), rr = (PR[q.t].r || .4) * q.s; if (d > reach + rr + .2) continue; if (!mv?.aoe && Math.abs(angDiff(p.yaw, Math.atan2(q.x - p.x, q.z - p.z))) > arc + .35) continue;
    if (k === 'bush') { if (blade) fell(q, k, 1); continue; } if (done) continue;
    if (k === 'tree') { if (!blade && !(w?.twoH && t === 'axe')) { if (blunt) X.toast?.('A hammer only bruises a tree. An axe fells it.', '', 'treetip'); continue; } const pw = (t === 'axe' ? (w.twoH ? 2 : 1.34) : .4) * (t === 'axe' && R.hasPerk('axe', 3) ? 2 : 1); q.hp = (q.hp ?? 4) - pw * (mv?.fin ? 1.5 : 1); done = true; for (let i = 0; i < 5; i++) V.leaf(q.x + (Math.random() - .5) * 2, q.y + 2 + Math.random() * 2, q.z + (Math.random() - .5) * 2, [.4, .7, .28]); V.dust(q.x, q.y + .8, q.z, 3); X.sfx?.('anvil'); G.hitStop = .04; X.wearUse?.('weapon', 1); if (t !== 'axe') X.toast?.('It will come down in the end. An axe is quicker.', '', 'axetip'); if (q.hp <= 0) fell(q, k, 1); }
    else { if (!blunt && !pick) { X.toast?.('Stone. A hammer or a mace would break it; so would a pick in your pack.', '', 'rocktip'); V.block(q.x, q.y + 1, q.z); X.sfx?.('block'); X.wearUse?.('weapon', 2); done = true; continue; } q.hp = (q.hp ?? 3) - (blunt ? (w.twoH ? 2 : 1.2) : 1) * (mv?.fin ? 1.5 : 1); done = true; V.dust(q.x, q.y + .6, q.z, 6); V.burst(q.x, q.y + .8, q.z, [.8, .78, .7], 6, 3); X.sfx?.('anvil'); G.hitStop = .05; X.wearUse?.('weapon', 1); if (q.hp <= 0) fell(q, k, 1); } }
};
// grass hides herbs too
X.grassFind = (gx, gz) => { if (Math.random() < .035) Gm.dropItem(['i_sunwort', 'i_hollin', 'i_tuskroot'].filter(i => ITEMS[i])[(Math.random() * 3) | 0] || 'gold', 1, gx, gz, true); };
// ---------- lifting, carrying and throwing pots ----------
const flying = [];
function nearPot(p) { let best = null, bd = 1.7; for (const o of G.cell.pots || []) { if (o.gone || o.held) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd && Math.abs(o.y - p.y) < 1.5) { bd = d; best = o; } } return best; }
function setDown(p, drop) { const o = p.carry; if (!o) return; p.carry = null; o.held = false; const c = G.cell, x = p.x + Math.sin(p.yaw) * .8, z = p.z + Math.cos(p.yaw) * .8; o.x = x; o.z = z; o.y = c.outdoor ? c.hgt(x, z) : p.y; if (o.mesh) { c.group.add(o.mesh); o.mesh.position.set(o.x, o.y, o.z); } (S.world.moved = S.world.moved || {})[o.id] = [+o.x.toFixed(1), +o.y.toFixed(1), +o.z.toFixed(1)]; X.potDown?.(o); if (!drop) X.sfx?.('land'); }
X.carryKey = () => { const p = G.player; if (!p || p.act || G.menu || p.dead || p.ride || p.swim) return false; if (p.carry) { setDown(p); return true; } if (G.focus) return false; const o = nearPot(p); if (!o) return false;
  o.held = true; p.carry = o; p.act = { name: 'pickup', t: 0, dur: .3, hitU: 2 }; X.sfx?.('pick'); X.toast?.(G.touch ? 'Lifted. Attack throws it; Block or Use sets it down.' : 'Lifted. Attack throws it; E or block sets it down.', '', 'carrytip'); return true; };
X.carryTick = I => { const p = G.player, o = p.carry; if (!o) return false; if (p.swim || p.dead || p.ride || G.cell.pots?.indexOf(o) < 0) { setDown(p, true); return false; }
  if (o.mesh) { o.mesh.position.set(p.x, p.y + 1.9 * (p.model?.L?.h || 1), p.z); o.mesh.rotation.y = p.yaw; }
  if (I.atkDown && !p.act) { p.carry = null; o.held = false; p.act = { name: 'chop', t: 0, dur: .4, hitU: 2 }; X.sfx?.('swing'); let t = G.lockOn && !G.lockOn.dead ? G.lockOn : null; const sp = 13; if (!t) { let bd = 14; for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon' || !(e.hostilePC || C.hostile(e, p))) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd && Math.abs(angDiff(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))) < .7) { bd = d; t = e; } } }
    let dx = Math.sin(p.yaw), dz = Math.cos(p.yaw), vy = 4.2; const y0 = p.y + 1.9; if (t) { const d = Math.hypot(t.x - p.x, t.z - p.z) || 1; dx = (t.x - p.x) / d; dz = (t.z - p.z) / d; p.yaw = Math.atan2(dx, dz); const ft = Math.max(.15, (d - .5) / sp); vy = ((t.y + (t.h || 1.6) * .5) - y0 + 11 * ft * ft) / ft; } flying.push({ o, x: p.x + dx * .5, y: y0, z: p.z + dz * .5, vx: dx * sp, vy, vz: dz * sp, t: 0 }); return true; }
  if (I.alt && !p.act) { setDown(p); return true; }
  p.blocking = false; return true; };
function flyTick(dt) { const c = G.cell, p = G.player;
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i], o = f.o; f.t += dt; f.vy -= 22 * dt; const px = f.x, pz = f.z; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (o.mesh) { o.mesh.position.set(f.x, f.y, f.z); o.mesh.rotation.x += dt * 9; }
    let hit = null; for (const e of G.ents) { if (e === p || e.dead || e.team === 'summon' || e.follower) continue; if (Math.hypot(e.x - f.x, e.z - f.z) < e.r + .45 && f.y > e.y - .2 && f.y < e.y + (e.h || 1.6) + .3) { hit = e; break; } }
    const gy = c.outdoor ? c.hgt(f.x, f.z) : (c.hgt?.(f.x, f.z) ?? 0); if (hit || f.y <= gy + .15 || c.col.blocked(px, pz, f.x, f.z) || f.t > 4) { o.x = f.x; o.z = f.z; o.y = Math.max(gy, 0 + (c.outdoor ? gy : 0)); if (o.mesh) { o.mesh.rotation.x = 0; o.mesh.position.set(o.x, o.y, o.z); }
      if (hit) { const un = hit.ai && !hit.ai.tgt; C.damage(p, hit, (10 + (S.lvl || 1) * 1.6 + (o.big ? 8 : 0)) * (un ? 2 : 1), { el: 'phys', ranged: true, kb: .9, stagger: .7 }); } for (const e of G.ents) if (e !== p && e !== hit && !e.dead && e.ai && Math.hypot(e.x - f.x, e.z - f.z) < 12 && !e.ai.tgt) { e.ai.alertT = 4; e.ai.wx = f.x; e.ai.wz = f.z; }      // a crash turns heads
      Gm.smashPot(o); flying.splice(i, 1); } }
  for (let i = falls.length - 1; i >= 0; i--) { const f = falls[i]; f.t += dt; const k = Math.min(1, f.t / 1.1); f.g.rotation.x = k * k * 1.5; if (f.t > 1.1 && !f.hit) { f.hit = 1; G.shake = Math.max(G.shake || 0, .3); V.dust(f.x + Math.sin(f.a) * 3, f.g.position.y + .2, f.z + Math.cos(f.a) * 3, 12); X.sfx?.('land'); for (const e of G.ents) { if (e.dead || e === p) continue; const ex = e.x - f.x, ez = e.z - f.z, along = ex * Math.sin(f.a) + ez * Math.cos(f.a), off = Math.abs(ex * Math.cos(f.a) - ez * Math.sin(f.a)); if (along > 1 && along < 7 && off < 1.2) C.damage(p, e, 30, { el: 'phys', kb: 1, stagger: 1 }); } }
    if (f.t > 2.2) { G.cell.group?.remove(f.g); f.m.geometry.dispose(); falls.splice(i, 1); } }
}
// fire eats what grows low
let tB = 0;
function burnProps(dt) { if ((tB -= dt) > 0) return; tB = .8; const B = G.cell?.burns; if (!B?.length || !G.cell.outdoor) return; for (const b of B) for (const o of G.cell.pots || []) if (!o.gone && !o.held && o.make && Math.hypot(o.x - b.x, o.z - b.z) < b.r + .5 && Math.random() < .4) { V.burst(o.x, o.y + .4, o.z, [1, .6, .2], 10, 4); Gm.smashPot(o); } for (const b of B) for (const q of propsNear(b.x, b.z, b.r + 1.5)) if (kindOf(q.t) === 'bush' && !q.felled && F()[q.id] == null && Math.random() < .5) { fell(q, 'bush', 'fire'); X.ignite?.(q.x, q.z, 2); } }
// moved pots stay moved
on('enter', () => { const c = G.cell; if (!c) return; { const mv = S.world.moved; if (mv) for (const o of c.pots || []) { const m = mv[o.id]; if (m) { o.x = m[0]; o.y = m[1]; o.z = m[2]; if (o.mesh) o.mesh.position.set(o.x, o.y, o.z); } } falls.length = 0; flying.length = 0; if (G.player) G.player.carry = null; for (const o of c.pots || []) o.held = false; } });
// ---------- heavy crates: lean on one and it slides ----------
function heavyTick(dt) { const c = G.cell, p = G.player, L = c?.heavy; if (!L || !L.length || !c.outdoor) return; const I = G.input, mv = S.world.moved || (S.world.moved = {});
  // the ground under a crate, not counting the crate's own top (which is somewhere to stand, so the cell's height includes it: the crate used to climb onto itself and hang in the air)
  const gnd = (h, x, z) => { const pl = h.plat, y = pl?.y; if (pl) pl.y = -1e9; const v = c.hgt(x, z); if (pl) pl.y = y; return v; };
  for (const h of L) { if (Math.abs(h.x - p.x) > 60 || Math.abs(h.z - p.z) > 60) continue;
    if (!h.mesh) { const m = mv[h.id]; if (m) { h.x = m[0]; h.z = m[2]; } h.mesh = heavyMesh(); c.group.add(h.mesh); h.col = c.col.add({ x: h.x, z: h.z, r: .78, low: true, top: gnd(h, h.x, h.z) + 1.25 }); h.cx = h.x; h.cz = h.z; h.plat = { x: h.x, z: h.z, hw: .64, hd: .64, y: gnd(h, h.x, h.z) + 1.25 }; (c.plat = c.plat || []).push(h.plat); }
    h.mesh.position.set(h.x, gnd(h, h.x, h.z), h.z);
    const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz); if (d > 1.55 || !(I.mx || I.my) || p.act || p.carry || !p.grounded) { h.t = 0; continue; }
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); if ((dx * fx + dz * fz) / (d || 1) < .75) { h.t = 0; continue; }
    h.t = (h.t || 0) + dt; if (h.t < .25) continue; const nx = h.x + fx * 1.5 * dt, nz = h.z + fz * 1.5 * dt, y0 = gnd(h, h.x, h.z), y1 = gnd(h, nx, nz); if (Math.abs(y1 - y0) > .12 || (c.water != null && y1 < c.water + .15)) continue;
    h.col.off = true; const q = { x: nx, z: nz }; const hit = c.col.resolve(q, .7, y1); if (hit && Math.hypot(q.x - nx, q.z - nz) > .02) { h.col.off = false; continue; }
    h.x = nx; h.z = nz; if (Math.hypot(h.x - h.cx, h.z - h.cz) > .35) { h.col = c.col.add({ x: h.x, z: h.z, r: .78, low: true, top: y1 + 1.25 }); h.cx = h.x; h.cz = h.z; h.plat.x = h.x; h.plat.z = h.z; h.plat.y = y1 + 1.25; mv[h.id] = [+h.x.toFixed(1), 0, +h.z.toFixed(1)]; } else h.col.off = false;
    if (Math.random() < dt * 6) V.dust(h.x - fx * .6, y1 + .05, h.z - fz * .6, 1); if (!h.told) { h.told = 1; X.toast?.('Heavy. It slides if you keep leaning.', '', 'heavytip'); S.stats.pushed = (S.stats.pushed || 0) + 1; } } }
// ---------- indoors: a few things in every room can be picked up ----------
on('enter', () => { const c = G.cell; if (!c || c.outdoor || c.dungeon || !/^in_/.test(c.id) || c.liftDone) return; c.liftDone = 1; const sp = c.spots?.in; if (!sp) return; const list = c.pots = c.pots || [], owner = c.b?.owner;
  [[1.7, -1.2, stoolMesh], [-1.7, -1.4, jugMesh], [2.3, -2.6, crateMesh]].forEach(([ox, oz, make], i) => { const q = { x: sp.x + ox, z: sp.z + oz }; if (c.col.resolve(q, .3, 0) && Math.hypot(q.x - sp.x - ox, q.z - sp.z - oz) > .05) return; const o = { kind: 'pot', x: q.x, y: c.hgt(q.x, q.z), z: q.z, id: `${c.id}_lift${i}`, owner, make, ry: i }; const d = S.world.pots?.[o.id]; o.gone = d != null && dayOf() - d < 3; o.mesh = make(); o.mesh.position.set(o.x, o.y, o.z); o.mesh.visible = !o.gone; c.group.add(o.mesh); const m = S.world.moved?.[o.id]; if (m) { o.x = m[0]; o.y = m[1]; o.z = m[2]; o.mesh.position.set(o.x, o.y, o.z); } list.push(o); }); });
{ const t0 = X.fightTick; X.fightTick = dt => { t0?.(dt); flyTick(dt); burnProps(dt); heavyTick(dt); }; }
X.touchTest = { fell, kindOf, F, nearPot, flying, falls, propsNear };
