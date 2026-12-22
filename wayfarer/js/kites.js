// Wayfarer: kites over Halwick on Fair Day. Pip flies one (when he is about the square), and two more are staked to the
// fair's posts. They ride the wind, which is the same wind the grass leans to, and bob about on it.
import * as THREE from './three.js';
import { G, S, X, WIND, hourOf } from './core.js';
import { M } from './toon.js';
import { GB } from './geo.js';
import { fairDay } from './life.js';
import { propMesh } from './propart.js';

const KITES = [{ who: 'pip', col: [0xd0402e, 0xf0c030], len: 16 }, { at: [-9, 7], col: [0x3a6ac8, 0xf4f0e4], len: 19 }, { at: [8, -9], col: [0x3a9a5a, 0xf08a30], len: 17 }];
let made = false; const SEG = 10, _p = new THREE.Vector3();
function kiteMesh(c0, c1) {
  const hd = propMesh('g_kite', M.char, { t: [c0, c1] }); if (hd) return hd;
  const gb = new GB();
  gb.box(.62, .62, .025, { p: [0, 0, 0], r: [0, 0, Math.PI / 4], col: c0 }); gb.box(.31, .31, .03, { p: [0, .22, 0], r: [0, 0, Math.PI / 4], col: c1 }); gb.box(.31, .31, .03, { p: [0, -.22, 0], r: [0, 0, Math.PI / 4], col: c1 });      // a diamond, quartered
  gb.box(.03, .9, .04, { p: [0, 0, -.03], col: 0x7a5a36 }); gb.box(.9, .03, .04, { p: [0, .1, -.03], col: 0x7a5a36 });
  for (let i = 0; i < 5; i++) gb.box(.16, .05, .03, { p: [Math.sin(i * 1.3) * .08, -.55 - i * .24, 0], r: [0, 0, i % 2 ? .5 : -.5], col: i % 2 ? c1 : c0 });      // the tail
  return gb.mesh(M.char);
}
function make(c) {
  made = true;
  for (const k of KITES) { k.mesh = kiteMesh(k.col[0], k.col[1]); k.mesh.scale.setScalar(1.6); k.mesh.visible = false; c.group.add(k.mesh); k.ph = Math.random() * 6;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3)); k.line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xf4f0e4, transparent: true, opacity: .8 })); k.line.frustumCulled = false; k.line.visible = false; c.group.add(k.line); }
}
function tick(dt) {
  const WY = WIND.yaw, WX = WIND.x, WZ = WIND.z;      // where the wind goes
  const c = G.cell; if (!c || c.id !== 'vale') return; if (!made) make(c);
  const h = hourOf(), on = fairDay() && h >= 9 && h < 18 && !((X.wetNow?.() || 0) > .3), t = G.time;
  for (const k of KITES) {
    let ax, ay, az;
    if (k.who) { const e = on && G.ents.find(e => e.key === k.who && !e.dead); if (!e || Math.hypot(e.x, e.z) > 45) { k.mesh.visible = k.line.visible = false; continue; } ax = e.x + Math.sin(e.yaw) * .3; ay = e.y + (e.model?.height || 1.1) * .75; az = e.z + Math.cos(e.yaw) * .3; }
    else { if (!on) { k.mesh.visible = k.line.visible = false; continue; } ax = k.at[0]; az = k.at[1]; ay = c.hgt(ax, az) + 1; }
    const sw = Math.sin(t * .7 + k.ph) * 2.2, bob = Math.sin(t * 1.1 + k.ph * 2) * 1.1, L = k.len;
    const kx = ax + WX * L * .85 + WZ * sw, ky = ay + L * .5 + bob, kz = az + WZ * L * .85 - WX * sw;      // about thirty degrees up from the hand
    k.mesh.visible = k.line.visible = true; k.mesh.position.set(kx, ky, kz); k.mesh.rotation.set(-.5 + bob * .08, WY + Math.PI, Math.sin(t * .9 + k.ph) * .35);
    const pa = k.line.geometry.attributes.position; for (let i = 0; i <= SEG; i++) { const u = i / SEG; pa.setXYZ(i, ax + (kx - ax) * u, ay + (ky - ay) * u - Math.sin(u * Math.PI) * L * .06, az + (kz - az) * u); } pa.needsUpdate = true;
  }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };
X.kiteTest = () => KITES.map(k => ({ vis: !!k.mesh?.visible, at: k.mesh ? [+k.mesh.position.x.toFixed(1), +k.mesh.position.y.toFixed(1), +k.mesh.position.z.toFixed(1)] : null }));
