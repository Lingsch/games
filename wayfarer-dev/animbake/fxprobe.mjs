import { load, poser, dec, THREE } from './lib.mjs';
const G = await load(process.argv[2]); const P = poser(G, G.anims[0]); const tops = G.r.listScenes()[0].listChildren();
console.log(process.argv[2].split('/').pop(), 'tops', tops.length, 'nodes', G.nodes.length, 'meshes', G.r.listMeshes().length, 'range', (P.range*24).toFixed(0));
for (const f of [0, 6, 10, 14, 18, 22, 26, 32, 40, 47]) { const S = P.at(f / 24); const pts = []; let vis = 0;
  for (const n of G.nodes) if (n.getMesh()) { const d = dec(S.world(n)); if (d.s.x > .01) { vis++; pts.push(d.p); } }
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length)); let mn = new THREE.Vector3(1e9,1e9,1e9), mx = new THREE.Vector3(-1e9,-1e9,-1e9); pts.forEach(p => { mn.min(p); mx.max(p); });
  console.log(' f', f, 'vis', vis, 'c', c.toArray().map(v => v.toFixed(2)).join(','), 'x', mn.x.toFixed(2), mx.x.toFixed(2), 'y', mn.y.toFixed(2), mx.y.toFixed(2)); }
