// Wayfarer: furniture, street things and the dressing of the places underground (Build 16.38). They are modelled in Blender (art
// branch, art/studies/armoury-18) and arrive in two files: art/props/props.bin, which index.html fetches before the game starts,
// and art/props/deep.bin, which follows while you play. put() draws one into the builder of whatever is being built, so a prop is
// part of its room or its street like everything else. Where a file has not come, put() says no and the old shapes are drawn.
import { unzip, openPacked } from './packed.js';
import { TILE } from './atlas.js';
const V = 7, files = {}, at = new Map(), flat = new Map(), asked = {};
export const loadProps = (name = 'props') => asked[name] || (asked[name] = fetch(new URL(`../art/props/${name}.bin?v=${V}`, import.meta.url)).then(r => { if (!r.ok) throw Error('props ' + r.status); return r.arrayBuffer(); }).then(unzip).then(b => {
  const n = b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24, T = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); files[name] = b.subarray(4 + n); for (const k in T) at.set(k, [name, ...T[k]]); return true; }).catch(e => { console.warn('props:', name, e.message); return false; }));
export const hasProp = k => at.has(k) && !off.on;
export const off = { on: false };      // everything as it was before, for comparing
export const bare = { on: false };      // the models without their surfaces, for comparing
export const propNames = () => [...at.keys()];
// Build 16.46: what each part is made of (surfcode.py, art branch) and the picture that covers it (atlas.js, SURF): how many times that goes into a metre,
// and what the colour has to be made up by, because the picture is a little darker than plain. The grain runs one of thirteen ways; WAY holds,
// for each, two directions across it and the one along it.
const STUFF = [null, ['timber', .9, 1], ['hewn', .7, 1], ['bark', .62, .87], ['weave', 1, 1], ['thatch', .5, .854], ['forged', 1.25, 1], ['plaster', .4, .971], ['rock', .4, .888], ['dirt', .4, .906]];
const h2 = Math.SQRT1_2, h3 = 1 / Math.sqrt(3), WAY = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [h2, h2, 0], [h2, -h2, 0], [0, h2, h2], [0, h2, -h2], [h2, 0, h2], [h2, 0, -h2], [h3, h3, h3], [h3, h3, -h3], [h3, -h3, h3], [-h3, h3, h3]].map(d => {
  const [x, y, z] = d, a = Math.abs(x) < .5 ? [1 - x * x, -x * y, -x * z] : [-z * x, -z * y, 1 - z * z], l = Math.hypot(...a), A = a.map(v => v / l), B = [y * A[2] - z * A[1], z * A[0] - x * A[2], x * A[1] - y * A[0]]; return [A, B, d]; });
// how a face is covered: seen along whichever of the two directions across the grain it faces most, or end-on
const plan = (w, x, y, z) => { const [A, B, D] = WAY[w], a = Math.abs(x * A[0] + y * A[1] + z * A[2]), b = Math.abs(x * B[0] + y * B[1] + z * B[2]), d = Math.abs(x * D[0] + y * D[1] + z * D[2]); return d > a && d > b ? 2 : a > b ? 1 : 0; };
// the model as plain triangles: place, normal, colour (0..1), and what each corner takes: 0 or 1 a tint, 252 painted and stirs in the wind, 253 it shines always, 254 it shines by night, 255 painted
export function prop(k) { let p = flat.get(k); if (p) return p; const w = at.get(k); if (!w) return null; const s = openPacked(files[w[0]].subarray(w[1], w[1] + w[2]), 0), n = s.ni; p = { n, P: new Float32Array(n * 3), N: new Float32Array(n * 3), C: new Float32Array(n * 3), Z: new Uint8Array(n), K: new Uint8Array(n / 3), W: new Uint8Array(n / 3), H: new Uint8Array(n / 3) };
  for (let i = 0; i < n; i++) { const v = s.ix[i]; p.Z[i] = s.z[v]; const t = s.z[v] < 252; for (let a = 0; a < 3; a++) { p.P[i * 3 + a] = s.lo[a] + s.q[v * 3 + a] / 65535 * s.sz[a]; p.N[i * 3 + a] = s.n[v * 3 + a] / 127; p.C[i * 3 + a] = s.c[v * 3 + a] / (t ? 127.5 : 255); } }
  if (s.k) for (let t = 0; t < n / 3; t++) { const v = s.ix[t * 3], w = s.k[v]; if (!w) continue; const a = t * 9, Q = p.P, ux = Q[a + 3] - Q[a], uy = Q[a + 4] - Q[a + 1], uz = Q[a + 5] - Q[a + 2], vx = Q[a + 6] - Q[a], vy = Q[a + 7] - Q[a + 1], vz = Q[a + 8] - Q[a + 2], d = Math.min(12, s.w[v] & 15); p.K[t] = w; p.H[t] = s.w[v] >> 4; p.W[t] = d * 3 + plan(d, uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); }
  flat.set(k, p); return p; }
