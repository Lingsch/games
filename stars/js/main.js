// Boot, the frame loop, the over-the-shoulder camera, hero movement and drawing every character.
import * as THREE from './three.js';
import { S, clamp, wrapA, rnd, X } from './core.js';
import * as R from './render.js';
import * as Game from './game.js';
import * as Cb from './combat.js';
import { CLASSES } from './data.js';
import * as UI from './ui.js';
import { hgt, collide, world, generateWorld, wallHit, addLamp } from './world.js';
import { MOBS } from './data.js';
import { updateWater } from './zones.js';
import * as Sea from './sea.js';
import * as Look from '../look/look.js';
import * as Actors from '../look/actors.js';
import * as Props from '../look/props.js';
import * as Cover from '../look/cover.js';
import { level, watch } from './settings.js';
// Build 6: the bigger coast, professions, reputation and mounts, guilds and the market, more Vale
import './coast6.js';
import './coastq.js';
import './prof6.js';
import * as Rep from './rep6.js';
import * as Social from './social6.js';
import * as Vale6 from './vale6.js';
// Build 7: the blighted wastes, the raid, soulbound weapons, heroics and deeds
import './wastes7.js';
import './wastesq.js';
import * as Raid from './raid7.js';
import './soul7.js';
import './spell8.js';
import * as P8 from './party8.js';
import './heroic7.js';
import './ach7.js';
// Stars Beneath: the space-opera skin, Dustfall, its people, and the ship
import './stars.js';
import './moon1.js';
import './moonq.js';
import './models3.js';
import * as Ship from './ship1.js';
import './sunder3.js';
import './light4.js';
import './fort4.js';
import './city4.js';
import './aliens5.js';
import './dark5.js';
import './cinder5.js';
import './hollow5.js';
import './systems6.js';
import './front6.js';
import * as Flight from './flight2.js';
import './board6.js';
import './more6.js';
import './drones6.js';
import './heal7.js';
import './build8.js';
import './shoal12.js';
import './jobs9.js';
import './qol10.js';
import './early11.js';
import './rivals11.js';
import './gates12.js';
import './herd13.js';
import './fx13.js';
import './dress13.js';
import './people13.js';
import './lands13.js';
import './abil14.js';
import './skerry14.js';
import './tide14.js';
import './thole14.js';
import './night14.js';
import './raids14.js';
import './ladder14.js';
import './next14.js';
import './mounts14.js';

UI.init();
window.__G = { S, Game, Cb, UI, Sea, world, Rep, Social, X, Vale6, Raid, P8, Ship, Flight, R, Look, Actors }; // a handle for testing from the console
generateWorld(7, 'moon');         // a backdrop for the title screen
UI.showTitle();
document.getElementById('load').remove();

// ---------- light, sky and ground: told about each world as it is built (../look/look.js) ----------
R.ground.h = hgt; Look.G.ents = S.ents;
const INSIDE = { ship: 1, halfway: 1, board: 1 }; let stamp = -1;
function enterWorld() {
  stamp = world.stamp; const z = world.zone, own = X.land?.[z] || null, land = own?.land || (Look.WORLDS[z] ? z : INSIDE[z] ? 'ship' : world.cave ? 'cave' : 'moon');
  const c = world.cave, spec = typeof own?.spec === 'function' ? own.spec() : own?.spec || null;
  Look.enter({ zone: z, land, spec, fog: c && !INSIDE[z] && !own ? c.fog : null, group: R.worldGroup, hgt, walls: world.walls, gcol: world.groundCol ? (x, z2, out) => out.copy(world.groundCol(x, z2)) : null });
  Look.lamps(world.lamps || (world.lamps = [])); Actors.clear(); Props.build(world.scenery, R.worldGroup, world.lamps, addLamp);
  Cover.enter(own?.cover || land, R.worldGroup, { hgt, mask: world.gmask, water: world.water, blocks: Props.stands }, own?.coverSpec);
}

