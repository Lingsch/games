// Wayfarer: birds. Crows on the fields and the Waste, sparrows in Halwick, ducks on Dunmere. A flock comes in from off
// to one side and lands; they peck and hop (ducks paddle, and up-end), and all go up at once when something comes at
// them: a stander at five paces, a walker at seven, a runner, rider or glider at eleven, a boat at ten, a creeper at
// three or less (Sneak). Townsfolk walking through scatter them too, and so does the thing in the lake. An arrow can
// take one on the wing (crows give feathers, which Granny Wenlow buys; ducks give a duck). Each kind is three
// instanced meshes (a body and two wings), so the whole sky of them is a handful of draw calls.
import * as THREE from './three.js';
import { G, S, X, rnd, clamp, damp, angDiff, hourOf, on } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { put, hasProp } from './props.js';
import { regionAt, rainNow, LAKE } from './world.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { dropItem, thingNow } from './game.js';
import { V } from './vfx.js';

const KINDS = {
  crow: { s: 1.1, flap: 8.5, speed: 9, n: [3, 6], cap: 24 },
  sparrow: { s: .78, flap: 15, speed: 8, n: [3, 5], cap: 18 },
  duck: { s: 1.15, flap: 10, speed: 10.5, n: [2, 4], cap: 12, water: 1 },
};
const HX = .075, HY = .21;     // where a wing meets the body
const WINGS = [['wl', 1], ['wr', -1]], PARTS = ['body', 'wl', 'wr'];

