// Wayfarer: more ways to win a fight than hitting it (Build 7.8).
//   shield-bearers: Gilt and risen ones. The front is shut: break the guard, stagger them or get round (combat.js).
//   sneak attacks: a blow on someone who has not seen you flashes, and the world holds its breath for a moment.
//   powder kegs: lift one like a pot, throw it, or leave it where fire will find it. It knocks people flat, breaks
//     what can be broken, sets the grass alight and sets off the next keg.
//   balanced boulders: on steep ground. Hit one twice (once with a hammer or mace) and it rolls downhill, flattening
//     what is below, until the ground levels out.
//   updrafts: burning ground throws hot air up. Open the glider over it and you rise.
import * as THREE from './three.js';
import { G, S, X, hash2, TAU } from './core.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { V } from './vfx.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { EXTRA, PH } from './places.js';
import { SPAWNS } from './people.js';
import { slopeAt, roadDist, inPlay } from './world.js';
import { propMesh } from './propart.js';

SPAWNS.push({ id: 'giltwall', mob: 'giltshield', x: 264, z: 97, n: 2, r: 5, resp: 5 }, { id: 'giltwallroad', mob: 'giltshield', x: 326, z: 38, n: 1, r: 8, resp: 4, when: 'day' }, { id: 'wastewall', mob: 'risenshield', x: 126, z: -254, n: 1, r: 14, resp: 2 });
// ---------- the flash on a sneak attack ----------
let fx = null;
X.sneakFlash = (e, m) => { V.burst(e.x, e.y + (e.h || 1.6) * .7, e.z, [.8, .55, 1], 24, 6.5); V.hit(e.x, e.y + (e.h || 1.6) * .7, e.z, [.9, .7, 1]); G.slowT = Math.max(G.slowT || 0, .45); X.sfx?.('quest'); S.stats.sneakHits = (S.stats.sneakHits || 0) + 1;
  if (!fx) { fx = document.createElement('div'); fx.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at center,rgba(170,110,255,0) 45%,rgba(120,60,220,.55) 100%)'; document.body.appendChild(fx); }
  fx.style.transition = 'none'; fx.style.opacity = '1'; requestAnimationFrame(() => requestAnimationFrame(() => { fx.style.transition = 'opacity .45s'; fx.style.opacity = '0'; })); };
