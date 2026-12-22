// Wayfarer: the ground (Build 16.45). Eleven kinds of it, modelled in Blender as squares that repeat without a seam and photographed
// from above (art branch, art/studies/armoury-18, g_bake.py): what colour every part is, which way it faces and how high it stands.
// They come in two sizes, for phones and for everything else. Each is laid in as it arrives; until then that ground is a plain tint.
import * as THREE from './three.js';
import { G, X } from './core.js';
import { U, M } from './toon.js';

export const LAYERS = ['grass', 'litter', 'dirt', 'sand', 'redearth', 'ash', 'rock', 'cobble', 'slabs', 'plaza', 'hexes'];      // the shader counts on this order (glsl.js)
const V = 1, got = new Set(), asked = {}; let SZ = 0, A = null, B = null;
let phone = false;
const mk = (v, layers = LAYERS.length) => { const r = G.renderer, d = new Uint8Array(SZ * SZ * 4 * layers); new Uint32Array(d.buffer).fill(v); const t = new THREE.DataArrayTexture(d, SZ, SZ, layers); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(phone ? 4 : 8, r.capabilities.getMaxAnisotropy()); t.needsUpdate = true; r.initTexture(t); t.image = { data: null, width: SZ, height: SZ, depth: layers }; return t; };
function open() { if (A) return; phone = G.touch || (G.quality ?? 1) < 1; SZ = phone ? 512 : 1024; A = mk(0x80808080); B = mk(0xffff8080); U.uG.value = A; U.uGn.value = B; U.uGq.value.set(1, phone ? 0 : 1, 0, 0); }
// a picture and its three grey panels made into the two that the shader reads: colour with height, and lean
const both = (a, n) => { const N = new Uint8Array(SZ * SZ * 4), C = new Uint8Array(a.buffer.slice(0)); for (let y = 0, q = 0; y < SZ; y++) for (let x = 0; x < SZ; x++, q += 4) { const o = y * SZ * 3 * 4; N[q] = n[o + x * 4]; N[q + 1] = n[o + (SZ + x) * 4]; const h = n[o + (SZ * 2 + x) * 4]; C[q + 3] = h; N[q + 2] = h; N[q + 3] = 255; } return [C, N]; };
const px = async (url, w, h) => { const b = await fetch(url).then(r => { if (!r.ok) throw Error(url + ' ' + r.status); return r.blob(); }), im = await createImageBitmap(b), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); im.close?.(); return g.getImageData(0, 0, w, h).data; };
function lay(tex, i, data) { const r = G.renderer, gl = r.getContext(), t = r.properties.get(tex).__webglTexture; r.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, SZ, SZ, 1, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); r.state.unbindTexture(); }
export function loadGround(name) { const i = LAYERS.indexOf(name); if (i < 0) return Promise.resolve(false); open(); return asked[name] || (asked[name] = (async () => { const at = new URL(`../art/ground/${SZ}/${name}`, import.meta.url).href, [a, n] = await Promise.all([px(`${at}.webp?v=${V}`, SZ, SZ), px(`${at}_n.webp?v=${V}`, SZ * 3, SZ)]);
  const [C, N] = both(a, n);
  lay(A, i, C); lay(B, i, N); got.add(name); return true; })().catch(e => { console.warn('ground:', name, e.message); return false; })); }
// the Vale's own first; the rest of the world's while you play
export const groundReady = () => Promise.race([Promise.all(['grass', 'dirt', 'cobble'].map(loadGround)), new Promise(r => setTimeout(r, 5000))]);
export async function groundRest() { for (const n of LAYERS) await loadGround(n); }

// ---------- underground ----------
// [what was laid there, metres to the picture, what gathers on it, metres to that, its colour, the colour of what gathers, how much of that, how much it shines]
const FLOOR = { stone: ['flags', 5.2, 'dirt', 4, [.60, .57, .52], [.44, .37, .30], 1, .4], white: ['marble', 5.2, 'sand', 4, [.80, .78, .73], [.76, .68, .50], .8, .7], sea: ['drowned', 5, 'sand', 4, [.44, .51, .48], [.46, .46, .37], .7, 1], dead: ['tomb', 4.6, 'dirt', 4, [.44, .44, .50], [.48, .46, .42], .9, .45], jungle: ['plaza', 4.4, 'litter', 4, [.48, .52, .40], [.36, .38, .22], 1, .35], lava: ['hexes', 4.4, 'ash', 5, [.30, .28, .31], [.27, .23, .22], 1, .35], hum: ['works', 4, 'dirt', 4, [.40, .44, .49], [.25, .25, .27], .6, 1],
  mine: ['cavern', 5.6, 'dirt', 4, [.52, .45, .37], [.42, .34, .26], .8, .2], oak: ['roots', 4.6, 'litter', 4, [.42, .33, .22], [.34, .36, .20], .9, .15], ossuary: ['tomb', 4.6, 'dirt', 4, [.54, .53, .53], [.54, .50, .44], 1, .35], cellar: ['flags', 5.2, 'dirt', 4, [.60, .52, .44], [.44, .35, .27], .9, .4], race: ['drowned', 5, 'dirt', 4, [.46, .50, .46], [.36, .34, .28], .6, 1] };
let DA = null, DB = null, deepNow = ''; const pics = new Map();
const pic = name => pics.get(name) || (pics.set(name, (async () => { const at = new URL(`../art/ground/${SZ}/${name}`, import.meta.url).href, [a, n] = await Promise.all([px(`${at}.webp?v=${V}`, SZ, SZ), px(`${at}_n.webp?v=${V}`, SZ * 3, SZ)]); return both(a, n); })()), pics.get(name));
export async function deepGround(kind) { const F = FLOOR[kind]; if (!F || deepNow === kind) return !!F; deepNow = kind; open(); if (!DA) { DA = mk(0x80808080, 2); DB = mk(0xffff8080, 2); M.deep.uniforms.uG.value = DA; M.deep.uniforms.uGn.value = DB; } const u = M.deep.uniforms; u.uDp.value.set(F[1], F[3], F[6], F[7]); u.uDust.value.setRGB(...F[5]);
  const put = async (i, n) => { try { const [C, N] = await pic(n); if (deepNow === kind) { lay(DA, i, C); lay(DB, i, N); } } catch (e) { pics.delete(n); console.warn('floor:', n, e.message); } }; await Promise.all([put(0, F[0]), put(1, F[2])]); while (pics.size > 4) pics.delete(pics.keys().next().value); return true; }
export const deepTint = kind => FLOOR[kind]?.[4];
X.deepGround = deepGround; X.deepTint = deepTint;
X.groundTest = { FLOOR, deep: () => deepNow, LAYERS, got, size: () => SZ };
