// Renderer, scene, the older instanced models, particles and rings on the ground. The light, the sky, the ground and the shading are
// Wayfarer's, in ../look; what this file still calls sun, hemi and skyMat are only somewhere for the older code to write to.
import * as THREE from './three.js';
import { WH, rnd } from './core.js';
import * as M from './models.js';
import * as CM from './classmodels.js';
import * as CO from './coastmodels.js';
import * as VM from './valemodels.js';
import { M as LM, U, toonMat, seeThrough } from '../look/toon.js';
import { sky as skyMesh } from '../look/sky.js';
import { G as LG } from '../look/core.js';
import { entry } from '../look/props.js';
import { kindFor, letKind } from '../look/beasts.js';

let gfx = 'high'; try { gfx = JSON.parse(localStorage.getItem('stars-settings') || '{}').gfx || 'high'; } catch (e) { }
export const renderer = new THREE.WebGLRenderer({ antialias: gfx === 'low', powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;      // colours are used as they are written
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
document.body.prepend(renderer.domElement);
export const scene = new THREE.Scene(); LG.scene = scene; LG.renderer = renderer; LG.quality = gfx === 'high' || gfx === 'auto' ? (LG.touch ? .8 : 1) : gfx === 'medium' ? .8 : .4;
export const HORIZON = new THREE.Color('#d9b48a');
scene.fog = new THREE.Fog(HORIZON, 45, 250);
export const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .2, 1200); LG.cam = cam;
export const hemi = new THREE.HemisphereLight('#a9bcdc', '#4a3a2a', 1.6), sun = new THREE.DirectionalLight('#ffd6a8', 2.6), fillL = new THREE.DirectionalLight('#7f9cd6', .7); sun.position.set(-50, 45, -60);
export const uTime = { value: 0 };
export const worldGroup = new THREE.Group(); scene.add(worldGroup);
export const skyMat = { uniforms: { top: { value: new THREE.Color('#2a3558') }, mid: { value: new THREE.Color('#b8789a') }, hor: { value: HORIZON }, sunDir: { value: sun.position.clone().normalize() } } };
export const sky = skyMesh; scene.add(sky);
export const toon = (o = {}) => toonMat({ tint: o.color, map: o.map, vc: !!o.vertexColors, side: o.side, transparent: o.transparent, alpha: o.opacity });
// things that shine by themselves, and things one sees through, for the odd one-off shape
export const shine = (color, o = {}) => toonMat({ tint: color, vc: false, lit: 1, side: o.side, nofog: o.fog === false, transparent: o.transparent, alpha: o.opacity, glows: o.glow ?? 1 });
export const veil = (o, add) => seeThrough(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...o }), add);

export function canvasTex(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); 
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  t.anisotropy = 4; return t;
}
const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true; export const detailTex = blank, grassTex = blank;
export const softTex = canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

