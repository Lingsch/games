// Bake Rod's art GLBs for Wayfarer. Each primitive's material colour is multiplied into its vertex colours and turned
// to sRGB (the game draws colours as written); glowing parts (emissive) get alpha 255 so the game can light them at
// night; then everything is one material, joined into as few draws as possible, welded, and meshopt-compressed.
import { NodeIO, Primitive } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, meshopt, prune, flatten, join, uninstance, unpartition } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs'; import path from 'path';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const toS = v => { v = Math.max(0, Math.min(1, v)); return v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; };
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const log = [];
let n = 0, inB = 0, outB = 0;
for (const [src, dst, placements] of jobs) {
  const doc = await io.read(src), root = doc.getRoot();
  const one = doc.createMaterial('art').setBaseColorFactor([1, 1, 1, 1]).setDoubleSided(true).setRoughnessFactor(1).setMetallicFactor(0);
  let prims = 0, glow = 0;
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) {
    if (p.getMode() !== Primitive.Mode.TRIANGLES) { p.dispose(); continue; }
    const mt = p.getMaterial(), bc = mt ? mt.getBaseColorFactor() : [1, 1, 1, 1], em = mt ? mt.getEmissiveFactor() : [0, 0, 0];
    const lit = em[0] + em[1] + em[2] > .05, pos = p.getAttribute('POSITION'), cnt = pos.getCount(), old = p.getAttribute('COLOR_0');
    const out = new Uint8Array(cnt * 4), tmp = [];
    for (let i = 0; i < cnt; i++) { let r = 1, g = 1, b = 1; if (old) { old.getElement(i, tmp); r = tmp[0]; g = tmp[1]; b = tmp[2]; }
      out[i * 4] = Math.round(toS(r * bc[0]) * 255); out[i * 4 + 1] = Math.round(toS(g * bc[1]) * 255); out[i * 4 + 2] = Math.round(toS(b * bc[2]) * 255); out[i * 4 + 3] = lit ? 255 : 0; }
    const acc = doc.createAccessor().setType('VEC4').setArray(out).setNormalized(true).setBuffer(root.listBuffers()[0]);
    p.setAttribute('COLOR_0', acc); for (const s of p.listSemantics()) if (!['POSITION', 'NORMAL', 'COLOR_0'].includes(s)) p.setAttribute(s, null);
    p.setMaterial(one); prims++; if (lit) glow++;
  }
  for (const mt of root.listMaterials()) if (mt !== one) mt.dispose();
  // Only explicitly activated placements retain a separate draw and a named node.
  if (placements) {
    const keep = new Set(JSON.parse(fs.readFileSync(placements, 'utf8')).objects.map(o => o.node));
    for (const node of root.listNodes()) {
      node.getMesh()?.setName('');
      if (!keep.delete(node.getName())) node.setName('');
    }
    if (keep.size) throw new Error('Missing placement nodes: ' + [...keep]);
  }
  await doc.transform(uninstance(), flatten(), join({ keepNamed: !!placements }), dedup(), prune(), weld(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  fs.mkdirSync(path.dirname(dst), { recursive: true }); await io.write(dst, doc);
  const draws = root.listMeshes().reduce((a, m) => a + m.listPrimitives().length, 0);
  log.push([path.basename(dst), prims, draws, glow]);
  inB += fs.statSync(src).size; outB += fs.statSync(dst).size; n++;
}
fs.writeFileSync(process.argv[3] || 'bake-log.json', JSON.stringify(log));
console.log(`baked ${n} files: ${(inB / 1e6).toFixed(1)} MB -> ${(outB / 1e6).toFixed(1)} MB; max draws ${Math.max(...log.map(l => l[2]))}`);
