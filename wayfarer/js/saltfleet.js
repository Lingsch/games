// Wayfarer: your warship, and fighting at sea. Once Master Wright has built her she lies at the Saltmarrow quay;
// board her like the Patience (the boat code in game.js now takes more than one boat: X.boatSwap). She is faster,
// you stand at her wheel, and the attack key fires a broadside: every gun on the side nearest an enemy.
// Ghost ships come out of the fog in the sea battle (salt13), or now and then at night past Seal Rock; they close,
// circle and fire. Allied ships (the Admiral's, the Free Captains') sail with you and fire too; the sea-folk pull at
// the dead ships from below. Three good hits sink a ghost ship.
import * as THREE from './three.js';
import { G, S, X, on, dayOf, hourOf, TAU, clamp, damp, angDiff, WIND } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { ship, SALT } from './saltplaces.js';
import { shipOf } from './shipart.js';
import { Q } from './quests.js';

const { st, flag } = Q;
// Alongside the west face of the middle pier, within boarding distance.
const SHIP_HOME = { x: SALT.x - 5, z: SALT.z - 84, yaw: Math.PI };
let SB = null;           // the warship's visuals and boat record (shaped like the Patience's)
function makeShip() {
  const c = G.cells.vale; if (!c || SB) return;
  const art = shipOf({ len: 17, hull: 0x2a3a5a, trim: 0xd9a441, flag: 0x3a62a8, furled: 1, plain: hg => { ship(hg, { len: 17, w: 4.8, hull: 0x2a3a5a, trim: 0xd9a441, furled: 1, masts: 2, flag: 0x3a62a8 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) hg.cyl(.16, .2, 1.1, 8, { p: [s * 2.35, 1.45, -3.5 + i * 2.4], r: [0, 0, Math.PI / 2], col: 0x2a2a30 }); } });
  const grp = art.root, sail = new THREE.Object3D(); c.group.add(grp);      // the boat code turns `sail` with the wind; the canvas on both masts follows it (shipart.js)
  SB = { grp, sail, art, home: { ...SHIP_HOME }, bob: 0, speed: 1.75, deck: 2.69, back: 5.72, cam: 13, key: 'ship', ob: { kind: 'boat', x: SHIP_HOME.x, y: 0, z: SHIP_HOME.z, r: 6, name: S.world.shipName || 'Your Ship', sub: 'your warship', boatKey: 'ship' } };
  grp.visible = false; SB.ob.gone = true; c.objs.push(SB.ob); (c.noBoat = c.noBoat || []);
  const b = S.world.boats?.ship || SHIP_HOME; grp.position.set(b.x, -.08, b.z); grp.rotation.y = b.yaw; SB.ob.x = b.x; SB.ob.z = b.z;
}
X.syncShips = () => { makeShip(); if (!SB) return; const on = !!flag('warship'); SB.grp.visible = on; SB.ob.gone = !on; SB.ob.name = S.world.shipName || 'Your Ship'; };
// the boat code calls this before boarding: make o's boat the one it works on
X.boatSwap = o => {
  const c = G.cell; if (!c || !c.boat) return; const want = o.boatKey || 'patience', cur = S.world.boatKey || 'patience'; if (want === cur) return;
  S.world.boats = S.world.boats || {}; if (S.world.boat) S.world.boats[cur] = { ...S.world.boat, on: false };
  c.boats = c.boats || { patience: c.boat }; if (want === 'ship') c.boats.ship = SB; c.boat = c.boats[want]; S.world.boat = S.world.boats[want] || { ...c.boat.home }; S.world.boatKey = want; };
// The Vale scene is shared by the three slots. Restore both moorings before
// the first movement tick, even when the previous slot used the other boat.
function restoreBoats() {
  const c = G.cells.vale;
  if (!c?.boat || !S.world) return;
  X.syncShips();
  const boats = c.boats || (c.boats = { patience: c.boat });
  boats.ship = SB;
  const active = S.world.boatKey === 'ship' ? 'ship' : 'patience';
  c.boat = boats[active];
  SB.speed = flag('shipRefit') ? 2.1 : 1.75;
  for (const key of ['patience', 'ship']) {
    const boat = boats[key], b = (key === active ? S.world.boat : S.world.boats?.[key]) || boat.home;
    // Only correct the old untouched berth, never a ship moored by the player.
    if (key === 'ship' && !b.on && b.x === SALT.x - 12 && b.z === SHIP_HOME.z && b.yaw === Math.PI) b.x = SHIP_HOME.x;
    boat.grp.position.set(b.x, -.08, b.z);
    boat.grp.rotation.set(0, b.yaw, 0, 'YXZ');
    boat.ob.x = b.x; boat.ob.z = b.z; boat.landT = 0;
    boat.turn = 0; boat.land = false; boat.haul = false;
  }
  if (G.player?.boat) {
    G.camBack = G.camDist;
    G.camDist = Math.max(G.camDist, c.boat.cam || 7.4);
  }
}
let fleetWorld, lostAtSea;
on('enter', () => {
  const changed = fleetWorld !== S.world;
  // Independent Black Fleet raids survive entering a building in this world.
  if (changed) {
    X.fallenTest?.FLEET?.clear();
    fleetWorld = S.world;
    lostAtSea = false;
    roamT = 60;
  }
  for (let i = ghosts.length - 1; i >= 0; i--) if (changed || ghosts[i].record) {
    ghosts[i].m.removeFromParent();
    ghosts.splice(i, 1);
  }
  for (const ball of balls) ball.m.removeFromParent();
  balls.length = 0;
  dropAllies();
  gunCd = S.world?.seaBattle?.gunCd || 0;
  restoreBoats();
});
on('died', () => { lostAtSea = !!(G.player?.boat && G.cell?.boat === SB); });
on('revived', () => {
  if (!lostAtSea || st('salt13') !== 10 || !flag('warship')) return;
  lostAtSea = false;
  S.world.boat = { ...SHIP_HOME, on: false };
  restoreBoats();
  X.toast?.('The crew brought your ship back to the middle pier.', 'quest');
});
// ---------- guns ----------
const balls = [];
let gunCd = 0;
X.boatFire = I => {
  const p = G.player; if (!p.boat || G.cell?.boat !== SB) return false; if (!(I.atkDown || I.atk) || gunCd > 0) return true;
  const b = S.world.boat, side = nearestSide(b); gunCd = 2.2; X.sfx?.('alarm'); G.shake = Math.max(G.shake || 0, .3);
  for (let i = 0; i < 4; i++) { const a = b.yaw + side * Math.PI / 2, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), ox = b.x + fx * (-3.5 + i * 2.4) + Math.sin(a) * 2.6, oz = b.z + fz * (-3.5 + i * 2.4) + Math.cos(a) * 2.6;
    shoot(ox, 1.6, oz, Math.sin(a + (Math.random() - .5) * .08) * 34, 4, Math.cos(a + (Math.random() - .5) * .08) * 34, 'mine'); }
  return true; };
