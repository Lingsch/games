import fs from 'node:fs';
const { EMOJI } = await import('/home/claude/games/artkit/iconmap.js'); const { ABILITY } = await import('/home/claude/games/mmo/art/icons.js');
const find = e => EMOJI[e] || EMOJI[e + '️'] || EMOJI[e.replace(/️/g, '')];
const d = JSON.parse(fs.readFileSync('/home/claude/audit/mmo.json', 'utf8')); const base = s => (s || '').replace(/\s+(?:I{1,3}|IV|V|\(.*\))$/, '').trim(), by = {};
for (const a of d.abil) { const n = base(a.name); const r = by[n] || (by[n] = { name: n, cls: new Set(), emoji: a.icon || '' }); r.cls.add(a.cls); }
const use = {}; for (const n in by) { const r = by[n]; r.pic = ABILITY[n] || (find(r.emoji) || [''])[0]; (use[r.pic] = use[r.pic] || []).push(r); }
const out = []; let n = 0; for (const p in use) if (use[p].length > 1) { n += use[p].length; out.push(p + ': ' + use[p].map(r => r.name + (ABILITY[r.name] ? '*' : '') + ' [' + [...r.cls].map(c => String(c).slice(0, 4)).join('/') + ']').join('; ')); }
console.log('abilities', Object.keys(by).length, 'sharing', n, 'groups', out.length); if (process.argv[2]) console.log(out.join('\n'));