// ---------- the hero ----------
let follow = null;
function moveHero(dt, inp) {
  const h = S.hero; if (!h || h.dead) { if (h) h.moving = 0; return; }
  const fx = Math.sin(S.camYaw), fz = Math.cos(S.camYaw), rx = -Math.cos(S.camYaw), rz = Math.sin(S.camYaw);
  let vx = fx * -inp.mz + rx * inp.mx, vz = fz * -inp.mz + rz * inp.mx;
  const l = Math.hypot(vx, vz);
  if (h.onBoat === 'row') { Sea.steerBoat(vx, vz, l, dt); return; }
  if (h.onBoat) { h.moving = 0; return; }
  if (l > .12 && Sea.sea.fish) Sea.stopFish('You stop fishing.');
  if (l > .12 && !Cb.rooted(h) && !Cb.ccd(h)) {
    vx /= Math.max(1, l); vz /= Math.max(1, l);
    if (h.casting && h.casting.t > .05) Cb.interruptCast(h); else if (h.casting) h.casting = null;
    h.sit = false;
    const sp = h.spd * Cb.spdOf(h) * Math.min(1, l * 1.2) * (S.ui.walkBack && inp.mz > .5 ? .6 : 1);
    h.x += vx * sp * dt; h.z += vz * sp * dt; collide(h, h.r);
    h.yaw += wrapA(Math.atan2(vx, vz) - h.yaw) * Math.min(1, dt * 12);
    h.moving = Math.min(1, h.moving + dt * 8);
    // the camera drifts back behind you when you run forward
    if (S.time - UI.input.lastDragT > 1.2 && inp.mz < -.4) S.camYaw += wrapA(h.yaw - S.camYaw) * Math.min(1, dt * 1.6);
  } else if (!h.casting && !Cb.rooted(h) && !Cb.ccd(h) && (follow = Game.autoFollowPoint()) && Math.hypot(follow.x - h.x, follow.z - h.z) > .05) {
    const dx = follow.x - h.x, dz = follow.z - h.z, d = Math.hypot(dx, dz), sp = Math.min(h.spd * Cb.spdOf(h), d / dt);
    h.sit = false;
    h.x += dx / d * sp * dt; h.z += dz / d * sp * dt; collide(h, h.r);
    h.yaw += wrapA(Math.atan2(dx, dz) - h.yaw) * Math.min(1, dt * 10);
    h.moving = Math.min(1, h.moving + dt * 8);
    if (S.time - UI.input.lastDragT > 2) S.camYaw += wrapA(h.yaw - S.camYaw) * Math.min(1, dt * .5);
  } else {
    h.moving = Math.max(0, h.moving - dt * 8);
    const t = S.target;
    if (t && !t.dead && Cb.isEnemy(h, t) && (h.autoOn || h.casting)) h.yaw += wrapA(Math.atan2(t.x - h.x, t.z - h.z) - h.yaw) * Math.min(1, dt * 10);
    else if (h.casting?.tgt && h.casting.tgt !== h) h.yaw += wrapA(Math.atan2(h.casting.tgt.x - h.x, h.casting.tgt.z - h.z) - h.yaw) * Math.min(1, dt * 10);
  }
}
let lastHp = 0, camK = 1;
function camera(dt) {
  const h = S.hero;
  const fx = Math.sin(S.camYaw), fz = Math.cos(S.camYaw), rx = -Math.cos(S.camYaw), rz = Math.sin(S.camYaw);
  const dd = S.camDist, cp = Math.cos(S.camPitch), sp = Math.sin(S.camPitch), sh = .55;
  const tx = h.x + rx * sh, ty = h.y + 1.7, tz = h.z + rz * sh;
  // pull the camera in when a wall is between it and you
  const k0 = wallHit(tx, tz, tx - fx * dd * cp, tz - fz * dd * cp);
  camK += (k0 - camK) * Math.min(1, dt * (k0 < camK ? 14 : 3));
  // walls here are low: rise over them rather than pressing into your back
  const de = Math.max(Math.min(dd, 5), dd * camK);
  let cx = tx - fx * de * cp, cy = ty + de * sp + (1 - camK) * 4.5, cz = tz - fz * de * cp;
  cy = Math.max(cy, hgt(cx, cz) + .6, world.water !== null ? world.water + .4 : -99);
  // a gentle shake when you're hit hard
  if (h.hp < lastHp - h.maxHp * .08) { S.shake = .25; UI.hurtFlash(); }
  lastHp = h.hp;
  const k = S.shake || 0; S.shake = Math.max(0, k - dt);
  R.cam.position.set(cx + rnd(-k, k) * .3, cy + rnd(-k, k) * .3, cz);
  R.cam.lookAt(tx + fx * 2, ty + .2 - S.camPitch * .8, tz + fz * 2);
}