// ---------- powder kegs ----------
function kegMesh() { const hd = propMesh('g_keg', M.char); if (hd) return hd; const g = new GB(); g.cyl(.3, .3, .62, 10, { p: [0, .31, 0], col: [0x3a2c22, 0x5a4634] }); for (const y of [.1, .52]) g.cyl(.315, .315, .06, 10, { p: [0, y, 0], col: 0x2a2a30, open: true }); g.cyl(.318, .318, .16, 10, { p: [0, .31, 0], col: 0xb8281e, open: true }); g.cyl(.3, .3, .03, 10, { p: [0, .635, 0], col: 0x4a3a2c }); g.cyl(.025, .025, .2, 4, { p: [.1, .72, 0], r: [0, 0, -.4], col: 0xe8dcc0 }); g.sph(.045, 5, 4, { p: [.14, .82, 0], col: 0xffa030, glow: 2 }); return g.mesh(M.char); }
const KEGS = [['raid', 7, -5], ['raid', -6, 7], ['mines', 5, 4], ['deepcut', 7, 5], ['deepcut', -7, 4], ['deepcut', 4, -8], ['dustwell', 6, 6], ['ironwater', 9, 7], ['saltquay', 5, 4], ['saltquay', -5, 4], ['fortkell', 6, 5], ['fortgrim', 6, 5], ['lastember', 5, 5], ['deepforge', 6, 4], ['deepforge', -5, 5], ['stockade', 5, 5]];
const BOULDERS = [];
EXTRA.push(cell => { if (!cell.outdoor) return; let n = 0;
  for (const [k, dx, dz] of KEGS) { const s = cell.spots[k]; if (!s) continue; const x = s.x + dx, z = s.z + dz; if (cell.hgt(x, z) < .6) continue; const o = PH.pot(cell, x, z, { make: kegMesh, id: `keg_${k}_${n++}` }); o.powder = true; o.big = 1; }
  // balanced boulders: steep ground, away from roads
  BOULDERS.length = 0; for (let gz = -1540; gz < 360 && BOULDERS.length < 70; gz += 64) for (let gx = -1780; gx < 600; gx += 64) { if (hash2(gx * .21, gz * .17, 91) > .5) continue; const x = gx + hash2(gx, gz, 92) * 50, z = gz + hash2(gx, gz, 93) * 50; if (!inPlay(x, z, 12) || cell.hgt(x, z) < 2) continue; const sl = slopeAt(x, z); if (sl < .2 || sl > .75 || roadDist(x, z) < 7) continue; const t = { x: x, z: z }; if (cell.col.resolve(t, 1.6, cell.hgt(x, z))) continue;
      const r = 1 + hash2(gx, gz, 94) * .45, y = cell.hgt(x, z), g = new GB(); g.ico(r, 1, { p: [0, 0, 0], s: [1, .95, 1.02], col: [0x7a766c, 0xb4ac9c] });      // it turns about its own middle; the stones it rests on stay where they are
      const mesh = new THREE.Group(), far = g.mesh(M.world); mesh.add(far); mesh.position.set(x, y + r * .88, z); mesh.rotation.y = hash2(gx, gz, 95) * TAU; cell.group.add(mesh); { const q = cell.gb; q.push(x, y, z, hash2(gz, gx, 95) * TAU, r); const was = q => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; q.ico(.3, 0, { p: [Math.cos(a) * .74, .12, Math.sin(a) * .74], col: 0x7a766c }); } }; if (q.street) q.street.add('n_chock', null, was, [], q.M, 45, 'wild'); else was(q); q.pop(); }
      const b = { id: `bld_${gx}_${gz}`, x, z, x0: x, z0: z, y, r, mesh, far, near: null, hp: 2, vx: 0, vz: 0, roll: 0 }; b.cc = cell.col.add({ x, z, r: r * .9, low: true }); BOULDERS.push(b); }
  cell.kegN = n; cell.boulderN = BOULDERS.length; });
const boomQ = [];
X.powderBoom = o => { const c = G.cell, p = G.player, x = o.x, z = o.z, y = o.y || 0; V.burst(x, y + .6, z, [1, .7, .2], 40, 11); V.burst(x, y + .8, z, [1, .95, .7], 20, 6); for (let i = 0; i < 6; i++) V.smoke(x + (Math.random() - .5) * 2, y + .6 + Math.random(), z + (Math.random() - .5) * 2); G.shake = Math.max(G.shake || 0, .8); X.sfx?.('land'); X.sfx?.('alarm'); S.stats.booms = (S.stats.booms || 0) + 1;
  for (const e of G.ents.slice()) { if (e.dead) continue; const d = Math.hypot(e.x - x, e.z - z); if (d > 5.6 || Math.abs((e.y || 0) - y) > 4) continue; const k = 1 - d / 8; if (e === p) { if (!(p.iframe > 0)) C.damage(null, p, Math.round(22 * k), { el: 'fire', ground: true }); continue; } C.damage(p, e, Math.round((46 + (S.lvl || 1) * 3) * k), { el: 'fire', kb: 1.8, stagger: 1.6, brk: 1 }); if (!e.dead && !e.def?.named) e.stun = Math.max(e.stun || 0, 1.5); }
  for (const e of G.ents) if (e !== p && !e.dead && e.ai && !e.ai.tgt && Math.hypot(e.x - x, e.z - z) < 30) { e.ai.alertT = 6; e.ai.wx = x; e.ai.wz = z; }
  const W = X.wreckTest; if (W && c.outdoor) for (const b of W.BR) { if (b.gone || b.tool === 'dig' || b.delve || (b.hp0 || b.hp || 1) > 8) continue; if (Math.hypot(b.x - x, b.z - z) < 5.2 + (b.r || 1)) { try { W.smash(b, 'boom'); } catch (e) { /* some things do not break this way */ } } }
  for (const q of c.pots || []) if (q.powder && !q.gone && !q.held && q !== o && Math.hypot(q.x - x, q.z - z) < 6) boomQ.push({ o: q, t: .25 + Math.random() * .3 });
  for (const b of BOULDERS) if (!b.roll && !b.gone && Math.hypot(b.x - x, b.z - z) < 7) push(b, b.x - x, b.z - z, 3);
  if (c.outdoor) for (let i = 0; i < 4; i++) X.ignite?.(x + (Math.random() - .5) * 5, z + (Math.random() - .5) * 5, 1); };
