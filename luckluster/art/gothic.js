// The Crypt style, as a kit: the wizard, the monsters, fire and the fight are here; each layout (layouts.js) brings its own ground, light and setting.
import * as T from '../../vendor/three.module.min.js';
import { makeSim } from './sim.js';
export function run(L) {
// Take 1: a sunken crypt at night. Realistic proportions, physically lit stone and cloth, no outlines; the only warm light is fire.
const R = new T.WebGLRenderer({ antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = L.exposure || 1.45; document.body.appendChild(R.domElement);
const S = new T.Scene(); S.background = new T.Color(L.fog[0]); S.fog = new T.FogExp2(L.fog[0], L.fog[1]);
const cam = new T.PerspectiveCamera(36, 1, .1, 120);
const fit = () => { R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; fit(); addEventListener('resize', fit);
const rnd = (a, b) => a + Math.random() * (b - a);
const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .88, metalness: 0, ...o });
const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };

// ---- floor: each layout paints its own ground, with a matching height picture so light catches it, and an optional glow picture
const cv = document.createElement('canvas'), bv = document.createElement('canvas'), ev = document.createElement('canvas'); for (const c of [cv, bv, ev]) c.width = c.height = 1024; const g = cv.getContext('2d'), b = bv.getContext('2d'), eg = ev.getContext('2d');
eg.fillStyle = '#000'; eg.fillRect(0, 0, 1024, 1024); L.paint(g, b, rnd, eg);
const ft = new T.CanvasTexture(cv), fb = new T.CanvasTexture(bv), fe = new T.CanvasTexture(ev); for (const t of [ft, fb, fe]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(L.floor.repeat, L.floor.repeat); t.anisotropy = 8; } ft.colorSpace = fe.colorSpace = T.SRGBColorSpace;
const floor = add(S, new T.PlaneGeometry(90, 90), M('#ffffff', { map: ft, bumpMap: fb, bumpScale: L.floor.bump, roughness: L.floor.rough, metalness: L.floor.metal || 0, ...(L.floor.glow ? { emissive: '#ffffff', emissiveMap: fe, emissiveIntensity: L.floor.glow } : {}) }), 0, 0, 0, -Math.PI / 2); floor.castShadow = false;

// ---- light: cold moon through a broken roof, and braziers
S.add(new T.AmbientLight(L.ambient[0], L.ambient[1]));
const moon = new T.DirectionalLight(L.moon[0], L.moon[1]); moon.position.set(-9, 16, 5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 50 }); moon.shadow.bias = -.0004; S.add(moon);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const glow = (p, col, s, x = 0, y = 0, z = 0, op = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); sp.scale.setScalar(s); sp.position.set(x, y, z); p.add(sp); return sp; };

// ---- the crypt: pillars, a broken arch, sarcophagi, braziers, bones
const stone = M('#6b665e', { roughness: .95 }), stoneD = M('#45423d', { roughness: .95 }), iron = M('#22201f', { roughness: .5, metalness: .8 }), bone = M('#cfc5a6', { roughness: .7 });
function pillar(x, z, h = 4.6, broken = 0) { const p = grp(S, x, 0, z); add(p, new T.BoxGeometry(1.3, .35, 1.3), stoneD, 0, .17, 0); add(p, new T.CylinderGeometry(.5, .56, .3, 12), stone, 0, .5, 0);
  const hh = broken ? h * rnd(.3, .55) : h; add(p, new T.CylinderGeometry(.4, .44, hh, 14), stone, 0, .65 + hh / 2, 0);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(p, new T.BoxGeometry(.05, hh, .05), stoneD, Math.sin(a) * .43, .65 + hh / 2, Math.cos(a) * .43); }
  if (!broken) { add(p, new T.CylinderGeometry(.62, .42, .35, 12), stone, 0, .65 + hh + .17, 0); add(p, new T.BoxGeometry(1.35, .25, 1.35), stoneD, 0, .65 + hh + .47, 0); }
  else { add(p, new T.DodecahedronGeometry(.42), stone, .15, .65 + hh, 0, .5, .3, .2); for (let i = 0; i < 4; i++) add(S, new T.DodecahedronGeometry(rnd(.15, .4)), stone, x + rnd(-1.4, 1.4), .15, z + rnd(-1.4, 1.4), rnd(0, 3), rnd(0, 3), 0); } return p; }
