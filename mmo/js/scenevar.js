// Build 18k: draw an instanced list of trees or rocks in variants, so the art layer can give one kind several shapes.
// Each item goes to a variant by where it stands (the same tree is the same shape every visit). With no hook it is one list.
import { addChunked } from './render.js';
import { withVariant, variantsFor } from './models.js';
export function addChunkedV(names, geoOf, mat, list, sway) {
  const n = variantsFor(...[].concat(names));
  if (n <= 1 || list.length < 2) { addChunked(geoOf(), mat, list, sway); return; }
  const B = Array.from({ length: n }, () => []);
  for (const it of list) { const h = Math.imul(Math.floor(it[0] * 10) | 0, 73856093) ^ Math.imul(Math.floor(it[2] * 10) | 0, 19349663); B[(h >>> 0) % n].push(it); }
  B.forEach((b, v) => { if (b.length) addChunked(withVariant(v, geoOf), mat, b, sway); });
}

// Build 18l: the ground hook. Every land's ground and every dungeon's floor asks SCENERY.ground(zone, info) first.
// info: { kind: 'land' | 'dungeon', hgt(x, z), colorAt(x, z) (the game's colour), and for a dungeon plan (kit9 key or null),
// rooms (the floor rectangles [x0, z0, x1, z1]), floor and rock (the plan's colours) }.
// It may return { color(x, z, c, y) => Color (or nothing to keep c), map (a texture in place of the shared detail texture),
// material (the whole material; vertexColors on to keep the colours), add (an Object3D or a list, put in the world with the
// ground and gone with the zone) }. Return nothing and the game's ground is used.
import * as THREE from './three.js';
import { worldGroup, detailTex } from './render.js';
import { SCENERY } from './models.js';
let lastAdd = [];
export function clearGroundAdd() { for (const o of lastAdd) worldGroup.remove(o); lastAdd = []; }
export function groundMaterial(gGeo, info) {
  const f = SCENERY.ground; let r = null;
  if (f) try { r = f(globalThis.__G?.S?.zone, { kind: 'land', ...info }) || null; } catch (e) { console.warn('ground hook failed', e); }
  if (r?.color) {
    const p = gGeo.attributes.position, col = gGeo.attributes.color, c = new THREE.Color();
    try { for (let i = 0; i < p.count; i++) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); const o = r.color(p.getX(i), p.getZ(i), c, p.getY(i)); if (o) col.setXYZ(i, o.r, o.g, o.b); } col.needsUpdate = true; }
    catch (e) { console.warn('ground hook colour failed', e); }
  }
  lastAdd = [];
  if (r?.add) for (const o of [].concat(r.add)) if (o?.isObject3D) { worldGroup.add(o); lastAdd.push(o); }
  return r?.material || new THREE.MeshLambertMaterial({ map: r?.map || detailTex, vertexColors: true });
}
