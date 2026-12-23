// Paint and carpentry shared by the recipes.
import * as THREE from '/games/wayfarer/js/three.js';
import { GB, shade, mix } from '/games/wayfarer/js/geo.js';
import { charMat, toonMat } from '/games/wayfarer/js/toon.js';
import { gearGeometry, whenGear, gearReady, hasGear } from '/games/wayfarer/js/gearart.js';
import { propGeo, hasProp } from '/games/wayfarer/js/propart.js';
import * as PR from '/games/wayfarer/js/props.js';
import { R, beast, person, eyeLit, until, settleArt } from './recipes.js';
import { capture } from './rec.js';
export const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
export const lerp = (a, b, k) => a + (b - a) * k, l3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), S3 = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// brightness → colour, through a row of stops
export const ramp = (...st) => { const s = st.map(([p, h]) => [p, rgb(h)]); return l => { if (l <= s[0][0]) return s[0][1].slice(); for (let i = 1; i < s.length; i++) if (l <= s[i][0]) return l3(s[i - 1][1], s[i][1], (l - s[i - 1][0]) / (s[i][0] - s[i - 1][0])); return s[s.length - 1][1].slice(); }; };
export const near = (r, g, b, h, tol = .12) => { const c = rgb(h); return Math.hypot(r - c[0], g - c[1], b - c[2]) < tol; };
export const sat = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b); return M ? (M - m) / M : 0; };
export const hue = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (!d) return 0; let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return ((h / 6) % 1 + 1) % 1; };
const h1 = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z), L = lerp; return L(L(L(h1(X, Y, Z), h1(X + 1, Y, Z), a), L(h1(X, Y + 1, Z), h1(X + 1, Y + 1, Z), a), b), L(L(h1(X, Y, Z + 1), h1(X + 1, Y, Z + 1), a), L(h1(X, Y + 1, Z + 1), h1(X + 1, Y + 1, Z + 1), a), b), c); };
// several paints one after another; the first that answers with a light of its own stops the rest
export const coats = (...f) => (r, g, b, x, y, z, ny, G) => { let c = [r, g, b], gl; for (const p of f) { const q = p(c[0], c[1], c[2], x, y, z, ny, gl ?? G); if (q) { c = q; if (q.length > 3) { gl = q[3]; if (gl > .5) return [c[0], c[1], c[2], gl]; } } } return gl === undefined ? c : [c[0], c[1], c[2], gl]; };
// a light of its own where the paint is this colour (and, if told, in this place)
export const glowAt = (key, to, tol = .1, where = null) => { const t = rgb(to); return (r, g, b, x, y, z) => near(r, g, b, key, tol) && (!where || where(x, y, z)) ? [...t, 1] : null; };
export const tone = (rmp, k = 1, keep = null) => (r, g, b, x, y, z) => { if (keep && keep(r, g, b, x, y, z)) return null; const c = rmp(lum(r, g, b)); return k >= 1 ? c : l3([r, g, b], c, k); };
export const mul = h => { const m = rgb(h); return (r, g, b) => [r * m[0], g * m[1], b * m[2]]; };
export const soot = (h, k = .5, y0 = 0, y1 = .5) => { const c = rgb(h); return (r, g, b, x, y) => l3([r, g, b], c, k * (1 - S3(y0, y1, y))); };
export const blotch = (h, s = 4, at = .55, k = .7) => { const c = rgb(h); return (r, g, b, x, y, z) => { const n = noise(x * s + 7, y * s, z * s + 3); return n > at ? l3([r, g, b], [c[0] * (.6 + lum(r, g, b)), c[1] * (.6 + lum(r, g, b)), c[2] * (.6 + lum(r, g, b))], k * S3(at, at + .12, n)) : null; }; };
// cloth of one colour family turned into another, keeping its light and shade
export const dye = (h0, h1, to, o = {}) => { const c = rgb(to), L = lum(...c); return (r, g, b, x, y, z, ny, G) => { if (G) return null; const s = sat(r, g, b), h = hue(r, g, b), inn = h0 <= h1 ? h >= h0 && h <= h1 : h >= h0 || h <= h1; if (!inn || s < (o.s ?? .35)) return null; const k = lum(r, g, b) / (o.l ?? .22); return l3([cl(c[0] * k), cl(c[1] * k), cl(c[2] * k)], [1, 1, 1], cl(k - 2.2) * .4); }; };
// ---- meshes to hang on a figure
export const mat = () => { const m = charMat(); return m; };
export const mesh = (geo, o = {}) => { const m = new THREE.Mesh(geo, mat()); if (o.glow) m.userData.glow = o.glow; if (o.loose) m.userData.loose = o.loose; if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) typeof o.s === 'number' ? m.scale.setScalar(o.s) : m.scale.set(...o.s); m.name = o.name || ''; return m; };
export const made = (f, o) => { const g = new GB(); f(g); return mesh(g.build(), o); };
export const gear = async (id, tints = [], o = {}) => { await gearReady; whenGear(id, () => {}); await until(() => hasGear(id)); return mesh(gearGeometry(id, tints), o); };
const packs = {}; export const prop = async (id, o = {}, opt) => { for (const p of ['props', 'deep', 'far', 'wild']) await (packs[p] ||= PR.loadProps(p)); const g = propGeo(id, opt); if (!g) throw Error('no prop ' + id); return mesh(g, o); };
export const node = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// move the corners of a figure that belong to some joints, before anything is recorded (broader wings, a longer snout)
export function reshape(m, f) { const sk = m.root.userData.skin || m.skin, g = sk.geometry = sk.geometry.clone(), p = g.attributes.position, si = g.attributes.skinIndex, names = sk.skeleton.bones.map(b => Object.keys(m.B).find(k => m.B[k] === b) || ''), v = new THREE.Vector3(), at = sk.skeleton.boneInverses.map(q => new THREE.Vector3().setFromMatrixPosition(q).negate()); const P = p.array instanceof Float32Array ? p : new THREE.BufferAttribute(new Float32Array(p.count * 3), 3); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const j = si.getX(i); f(v, names[j], at[j]); P.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('position', P); g.deleteAttribute('normal'); g.computeVertexNormals(); return m; }
export const big = (m, k) => { m.root.scale.multiplyScalar(k); return m; };
// triangles to leave out, by colour or place
export const without = (cap, f) => { const I = []; for (let i = 0; i < cap.I.length; i += 3) { const a = cap.I[i]; if (![cap.I[i], cap.I[i + 1], cap.I[i + 2]].some(q => f(cap.C[q * 3], cap.C[q * 3 + 1], cap.C[q * 3 + 2], cap.P[q * 3], cap.P[q * 3 + 1], cap.P[q * 3 + 2]))) I.push(a, cap.I[i + 1], cap.I[i + 2]); } cap.I = I; return cap; };
export const W = 0xffffff, suit = (id, col = W, col2 = W, trim = W, orb = W) => ({ art: id, type: 'cap', col, col2, trim, orb, cls: /robe|gown|dress/.test(id) ? 'robe' : 'light' });
export const arm = (type, id, col = W, col2, trim, orb) => ({ type, art: id, col, col2, trim, orb });
// which joints are the top half, for blows struck on the walk; and which is the head
export const upper = (rig, m) => { const B = m.B || {}, low = new Set(['pelvis', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'].map(k => B[k])); const x = { upper: rig.joints.map(j => { if (j === m.body || low.has(j)) return 0; for (let q = j; q; q = q.parent) if (q === B.spine) return 1; return 0; }), head: rig.joints.indexOf(B.head) }; for (const [k, b, p] of [['tip', B.wR, null], ['hand', B.handR, null], ['handL', B.handL, null]]) { let j = b; while (j && rig.joints.indexOf(j) < 0) j = j.parent; if (j) x[k] = rig.joints.indexOf(j); } return x; };
export { THREE, GB, shade, mix, R, beast, person, eyeLit, capture, until, settleArt };
