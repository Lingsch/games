// Wayfarer: the Crafting step (Build 14.7 onward).
// 14.7: Enchanting takes in Runecraft (the skill key stays 'rune'); four new crafts with their own skills and perk
//       trees: Fletching (arrows and bows), Tailoring (cloth, robes, padded coats, bowstrings), Carpentry (planks,
//       shafts, staves, shields, furniture for the home) and Jewelry (rings and amulets, set with gems). New materials
//       (wool, yarn, silk, dye, resin, planks, shafts, nails, gold, six new gems) sold by the Vale's traders and found
//       in chests. Each station offers its sister crafts as tabs: the anvil does Smithing, Jewelry and Carpentry; the
//       tanning rack does Leatherwork, Tailoring and Fletching.
import { G, S, X } from './core.js';
import { SKILLS, SKILL_KEYS, ITEMS, LOOT, EFFECTS } from './data.js';
import * as R from './rules.js';
import { NPCS } from './people.js';
import { SKILL_IC } from './ui.js';
import { addSkillTree } from './perks.js';

// ---------- Enchanting is Runecraft and enchanting both now ----------
Object.assign(SKILLS.rune, { n: 'Enchanting', d: 'Putting power into things: the five old runes cut into gear, and spells bound into weapons, armour, rings and amulets with a captured spirit. Runecraft and enchanting are one art now.', perks: ['Runes and enchantments hold a quarter more', 'Two runes on one piece', 'Lamps hold stronger spirits', 'Recut a rune without destroying it'] });
// ---------- the four new crafts ----------
const NEW = {
  fletch: { n: 'Fletching', g: 'Crafting', d: 'Arrows and bows: shafts, feathers, heads, and a good string.', perks: ['A bundle of shafts makes twice the arrows', 'Arrows you shoot hit a tenth harder', 'Make steel, silver and kilnsteel arrows', 'Bows draw a tenth faster'] },
  tailor: { n: 'Tailoring', g: 'Crafting', d: 'Cloth, wool and silk: clothes, robes, padded coats and bowstrings.', perks: ['Twice the yarn from a fleece', 'Robes add ten mana while worn', 'Make silk robes and padded coats', 'Cloth you wear counts as nothing on you (for Unarmored)'] },
  carp: { n: 'Carpentry', g: 'Crafting', d: 'Wood worked to a purpose: planks, shafts, staves, shields, and everything a house needs.', perks: ['Twice the planks from a log', 'Shields turn a tenth more', 'Make tower shields and fine furniture', 'Building at home takes half the materials'] },
  jewel: { n: 'Jewelry', g: 'Crafting', d: 'Rings and amulets in copper, silver and gold, and stones set into them.', perks: ['Better prices with anyone', 'Set gems into rings and amulets', 'Set the rarest stones: diamond and star-stone', 'Better prices again'] },
};
for (const [k, s] of Object.entries(NEW)) { if (!SKILLS[k]) { SKILLS[k] = s; SKILL_KEYS.push(k); } addSkillTree(k); }
Object.assign(SKILL_IC, { fletch: 'arrow', tailor: 'needle', carp: 'hammer', jewel: 'gem' });
Object.assign(R.STATION_SKILL, { fletch: 'fletch', tailor: 'tailor', carp: 'carp', jewel: 'jewel' });
// a new journey has every skill; an older one gets the new ones at 5 the first time it is looked at
const ensure = () => { if (!S?.skills) return; for (const k of SKILL_KEYS) if (!S.skills[k]) S.skills[k] = { v: 5, xp: 0 }; };
{ const was = X.hud; X.hud = dt => { ensure(); was?.(dt); }; }

