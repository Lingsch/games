// Build 16: crafting for levels 41-45 (the moon's crafting moved up to 46-50 in craft15.js). Skill 85 makes level-43
// gear, and the five raids of the wider world teach the best recipes at 90.
// New materials: emberite (ore from the Isles' vents), emberroot, emberhide, nightsilk (Lanternfolk-spun), and
// starglass, splinters of the Observatory's lenses.
import * as Craft from './crafting.js';
import { ZSPEC } from './kit9.js';
import { NODES } from './crafting.js';

Object.assign(Craft.MATS, { emberite: { name: 'Emberite', icon: '🔶' }, emberroot: { name: 'Emberroot', icon: '🌿' }, emberhide: { name: 'Emberhide', icon: '🦎' }, nightsilk: { name: 'Nightsilk', icon: '🧵' }, starglass: { name: 'Starglass', icon: '🔷' } });
Object.assign(Craft.CONS, {
  steppefeast16: { name: 'Giants\' Feast', icon: '🍲', buff: 'fed', data: { hp: .15, pow: .15 }, desc: '+15% health and power for 30 minutes.' },
  emberelixir16: { name: 'Elixir of the Eternal Flame', icon: '🧪', buff: 'elixir', data: { pow: .18, crit: .05 }, desc: '+18% power and +5% critical chance for 30 minutes.' },
  nightelixir16: { name: 'Elixir of the Night Market', icon: '🧪', buff: 'elixir', data: { hp: .22, armor: .16 }, desc: '+22% health and +16% armor for 30 minutes.' },
});
for (const z of ['co16', 'ei16', 'nm16', 'gs16', 'os16']) { NODES[z] = [['emberite', 'ore', 'oresilver', 208, null, 22], ['emberroot', 'herb', 'herbgrave', 208, null, 26]]; if (ZSPEC[z]) ZSPEC[z].nodes = NODES[z]; }
const add = Craft.addRecipe, T12 = 212, T13 = 222;
for (const [t, req, lvl, n] of [['Emberite', T12, 43, 1], ['Sevenfire', T13, 45, 2]]) {
  const k = 'wc' + t.toLowerCase().replace(/[^a-z]/g, '');
  add(k + 'helm', 'smithing', `${t} Helm`, req, { emberite: 9, starglass: n }, { slot: 'head', armor: 'plate', lvl, sec: 'parry' });
  add(k + 'chest', 'smithing', `${t} Breastplate`, req + 3, { emberite: 11, starglass: n }, { slot: 'chest', armor: 'plate', lvl, sec: 'haste' });
  add(k + 'legs', 'smithing', `${t} Greaves`, req + 2, { emberite: 10, starglass: n }, { slot: 'legs', armor: 'plate', lvl, sec: 'block' });
  add(k + 'feet', 'smithing', `${t} Sabatons`, req, { emberite: 9, starglass: n }, { slot: 'feet', armor: 'plate', lvl, sec: 'dodge' });
  add(k + 'wpn', 'smithing', `${t} Weapon (for your class)`, req + 4, { emberite: 12, starglass: n + 1 }, { slot: 'weapon', weapon: true, lvl, sec: 'crit' });
  add(k + 'off', 'smithing', `${t} Off-hand (for your class)`, req + 3, { emberite: 10, starglass: n }, { slot: 'off', off: true, lvl, sec: 'haste' });
  add(k + 'ring', 'jewelcrafting', `${t} Ring`, req, { emberite: 7, starglass: n + 1 }, { slot: 'ring', jewel: true, lvl, sec: 'haste' });
  add(k + 'neck', 'jewelcrafting', `${t} Pendant`, req + 3, { emberite: 6, starglass: n + 2 }, { slot: 'neck', jewel: true, lvl, sec: 'spi' });
  add(k + 'rarc', 'jewelcrafting', `${t} Band of the Seven Fires`, req + 2, { emberite: 6, emberroot: 4, starglass: n }, { slot: 'ring', jewel: true, lvl, sec: 'rshadow' });
}
for (const [t, req, lvl, mat, armor, prof, parts, secs] of [
  ['Emberhide', T12, 43, 'emberhide', 'leather', 'leatherworking', ['Hood', 'Jerkin', 'Leggings', 'Boots'], ['crit', 'haste', 'dodge', 'crit']],
  ['Steppe-Rider\'s', T13, 45, 'emberhide', 'leather', 'leatherworking', ['Hood', 'Jerkin', 'Leggings', 'Boots'], ['haste', 'crit', 'haste', 'dodge']],
  ['Nightsilk', T12, 43, 'nightsilk', 'cloth', 'tailoring', ['Cowl', 'Robe', 'Trousers', 'Slippers'], ['spi', 'haste', 'mreg', 'crit']],
  ['Lanternfolk', T13, 45, 'nightsilk', 'cloth', 'tailoring', ['Cowl', 'Robe', 'Trousers', 'Slippers'], ['haste', 'spi', 'crit', 'mreg']]]) {
  const k = 'wc' + t.toLowerCase().replace(/[^a-z]/g, '');
  ['head', 'chest', 'legs', 'feet'].forEach((s, i) => add(k + s, prof, `${t} ${parts[i]}`, req + (s === 'chest' ? 3 : s === 'legs' ? 2 : 0), { [mat]: [9, 11, 10, 9][i], ...(req === T13 ? { starglass: 1, emberroot: 2 } : { emberroot: 1 }) }, { slot: s, armor, lvl, sec: secs[i] }));
}
add('wchpot', 'alchemy', 'Kindled Draughts (6)', 210, { emberroot: 3 }, { pot: 'hpot', n: 6 });
add('wcmpot', 'alchemy', 'Night-Market Draughts (6)', 212, { emberroot: 3, starglass: 1 }, { pot: 'mpot', n: 6 });
add('emberelixir16', 'alchemy', 'Elixir of the Eternal Flame', 219, { emberroot: 4, starglass: 1 }, { cons: 'emberelixir16', n: 1 });
add('nightelixir16', 'alchemy', 'Elixir of the Night Market', 221, { emberroot: 4, emberite: 2 }, { cons: 'nightelixir16', n: 1 });
add('steppefeast16', 'cooking', 'Giants\' Feast', 215, { meat: 8, emberroot: 2 }, { cons: 'steppefeast16', n: 3 });
add('ench25', 'enchanting', 'Enchant Weapon: Emberbright', 214, { dust: 20, shard: 9, starglass: 1 }, { ench: 'pow', n: 30, slot: 'weapon' });
add('ench26', 'enchanting', 'Enchant Chest: Hillhide', 217, { dust: 20, shard: 9 }, { ench: 'sta', n: 36, slot: 'chest' });
add('ench27', 'enchanting', 'Enchant Weapon: Stampede', 220, { dust: 22, shard: 10, starglass: 1 }, { ench: 'haste', n: 6, slot: 'weapon' });
add('ench28', 'enchanting', 'Enchant Chest: Lampward', 223, { dust: 20, shard: 9, starglass: 2 }, { ench: 'rshadow', n: 38, slot: 'chest' });
for (const [d, t] of [['lightless16', 'Lamplighter-General\'s'], ['drownedfire16', 'Firekeeper\'s'], ['kepthoard16', 'Heistmaster\'s'], ['thunderroad16', 'Herd-Lord\'s'], ['burninglens16', 'Lensbreaker\'s']]) {
  const k = 'r16' + d.slice(0, 6);
  add(k + 'plate', 'smithing', `${t} Warplate`, 225, { emberite: 18, starglass: 7, shard: 8 }, { slot: 'chest', armor: 'plate', lvl: 45, rar: 4, sec: 'parry' }, d);
  add(k + 'leather', 'leatherworking', `${t} Harness`, 225, { emberhide: 20, starglass: 7, shard: 8 }, { slot: 'chest', armor: 'leather', lvl: 45, rar: 4, sec: 'haste' }, d);
  add(k + 'robe', 'tailoring', `${t} Vestments`, 225, { nightsilk: 20, starglass: 7, shard: 8 }, { slot: 'chest', armor: 'cloth', lvl: 45, rar: 4, sec: 'haste' }, d);
  add(k + 'ring', 'jewelcrafting', `${t} Signet`, 225, { emberite: 9, starglass: 8, shard: 7 }, { slot: 'ring', jewel: true, lvl: 45, rar: 4, sec: 'crit' }, d);
  add(k + 'wpn', 'smithing', `${t} Weapon (for your class)`, 225, { emberite: 20, starglass: 8, shard: 9 }, { slot: 'weapon', weapon: true, lvl: 45, rar: 4, sec: 'crit' }, d);
}