// ---------- boulders ----------
function push(b, dx, dz, v) { const c = G.cell; if (!c?.outdoor || b.roll || b.gone) return false; const gx = (c.hgt(b.x + 1.5, b.z) - c.hgt(b.x - 1.5, b.z)) / 3, gz = (c.hgt(b.x, b.z + 1.5) - c.hgt(b.x, b.z - 1.5)) / 3, sl = Math.hypot(gx, gz); if (sl < .1) { X.toast?.('It rocks, and settles. The ground is too flat here.', '', 'bld'); return false; }
  const d = Math.hypot(dx, dz) || 1; b.vx = -gx / sl * 2 + dx / d * v * .4; b.vz = -gz / sl * 2 + dz / d * v * .4; b.roll = .01; b.hitSet = new Set(); if (b.cc) b.cc.off = true; X.sfx?.('land'); S.stats.boulders = (S.stats.boulders || 0) + 1; X.hint?.('boulders', 'Balanced boulders', 'A boulder on a slope will roll if you hit it: twice with most weapons, once with a hammer or mace. It flattens whatever is below. Stand uphill.'); return true; }
let bT = 0;
function boulderTick(dt) { const c = G.cell, p = G.player; if (!c?.outdoor) return;
  if ((bT -= dt) <= 0) { bT = .3; const R = G.touch || (G.quality ?? 1) < 1 ? 32 : 60; for (const b of BOULDERS) { if (b.gone) continue; const on = Math.hypot(b.x - p.x, b.z - p.z) < R + (b.near?.visible ? 5 : 0); if (on && !b.near && (b.near = propMesh('n_ball', M.world, { s: b.r }))) b.mesh.add(b.near); if (b.near) { b.near.visible = on; b.far.visible = !on; } } }
  for (const b of BOULDERS) { if (!b.roll || b.gone) continue; b.roll += dt; const gx = (c.hgt(b.x + 1, b.z) - c.hgt(b.x - 1, b.z)) / 2, gz = (c.hgt(b.x, b.z + 1) - c.hgt(b.x, b.z - 1)) / 2; b.vx += -gx * 26 * dt; b.vz += -gz * 26 * dt; const f = Math.exp(-.55 * dt); b.vx *= f; b.vz *= f; let sp = Math.hypot(b.vx, b.vz); if (sp > 17) { b.vx *= 17 / sp; b.vz *= 17 / sp; sp = 17; }
    const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt; if (c.col.blocked(b.x, b.z, nx, nz)) { b.vx *= -.25; b.vz *= -.25; G.shake = Math.max(G.shake || 0, .25); V.dust(b.x, b.y + .3, b.z, 8); X.sfx?.('land'); } else { b.x = nx; b.z = nz; } b.y = c.hgt(b.x, b.z);
    b.mesh.position.set(b.x, b.y + b.r * .88, b.z); if (sp > .1) { const ax = b.vz / sp, az = -b.vx / sp; b.mesh.rotateOnWorldAxis(AX.set(ax, 0, az), sp * dt / b.r); } if (Math.random() < dt * 9) V.dust(b.x, b.y + .2, b.z, 2);
    if (sp > 2.5) { for (const e of G.ents) { if (e.dead || b.hitSet.has(e) || Math.hypot(e.x - b.x, e.z - b.z) > b.r + (e.r || .4) + .2 || Math.abs((e.y || 0) - b.y) > 2.5) continue; b.hitSet.add(e); if (e === p) { if (!(p.iframe > 0)) { C.damage(null, p, 18 + sp, { el: 'phys', ground: true }); p.stun = Math.max(p.stun || 0, .6); } continue; } C.damage(p, e, 40 + sp * 3 + (S.lvl || 1) * 2, { el: 'phys', kb: 1.6, stagger: 2, brk: 1 }); if (!e.dead && !e.def?.named) e.stun = Math.max(e.stun || 0, 1.8); S.stats.flattened = (S.stats.flattened || 0) + 1; }
      const W = X.wreckTest; if (W) for (const q of W.BR) { if (q.gone || q.tool === 'dig' || q.delve || (q.hp0 || 1) > 8) continue; if (Math.hypot(q.x - b.x, q.z - b.z) < b.r + (q.r || 1) * .7) { try { W.smash(q, 'boulder'); } catch (e) { /* not that one */ } } }
      for (const q of c.pots || []) if (!q.gone && !q.held && Math.hypot(q.x - b.x, q.z - b.z) < b.r + .4) X.smashPot?.(q); }
    const wet = c.water != null && b.y < c.water - .3; if (wet) { V.splash(b.x, c.water, b.z, 14); X.sfx?.('splash'); b.gone = true; b.mesh.visible = false; b.roll = 0; continue; }
    if ((b.roll > 1.2 && sp < .7) || b.roll > 16) { b.roll = 0; b.vx = b.vz = 0; b.hp = 2; b.cc = c.col.add({ x: b.x, z: b.z, r: b.r * .9, low: true }); V.dust(b.x, b.y + .2, b.z, 6); } } }