// ---------- materials ----------
const I = (id, o) => { if (!ITEMS[id]) ITEMS[id] = { id, wt: 1, val: 1, ...o }; };
const M = (id, name, val, wt = 1, x = {}) => I(id, { name, type: 'misc', val, wt, ...x });
M('m_wool', 'Raw Fleece', 4, 1); M('m_yarn', 'Yarn', 3, .2); M('m_silk', 'Silk', 30, .2, { d: 'It came from the south, and three traders have had it since then.' }); M('m_dye', 'Dye', 6, .2);
M('m_resin', 'Pine Resin', 3, .3); M('m_plank', 'Planks', 3, 2); M('m_shaft', 'Arrow Shafts', 1, .05); M('m_nails', 'Nails', 1, .05); M('m_bowstring', 'Bowstring', 6, .1);
M('o_gold', 'Gold Ore', 40, 1); M('g_gold', 'Gold Ingot', 110, 1); M('g_copper', 'Copper Ingot', 12, 1);
for (const [id, n, v] of [['gem_amber', 'Amber', 40], ['gem_jade', 'Jade', 70], ['gem_sapphire', 'Sapphire', 140], ['gem_ruby', 'Ruby', 160], ['gem_diamond', 'Diamond', 300]]) M(id, n, v, .1);
// ---------- new things to make ----------
const A = (id, name, slot, cls, ar, wt, val, look, x = {}) => I(id, { name, type: 'armor', slot, cls, ar, wt, val, look, ...x });
I('arrow_steel', { name: 'Steel Arrow', type: 'ammo', dmg: 8, wt: .1, val: 2 }); I('arrow_kiln', { name: 'Kilnsteel Arrow', type: 'ammo', dmg: 12, wt: .1, val: 6 });
A('c_robe_scholar', 'Scholar\'s Robe', 'chest', 'cloth', 1, 3, 90, { cls: 'robe', col: 0x5a3a8a }, { fx: { fortMp: 25 } }); A('c_robe_silk', 'Silk Robe', 'chest', 'cloth', 1, 2, 320, { cls: 'robe', col: 0xd8c8f0 }, { fx: { fortMp: 45, spellK: 5 } });
A('c_cloak_wool', 'Wool Coat', 'chest', 'cloth', 2, 4, 40, { cls: 'cloth', col: 0x6a5a48 }, { fx: { resFrost: 20 } }); A('c_hood_wool', 'Wool Hood', 'head', 'cloth', 0, .5, 12, { type: 'hood', col: 0x6a5a48 }, { fx: { resFrost: 10 } });
A('a_padded', 'Padded Gambeson', 'chest', 'light', 7, 5, 60, { cls: 'light', col: 0xb8a888 }); A('a_padded_cap', 'Padded Coif', 'head', 'light', 3, 1, 20, { type: 'cap', col: 0xb8a888 });
I('sh_tower', { name: 'Oak Tower Shield', type: 'shield', ar: 20, wt: 18, val: 140, look: { art: 'sh_tower', type: 'kite', col: 0x7a5a32 }, cls: 'heavy', d: 'It is as tall as you are, and it is hard to carry. Arrows do not get past it.' });
I('sh_buckler', { name: 'Ash Buckler', type: 'shield', ar: 5, wt: 3, val: 18, look: { art: 'sh_buckler', type: 'round', col: 0xb89a6a }, cls: 'light' });
const ring = (id, n, gem, fx, val, d) => M(id, n, val, .1, { wear: 'ring', fx, d }), amul = (id, n, gem, fx, val, d) => M(id, n, val, .2, { wear: 'amulet', fx, d });
ring('j_ring_garnet', 'Garnet Ring', 'gem_garnet', { fortHp: 15 }, 140, 'Silver, with a garnet the colour of a cut.'); ring('j_ring_sapphire', 'Sapphire Ring', 'gem_sapphire', { fortMp: 25 }, 260, 'Silver, and a stone like deep water.');
ring('j_ring_jade', 'Jade Ring', 'gem_jade', { resPoison: 30 }, 150, 'Gold, and green jade. Said to turn poison.'); ring('j_ring_diamond', 'Diamond Band', 'gem_diamond', { fortDmg: 10 }, 520, 'Gold, and a diamond that catches every light.');
amul('j_amulet_ruby', 'Ruby Amulet', 'gem_ruby', { resFire: 30 }, 300, 'Gold, and a ruby warm to the touch.'); amul('j_amulet_pearl', 'Pearl Amulet', 'gem_pearl', { waterBr: 1 }, 160, 'Silver, with a pearl. Sailors swear by them.');
amul('j_amulet_amber', 'Amber Amulet', 'gem_amber', { fortSt: 20 }, 90, 'Copper, and a drop of amber with a fly in it.'); amul('j_amulet_star', 'Star-stone Amulet', 'gem_star', { spellK: 10, fortMp: 20 }, 600, 'Gold, and a stone with a light in it that does not come from outside.');
// furniture for the home (Build 14.8 builds with these)
for (const [id, n, v] of [['hf_bed', 'Bed Frame', 30], ['hf_chest', 'Strongbox', 25], ['hf_table', 'Table and Benches', 20], ['hf_shelf', 'Bookshelf', 18], ['hf_rack', 'Weapon Rack', 20], ['hf_loom', 'Loom', 35], ['hf_bench', 'Workbench', 28], ['hf_door', 'Oak Door', 15], ['hf_window', 'Glazed Window', 22]]) M(id, n, v, 8, { d: 'Furniture, made to be put in a house of your own.' });