// ---------- story scenes ----------
const scFrom = new THREE.Vector3(), scLook = new THREE.Vector3(), scLookNow = new THREE.Vector3();
let scKey = '';
function sceneCam(dt) {
  const sc = S.scene, sh = sc.shots[sc.i], sp = sh && world.spots[sh.spot];
  if (!sp) { Game.endScene(); return; }
  const by = hgt(sp.x, sp.z);
  scFrom.set(sp.x + sh.from[0], by + sh.from[1], sp.z + sh.from[2]); scLook.set(sp.x + sh.look[0], by + sh.look[1], sp.z + sh.look[2]);
  const key = sc.id + sc.i, cut = scKey === '' || Math.abs(R.cam.position.distanceTo(scFrom)) > 60;
  if (key !== scKey && cut) { R.cam.position.copy(scFrom); scLookNow.copy(scLook); }
  scKey = key;
  const k = Math.min(1, dt * 1.6);
  R.cam.position.lerp(scFrom, k); scLookNow.lerp(scLook, k);
  R.cam.lookAt(scLookNow);
}
// ---------- drawing ----------
const o3 = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
let drawDt = 1 / 60;
function draw() {
  for (const k in R.kinds) R.kinds[k].n = R.kinds[k].nf = 0;
  const LG_NEAR = Look.G.touch ? 12 : (Look.G.quality ?? 1) < 1 ? 13 : 20;
  let ns = 0, na = 0; const camP = R.cam.position, blob = Look.LX.blobK ?? 1;
  Look.G.ents = S.ents; Look.G.player = S.hero; Look.G.gameTime = S.time; Look.G.gameTarget = S.target; Actors.begin(R.uTime.value, drawDt, R.cam);
  for (const e of S.ents) {
    if (e.remove) { if (e.model) Actors.drop(e); continue; }
    // druids in animal form wear the animal
    const kk = e.buffs.length && e.cls === 'druid' ? (e.buffs.some(b => b.id === 'bear') ? 'bear' : e.buffs.some(b => b.id === 'cat') ? 'wolf' : e.kind) : e.kind;
    const ddx = e.x - camP.x, ddz = e.z - camP.z;
    if (ddx * ddx + ddz * ddz > 150 * 150) continue;
    let y = e.y, rotX = 0;
    if (e.mob) { const M = MOBS[e.mob]; if (M.fly && !e.dead) y += M.fly + Math.sin(R.uTime.value * 3 + e.id) * .15; }
    if (e.isHero || e.rx === undefined || Math.abs(e.x - e.rx) + Math.abs(e.z - e.rz) > 4) { e.rx = e.x; e.rz = e.z; e.ryaw = e.yaw; }
    else { const k = Math.min(1, drawDt * 14); e.rx += (e.x - e.rx) * k; e.rz += (e.z - e.rz) * k; e.ryaw += wrapA(e.yaw - e.ryaw) * Math.min(1, drawDt * 12); }
    if (ns < 400 && !e.dead && ddx * ddx + ddz * ddz < 5000) { o3.position.set(e.rx, e.y + .05, e.rz); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1.25 * (e.scale || 1) * blob); o3.updateMatrix(); R.shadows.setMatrixAt(ns++, o3.matrix); }
    if (Actors.draw(e, kk, e.rx, y, e.rz, e.ryaw)) continue;
    const K = R.kindOf(kk); if (!K || !K.live && K.n >= 160) continue;
    if (e.dead && !e.corpse) { const f = Math.min(1, (S.time - e.deadT) * 3); rotX = -Math.PI / 2 * f; y += .2 * f; }
    o3.position.set(e.rx, y, e.rz); o3.rotation.set(rotX, e.ryaw, 0, 'YXZ'); o3.scale.setScalar(e.scale || 1); o3.updateMatrix();
    const a = e.anim; if (K.live) { if (!K.ready) continue; const d2 = ddx * ddx + ddz * ddz, sz = K.reach * (e.scale || 1), far = d2 > (LG_NEAR + sz * 5) ** 2 || K.n >= 48; if (far) { if (K.nf >= 112) continue; const i = K.nf++; K.far.setMatrixAt(i, o3.matrix); K.animF.setXYZW(i, a.ph, e.dead ? 0 : a.mv, e.dead ? 0 : a.atk, a.flash); } else { const i = K.n++; K.mesh.setMatrixAt(i, o3.matrix); K.anim.setXYZW(i, a.ph, e.dead ? 0 : a.mv, e.dead ? 0 : a.atk, a.flash); } continue; }
    const i = K.n++; K.mesh.setMatrixAt(i, o3.matrix);
    K.anim.setXYZW(i, a.ph, e.dead ? 0 : a.mv, a.atk, a.flash);
  }
  Actors.end();
  for (const k in R.kinds) { const K = R.kinds[k]; if (!K.mesh) continue; K.mesh.count = K.n; if (K.n) { K.mesh.instanceMatrix.needsUpdate = true; K.anim.needsUpdate = true; } if (K.far) { K.far.count = K.nf; if (K.nf) { K.far.instanceMatrix.needsUpdate = true; K.animF.needsUpdate = true; } } }
  R.shadows.count = ns; R.shadows.instanceMatrix.needsUpdate = true;
  if (!X.fx?.shot) for (const p of Cb.projectiles) if (p.kind === 'arrow' && na < 200 && p.dx !== undefined) {
    o3.position.set(p.x, p.y, p.z); tmpV.set(p.dx, p.dy, p.dz); tmpQ.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmpV); o3.quaternion.copy(tmpQ); o3.scale.setScalar(1); o3.updateMatrix(); R.arrows.setMatrixAt(na++, o3.matrix); o3.rotation.set(0, 0, 0);
  }
  R.arrows.count = na; R.arrows.instanceMatrix.needsUpdate = true;
  // the target ring, and boss telegraphs on the ground
  const t = S.target;
  if (t && !t.remove) { R.selRing.visible = true; R.selRing.position.set(t.rx ?? t.x, hgt(t.x, t.z) + .07, t.rz ?? t.z); R.selRing.scale.setScalar(Math.max(.9, (t.r || .5) * 2.2)); R.selRing.material.color.set(Cb.isEnemy(S.hero, t) ? '#ff4a3a' : t.team === 'npc' ? '#ffd34d' : '#5fd35a'); }
  else R.selRing.visible = false;
  R.layRing(); R.clearTelegraphs();
  for (const g of S.dangers) {
    const m = R.telegraph(g.kind, g.x, hgt(g.x, g.z), g.z, g.r, g.yaw || 0, g.w || .6, g.col || '#ff3a1a');
    m.material.uniforms.op.value = g.tele ? .30 + .22 * Math.abs(Math.sin(R.uTime.value * 6)) : .42;
    if (g.pool && Math.random() < .3) R.magic.emit(g.x + rnd(-g.r, g.r) * .7, hgt(g.x, g.z) + .2, g.z + rnd(-g.r, g.r) * .7, 0, 1.2, 0, .8, .6, .5, 1, .2);
  }
}