function nearestSide(b) { let best = 1, bd = 1e9; for (const g of ghosts) { if (g.sunk) continue; const d = Math.hypot(g.x - b.x, g.z - b.z); if (d < bd) { bd = d; best = angDiff(b.yaw, Math.atan2(g.x - b.x, g.z - b.z)) > 0 ? 1 : -1; } } return best; }
const ballGeo = new THREE.SphereGeometry(.22, 8, 6), ballMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
function shoot(x, y, z, vx, vy, vz, who) { const m = new THREE.Mesh(ballGeo, ballMat); m.position.set(x, y, z); G.cells.vale.group.add(m); balls.push({ m, x, y, z, vx, vy, vz, who, t: 0 }); V.splash?.(x, y, z, 1); }
function ballsTick(dt) {
  for (let i = balls.length - 1; i >= 0; i--) { const B = balls[i]; B.t += dt; B.vy -= 9.8 * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; B.m.position.set(B.x, B.y, B.z); let hit = null;
    if (B.who === 'mine' || B.who === 'ally') { for (const g of ghosts) if (!g.sunk && Math.hypot(g.x - B.x, g.z - B.z) < 4.2 && B.y < 6) { hit = g; break; } if (hit) damageGhost(hit, B.who === 'mine' ? 36 : 18); }
    else if (G.player.boat && Math.hypot(S.world.boat.x - B.x, S.world.boat.z - B.z) < 4 && B.y < 5) { hit = 1; C.damage(null, G.player, 9 + Math.random() * 6); G.shake = Math.max(G.shake || 0, .5); }
    if (hit || B.y < 0 || B.t > 4) { if (B.y < .5) V.splash?.(B.x, 0, B.z, 2); G.cells.vale.group.remove(B.m); balls.splice(i, 1); } }
}
// ---------- ghost ships ----------
export const ghosts = [];
function ghostMesh(o = {}) { const look = { len: o.len || 15, dead: !o.flagship, hull: o.hull ?? 0x2a2a30, sail: o.sail ?? 0x5a6a6a, masts: 2, flag: o.flag }, m = shipOf({ ...look, trim: 0x5a7a72, plain: g => ship(g, look) }).root; G.cells.vale.group.add(m); return m; }
export function spawnGhost(x, z, o = {}) { const m = ghostMesh(o); const g = { m, x, z, yaw: Math.random() * TAU, hp: o.hp || 100, max: o.hp || 100, cd: 2 + Math.random() * 3, sunk: false, sinkT: 0, name: o.name || 'A Ghost Ship', flagship: o.flagship }; if (o.record) {
    g.record = o.record;
    if (o.record.hp != null) {
      g.hp = o.record.hp;
      g.yaw = o.record.yaw;
      g.cd = o.record.cd;
    }
    Object.assign(g.record, { x: g.x, z: g.z, yaw: g.yaw, cd: g.cd, hp: g.hp });
  }
  ghosts.push(g); m.position.set(x, -.3, z); return g; }