// ---------- recipes ----------
const RC = (st, out, need, lv = 0, xp = 6, perk) => ({ st, out: Array.isArray(out) ? out : [out, 1], need, lv, xp, perk });
const NEWR = [
  // smithing: the small things the other crafts need
  RC('smith', ['m_nails', 20], [['g_iron', 1]], 0, 3), RC('smith', 'g_copper', [['o_copper', 2]], 0, 3), RC('smith', 'g_gold', [['o_gold', 2]], 25, 9),
  // carpentry
  RC('carp', ['m_plank', 2], [['m_wood', 1]], 0, 3), RC('carp', ['m_shaft', 15], [['m_wood', 1]], 0, 3), RC('carp', 'w_staff', [['m_plank', 2], ['m_resin', 1]], 10, 7),
  RC('carp', 'sh_buckler', [['m_plank', 2], ['m_leather', 1]], 5, 6), RC('carp', 'sh_round', [['m_plank', 3], ['g_iron', 1], ['m_nails', 6]], 15, 8), RC('carp', 'sh_tower', [['m_plank', 6], ['g_iron', 2], ['m_nails', 12]], 45, 14, 3),
  RC('carp', 'hf_bed', [['m_plank', 6], ['m_nails', 10], ['m_cloth', 2]], 10, 10), RC('carp', 'hf_chest', [['m_plank', 4], ['m_nails', 8], ['g_iron', 1]], 10, 9), RC('carp', 'hf_table', [['m_plank', 6], ['m_nails', 10]], 5, 8),
  RC('carp', 'hf_shelf', [['m_plank', 5], ['m_nails', 8]], 15, 9), RC('carp', 'hf_rack', [['m_plank', 4], ['m_nails', 6], ['g_iron', 1]], 20, 9), RC('carp', 'hf_bench', [['m_plank', 6], ['m_nails', 12], ['g_iron', 2]], 25, 11),
  RC('carp', 'hf_loom', [['m_plank', 6], ['m_nails', 10], ['m_yarn', 4]], 35, 12, 3), RC('carp', 'hf_door', [['m_plank', 4], ['m_nails', 8], ['g_iron', 1]], 5, 7), RC('carp', 'hf_window', [['m_plank', 2], ['m_nails', 4], ['m_resin', 2]], 20, 8),
  // fletching
  RC('fletch', ['arrow_iron', 12], [['m_shaft', 12], ['i_feather', 2], ['g_iron', 1]], 0, 6), RC('fletch', ['arrow_crow', 12], [['m_shaft', 12], ['i_feather', 4], ['m_resin', 1]], 15, 8),
  RC('fletch', ['arrow_steel', 12], [['m_shaft', 12], ['i_feather', 2], ['g_steel', 1]], 25, 9, 3), RC('fletch', ['arrow_silver', 12], [['m_shaft', 12], ['i_feather', 2], ['g_silver', 1]], 40, 11, 3), RC('fletch', ['arrow_kiln', 12], [['m_shaft', 12], ['i_feather', 2], ['g_kiln', 1]], 60, 14, 3),
  RC('fletch', 'w_bow_iron', [['m_plank', 2], ['m_bowstring', 1], ['g_iron', 1]], 5, 9), RC('fletch', 'w_bow_steel', [['m_plank', 2], ['m_bowstring', 1], ['g_steel', 1]], 25, 12), RC('fletch', 'w_bow_bark', [['m_plank', 3], ['m_bowstring', 1], ['m_resin', 2]], 40, 14), RC('fletch', 'w_bow_silver', [['m_plank', 2], ['m_bowstring', 1], ['g_silver', 1]], 40, 14), RC('fletch', 'w_bow_kiln', [['m_plank', 2], ['m_bowstring', 1], ['g_kiln', 1]], 60, 16),
  // ironbark is worked like timber, not like iron (17.4)
  RC('carp', 'w_sword_bark', [['m_plank', 3], ['m_resin', 2]], 35, 12), RC('carp', 'w_axe_bark', [['m_plank', 3], ['m_resin', 1], ['g_iron', 1]], 35, 12), RC('carp', 'w_mace_bark', [['m_plank', 3], ['m_resin', 2]], 30, 11), RC('carp', 'w_hammer_bark', [['m_plank', 5], ['m_resin', 3]], 45, 14),
  // tailoring
  RC('tailor', ['m_yarn', 2], [['m_wool', 1]], 0, 3), RC('tailor', 'm_bowstring', [['m_yarn', 2], ['m_resin', 1]], 0, 4), RC('tailor', ['m_cloth', 1], [['m_yarn', 3]], 5, 4), RC('tailor', ['k_bandage', 3], [['m_cloth', 1]], 0, 3),
  RC('tailor', 'c_tunic', [['m_cloth', 2]], 0, 5), RC('tailor', 'c_hood_wool', [['m_yarn', 3]], 5, 5), RC('tailor', 'c_cloak_wool', [['m_yarn', 6], ['m_dye', 1]], 15, 8), RC('tailor', 'c_robe_blue', [['m_cloth', 3], ['m_dye', 1]], 15, 8),
  RC('tailor', 'a_padded_cap', [['m_cloth', 2], ['m_wool', 1]], 20, 8, 3), RC('tailor', 'a_padded', [['m_cloth', 4], ['m_wool', 2]], 25, 10, 3), RC('tailor', 'c_robe_scholar', [['m_cloth', 3], ['m_silk', 1], ['m_dye', 1]], 35, 12, 3), RC('tailor', 'c_robe_silk', [['m_silk', 4], ['m_dye', 2], ['m_yarn', 2]], 60, 16, 3), RC('tailor', 'c_cloak_ermine', [['m_silk', 3], ['m_wool', 4], ['m_yarn', 2]], 55, 15, 3),
  // jewelry
  RC('jewel', 'j_ring_copper', [['g_copper', 1]], 0, 5), RC('jewel', 'j_amulet_bone', [['i_bonemeal', 2], ['m_yarn', 1]], 0, 4), RC('jewel', 'j_ring_silver', [['g_silver', 1]], 15, 8), RC('jewel', 'j_amulet_silver', [['g_silver', 2]], 20, 9),
  RC('jewel', 'j_ring_gold', [['g_gold', 1]], 30, 11), RC('jewel', 'j_amulet_gold', [['g_gold', 2]], 40, 12),
  RC('jewel', 'j_amulet_amber', [['g_copper', 1], ['gem_amber', 1]], 25, 10, 2), RC('jewel', 'j_ring_garnet', [['j_ring_silver', 1], ['gem_garnet', 1]], 35, 12, 2), RC('jewel', 'j_amulet_pearl', [['j_amulet_silver', 1], ['gem_pearl', 1]], 40, 12, 2),
  RC('jewel', 'j_ring_jade', [['j_ring_gold', 1], ['gem_jade', 1]], 45, 13, 2), RC('jewel', 'j_ring_sapphire', [['j_ring_silver', 1], ['gem_sapphire', 1]], 55, 14, 2), RC('jewel', 'j_amulet_ruby', [['j_amulet_gold', 1], ['gem_ruby', 1]], 60, 15, 2),
  RC('jewel', 'j_ring_diamond', [['j_ring_gold', 1], ['gem_diamond', 1]], 75, 18, 3), RC('jewel', 'j_amulet_star', [['j_amulet_gold', 1], ['gem_star', 1]], 85, 20, 3),
];
for (const r of NEWR) if (ITEMS[r.out[0]] && r.need.every(([id]) => ITEMS[id])) R.RECIPES.push(r);
// a recipe can need a perk in its craft's tree (rank 2 or 3)
X.recipeOk = r => !r.perk || R.hasPerk(R.STATION_SKILL[r.st], r.perk);
X.craftN = (r, n) => { const sk = R.STATION_SKILL[r.st]; if ((r.out[0] === 'm_plank' && R.hasPerk('carp', 1)) || (r.out[0] === 'm_yarn' && R.hasPerk('tailor', 1)) || (r.out[0].startsWith('arrow_') && R.hasPerk('fletch', 1))) return n * 2; return n; };
// perks of the new crafts
{ const was = X.treeDmg; X.treeDmg = (sk, pw) => (was ? was(sk, pw) : 1) * (sk === 'archery' && R.hasPerk('fletch', 2) ? 1.1 : 1); }
{ const was = X.drawK; X.drawK = () => (was ? was() : 1) * (R.hasPerk('fletch', 4) ? 1.1 : 1); }
{ const was = X.treeAr; X.treeAr = () => (was ? was() : 1) + (S.eq.shield && R.hasPerk('carp', 2) ? .035 : 0); }
{ const was = X.priceK; X.priceK = () => (was ? was() : 0) + (R.hasPerk('jewel', 1) ? .03 : 0) + (R.hasPerk('jewel', 4) ? .04 : 0); }
{ const was = X.perkFx; X.perkFx = id => (was ? was(id) : 0) + (id === 'fortMp' && R.hasPerk('tailor', 2) && ['robe'].includes(ITEMS[S.eq.chest]?.look?.cls) ? 10 : 0); }
X.clothBare = () => R.hasPerk('tailor', 4);
// ---------- where the materials come from ----------
const sell = (who, list) => { const n = NPCS[who]; if (!n) return; const s = n.sells = n.sells || []; for (const [id, k] of list) if (ITEMS[id] && !s.some(x => x[0] === id)) s.push([id, k]); };
sell('odda', [['g_seeds', 3], ['m_wool', 8], ['m_yarn', 6], ['m_dye', 4], ['m_resin', 6], ['m_shaft', 60], ['m_bowstring', 3], ['m_silk', 2], ['m_plank', 10]]);
sell('hetta', [['m_nails', 60], ['g_copper', 4], ['g_gold', 1], ['o_gold', 2]]); sell('brann', [['m_nails', 40], ['g_copper', 3], ['o_gold', 2]]);
sell('hobb', [['m_plank', 12], ['m_nails', 40], ['m_resin', 4], ['hf_table', 1], ['hf_door', 1], ['gem_amber', 2]]); sell('ama', [['m_wool', 10], ['m_silk', 3], ['m_dye', 6], ['gem_jade', 1], ['gem_pearl', 1]]);
const loot = (tab, l) => { if (LOOT[tab]) for (const x of l) if (ITEMS[x[0]]) LOOT[tab].push(x); };
loot('chest', [['gem_amber', .06], ['m_silk', .04], ['o_gold', .04], ['m_dye', .06]]); loot('chestGood', [['gem_sapphire', .08], ['gem_ruby', .07], ['gem_jade', .08], ['gem_diamond', .03], ['g_gold', .1]]);
loot('vault', [['gem_diamond', .2], ['gem_ruby', .2], ['g_gold', .3]]); loot('camp', [['m_wool', .1], ['m_resin', .1], ['m_shaft', .2, 10]]);
// ---------- sister crafts as tabs at each station ----------
const FAMILY = { smith: ['smith', 'jewel', 'carp'], jewel: ['smith', 'jewel', 'carp'], carp: ['smith', 'jewel', 'carp'], tan: ['tan', 'tailor', 'fletch'], tailor: ['tan', 'tailor', 'fletch'], fletch: ['tan', 'tailor', 'fletch'] };
const TABN = { smith: 'Smithing', jewel: 'Jewelry', carp: 'Carpentry', tan: 'Leatherwork', tailor: 'Tailoring', fletch: 'Fletching' };
{ const was = X.craft; X.craft = (st, ob) => { was(st, ob); const fam = (ob?.fam || FAMILY[st]); if (!fam) return; const m = document.getElementById('modal'), body = m?.querySelector('.body'); if (!body) return;
  const bar = document.createElement('div'); bar.className = 'chips'; bar.style.margin = '0 0 8px'; bar.innerHTML = fam.map(k => `<button class="${k === st ? 'on' : ''}" data-st="${k}">${TABN[k]} ${R.sk(R.STATION_SKILL[k])}</button>`).join('');
  bar.addEventListener('click', e => { const b = e.target.closest('button[data-st]'); if (b && b.dataset.st !== st) { e.stopPropagation(); X.craft(b.dataset.st, ob); } }); body.prepend(bar); }; }

