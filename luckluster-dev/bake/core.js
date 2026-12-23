// The converter: any posed figure (skinned and plain meshes on moving nodes) → one skinned mesh with two detail levels, and its moves as
// joint turns per frame. Joints are kept in "as built" frames: no turn at rest, so a vertex is R*(v - rest) + place.
import * as THREE from '/games/wayfarer/js/three.js';
import { MeshoptSimplifier, MeshoptEncoder } from '/llbake/npm/node_modules/meshoptimizer/index.js';
const V = () => new THREE.Vector3(), Qt = () => new THREE.Quaternion();
const visible = (o, root) => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === root) return true; } return true; };
// ---- the shape, in the pose it has now
export function capture(root, o = {}) {
  root.updateMatrixWorld(true); const joints = [], jid = new Map(), J = q => { let i = jid.get(q); if (i === undefined) { i = joints.length; jid.set(q, i); joints.push(q); } return i; };
  const P = [], N = [], C = [], A = [], B = [], W = [], L = [], Gl = [], I = [], v = V(), u = V(), n = V(), n2 = V(), m3 = new THREE.Matrix3();
  root.traverse(me => { if (!me.isMesh || !visible(me, root) || o.skip?.(me)) return; const g = me.geometry, p = g.attributes.position, no = g.attributes.normal, co = g.attributes.color, base = P.length / 3, cnt = p.count, tint = me.material.uniforms?.uTint?.value || me.material.color || new THREE.Color(1, 1, 1), gw = me.userData.glow || 0, useC = co && me.material.vertexColors !== false;
    const fx = g.attributes.aFx;
    if (me.isSkinnedMesh) { const sk = me.skeleton, mats = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i]).multiply(me.bindMatrix)), nm = mats.map(m => new THREE.Matrix3().getNormalMatrix(m)), si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      for (let i = 0; i < cnt; i++) { const a = si.getX(i), b = si.getY(i), w = sw.getZ(i); v.fromBufferAttribute(p, i).applyMatrix4(mats[a]); n.fromBufferAttribute(no, i).applyMatrix3(nm[a]); if (w > 0) { v.lerp(u.fromBufferAttribute(p, i).applyMatrix4(mats[b]), w); n.lerp(n2.fromBufferAttribute(no, i).applyMatrix3(nm[b]), w); } n.normalize();
        P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); A.push(J(sk.bones[a])); B.push(w > 0 ? J(sk.bones[b]) : J(sk.bones[a])); W.push(w > 0 ? w : 0); L.push(sw.getY(i)); } }
    else { const jj = J(me); m3.getNormalMatrix(me.matrixWorld); for (let i = 0; i < cnt; i++) { v.fromBufferAttribute(p, i).applyMatrix4(me.matrixWorld); n.fromBufferAttribute(no, i).applyMatrix3(m3).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); A.push(jj); B.push(jj); W.push(0); L.push(me.userData.loose ? me.userData.loose(p.getX(i), p.getY(i), p.getZ(i)) : 0); } }
    for (let i = 0; i < cnt; i++) { const r = (useC ? co.getX(i) : 1) * tint.r, gg = (useC ? co.getY(i) : 1) * tint.g, b = (useC ? co.getZ(i) : 1) * tint.b; C.push(r, gg, b); Gl.push(gw || (fx && fx.getZ(i) > .5 ? 1 : 0)); }
    const flip = !me.isSkinnedMesh && me.matrixWorld.determinant() < 0, ix = g.index ? g.index.array : null, tot = ix ? ix.length : cnt; for (let i = 0; i < tot; i += 3) { const a = base + (ix ? ix[i] : i), b = base + (ix ? ix[i + 1] : i + 1), c = base + (ix ? ix[i + 2] : i + 2); if (flip) I.push(a, c, b); else I.push(a, b, c); } });
  const rest = joints.map(j => ({ p: j.getWorldPosition(V()), q: j.getWorldQuaternion(Qt()) }));
  return { root, P, N, C, A, B, W, L, G: Gl, I, joints, rest };
}
// ---- one frame of every joint
export function snap(cap) { cap.root.updateMatrixWorld(true); return cap.joints.map((j, i) => { const q = j.getWorldQuaternion(Qt()); return { p: j.getWorldPosition(V()), q: q.multiply(cap.rest[i].q.clone().invert()).normalize() }; }); }
// ---- drop joints that never move against their parent, and work out turns against the parent
export function reduce(cap, clips) { const n = cap.joints.length, par = cap.joints.map(j => { for (let q = j.parent; q; q = q.parent) { const i = cap.joints.indexOf(q); if (i >= 0) return i; } return -1; }); const frames = Object.values(clips).flat();
  const to = Array.from({ length: n }, (_, i) => i), find = i => to[i] === i ? i : (to[i] = find(to[i]));
  // order parents first
  const depth = i => par[i] < 0 ? 0 : 1 + depth(par[i]), order = [...Array(n).keys()].sort((a, b) => depth(a) - depth(b)), t = V(), q = Qt();
  for (const i of order) { const p = par[i]; if (p < 0) continue; const r0 = cap.rest[i].p.clone().sub(cap.rest[p].p); let mv = 0; for (const f of frames) { q.copy(f[p].q).invert(); t.copy(f[i].p).sub(f[p].p).applyQuaternion(q).sub(r0); mv = Math.max(mv, t.length() * 4); q.multiply(f[i].q); mv = Math.max(mv, 2 * Math.acos(Math.min(1, Math.abs(q.w)))); if (mv > .02) break; } if (mv <= .02) to[i] = find(p); }
  const used = new Set(); for (let i = 0; i < cap.A.length; i++) { cap.A[i] = find(cap.A[i]); cap.B[i] = find(cap.B[i]); used.add(cap.A[i]); if (cap.W[i] > 0) used.add(cap.B[i]); }
  // keep used joints and the ones above them that carry motion
  const keep = new Set(); for (const u of used) for (let i = u; i >= 0; i = par[i] < 0 ? -1 : find(par[i])) keep.add(i);
  const list = order.filter(i => keep.has(i)), nw = new Map(list.map((x, i) => [x, i])); cap.A = cap.A.map(x => nw.get(x)); cap.B = cap.B.map((x, i) => cap.W[i] > 0 ? nw.get(x) : cap.A[i]);
  const P2 = list.map(i => par[i] < 0 ? -1 : nw.get(find(par[i]))), R2 = list.map(i => cap.rest[i].p), names = list.map(i => cap.joints[i].name || '');
  const out = {}; for (const k in clips) out[k] = clips[k].map(f => list.map((i, j) => { const p = P2[j]; if (p < 0) return { t: f[i].p.clone(), q: f[i].q.clone() }; const pp = f[list[p]], iq = pp.q.clone().invert(); return { t: f[i].p.clone().sub(pp.p).applyQuaternion(iq), q: iq.multiply(f[i].q).normalize() }; }));
  // neighbouring frames on the same side, so a blend goes the short way
  for (const k in out) for (let f = 0; f < out[k].length; f++) for (let j = 0; j < list.length; j++) { const a = f ? out[k][f - 1][j].q : new THREE.Quaternion(0, 0, 0, 1), b = out[k][f][j].q; if (a.dot(b) < 0) b.set(-b.x, -b.y, -b.z, -b.w); }
  return { parent: P2, rest: R2, clips: out, names, joints: list.map(i => cap.joints[i]) }; }