// ---------- the older models: many of one kind in one drawing, their limbs turned in the shader ----------
export const animMat = (base, amp, bob) => toonMat({ char: 1, rim: .5, kind: [amp, bob] });
export const OUTLINE_COL = '#1a120c';
const MAXI = 160, NOTHING = { count: 0, visible: false };
function makeKind(geo, amp, bob) {
  geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 4), 4).setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.InstancedMesh(geo, animMat(null, amp, bob), MAXI);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; scene.add(mesh);
  return { mesh, ol: NOTHING, anim: geo.attributes.aAnim, n: 0, fig: geo.userData?.fig || null, amp, bob };
}
// every model an entity can wear. Entities store the key.
const HUM = [.6, .4, 1.6, .15];
const defs = {
  wolf: () => [M.wolfGeo(), [.75, 0, 0, .55], .07, .035],
  bear: () => [M.bearGeo(), [.55, 0, 0, .5], .08, .04],
  brute: () => [M.bruteGeo(), [.55, .45, 1.8, .2], .05, .035],
  shaman: () => [M.shamanGeo(), [.5, .4, 1.2, .2], .05, .03],
  troll: () => [M.trollGeo(), [.45, .4, 1.8, .2], .06, .04],
  skeleton: () => [M.skeletonGeo(), [.7, .55, 2.2, -.3], .05, .03],
  ghoul: () => [M.ghoulGeo(), [.8, .6, 1.8, .3], .07, .03],
  wraith: () => [M.wraithGeo(), [0, .5, 1.6, 0], 0, .03],
  abom: () => [M.abomGeo(), [.45, .35, 1.6, .2], .06, .04],
  wasp: () => [M.waspGeo(), [0, 0, 0, .3], 0, .025],
  bandit: () => [CM.banditGeo(1), HUM, .05, .03],
  bandit2: () => [CM.banditGeo(2, '#3a4a5a'), HUM, .05, .03],
  xbow: () => [M.crossbowGeo(), [.55, .1, .6, 0], .05, .03],
  guard: () => [M.knightGeo(), [.55, .4, 1.8, .15], .05, .035],
  priest: () => [M.priestGeo(), [.4, .3, .8, 0], .03, .03],
  corpse: () => [CM.corpseGeo(), [0, 0, 0, 0], 0, .03],
};
CM.BULWARK_PAL.forEach((p, i) => defs['bulwark' + i] = () => [CM.bulwarkGeo(p, i), [.55, .4, 1.9, .15], .05, .035]);
CM.CLERIC_PAL.forEach((p, i) => defs['cleric' + i] = () => [CM.clericGeo(p, i + 1), [.4, .35, 1.4, .1], .03, .03]);
CM.ARCHER_PAL.forEach((p, i) => defs['archer' + i] = () => [CM.archerGeo(p, i + 2), [.6, .35, 1.0, .1], .05, .03]);
CM.ELEM_PAL.forEach((p, i) => defs['elem' + i] = () => [CM.elemGeo(p, i + 3), [.4, .35, 1.5, .1], .03, .03]);
for (const cls in CM.NEW_CLASS_LOOKS) {
  const robe = CM.NEW_CLASS_LOOKS[cls][0].body === 'robe';
  for (let i = 0; i < 3; i++) defs[cls + i] = () => [CM.classGeo(cls, i), robe ? [.4, .35, 1.4, .1] : [.6, .4, 1.7, .15], robe ? .03 : .05, .03];
}
// pets: the Binder's four elementals and the Druid's treants
Object.assign(defs, {
  firepet: () => [M.fireGeo(), [.5, .45, 1.4, .2], .05, .03], waterpet: () => [M.waterGeo(), [.5, .45, 1.2, .2], .05, .03],
  golempet: () => [M.golemGeo(), [.45, .4, 1.6, .15], .05, .04], stormpet: () => [M.stormGeo(), [0, .5, 1.4, .2], 0, .03],
  treant: () => [M.treantGeo(), [.45, .35, 1.4, .2], .05, .04],
});
// the coast and the fleet
const HUM2 = [.6, .4, 1.7, .15];
Object.assign(defs, {
  pirate0: () => [CO.pirateGeo(0), HUM2, .05, .03], pirate1: () => [CO.pirateGeo(1), HUM2, .05, .03], pirate2: () => [CO.pirateGeo(2), HUM2, .05, .03],
  smuggler: () => [CO.smugglerGeo(), HUM2, .05, .03], captain: () => [CO.captainGeo(), HUM2, .05, .03], queen: () => [CO.queenGeo(), [.4, .35, 1.4, .1], .03, .03],
  drowned0: () => [CO.drownedGeo(0), [.6, .5, 1.7, .25], .05, .03], drowned1: () => [CO.drownedGeo(1), [.6, .45, 1.4, .2], .05, .03], drowned2: () => [CO.drownedGeo(2), [.4, .35, 1.2, .1], .03, .03],
  admiral: () => [CO.admiralGeo(), [.4, .35, 1.6, .15], .03, .035], merfolk: () => [CO.merfolkGeo(), [0, .45, 1.7, .2], .03, .03],
  crab: () => [CO.crabGeo(), [.9, 0, 1.2, 0], .03, .03], crabbig: () => [CO.crabGeo(true), [.9, 0, 1.2, 0], .03, .035], shark: () => [CO.sharkGeo(), [0, 0, 0, .3], 0, .03],
  leviathan: () => [CO.leviathanGeo(), [0, 0, 0, .2], 0, .05],
});
// Build 4: the Vale's new creatures, people and story props
const STILL = [0, 0, 0, 0];
Object.assign(defs, {
  boar: () => [VM.boarGeo(), [.8, 0, 0, .4], .06, .035], boarbig: () => [VM.boarGeo(true), [.8, 0, 0, .4], .06, .04], spider: () => [VM.spiderGeo(), [.9, 0, 0, 0], .03, .03],
  ghost: () => [VM.ghostGeo(), [0, .5, 1.4, 0], 0, .025], ghostnpc: () => [VM.ghostGeo('#e8e0c0'), [0, .3, 1.0, 0], 0, .025],
  harpy: () => [VM.harpyGeo(), [.5, 1.2, 1.2, .3], 0, .03], harpynamed: () => [VM.harpyGeo(true), [.5, 1.2, 1.2, .3], 0, .035],
  cultist0: () => [VM.cultistGeo(0), [.4, .35, 1.4, .1], .03, .03], cultist1: () => [VM.cultistGeo(1), [.4, .35, 1.4, .1], .03, .03], cultist2: () => [VM.cultistGeo(2), [.4, .35, 1.4, .1], .03, .035],
  villager0: () => [VM.villagerGeo(0), HUM, .05, .03], villager1: () => [VM.villagerGeo(1), [.4, .35, 1.4, .1], .03, .03], villager2: () => [VM.villagerGeo(2), HUM, .05, .03], villager3: () => [VM.villagerGeo(3), [.4, .35, 1.4, .1], .03, .03],
  wick: () => [VM.wickGeo(), HUM, .05, .03], hermit: () => [VM.hermitGeo(), [.4, .35, 1.2, .1], .03, .03], gravelord: () => [VM.gravelordGeo(), [.3, .3, 1.0, .1], .02, .035],
  opengrave: () => [VM.openGraveGeo(), STILL, 0, .03], headstone: () => [VM.headstoneGeo(true), STILL, 0, .03], lorebook: () => [VM.loreGeo(), STILL, 0, .03],
  bell: () => [VM.bellGeo(), STILL, 0, .03], wardstone: () => [VM.wardstoneGeo(), STILL, 0, .03], shrine: () => [VM.shrineGeo(), STILL, 0, .03],
});
// a model is only made when something in the world wears it
export const kinds = {}, waiting = new Map();
const later = (k, d) => { waiting.set(k, d); };
for (const k in defs) later(k, defs[k]);
export function kindOf(k) { const K = kinds[k]; if (K) return K; const d = waiting.get(k); if (!d) return null; waiting.delete(k); const d0 = typeof d === 'function' ? d() : d; if (d0.live || d0.prop) return kinds[k] = kindFor(d0, scene); const q = [...d0], fig = q[0].userData?.fig; if (q[0].lazy) q[0] = q[0].lazy(); const N = kinds[k] = makeKind(...q); if (fig) N.fig = fig; return N; }
export const has = k => !!kinds[k] || waiting.has(k);
// the description a person was drawn from (models3.js, sfig), if that is what this is
export function figOf(k) { const K = kinds[k]; if (K) return K.fig; const d = waiting.get(k); return d && Array.isArray(d) ? d[0]?.userData?.fig || null : null; }
// later modules (dungeons, crafting) register their own models
export function addKinds(o) { for (const k in o) if (!has(k)) later(k, o[k]); }
// Stars Beneath: swap a model for a new one (the old meshes leave the scene)
export function replaceKinds(o) { for (const k in o) { const K = kinds[k]; if (K) { if (K.live) letKind(K); else { K.mesh.parent?.remove(K.mesh); K.mesh.geometry.dispose(); K.mesh.material.dispose(); } delete kinds[k]; } waiting.set(k, o[k]); } }