function sarcophagus(x, z, ry) { const p = grp(S, x, 0, z); p.rotation.y = ry; add(p, new T.BoxGeometry(1.25, .2, 2.6), stoneD, 0, .1, 0); add(p, new T.BoxGeometry(1.05, .7, 2.4), stone, 0, .55, 0);
  const lid = add(p, new T.BoxGeometry(1.15, .16, 2.5), stoneD, .22, .98, .1, 0, .16, .05); add(lid, new T.BoxGeometry(.14, .06, 1.3), stone, 0, .1, 0); add(lid, new T.BoxGeometry(.6, .06, .14), stone, 0, .1, -.3);
  for (let i = 0; i < 4; i++) add(p, new T.BoxGeometry(.08, .5, .3), stoneD, i < 2 ? -.54 : .54, .55, i % 2 ? .7 : -.7); }
const fires = [];
function brazier(x, z, shadow) { const p = grp(S, x, 0, z); for (let i = 0; i < 3; i++) { const a = i * 2.094; add(p, new T.CylinderGeometry(.03, .04, 1.3, 5), iron, Math.sin(a) * .22, .62, Math.cos(a) * .22, Math.cos(a) * .28, 0, -Math.sin(a) * .28); }
  add(p, new T.SphereGeometry(.36, 14, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), iron, 0, 1.4, 0); add(p, new T.TorusGeometry(.36, .035, 6, 16), iron, 0, 1.4, 0, Math.PI / 2);
  add(p, new T.SphereGeometry(.28, 10, 6), new T.MeshBasicMaterial({ color: '#ff5a14' }), 0, 1.36, 0).scale.y = .35;
  const L = new T.PointLight('#ff8a3c', 32, 13, 1.8); L.position.set(0, 2.0, 0); if (shadow) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -.002; } p.add(L);
  const f = { L, base: 32, tongues: [], x, z }; for (let i = 0; i < 4; i++) f.tongues.push(glow(p, i % 2 ? '#ffb24a' : '#ff6a1c', .9, 0, 1.6, 0)); glow(p, '#ff7a2a', 3.4, 0, 1.7, 0, .35); fires.push(f); }

function bones(n, sx = 9, sz = 8) { for (let i = 0; i < n; i++) { const x = rnd(-sx, sx), z = rnd(-sz, sz); if (Math.random() < .4) { const sk = add(S, new T.SphereGeometry(.13, 10, 8), bone, x, .12, z, rnd(-.6, .6), rnd(0, 6), 0); add(sk, new T.BoxGeometry(.14, .07, .12), bone, 0, -.1, .06); } else add(S, new T.CylinderGeometry(.025, .025, rnd(.3, .6), 5), bone, x, .03, z, Math.PI / 2, 0, rnd(0, 3)); } }
function candles(n) { for (let i = 0; i < n; i++) { const x = rnd(-8, 8), z = rnd(-7, 7), c = add(S, new T.CylinderGeometry(.04, .05, rnd(.15, .4), 6), M('#d8cfb4'), x, .12, z); glow(c, '#ffb866', .5, 0, .3, 0, .9); } }
// a fire anywhere: on a tree, a log, the ground. It flickers, throws embers and smoke, and lights what is near it.
function flame(x, y, z, s = 1, shadow = 0, lit = 1) { const p = grp(S, x, 0, z); const Lt = new T.PointLight('#ff8a3c', lit ? 30 * s : 0, 12 * s, 1.8); Lt.position.set(0, y + .6, 0); if (shadow) { Lt.castShadow = true; Lt.shadow.mapSize.set(1024, 1024); Lt.shadow.bias = -.002; } if (lit) p.add(Lt);
  const f = { L: Lt, base: lit ? 30 * s : 0, tongues: [], x, z, y0: y, s }; for (let i = 0; i < 4; i++) f.tongues.push(glow(p, i % 2 ? '#ffb24a' : '#ff6a1c', .9 * s, 0, y, 0)); glow(p, '#ff7a2a', 3.4 * s, 0, y + .2, 0, .3); fires.push(f); return f; }
