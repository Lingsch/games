// Wayfarer: the ground (Build 16.45). Eleven kinds of it, modelled in Blender as squares that repeat without a seam and photographed
// from above (art branch, art/studies/armoury-18, g_bake.py): what colour every part is, which way it faces and how high it stands.
// They come in two sizes, for phones and for everything else. Each is laid in as it arrives; until then that ground is a plain tint.
import * as THREE from './three.js';
import { G, X } from './core.js';
import { U, M } from './toon.js';
import { SURF } from './atlas.js';

export const LAYERS = ['grass', 'litter', 'dirt', 'sand', 'redearth', 'ash', 'rock', 'cobble', 'slabs', 'plaza', 'hexes'];      // the shader counts on this order (glsl.js)
const V = 1, got = new Set(), asked = {}; let SZ = 0, A = null, B = null;
let phone = false;
const mk = (v, layers = LAYERS.length) => { const r = G.renderer, d = new Uint8Array(SZ * SZ * 4 * layers); new Uint32Array(d.buffer).fill(v); const t = new THREE.DataArrayTexture(d, SZ, SZ, layers); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(phone ? 4 : 8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; r.initTexture(t); t.image = { data: null, width: SZ, height: SZ, depth: layers }; return t; };
function open() { if (A) return; G.renderer.domElement.addEventListener('webglcontextrestored', again); phone = G.touch || (G.quality ?? 1) < 1; SZ = phone ? 512 : 1024; A = mk(0x80808080); B = mk(0xffff8080); U.uG.value = A; U.uGn.value = B; U.uGq.value.set(1, phone ? 0 : 1, 0, 0); }
// a picture and its three grey panels made into the two that the shader reads: colour with height, and lean
const both = (a, n) => { const N = new Uint8Array(SZ * SZ * 4), C = new Uint8Array(a.buffer.slice(0)); for (let y = 0, q = 0; y < SZ; y++) for (let x = 0; x < SZ; x++, q += 4) { const o = y * SZ * 3 * 4; N[q] = n[o + x * 4]; N[q + 1] = n[o + (SZ + x) * 4]; const h = n[o + (SZ * 2 + x) * 4]; C[q + 3] = h; N[q + 2] = h; N[q + 3] = 255; } return [C, N]; };
const px = async (url, w, h) => { const b = await fetch(url).then(r => { if (!r.ok) throw Error(url + ' ' + r.status); return r.blob(); }), im = await createImageBitmap(b), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); im.close?.(); return g.getImageData(0, 0, w, h).data; };
function lay(tex, i, data, S = SZ, mips = true) { const r = G.renderer, gl = r.getContext(), t = r.properties.get(tex).__webglTexture, f = tex.format === THREE.RGFormat ? gl.RG : gl.RGBA; r.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, f === gl.RG ? 1 : 4); if (data) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, f, gl.UNSIGNED_BYTE, data); if (mips) gl.generateMipmap(gl.TEXTURE_2D_ARRAY); r.state.unbindTexture(); }
export function loadGround(name) { const i = LAYERS.indexOf(name); if (i < 0) return Promise.resolve(false); open(); return asked[name] || (asked[name] = (async () => { const at = new URL(`../art/ground/${SZ}/${name}`, import.meta.url).href, [a, n] = await Promise.all([px(`${at}.webp?v=${V}`, SZ, SZ), px(`${at}_n.webp?v=${V}`, SZ * 3, SZ)]);
  const [C, N] = both(a, n);
  lay(A, i, C); lay(B, i, N); got.add(name); return true; })().catch(e => { console.warn('ground:', name, e.message); return false; })); }
// the Vale's own first; the rest of the world's while you play
export const groundReady = () => Promise.race([Promise.all(['grass', 'dirt', 'cobble'].map(loadGround)), new Promise(r => setTimeout(r, 5000))]);
export async function groundRest() { for (const n of LAYERS) await loadGround(n); }

// ---------- what walls, roofs, boards, doors and shelves are covered with (atlas.js, SURF) ----------
const WV = 1, FIRST = ['stone', 'planks', 'plaster', 'timber', 'floorwood', 'shingle', 'door', 'window', 'thatch', 'flag', 'cave', 'crypt', 'books']; let walls = null;
export function loadSurfaces() { return walls || (walls = (async () => { const A = U.uArr.value, B = U.uArn.value, S = A.image.width, r = G.renderer; for (const t of [A, B]) { r.initTexture(t); t.image = { data: null, width: S, height: S, depth: SURF.length }; }
  let fresh = false; const far = () => { if (!fresh) return; fresh = false; lay(A, 0, null, S); lay(B, 0, null, S); }, tick = setInterval(far, 500);      // what has come is seen from a distance as well, before the rest is there
  const one = async n => { try { const at = new URL(`../art/surf/${S}/${n}`, import.meta.url).href, [a, q] = await Promise.all([px(`${at}.webp?v=${WV}`, S, S), px(`${at}_n.webp?v=${WV}`, S * 2, S)]), C = new Uint8Array(S * S * 4), N = new Uint8Array(S * S * 2); for (let y = 0; y < S; y++) { C.set(a.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); const o = (S - 1 - y) * S * 2 * 4; for (let x = 0; x < S; x++) { N[(y * S + x) * 2] = q[o + x * 4]; N[(y * S + x) * 2 + 1] = q[o + (S + x) * 4]; } } const i = SURF.indexOf(n); lay(A, i, C, S, false); lay(B, i, N, S, false); wall.add(n); fresh = true; } catch (e) { console.warn('surface:', n, e.message); } };
  for (const set of [FIRST, SURF.filter(n => !FIRST.includes(n))]) { await Promise.all(set.map(one)); far(); } clearInterval(tick); return wall.size; })()); }
