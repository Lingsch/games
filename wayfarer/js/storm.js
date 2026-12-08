// Wayfarer: thunder. Some rainy days are storms. While the rain is heavy, lightning every ten to thirty seconds: a white
// flash over everything, a bolt somewhere off across the Vale, and the thunder after it (sooner the nearer). Birds near
// it go up. Hold a metal blade out in it and the blade starts to hum; put it away or get indoors, or the next bolt is
// yours.
import * as THREE from './three.js';
import { G, S, X, hash2, dayOf, rnd } from './core.js';
import { U, SKY } from './toon.js';
import { GB } from './geo.js';
import { rainNow, env } from './world.js';
import { ITEMS } from './data.js';
import * as C from './combat.js';
import { V } from './vfx.js';

X.wetNow = rainNow;      // people.js asks, to send townsfolk indoors
export const stormDay = () => dayOf() >= 2 && hash2(dayOf(), 41, 7) < .45;
export const storming = () => G.cell?.outdoor && stormDay() && rainNow() > .6;
let tNext = 6, flashT = -1, bolt = null, boltT = 0, hum = 0, humCd = 30, sparkT = 0, hold = false;      // hold: a test stops the clock on the bolt and the flash
const later = [], WHITE = new THREE.Color(1, 1, 1), PALE = new THREE.Color(.82, .86, 1);
const boltMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false }), glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: .32, depthWrite: false });
let wash = null, washTo = 0;
function washAt(k) { if (!wash) { wash = document.createElement('div'); wash.style.cssText = 'position:fixed;inset:0;background:#eef2ff;opacity:0;pointer-events:none;z-index:4'; document.body.appendChild(wash); } wash.style.opacity = (k * .55).toFixed(3); clearTimeout(washTo); if (k > 0) washTo = setTimeout(() => { wash.style.opacity = 0; }, 500); }
const metal = () => /_(iron|steel|silver|kiln|rusty|lamp)$/.test(S.eq.weapon || '') && ITEMS[S.eq.weapon]?.wtype !== 'bow';
function makeBolt(x, z) {
  const c = G.cell, gy = c.hgt(x, z), gb = new GB(), gl = new GB(); let px = x + rnd(-14, 14), py = gy + 150, pz = z + rnd(-14, 14);
  for (let i = 1; i <= 11; i++) { const k = i / 11, nx = i === 11 ? x : x + rnd(-15, 15) * (1 - k * .7), ny = gy + 150 * (1 - k), nz = i === 11 ? z : z + rnd(-15, 15) * (1 - k * .7);
    const dx = nx - px, dy = ny - py, dz = nz - pz, L = Math.hypot(dx, dy, dz), w = 1.9 - k * .9;
    gb.box(w, L, w, { p: [(px + nx) / 2, (py + ny) / 2, (pz + nz) / 2], r: [Math.acos(clampU(dy / L)), Math.atan2(dx, dz), 0], col: 0xf2f4ff }); gl.box(w * 4, L + 2, w * 4, { p: [(px + nx) / 2, (py + ny) / 2, (pz + nz) / 2], r: [Math.acos(clampU(dy / L)), Math.atan2(dx, dz), 0], col: 0xa8bcff });
    if (i === 5 || i === 8) { const bx = nx + rnd(-12, 12), by = ny - rnd(8, 18), bz = nz + rnd(-12, 12), ex = bx - nx, ey = by - ny, ez = bz - nz, l2 = Math.hypot(ex, ey, ez); gb.box(.8, l2, .8, { p: [(nx + bx) / 2, (ny + by) / 2, (nz + bz) / 2], r: [Math.acos(clampU(ey / l2)), Math.atan2(ex, ez), 0], col: 0xc8d4ff }); }      // a fork
    px = nx; py = ny; pz = nz; }
  const m = gb.mesh(boltMat), g = gl.mesh(glowMat); m.frustumCulled = g.frustumCulled = false; m.renderOrder = 6; g.renderOrder = 5; m.add(g); return m;
}
const clampU = v => Math.max(-1, Math.min(1, v));
export function strike(x, z, onPlayer) {
  const c = G.cell, p = G.player; if (bolt) { bolt.parent?.remove(bolt); bolt.geometry.dispose(); bolt.children[0]?.geometry.dispose(); }
  bolt = makeBolt(x, z); c.group.add(bolt); boltT = .32; flashT = 0;
  const d = Math.hypot(x - p.x, z - p.z); later.push({ t: onPlayer ? 0 : Math.min(2.6, d / 340 * 3), fn: () => X.sfx?.('thunder') });
  if (d < 70) { G.shake = Math.max(G.shake || 0, .25 * (1 - d / 70)); V.burst?.(x, c.hgt(x, z) + .3, z, [.85, .9, 1], 16, 7); }
  X.birdScare?.(x, z, 90);
  if (onPlayer) { V.burst?.(p.x, p.y + 1, p.z, [.85, .9, 1], 22, 8); C.damage(null, p, 24 + p.hp * .1, { el: 'storm', kb: 1.2 }); X.toast?.('The sky finds your blade.', 'warn'); S.stats.struck = (S.stats.struck || 0) + 1; }
  return bolt;
}
function flash() {      // a double flicker: bright, dim, bright, gone
  const t = flashT, k = t < .07 ? 1 : t < .13 ? .25 : t < .22 ? .85 : Math.max(0, 1 - (t - .22) / .16); washAt(k); if (k <= 0) return;
  SKY.uTop.value.lerp(PALE, k * .65); SKY.uMid.value.lerp(PALE, k * .65); SKY.uBot.value.lerp(WHITE, k * .55); U.uFogCol.value.lerp(PALE, k * .55);
  U.uSunCol.value.lerp(WHITE, k * .7); U.uShade.value.lerp(PALE, k * .65); for (const m of env.cmat || []) m.color.lerp(WHITE, k * .7);
}
function tick(dt) {
  for (let i = later.length - 1; i >= 0; i--) { later[i].t -= dt; if (later[i].t <= 0) { later[i].fn(); later.splice(i, 1); } }
  if (bolt) { if (!hold) boltT -= dt; bolt.visible = boltT > 0 && (boltT > .2 || boltT % .08 > .04); if (boltT <= -.1) { bolt.parent?.remove(bolt); bolt.geometry.dispose(); bolt.children[0]?.geometry.dispose(); bolt = null; } }
  { const dk = G.cell?.outdoor && stormDay() ? rainNow() : 0; if (dk > 0) { const m = 1 - dk * .3; SKY.uTop.value.multiplyScalar(m); SKY.uMid.value.multiplyScalar(m); SKY.uBot.value.multiplyScalar(1 - dk * .22); U.uFogCol.value.multiplyScalar(1 - dk * .2); U.uSunCol.value.multiplyScalar(1 - dk * .15); for (const c of env.cmat || []) c.color.multiplyScalar(1 - dk * .3); } }      // a storm sky is darker than a rainy one
  if (flashT >= 0) { if (!hold) flashT += dt; flash(); if (flashT > .5) flashT = -1; }
  const p = G.player; if (!p || p.dead) return;
  if (!storming()) { if (hum) { hum = 0; } return; }
  tNext -= dt; if (tNext <= 0) { tNext = rnd(10, 30); const a = rnd(0, Math.PI * 2), d = rnd(60, 260); strike(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d); }
  // a metal blade held out in it
  if (!hum) { humCd -= dt; if (humCd <= 0 && metal()) { hum = 3.5; X.toast?.('Your blade hums. The hair on your arms stands up.', 'warn'); X.sfx?.('spark'); } }
  else { hum -= dt; sparkT -= dt; if (sparkT <= 0) { sparkT = .12; V.magic?.(p.x + Math.sin(p.yaw + 1.2) * .4, p.y + 1.1, p.z + Math.cos(p.yaw + 1.2) * .4, [.75, .85, 1], 2, .25); }
    if (!metal()) { hum = 0; humCd = rnd(40, 80); X.toast?.('The humming stops.'); }
    else if (hum <= 0) { hum = 0; humCd = rnd(40, 80); strike(p.x, p.z, true); } }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.stormTest = { stormDay, storming, strike, state: () => ({ hum, humCd, tNext, bolt: !!bolt, flashT }), setHum: v => { humCd = v; }, hold: v => { hold = v; } };