export const forget = () => flat.clear();      // the opened-out copies are only wanted while something is being built
const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
// longer or shorter without fattening the ends: [as modelled, wanted, how much of each end keeps its size] measured from the middle,
// or for something that stands, { y: [foot, head, extra] } moves the head up and stretches what is between
const fit = (v, f) => { const a = Math.abs(v), h = f[0] / 2 - f[2], w = Math.max(.01, f[1] / 2 - f[2]); return a >= h ? Math.sign(v) * (a - h + w) : v * w / h; };
const lift = (v, f) => v <= f[0] ? v : v >= f[1] ? v + f[2] : v + f[2] * (v - f[0]) / (f[1] - f[0]);
// o: { p: [x, y, z], ry, s: n | [x, y, z], t: [tint for 0, tint for 1], x: fit, z: fit, y: lift, k: brightness, lit: another colour for what shines, sway: how far leaves stir at `tall` metres up, on: (x, z) => how much higher the ground is there }
export function put(gb, k, o = {}) {
  const p = hasProp(k) ? prop(k) : null; if (!p) return false; const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, [px, py, pz] = o.p || [0, 0, 0], c = Math.cos(o.ry || 0), sn = Math.sin(o.ry || 0), m = gb.M.elements, T = (o.t || [0xffffff]).map(rgb), br = o.k || 1, L = o.lit ? rgb(o.lit) : null, un = s[0] === s[1] && s[1] === s[2];
  const { P, N, C, UV, FX } = gb, flip = s[0] * s[1] * s[2] < 0;
  let tile = -1, g1 = null, g2 = null, m1 = 1, h1 = 0, up = 1; const n0 = P.length / 3;
  for (let q = 0; q < p.n; q++) { const i = flip ? q - q % 3 + [0, 2, 1][q % 3] : q, a = i * 3; if (q % 3 === 0) { const t = q / 3, w = bare.on ? null : STUFF[p.K[t]]; if (w) { const F = WAY[p.W[t] / 3 | 0], e = p.W[t] % 3; tile = TILE[w[0]]; m1 = w[1]; up = 1 / w[2]; h1 = p.H[t]; g1 = e === 1 ? F[1] : F[0]; g2 = e === 2 ? F[1] : F[2]; } else { tile = -1; up = 1; } } let x = p.P[a], y = p.P[a + 1], z = p.P[a + 2], u = p.N[a], v = p.N[a + 1], w = p.N[a + 2];
    if (o.x) x = fit(x, o.x); if (o.z) z = fit(z, o.z); if (o.y) y = lift(y, o.y); x *= s[0]; y *= s[1]; z *= s[2]; if (!un) { u /= s[0]; v /= s[1]; w /= s[2]; }
    const X = x * c + z * sn + px, Z = -x * sn + z * c + pz, Y = y + py + (o.on ? o.on(X, Z) : 0), A = u * c + w * sn, D = -u * sn + w * c; P.push(m[0] * X + m[4] * Y + m[8] * Z + m[12], m[1] * X + m[5] * Y + m[9] * Z + m[13], m[2] * X + m[6] * Y + m[10] * Z + m[14]);
    const e = m[0] * A + m[4] * v + m[8] * D, f = m[1] * A + m[5] * v + m[9] * D, g = m[2] * A + m[6] * v + m[10] * D, l = Math.hypot(e, f, g) || 1; N.push(e / l, f / l, g / l);
    const zz = p.Z[i]; if ((zz === 254 || zz === 253) && L) { const g = .3 * p.C[a] + .59 * p.C[a + 1] + .11 * p.C[a + 2], h = Math.max(0, g - .55) * 1.3; C.push(Math.min(1, L[0] * (g + .28) + h), Math.min(1, L[1] * (g + .28) + h), Math.min(1, L[2] * (g + .28) + h)); } else if (zz < 252) { const t = T[zz] || T[0]; const b = br * up; C.push(Math.min(1, p.C[a] * t[0] * b), Math.min(1, p.C[a + 1] * t[1] * b), Math.min(1, p.C[a + 2] * t[2] * b)); } else C.push(Math.min(1, p.C[a] * up), Math.min(1, p.C[a + 1] * up), Math.min(1, p.C[a + 2] * up));
    if (tile < 0) UV.push(0, 0); else UV.push((x * g1[0] + y * g1[1] + z * g1[2]) * m1 + h1 * .37, (x * g2[0] + y * g2[1] + z * g2[2]) * m1 + h1 * .61); FX.push(tile, zz === 252 ? (o.sway ?? .15) * Math.min(1, Math.max(.12, p.P[a + 1] / (o.tall || 3))) : 0, zz === 254 ? 1 : zz === 253 ? 3 : 0); }
  (gb.log ||= []).push({ k, ry: o.ry || 0, m: m.slice(), a: n0, b: P.length / 3 });      // everything.js: which corners of the finished mesh this piece is
  return true; }
