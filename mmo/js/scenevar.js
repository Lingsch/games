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