// ---------- Build 14.8: build your own home (the field above the mill road) ----------
// Old Hobb still builds for coin. Now you can build each part yourself, at the board on your land, from planks,
// nails, iron and the furniture you make at a carpenter's bench; and furnish the house with what you make: a shelf,
// a weapon rack, a workbench (every craft but cooking and alchemy), a loom, and a strongbox. Carpentry decides what
// you can raise, and its last perk halves the materials.
import { STAGES } from './homes.js';
import * as Gm from './game.js';
import { card, bind, open, close } from './ui.js';
const SELF = { plotHall: [15, [['m_plank', 40], ['m_nails', 60], ['g_iron', 4], ['hf_door', 1], ['hf_window', 2], ['hf_bed', 1]], 8],
  plotKitchen: [10, [['m_plank', 10], ['m_nails', 20], ['g_iron', 4], ['hf_table', 1]], 4], plotWork: [25, [['m_plank', 20], ['m_nails', 30], ['g_iron', 6], ['hf_bench', 1]], 6],
  plotStable: [10, [['m_plank', 15], ['m_nails', 20], ['m_wood', 4]], 4], plotGarden: [0, [['m_plank', 6], ['m_nails', 10], ['g_seeds', 1]], 3] };
const FURN = [['plotShelf', 'hf_shelf', 'A bookshelf, by the door'], ['plotRack', 'hf_rack', 'A weapon rack'], ['plotBench', 'hf_bench', 'Your workbench: every craft but cooking and alchemy'], ['plotLoom', 'hf_loom', 'A loom: tailoring at home'], ['plotBox', 'hf_chest', 'A strongbox']];
const flag = f => !!S.world?.flags?.[f], setFlag = f => { S.world.flags[f] = 1; };
const need = f => { const k = R.hasPerk('carp', 4) ? .5 : 1; return SELF[f][1].map(([id, n]) => [id, Math.max(1, Math.ceil(n * (id.startsWith('hf_') ? 1 : k)))]); };
const canSelf = f => !flag(f) && S.world.build?.f !== f && R.sk('carp') >= SELF[f][0] && (f !== 'plotKitchen' || flag('plotHall')) && need(f).every(([id, n]) => R.itemCount(id) >= n);
function buildSelf(f) { if (!canSelf(f)) return false; for (const [id, n] of need(f)) R.removeItem(id, n); setFlag(f); const hrs = SELF[f][2]; Gm.passTime?.(hrs, false); R.gain('carp', 25 + hrs * 6);
  X.homeSync?.(); if (f === 'plotGarden') Gm.refreshPlants?.(); X.sfx?.('anvil'); R.journal(`I built ${(STAGES.find(s => s[0] === f)?.[1] || 'it').toLowerCase()} on my land with my own hands. ${hrs} hours of it.`); return true; }