// ---- fewer triangles
export async function weld(cap) { const map = new Map(), re = new Uint32Array(cap.A.length), src = []; const { P, N, C, A, B, W, L, G } = cap; for (let i = 0; i < A.length; i++) { const k = [Math.round(P[i * 3] * 5000), Math.round(P[i * 3 + 1] * 5000), Math.round(P[i * 3 + 2] * 5000), Math.round(N[i * 3] * 12), Math.round(N[i * 3 + 1] * 12), Math.round(N[i * 3 + 2] * 12), Math.round(C[i * 3] * 60), Math.round(C[i * 3 + 1] * 60), Math.round(C[i * 3 + 2] * 60), A[i], W[i] > 0 ? B[i] : 0, Math.round(W[i] * 16), G[i] ? 1 : 0].join(); let q = map.get(k); if (q === undefined) { q = src.length; map.set(k, q); src.push(i); } re[i] = q; }
  const pick = (a, w) => { const o = new Float32Array(src.length * w); src.forEach((s, i) => { for (let c = 0; c < w; c++) o[i * w + c] = a[s * w + c]; }); return o; }; const I = []; for (let i = 0; i < cap.I.length; i += 3) { const a = re[cap.I[i]], b = re[cap.I[i + 1]], c = re[cap.I[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  return { P: pick(P, 3), N: pick(N, 3), C: pick(C, 3), A: pick(A, 1), B: pick(B, 1), W: pick(W, 1), L: pick(L, 1), G: pick(G, 1), I: Uint32Array.from(I) }; }
export async function slim(g, tris, o = {}) { await MeshoptSimplifier.ready; await MeshoptEncoder.ready; const nv = g.A.length; let I = g.I;
  if (tris && I.length / 3 > tris) { const at = new Float32Array(nv * 7); for (let i = 0; i < nv; i++) { for (let c = 0; c < 3; c++) { at[i * 7 + c] = g.N[i * 3 + c]; at[i * 7 + 3 + c] = g.C[i * 3 + c]; } at[i * 7 + 6] = g.G[i] ? 1 : 0; }
    const w = [.35, .35, .35, .9, .9, .9, 1.5].map(x => x * (o.attr ?? 1)), lock = null; let r = MeshoptSimplifier.simplifyWithAttributes(I, g.P, 3, at, 7, w, lock, tris * 3, o.err ?? .2, ['Permissive', 'Prune']);
    if (r[0].length / 3 > tris * 1.15) r = MeshoptSimplifier.simplifyWithAttributes(I, g.P, 3, at, 7, w.map(x => x * .25), lock, tris * 3, 1, ['Permissive', 'Prune']);
    I = r[0]; }
  I = Uint32Array.from(I); const [re, cnt] = MeshoptEncoder.reorderMesh(I, true, true), out = { I }; const put = (a, w) => { const b = new Float32Array(cnt * w); for (let i = 0; i < nv; i++) if (re[i] !== 0xffffffff) for (let c = 0; c < w; c++) b[re[i] * w + c] = a[i * w + c]; return b; };
  for (const [k, w] of [['P', 3], ['N', 3], ['C', 3], ['A', 1], ['B', 1], ['W', 1], ['L', 1], ['G', 1]]) out[k] = put(g[k], w); return out; }
// ---- squeeze into bytes: columns of differences, the way Wayfarer's own files do it
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
export class Out { constructor() { this.b = []; } thin(a, w) { const n = a.length / w; for (let c = 0; c < w; c++) { let v = 0; for (let i = 0; i < n; i++) { const x = a[i * w + c] & 255; this.b.push((x - v) & 255); v = x; } } }
  wide(a, w) { const n = a.length / w, lo = [], hi = []; for (let c = 0; c < w; c++) { let v = 0; for (let i = 0; i < n; i++) { const x = a[i * w + c] & 65535, d = (x - v) & 65535; lo.push(d & 255); hi.push(d >> 8); v = x; } } for (const x of lo) this.b.push(x); for (const x of hi) this.b.push(x); }
  get len() { return this.b.length; } }
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
export function packMesh(out, g, still) { const nv = g.A.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < nv * 3; i++) { const c = i % 3; lo[c] = Math.min(lo[c], g.P[i]); hi[c] = Math.max(hi[c], g.P[i]); } const sz = lo.map((l, c) => Math.max(1e-5, hi[c] - l));
  const q = new Uint16Array(nv * 3), n = new Int8Array(nv * 3), c = new Uint8Array(nv * 3), j = new Uint8Array(nv * 4), gl = new Uint8Array(nv);
  for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { q[i * 3 + k] = Math.round((g.P[i * 3 + k] - lo[k]) / sz[k] * 65535); n[i * 3 + k] = Math.round(cl(g.N[i * 3 + k], -1, 1) * 127); c[i * 3 + k] = Math.round(cl(g.C[i * 3 + k], 0, 1) * 255); } j[i * 4] = g.A[i]; j[i * 4 + 1] = g.B[i]; j[i * 4 + 2] = Math.round(cl(g.W[i], 0, 1) * 255); j[i * 4 + 3] = Math.round(cl(g.L[i], 0, 1) * 255); gl[i] = Math.round(cl(g.G[i], 0, 1) * 255); }
  const at = out.len; out.wide(q, 3); out.wide(g.I, 1); out.thin(n, 3); out.thin(c, 3); if (still) { const w = new Uint8Array(nv); for (let i = 0; i < nv; i++) w[i] = j[i * 4 + 3]; out.thin(w, 1); } else out.thin(j, 4); out.thin(gl, 1); return { at, nv, ni: g.I.length, lo: lo.map(x => +x.toFixed(4)), sz: sz.map(x => +x.toFixed(4)) }; }
export function packClips(out, rig, meta) { const nj = rig.parent.length, h = {}; let ts = .001; const mv = rig.parent.map((p, j) => { const r = p < 0 ? rig.rest[j] : rig.rest[j].clone().sub(rig.rest[p]); let m = 0; for (const k in rig.clips) for (const f of rig.clips[k]) { m = Math.max(m, f[j].t.distanceTo(r)); } return m > .003; });
  rig.parent.forEach((p, j) => { if (mv[j]) for (const k in rig.clips) for (const f of rig.clips[k]) for (const c of ['x', 'y', 'z']) ts = Math.max(ts, Math.abs(f[j].t[c])); }); const mj = mv.map((m, j) => m ? j : -1).filter(j => j >= 0);
  for (const k in rig.clips) { const F = rig.clips[k], n = F.length, r = new Int16Array(n * nj * 4), t = new Int16Array(n * mj.length * 3); for (let f = 0; f < n; f++) { for (let j = 0; j < nj; j++) { const q = F[f][j].q; r[f * nj * 4 + j * 4] = Math.round(q.x * 32767); r[f * nj * 4 + j * 4 + 1] = Math.round(q.y * 32767); r[f * nj * 4 + j * 4 + 2] = Math.round(q.z * 32767); r[f * nj * 4 + j * 4 + 3] = Math.round(q.w * 32767); } mj.forEach((j, x) => { const p = F[f][j].t; t[(f * mj.length + x) * 3] = Math.round(p.x / ts * 32767); t[(f * mj.length + x) * 3 + 1] = Math.round(p.y / ts * 32767); t[(f * mj.length + x) * 3 + 2] = Math.round(p.z / ts * 32767); }); }
    const at = out.len; out.wide(r, nj * 4); out.wide(t, mj.length * 3); h[k] = { at, n, ...(meta?.[k] || {}) }; }
  return { nj, par: rig.parent, rest: rig.rest.map(p => [+p.x.toFixed(4), +p.y.toFixed(4), +p.z.toFixed(4)]), mj, ts: +ts.toFixed(5), clips: h }; }
export async function gz(u8) { const s = new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))); return new Uint8Array(await s.arrayBuffer()); }
export async function finish(out, head) { const h = new TextEncoder().encode(JSON.stringify(head)), u = new Uint8Array(4 + h.length + out.len); u[0] = h.length & 255; u[1] = h.length >> 8 & 255; u[2] = h.length >> 16 & 255; u[3] = h.length >>> 24; u.set(h, 4); let o = 4 + h.length; for (let i = 0; i < out.b.length; i++) u[o + i] = out.b[i]; const z = await gz(u); return { raw: u.length, z: z.length, b64: b64(z) }; }
