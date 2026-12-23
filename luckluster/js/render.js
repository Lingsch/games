// The picture: scene, camera, light, and everything drawn in it. The models are Wayfarer's, repacked for this game (art/*.bin);
// figures are in rig.js, things that stand still in stage.js, the ground in ground.js, what stands where in dress.js.
import * as THREE from '../../vendor/three.module.min.js';
import { unzip, openPack, openRig, Rig, beginRigs, sendRigs, jointAt, uT, uHQ, uRim, uRimC } from './rig.js';
import { Still, Field, openStill, uHero } from './stage.js';
import { LAND, makeGround, groundTex } from './ground.js';
import { dress, KIT } from './dress.js';
import { LOOK, tidy, heroModel } from './hero.js';
export { LOOK, tidy };
export { THREE };
export const R = { scene: null, cam: null, gl: null, time: uT, hq: true };
const uTime = R.time;
// ---- the look: firelight in the dark (Rod's pick, 2026-12-05), with Wayfarer's painted figures in it (2026-12-22)
const LOOKS = { hemi: ['#5a6fa4', '#1a1612', 1.15], sun: ['#93abe8', 1.9], torch: ['#ffb468', 9.5, 18], cam: [10.1, 11.6], fogD: [6, 30],
  post: { sat: 1.12, con: 1.05, vig: 1.35, tint: [1, 1, 1], glow: .50, tilt: .35, levels: 0, ink: 0, noise: .02, aces: 1, exp: 1.22 } };
const ART = LOOKS;
// each land has its own light
const MOOD = { duhrmarrow: { hemi: ['#4f7f86', '#141a12', 1.15], sun: ['#8fd0d8', 1.7], rim: ['#ffd9a0', .28] }, brannoch: { hemi: ['#6f6f86', '#2a140e', 1.1], sun: ['#ffd2b0', 1.5], rim: ['#a8dcff', .5] }, glasmuir: { hemi: ['#7a86a8', '#3a2a18', 1.05], sun: ['#ffe0b0', 1.65] }, vhalkenn: { hemi: ['#5a78bc', '#161a26', .80], sun: ['#9cbcff', 1.25], rim: ['#ffe0b0', .42] }, teskaroth: { hemi: ['#6a5aa0', '#1c1420', .95], sun: ['#b09aff', 1.15] }, aurmouth: { hemi: ['#3f7a7a', '#14120c', .95], sun: ['#8ae0d0', 1.25] }, vale: { hemi: ['#86a8b8', '#26301c', 1.25], sun: ['#fff0cc', 1.85] }, shore: { hemi: ['#5a78c8', '#2c2038', 1.1], sun: ['#c8d0ff', 1.55] }, tally: { hemi: ['#8a86b0', '#1c1a26', 1.0], sun: ['#fff0d0', 1.45] } };