function eyes(gb, x, y, z) { for (const s of [1, -1]) { gb.plane(.052, .052, { p: [s * x, y, z], r: [0, s * Math.PI / 2, 0], col: 0xffffff }); gb.plane(.026, .034, { p: [s * (x + .008), y + .002, z + .008], r: [0, s * Math.PI / 2, 0], col: 0x101014 }); } }
export function bodyGeo(k) {      // the models are art/props/props.bin (b_crow and the rest); the shapes below stand in without it
  const gb = new GB(); if (hasProp('b_' + k) && put(gb, 'b_' + k)) return gb.build();
  if (k === 'crow') {
    gb.sph(.13, 10, 7, { p: [0, .2, 0], s: [1, .92, 1.6], col: [0x24242c, 0x3a3a46] });
    gb.sph(.092, 9, 6, { p: [0, .3, .2], col: 0x30303a });
    gb.cone(.034, .13, 5, { p: [0, .29, .33], r: [Math.PI / 2, 0, 0], col: 0x5c5850 });
    gb.box(.15, .025, .22, { p: [0, .23, -.28], r: [.22, 0, 0], col: 0x22222a });
    eyes(gb, .07, .32, .24);
  } else if (k === 'sparrow') {
    gb.sph(.13, 10, 7, { p: [0, .2, 0], s: [1, 1, 1.35], col: [0xe6d6b6, 0x9a7450] });
    gb.sph(.1, 9, 6, { p: [0, .31, .16], col: 0x8a6444 });
    gb.sph(.075, 8, 5, { p: [0, .35, .15], s: [1.05, .55, 1.1], col: 0x6a5244 });          // a darker cap
    gb.cone(.03, .07, 5, { p: [0, .3, .27], r: [Math.PI / 2, 0, 0], col: 0xd9a441 });
    gb.box(.12, .025, .16, { p: [0, .25, -.2], r: [.45, 0, 0], col: 0x6e4c30 });
    eyes(gb, .085, .33, .2);
  } else {      // a mallard
    gb.sph(.15, 10, 7, { p: [0, .14, 0], s: [1.05, .7, 1.5], col: [0x6c5e48, 0xa09070] });
    gb.sph(.1, 9, 6, { p: [0, .17, .14], col: 0x7a4a34 });                                     // the chest
    gb.cyl(.054, .058, .03, 8, { p: [0, .275, .19], col: 0xf4f0e4 });                           // the white ring
    gb.sph(.085, 9, 6, { p: [0, .345, .22], col: 0x2e7a46 });                                   // the green head
    gb.box(.07, .024, .11, { p: [0, .325, .32], col: 0xe0a830 });                                // the bill
    gb.box(.12, .035, .1, { p: [0, .19, -.24], r: [.35, 0, 0], col: 0x2a2a2a });
    eyes(gb, .072, .365, .26);
  }
  return gb.build();
}
export function wingGeo(k, sg) {      // the hinge is at the origin; sg 1 is the left wing (out along +x), -1 the right
  const gb = new GB(); if (hasProp('b_' + k + '_w') && put(gb, 'b_' + k + '_w', { s: sg > 0 ? 1 : [-1, 1, 1] })) return gb.build(); const c = k === 'crow' ? [0x1c1c24, 0x30303a] : k === 'sparrow' ? [0x5a3c24, 0x8a6444] : [0x6c5a40, 0x8e7a5a];
  gb.box(.44, .022, .2, { p: [sg * .22, 0, .02], col: c });
  gb.box(.18, .02, .13, { p: [sg * .37, 0, -.1], r: [0, sg * .5, 0], col: c[0] });         // the long feathers at the tip
  if (k === 'duck') gb.box(.1, .028, .07, { p: [sg * .14, 0, -.03], col: 0x3a5aa8 });         // the blue patch
  return gb.build();
}
const MESH = {};
function meshes() {
  for (const k in KINDS) { const cap = KINDS[k].cap, mk = g => { const m = new THREE.InstancedMesh(g, M.char, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; return m; };
    MESH[k] = { body: mk(bodyGeo(k)), wl: mk(wingGeo(k, 1)), wr: mk(wingGeo(k, -1)) }; }
}

const flocks = [];
let tSpawn = 3, cellId = null, tCall = 3;
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _o = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _e2 = new THREE.Euler(), _p = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s = new THREE.Vector3(), _s2 = new THREE.Vector3();
const town = (x, z) => Math.abs(x) < 41 && Math.abs(z) < 41;      // inside the walls
const water = () => G.cell.water ?? -99;
const wet = (x, z) => G.cell.hgt(x, z) < water() - .6;
const surf = (x, z) => Math.max(G.cell.hgt(x, z), water());
const dry = (x, z) => G.cell.hgt(x, z) > water() + .05;
const night = () => { const h = hourOf(); return h >= 20.5 || h < 5.2; };
function spotOK(k, x, z) {
  const c = G.cell; if (Math.abs(x) > 385 || Math.abs(z) > 385) return false;
  if (k === 'duck') return wet(x, z) && Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r - 4;      // ducks keep to the lake; the river is too quick
  if (c.hgt(x, z) < water() + .15) return false;
  if (c.col.resolve({ x, z }, .9)) return false;                                                // not in a house, a trunk or a wall
  return k === 'sparrow' ? town(x, z) || regionAt(x, z) === 0 : !town(x, z) && regionAt(x, z) !== 1;      // the Tuskwood is too thick to come down in
}
function findSpot(k, cx, cz, r0, r1, ax, az) {
  for (let i = 0; i < 16; i++) { const a = ax !== undefined ? Math.atan2(ax, az) + rnd(-1.1, 1.1) : rnd(0, Math.PI * 2), d = rnd(r0, r1), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (spotOK(k, x, z)) return [x, z]; }
  return null;
}
function spawnFlock(kind) {
  const p = G.player; let k = kind || null, spot = null;
  if (k) spot = findSpot(k, p.x, p.z, 16, 70);
  else { if (Math.hypot(p.x - LAKE.x, p.z - LAKE.z) < LAKE.r + 70 && Math.random() < .55) { k = 'duck'; spot = findSpot(k, p.x, p.z, 18, 70); }
    if (!spot) { k = town(p.x, p.z) ? 'sparrow' : 'crow'; spot = findSpot(k, p.x, p.z, 16, 60); } }
  if (!spot) return null;
  const K = KINDS[k], n = K.n[0] + Math.floor(Math.random() * (K.n[1] - K.n[0] + 1)), used = flocks.reduce((a, f) => a + (f.k === k ? f.birds.length : 0), 0);
  if (used + n > K.cap) return null;
  const a = Math.atan2(spot[0] - p.x, spot[1] - p.z) + rnd(-1, 1), fx = spot[0] + Math.sin(a) * 85, fz = spot[1] + Math.cos(a) * 85;      // in from off to one side, high
  const f = { k, x: spot[0], z: spot[1], birds: [], up: true, away: false, tc: 0 };
  for (let i = 0; i < n; i++) { const b = { f, x: fx + rnd(-5, 5), z: fz + rnd(-5, 5), y: 0, yaw: 0, pitch: 0, roll: 0, fa: 0, ws: 1, sz: rnd(.88, 1.12), st: 'fly', t: rnd(.5, 2), vx: 0, vy: 0, vz: 0, ox: rnd(-2.6, 2.6), oz: rnd(-2.6, 2.6), hOff: rnd(0, 3), ph: rnd(0, 6), delay: 0, peck: 0, hop: 0 };
    b.y = surf(b.x, b.z) + 14 + b.hOff; b.yaw = Math.atan2(f.x - b.x, f.z - b.z); f.birds.push(b); }
  flocks.push(f); return f;
}
function fly(b, dt) {
  const f = b.f, K = KINDS[f.k];
  if (b.delay > 0) { b.delay -= dt; b.fa = damp(b.fa, .7, 8, dt); b.ws = damp(b.ws, 1, 9, dt); return; }      // a beat before it goes
  const tx = f.x + b.ox, tz = f.z + b.oz, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz) || 1e-3;
  const land = K.water ? water() : G.cell.hgt(tx, tz), cruise = Math.max(surf(b.x, b.z), surf(tx, tz)) + 7 + b.hOff;
  const ty = f.away || d > 16 ? cruise : land + (cruise - land) * Math.pow(d / 16, 1.4), spd = f.away ? K.speed : K.speed * clamp(d / 9, .22, 1);
  b.vx = damp(b.vx, dx / d * spd, 2.4, dt); b.vz = damp(b.vz, dz / d * spd, 2.4, dt); b.vy = damp(b.vy, clamp((ty - b.y) * 1.5, -4, 5), 3.2, dt);
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const gr = surf(b.x, b.z) + .2; if (b.y < gr) { b.y = gr; b.vy = Math.max(b.vy, 0); }
  const hs = Math.hypot(b.vx, b.vz); if (hs > .4) { const ny = Math.atan2(b.vx, b.vz); b.roll = damp(b.roll, clamp(-angDiff(b.yaw, ny) / Math.max(dt, 1e-3) * .25, -.6, .6), 4, dt); b.yaw = ny; }
  b.pitch = damp(b.pitch, clamp(Math.atan2(b.vy, Math.max(hs, 1.5)) * .8, -.5, .6), 6, dt);
  b.ph += dt * K.flap * (b.vy > .5 ? 1.25 : 1);
  if (b.vy > -.8 || hs < 4 || Math.sin(b.ph * .11) > .55) b.fa = .25 + Math.sin(b.ph) * .9; else b.fa = damp(b.fa, .12, 6, dt);      // beat climbing or slow; glide coming down
  b.ws = damp(b.ws, 1, 9, dt);
  if (!f.away && d < 1.3 && b.y - land < .6) { b.st = K.water ? 'swim' : 'ground'; b.y = land - (K.water ? .05 : 0); b.vx = b.vz = b.vy = 0; b.pitch = b.roll = 0; b.t = rnd(.4, 1.6); b.fa = .9; }
}
function ground(b, dt) {
  const f = b.f, c = G.cell; b.ws = damp(b.ws, .3, 12, dt); b.fa = damp(b.fa, -.28, 12, dt); b.roll = 0;
  if (b.hop > 0) { b.hop -= dt; const u = 1 - Math.max(0, b.hop) / .24; b.x += Math.sin(b.yaw) * dt * 1.2; b.z += Math.cos(b.yaw) * dt * 1.2; b.y = c.hgt(b.x, b.z) + Math.sin(u * Math.PI) * .13; }
  else b.y = c.hgt(b.x, b.z);
  if (b.peck > 0) b.peck -= dt; b.pitch = damp(b.pitch, b.peck > 0 ? -.75 : 0, 20, dt);
  b.t -= dt; if (b.t <= 0) { b.t = rnd(.45, 2.2); const r = Math.random(), hx = f.x + b.ox - b.x, hz = f.z + b.oz - b.z;
    if (Math.hypot(hx, hz) > 2.4) b.yaw = Math.atan2(hx, hz) + rnd(-.4, .4);      // do not wander off from the others
    if (r < .42) b.peck = .2; else if (r < .72) b.hop = .24; else b.yaw += rnd(-1.5, 1.5); }
}
function swim(b, dt) {
  const f = b.f; b.ws = damp(b.ws, .3, 12, dt); b.fa = damp(b.fa, -.2, 12, dt); b.roll = 0; b.ph += dt;
  const nx = b.x + Math.sin(b.yaw) * dt * .4, nz = b.z + Math.cos(b.yaw) * dt * .4; if (wet(nx, nz)) { b.x = nx; b.z = nz; } else b.yaw += Math.PI * .6;
  b.y = water() - .05 + Math.sin(b.ph * 2.1) * .015;
  if (b.peck > 0) b.peck -= dt; b.pitch = damp(b.pitch, b.peck > 0 ? -1.25 : 0, 7, dt);      // up-ending: head under, tail up
  b.t -= dt; if (b.t <= 0) { b.t = rnd(1, 3.5); const hx = f.x + b.ox - b.x, hz = f.z + b.oz - b.z;
    if (Math.hypot(hx, hz) > 4) b.yaw = Math.atan2(hx, hz); else b.yaw += rnd(-1.2, 1.2); if (!night() && Math.random() < .3) b.peck = rnd(.8, 1.6); }
}
function fall(b, dt) {
  b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.roll += dt * 9; b.pitch = damp(b.pitch, -1.2, 4, dt); b.fa = .9; b.ws = 1;
  const gr = surf(b.x, b.z); if (b.y <= gr) { b.y = gr; b.dead = true; downed(b); }
}
function downed(b) {      // what is left of it, where it came down (a duck in the water drifts to the nearest bank, or into the boat)
  const k = b.f.k, p = G.player; V.burst?.(b.x, b.y + .2, b.z, k === 'crow' ? [.2, .2, .24] : k === 'sparrow' ? [.55, .4, .27] : [.63, .56, .44], 8, 1.6);
  if (k === 'crow' && !S.world.flags.crowMarble) { S.world.flags.crowMarble = 1; dropItem('x_lostmarble', 1, b.x + .4, b.z + .3, true); X.toast?.('Something small comes down with it, and it shines.'); }      // crows take shiny things
  if (k === 'sparrow') return;
  const id = k === 'crow' ? 'x_crowfeather' : 'f_duck', n = k === 'crow' ? 1 + (Math.random() < .5 ? 1 : 0) : 1;
  if (dry(b.x, b.z)) { dropItem(id, n, b.x, b.z, true); return; }
  if (p.boat && Math.hypot(b.x - p.x, b.z - p.z) < 30) { R.addItem(id, n); X.toast?.('You fish it out of the water.', 'loot'); return; }
  const a = Math.atan2(p.x - b.x, p.z - b.z); for (let d = 1; d < 70; d++) { const x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d; if (dry(x, z)) { dropItem(id, n, x, z, true); return; } }
}
function hit(b, vx, vy, vz, how) {
  const f = b.f, flying = b.st === 'fly'; b.st = 'fall'; b.vx = vx * .06; b.vz = vz * .06; b.vy = Math.max(0, vy * .06) + 1;
  R.gain(how === 'arrow' ? 'archery' : 'sneak', flying ? 8 : 3); X.toast?.(flying ? 'On the wing.' : 'Got one.', 'skill', 'birdhit');
  S.stats.birds = (S.stats.birds || 0) + 1; startle(f, b.x, b.z);
}
function arrows(dt) {      // the player's arrows and bolts, tested along the stretch they flew this frame
  const p = G.player; for (const s of C.shots) { if (s.owner !== p || s.life <= 0) continue; const ax = s.x - s.vx * dt, ay = s.y - s.vy * dt, az = s.z - s.vz * dt, ux = s.x - ax, uy = s.y - ay, uz = s.z - az, L2 = ux * ux + uy * uy + uz * uz || 1e-6;
    for (const f of flocks) for (const b of f.birds) { if (b.dead || b.st === 'fall') continue; const by = b.y + .2 * KINDS[f.k].s, t = clamp(((b.x - ax) * ux + (by - ay) * uy + (b.z - az) * uz) / L2, 0, 1), dx = ax + ux * t - b.x, dy = ay + uy * t - by, dz = az + uz * t - b.z;
      if (dx * dx + dy * dy + dz * dz < .36) { hit(b, s.vx, s.vy, s.vz, 'arrow'); s.life = 0; return; } } }
}
function swings() {      // creep up close enough and a blade will do it
  const p = G.player, a = p.act; if (!a?.swing || a.bird) return; a.bird = 1;
  for (const f of flocks) for (const b of f.birds) { if (b.dead || b.st === 'fall' || b.st === 'fly') continue; const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (d < 2.3 && Math.abs(b.y - p.y) < 1.6 && (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / d > .3) { hit(b, dx, 2, dz, 'blade'); return; } }
}
export function startle(f, fx, fz) {
  if (f.away) return; const p = G.player, spot = night() ? null : findSpot(f.k, f.x, f.z, 30, 62, f.x - fx, f.z - fz);
  f.up = true; if (spot) { f.x = spot[0]; f.z = spot[1]; } else { f.away = true; const a = Math.atan2(f.x - fx, f.z - fz); f.x += Math.sin(a) * 220; f.z += Math.cos(a) * 220; }
  let near = false;
  for (const b of f.birds) { if (b.dead || b.st === 'fall') continue; if (Math.hypot(b.x - p.x, b.z - p.z) < 24) near = true;
    if (b.st !== 'fly') { b.st = 'fly'; b.delay = rnd(0, .3); b.vy = rnd(3.5, 5.5); const a = Math.atan2(b.x - fx, b.z - fz) + rnd(-.5, .5); b.vx = Math.sin(a) * 3; b.vz = Math.cos(a) * 3; }
    b.hOff = rnd(1, 5); b.ox = rnd(-2.6, 2.6); b.oz = rnd(-2.6, 2.6); }
  if (near) X.sfx?.('flap');
}
export function threat() {
  const p = G.player; if (p.dead) return 0; if (p.boat) return 10; if (p.sneak) return Math.max(1.5, 3.6 - R.sk('sneak') * .022);
  if (p.ride || p.glide || p.an.speed > 5.4) return 11; return p.an.speed > .3 ? 7 : 5;
}
function scare(f) {
  if (f.up || f.away) return; const p = G.player, r = threat(), lt = thingNow?.();
  for (const b of f.birds) { if (b.dead || b.st === 'fly' || b.st === 'fall') continue;
    if (Math.hypot(b.x - p.x, b.z - p.z) < r && Math.abs(b.y - p.y) < 8) return startle(f, p.x, p.z);
    for (const e of G.ents) { if (e === p || e.dead || e.far) continue; if (Math.hypot(b.x - e.x, b.z - e.z) < (e.t === 'mob' ? 4.5 : 2.6)) return startle(f, e.x, e.z); } }
  if (f.k === 'duck' && lt && lt.t > .6 && Math.hypot(f.x - lt.x, f.z - lt.z) < 70) startle(f, lt.x, lt.z);
}
function draw() {
  const cnt = { crow: 0, sparrow: 0, duck: 0 };
  for (const f of flocks) { const K = KINDS[f.k], ms = MESH[f.k];
    for (const b of f.birds) { if (b.dead) continue; const i = cnt[f.k]++; if (i >= K.cap) continue; const sc = K.s * b.sz;
      _e.set(-b.pitch, b.yaw, b.roll); _q.setFromEuler(_e); _p.set(b.x, b.y, b.z); _s.set(sc, sc, sc); _m.compose(_p, _q, _s); ms.body.setMatrixAt(i, _m);
      for (const [part, sg] of WINGS) { _e2.set(0, 0, sg * b.fa); _q2.setFromEuler(_e2); _p2.set(sg * HX, HY, 0); _s2.set(b.ws, 1, 1); _o.compose(_p2, _q2, _s2); _w.multiplyMatrices(_m, _o); ms[part].setMatrixAt(i, _w); } } }
  for (const k in MESH) { const n = Math.min(cnt[k], KINDS[k].cap); for (const part of PARTS) { const m = MESH[k][part]; m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = true; } }
}
function tick(dt) {
  const c = G.cell, p = G.player; if (!c || !p) return;
  if (c.id !== cellId) { cellId = c.id; flocks.length = 0; tSpawn = 2; }
  if (c.id !== 'vale') return;
  if (!MESH.crow) meshes(); for (const k in MESH) for (const part of PARTS) { const m = MESH[k][part]; if (m.parent !== c.group) c.group.add(m); }
  tSpawn -= dt; if (tSpawn <= 0) { tSpawn = rnd(4, 9); const want = night() ? 0 : rainNow() > .3 ? 1 : 3; if (flocks.filter(f => !f.away).length < want) spawnFlock(); }
  arrows(dt); swings();
  tCall -= dt; if (tCall <= 0) { tCall = rnd(2.5, 6); const near = flocks.filter(f => !f.away && Math.hypot(f.x - p.x, f.z - p.z) < 35); if (near.length) { const f = near[Math.floor(Math.random() * near.length)]; X.sfx?.(f.k === 'crow' ? 'caw' : f.k === 'duck' ? 'quack' : 'chirp'); } }
  for (let i = flocks.length - 1; i >= 0; i--) { const f = flocks[i]; f.tc -= dt; if (f.tc <= 0) { f.tc = .15; scare(f); }
    let flying = 0, far = true, gone = 0;
    for (const b of f.birds) { if (b.dead) { gone++; continue; } if (b.st === 'fly') { fly(b, dt); flying++; } else if (b.st === 'ground') ground(b, dt); else if (b.st === 'swim') swim(b, dt); else if (b.st === 'fall') fall(b, dt);
      if (Math.hypot(b.x - p.x, b.z - p.z) < (f.away ? 110 : 170)) far = false; }
    if (!flying && f.up && !f.away) f.up = false;
    if (gone) f.birds = f.birds.filter(b => !b.dead);
    if (far || !f.birds.length) flocks.splice(i, 1); }
  draw();
}
on('enter', () => { flocks.length = 0; tSpawn = 2; });
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.birdsInView = seen => { const out = []; for (const f of flocks) for (const b of f.birds) { if (b.dead) continue; const d = seen(b.x, b.y + .2, b.z, 45); if (d >= 0) { out.push([f.k, d]); break; } } return out; };
X.birdStrike = (x, y, z, r) => { for (const f of flocks) for (const b of f.birds) { if (b.dead || b.st === 'fall') continue; if (Math.hypot(b.x - x, b.z - z) < r && Math.abs(b.y + .2 - y) < .9) { hit(b, b.x - x, 1, b.z - z, 'arrow'); return true; } } return false; };
X.birdScare = (x, z, r) => { for (const f of flocks.slice()) if (Math.hypot(f.x - x, f.z - z) < r) startle(f, x, z); };
X.birdTest = { flocks, spawn: spawnFlock, startle, threat, spotOK, findSpot, draw, mesh: () => MESH };