// ---- the wizard: tall, hooded, the face lost in shadow but for two eyes; layered robe, mantle, an iron staff that carries a coal
const cloth = M('#2a2233', { roughness: 1 }), cloth2 = M('#3a2f47', { roughness: 1 }), crim = M('#6e1a1c', { roughness: .9 }), gold = M('#a8843a', { roughness: .4, metalness: .8 }), leather = M('#3a281a');
const lathe = (pts, seg = 20) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
const wiz = grp(S); const wb = grp(wiz);
add(wb, lathe([[.52, 0], [.46, .06], [.4, .3], [.31, .7], [.25, 1.0], [.27, 1.25], [.2, 1.46]]), cloth);
add(wb, lathe([[.56, .0], [.5, .02], [.44, .22]]), crim);                                         // hem band
for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; add(wb, new T.ConeGeometry(.07, .22, 4), cloth, Math.sin(a) * .5, .05, Math.cos(a) * .5, Math.PI, a, 0); }   // tattered hem
add(wb, lathe([[.4, 1.16], [.36, 1.3], [.26, 1.42], [.14, 1.52]]), cloth2);                        // mantle
add(wb, new T.TorusGeometry(.385, .025, 6, 20), gold, 0, 1.17, 0, Math.PI / 2);
add(wb, new T.TorusGeometry(.275, .035, 6, 18), leather, 0, .98, 0, Math.PI / 2); add(wb, new T.BoxGeometry(.09, .08, .03), gold, 0, .98, .28);
add(wb, new T.BoxGeometry(.16, .2, .07), M('#4a1418'), -.27, .86, .1, 0, -.4, .1); add(wb, new T.BoxGeometry(.15, .19, .075), M('#c8bc98'), -.275, .86, .1, 0, -.4, .1);   // a chained book
add(wb, new T.SphereGeometry(.07, 8, 6), leather, .26, .88, .12);
const head = grp(wb, 0, 1.63, 0);
add(head, new T.SphereGeometry(.2, 18, 14, .75, 6.283 - 1.5), cloth2, 0, 0, -.02, 0, -Math.PI / 2, 0).scale.set(1.08, 1.18, 1.2);   // the cowl, open to the front
add(head, new T.ConeGeometry(.12, .34, 8), cloth2, 0, .12, -.24, -2.0, 0, 0);
add(head, new T.SphereGeometry(.15, 12, 10), new T.MeshBasicMaterial({ color: '#020203' }), 0, -.01, .02);                         // nothing to see under it
for (const s of [-1, 1]) add(head, new T.SphereGeometry(.014, 6, 6), new T.MeshBasicMaterial({ color: '#bfe0ff' }), s * .055, .0, .16);
glow(head, '#7fb0ff', .22, 0, 0, .17, .5);
const armL = grp(wb, -.27, 1.34, 0), armR = grp(wb, .27, 1.34, 0);
for (const a of [armL, armR]) { add(a, new T.CylinderGeometry(.075, .13, .62, 10), cloth2, 0, -.3, 0); add(a, new T.SphereGeometry(.05, 8, 6), M('#8a7a6a'), 0, -.64, 0); }
armL.rotation.set(-.15, 0, .16); armR.rotation.set(-.9, 0, -.12);
const staff = grp(armR, 0, -.64, 0); staff.rotation.x = .9;
add(staff, new T.CylinderGeometry(.022, .028, 2.1, 6), iron, 0, .35, 0);
for (let i = 0; i < 4; i++) { const t = add(staff, new T.TorusGeometry(.1, .012, 5, 10, Math.PI), iron, 0, 1.5, 0, 0, i * .785, Math.PI / 2); t.scale.y = 1.5; }
const coal = add(staff, new T.SphereGeometry(.06, 10, 8), new T.MeshBasicMaterial({ color: '#ffb24a' }), 0, 1.5, 0); const coalGlow = glow(staff, '#ff8a2a', .9, 0, 1.5, 0, .8);
const staffL = new T.PointLight('#ffa050', 9, 8, 1.8); staffL.position.set(0, 1.5, 0); staff.add(staffL);

