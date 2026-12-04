// every ability in the live game: how many, how many names, which share a pictograph or have none of their own
import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const { EMOJI } = await import('/home/claude/games/artkit/iconmap.js?x=' + Date.now()); const { ABILITY } = await import('/home/claude/games/mmo/art/icons.js?x=' + Date.now());
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage();
await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART && window.__G', { timeout: 60000 });
await pg.evaluate(() => { const G = __G; G.Game.newGame('bulwark', 'Rod', 1234); }); await new Promise(r => setTimeout(r, 2500));
const all = await pg.evaluate(() => { const A = __ART.G, C = A.CLASSES, out = []; const seen = new Set(), add = (a, cls, src) => { try { if (a && typeof a === 'object' && a.name && !seen.has(a)) { seen.add(a); let type = ''; try { type = A.abilityType(a); } catch (e) { } out.push({ name: a.name, icon: a.icon || '', cls, src, lvl: a.lvl || 0, type }); } } catch (e) { } };
  for (const k in C) { const c = C[k]; for (const id in (c.abilities || {})) add(c.abilities[id], k, 'class'); for (const key of Object.keys(c)) { const v = c[key]; if (key !== 'abilities' && v && typeof v === 'object') for (const id in v) { const a = v[id]; try { if (a && typeof a === 'object' && a.name && a.icon && (a.cd != null || a.kind)) add(a, k, key); } catch (e) { } } } }
  const W = __G, extra = {}; for (const key of Object.keys(W)) { const v = W[key]; if (v && typeof v === 'object' && !Array.isArray(v) && key !== 'S') { let n = 0; try { for (const id in v) { const a = v[id]; if (a && typeof a === 'object' && a.name && a.icon && (a.cd != null) && a.kind) { add(a, key, 'G.' + key); n++; } } } catch (e) { } if (n) extra[key] = n; } }
  return { out, classes: Object.keys(C).length, extra }; });
await b.close(); const find = e => EMOJI[e] || EMOJI[e + '️'] || EMOJI[e.replace(/️/g, '')], base = s => (s || '').replace(/\s+(?:I{1,3}|IV|V|VI{0,3}|IX|X|\(.*\))$/, '').trim();
const L = all.out, names = new Set(L.map(a => a.name)), by = {}; for (const a of L) { const n = base(a.name); (by[n] = by[n] || { name: n, cls: new Set(), emoji: a.icon, src: a.src, n: 0 }); by[n].cls.add(a.cls); by[n].n++; }
const use = {}, none = [], viaEmoji = []; for (const n in by) { const r = by[n]; r.pic = ABILITY[n] || (find(r.emoji) || [''])[0]; if (!r.pic) none.push(n); else { if (!ABILITY[n]) viaEmoji.push(n); (use[r.pic] = use[r.pic] || []).push(n); } }
const shared = Object.entries(use).filter(([p, v]) => v.length > 1); const src = {}; L.forEach(a => src[a.src] = (src[a.src] || 0) + 1);
console.log('classes', all.classes, '| ability entries', L.length, '| distinct names', names.size, '| distinct without rank numbers', Object.keys(by).length, '| by source', JSON.stringify(src), '| other tables', JSON.stringify(all.extra));
console.log('per class:', Object.entries(L.reduce((m, a) => (m[a.cls] = (m[a.cls] || 0) + 1, m), {})).map(([k, v]) => k + ' ' + v).join(', '));
console.log('sharing a pictograph:', shared.reduce((n, [, v]) => n + v.length, 0), 'in', shared.length, 'groups'); for (const [p, v] of shared) console.log('  ' + p + ': ' + v.join('; '));
console.log('plain emoji, no pictograph:', none.length, none.slice(0, 30).join('; ')); console.log('own pictograph only through its emoji (not named in icons.js):', viaEmoji.length);
fs.writeFileSync('/home/claude/audit/abilnow.json', JSON.stringify({ list: L, by: Object.values(by).map(r => ({ ...r, cls: [...r.cls] })) }));