function damageGhost(g, n) { g.hp -= n; if (g.record) g.record.hp = g.hp; V.splash?.(g.x, 1.5, g.z, 2); if (g.hp <= 0 && !g.sunk) { g.sunk = true; g.sinkT = 0; X.toast?.(`${g.name} goes down.`, 'quest'); X.sfx?.('splash'); S.stats.shipsSunk = (S.stats.shipsSunk || 0) + 1; } }
function ghostTick(dt) {
  const p = G.player, b = S.world.boat, aboard = p.boat && G.cell?.boat === SB;
  for (let i = ghosts.length - 1; i >= 0; i--) { const g = ghosts[i];
    if (g.sunk) { g.sinkT += dt; g.m.position.y = -.3 - g.sinkT * 1.2; g.m.rotation.z = g.sinkT * .25; if (g.sinkT > 6) { G.cells.vale.group.remove(g.m); ghosts.splice(i, 1); } continue; }
    if (g.record && !aboard) continue;
    const tx = aboard ? b.x : p.x, tz = aboard ? b.z : p.z, d = Math.hypot(tx - g.x, tz - g.z), want = Math.atan2(tx - g.x, tz - g.z) + (d < 30 ? Math.PI / 2 : 0);
    g.yaw += clamp(angDiff(g.yaw, want), -1, 1) * dt * .6; const sp = d > 26 ? 6.5 : 4, nx = g.x + Math.sin(g.yaw) * sp * dt, nz = g.z + Math.cos(g.yaw) * sp * dt; if (G.cells.vale.hgt(nx, nz) < -1.2) { g.x = nx; g.z = nz; }
    g.m.position.set(g.x, -.3 + Math.sin(G.time * 1.3 + i) * .05, g.z); g.m.rotation.y = g.yaw;
    g.cd -= dt; if (g.cd <= 0 && d < 48 && aboard) { g.cd = 3.2 + Math.random() * 2; const a = Math.atan2(tx - g.x, tz - g.z), sp2 = 30, t = d / sp2; shoot(g.x + Math.sin(a) * 3, 1.6, g.z + Math.cos(a) * 3, Math.sin(a) * sp2, 9.8 * t / 2 + .5, Math.cos(a) * sp2, 'ghost'); }
    if (g.record) Object.assign(g.record, { x: g.x, z: g.z, yaw: g.yaw, cd: g.cd });
    if (flag('allyMerfolk') && d < 60 && Math.random() < dt * .08) { damageGhost(g, 12); V.splash?.(g.x + 2, 0, g.z, 3); } }
  if (!aboard) return;
  for (const a of allyShips) { a.cd -= dt; const tgt = ghosts.find(g => !g.sunk && Math.hypot(g.x - a.x, g.z - a.z) < 55); const fol = aboard ? b : p, side = a.side; a.x = damp(a.x, fol.x + Math.cos(b?.yaw || 0) * 14 * side, 1.2, dt); a.z = damp(a.z, fol.z - Math.sin(b?.yaw || 0) * 14 * side - 8, 1.2, dt);
    a.m.position.set(a.x, -.3 + Math.sin(G.time * 1.2 + side) * .05, a.z); a.m.rotation.y = b?.yaw || 0; if (tgt && a.cd <= 0) { a.cd = 3; const ang = Math.atan2(tgt.x - a.x, tgt.z - a.z), dd = Math.hypot(tgt.x - a.x, tgt.z - a.z), t = dd / 30; shoot(a.x, 1.6, a.z, Math.sin(ang) * 30, 9.8 * t / 2 + .5, Math.cos(ang) * 30, 'ally'); } }
}
const allyShips = [];
export function bringAllies() { if (allyShips.length) return; const sides = []; if (flag('allyPirates')) sides.push([1, 0x141418, 'pirates']); if (S.world.adm?.final !== 'villain' && !flag('navyLost')) sides.push([-1, 0x3a62a8, 'navy']);
  for (const [side, fl, k] of sides) { const look = { len: 15, hull: k === 'pirates' ? 0x2a2a2a : 0x2a3a5a, trim: k === 'pirates' ? 0xb8483a : 0xe8e8e8, flag: fl, masts: 2 }, m = shipOf({ ...look, plain: g => ship(g, look) }).root; G.cells.vale.group.add(m); const b = S.world.boat || G.player; allyShips.push({ m, x: b.x + side * 14, z: b.z, side, cd: 1, k }); } }