// ---- monsters: a skeleton built bone by bone, and a hunched ghoul
function skeleton() { const p = new T.Group(), q = grp(p); p.userData = { legs: [], arms: [] };
  add(q, new T.BoxGeometry(.24, .1, .12), bone, 0, .78, 0); add(q, new T.CylinderGeometry(.025, .025, .5, 5), bone, 0, 1.03, 0);
  for (let i = 0; i < 4; i++) { const r = add(q, new T.TorusGeometry(.13 - i * .012, .014, 4, 12), bone, 0, 1.2 - i * .075, 0, Math.PI / 2 + .15); r.scale.y = .7; }
  add(q, new T.BoxGeometry(.34, .04, .05), bone, 0, 1.27, 0);
  const h = grp(q, 0, 1.44, 0); add(h, new T.SphereGeometry(.105, 12, 10), bone).scale.set(.9, 1, 1.05); add(h, new T.BoxGeometry(.12, .06, .1), bone, 0, -.1, .03);
  for (const s of [-1, 1]) { add(h, new T.SphereGeometry(.03, 6, 6), new T.MeshBasicMaterial({ color: '#000' }), s * .04, .01, .085); add(h, new T.SphereGeometry(.01, 5, 5), new T.MeshBasicMaterial({ color: '#ff3a1a' }), s * .04, .01, .1); }
  for (const s of [-1, 1]) { const L = grp(q, s * .09, .76, 0); add(L, new T.CylinderGeometry(.022, .018, .38, 5), bone, 0, -.19, 0); const K = grp(L, 0, -.38, 0); add(K, new T.CylinderGeometry(.018, .015, .38, 5), bone, 0, -.19, 0); add(K, new T.BoxGeometry(.05, .03, .13), bone, 0, -.38, .04); p.userData.legs.push([L, K, s]);
    const A = grp(q, s * .18, 1.27, 0); add(A, new T.CylinderGeometry(.018, .016, .3, 5), bone, 0, -.15, 0); const E = grp(A, 0, -.3, 0); add(E, new T.CylinderGeometry(.016, .013, .28, 5), bone, 0, -.14, 0); p.userData.arms.push([A, E, s]);
    if (s > 0) { add(E, new T.BoxGeometry(.035, .7, .012), M('#5a4a3a', { metalness: .7, roughness: .6 }), 0, -.55, .02); add(E, new T.BoxGeometry(.16, .025, .03), iron, 0, -.24, .02); }
    else { const sh = add(E, new T.CylinderGeometry(.2, .2, .025, 10), M('#3a2c20'), -.03, -.2, .03, 0, 0, Math.PI / 2); add(sh, new T.SphereGeometry(.05, 6, 6), iron, 0, .03, 0); } }
  p.traverse(o => { if (o.isMesh) o.castShadow = true; }); return p; }
function ghoul() { const p = new T.Group(), q = grp(p), flesh = M('#5d6654', { roughness: .75 }), fleshD = M('#3f4638'); p.userData = { legs: [], arms: [] };
  add(q, new T.SphereGeometry(.42, 14, 10), flesh, 0, 1.0, -.05).scale.set(1.15, .95, .9); add(q, new T.SphereGeometry(.3, 12, 8), fleshD, 0, 1.3, -.22);   // back and hump
  add(q, lathe([[.4, .55], [.36, .78], [.3, .95]], 10), M('#2e2620'), 0, 0, 0);                                                                            // rags
  const h = grp(q, 0, 1.22, .34); add(h, new T.SphereGeometry(.17, 12, 10), flesh).scale.set(.95, 1, 1.1); add(h, new T.BoxGeometry(.2, .09, .16), fleshD, 0, -.14, .06, .3);
  for (const s of [-1, 1]) { add(h, new T.SphereGeometry(.022, 6, 6), new T.MeshBasicMaterial({ color: '#e8ff5a' }), s * .07, .03, .15); for (let i = 0; i < 2; i++) add(h, new T.ConeGeometry(.012, .05, 4), bone, s * (.03 + i * .04), -.1, .14, Math.PI); }
  glow(h, '#d8ff4a', .3, 0, .03, .16, .5);
  for (const s of [-1, 1]) { const A = grp(q, s * .45, 1.12, .05); add(A, new T.CylinderGeometry(.1, .075, .6, 8), flesh, 0, -.3, 0); const E = grp(A, 0, -.6, 0); add(E, new T.CylinderGeometry(.07, .09, .55, 8), fleshD, 0, -.27, 0); for (let i = -1; i <= 1; i++) add(E, new T.ConeGeometry(.02, .14, 4), bone, i * .04, -.6, .03, Math.PI); A.rotation.z = s * .22; p.userData.arms.push([A, E, s]);
    const L = grp(q, s * .2, .55, 0); add(L, new T.CylinderGeometry(.12, .09, .55, 8), fleshD, 0, -.27, 0); add(L, new T.BoxGeometry(.16, .07, .26), fleshD, 0, -.52, .06); p.userData.legs.push([L, L, s]); }
  p.traverse(o => { if (o.isMesh) o.castShadow = true; }); return p; }

