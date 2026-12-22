// Fourfold dev: reads every skill in the four trees and says what is wrong with any of them.
import { readFileSync } from 'node:fs';
import { CLS } from '../fourfold/js/core.js';
import { parse, describe } from '../fourfold/js/dsl.js';
const bad = []; const say = s => bad.push(s);
// each branch file on its own first, so one bad line does not hide the rest
import { CAPS } from '../fourfold/js/caps.js';
for (const f of ['f0','f1','f2','f3','r0','r1','r2','r3','m0','m1','m2','m3','h0','h1','h2','h3']) {
  const src = (await import(`../fourfold/js/tree/${f}.js`)).default, own = {}; let a = 0, b = 0, c = 0, bs = 0, cs = 0;
  for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) continue; if (l[0] === '=') { const i = l.indexOf(':'); own[l.slice(1, i).trim()] = l.slice(i + 1).trim(); } }
  const used = new Set();
  for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) continue; if (l[0] === '=') { try { parse(l.slice(l.indexOf(':') + 1).trim().replace(/\$K/g, 'fire').replace(/\$C/g, 'golem').replace(/\$M/g, 'mote')); } catch (e) { say(`${f} ${l} :: ${e.message}`); } continue; }
    const S = l.replace(/^(#|=|>>|>|-)\s*/, '').split('|').map(s => s.trim()); const code = l[0] === '-' ? S[1] : S[2];
    if (S.length !== 3) say(`${f}: ${S.length} parts in ${l}`);
    try { const p = parse(code); describe(code, { sig: 'X', res: 'mana' }); if (l.startsWith('>>') && !p.acts.some(q => !q.quiet)) say(`${f}: signature without an ability: ${l}`); if (l[0] === '-' && 0) 0; } catch (e) { say(`${f}: ${S[0]} :: ${e.message}`); }
    if (l.startsWith('>>')) { if (bs && cs !== 4) say(`${f}: ${cs} fourths before ${S[0]}`); b++; bs++; cs = 0; } else if (l[0] === '>') { if (a && (bs !== 4 || cs !== 4)) say(`${f}: ${bs} thirds / ${cs} fourths before ${S[0]}`); a++; bs = 0; cs = 0; }
    else if (l[0] === '-') { c++; cs++; const q = S[2].split(','); if (q.length !== 4) say(`${f}: ${q.length} endings in ${S[0]}`); const ks = q.map(x => x.slice(x.lastIndexOf(':') + 1).trim()); if (new Set(ks).size !== ks.length) say(`${f}: same ending twice in ${S[0]}`); for (const k of ks) { used.add(k); if (!own[k] && !CAPS[k]) say(`${f}: no ending "${k}" in ${S[0]}`); } } }
  if (a !== 4 || b !== 16 || c !== 64) say(`${f}: ${a} seconds, ${b} thirds, ${c} fourths`);
  for (const k in own) { if (!used.has(k)) say(`${f}: ending "${k}" is never used`); if (CAPS[k]) say(`${f}: ending "${k}" hides the shared one`); }
}
if (bad.length) { console.log(bad.join('\n')); console.log(bad.length, 'problems'); process.exit(1); }
const { TREE, node, kids, pathId } = await import('../fourfold/js/tree.js'); const { compile } = await import('../fourfold/js/build.js');
const names = new Map(), texts = new Map(), glyphs = new Set(), counts = {}; let words = 0;
const walk = (cls, p) => { for (let i = 0; i < 4; i++) { const q = [...p, i], n = node(cls, q); counts[cls] ||= [0, 0, 0, 0, 0]; counts[cls][q.length - 1]++; const nm = n.n.toLowerCase(); (names.get(nm) || names.set(nm, []).get(nm)).push(pathId(cls, q)); glyphs.add(n.g);
  const sig = q.length >= 3 ? node(cls, q.slice(0, 3)).n : null; let t; try { t = describe(n.code, { sig: q.length > 3 ? sig : null, res: 'x' }); } catch (e) { say(`${pathId(cls, q)} ${n.n}: ${e.message}`); t = ''; } if (/undefined|NaN|null/.test(t)) say(`${pathId(cls, q)} ${n.n}: ${t}`); words += t.split(' ').length; const key = cls + t; (texts.get(key) || texts.set(key, []).get(key)).push(pathId(cls, q) + ' ' + n.n);
  if (q.length === 5) { try { compile(cls, q); } catch (e) { say(`${pathId(cls, q)} compile: ${e.message}`); } } else walk(cls, q); } };
for (const c of CLS) walk(c, []);
for (const [n, l] of names) if (l.length > 1) say(`name used ${l.length} times: ${n} (${l.join(' ')})`);
let dup = 0; for (const [t, l] of texts) if (l.length > 1) { dup++; if (process.argv.includes('-d')) console.log(l.join(' = '), '\n   ', t.slice(0, 200)); }
console.log(JSON.stringify(counts), names.size, 'names', texts.size, 'different texts,', dup, 'repeated;', words, 'words');
try { const g = await import('/home/claude/games/artkit/draw/glyphs.mjs'); const have = new Set(Object.keys(g.G)); const miss = [...glyphs].filter(x => !have.has(x)); console.log('glyphs not in the library:', miss.join(' ')); } catch (e) { console.log('glyph check:', e.message); }
if (bad.length) { console.log(bad.join('\n')); console.log(bad.length, 'problems'); }