function furnish(f, id) { if (flag(f) || !flag('plotHall') || !R.itemCount(id)) return false; R.removeItem(id, 1); setFlag(f); R.gain('carp', 6); X.homeSync?.(); X.sfx?.('craft'); return true; }
X.homeBuild = buildSelf; X.homeFurnish = furnish;
{ const was = X.plotSign; X.plotSign = o => { if (!flag('plotOwned')) return was?.(o);
  const draw = () => { const rows = STAGES.map(([f, n]) => { const s = SELF[f]; if (!s) return ''; const done = flag(f), ok = canSelf(f), lvl = R.sk('carp') >= s[0];
      return `<div class="pick" style="cursor:default;margin-bottom:6px"><h3>${n}${done ? ' <span class="tag">built</span>' : S.world.build?.f === f ? ' <span class="tag">Hobb, tomorrow</span>' : ''}</h3>${done ? '' : `<p class="dim">${need(f).map(([id, k]) => `${ITEMS[id]?.name} ${R.itemCount(id)}/${k}`).join(' · ')}${lvl ? '' : ` · needs Carpentry ${s[0]}`}${f === 'plotKitchen' && !flag('plotHall') ? ' · the house first' : ''}</p><p><button data-a="b" data-id="${f}" ${ok ? '' : 'disabled'} style="font-size:12.5px;padding:3px 10px;min-height:0">Build it yourself (${s[2]} hours)</button> <span class="dim" style="font-size:12px">or pay Old Hobb in Halwick</span></p>`}</div>`; }).join('');
    const furn = flag('plotHall') ? `<p class="dim" style="margin:10px 0 4px">Furnish the house</p><div class="rows">${FURN.map(([f, id, n]) => `<div class="row ${flag(f) || !R.itemCount(id) ? 'off' : ''}" data-a="fu" data-id="${f}" data-k="${id}"><span class="n">${n}<small>${flag(f) ? 'in place' : `needs ${ITEMS[id].name} (${R.itemCount(id)} carried) · made at a carpenter's bench`}</small></span></div>`).join('')}</div>` : '';
    const k = card({ title: 'Your field', sub: `Carpentry ${R.sk('carp')}`, cls: 'sm', body: `<p class="say">Your name on the board, in Mott's hand. Build it yourself from what you make and carry, or pay Old Hobb and his lads.</p>${rows}${furn}`, foot: '<button data-a="close">Done</button>' });
    bind(k, { b: d => { if (buildSelf(d.id)) { X.toast?.(`${STAGES.find(s => s[0] === d.id)[1]}: built.`, 'quest'); } draw(); }, fu: d => { if (furnish(d.id, d.k)) X.toast?.(`${ITEMS[d.k].name}: in place.`, 'loot'); draw(); } }); open(k, { name: 'plotsign' }); };
  draw(); return true; }; }