// ---- effects: embers, flash, scattered bones, scorch marks
const parts = []; const sprMat = (col) => new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
function ember(x, y, z, col, s, life, vx = 0, vy = 0, vz = 0, grav = 0) { const sp = new T.Sprite(sprMat(col)); sp.position.set(x, y, z); sp.scale.setScalar(s); S.add(sp); parts.push({ o: sp, vx, vy, vz, grav, t: 0, T: life, s }); }
const smokeMat = () => new T.SpriteMaterial({ map: glowTex, color: '#1a1614', depthWrite: false, transparent: true, opacity: .5 });
function smoke(x, y, z) { const sp = new T.Sprite(smokeMat()); sp.position.set(x, y, z); S.add(sp); parts.push({ o: sp, vx: rnd(-.3, .3), vy: rnd(.6, 1.2), vz: rnd(-.3, .3), grav: 0, t: 0, T: 1.4, s: .5, grow: 1.6, smoke: 1 }); }
const debris = [], scorches = [];
function shatter(x, z, big) { for (let i = 0; i < (big ? 9 : 12); i++) { const m = big ? add(S, new T.DodecahedronGeometry(rnd(.06, .16)), M('#4a5242'), x, rnd(.4, 1.3), z) : add(S, new T.CylinderGeometry(.02, .02, rnd(.15, .4), 5), bone, x, rnd(.4, 1.4), z); const a = rnd(0, 6.28), sp = rnd(1, 4); debris.push({ o: m, vx: Math.sin(a) * sp, vy: rnd(2, 5), vz: Math.cos(a) * sp, rx: rnd(-8, 8), rz: rnd(-8, 8), t: 0 }); }
  const sc = add(S, new T.CircleGeometry(big ? 1.1 : .8, 16), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .55, depthWrite: false }), x, .012 + scorches.length * .0005, z, -Math.PI / 2); sc.castShadow = false; scorches.push(sc); if (scorches.length > 14) S.remove(scorches.shift()); }
const flashL = new T.PointLight('#ffc070', 0, 11, 1.6); S.add(flashL); let flashT = 0;

