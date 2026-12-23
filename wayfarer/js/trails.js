// Wayfarer: the path of a blade (Build 16.37; drawn anew in 16.46). While the stroke itself is on its way (swing.js says when), the weapon leaves
// a ribbon behind it that fades in about a seventh of a second. Its two edges are the places the weapon really was, and between two
// frames it is turned, not dragged, from one to the next, so the streak is a true arc however slow the machine. A thrust leaves a
// thin line behind the point. Yours are white, a foe's are tinged red, and a rune gives its own colour. One draw for each weapon.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import * as R from './rules.js';
const LIFE = .15, KEEP = 14, SUB = 7, N = (KEEP - 1) * SUB + 1, live = new Map(); let mat = null;
const HEADS = { axe: .50, mace: .55, hammer: .55, staff: .40, spear: .55, shovel: .55, hoe: .55, pick: .55, broom: .5, sword: .30, dagger: .25 }, RUNE = { runeFire: [1, .62, .3], runeHoly: [1, .96, .6], runeLeech: [1, .42, .42], runeSwift: [.65, 1, .85], runeStagger: [.95, .8, .55] };
const _b = new THREE.Box3(), _i = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Vector3(), _w = new THREE.Vector3();
// from where to where along the weapon the ribbon runs, measured once for each weapon
function edge(w, type) { if (w.userData.edge) return w.userData.edge; w.updateWorldMatrix(true, true); _i.copy(w.matrixWorld).invert(); let top = 0; w.traverse(o => { if (!o.isMesh || !o.geometry) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(_i); top = Math.max(top, _b.max.y); }); if (top < .15) return null; return w.userData.edge = [top * (HEADS[type] || .38), top * .99]; }
function ribbon() { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(N * 4), 2).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
  mat = mat || new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { uC: { value: new THREE.Vector3(1, 1, 1) }, uK: { value: 1 } },
    vertexShader: 'attribute vec2 aT; varying vec2 vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // across: nothing at the grip, a clear body, a bright line where the edge was; along: brightest at the blade
    fragmentShader: 'precision highp float; uniform vec3 uC; uniform float uK; varying vec2 vT; void main(){ float u = clamp(vT.x, 0., 1.), f = clamp(vT.y, 0., 1.); float body = smoothstep(0., .9, u) * .50 * (.86 + .14 * sin(u * 34.)); float line = smoothstep(.84, .95, u) * (1. - smoothstep(.985, 1., u)); float a = (body * f * f + line * .62 * f) * uK; if (a < .01) discard; gl_FragColor = vec4(mix(uC, vec3(1.), .35 + line * .5), min(a, .9)); }' });
  const m = new THREE.Mesh(g, mat.clone()); m.frustumCulled = false; m.renderOrder = 4; return m; }
