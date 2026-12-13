// Bake the art chat's character GLBs for Wayfarer (Build 16.1): keep the skin, the joints and every action; drop
// what is unused, merge duplicates, resample the animation curves, and meshopt-compress. Colours are left as made
// (linear vertex colours under one standard material); the gallery draws them with an sRGB output, which shows them
// as authored.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, resample, meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs'; import path from 'path';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const [src, dst] = process.argv.slice(2); const out = []; let inB = 0, outB = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.glb') ? [path.join(d, e.name)] : []);
for (const f of walk(src)) { const rel = path.relative(src, f), to = path.join(dst, rel); fs.mkdirSync(path.dirname(to), { recursive: true });
  const doc = await io.read(f), r = doc.getRoot();
  await doc.transform(dedup(), prune(), weld(), resample(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(to, doc); const a = fs.statSync(f).size, b = fs.statSync(to).size; inB += a; outB += b;
  const prims = r.listMeshes().flatMap(m => m.listPrimitives()); let tris = 0; for (const p of prims) tris += (p.getIndices()?.getCount() || p.getAttribute('POSITION').getCount()) / 3;
  out.push({ f: rel, anims: r.listAnimations().map(x => x.getName()), tris: Math.round(tris), kb: Math.round(b / 1024), skin: r.listSkins().length }); }
fs.writeFileSync(path.join(dst, 'bake-log.json'), JSON.stringify(out, null, 1));
console.log(out.length, 'files', (inB / 1048576).toFixed(1), 'MB ->', (outB / 1048576).toFixed(1), 'MB');
