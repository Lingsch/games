import { NodeIO } from '@gltf-transform/core'; import { getBounds } from '@gltf-transform/functions'; import fs from 'fs';
const props = JSON.parse(fs.readFileSync('props.json')); const inv = Object.fromEntries((await import('fs')).readFileSync('/home/claude/art13/master/Inventory.csv','utf8').split('\n').slice(1).filter(Boolean).map(l=>{const c=l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(s=>s.replace(/,$/,'').replace(/^"|"$/g,'')); return [c[3]+'|'+c[4]+'|'+c[2], c[7]];}));
const io = new NodeIO(); const out = [];
for (const p of props) { const rel = inv[p.ed+'|'+Object.keys(inv).find(()=>0) ] ; }
for (const p of props) { const key = Object.keys(inv).find(k => { const [ed, id, cat] = k.split('|'); return ed === p.ed && id.toLowerCase() === p.id && cat === p.cat; });
  const doc = await io.read('/home/claude/art13/master/' + inv[key]); const b = getBounds(doc.getRoot().listScenes()[0]);
  out.push({ ...p, min: b.min.map(v => +v.toFixed(2)), max: b.max.map(v => +v.toFixed(2)) }); }
fs.writeFileSync('props-sized.json', JSON.stringify(out)); console.log(out.length, out.slice(0,3));