const AX = new THREE.Vector3();
{ const s0 = X.swingWorld; X.swingWorld = (p, reach, arc, w, mv) => { s0?.(p, reach, arc, w, mv); const c = G.cell; if (!c?.outdoor || !BOULDERS.length) return; const dx = Math.sin(p.yaw), dz = Math.cos(p.yaw);
  for (const b of BOULDERS) { if (b.roll || b.gone) continue; const ex = b.x - p.x, ez = b.z - p.z, d = Math.hypot(ex, ez); if (d > reach + b.r + .3 || (ex * dx + ez * dz) / (d || 1) < .35) continue; const t = w ? w.wtype : 'fist'; b.hp -= t === 'hammer' || t === 'mace' || mv?.brk ? 2 : 1; V.dust(b.x, b.y + b.r, b.z, 4); X.sfx?.('block'); if (b.hp <= 0) { b.hp = 2; push(b, dx, dz, 3); } else X.toast?.('The boulder shifts. Once more.', '', 'bld'); break; } }; }
// ---------- ticking: chained kegs, boulders, updrafts ----------
{ const t0 = X.questTick; let tip = 0; X.questTick = dt => { t0?.(dt); const c = G.cell, p = G.player; if (!c || !p || !S.world) return;
  for (let i = boomQ.length - 1; i >= 0; i--) { const q = boomQ[i]; if ((q.t -= dt) > 0) continue; boomQ.splice(i, 1); if (!q.o.gone && c.pots?.includes(q.o)) X.smashPot?.(q.o); }
  boulderTick(dt);
  if (p.carry?.powder) X.hint?.('kegs', 'Powder kegs', 'Attack throws it. It goes off where it lands, or when fire reaches it: a torch swing, a fire spell on the grass, a burning arrow. Do not be standing next to it.');
  // hot air over burning ground lifts a glider
  if (p.glide && c.outdoor && c.burns?.length) { let lift = 0; for (const b of c.burns) { const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < b.r + 3.2 && p.y - b.y < 34 && p.y >= b.y) lift = Math.max(lift, 1 - d / (b.r + 3.2) * .5); }
    if (lift > 0) { p.vy = Math.max(p.vy, 3 + lift * 4.5); p.st = Math.min(R.maxSt(), p.st + dt * 5); if ((tip -= dt) <= 0) { tip = .25; V.fire(p.x + (Math.random() - .5) * 1.5, p.y - .5, p.z + (Math.random() - .5) * 1.5, .5); } if (!p.upd) { p.upd = 1; X.toast?.('Hot air off the fire. The glider lifts.', 'skill', 'updraft'); S.stats.updrafts = (S.stats.updrafts || 0) + 1; } } else p.upd = 0; } else if (p.upd) p.upd = 0;
  // fire rising from a patch is easier to see from the air
  if (c.outdoor && c.burns?.length && Math.random() < dt * 5) { const b = c.burns[(Math.random() * c.burns.length) | 0]; V.smoke(b.x, b.y + 2 + Math.random() * 6, b.z); } }; }
X.mayhemTest = { BOULDERS, push, KEGS, boomQ };
