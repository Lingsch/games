// Wayfarer: the path of a blade (Build 16.37). While a blow is on its way, the outer part of the weapon leaves a ribbon behind it that
// fades in about a sixth of a second. It is drawn where the weapon really went, so what you see is the reach and the angle of the
// swing. Yours are white, a foe's are tinged red, and a rune gives its own colour. One draw for each person swinging.
import * as THREE from './three.js';
import { G, S, X } from './core.js';
import * as R from './rules.js';
const LIFE = .17, KEEP = 12, SUB = 4, N = (KEEP - 1) * SUB + 1, live = new Map(); let mat = null;
const HEADS = { axe: .62, mace: .62, hammer: .62, staff: .72, spear: .70, shovel: .7, hoe: .7, pick: .7, broom: .7 }, RUNE = { runeFire: [1, .62, .3], runeHoly: [1, .96, .6], runeLeech: [1, .42, .42], runeSwift: [.65, 1, .85], runeStagger: [.95, .8, .55] };
const BLOWS = new Set(['slash1', 'slash2', 'chop', 'thrust', 'slam', 'sweep', 'upper']);
const _b = new THREE.Box3(), _i = new THREE.Matrix4(), _v = new THREE.Vector3();
// from where to where along the weapon the ribbon runs, measured once for each weapon
function edge(w, type) { if (w.userData.edge) return w.userData.edge; w.updateWorldMatrix(true, true); _i.copy(w.matrixWorld).invert(); let top = 0; w.traverse(o => { if (!o.isMesh || !o.geometry) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(_i); top = Math.max(top, _b.max.y); }); if (top < .15) return null; return w.userData.edge = [top * (HEADS[type] || .38), top * .985]; }
function ribbon() { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 8), 4).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
  mat = mat || new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: true }); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; return m; }
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function end(e, r) { r.mesh.parent?.remove(r.mesh); r.mesh.geometry.dispose(); live.delete(e); }
export function trail(e, dt) { const m = e.model, a = e.act, w = m.mounts?.weapon; let r = live.get(e); if (m.kind !== 'human') return;
  const mine = e === G.player, on = !!(a && w?.visible !== false && w && !m.bow && BLOWS.has(a.name) && !a.shot && S.opts?.newAnim !== false && S.opts?.trails !== false), u = on ? a.t / a.dur : 0, h = on ? a.hitU > 1 ? .55 : a.hitU || .55 : 0, going = on && (a.mv?.multi ? u > .18 && u < .85 : u > h * .56 && u < Math.min(.97, h + .2));
  if (!going && !r) return; if (r && r.cell !== G.cell) { end(e, r); r = null; if (!going) return; }
  if (going) { const E = edge(w, m.gear?.weapon?.type); if (E) { if (!r) { r = { mesh: ribbon(), pts: [], cell: G.cell }; G.cell.group.add(r.mesh); live.set(e, r); const rn = mine && R.weaponRune?.(); r.col = rn && RUNE[rn[0]] || (mine ? [1, 1, 1] : [1, .74, .68]); } r.big = a.kind === 'power' || a.heavy || a.mv?.fin ? 1 : 0;
      w.updateWorldMatrix(true, false); const p = [0]; for (const y of E) { _v.set(0, y, 0).applyMatrix4(w.matrixWorld); p.push(_v.x, _v.y, _v.z); } r.pts.unshift(p); if (r.pts.length > KEEP) r.pts.pop(); } }
  if (!r) return; for (const p of r.pts) p[0] += dt; while (r.pts.length && r.pts[r.pts.length - 1][0] > LIFE + (r.big ? .06 : 0)) r.pts.pop(); if (r.pts.length < 2) { if (!going) end(e, r); else r.mesh.visible = false; return; }
  const P = r.pts, n = P.length, pos = r.mesh.geometry.attributes.position.array, col = r.mesh.geometry.attributes.color.array, L = LIFE + (r.big ? .06 : 0), top = r.big ? .78 : .55; let k = 0;
  for (let i = 0; i < n - 1; i++) { const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n - 1, i + 2)]; for (let s = 0; s < SUB + (i === n - 2 ? 1 : 0); s++) { const t = s / SUB, age = B[0] + (C[0] - B[0]) * t, f = Math.max(0, 1 - age / L), o = top * f * f * (3 - 2 * f); for (let q = 0; q < 6; q++) pos[k * 6 + q] = cr(A[q + 1], B[q + 1], C[q + 1], D[q + 1], t);
      for (let q = 0; q < 2; q++) { col[k * 8 + q * 4] = r.col[0]; col[k * 8 + q * 4 + 1] = r.col[1]; col[k * 8 + q * 4 + 2] = r.col[2]; col[k * 8 + q * 4 + 3] = q ? o : o * .10; } k++; } }
  r.mesh.geometry.setDrawRange(0, (k - 1) * 6); r.mesh.geometry.attributes.position.needsUpdate = r.mesh.geometry.attributes.color.needsUpdate = true; r.mesh.visible = true; }
// anyone who has gone, or walked out of sight in the middle of a blow
export function trailTidy() { for (const [e, r] of live) if (e.gone || e.remove || r.cell !== G.cell || (e !== G.player && !G.ents.includes(e))) end(e, r); }
X.trailTest = { live, edge };