// ---------- Build 14.9: weapon poisons, marks on uniques and fine work, and a thirstier Hardy ----------
// Poisons: coat your blade or your arrows. A coat lasts several blows (more with Alchemy), and new poisons can be
// brewed: Wither (weakness), Numbwort (slow), Manabane (drains mana), Exhaustion (drains stamina), Deathcap (strong).
const P = (id, name, fx, val) => I(id, { name, type: 'potion', fx, wt: .5, val, poison: 1, d: 'A poison. Coat a blade or your arrows with it.' });
P('p_wither', 'Wither Poison', [['weak', 30, 15]], 35); P('p_numb', 'Numbwort Poison', [['slow', 45, 10]], 35); P('p_manabane', 'Manabane', [['drainMp', 8, 8]], 40); P('p_exhaust', 'Exhaustion Poison', [['drainSt', 8, 8]], 30); P('p_deathcap', 'Deathcap Poison', [['poison', 10, 12]], 90);
Object.assign(R.ALCH, { weak: 'p_wither', slow: 'p_numb', drainMp: 'p_manabane', drainSt: 'p_exhaust' });
sell('bram', [['p_poison', 3], ['p_numb', 2]]);
const coatN = () => 2 + Math.floor(R.sk('alchemy') / 20) + (R.hasPerk('alchemy', 2) ? 2 : 0);
X.coat = id => { const d = ITEMS[id], bow = ITEMS[S.eq.weapon]?.wtype === 'bow'; let fx = d.fx; if (id === 'p_poison' && R.sk('alchemy') >= 50) fx = [['poison', 7, 12]];
  S.coat = { id, fx, n: bow ? coatN() * 2 : coatN(), on: bow ? 'arrow' : 'blade' }; X.toast?.(bow ? `Your next ${S.coat.n} arrows carry ${d.name.toLowerCase()}.` : `Your blade carries ${d.name.toLowerCase()} for ${S.coat.n} blows.`, 'skill'); R.gain('alchemy', 2); };