// ---- the layout builds its setting with this kit
const K = { T, S, add, grp, M, glow, glowTex, lathe, rnd, stone, stoneD, iron, bone, pillar, sarcophagus, brazier, flame, fires, bones, candles, ember, smoke, parts };
const lay = L.build(K) || {};
// ---- run
const sim = makeSim(), bodies = new Map(), bolts = new Map(); let last = performance.now(), cx = 0, cz = 0;
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000; sim.step(dt); const w = sim.wiz;
  wiz.position.set(w.x, 0, w.z); wiz.rotation.y = w.face; wb.position.y = Math.abs(Math.sin(w.walk * 2.2)) * .035; wb.rotation.z = Math.sin(w.walk * 2.2) * .03; armR.rotation.x = -.9 - w.cast * .8; armL.rotation.x = -.15 + Math.sin(w.walk * 2.2) * .25;
  const fl = .8 + .2 * Math.sin(t * 13) * Math.sin(t * 7.3); staffL.intensity = 9 * fl + w.cast * 14; coalGlow.scale.setScalar(.9 * fl + w.cast * .8);
  if (lay.tick) lay.tick(t, dt, sim.wiz);
  for (const f of fires) { const k = .78 + .22 * Math.sin(t * 11 + f.x) * Math.sin(t * 6.1 + f.z) + .08 * Math.sin(t * 23 + f.x); f.L.intensity = f.base * k; f.tongues.forEach((s, i) => { const ph = (t * (1.3 + i * .23) + i * .37) % 1; s.position.set(Math.sin(t * 5 + i * 2) * .1 * (f.s || 1), (f.y0 ?? 1.5) + ph * .9 * (f.s || 1), Math.cos(t * 4 + i) * .1 * (f.s || 1)); s.scale.setScalar((1.0 * (1 - ph) + .15) * (f.s || 1)); s.material.opacity = 1 - ph; });
    if (Math.random() < dt * 5) ember(f.x + rnd(-.15, .15), (f.y0 ?? 1.5) + .2, f.z + rnd(-.15, .15), '#ffb040', .09, rnd(.8, 1.6), rnd(-.3, .3), rnd(1, 2), rnd(-.3, .3)); if (Math.random() < dt * 1.5) smoke(f.x, (f.y0 ?? 1.5) + .7, f.z); }
  const seen = new Set();
  for (const m of sim.mons) { seen.add(m.id); let o = bodies.get(m.id); if (!o) { o = m.type === 'brute' ? ghoul() : skeleton(); if (m.type === 'brute') o.scale.setScalar(1.25); S.add(o); bodies.set(m.id, o); }
    o.position.set(m.x, 0, m.z); o.rotation.y = m.face; const sw = Math.sin(m.ph); o.children[0].position.y = Math.abs(sw) * .03; o.children[0].rotation.x = (m.type === 'brute' ? .35 : .08) - m.hurt * .5;
    for (const [L, K, s] of o.userData.legs) { L.rotation.x = sw * s * .6; if (K !== L) K.rotation.x = Math.max(0, -sw * s) * .8; }
    for (const [A, E, s] of o.userData.arms) { A.rotation.x = m.type === 'brute' ? -.5 + sw * s * .3 : (s > 0 ? -1.3 + sw * .2 : -sw * s * .5); E.rotation.x = m.type === 'brute' ? -.3 : -.5; } }
  for (const [id, o] of bodies) if (!seen.has(id)) { S.remove(o); bodies.delete(id); }
  const live = new Set();
  for (const s of sim.shots) { live.add(s.id); let o = bolts.get(s.id); if (!o) { o = new T.Group(); add(o, new T.SphereGeometry(.1, 10, 8), new T.MeshBasicMaterial({ color: '#fff0c0' })).castShadow = false; glow(o, '#ff7a1a', 1.5); glow(o, '#ffd27a', .6); const L = new T.PointLight('#ff8a30', 16, 9, 1.7); o.add(L); S.add(o); bolts.set(s.id, o); }
    o.position.set(s.x, 1.15, s.z); for (let i = 0; i < 2; i++) ember(s.x + rnd(-.08, .08), 1.15 + rnd(-.08, .08), s.z + rnd(-.08, .08), i ? '#ff5a10' : '#ffc050', rnd(.12, .3), rnd(.25, .5), rnd(-.5, .5), rnd(.2, 1), rnd(-.5, .5)); if (Math.random() < .3) smoke(s.x, 1.2, s.z); }
  for (const [id, o] of bolts) if (!live.has(id)) { S.remove(o); bolts.delete(id); }
  for (const e of sim.take()) { if (e.k === 'hit') { flashL.position.set(e.x, 1.3, e.z); flashT = 1; ember(e.x, 1.2, e.z, '#fff0c0', 2.4, .16); for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), sp = rnd(1.5, 5); ember(e.x, 1.2, e.z, i % 2 ? '#ff7a1a' : '#ffd060', rnd(.06, .14), rnd(.4, .9), Math.sin(a) * sp, rnd(1, 4), Math.cos(a) * sp, 9); } for (let i = 0; i < 3; i++) smoke(e.x + rnd(-.2, .2), 1.1, e.z + rnd(-.2, .2)); }
    if (e.k === 'die') shatter(e.x, e.z, e.type === 'brute'); }
  flashT = Math.max(0, flashT - dt * 6); flashL.intensity = flashT * 60;
  for (const p of parts) { p.t += dt; p.vy -= p.grav * dt; p.o.position.x += p.vx * dt; p.o.position.y = Math.max(.03, p.o.position.y + p.vy * dt); p.o.position.z += p.vz * dt; const k = p.t / p.T; p.o.scale.setScalar(p.s * (p.grow ? 1 + k * p.grow : 1 - k * .6)); p.o.material.opacity = (p.smoke ? .45 : 1) * (1 - k); }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t >= parts[i].T) { S.remove(parts[i].o); parts[i].o.material.dispose(); parts.splice(i, 1); }
  for (const d of debris) { d.t += dt; d.vy -= 12 * dt; const p = d.o.position; p.x += d.vx * dt; p.z += d.vz * dt; p.y += d.vy * dt; if (p.y < .04) { p.y = .04; d.vy *= -.35; d.vx *= .6; d.vz *= .6; d.rx *= .5; d.rz *= .5; } d.o.rotation.x += d.rx * dt; d.o.rotation.z += d.rz * dt; if (d.t > 5) d.o.scale.multiplyScalar(.9); }
  for (let i = debris.length - 1; i >= 0; i--) if (debris[i].t > 6) { S.remove(debris[i].o); debris.splice(i, 1); }
  cx += (w.x - cx) * dt * 2; cz += (w.z - cz) * dt * 2; const far = innerHeight > innerWidth ? 1.3 : 1; S.fog.density = L.fog[1] / (far * far); cam.position.set(cx + 9.5 * far, 12.5 * far, cz + 11 * far); cam.lookAt(cx, .8, cz); moon.target.position.set(cx, 0, cz); moon.position.set(cx - 9, 16, cz + 5); moon.target.updateMatrixWorld();
  R.render(S, cam); requestAnimationFrame(frame); }
requestAnimationFrame(frame); window.__ok = 1;
}