let trial = null; const trialAt = () => { const P = world.places?.[0] || { x: 0, z: 0 }; return { x: P.x - 6, z: P.z + 9, yaw: .55 }; };
// ---------- the loop ----------
let last = performance.now(), fN = 0, fT = last;
function loop() {
  requestAnimationFrame(loop);
  const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  R.uTime.value = now / 1000; if (stamp !== world.stamp) enterWorld();
  if (trial && S.running) { trial = null; R.cam.clearViewOffset(); }
  if (S.running && S.hero && S.scene) {
    // a story scene: the world holds still while the camera tells it
    sceneCam(dt); Look.light(S.time);
  } else if (S.running && S.hero && Flight.on()) {
    Flight.frame(dt, UI.pollInput());   // Build 2: at the helm, the ship's own world takes over
  } else if (S.running && S.hero) {
    scKey = '';
    const inp = UI.pollInput();
    moveHero(dt, inp);
    Game.tick(dt);
    camera(dt);
    for (const f of X.light) f(dt); Look.leaveSpace(); Look.light(S.time);
    if (world.water !== null) updateWater(now / 1000);
  } else {
    const t = now / 1000, q = X.trial, D = trialAt();
    if (q) { // a new captain stands on the pad to be looked at
      if (!trial || !S.ents.includes(trial)) { trial = Cb.makeHuman(q.cls, 1, { name: ' ', pal: 0, x: D.x, z: D.z }); trial.team = 'npc'; trial.anim.mv = 0; }
      trial.trial = q; trial.cls = q.cls; trial.kind = CLASSES[q.cls].models[0]; trial.x = D.x; trial.z = D.z; trial.y = hgt(D.x, D.z); trial.yaw = trial.ryaw = D.yaw + Math.sin(t * .35) * .5; trial.rx = D.x; trial.rz = D.z;
      const W = innerWidth, H = innerHeight, wide = W / H > 1.33, a = D.yaw, tall = { thuun: 1.3, grael: 1.2, droid: .95, ulmari: .92 }[q.race] || 1.06, d = (wide ? 3.7 : 5.4) * tall, y = trial.y + .86 * tall;
      R.cam.position.set(D.x + Math.sin(a) * d, y + .35, D.z + Math.cos(a) * d); R.cam.lookAt(D.x, y, D.z); R.cam.setViewOffset(W, H, wide ? W * .24 : 0, wide ? 0 : H * .27, W, H); Look.light(150);
    } else { if (trial) { trial.remove = true; R.cam.clearViewOffset(); Actors.drop(trial); const i = S.ents.indexOf(trial); if (i >= 0) S.ents.splice(i, 1); trial = null; }
      R.cam.position.set(Math.cos(t * .04) * 60, 22, Math.sin(t * .04) * 60); R.cam.lookAt(0, 6, 0); Look.light(t * 6); }
  }
  { const p = S.running && S.hero ? S.hero : R.cam.position; Props.tick(p.x, p.z); if (Props.settled()) Cover.tick(p.x, p.z); }
  drawDt = dt; if (!(S.running && Flight.on())) draw();
  R.magic.update(dt); R.dust.update(dt);
  { const p = Flight.on() && Flight.at() || (S.running && S.hero ? S.hero : R.cam.position); Look.pickLamps(p.x, p.y, p.z, X.fx?.lights?.(p) || []); X.fx?.frame?.(dt); X.airTick?.(dt); }
  { const h = S.running && !S.scene && !Flight.on() && S.hero; if (h) Look.see(h.rx ?? h.x, h.y + 1.1, h.rz ?? h.z, 1.15); else Look.see(0, 0, 0, 0); }      // whatever stands between you and the lens opens up
  Look.present(R.renderer, R.scene, R.cam, now / 1000, level() === 'low');
  UI.update(dt);
  fN++; if (now - fT > 500) { S.fps = Math.round(fN * 1000 / (now - fT)); if (S.running && !S.scene) { const q = watch(S.fps, (now - fT) / 1000); if (q) UI.toast?.(`Graphics set to ${q} to keep things smooth. Change it in Settings.`); } fN = 0; fT = now; }
}
loop();