function end(e, r) { for (const h of r) if (h) { h.mesh.parent?.remove(h.mesh); h.mesh.geometry.dispose(); h.mesh.material.dispose(); } live.delete(e); }
// one ribbon: `w` the weapon (or a fist), `on` whether the stroke is under way
function run(r, i, e, w, type, on, st, dt, mine) { let h = r[i];
  if (on) { const E = type === 'fist' ? [-.07, .07] : edge(w, type); if (E) { if (!h) { h = r[i] = { mesh: ribbon(), pts: [] }; G.cell.group.add(h.mesh); const rn = mine && R.weaponRune?.(), c = rn && RUNE[rn[0]] || (mine ? [1, 1, 1] : [1, .72, .64]); h.mesh.material.uniforms.uC.value.set(...c); } h.thin = !!st.fight?.B.thrust || type === 'fist'; h.E = E; h.big = !!(e.act?.kind === 'power' || e.act?.heavy || e.act?.mv?.fin); h.mesh.material.uniforms.uK.value = type === 'fist' ? .55 : h.big ? 1.15 : .92;
      w.updateWorldMatrix(true, false); w.matrixWorld.decompose(_v, _q, _s); h.pts.unshift({ a: 0, p: _v.clone(), q: _q.clone(), k: _s.y }); if (h.pts.length > KEEP) h.pts.pop(); } }
  if (!h) return false; const L = LIFE + (h.big ? .05 : 0), P = h.pts; for (let j = on ? 1 : 0; j < P.length; j++) P[j].a += dt; while (P.length && P[P.length - 1].a > L + dt) P.pop(); if (P.length < 2) { h.mesh.visible = false; return on || P.length > 0; }
  const pos = h.mesh.geometry.attributes.position.array, at = h.mesh.geometry.attributes.aT.array; let k = 0; const put = (p, q, s, a) => { const f = Math.max(0, 1 - a / L);
    if (h.thin) { _c.set(0, h.E[1] * s, 0).applyQuaternion(q).add(p); if (h.last) _w.subVectors(h.last, _c); if (!h.last || _w.lengthSq() < 1e-8) _w.copy(h.w0 || _s.set(1, 0, 0)); (h.w0 || (h.w0 = new THREE.Vector3())).copy(_w); (h.last || (h.last = new THREE.Vector3())).copy(_c); _p.subVectors(G.cam.position, _c); _w.cross(_p).normalize().multiplyScalar(.05 * s * (.35 + .65 * f)); pos.set([_c.x - _w.x, _c.y - _w.y, _c.z - _w.z, _c.x + _w.x, _c.y + _w.y, _c.z + _w.z], k * 6); at.set([.35, f, .93, f], k * 4); }
    else { _c.set(0, h.E[0] * s, 0).applyQuaternion(q).add(p); pos[k * 6] = _c.x; pos[k * 6 + 1] = _c.y; pos[k * 6 + 2] = _c.z; _c.set(0, h.E[1] * s, 0).applyQuaternion(q).add(p); pos[k * 6 + 3] = _c.x; pos[k * 6 + 4] = _c.y; pos[k * 6 + 5] = _c.z; at.set([0, f, 1, f], k * 4); } k++; };
  h.last = null; for (let i2 = 0; i2 < P.length - 1; i2++) { const A = P[i2], B = P[i2 + 1]; for (let s = 0; s < SUB; s++) { const t = s / SUB; _v.lerpVectors(A.p, B.p, t); _q.copy(A.q).slerp(B.q, t); put(_v, _q, A.k, A.a + (B.a - A.a) * t); } } const Z = P[P.length - 1]; put(Z.p, Z.q, Z.k, Z.a);
  h.mesh.geometry.setDrawRange(0, (k - 1) * 6); h.mesh.geometry.attributes.position.needsUpdate = h.mesh.geometry.attributes.aT.needsUpdate = true; h.mesh.visible = true; return true; }
export function trail(e, dt) { const m = e.model, st = e.ast, f = st?.fight; let r = live.get(e); if (m.kind !== 'human') return; if (r && r.cell !== G.cell) { end(e, r); r = null; }
  const mine = e === G.player, on = !!f && f.s > .37 && f.s < .69 && S.opts?.trails !== false && m.root.visible !== false; if (!on && !r) return; if (!r) { r = [null, null]; r.cell = G.cell; live.set(e, r); }
  const F = m.fp, wR = m.mounts?.weapon, wL = m.mounts?.off, held = wR && wR.parent === m.B.wR && !m.bow, fist = f && !held; let any = false;
  any = run(r, 0, e, held ? wR : f?.B.left ? m.B.wL : f?.B.knee ? m.B.shinR : m.B.wR, held ? m.gear.weapon.type : 'fist', on && (held ? !!F?.R.on : fist), st, dt, mine) || any; if (wL && wL.parent === m.B.wL) any = run(r, 1, e, wL, m.gear.offhand?.type, on && !!F?.L.on, st, dt, mine) || any;
  if (!any && !on) end(e, r); }
// anyone who has gone, or walked out of sight in the middle of a blow
export function trailTidy() { for (const [e, r] of live) if (e.gone || e.remove || r.cell !== G.cell || (e !== G.player && !G.ents.includes(e))) end(e, r); }
X.trailTest = { live, edge };