const wall = new Set();

// ---------- underground ----------
// [what was laid there, metres to the picture, what gathers on it, metres to that, its colour, the colour of what gathers, how much of that, how much it shines]
const FLOOR = { stone: ['flags', 5.2, 'dirt', 4, [.60, .57, .52], [.44, .37, .30], 1, .4], white: ['marble', 5.2, 'sand', 4, [.80, .78, .73], [.76, .68, .50], .8, .7], sea: ['drowned', 5, 'sand', 4, [.44, .51, .48], [.46, .46, .37], .7, 1], dead: ['tomb', 4.6, 'dirt', 4, [.44, .44, .50], [.48, .46, .42], .9, .45], jungle: ['plaza', 4.4, 'litter', 4, [.48, .52, .40], [.36, .38, .22], 1, .35], lava: ['hexes', 4.4, 'ash', 5, [.30, .28, .31], [.27, .23, .22], 1, .35], hum: ['works', 4, 'dirt', 4, [.40, .44, .49], [.25, .25, .27], .6, 1],
  mine: ['cavern', 5.6, 'dirt', 4, [.52, .45, .37], [.42, .34, .26], .8, .2], oak: ['roots', 4.6, 'litter', 4, [.42, .33, .22], [.34, .36, .20], .9, .15], ossuary: ['tomb', 4.6, 'dirt', 4, [.54, .53, .53], [.54, .50, .44], 1, .35], cellar: ['flags', 5.2, 'dirt', 4, [.60, .52, .44], [.44, .35, .27], .9, .4], race: ['drowned', 5, 'dirt', 4, [.46, .50, .46], [.36, .34, .28], .6, 1],
  ice: ['cavern', 5.6, 'sand', 4, [.62, .76, .86], [.86, .94, .99], 1, 1], nest: ['roots', 4.6, 'litter', 4, [.56, .42, .24], [.62, .46, .22], 1, .2], crystal: ['cavern', 5.6, 'ash', 5, [.42, .36, .56], [.34, .28, .48], .7, .9], sand: ['plaza', 4.4, 'sand', 4, [.78, .64, .44], [.84, .70, .46], 1, .3], library: ['marble', 5.2, 'dirt', 4, [.56, .46, .34], [.44, .35, .26], .5, .6], prison: ['flags', 5.2, 'dirt', 4, [.50, .51, .53], [.36, .34, .31], 1, .45],
  forge: ['works', 4, 'ash', 5, [.42, .35, .32], [.22, .19, .18], 1, .5], temple: ['marble', 5.2, 'dirt', 4, [.80, .73, .60], [.62, .52, .38], .6, .8], garden: ['plaza', 4.4, 'litter', 4, [.46, .54, .44], [.30, .40, .22], 1, .4], fort: ['cavern', 5.6, 'dirt', 4, [.54, .46, .36], [.42, .34, .25], 1, .2] };
let DA = null, DB = null, deepNow = ''; const pics = new Map();
const pic = name => pics.get(name) || (pics.set(name, (async () => { const at = new URL(`../art/ground/${SZ}/${name}`, import.meta.url).href, [a, n] = await Promise.all([px(`${at}.webp?v=${V}`, SZ, SZ), px(`${at}_n.webp?v=${V}`, SZ * 3, SZ)]); return both(a, n); })()), pics.get(name));
export async function deepGround(kind) { const F = FLOOR[kind]; if (!F || deepNow === kind) return !!F; deepNow = kind; open(); if (!DA) { DA = mk(0x80808080, 2); DB = mk(0xffff8080, 2); M.deep.uniforms.uG.value = DA; M.deep.uniforms.uGn.value = DB; } const u = M.deep.uniforms; u.uDp.value.set(F[1], F[3], F[6], F[7]); u.uDust.value.setRGB(...F[5]);
  const put = async (i, n) => { try { const [C, N] = await pic(n); if (deepNow === kind) { lay(DA, i, C); lay(DB, i, N); } } catch (e) { pics.delete(n); console.warn('floor:', n, e.message); } }; await Promise.all([put(0, F[0]), put(1, F[2])]); while (pics.size > 4) pics.delete(pics.keys().next().value); return true; }
// ---------- when the device takes the pictures away ----------
// A phone that needs its memory while you look at something else takes everything off the graphics chip, and gives it back empty. three.js sends again what it still has in hand; the pictures of this file were let go once they had been sent, so they are fetched again (they lie in the browser's own store).
const refill = (t, v, n, rg) => { const S = t.image.width, d = new Uint8Array(S * S * (rg ? 2 : 4) * n), im = { width: S, height: S, depth: n }; if (rg) d.fill(v); else new Uint32Array(d.buffer).fill(v); t.image = { data: d, ...im }; t.needsUpdate = true; G.renderer.initTexture(t); t.image = { data: null, ...im }; };
export function again() { const n = LAYERS.length, L = Object.keys(asked); refill(A, 0x80808080, n); refill(B, 0xffff8080, n); got.clear(); for (const k of L) delete asked[k]; L.forEach(loadGround);
  if (walls) { refill(U.uArr.value, 0x70707070, SURF.length); refill(U.uArn.value, 128, SURF.length, true); wall.clear(); walls = null; loadSurfaces(); }
  if (DA) { refill(DA, 0x80808080, 2); refill(DB, 0xffff8080, 2); const k = deepNow; deepNow = ''; if (k) deepGround(k); }
  X.lumeAgain?.(); }
export const deepTint = kind => FLOOR[kind]?.[4];
X.deepGround = deepGround; X.deepTint = deepTint;
X.groundTest = { wall, SURF, FLOOR, deep: () => deepNow, LAYERS, got, size: () => SZ };
