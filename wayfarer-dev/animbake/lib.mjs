import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import * as THREE from './three.mjs';
export { THREE };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
export async function load(path) {
  const d = await io.read(path), r = d.getRoot();
  return { d, r, nodes: r.listNodes(), anims: r.listAnimations(), skins: r.listSkins() };
}
// sampler -> function(t) returning array
function samp(s) {
  const I = s.getInput().getArray(), O = s.getOutput().getArray(), n = O.length / I.length, interp = s.getInterpolation();
  const cub = interp === 'CUBICSPLINE', stride = cub ? n / 3 : n, off = cub ? stride : 0, step = cub ? n : n;
  return t => {
    let i = 0; while (i < I.length - 1 && I[i + 1] <= t) i++;
    const get = k => Array.from(O.slice(k * step + off, k * step + off + stride));
    if (t <= I[0] || i >= I.length - 1 || interp === 'STEP') return get(Math.min(i, I.length - 1));
    const a = get(i), b = get(i + 1), u = (t - I[i]) / (I[i + 1] - I[i]);
    if (stride === 4) { const q = new THREE.Quaternion(...a).slerp(new THREE.Quaternion(...b), u); return [q.x, q.y, q.z, q.w]; }
    return a.map((v, k) => v + (b[k] - v) * u);
  };
}
// pose(t): local matrices for every node, animated where channels exist
export function poser(G, anim) {
  const ch = new Map();
  for (const c of anim ? anim.listChannels() : []) { const n = c.getTargetNode(); if (!n) continue; const m = ch.get(n) || {}; m[c.getTargetPath()] = samp(c.getSampler()); ch.set(n, m); }
  const parent = new Map(); for (const n of G.nodes) for (const c of n.listChildren()) parent.set(c, n);
  const range = anim ? Math.max(...anim.listSamplers().map(s => { const a = s.getInput().getArray(); return a[a.length - 1]; })) : 0;
  return { range, parent, at(t) {
    const W = new Map();
    const world = n => { if (W.has(n)) return W.get(n); const c = ch.get(n) || {};
      const T = c.translation ? c.translation(t) : n.getTranslation(), R = c.rotation ? c.rotation(t) : n.getRotation(), S = c.scale ? c.scale(t) : n.getScale();
      const m = new THREE.Matrix4().compose(new THREE.Vector3(...T), new THREE.Quaternion(...R), new THREE.Vector3(...S));
      const p = parent.get(n); if (p) m.premultiply(world(p)); W.set(n, m); return m; };
    return { world, byName: nm => G.nodes.find(n => n.getName() === nm) };
  } };
}
export function dec(m) { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return { p, q, s }; }
