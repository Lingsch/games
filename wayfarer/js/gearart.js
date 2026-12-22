// The HD food, weapons and shields, modelled in Blender (sources: wayfarer-art, art/studies/gear-hd-16).
// One packed file, fetched alongside the title. Until it lands, or if it never does, callers keep their simple shapes.
// Each corner carries a zone: 0 metal or shield face, 1 grip or rim, 2 trim, 3 stone take the item's own colours; 255 is painted as modelled.
import * as THREE from './three.js';

let buf = null, head = null, base = 0; const waiting = [], cache = new Map();
export const gearReady = (typeof window === 'undefined' ? Promise.reject(Error('no window')) : fetch(new URL('../art/gear/gear.bin?v=1', import.meta.url)))
  .then(r => { if (!r.ok) throw Error('gear art ' + r.status); return r.arrayBuffer(); })
  .then(b => { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); buf = b; base = 4 + n; head = h;
    for (const f of waiting.splice(0)) try { f(); } catch (e) { console.warn('gear art', e); } return true; })
  .catch(() => { waiting.length = 0; return false; });
export const whenGear = f => { if (head) f(); else waiting.push(f); };
export const hasGear = id => !!head?.[id];
const RUST = 0x8a6a52;

export function gearGeometry(id, tints = []) {
  const d = head?.[id]; if (!d) return null;
  const key = id + ':' + tints.join(), hit = cache.get(key); if (hit) return hit;
  const [lo, sz, nv, ni, off] = d, o = base + off, q = new Uint16Array(buf, o, nv * 3), ix = new Uint16Array(buf, o + nv * 6, ni);
  const o2 = o + nv * 6 + ni * 2, n8 = new Int8Array(buf, o2, nv * 3), c8 = new Uint8Array(buf, o2 + nv * 3, nv * 3), z = new Uint8Array(buf, o2 + nv * 6, nv);
  const P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), col = tints.map(h => new THREE.Color(h).toArray()), rusty = tints[0] === RUST;
  for (let i = 0; i < nv; i++) { const a = i * 3, t = z[i] < 255 ? col[z[i]] || [1, 1, 1] : null;
    for (let k = 0; k < 3; k++) P[a + k] = lo[k] + q[a + k] / 65535 * sz[k];
    let r = 1, g = 1, b = 1;
    if (rusty && z[i] === 0) { const s = Math.sin(P[a] * 91 + P[a + 1] * 47) + Math.sin(P[a + 1] * 83 - P[a + 2] * 120 + 1.7) + Math.sin(P[a] * 160 + 4); if (s > .5) { r = 1.18; g = .86; b = .62; } else if (s < -.9) { r = .92; g = 1.1; b = 1.28; } }      // rust in patches, bare iron between
    for (let k = 0; k < 3; k++) C[a + k] = t ? Math.min(1, t[k] * c8[a + k] / 127.5 * (k ? k === 1 ? g : b : r)) : c8[a + k] / 255; }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true)); G.setAttribute('color', new THREE.BufferAttribute(C, 3));
  G.setIndex(new THREE.BufferAttribute(ix, 1)); G.computeBoundingSphere(); G.computeBoundingBox(); cache.set(key, G); return G;
}
// A mesh in the HD model, or in `plain()` until the art is here.
export function gearMesh(id, tints, mat, plain) {
  const g = gearGeometry(id, tints); if (g) return new THREE.Mesh(g, mat);
  const m = plain(); if (!head) waiting.push(() => { const G = gearGeometry(id, tints); if (G) { m.geometry.dispose(); m.geometry = G; } }); return m;
}
