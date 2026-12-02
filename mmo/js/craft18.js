// Build 18j: three precious ores. Gold (mining 85) in the Kiln's hills and on the coast islands, platinum (160) in the dark
// lands of build 13, mythril (240) on the moon. Each is a scarce node beside the land's common ore, and makes the finer
// jewellery of its tier (mythril makes a weapon and an off-hand too). The art layer draws all three by their material.
import * as Craft from './crafting.js';
import { NODES, MATS } from './crafting.js';
import { ZSPEC } from './kit9.js';
import { TALK } from './dialogue.js';

Object.assign(MATS, { gold: { name: 'Gold Ore', icon: '🟡' }, platinum: { name: 'Platinum Ore', icon: '🔘' }, mythril: { name: 'Mythril Ore', icon: '🔷' } });

// nodes: [material, type, prop kind, mining needed, regions, how many]. Any ore kind will do for the art layer; the game's own
// look is the silver vein.
const addNode = (z, node) => { const list = NODES[z] || (NODES[z] = []); if (!list.some(n => n[0] === node[0])) list.push(node); if (ZSPEC[z] && ZSPEC[z].nodes !== list) ZSPEC[z].nodes = list; };
addNode('kiln', ['gold', 'ore', 'oresilver', 85, null, 10]);
addNode('coast', ['gold', 'ore', 'oresilver', 85, null, 6]);
for (const z of ['xw13', 'xm13', 'xf13', 'xt13']) addNode(z, ['platinum', 'ore', 'oresilver', 160, null, 8]);
for (const z of ['cv15', 'ht15', 'mr15', 'sh15', 'wh15']) addNode(z, ['mythril', 'ore', 'oresilver', 240, null, 6]);

// recipes: finer than the common metal of the same tier (rarity 3), for the ore you had to look for
const add = Craft.addRecipe;
add('goldring', 'jewelcrafting', 'Gold Ring', 90, { gold: 4, pearl: 2 }, { slot: 'ring', jewel: true, lvl: 20, rar: 3, sec: 'crit' });
add('goldneck', 'jewelcrafting', 'Gold Chain', 95, { gold: 3, pearl: 3 }, { slot: 'neck', jewel: true, lvl: 20, rar: 3, sec: 'spi' });
add('goldsignet', 'jewelcrafting', 'Gold Signet', 98, { gold: 5, garnet: 2, moonstone: 1 }, { slot: 'ring', jewel: true, lvl: 20, rar: 3, sec: 'haste' });
add('platring', 'jewelcrafting', 'Platinum Ring', 165, { platinum: 5, lampheart: 2 }, { slot: 'ring', jewel: true, lvl: 35, rar: 3, sec: 'crit' });
add('platneck', 'jewelcrafting', 'Platinum Torc', 170, { platinum: 4, lampheart: 3 }, { slot: 'neck', jewel: true, lvl: 35, rar: 3, sec: 'haste' });
add('platband', 'jewelcrafting', 'Platinum Band of the Dawn', 168, { platinum: 4, gloomcap: 3, lampheart: 2 }, { slot: 'ring', jewel: true, lvl: 35, rar: 3, sec: 'rshadow' });
add('mythring', 'jewelcrafting', 'Mythril Ring', 244, { mythril: 6, sleepershard: 2 }, { slot: 'ring', jewel: true, lvl: 50, rar: 3, sec: 'crit' });
add('mythneck', 'jewelcrafting', 'Mythril Pendant', 246, { mythril: 5, sleepershard: 3 }, { slot: 'neck', jewel: true, lvl: 50, rar: 3, sec: 'haste' });
add('mythwpn', 'smithing', 'Mythril Weapon (for your class)', 248, { mythril: 10, sleepershard: 3 }, { slot: 'weapon', weapon: true, lvl: 50, rar: 3, sec: 'haste' });
add('mythoff', 'smithing', 'Mythril Off-hand (for your class)', 247, { mythril: 8, sleepershard: 2 }, { slot: 'off', off: true, lvl: 50, rar: 3, sec: 'crit' });

// the smith knows where it is
if (TALK.smith) (TALK.smith.topics = TALK.smith.topics || []).push({ q: 'Is there gold out there? Real gold?', a: [
  "There is. Not much. A thin vein here and there in the Kiln's hills, and on the coast islands among the silver. You'll know it. It's the yellow one.",
  "Further on there's platinum, in the dark lands, if you can see to dig it. And the old songs say mythril lies on the moon. The old songs were right about the moon, so I'd believe them.",
] });
