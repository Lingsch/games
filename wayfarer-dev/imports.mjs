// static check: every named import exists as an export of the module it comes from; every `Ns.name` used on a namespace import exists too
import fs from 'node:fs';
const dir = process.argv[2], files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
const src = Object.fromEntries(files.map(f => [f, fs.readFileSync(dir + '/' + f, 'utf8')])), exp = {};
for (const f of files) { const s = new Set(); for (const m of src[f].matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) s.add(m[1]);
  for (const m of src[f].matchAll(/export\s+const\s+([^=;]+?)\s*=/g)) for (const n of m[1].split(',')) s.add(n.trim());
  for (const m of src[f].matchAll(/^export const ([\w$]+) = [^;]*?;\s*export const/gm)) s.add(m[1]);
  // several on one line: "export const a = ..., b = ...;" and "export const maxHp = ...; export const maxMp"
  for (const m of src[f].matchAll(/export const ([\s\S]*?);/g)) { let depth = 0, cur = '', parts = []; for (const ch of m[1]) { if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--; if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch; } parts.push(cur); for (const p of parts) { const mm = p.match(/^\s*([A-Za-z_$][\w$]*)\s*=/); if (mm) s.add(mm[1]); } }
  if (f === 'three.js') s.add('*'); exp[f] = s; }
let bad = 0;
for (const f of files) {
  for (const m of src[f].matchAll(/import\s+\{([^}]+)\}\s+from\s+'\.\/([\w.]+)'/g)) { const from = m[2]; if (!exp[from]) { console.log('NO MODULE', from, 'in', f); bad++; continue; } if (exp[from].has('*')) continue; for (const n of m[1].split(',').map(x => x.trim().split(/\s+as\s+/)[0]).filter(Boolean)) if (!exp[from].has(n)) { console.log(`BAD IMPORT ${n} from ${from} in ${f}`); bad++; } }
  for (const m of src[f].matchAll(/import\s+\*\s+as\s+(\w+)\s+from\s+'\.\/([\w.]+)'/g)) { const ns = m[1], from = m[2]; if (!exp[from] || exp[from].has('*')) continue; const used = new Set(); for (const u of src[f].matchAll(new RegExp('(?<![\\w$.])' + ns + '\\.([A-Za-z_$][\\w$]*)', 'g'))) used.add(u[1]); for (const n of used) if (!exp[from].has(n)) { console.log(`BAD MEMBER ${ns}.${n} (module ${from}) in ${f}`); bad++; } }
}
console.log(bad ? bad + ' problems' : 'imports OK');
