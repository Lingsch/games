// Wayfarer: the Crow-Seed. Granny Wenlow sells it: a pinch of seed for the crown of your head. Use it out of doors in
// daylight and a crow comes down and sits on you, and then for a minute you see what it sees and it goes where you
// steer. It flies on by itself: the stick (or A and D) turns it, and jump flaps it higher; left alone it sinks.
// Places it passes over go on your map. It leaves when the minute is up, when it comes down, when it is further
// than it likes from you (250 m), or if you are hit. You stand very still meanwhile.
import * as THREE from './three.js';
import { G, S, X, clamp, damp, angDiff, hourOf, emit } from './core.js';
import { M } from './toon.js';
import { bodyGeo, wingGeo } from './birds.js';
import * as R from './rules.js';
import { close } from './ui.js';

const PLACES = ['halwick', 'hollin', 'graveyard', 'mill', 'tower', 'raid', 'ossuary', 'folly', 'dock', 'stones', 'varr', 'grael', 'sallow', 'shrine', 'wolfden', 'hollowoak', 'mines', 'islet', 'beastgraves'];
const HX = .075, HY = .21, LIFE = 60, FAR = 250, SPD = 10;
let F = null, mesh = null, scanT = 0;

function build() {
  if (mesh) return mesh; mesh = new THREE.Group(); mesh.add(new THREE.Mesh(bodyGeo('crow'), M.char));
  mesh.wl = new THREE.Mesh(wingGeo('crow', 1), M.char); mesh.wl.position.set(HX, HY, 0); mesh.wr = new THREE.Mesh(wingGeo('crow', -1), M.char); mesh.wr.position.set(-HX, HY, 0);
  mesh.add(mesh.wl, mesh.wr); mesh.scale.setScalar(2.2); return mesh;
}
X.crowSeed = () => {
  const p = G.player, c = G.cell, h = hourOf(); if (G.menu) close(); if (F) return true;
  if (!c?.outdoor) { X.toast?.('Indoors, the crows are not interested.', 'warn'); return false; }
  if (h < 6 || h > 19.5) { X.toast?.('The crows have gone to roost. Try in the morning.', 'warn'); return false; }
  if ((X.wetNow?.() || 0) > .6) { X.toast?.('No crow is flying in this.', 'warn'); return false; }
  if (p.ride || p.boat || p.swim || p.glide || p.barrel || !p.grounded || G.threat) { X.toast?.('Stand still somewhere quiet first.', 'warn'); return false; }
  if (!R.removeItem('x_crowseed', 1)) return false;
  F = { x: p.x, y: p.y + 2.4, z: p.z, yaw: p.yaw, vy: 2.5, t: 0, fa: 0, ph: 0, hp0: p.hp, cam: { yaw: G.camYaw, pitch: G.camPitch, dist: G.camDist }, mx: 0, flap: false, found: [] };
  G.crow = F; const m = build(); m.position.set(F.x, F.y, F.z); c.group.add(m);
  X.sfx?.('caw'); X.toast?.('A crow comes down, sits on your head, and looks at the world for you.'); return true;
};
function end(msg) {
  if (!F) return; const f = F; F = null; G.crow = null; if (mesh?.parent) mesh.parent.remove(mesh);
  G.camYaw = f.cam.yaw; G.camPitch = f.cam.pitch; G.camDist = f.cam.dist; S.stats.crowT = (S.stats.crowT || 0) + f.t;
  if (msg) X.toast?.(msg); window.__crow = { t: +f.t.toFixed(1), found: f.found, msg };
}
function tick(dt) {
  if (!F) return; const p = G.player, c = G.cell;
  if (!c?.outdoor || p.dead || p.hp < F.hp0 - .5) return end('Something hits you, and the crow is off.');
  F.t += dt; F.yaw -= clamp(F.mx || 0, -1, 1) * 1.9 * dt;
  if (F.flap) { F.flap = false; F.vy = Math.min(5.5, F.vy + 4.2); F.ph = 0; X.sfx?.('flap'); }
  F.vy = damp(F.vy, -1.3, 1.6, dt);
  F.x += Math.sin(F.yaw) * SPD * dt; F.z += Math.cos(F.yaw) * SPD * dt; F.y = Math.min(c.hgt(F.x, F.z) + 70, F.y + F.vy * dt);
  const g = c.hgt(F.x, F.z);
  if (c.water != null && g < c.water && F.y < c.water + .4) return end('The crow will not go in the water, and neither will it take you.');
  if (F.y < g + .5) return end('The crow lands, has a look at you from over there, and goes.');
  if (Math.hypot(F.x - p.x, F.z - p.z) > FAR) return end('That is as far as it goes for a pinch of seed. The crow turns for home.');
  if (F.t > LIFE) return end('The crow has had its seed and its fly. It is off.');
  F.ph += dt; F.fa = F.ph < .5 ? Math.sin(F.t * 22) * .9 : damp(F.fa, .12, 6, dt);      // it beats its wings after a flap and glides between
  mesh.position.set(F.x, F.y, F.z); mesh.rotation.set(-F.vy * .06, F.yaw, -clamp(F.mx || 0, -1, 1) * .5, 'YXZ'); mesh.wl.rotation.z = F.fa; mesh.wr.rotation.z = -F.fa;
  G.camYaw += angDiff(G.camYaw, F.yaw + Math.PI) * (1 - Math.exp(-3 * dt)); G.camPitch = damp(G.camPitch, .22, 3, dt); G.camDist = damp(G.camDist, 5.2, 3, dt);
  if ((scanT -= dt) <= 0) { scanT = .25;      // places it passes over go on the map
    for (const k of PLACES) { if (S.world.found[k]) continue; const s = c.spots[k] || (k === 'halwick' ? { x: 0, z: 0 } : null);
      if (s && Math.hypot(s.x - F.x, s.z - F.z) < (k === 'halwick' ? 70 : 48)) { S.world.found[k] = 1; F.found.push(k); emit('found', k); X.found?.(k); } } }
}
X.camAt = () => F ? { x: F.x, y: F.y + .4, z: F.z } : null;
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.crowTest = { state: () => F && { x: F.x, y: F.y, z: F.z, t: F.t, yaw: F.yaw, found: F.found.slice() }, end, F: () => F };