export const shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  veil({ map: softTex, polygonOffset: true, polygonOffsetFactor: -2 }), 400);
shadows.frustumCulled = false; shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage); shadows.count = 0; scene.add(shadows);
export const arrows = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.035, .8, 2, 6).rotateX(Math.PI / 2), veil({ color: '#ffd8a0' }, true), 200);
arrows.frustumCulled = false; arrows.instanceMatrix.setUsage(THREE.DynamicDrawUsage); arrows.count = 0; scene.add(arrows);

// nothing is outlined any more; whoever still asks for an outline gets one that is not drawn
const UNSEEN = new THREE.MeshBasicMaterial({ visible: false });
export const propOutline = () => UNSEEN;
export const glowMat = () => LM.world;
export const propMat = LM.world;
let sceneryOf = () => []; export const setScenery = f => { sceneryOf = f; };
export function addInstanced(geo, mat, list, thick, parent = worldGroup) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), o = new THREE.Object3D();
  m.count = list.length;
  list.forEach((t, i) => { o.position.set(t[0], t[1], t[2]); o.rotation.set(t[4] || 0, t[3] || 0, t[5] || 0); o.scale.setScalar(t[6] || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  parent.add(m);
  return m;
}
export function addChunked(geo, mat, list, thick, colors = null, CH = 70) {
  if (geo.prop) { const o = new THREE.Object3D(), W = sceneryOf(); for (const t of list) { o.position.set(t[0], t[1], t[2]); o.rotation.set(t[4] || 0, t[3] || 0, t[5] || 0); o.scale.setScalar(t[6] || 1); o.updateMatrix(); W.push(entry(geo, o.matrix, true)); } return; }
  const buckets = new Map();
  list.forEach((t, i) => { const k = Math.floor((t[0] + WH) / CH) + ',' + Math.floor((t[2] + WH) / CH); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(i); });
  for (const idx of buckets.values()) {
    const m = addInstanced(geo, mat, idx.map(i => list[i]), thick);
    if (colors) { idx.forEach((i, n) => m.setColorAt(n, colors[i])); m.instanceColor.needsUpdate = true; }
    m.computeBoundingSphere();
  }
}

// ---------- particles ----------
function makeParticles(n, additive) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('pcol', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('size', new THREE.BufferAttribute(sz, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('pa', new THREE.BufferAttribute(al, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 } }, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: 'attribute float size;attribute vec3 pcol;attribute float pa;uniform float uScale;varying vec3 vC;varying float vA;void main(){vC=pcol;vA=pa;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/max(-mv.z,1.);gl_Position=projectionMatrix*mv;}',
    fragmentShader: additive ? 'varying vec3 vC;varying float vA;void main(){float a=smoothstep(.5,0.,length(gl_PointCoord-.5))*vA;gl_FragColor=vec4(vC*a,a);}'
      : 'varying vec3 vC;varying float vA;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5))*vA;gl_FragColor=vec4(vC,a);}'
  });
  seeThrough(mat, additive); const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 60; scene.add(pts);
  const vel = new Float32Array(n * 3), life = new Float32Array(n), maxl = new Float32Array(n), s0 = new Float32Array(n), grav = new Float32Array(n);
  let head = 0;
  return {
    mat,
    emit(x, y, z, vx, vy, vz, l, s, r, g, b, gr = 0) {
      const i = head; head = (head + 1) % n;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      life[i] = maxl[i] = l; s0[i] = s; col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; grav[i] = gr;
    },
    clear() { life.fill(0); },
    update(dt) {
      for (let i = 0; i < n; i++) {
        if (life[i] <= 0) { if (sz[i]) { sz[i] = 0; al[i] = 0; } continue; }
        life[i] -= dt; const k = Math.max(0, life[i] / maxl[i]);
        vel[i * 3 + 1] -= grav[i] * dt;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        sz[i] = s0[i] * (.4 + .6 * Math.sqrt(k)); al[i] = k < .8 ? k / .8 : (1 - k) * 5;
      }
      for (const a of ['position', 'pcol', 'size', 'pa']) geo.attributes[a].needsUpdate = true;
    }
  };
}
export const magic = makeParticles(5000, true), dust = makeParticles(1200, false);
export function burst(x, y, z, n, col, spd = 3, life = .7, size = .5, grav = 0) {
  for (let i = 0; i < n; i++) magic.emit(x, y, z, rnd(-spd, spd), rnd(0, spd * 1.2), rnd(-spd, spd), rnd(life * .6, life), rnd(size * .6, size), col[0], col[1], col[2], grav);
}

// ---------- on the ground: selection rings and warnings, laid over the land ----------
export const ground = { h: null };      // main.js gives the height of the land
const DN = 40, DR = 9, drape = (() => { const pos = [], uv = [], idx = []; for (let j = 0; j <= DR; j++) for (let i = 0; i <= DN; i++) { pos.push(0, 0, 0); uv.push(j / DR, i / DN); } for (let j = 0; j < DR; j++) for (let i = 0; i < DN; i++) { const a = j * (DN + 1) + i; idx.push(a, a + DN + 1, a + 1, a + 1, a + DN + 1, a + DN + 2); } return { pos, uv, idx }; })();
const decalMat = () => seeThrough(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { col: { value: new THREE.Color('#ff3a1a') }, op: { value: .4 }, uTime: U.uTime, uK: { value: 1 }, uKind: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 col; uniform float op, uTime, uK, uKind; varying vec2 v; void main(){ float r = v.x, e = smoothstep(.86, .98, r) * .9 + smoothstep(.97, 1., r) * .4; float side = uKind > .5 && uKind < 1.5 ? smoothstep(.035, .0, min(v.y, 1. - v.y)) : 0.; float sweep = smoothstep(.10, 0., abs(r - uK)) * .8; float w = .5 + .5 * sin(r * 26. - uTime * 7.); float a = uKind > 1.5 ? smoothstep(.80, .84, r) * smoothstep(1., .96, r) * 1.6 * (.62 + .38 * step(.5, fract(v.y * 4. + uTime * .12))) : (.24 + .16 * w * r + e + side + sweep); gl_FragColor = vec4(col * (1. + .5 * e), min(1., a * op * 2.)); }' }));
function drapeMesh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(drape.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(drape.uv, 2)); g.setIndex(drape.idx); const m = new THREE.Mesh(g, decalMat()); m.frustumCulled = false; m.renderOrder = 40; m.visible = false; m.material.opacity = .4; m.material.color = m.material.uniforms.col.value; scene.add(m); return m; }
// lay a disc or a wedge over the land
function lay(m, x, y, z, r, a0, a1, up = .07) { const k = m.userData, key = x.toFixed(2) + z.toFixed(2) + r.toFixed(2) + a0.toFixed(2) + y.toFixed(1); if (k.key === key) return; k.key = key; const p = m.geometry.attributes.position, H = ground.h; let n = 0; for (let j = 0; j <= DR; j++) for (let i = 0; i <= DN; i++) { const a = a0 + (a1 - a0) * i / DN, q = r * j / DR, px = x + Math.sin(a) * q, pz = z + Math.cos(a) * q; p.setXYZ(n++, px, Math.max(y - 4, H ? H(px, pz) : y) + up, pz); } p.needsUpdate = true; }
export const selRing = { m: null, visible: false, material: { color: new THREE.Color() }, x: 0, y: 0, z: 0, r: 1, position: { set(x, y, z) { selRing.x = x; selRing.y = y; selRing.z = z; } }, scale: { setScalar(r) { selRing.r = r; } } };
export const tankRing = { visible: false, material: { color: new THREE.Color() }, position: { set() { } }, scale: { setScalar() { } } };
export function layRing() { const s = selRing; if (!s.m) { s.m = drapeMesh(); s.m.material.uniforms.uKind.value = 2; } s.m.visible = s.visible; if (!s.visible) return; s.m.material.uniforms.col.value.copy(s.material.color); s.m.material.uniforms.op.value = .62; lay(s.m, s.x, s.y, s.z, s.r, 0, Math.PI * 2, .06); }
const tele = [];
// a danger shape on the ground: kind 'circle' (radius r) or 'cone' (radius r, half-angle w)
export function telegraph(kind, x, y, z, r, yaw = 0, w = .6, col = '#ff3a1a') {
  let t = tele.find(t => !t.visible); if (!t) { t = drapeMesh(); tele.push(t); }
  const u = t.material.uniforms; u.col.value.set(col); u.uKind.value = kind === 'cone' ? 1 : 0; u.uK.value = (U.uTime.value * 1.1) % 1.25; if (kind === 'cone') lay(t, x, y, z, r, yaw - w, yaw + w); else lay(t, x, y, z, r, 0, Math.PI * 2); t.visible = true; return t;
}
export function clearTelegraphs() { for (const t of tele) { t.material.uniforms.op.value = t.material.opacity; t.visible = false; } }

export function resize() {
  renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  const sc = renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
  magic.mat.uniforms.uScale.value = dust.mat.uniforms.uScale.value = sc;
}
addEventListener('resize', resize); resize();