X.coatHit = kind => { const c = S.coat; if (!c || c.on !== kind || !(c.n > 0)) return null; c.n--; if (c.n <= 0) { S.coat = null; X.toast?.(kind === 'arrow' ? 'The coated arrows are spent.' : 'The poison is worn off the blade.', '', 'coat'); } return c.fx.map(f => f.slice()); };
// marks: every unique thing, and anything Superb or Masterwork, has an effect of its own
const WMARK = [['runeFire', 5, 'burns what it cuts'], ['runeLeech', 5, 'drinks a little of every wound'], ['runeHoly', 7, 'bites the dead'], ['runeStagger', 14, 'staggers'], ['runeSwift', 10, 'swings quicker']];
const AMARK = [['fortHp', 15], ['resFire', 25], ['resFrost', 25], ['fortSt', 20], ['resPoison', 30], ['swift', 5], ['resMagic', 10], ['fortMp', 15]];
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function mark(id) { const d = ITEMS[id]; if (!d || d.marked) return; const graded = /\+[23]$/.test(id); if (!(d.unique || graded) || !['weapon', 'armor', 'shield', 'misc'].includes(d.type)) return; d.marked = 1;
  const h = hash(id.replace(/\+\d$/, '') + (graded ? id.slice(-1) : '')), k = graded ? (id.endsWith('3') ? 1 : .6) : 1.2;
  if (d.type === 'weapon' && d.wtype !== 'bow' && !d.hit && !d.staff) { const [r, m, say] = WMARK[h % WMARK.length]; d.hit = [r, Math.round(m * k)]; d.d = `${d.d ? d.d + ' ' : ''}It ${say}.`; }
  else if ((d.type === 'armor' || d.type === 'shield' || d.wear) && (d.unique || graded)) { const [f, m] = AMARK[h % AMARK.length]; d.fx = { ...(d.fx && !Array.isArray(d.fx) ? d.fx : {}), [f]: (d.fx?.[f] || 0) + Math.round(m * k) }; } }