// ---- the model files: asked for once, kept
const PK = {}, asked = {}, VER = 1;
export const need = n => asked[n] ||= fetch(new URL('../art/' + n + '.bin?v=' + VER, import.meta.url)).then(r => { if (!r.ok) throw Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => PK[n] = openPack(b)).catch(e => { console.warn('art', n, e.message); delete asked[n]; throw e; });
const PACKS = { duhrmarrow: 1, brannoch: 2, glasmuir: 3, vhalkenn: 4, teskaroth: 5, aurmouth: 6, vale: 7, shore: 8, tally: 9 };
const packsOf = region => ['s0', 'fx', 'r' + PACKS[region], 's' + PACKS[region]];
export const readyFor = (region, extra = []) => [...packsOf(region), ...extra].every(n => PK[n]);
export const fetchFor = (region, extra = [], tell) => { const L = [...packsOf(region), ...extra]; let k = 0; groundsOf(region); return Promise.all(L.map(n => need(n).then(() => { if (tell) tell(++k / L.length); }))); };
const groundsOf = region => { const L = LAND[region]; for (const q of [L.a[0], L.b[0], L.c[0]]) { groundTex(q); groundTex(q + '_n'); } };

export const readyPacks = L => L.every(n => PK[n]), wantPacks = L => Promise.all(L.map(need));
// ---- figures and things, made from the files the first time they are drawn
const rigs = {}, stills = {}, models = {};
function modelOf(id) { let m = models[id]; if (m) return m; for (const n in PK) if (PK[n].head.figs && PK[n].head.figs[id]) { m = models[id] = openRig(PK[n], id); m.pack = n; if (id === 'wyrm') { let s = 0; for (let j = 0; j < m.nj; j++) s += m.p0[j * 3 + 1]; m.spineY = s / m.nj; } return m; } return null; }
export function rig(id, max = 96) { const lod = R.low ? 1 : 0, k = id + (lod ? '~' : ''); if (rigs[k]) return rigs[k]; const m = modelOf(id); if (!m) return null; return rigs[k] = new Rig(m, R.scene, max, lod); }
export function still(id, max = 48, o = {}) { if (stills[id]) return stills[id]; for (const n in PK) if (PK[n].head.still && PK[n].head.still[id]) { const s = openStill(PK[n], id, 0); return stills[id] = new Still(s.mesh, R.scene, max, { h: s.h, r: s.r, ...o }); } return null; }
export function thing(id, x, y, z, ry = 0, s = 1, c = null, glow = 1, dz = 1, fl = 0) { const S = still(id); if (S) S.yaw(x, y, z, ry, s, c, glow, dz, fl); }
const E3 = new THREE.Euler(), Q3 = new THREE.Quaternion();
export function spun(id, x, y, z, rx, ry, rz, s = 1, c = null, glow = 1) { const S = still(id, 160, { shadow: 0 }); if (!S) return; Q3.setFromEuler(E3.set(rx, ry, rz, 'YXZ')); S.put(x, y, z, s, Q3.x, Q3.y, Q3.z, Q3.w, c ? c.r : 1, c ? c.g : 1, c ? c.b : 1, glow, 0, 0); }
function freeRegion() { for (const k in rigs) if (/^r/.test(rigs[k].m.pack)) { rigs[k].free(); delete models[rigs[k].m.id]; delete rigs[k]; } }

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3();
// ---- simple shapes for effects (glowing, no outline)
const glowMat = (add = true) => new THREE.MeshBasicMaterial({ vertexColors: false, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
function fxPool(geo, max, add = true, opacity = 1) {
  const m = glowMat(add); m.opacity = opacity; const mesh = new THREE.InstancedMesh(geo, m, max);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); mesh.frustumCulled = false; mesh.count = 0; R.scene.add(mesh);
  return { mesh, n: 0, max };
}
const COL = new THREE.Color();
// colours are parsed once and kept: effects ask for the same few colours thousands of times a second
const CC = new Map();
export function cc(col) { if (typeof col !== 'string') return col; let c = CC.get(col); if (!c) { c = new THREE.Color(col); CC.set(col, c); } return c; }
const EU = new THREE.Euler();
function put(P, x, y, z, sx, sy, sz, col, rx = 0, ry = 0) {
  if (P.n >= P.max) return; Q.setFromEuler(EU.set(rx, ry, 0)); M4.compose(V.set(x, y, z), Q, SC.set(sx, sy, sz));
  P.mesh.setMatrixAt(P.n, M4); P.mesh.setColorAt(P.n, COL.copy(cc(col))); P.n++;
}
// only send the part of a buffer that was used this frame
function upd(attr, n, size) { attr.clearUpdateRanges(); attr.addUpdateRange(0, Math.max(1, n) * size); attr.needsUpdate = true; }
let FX;
export const fx = {
  orb: (x, y, z, r, col) => put(FX.orb, x, y, z, r, r, r, col),
  halo: (x, y, z, r, col) => put(FX.halo, x, y, z, r, r, r, col, -Math.PI / 2),
  ringA: (x, z, r, col, a, y = .1) => { COL.copy(cc(col)).multiplyScalar(a); put(FX.ring, x, y, z, r, r, r, COL, -Math.PI / 2); },
  ring: (x, z, r, col, y = .1) => put(FX.ring, x, y, z, r, r, r, col, -Math.PI / 2),
  disc: (x, z, r, col, y = .09) => put(FX.disc, x, y, z, r, r, r, col, -Math.PI / 2),
  crescent: (x, y, z, r, col, ry) => put(FX.cres, x, y, z, r, r, r, col, 0, ry),
  gem: (x, y, z, s, col, ry) => put(FX.gem, x, y, z, s, s * 1.4, s, col, 0, ry),
  coin: (x, y, z, s, ry) => put(FX.coin, x, y, z, s, s * .35, s, '#ffcf3a', Math.PI / 2, ry),
  beam: (x, z, h, col, w = .35) => put(FX.beam, x, h / 2, z, w, h, w, col),
  wall: (x, z, w, h, ry, col) => put(FX.wall, x, h / 2, z, w, h, 1, col, 0, ry),
  flame: (x, z, s, col, y0 = 0) => { if (SPR) { const sd = (x * 1.37 + z * 2.11) % 1; sprite(3, x, y0 + s * .55, z, s * .62, col, .72, 0, .35, sd); sprite(3, x + .1, y0 + s * .4, z, s * .42, col, .6, 0, .25, sd + .5); sprite(0, x, y0 + s * .35, z, s * 1.1, col, .16); light(x, y0 + s * 1.1, z, col, 2.4 * s); } else put(FX.flame, x, y0 + s * .5, z, s * .5, s, s * .5, col); },
  glow: (x, y, z, s, col, a = 1) => sprite(0, x, y, z, s, col, a),
  spark: (x, y, z, s, col, a = 1, rot = 0, st = 0) => sprite(1, x, y, z, s, col, a, rot, st),
  smoke: (x, y, z, s, col, a = .5, seed = 0) => sprite(2, x, y, z, s, col, a, 0, 0, seed),
  fire: (x, y, z, s, col, a = 1, seed = 0) => sprite(3, x, y, z, s, col, a, 0, .35, seed),
  shock: (x, y, z, s, col, a = 1) => sprite(4, x, y, z, s, col, a),
  light,
  chunk: (x, y, z, s, col, rx, ry) => put(FX.chunk, x, y, z, s, s * .7, s, col, rx, ry),
  stain: (x, z, r, col, k) => put(FX.stain, x, .07, z, r * (.6 + .4 * k), r * (.6 + .4 * k), r * (.6 + .4 * k), col, -Math.PI / 2),
};

// ---- soft sprites: camera-facing quads for glow, sparks, smoke, dust and flame, each shaped in the shader
const SPR_VS = `attribute vec4 iPos; attribute vec4 iCol; attribute vec4 iExt; uniform float uTime; varying vec2 vUv; varying vec4 vCol; varying vec3 vExt;
void main(){ vec4 mv=viewMatrix*vec4(iPos.xyz,1.); vec2 c=position.xy; c.y*=1.+iExt.w; float cs=cos(iExt.y),sn=sin(iExt.y); c=vec2(c.x*cs-c.y*sn,c.x*sn+c.y*cs);
  mv.xy+=c*iPos.w; gl_Position=projectionMatrix*mv; vUv=position.xy; vCol=iCol; vExt=iExt.xyz; }`;
const SPR_FS = `uniform float uTime; varying vec2 vUv; varying vec4 vCol; varying vec3 vExt;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.62+vn(p*2.3+3.7)*.38; }
void main(){ int k=int(vExt.x+.5); float d=length(vUv), sd=vExt.z; vec3 c=vCol.rgb; float a=0.;
  if(k==0){ a=exp(-d*d*3.2)*(1.-smoothstep(.7,1.,d)); c=mix(c,vec3(1.),exp(-d*d*28.)*.8); }                       // glow: soft, white-hot middle
  else if(k==1){ a=pow(max(0.,1.-d),3.); c=mix(c,vec3(1.),pow(max(0.,1.-d*2.),2.)); }  // spark: small and sharp
  else if(k==2){ float n=fbm(vUv*1.6+sd*7.+vec2(0.,-uTime*.25)); a=(1.-smoothstep(.15,1.,d+(n-.5)*.7))*(.55+.45*n); }  // smoke and dust
  else if(k==3){ vec2 u=vUv; float y=u.y*.5+.5; float n=fbm(vec2(u.x*1.7+sd*9.,u.y*1.3-uTime*2.6+sd*5.));          // a flame tongue
    float w=(1.-y)*.95*(.75+.5*n)+.04; float e=abs(u.x+(n-.5)*.5*y)/w; float body=(1.-smoothstep(.25,1.,e))*(1.-smoothstep(.55+.35*n,1.,y))*smoothstep(-.02,.15,y);
    vec3 hot=mix(vec3(1.,.97,.8),c,smoothstep(.0,.55,e+y*.6)); c=mix(hot,c*.45,smoothstep(.5,1.,y)); a=body; }
  else if(k==4){ a=(1.-smoothstep(.86,1.,d))*smoothstep(.62,.84,d); }                          // a thin bright ring
  gl_FragColor=vec4(c*vCol.a*a, vCol.a*a); }`;
function spritePool(max, add) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const P = { pos: at('iPos'), col: at('iCol'), ext: at('iExt'), n: 0, max, g };
  const m = new THREE.ShaderMaterial({ uniforms: { uTime }, vertexShader: SPR_VS, fragmentShader: SPR_FS, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor });
  P.mesh = new THREE.Mesh(g, m); P.mesh.frustumCulled = false; P.mesh.renderOrder = add ? 4 : 3; g.instanceCount = 0; R.scene.add(P.mesh); return P;
}
let SPR;
function sprite(kind, x, y, z, size, col, alpha = 1, rot = 0, stretch = 0, seed = 0) {
  const P = kind === 2 ? SPR.smoke : SPR.glow; if (P.n >= P.max) return; const i = P.n++; const C = cc(col);
  P.pos.setXYZW(i, x, y, z, size); P.col.setXYZW(i, C.r, C.g, C.b, alpha); P.ext.setXYZW(i, kind, rot, seed, stretch);
}
// a motion's direction on screen, for streaks: the angle to turn a sprite so it points along (vx, vy, vz)
export function screenAngle(vx, vy, vz) { const [d, h] = camDH(), L = Math.hypot(d, h); return Math.atan2(-vx, (vy * d - vz * h) / L); }
// lights that spells carry: the strongest few near the player each frame (high only)
const LIGHTS = []; let lightWant = [];
function light(x, y, z, col, power) { if (R.hq) lightWant.push({ x, y, z, col, power }); }
function placeLights(fx, fz) {
  lightWant.sort((a, b) => b.power / (1 + Math.hypot(b.x - fx, b.z - fz) ** 2 * .02) - a.power / (1 + Math.hypot(a.x - fx, a.z - fz) ** 2 * .02));
  for (let i = 0; i < LIGHTS.length; i++) { const L = LIGHTS[i], w = lightWant[i]; if (w) { L.position.set(w.x, w.y, w.z); L.color.set(w.col); L.intensity = w.power; } else L.intensity = 0; }
  lightWant = [];
}

// ---- marks on the ground: danger, runes, waves and pools, each drawn by the shader on one flat square
// kinds: 0 danger filling up, 1 rune ring turning, 2 wave running out, 3 pool of something, 4 soft light, 5 bars of a sealed way, 6 a wedge of danger, 7 a lane of danger
const DEC_VS = `attribute vec4 iPos; attribute vec4 iCol; attribute vec4 iExt; varying vec2 vUv; varying vec4 vCol; varying vec4 vE; void main(){ float c = cos(iExt.y), s = sin(iExt.y); vec2 p = position.xy * vec2(1., iExt.w); vUv = position.xy; vec3 w = vec3(iPos.x + (p.x * c + p.y * s) * iPos.w, iPos.y, iPos.z + (p.y * c - p.x * s) * iPos.w); vCol = iCol; vE = iExt; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const DEC_FS = `uniform float uTime; varying vec2 vUv; varying vec4 vCol; varying vec4 vE;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float v2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){ int k = int(vE.x + .5); float d = length(vUv), a = 0., an = atan(vUv.x, vUv.y), pr = vE.z; vec3 c = vCol.rgb; float w = fwidth(d) * 1.2;
  if (k == 0) { float rim = smoothstep(1., 1. - w, d) * smoothstep(.93 - w, .93, d), fill = smoothstep(pr, pr - .10 - w, d) * .34, hat = .5 + .5 * sin((vUv.x + vUv.y) * 26. + uTime * 3.), edge = smoothstep(pr + .02, pr, d) * smoothstep(pr - .10, pr, d); a = rim + fill * (.75 + .5 * hat) + edge * .9 + .07 * smoothstep(1., .98, d); }
  else if (k == 1) { float r1 = smoothstep(1., 1. - w, d) * smoothstep(.95 - w, .95, d), r2 = smoothstep(.80, .80 - w, d) * smoothstep(.77 - w, .77, d), q = fract((an + uTime * .5) / 6.2832 * 12.), id = floor((an + uTime * .5) / 6.2832 * 12.), g = step(.81, d) * step(d, .94) * (step(.30, q) * step(q, .36) + step(.30, q) * step(q, .62) * step(abs(d - .84 - .08 * h2(vec2(id, 3.))), .012) + step(.56, q) * step(q, .62) * step(h2(vec2(id, 9.)), .6)); a = r1 + r2 * .8 + g; a += .10 * smoothstep(.77, .0, d) * (.6 + .4 * sin(uTime * 3.)); }
  else if (k == 2) { float t = smoothstep(1., .94, d) * smoothstep(.55, .95, d), n = v2(vec2(an * 5., d * 6. - uTime * 2.)); a = t * (.55 + .7 * n); }
  else if (k == 3) { float n = v2(vUv * 3.2 + pr * 17.) * .6 + v2(vUv * 7. + pr * 9.) * .4, e = d + (n - .5) * .42; a = smoothstep(.92, .74, e) * (.72 + .28 * v2(vUv * 5. - uTime * .5)); c = mix(c * 1.5, c * .7, smoothstep(.95, .6, e)); a += smoothstep(.92, .84, e) * smoothstep(.72, .84, e) * .5; }
  else if (k == 4) { a = exp(-d * d * 3.2) * (1. - smoothstep(.7, 1., d)); }
  else if (k == 6) { float s = abs(an) , hw = pr; float inn = smoothstep(hw + .02, hw - .01, s) * smoothstep(1., .98, d) * smoothstep(.05, .12, d); a = inn * (.20 + .5 * smoothstep(vCol.a, vCol.a - .15, d)) + inn * (smoothstep(hw - .06, hw - .01, s) + smoothstep(.93, .97, d)) * .8; gl_FragColor = vec4(c * a, a * .6); return; }
  else if (k == 7) { vec2 q = abs(vUv); float inn = step(q.x, 1.) * step(q.y, 1.), y = vUv.y * .5 + .5, ch = .5 + .5 * sin((y * vE.w * 5. - abs(vUv.x) * 1.6 - uTime * 2.2) * 6.2832 * .5); a = inn * (.10 + .30 * step(y, pr) + .16 * smoothstep(.6, .9, ch) + smoothstep(.86, .97, q.x) * .7); }
  a *= vCol.a; gl_FragColor = vec4(c * a, a * .55); }`;
let DEC = null; function decalPool(max) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; const P = { pos: at('iPos'), col: at('iCol'), ext: at('iExt'), n: 0, max, g };
  const m = new THREE.ShaderMaterial({ uniforms: { uTime }, vertexShader: DEC_VS, fragmentShader: DEC_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, extensions: { derivatives: true }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); P.mesh = new THREE.Mesh(g, m); P.mesh.frustumCulled = false; P.mesh.renderOrder = 2; g.instanceCount = 0; R.scene.add(P.mesh); return P; }
fx.mark = (kind, x, z, r, col, a = 1, k = 0, rot = 0, asp = 1, y = .07) => { const P = DEC; if (!P || P.n >= P.max) return; const i = P.n++, C = cc(col); P.pos.setXYZW(i, x, y, z, r); P.col.setXYZW(i, C.r, C.g, C.b, a); P.ext.setXYZW(i, kind, rot, k, asp); };

// ---- scene
export function init(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070c'); scene.fog = new THREE.Fog('#05070c', 22, 48);
  const cam = new THREE.PerspectiveCamera(48, 1, .5, 120), hemi = new THREE.HemisphereLight(LOOKS.hemi[0], LOOKS.hemi[1], 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(LOOKS.sun[0], 1.6); sun.position.set(-8, 14, 6); scene.add(sun, sun.target);
  gl.shadowMap.type = THREE.PCFSoftShadowMap; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035;
  const torch = new THREE.PointLight(LOOKS.torch[0], 0, LOOKS.torch[2], 1.25); scene.add(torch);
  Object.assign(R, { gl, scene, cam, hemi, sun, torch, field: new Field(scene) });
  FX = {
    orb: fxPool(new THREE.IcosahedronGeometry(1, 1), 400), halo: fxPool(new THREE.CircleGeometry(1, 16), 200, true, .35),
    ring: fxPool(new THREE.RingGeometry(.9, 1, 48), 160, true, .85), disc: fxPool(new THREE.CircleGeometry(1, 32), 80, false, .32),
    cres: fxPool(crescentGeo(), 80), gem: fxPool(new THREE.OctahedronGeometry(.5), 300), coin: fxPool(new THREE.CylinderGeometry(.5, .5, .5, 10), 20, false),
    beam: fxPool(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), 80, true, .4), wall: fxPool(new THREE.PlaneGeometry(1, 1), 90, true, .5),
    flame: fxPool(new THREE.ConeGeometry(1, 1, 6), 20, true, .8),
    chunk: fxPool(new THREE.DodecahedronGeometry(.6, 0), 300, false), stain: fxPool(new THREE.CircleGeometry(1, 12), 60, false, .45),
  };
  FX.chunk.mesh.material = new THREE.MeshStandardMaterial({ roughness: .8 }); FX.chunk.mesh.castShadow = true;
  DEC = decalPool(220); SPR = { glow: spritePool(1600, true), smoke: spritePool(500, false) };
  for (let i = 0; i < 5; i++) { const L = new THREE.PointLight('#ffffff', 0, 12, 1.6); LIGHTS.push(L); scene.add(L); }
  FX.wall.mesh.material.side = THREE.DoubleSide; FX.beam.mesh.material.side = THREE.DoubleSide; FX.cres.mesh.material.side = THREE.DoubleSide;
  setQuality(R.quality || 'high'); addEventListener('resize', resize);
}
// brightness: 0 is the darkest look, 1 the brightest. Lifts the shadows, adds fill light, thins the fog at the edges.
export function setBright(v) { R.lift = v; if (PP) PP.comp.uniforms.uLift.value = v; applyLight(); }
function applyLight() { if (!R.hemi) return; const v = R.lift || 0, M = !R.street && MOOD[R.region] || LOOKS, tw = R.street ? 1.7 : 1; R.hemi.color.set(M.hemi[0]); R.hemi.groundColor.set(M.hemi[1]); R.sun.color.set(M.sun[0]); { const rm = M.rim || ['#ffffff', 0]; const q = new THREE.Color(rm[0]); uRimC.value.set(q.r, q.g, q.b).multiplyScalar(rm[1]); } R.hemi.intensity = M.hemi[2] * (.72 + v * .95) * tw; R.sun.intensity = M.sun[1] * (.78 + v * .45) * (R.street ? 1.35 : 1); R.torch.color.set(LOOKS.torch[0]); R.torch.intensity = LOOKS.torch[1] * (.85 + v * .5); R.torch.distance = LOOKS.torch[2]; if (R.street && R.dawn) { R.hemi.color.set('#c8a8c0'); R.hemi.groundColor.set('#4a342c'); R.hemi.intensity *= 1.15; R.sun.color.set('#ffc090'); R.sun.intensity *= 1.45; } }
// graphics setting. Low: lighter models, less grass, a softer picture and simpler ground, for older phones
export function setQuality(q) { const was = R.low; R.quality = q; R.low = q === 'low'; R.hq = true; const gl = R.gl; uHQ.value = R.low ? 0 : 1; uRim.value = 1; gl.shadowMap.enabled = true; R.sun.castShadow = true; const ms = R.low ? 1024 : 2048; if (R.sun.shadow.mapSize.x !== ms) { R.sun.shadow.mapSize.set(ms, ms); if (R.sun.shadow.map) { R.sun.shadow.map.dispose(); R.sun.shadow.map = null; } }
  if (was !== undefined && was !== R.low && level) R.field.fill(level.pk, level.list, R.low ? 1 : 0); applyLight(); if (!PP) makePP(); resize(); }
// after-effects: draw the scene into a texture, then blur and brighten copies of it, then put it all on screen
let PP = null;
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
function makePP() {
  const half = R.gl.extensions.has('EXT_color_buffer_float') || R.gl.extensions.has('EXT_color_buffer_half_float');
  const mk = (samples = 0) => new THREE.WebGLRenderTarget(4, 4, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, samples, depthBuffer: !!samples });
  const sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  PP = { main: mk(4), half: mk(), q1: mk(), q2: mk(), e1: mk(), e2: mk(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(), hdr: half };
  PP.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); PP.quad.frustumCulled = false; PP.scene.add(PP.quad);
  PP.down = sm(`uniform sampler2D tSrc; uniform vec2 uTex; uniform float uThr; varying vec2 vUv;
    void main(){ vec3 c=(texture2D(tSrc,vUv+uTex*vec2(-.5,-.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(.5,-.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(-.5,.5)).rgb+texture2D(tSrc,vUv+uTex*vec2(.5,.5)).rgb)*.25;
      if(uThr>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uThr,uThr+.35,l); } gl_FragColor=vec4(c,1.); }`, { tSrc: { value: null }, uTex: { value: new THREE.Vector2() }, uThr: { value: 0 } });
  PP.blur = sm(`uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){ vec3 c=texture2D(tSrc,vUv).rgb*.227; c+=(texture2D(tSrc,vUv+uDir*1.385).rgb+texture2D(tSrc,vUv-uDir*1.385).rgb)*.316; c+=(texture2D(tSrc,vUv+uDir*3.231).rgb+texture2D(tSrc,vUv-uDir*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
  const A_ = ART ? ART.post : { sat: 1.16, con: 1.05, vig: .75, tint: [1, 1, 1], glow: .9, tilt: 1, levels: 0, ink: 0, noise: 0 };
  PP.comp = sm(`uniform sampler2D tMain, tBlur, tGlow; uniform float uGlow, uTilt, uSat, uCon, uVig, uLev, uInk, uNoise, uAces, uExp, uLift; uniform vec3 uTint; uniform vec2 uPx; varying vec2 vUv;
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
    float lum(vec2 o){ return dot(texture2D(tMain,vUv+o*uPx).rgb,vec3(.3,.59,.11)); }
    float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 c=texture2D(tMain,vUv).rgb, b=texture2D(tBlur,vUv).rgb;
      float t=smoothstep(.6,1.,vUv.y)+(1.-smoothstep(0.,.16,vUv.y))*.55; c=mix(c,b,clamp(t*uTilt,0.,1.));
      c+=texture2D(tGlow,vUv).rgb*uGlow;
      vec2 d=vUv-.5; c*=max(0.,1.-dot(d,d)*uVig*(1.-uLift*.6));
      c*=uExp; if(uAces>.5) c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);   // film-like response: bright fire rolls off, darks stay rich
      c=srgb(max(c,0.)); c=pow(c,vec3(1./(.94+uLift*.62)));   // brightness setting: opens up the shadows far more than the highlights
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,uSat); c=(c-.5)*uCon+.5; c*=uTint;
      if(uLev>0.){ c=floor(c*uLev+.5)/uLev; }                                  // flat steps of colour, like printed ink
      if(uInk>0.){ float gx=lum(vec2(1.5,0.))-lum(vec2(-1.5,0.)), gy=lum(vec2(0.,1.5))-lum(vec2(0.,-1.5)); float e=smoothstep(.14,.34,length(vec2(gx,gy)));
        c=mix(c,vec3(.1,.07,.05),e*.75);                                       // drawn lines where shapes meet
        float pap=vn(gl_FragCoord.xy*.02)*.6+vn(gl_FragCoord.xy*.11)*.4; c*=.86+pap*.2; }   // paper
      c+=(h2(gl_FragCoord.xy)-.5)*uNoise;
      gl_FragColor=vec4(c,1.); }`, { tMain: { value: null }, tBlur: { value: null }, tGlow: { value: null }, uGlow: { value: A_.glow }, uTilt: { value: 1 }, uSat: { value: A_.sat }, uCon: { value: A_.con }, uVig: { value: A_.vig },
        uAces: { value: A_.aces || 0 }, uLift: { value: R.lift || 0 }, uExp: { value: A_.exp || 1 }, uLev: { value: A_.levels }, uInk: { value: A_.ink }, uNoise: { value: A_.noise }, uTint: { value: new THREE.Vector3(...A_.tint) }, uPx: { value: new THREE.Vector2() } });
  PP.tiltK = A_.tilt;
}
function pass(mat, src, dst) { PP.quad.material = mat; if (src) mat.uniforms.tSrc.value = src.texture; R.gl.setRenderTarget(dst); R.gl.render(PP.scene, PP.cam); }
function out(cam, tilt = 1) {
  const gl = R.gl; if (!R.hq || !PP) { gl.setRenderTarget(null); gl.render(R.scene, cam); return; }
  gl.setRenderTarget(PP.main); gl.render(R.scene, cam);
  const D = PP.down.uniforms, B = PP.blur.uniforms;
  D.uThr.value = 0; D.uTex.value.set(1 / PP.main.width, 1 / PP.main.height); pass(PP.down, PP.main, PP.half);
  D.uTex.value.set(1 / PP.half.width, 1 / PP.half.height); pass(PP.down, PP.half, PP.q1);
  B.uDir.value.set(1 / PP.q1.width, 0); pass(PP.blur, PP.q1, PP.q2); B.uDir.value.set(0, 1 / PP.q1.height); pass(PP.blur, PP.q2, PP.q1);
  D.uThr.value = PP.hdr ? 1.0 : .78; pass(PP.down, PP.half, PP.e1); D.uThr.value = 0;
  for (const k of [1, 2.2]) { B.uDir.value.set(k / PP.e1.width, 0); pass(PP.blur, PP.e1, PP.e2); B.uDir.value.set(0, k / PP.e1.height); pass(PP.blur, PP.e2, PP.e1); }
  const C = PP.comp.uniforms; C.tMain.value = PP.main.texture; C.tBlur.value = PP.q1.texture; C.tGlow.value = PP.e1.texture; C.uTilt.value = tilt * PP.tiltK; C.uPx.value.set(1 / PP.main.width, 1 / PP.main.height);
  PP.quad.material = PP.comp; gl.setRenderTarget(null); gl.render(PP.scene, PP.cam);
}
function crescentGeo() { const s = new THREE.Shape(); s.absarc(0, 0, 1, -1.2, 1.2, false); s.absarc(-.35, 0, .82, 1.05, -1.05, true); const g = new THREE.ShapeGeometry(s, 16); g.rotateX(-Math.PI / 2); return g; }
export function resize() {
  const w = innerWidth, h = innerHeight;
  // as sharp as the screen allows, up to about 2.6 million pixels
  R.gl.setPixelRatio(Math.min(devicePixelRatio || 1, 3, Math.sqrt((R.low ? 1.1e6 : 2.6e6) / (w * h))) * (R.dyn || 1)); R.gl.setSize(w, h, false);
  if (PP) { const v = R.gl.getDrawingBufferSize(new THREE.Vector2()), X = v.x, Y = v.y; PP.main.setSize(X, Y); PP.half.setSize(X >> 1, Y >> 1); for (const t of [PP.q1, PP.q2, PP.e1, PP.e2]) t.setSize(Math.max(1, X >> 2), Math.max(1, Y >> 2)); } R.cam.aspect = w / h; R.cam.updateProjectionMatrix(); R.portrait = h > w;
}
const camDH = () => { const c = LOOKS.cam; return R.portrait ? [c[0] * 1.26, c[1] * 1.38] : c; };
// keeps the game smooth: if frames run slow, draw at a slightly lower resolution; when there is room again, go back up
const PERF = { n: 0, sum: 0, last: 0 };
function watchPerf() { const now = performance.now(), dt = now - (PERF.last || now); PERF.last = now; if (dt > 200) return; PERF.sum += dt; PERF.n++;
  if (PERF.n >= 90) { const avg = PERF.sum / PERF.n; PERF.n = PERF.sum = 0; const d = R.dyn || 1;
    if (avg > 23 && d > .55) { R.dyn = Math.max(.55, d - .1); resize(); } else if (avg < 15 && d < 1) { R.dyn = Math.min(1, d + .05); resize(); } } }
function sendFX() { for (const k in FX) { const P = FX[k]; P.mesh.count = P.n; P.mesh.visible = P.n > 0; if (P.n) { upd(P.mesh.instanceMatrix, P.n, 16); upd(P.mesh.instanceColor, P.n, 3); } P.n = 0; } DEC.g.instanceCount = DEC.n; DEC.mesh.visible = DEC.n > 0; if (DEC.n) { upd(DEC.pos, DEC.n, 4); upd(DEC.col, DEC.n, 4); upd(DEC.ext, DEC.n, 4); } DEC.n = 0;
  for (const k in SPR) { const P = SPR[k]; P.g.instanceCount = P.n; P.mesh.visible = P.n > 0; if (P.n) { upd(P.pos, P.n, 4); upd(P.col, P.n, 4); upd(P.ext, P.n, 4); } P.n = 0; } }
function beginAll() { beginRigs(); if (HERO.rig) HERO.rig.begin(); if (PAL.rig) PAL.rig.begin(); for (const k in rigs) rigs[k].begin(); for (const k in stills) stills[k].begin(); }
function endAll() { sendRigs(R.gl); if (HERO.rig) HERO.rig.end(); if (PAL.rig) PAL.rig.end(); for (const k in rigs) rigs[k].end(); for (const k in stills) stills[k].end(); sendFX(); }
const VW = { l: 14, r: 20, n: 7, f: 22 }, vA = new THREE.Vector3();
// how far the camera sees over the ground, so that only what is in the picture is drawn
function viewSize(fx, fz) { const c = R.cam, hit = (x, y) => { vA.set(x, y, .5).unproject(c).sub(c.position).normalize(); const t = vA.y < -.02 ? -c.position.y / vA.y : 60; return [c.position.x + vA.x * Math.min(t, 60), c.position.z + vA.z * Math.min(t, 60)]; }; const a = hit(1, -1), b = hit(1, 1); VW.l = Math.abs(a[0] - fx); VW.r = Math.min(30, Math.abs(b[0] - fx)); VW.n = a[1] - fz; VW.f = Math.min(30, fz - b[1]); return VW; }
export function frame(t, focus, shake = 0) {
  watchPerf();
  if (R.cam.view && R.cam.view.enabled) R.cam.clearViewOffset();   // the guild shifts its picture to sit above the card; out here you stand in the middle
  uTime.value = t; const c = R.cam, [dist, hgt] = camDH(), cd = Math.hypot(dist, hgt), z = R.zoom || 1;
  R.scene.fog.near = cd * z + LOOKS.fogD[0]; R.scene.fog.far = cd * z + LOOKS.fogD[1]; R.torch.position.set(focus.x, 4.8, focus.z + 1.2);
  c.position.set(focus.x + (Math.random() - .5) * shake, hgt * z, focus.z + dist * z + (Math.random() - .5) * shake); c.lookAt(focus.x, 0, focus.z + (R.portrait ? .5 : 0)); c.updateMatrixWorld();
  sunAt(focus.x, focus.z - (R.portrait ? 4 : 2)); R.field.cull(focus.x, focus.z, viewSize(focus.x, focus.z));
  { const s = R.gl.getDrawingBufferSize(V2); vA.set(focus.x, .9, focus.z).project(c); uHero.value.set((vA.x * .5 + .5) * s.x, (vA.y * .5 + .5) * s.y, vA.z * .5 + .5 - .0006, s.y * .105); }
  if (level && level.braz) for (const b of level.braz) if (Math.abs(b.x - focus.x) < 19 && b.z - focus.z < 10 && focus.z - b.z < 24) { fx.flame(b.x, b.z, .8 + .1 * Math.sin(t * 9 + b.x), level.fire || '#ff8a3c', 1.28 * (b.s || 1) + (b.y || 0)); light(b.x, 2.5, b.z + .3, level.fire || '#ff8a3c', 6 * (.8 + .2 * Math.sin(t * 11 + b.x) * Math.sin(t * 6.1 + b.z))); }
  endAll(); placeLights(focus.x, focus.z); out(c); beginAll();
}
const V2 = new THREE.Vector2();
// the sun's shadow box follows the player, snapped to whole shadow texels so edges don't shimmer
function sunAt(x, z) { const st = 44 / R.sun.shadow.mapSize.x, sx = Math.round(x / st) * st, sz = Math.round(z / st) * st; R.sun.position.set(sx - 15, 28, sz + 11); R.sun.target.position.set(sx, 0, sz); R.sun.target.updateMatrixWorld(); }

// ---- the floor
let level = null;
export function clearLevel() { if (!level) return; for (const o of level.objs) { R.scene.remove(o); o.geometry.dispose(); o.material.dispose(); } level.mask.dispose(); R.field.clear(); level = null; }
export function buildLevel(map, region) {
  clearLevel(); if (R.region !== region) { freeRegion(); R.region = region; } const L = LAND[region], g = makeGround(map, L); level = { objs: g.objs, mask: g.mask, hAt: g.hAt, L }; for (const o of g.objs) R.scene.add(o);
  const list = dress(map, region, g, !R.low); level.list = list; level.pk = { main: PK[KIT[region].pack], common: PK.s0 };
  // braziers light the rooms
  level.braz = []; const cells = map.cells, W = map.W, ok = (x, z) => cells[Math.floor(z) * W + Math.floor(x)] === 1; for (const rm of map.rooms) for (const [dx, dz] of map.arena ? [[-8, -7], [8, -7], [-9, 5], [9, 5]] : [[-3.4, -2.8], [3.4, 2.4]]) { const x = rm.cx + dx, z = rm.cz + dz; if (ok(x, z) && ok(x + .6, z) && ok(x - .6, z) && !map.scenery.some(p => Math.hypot(p.x - x, p.z - z) < 1.4)) { level.braz.push({ x, z, s: 1 }); list.push({ k: 'brazier', x, y: g.hAt(x, z), z, s: 1, ry: 0 }); } }
  level.fire = { glasmuir: '#5ad8ff', vhalkenn: '#7ab8ff', teskaroth: '#b47aff', aurmouth: '#3affd0', duhrmarrow: '#ffa050', vale: '#ffc870', shore: '#ff9ad0', tally: '#ffe08a' }[region];
  R.field.fill(level.pk, list, R.low ? 1 : 0); R.field.cull(map.start.x, map.start.z, VW, 1);
  R.scene.fog.color.set(L.fog); R.scene.background.copy(R.scene.fog.color); applyLight();
  // the burning forest: some of the trees carry flames
  map.fires = region === 'brannoch' ? list.filter((p, i) => /^b_(dead|pine)/.test(p.k) && i % 3 === 0).map(p => ({ x: p.x, z: p.z, y: p.y, s: 1 + p.s * 1.1 })) : null;
}
export const groundAt = (x, z) => level && level.hAt ? level.hAt(x, z) : 0;

// ---- foes: which figure, and what light runs over it
const C = h => new THREE.Color(h);
const EMB = C('#ff5a14'), VIO = C('#9a5aff'), TEA = C('#2affc8'), BLU = C('#4aa0ff'), GRN = C('#6aff7a');
const FIG = { bones: { v: ['bones', 'bones2'] }, moth: { fly: 1 }, crow: { fly: 1 }, gharpy: { fly: 1, y: .9 }, cinderwing: { fly: 1, y: 1.0 }, shardwing: { fly: 1, glass: .9 }, giltmoth: { fly: 1 }, leaf: { fly: 1 }, tome: { fly: 1 },
  wight: { sway: .16 }, ashwraith: { sway: .16, crack: EMB, k: .5, cs: 3 }, lenswraith: { sway: .16 }, sealwraith: { sway: .16 }, chanter: { sway: .1 }, bellringer: { sway: .18 }, wolf: { crack: EMB, k: .45, cs: 3.4 }, hound: { crack: EMB, k: .35, cs: 4 }, troll: { crack: EMB, k: .95, cs: 2.0 }, giant: { crack: EMB, k: .9, cs: 1.5 }, ashmother: { crack: EMB, k: .9, cs: 1.7 }, stag: { crack: EMB, k: 1, cs: 1.7, die: 1.4 }, thornling: { crack: EMB, k: .6, cs: 5 },
  glassmite: { glass: 1 }, gspider: { glass: 1 }, cgolem: { glass: .9 }, maiden: { glass: .7, sway: .1 }, pgolem: { glass: 1 }, shardbeast: { glass: .6 }, colossus: { glass: 1, die: 1.6 }, wyrm: { glass: .45, die: 1.4 },
  sram: { crack: BLU, k: .25, cs: 4 }, thunderram: { crack: BLU, k: .6, cs: 2.2 }, thunderling: { crack: BLU, k: .6, cs: 4 }, rimebound: { glass: .25 }, rimegiant: { glass: .3 }, cairn: { crack: BLU, k: .55, cs: 1.8 }, choir: { die: 1.6, sway: .12 },
  ghound: { crack: VIO, k: .95, cs: 3.6 }, inkling: { crack: VIO, k: .4, cs: 5 }, inkmother: { crack: VIO, k: .7, cs: 1.9 }, sentinel: { crack: TEA, k: .30, cs: 2.4 }, theindex: { crack: VIO, k: .30, cs: 2 }, archivist: { die: 1.6, sway: .14 }, proofreader: { crack: C('#ff3a24'), k: .35, cs: 1.8 },
  misrew: { crack: TEA, k: .9, cs: 3 }, lgolem: { crack: TEA, k: .55, cs: 2 }, firstdebtor: { crack: TEA, k: .6, cs: 2.2 }, debtor: { crack: TEA, k: .25, cs: 4 }, keeper: { crack: TEA, k: .22, cs: 3 }, founder: { die: 1.8, sway: .1 }, boss: { die: 1.6, sway: .16 }, mother: { sway: .1 }, cmother: { sway: .12, crack: EMB, k: .25, cs: 4 }, collector: { sway: .1 }, bailiff: { sway: .1 }, mirrorwright: { sway: .1 }, scribe: { sway: .08 },
  seedling: { sway: .12 }, puffseed: { fly: 1, y: .15, glass: .25 }, mossback: { crack: GRN, k: .3, cs: 2 }, mossking: { crack: GRN, k: .5, cs: 1.6 }, whitehart: { crack: C('#ffd86a'), k: .4, cs: 2 }, oldoak: { crack: C('#ffc84a'), k: .6, cs: 1.3, die: 1.8, sway: .1 },
  moonjelly: { fly: 1, y: .2, glass: .55 }, reefeel: { fly: 1, y: .7 }, lureeye: { fly: 1, y: .2, crack: C('#5affc8'), k: .3, cs: 3 }, bellmother: { fly: 1, y: .3, glass: .5 }, reefking: { crack: C('#5affe0'), k: .4, cs: 1.4 }, tidesinger: { sway: .12 }, leviathan: { crack: C('#4ad8ff'), k: .55, cs: 1.2, die: 1.8 }, coralman: { crack: C('#ff9ab0'), k: .25, cs: 2 },
  tallymark: { fly: 1 }, openeye: { fly: 1, y: .2 }, openaccount: { fly: 1, y: .4, crack: C('#ffd86a'), k: .5, cs: 1.8 }, counter: { crack: C('#ffd86a'), k: .25, cs: 3 }, hollowgiant: { crack: C('#ffd86a'), k: .45, cs: 1.8 }, borrower: { sway: .1 }, secondcounter: { crack: C('#5affe0'), k: .35, cs: 1.8 }, firstcounter: { crack: C('#ffd86a'), k: .5, cs: 1.3, die: 1.8 } };
const SPAWN = { grave: 'd_spawn', nest: 'b_spawn', spire: 'g_spawn', eyrie: 'v_spawn', lectern: 't_spawn', mark: 'a_spawn', stump: 'o_spawn', clutch: 'c_spawn', countstone: 'n_spawn' };
// how a boss's moves are named in the files, for the moves it makes in the game
const ACT = { sweep: 'attack', volley: 'summon', summon: 'summon', slam: 'slam', charge: 'attack', ring: 'attack', call: 'call', stamp: 'attack', beams: 'beams', rain: 'call', verse: 'attack', chorus: 'attack', breath: 'attack', drift: 'walk', shelve: 'shelve', redact: 'attack', silence: 'attack', fee: 'fee', debt: 'attack', collect: 'call', foreclose: 'attack', rewound: 'call' };
export const figOf = (type, v = 0) => { const F = FIG[type]; return F && F.v ? F.v[v % F.v.length] : type; };
export function readyFoes(types) { for (const t of types) { if (SPAWN[t]) still(SPAWN[t], 24); else for (let v = 0; v < 2; v++) rig(figOf(t, v)); } }
// how tall a foe stands, for numbers, bars and aiming
const grow = h => h < 1 ? 1.42 : h < 1.5 ? 1.3 : h < 2.3 ? 1.2 : 1.08;   // figures stand a little larger than life, the small ones most
export function tall(e) { const m = modelOf(figOf(e.type, e.v)); return m ? m.h * (e.size || 1) * grow(m.h) : 1.6; }
const ST = {}, S01 = x => Math.max(0, Math.min(1, x));
function pathOf(e) { const H = e.hist; return d => { let n = H.length - 1, x = e.x, y = e.y, z = e.z; if (d < 0) { const q = H[Math.max(0, n - 2)] || e, dx = x - q.x, dy = y - q.y, dz = z - q.z, l = Math.hypot(dx, dy, dz) || 1; return [x - dx / l * d, y - dy / l * d + .9, z - dz / l * d]; } for (; n >= 0; n--) { const q = H[n], l = Math.hypot(x - q.x, y - q.y, z - q.z); if (l > d && l > 1e-4) { const k = d / l; return [x + (q.x - x) * k, y + (q.y - y) * k + .9, z + (q.z - z) * k]; } d -= l; x = q.x; y = q.y; z = q.z; } return [x, y - d + .9, z]; }; }
export function foe(e, t, dt, extra) { const type = e.type, F = FIG[type] || {}, sp = SPAWN[type]; const s = e.size || 1; if (sp) { thing(sp, e.x, 0, e.z, 0, s * (1 + .03 * Math.sin(t * 3 + e.x)), null, .7 + .3 * Math.sin(t * 2.4 + e.z), 1, S01(e.fl * 6)); return; }
  const g = rig(figOf(type, e.v)); if (!g) return; const s1 = s * grow(g.m.h), st = ST; st.t = t; st.seed = e.v * .27 + (e.sd ??= Math.random()); const spd = e.mv || 0; e._mv = (e._mv || 0) + (Math.min(1, spd * 1.3) - (e._mv || 0)) * Math.min(1, dt * 9); st.mv = e._mv < .02 ? 0 : e._mv; e._ph = ((e._ph || 0) + dt * (e.spd || 3) / (g.m.clips.walk.sp || 3) / g.m.clips.walk.d * (spd ? 1 : .6) * (F.fly ? 1.2 : 1)) % 64; st.ph = e._ph;
  let at = -1, act = 'attack'; if (e.act && e.boss) { const a = e.act; a.T ??= Math.max(.2, a.t); act = ACT[a.k] || 'attack'; const u = 1 - Math.max(0, a.t) / a.T; at = a.T > 1.7 ? .22 + .5 * (.5 - .5 * Math.cos(u * 6.283 * Math.round(a.T / .9))) : u * .52; e._f = at; e._fa = act; } else if (e._f > 0) { e._f += dt * 1.6; at = e._f; act = e._fa; if (e._f >= 1) e._f = 0; } else if (e.wind != null) { at = S01(1 - e.wind / .35) * .5; e._f = at; e._fa = 'attack'; } else if (e.charge || e.breath) { at = .28; } else if (e.at > 0) at = e.ranged ? .36 + .64 * (1 - e.at) : S01(1 - e.at);
  st.at = at; st.act = act; st.walk = 'walk'; st.idle = 'idle'; st.dead = 0; st.hurt = S01(e.fl * 6) * (e.boss ? .15 : .8); st.fl = S01(e.fl * 6) + (e.stun > 0 ? .25 : 0); st.sway = F.sway ?? .05; st.glow = 1.15 + (e.boss ? .25 * Math.sin(t * 3) : 0); st.tint = e.slowT > 0 ? SLOW : null; st.lean = 0; st.turn = 0; st.path = null;
  st.glass = F.glass || 0; if (e.elite) { st.crack = extra; st.crackK = 1.1; st.crackS = 2.4; } else { st.crack = F.crack || null; st.crackK = F.k || 1; st.crackS = F.cs || 3; }
  let y = (F.y || 0) + (e.y > 0 ? e.y : 0); st.dz = 1; if (e.rise > 0) { const k = S01(1 - e.rise / (e.rise0 ??= Math.max(.3, e.rise))); if (F.fly) { st.dz = k; } else { y -= (1 - k) * g.m.h * s1 * .9; } }
  if (e.sink) { if (e.hidden) return; y -= e.sink * g.m.h * s1 * .97; }
  if (type === 'leviathan') { const cx = Math.cos(e.face), sx = Math.sin(e.face); for (const q of [-1, 1]) { st.seed = .37 * q + .5; g.draw(e.x + cx * 1.75 * q - sx * .5, y, e.z - sx * 1.75 * q - cx * .5, e.face - q * .22, s1 * .66, st); } st.seed = 0; }
  if (type === 'wyrm') { if (!e.hist || e.y < -.8 && !e.hist.length) return; st.path = pathOf(e); st.len = g.m.p0[(g.m.nj - 1) * 3 + 2]; let mx = -99; for (let j = 0; j < g.m.nj; j++) mx = Math.max(mx, g.m.p0[j * 3 + 2]); st.len = mx + .3; g.draw(0, 0, 0, 0, 1, st); return; }
  g.draw(e.x, y, e.z, e.face, s1, st); }
const SLOW = C('#9ab0ff');
// ---- what is left of them: they fall, then burn away from the feet up
const DEADS = []; export function fell(e, rune) { const type = e.type, sp = SPAWN[type]; if (DEADS.length > 40) DEADS.shift(); const F = FIG[type] || {}, m = modelOf(figOf(type, e.v)); DEADS.push({ type, id: sp || figOf(type, e.v), sp, x: e.x, y: (F.y || 0) + (e.y > 0 ? e.y : 0), z: e.z, face: e.face || 0, s: e.size || 1, t: 0, T: F.die || (e.named ? 1.0 : .55), sd: e.sd || 0, F, kx: e.kbx || 0, kz: e.kbz || 0, hist: e.hist, e: type === 'wyrm' ? { x: e.x, y: e.y, z: e.z, hist: e.hist } : null, m }); }
export const clearFell = () => { DEADS.length = 0; };
export function drawFell(t, dt) { for (const d of DEADS) { d.t += dt; const u = d.t / d.T, burn = S01((d.t - d.T * .8) / .55); d.x += d.kx * dt * 3; d.z += d.kz * dt * 3; d.kx *= .9; d.kz *= .9; if (d.F.fly) d.y = Math.max(0, d.y - dt * 2.2); const dz = 1 - burn; if (d.sp) { thing(d.sp, d.x, -burn * .5, d.z, 0, d.s, null, 1 - burn, Math.max(.01, dz)); continue; } const g = rig(d.id); if (!g || dz <= 0) continue; const st = ST; st.t = t; st.seed = d.sd; st.mv = 0; st.ph = 0; st.at = -1; st.dead = S01(u); st.hurt = 0; st.fl = 0; st.sway = .02; st.glow = 1.1 * dz; st.tint = null; st.lean = 0; st.turn = 0; st.glass = d.F.glass || 0; st.crack = d.F.crack || null; st.crackK = (d.F.k || 1) * dz; st.crackS = d.F.cs || 3; st.dz = Math.max(.012, dz); st.path = null; if (d.e) { d.e.y -= dt * 1.5; st.path = pathOf(d.e); let mx = -99; for (let j = 0; j < g.m.nj; j++) mx = Math.max(mx, g.m.p0[j * 3 + 2]); st.len = mx + .3; g.draw(0, 0, 0, 0, 1, st); } else g.draw(d.x, d.y, d.z, d.face, d.s * grow(g.m.h), st); }
  for (let i = DEADS.length - 1; i >= 0; i--) if (DEADS[i].t > DEADS[i].T * .8 + .56) DEADS.splice(i, 1); }

// ---- the wizard: put together from the pieces you wear. The files arrive on their own time; until then the last figure stays.
const HERO = { key: '', rig: null, tip: [0, 1.6, 0], wr: 0 }, TP = [0, 0, 0];
// what floats at the wizard's left shoulder: [piece, height, turn, size, spin, brightness, its own light, light height, light size, plain light, light strength]
const OFFH = [['x_ball', 1.0, 0, 1.25, .8, 1.5, null, 0, .55, '#7ad8ff', .5], ['x_book', 1.02, .35, .85, 0, 1.05, '#ffe0a0', .1, .5, '', .22], ['x_lamp', .8, 0, 1.3, 0, 1.6, '#ffb050', .12, .8, '', .55]];
export function setHero(look) { HERO.off = (look && look.off) || 0; HERO.offc = look && look.offc ? cc(look.offc) : null; const L = look ? tidy(look) : null, key = L ? JSON.stringify(L) : ''; if (key === HERO.key) return; HERO.key = key; if (!L) { if (HERO.rig) HERO.rig.free(); HERO.rig = null; return; }
  return Promise.all([need('h_' + L.race), need('fx')]).then(() => { if (HERO.key !== key) return; const m = heroModel(PK['h_' + L.race], L, PK.fx); if (HERO.rig) HERO.rig.free(); HERO.rig = new Rig(m, R.scene, 3, 0); HERO.wr = m.names.indexOf('wR'); HERO.lh = m.names.indexOf('handL'); HERO.now = key; }).catch(e => { console.error('hero', e); if (HERO.key === key) HERO.key = ''; }); }
export const heroReady = () => !!HERO.rig;
const OS = {}; function pose(o) { const st = OS; st.t = o.t; st.seed = o.seed || 0; st.ph = o.ph || 0; st.mv = o.mv || 0; st.at = o.at ?? -1; st.act = o.act || 'attack'; st.walk = 'walk'; st.idle = o.idle || 'idle'; st.dead = o.dead || 0; st.hurt = o.hurt || 0; st.fl = o.fl || 0; st.sway = o.sway ?? .06; st.glow = o.glow ?? 1.15; st.tint = o.tint || null; st.lean = o.lean || 0; st.turn = o.turn || 0; st.glass = 0; st.crack = o.crack || null; st.crackK = o.crackK || 1; st.crackS = o.crackS || 3; st.dz = o.dz ?? 1; st.path = null; return st; }
// draws the wizard and says where the head of the staff is, for its light and for the spells that leave it
const HK = 1.2; export function hero(o) { const g = HERO.rig, s = (o.s || 1) * HK, c = Math.cos(o.ry || 0), n = Math.sin(o.ry || 0); if (!g) return [o.x + n * .5, (o.y || 0) + 1.5, o.z + c * .5]; g.draw(o.x, o.y || 0, o.z, o.ry || 0, s, pose(o)); if (HERO.off) { const k = OFFH[HERO.off - 1], t = o.t || 0, tx = o.x + c * .86 - n * .1, tz = o.z - n * .86 - c * .1, dt = Math.min(.1, Math.max(0, t - (HERO.ot || 0))); HERO.ot = t; if (HERO.ox == null || Math.hypot(tx - HERO.ox, tz - HERO.oz) > 3 || !dt) { HERO.ox = tx; HERO.oz = tz; } else { const q = 1 - Math.exp(-dt * 9); HERO.ox += (tx - HERO.ox) * q; HERO.oz += (tz - HERO.oz) * q; } const y = (o.y || 0) + (k[1] + .06 * Math.sin(t * 2.1)) * s, dz = o.dz ?? 1; if (dz > .3) { thing(k[0], HERO.ox, y, HERO.oz, (o.ry || 0) + k[2] + (k[4] ? t * k[4] : .12 * Math.sin(t * 1.3)), k[3] * s, HERO.offc, k[5]); fx.glow(HERO.ox, y + k[7], HERO.oz, k[8], k[6] || HERO.offc || k[9], k[10]); } } if (!g.m.tip) return [o.x, 1.4, o.z]; jointAt(HERO.wr, g.m.tip[0], g.m.tip[1], g.m.tip[2], g.m.p0, TP); return [o.x + (TP[0] * c + TP[2] * n) * s, (o.y || 0) + TP[1] * s, o.z + (TP[2] * c - TP[0] * n) * s]; }
// anyone else on two legs, or a familiar on none
export function figure(id, o) { const g = rig(id, o.max || 8); if (!g) return null; g.draw(o.x, o.y || 0, o.z, o.ry || 0, (o.s || 1) * (o.k ?? grow(g.m.h)), pose(o)); return g.m; }
export const stride = (id, spd) => { const m = id === 'hero' ? HERO.rig && HERO.rig.m : modelOf(id), w = m && m.clips.walk; return w ? spd / (w.sp || 3) / w.d / (id === 'hero' ? HK : grow(m.h)) : spd * .35; };
export const lenOf = (id, act) => { const m = id === 'hero' ? HERO.rig && HERO.rig.m : modelOf(id), c = m && m.clips[act]; return c ? c.d : .7; };

// ---- the menus: a dark stage before the guild street is in, and the street itself (street.js)
export function menu(on) { R.menu = on; if (on) { clearLevel(); R.scene.background.set('#05070c'); R.scene.fog.color.copy(R.scene.background); R.scene.fog.near = 9; R.scene.fog.far = 34; applyLight(); } }
export function shoot(c, x, z, tilt = 0) { if (R.skip) return dropFrame(); sunAt(x, z); uHero.value.set(-999, -999, 1, 0); endAll(); placeLights(x, z); out(c, tilt); beginAll(); }
export const setStreet = (on, dawn = 0) => { R.street = on; R.dawn = dawn; applyLight(); };
// a frame that was worked out but not painted (used when testing at speed)
export function dropFrame() { beginAll(); for (const k in FX) FX[k].n = 0; DEC.n = 0; for (const k in SPR) SPR[k].n = 0; lightWant = []; }
export const heroIs = look => !!HERO.rig && HERO.now === JSON.stringify(tidy(look));

// ---- a friend's wizard
const PAL = { key: '', rig: null, wr: 0 };
export function setFriend(look) { const L = look ? tidy(look) : null, key = L ? JSON.stringify(L) : ''; if (key === PAL.key) return; PAL.key = key; if (!L) { if (PAL.rig) PAL.rig.free(); PAL.rig = null; return; }
  return Promise.all([need('h_' + L.race), need('fx')]).then(() => { if (PAL.key !== key) return; const m = heroModel(PK['h_' + L.race], L, PK.fx); if (PAL.rig) PAL.rig.free(); PAL.rig = new Rig(m, R.scene, 2, 0); PAL.wr = m.names.indexOf('wR'); }).catch(e => { console.error('friend', e); if (PAL.key === key) PAL.key = ''; }); }
export function friend(o) { const g = PAL.rig, s = HK, c = Math.cos(o.ry || 0), n = Math.sin(o.ry || 0); if (!g) return [o.x, 1.5, o.z]; g.draw(o.x, 0, o.z, o.ry || 0, s, pose(o)); if (!g.m.tip) return [o.x, 1.4, o.z]; jointAt(PAL.wr, g.m.tip[0], g.m.tip[1], g.m.tip[2], g.m.p0, TP); return [o.x + (TP[0] * c + TP[2] * n) * s, TP[1] * s, o.z + (TP[2] * c - TP[0] * n) * s]; }