export function dropAllies() { for (const a of allyShips) G.cells.vale.group.remove(a.m); allyShips.length = 0; }
export const MOURNE = { x: 30, z: -1490 };
// now and then at night a single ghost ship hunts past Seal Rock
let roamT = 60;
function roam(dt) { if ((roamT -= dt) > 0) return; roamT = 90; const p = G.player; if (!(p.boat && G.cell?.boat === SB) || ghosts.length || st('salt13') === 10 || !(hourOf() >= 20 || hourOf() < 4.5) || flag('gravelordDead')) return; if (p.z > -1120 || Math.random() > .5) return;
  const a = Math.random() * TAU, x = p.x + Math.sin(a) * 90, z = p.z + Math.cos(a) * 90; if (G.cells.vale.hgt(x, z) < -2) spawnGhost(x, z); }
function tick(dt) { if (!G.cells.vale || !S.world || !G.player) return; X.syncShips(); gunCd = Math.max(0, gunCd - dt); if (S.world.seaBattle) S.world.seaBattle.gunCd = gunCd; ballsTick(dt); ghostTick(dt); roam(dt); if (SB) { SB.art.sailing = !!(G.player?.boat && G.cell?.boat === SB); SB.art.turn = SB.sail.rotation.y; SB.trim = SB.back * Math.sin(SB.grp.rotation.x); } X.shipTick(); }
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.fleetTest = { SB: () => SB, ghosts, spawnGhost, bringAllies, dropAllies, allyShips, balls };