X.markScan = () => { for (const id of Object.keys(ITEMS)) mark(id); };
{ let t = 0; const was = X.hud; X.hud = dt => { was?.(dt); if ((t -= dt || 0) < 0) { t = 3; X.markScan(); } }; }
X.markScan();
// Hardy grows: thirst. Water from a waterskin (fill it by standing in water or at a well), ale, milk, soup and stew.
I('f_waterskin', { name: 'Waterskin', type: 'misc', use: 'waterskin', wt: 1, val: 8, d: 'Drink from it. It fills itself when you stand in water or by a well, if you let it.' });
sell('odda', [['f_waterskin', 3]]);
const NN = () => S.need || (S.need = { food: 0, rest: 0, cold: 0 });
const WET = /ale|wine|milk|tea|water|cider|mead|juice|broth|soup|stew|beer/i;
{ const was = X.ate; X.ate = d => { was?.(d); if (S.hardy && WET.test(d.name || '')) NN().thirst = Math.max(0, (NN().thirst || 0) - 35); }; }
{ const was = X.useOther; X.useOther = (id, d) => { if (d.use !== 'waterskin') return was ? was(id, d) : false; const w = S.skin ?? (S.skin = 5); if (w <= 0) { X.toast?.('Empty. Fill it in water or at a well.', 'warn'); return true; }
  S.skin = w - 1; NN().thirst = Math.max(0, (NN().thirst || 0) - 40); X.sfx?.('drink'); X.toast?.(`You drink. ${S.skin} ${S.skin === 1 ? 'mouthful' : 'mouthfuls'} left.`); return true; }; }
{ const was = X.needK; X.needK = k => { const v = was ? was(k) : 1; if (!S.hardy) return v; const t = NN().thirst || 0; if (k === 'st') return v * (1 - Math.max(0, t - 50) / 250); if (k === 'hpr') return t > 85 ? 0 : v; return v; }; }
{ const was = X.needChips; X.needChips = () => { let h = was?.() || ''; if (S.hardy) { const t = NN().thirst || 0; if (t >= 80) h += '<span class="bad">Parched</span>'; else if (t >= 50) h += '<span class="bad">Thirsty</span>'; } return h; }; }
// Waiting has already advanced thirst when the next frame runs.
{ let last = null, said = 0, fillT = 0, world;
  on('time', hours => {
    if (S.hardy) NN().thirst = Math.min(100, (NN().thirst || 0) + hours * 60 * 100 / 1800);
    last = S.clock;
  });
  const was = X.questTick; X.questTick = dt => { was?.(dt);
    if (world !== S.world) { world = S.world; last = S.clock; said = 0; fillT = 0; }
    if (!S.hardy || !G.player || !S.world) { last = S?.clock; return; } const dm = S.clock - (last ?? S.clock); last = S.clock;
    const n = NN(); if (dm > 0 && dm <= 120) n.thirst = Math.min(100, (n.thirst || 0) + dm * 100 / 1800); const p = G.player, c = G.cell;
    if ((fillT -= dt) < 0) { fillT = 1; const inWater = p.swim || (c?.water != null && p.y < c.water + .2), well = (c?.objs || []).some(o => (o.kind === 'well' || /well/i.test(o.name || '')) && Math.hypot(o.x - p.x, o.z - p.z) < 3);
      if ((inWater || well) && R.itemCount('f_waterskin') && (S.skin ?? 5) < 5) { S.skin = 5; X.toast?.('You fill your waterskin.', '', 'skin'); } if (inWater && (n.thirst || 0) > 30) n.thirst = Math.max(0, n.thirst - 3); }
    const l = n.thirst >= 80 ? 2 : n.thirst >= 50 ? 1 : 0; if (l > said) X.toast?.(l === 2 ? 'Your mouth is dry as dust. Drink something.' : 'You are thirsty.', 'warn'); said = l; }; }
import { on } from './core.js';
