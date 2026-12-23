// Fourfold dev: reads every skill, and walks every road to every finished tower, and says what is wrong with any of them.
//   node check-tree.mjs [-v]   -v also lists how often each skill is dealt
import { CLS, RES } from '../fourfold/js/core.js'; import { describe, parse, ofClass } from '../fourfold/js/dsl.js'; import { G } from '../fourfold/js/glyphs.js'; import { markOf } from '../fourfold/js/marks.js';
import { POOL, ROOTS, SKILLS, SKILLN, WAYS, TOP, ROLES, kids, node, pathId, fromId } from '../fourfold/js/tree.js'; import { compile } from '../fourfold/js/build.js'; import { SUMS } from '../fourfold/js/summons.js';
const bad = [], say = s => bad.push(s); let words = 0;
// each skill by itself
const names = new Map(), put = (n, w) => { const k = n.toLowerCase(); (names.get(k) || names.set(k, []).get(k)).push(w); }, ids = new Map();
for (const c of CLS) { if (ROOTS[c].length !== 20) say(`${c}: ${ROOTS[c].length} starters`); const foe = POOL[c][3].D[0];
  for (const q of SKILLS[c]) { const ab = q.of ? SKILLS[c].find(z => z.lv === 3 && z.n === q.of) : q.lv > 3 ? foe : null; let t = ''; try { t = ofClass(describe(q.code, { sig: ab?.n, sigFx: ab?.fx, res: RES[c] }), c); } catch (e) { say(`${c} ${q.n}: ${e.message}`); continue; } if (!t || /undefined|NaN|null|\$/.test(t)) say(`${c} ${q.n}: ${t}`); words += t.split(' ').length;
    const g = q.g || markOf(q.code)[0]; if (!G[g]) say(`${c} ${q.n}: no picture "${g}"`); if (!'SDHX'.includes(q.r)) say(`${c} ${q.n}: role ${q.r}`); if (q.lv === 3 && !parse(q.code).acts.some(a => !a.quiet)) say(`${c} ${q.n}: an ability that does nothing by itself`); if (ids.has(q.id)) say(`the same id for ${q.n} and ${ids.get(q.id)}`); ids.set(q.id, q.n); for (const m of q.code.replace(/per sum x\d+/g, '').matchAll(/\bsum[\d.]* ([a-z]+)/g)) if (!SUMS[m[1]]) say(`${c} ${q.n}: calls ${m[1]}`);
    if (!(q.lv === 4 && !q.of)) put(q.n, `${c} level ${q.lv}`); }
  const P = POOL[c]; for (const r of P[1]) { const T = P.names[r.n]; if (T?.length !== 16) say(`${c}: ${r.n} has ${T?.length} class names`); else for (const t of T) put(t, `${c} class`); } }
for (const c of CLS.slice(0, 1)) for (const r of ROLES) for (const q of POOL[c][4][r]) if (POOL.rogue[4][r].some(z => z.n === q.n)) put(q.n, 'any class, level 4');
for (const [k, l] of names) if (l.length > 1) say(`name used ${l.length} times: ${k} (${l.join(', ')})`);
// every road
const use = new Map(); let nodes = 0, done = 0; const t0 = Date.now();
for (const c of CLS) { for (const q of SKILLS[c]) use.set(c + q.n, 0); const walk = p => { const K = kids(c, p); if (K.length !== (p.length ? 4 : 20)) say(`${pathId(c, p)}: ${K.length} to choose from`); if (p.length) { if (new Set(K.map(q => q.n)).size < 4) say(`${pathId(c, p)}: the same skill twice`); K.forEach((q, i) => { if (q.r !== ROLES[i]) say(`${pathId(c, p)}: ${q.n} stands in the wrong corner`); }); } K.forEach((q, i) => { nodes++; use.set(c + q.n, use.get(c + q.n) + 1); const r = [...p, i]; if (r.length < TOP) return walk(r); done++; const b = new Set(r.map((_, j) => node(c, r.slice(0, j + 1)).n)); if (b.size < TOP) say(`${pathId(c, r)}: a skill twice on one road`); if (done % 29 === 0) try { compile(c, r); } catch (e) { say(`${pathId(c, r)}: ${e.message}`); } }); }; walk([]); }
if (done !== WAYS) say(`${done} finished towers, not ${WAYS}`); { const [c, p] = fromId('fk201312'); if (pathId(c, p) !== 'fk201312') say('ids do not come back'); }
const never = [...use].filter(q => !q[1]).map(q => q[0]); if (never.length) say(`never dealt (${never.length}): ${never.join(', ')}`);
if (process.argv.includes('-v')) for (const [k, n] of [...use].sort((a, b) => a[1] - b[1]).slice(0, 60)) console.log(n, k);
console.log(`${SKILLN} skills, ${nodes.toLocaleString('en-US')} cards, ${done.toLocaleString('en-US')} finished towers, ${words} words, ${((Date.now() - t0) / 1000).toFixed(0)} s`); if (bad.length) { console.log(bad.slice(0, 80).join('\n')); console.log(bad.length, 'problems'); process.exit(1); }
