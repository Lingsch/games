// Static consistency check for Wayfarer data: every id that code refers to must exist.
import fs from 'node:fs';
const dir = process.argv[2];
const D = await import(dir + '/data.js'), Pp = await import(dir + '/people.js'), Ru = await import(dir + '/rules.js');
const { ITEMS, SPELLS, MOBS, SKILLS, EFFECTS, LOOT, PLANTS, CALLINGS, PEOPLES } = D, { NPCS, SPAWNS } = Pp;
let bad = 0; const err = (...a) => { bad++; console.log('MISSING', ...a); };
const src = {}; for (const f of fs.readdirSync(dir)) if (f.endsWith('.js') && f !== 'dev.js') src[f] = fs.readFileSync(dir + '/' + f, 'utf8');
// 1. item-looking string literals anywhere
const itemRe = /^(w|a|c|sh|p|f|i|m|g|o|r|x|k|b|sb|t|gem|arrow)_[a-z0-9_]+$/, bare = ['gold', 'lockpick', 'torch', 'lantern', 'wicklamp', 'wicklamp_lit', 'bonecoin'];
for (const [f, t] of Object.entries(src)) { const seen = new Set(); for (const m of t.matchAll(/'([a-z0-9_]+)'/g)) { const s = m[1]; if (seen.has(s)) continue; seen.add(s); if (itemRe.test(s) && !ITEMS[s]) { if (f === 'data.js' && /^(w|a)_[a-z]+$/.test(s)) continue; err('item', s, 'in', f); } } }
for (const b of bare) if (!ITEMS[b]) err('item', b);
// 2. structured tables
const it = (id, where) => { if (!ITEMS[id]) err('item', id, where); };
for (const [k, n] of Object.entries(NPCS)) { for (const [id] of n.sells || []) it(id, 'sells ' + k); for (const [id] of n.pocket || []) it(id, 'pocket ' + k); for (const s in n.gear || {}) if (s !== 'offhand') it(n.gear[s], 'gear ' + k); for (const s in n.trains || {}) if (!SKILLS[s]) err('skill', s, k); for (const s of n.spells || []) if (!SPELLS[s]) err('spell', s, k); }
for (const s of SPAWNS) if (!MOBS[s.mob]) err('mob', s.mob, 'spawn ' + s.id);
for (const [k, c] of Object.entries(CALLINGS)) { for (const q of c.kit) it(Array.isArray(q) ? q[0] : q, 'kit ' + k); for (const s of c.spells) if (!SPELLS[s]) err('spell', s, 'calling ' + k); for (const s of c.maj) if (!SKILLS[s]) err('skill', s, 'calling ' + k); }
for (const [k, p] of Object.entries(PEOPLES)) for (const s in p.sk) if (!SKILLS[s]) err('skill', s, 'people ' + k);
for (const [k, t] of Object.entries(LOOT)) for (const [id] of t) it(id, 'loot ' + k);
for (const [k, m] of Object.entries(MOBS)) { for (const [id] of m.loot || []) it(id, 'mobloot ' + k); if (m.model?.[0] === 'human') for (const s in m.model[2] || {}) if (s !== 'offhand') it(m.model[2][s], 'mobgear ' + k); for (const s of m.spells || []) if (!SPELLS[s]) err('spell', s, 'mob ' + k); }
for (const [k, p] of Object.entries(PLANTS)) it(p.give, 'plant ' + k);
for (const r of Ru.RECIPES) { it(r.out[0], 'recipe out'); for (const [id] of r.need) it(id, 'recipe need ' + r.out[0]); }
for (const [f, id] of Object.entries(Ru.ALCH)) { it(id, 'alch ' + f); if (!EFFECTS[f]) err('effect', f, 'alch'); }
for (const [k, d] of Object.entries(ITEMS)) { if (Array.isArray(d.fx)) for (const f of d.fx) { const id = Array.isArray(f) ? f[0] : f; if (!EFFECTS[id]) err('effect', id, 'item ' + k); } else if (d.fx) for (const f in d.fx) if (!EFFECTS[f]) err('effect', f, 'item ' + k); if (d.sk && !SKILLS[d.sk]) err('skill', d.sk, 'item ' + k); if (d.skill && !SKILLS[d.skill]) err('skill', d.skill, 'book ' + k); if (d.type === 'book' && !d.text) err('book text', k); if (d.name == null || d.wt == null || d.val == null) err('item fields', k); }
for (const [k, s] of Object.entries(SPELLS)) { for (const f of s.fx || []) if (!EFFECTS[f[0]]) console.log('note: spell fx not in EFFECTS', k, f[0]); if (!SKILLS[s.sch]) err('school', s.sch, k); }
// 3. quests/screens references by pattern
const q = src['quests.js'];
for (const m of q.matchAll(/topic\('([a-z0-9]+)'/g)) if (!NPCS[m[1]] && m[1] !== 'nessa') err('npc', m[1], 'quest topic');
for (const m of q.matchAll(/learn\('([a-z]+)'\)/g)) if (!SPELLS[m[1]]) err('spell', m[1], 'quests');
for (const m of q.matchAll(/mk === '([a-z]+)'/g)) if (!MOBS[m[1]]) err('mob', m[1], 'quests');
for (const m of q.matchAll(/\['b_[a-z]+', '([a-z]+)'/g)) if (!MOBS[m[1]]) err('mob', m[1], 'bounty');
for (const m of q.matchAll(/gain\('([a-z]+)'/g)) if (!SKILLS[m[1]]) err('skill', m[1], 'quests gain');
for (const [f, t] of Object.entries(src)) for (const m of t.matchAll(/\b(?:R\.)?(?:sk|gain|hasPerk)\('([a-z]+)'/g)) if (!SKILLS[m[1]]) err('skill', m[1], f);
for (const [f, t] of Object.entries(src)) for (const m of t.matchAll(/(?:fxP|hasFxP|fxSum\([a-z.]+,|fxHas\([a-z]+,)\s*\(?'([a-zA-Z]+)'/g)) if (!EFFECTS[m[1]]) console.log('note: effect id used but not in EFFECTS:', m[1], f);
console.log('items', Object.keys(ITEMS).length, 'spells', Object.keys(SPELLS).length, 'mobs', Object.keys(MOBS).length, 'npcs', Object.keys(NPCS).length, 'skills', Object.keys(SKILLS).length, 'recipes', Ru.RECIPES.length);
console.log(bad ? `${bad} PROBLEMS` : 'ALL OK');
