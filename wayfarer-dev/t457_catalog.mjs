// Check the live registries after side-effect modules have installed the
// later regions, item sets, recipes, NPCs and spell schools.
import { readFileSync } from 'node:fs';
import './scene-fixture.mjs';
import assert from 'node:assert/strict';
const base = new URL('../wayfarer/js/', import.meta.url);
const load = file => import(new URL(file, base));
const code = readFileSync(new URL('main.js', base), 'utf8');
const files = [...code.matchAll(/\bimport\s+(?:[^;'"\n]*?\bfrom\s+)?'\.\/([^']+\.js)'/g)].map(m=>m[1]);
for (const file of files) await load(file);
const {ITEMS,SPELLS,MOBS,PEOPLES,CALLINGS,PLANTS,SKILLS,EFFECTS,LOOT} = await load('data.js');
const {NPCS,SPAWNS} = await load('people.js');
const {RECIPES,ALCH} = await load('rules.js');
(await load('rules.js')).newGame({people:'human',calling:'sellsword'});
const {Q:{QD,T}} = await load('quests.js');
const registries = {ITEMS,SPELLS,MOBS,PEOPLES,CALLINGS,PLANTS,SKILLS,EFFECTS,LOOT,NPCS,SPAWNS,RECIPES,QD};
console.log('Modules:',files.length,'Entries:',Object.fromEntries(Object.entries(registries).map(([k,v])=>[k,Object.keys(v).length])));
let refs=0;
const invalid = new Set();
function check(type,id,location) {
  refs++;
  if (!Object.hasOwn(registries[type],id)) invalid.add(type+' '+id+' in '+location);
}
const item = (id,where)=>check('ITEMS',id,where);
for(const [key,n] of Object.entries(NPCS)) {
  for(const [id] of n.sells || []) item(id,'shop '+key);
  for(const id of Object.values(n.gear || {})) if(typeof id==='string') item(id,'gear '+key);
  for(const id of Object.keys(n.trains || {})) check('SKILLS',id,'trainer '+key);
  for(const id of n.spells || []) check('SPELLS',id,'teacher '+key);
  for(const [id] of n.pocket || []) item(id,'pocket '+key);
}
for(const s of SPAWNS) check('MOBS',s.mob,'spawn '+s.id);
for(const [key,n] of Object.entries(CALLINGS)) {
  for(const id of n.kit) item(Array.isArray(id)?id[0]:id,'kit '+key);
  for(const id of n.spells) check('SPELLS',id,'calling '+key);
  for(const id of n.maj) check('SKILLS',id,'calling '+key);
}
for(const [k,p] of Object.entries(PEOPLES)) for(const id in p.sk) check('SKILLS',id,'people '+k);
for(const [k,list] of Object.entries(LOOT)) for(const [id] of list) item(id,'loot '+k);
for(const [k,n] of Object.entries(MOBS)) for(const [id] of n.loot || []) item(id,'creature '+k);
for(const [k,p] of Object.entries(PLANTS)) item(p.give,'plant '+k);
for(const r of RECIPES) {
  item(r.out[0],'recipe result');
  for(const [id] of r.need) item(id,'recipe '+r.out[0]);
}
for(const [fx,id] of Object.entries(ALCH)) {item(id,'alchemy');check('EFFECTS',fx,'alchemy '+id);}
for(const [k,s] of Object.entries(SPELLS)) check('SKILLS',s.sch,'spell '+k);
for(const [id,d] of Object.entries(ITEMS)) {
  if (d.sk) check('SKILLS',d.sk,'equipment '+id);
  if (Array.isArray(d.fx))
    for (const fx of d.fx) check('EFFECTS', Array.isArray(fx)?fx[0]:fx,'item '+id);
  if (d.spell) check('SPELLS',d.spell,'book '+id);
}
for(const [id,s] of Object.entries(SPELLS))
  for (const fx of s.fx || []) check('EFFECTS',fx[0],'spell '+id);
// Review actual calls in the modules shipped by main, including conditional content.
for (const file of new Set(files)) {
  const text = readFileSync(new URL(file,base),'utf8');
  for (const m of text.matchAll(/\b(?:addItem|itemCount|removeItem|takeItem|give)\(\s*'([\w+]+)'(?=\s*[,\)])/g))
    if (file==='horses.js' && m[0].startsWith('give(')) check('MOBS',m[1],'mount');
    else item(m[1],file+' '+m[0]);
  for (const m of text.matchAll(/\b(?:R\.)?(?:sk|gain|hasPerk)\(\s*'(\w+)'/g))
    check('SKILLS',m[1],file+' '+m[0]);
  for (const m of text.matchAll(/\b(?:learn|castSpell)\(\s*'(\w+)'/g))
    // A local learn() also exists for rune patterns and bard lessons.
    if (!m[0].startsWith('learn(') || !/const learn\s*=/.test(text) || file==='quests.js')
      check('SPELLS',m[1],file+' '+m[0]);
}
assert(files.includes('supplies.js') && files.includes('quests.js') && files.includes('crafts.js'));
for (const t of T) check('NPCS',t.npc,'dialogue');
for(const line of invalid) console.error(line);
console.log({refs, invalid:invalid.size});
// Discard audio and loading timers from the scene fixture.
process.exit(invalid.size ? 1 : 0);
