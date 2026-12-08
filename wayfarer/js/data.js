// Wayfarer: the rules as data. Skills, peoples, callings, effects, items, plants, spells, loot.
// Lore source: the Summoners game, The Lamplighters of Hulrouhn (the MMO) and Luckluster. Same world, same Vale.

// ---------- the 25 skills (Morrowind/Oblivion as the base, fitted to Hulrouhn) ----------
// Used skills rise; nothing else gives experience. Ranks at 25/50/75/100 unlock a perk each.
export const SKILLS = {
  // combat
  blade: { n: 'Blade', g: 'Combat', d: 'Swords and knives.', perks: ['Third strike in a chain hits harder', 'Power attacks can disarm', 'Sneak attacks with knives strike six-fold', 'Every fifth hit is a sure critical'] },
  hafted: { n: 'Axe and Mace', g: 'Combat', d: 'Axes, maces and hammers.', perks: ['Power attacks stagger', 'Hits ignore a quarter of armor', 'Staggered foes take half again', 'Power attacks knock foes flat'] },
  spear: { n: 'Spear', g: 'Combat', d: 'Spears and staves. The Varr hunt with nothing else.', perks: ['Longer reach', 'Thrusts pierce to a second foe', 'Braced: charging beasts take double', 'Thrusts cannot be blocked'] },
  archery: { n: 'Archery', g: 'Combat', d: 'Bows, the way the Long Watch drills it.', perks: ['Steadier draw', 'Arrows can be recovered more often', 'Full draws stagger', 'A full draw from hiding strikes three-fold'] },
  block: { n: 'Block', g: 'Combat', d: 'Shields, and parrying without one.', perks: ['Blocking costs less stamina', 'A timed block staggers the attacker', 'Block arrows', 'Shield bash knocks foes flat'] },
  heavy: { n: 'Heavy Armor', g: 'Combat', d: 'Plate and mail.', perks: ['Heavy armor weighs half when worn', 'Less stagger when struck', 'Heavy armor weighs nothing when worn', 'A tenth of melee harm rebounds'] },
  light: { n: 'Light Armor', g: 'Combat', d: 'Hide, leather and Varr ironbark.', perks: ['Stamina returns faster', 'Light armor weighs nothing when worn', 'A tenth chance to slip a blow', 'Half again the armor in a full set'] },
  // magic
  elem: { n: 'Elementalism', g: 'Magic', d: 'Fire, frost, storm and stone: the art that made the Grael.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Elemental spells cost a third less'] },
  druid: { n: 'Druidry', g: 'Magic', d: 'Beast, thorn and growth: the art that made the Varr, who remember the leash.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Called beasts stay twice as long'] },
  necro: { n: 'Necromancy', g: 'Magic', d: 'The dead. The first article of the Fourfold Law forbids it, everywhere, to everyone.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'The raised do not crumble with time'] },
  lamp: { n: 'Lamplight', g: 'Magic', d: 'Mending, warding and light, as the Lantern-bearers teach it.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Your light burns the dead that touch it'] },
  illusion: { n: 'Illusion', g: 'Magic', d: 'What people see, hear and feel.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Illusions are cast in silence'] },
  binding: { n: 'Binding', g: 'Magic', d: 'Bound blades, held spirits, marks and returns.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Bound weapons never fade in a fight'] },
  // crafting
  smith: { n: 'Smithing', g: 'Crafting', d: 'Forge, temper and mend metal.', perks: ['Work steel', 'Temper twice as well', 'Work kilnsteel and silver', 'Work lampwrought'] },
  leather: { n: 'Leatherwork', g: 'Crafting', d: 'Tan hides and stitch them into something useful.', perks: ['Studded and hardened work', 'Twice the leather from a hide', 'Work ironbark', 'Master fittings: light armor a quarter stronger'] },
  alchemy: { n: 'Alchemy', g: 'Crafting', d: 'What plants and worse things do when ground together.', perks: ['Know two effects of anything you taste', 'Brew with three ingredients', 'Know three effects; potions a quarter stronger', 'Know all four effects; a chance to brew two'] },
  cooking: { n: 'Cooking', g: 'Crafting', d: 'Food that does more than fill a hole.', perks: ['Stews', 'Meals last twice as long', 'Feasts', 'A second, random blessing on every meal'] },
  rune: { n: 'Runecraft', g: 'Crafting', d: 'The old runes, Flame, Wind, Stone, Blood and Star, cut into gear. Older than the Law.', perks: ['Runes hold a quarter more', 'Two runes on one piece', 'Lamps hold stronger spirits', 'Recut a rune without destroying it'] },
  // survival
  sneak: { n: 'Sneak', g: 'Survival', d: 'Not being seen, and what you do then.', perks: ['Sneak attacks strike three-fold', 'Silent in any boots', 'Running does not give you away', 'Step out of sight to vanish even in a fight'] },
  lock: { n: 'Lockpicking', g: 'Survival', d: 'Locks, and the traps behind them.', perks: ['Picks break half as often', 'Hear the pin: a wider sweet spot', 'Disarm any trap', 'Picks never break'] },
  pick: { n: 'Pickpocket', g: 'Survival', d: 'Other people\'s pockets.', perks: ['Take keys and coin without fail', 'Plant things on people', 'Take what they are wearing', 'Take the weapon out of their hand'] },
  speech: { n: 'Speech', g: 'Survival', d: 'Persuade, haggle, bribe and lie.', perks: ['Better prices', 'Sell stolen goods to any merchant you have charmed', 'Talk your way out of an arrest', 'Merchants have half again the coin'] },
  athletics: { n: 'Athletics', g: 'Survival', d: 'Running, swimming, and carrying it all.', perks: ['Sprinting costs less', 'Swim at a run', 'Carry a quarter more', 'Stamina returns even while sprinting'] },
  acrobatics: { n: 'Acrobatics', g: 'Survival', d: 'Jumping, falling and rolling out of the way.', perks: ['Roll', 'Half harm from falls', 'Attack while in the air', 'A roll slips any blow'] },
  forage: { n: 'Foraging', g: 'Survival', d: 'Herbs, hides, ore and fish.', perks: ['A chance at twice the harvest', 'Clean kills: better hides', 'See what is worth picking, from far off', 'Always twice the harvest'] },
};
export const SKILL_KEYS = Object.keys(SKILLS);
export const SKILL_GROUPS = ['Combat', 'Magic', 'Crafting', 'Survival'];
export const RANKS = ['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'];
export const rankOf = v => v >= 100 ? 4 : v >= 75 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0;

// ---------- the four peoples ----------
export const PEOPLES = {
  human: { n: 'Human', d: 'The people of the Vale and the eight kingdoms. Stubborn, curious, and very good at getting back up.', hp: 100, mp: 60, st: 100,
    sk: { speech: 10, blade: 5, lamp: 5, smith: 5 }, power: { n: "Hearth's Resolve", d: 'Once a day: shake off every slow and heal a fifth of your health.' } },
  varr: { n: 'Varr', d: 'Horned beast-folk, bred by the druids for war and left behind when it was over. They remember the leash and do not forgive it.', hp: 105, mp: 40, st: 120,
    sk: { athletics: 10, spear: 10, forage: 5, sneak: 5, druid: -5 }, power: { n: 'Bloodhowl', d: 'Once a day: a fifth more harm from your blows for twelve seconds.' } },
  grael: { n: 'Grael', d: 'Stone-born, children of the elementalists\' war golems, with a little fire still in their chests. Slow to anger. Slower to stop.', hp: 125, mp: 50, st: 90,
    sk: { heavy: 10, smith: 10, block: 5, hafted: 5, acrobatics: -5 }, power: { n: 'Stoneform', d: 'Once a day: turn to stone for eight seconds and take two fifths less harm.' } },
  sallow: { n: 'Sallow', d: 'Once the necromancers\' thralls. When their masters died they woke up, and have been trying to remember who they were ever since. Outlawed, in most places.', hp: 90, mp: 90, st: 90,
    sk: { necro: 10, sneak: 10, illusion: 5, alchemy: 5, speech: -5 }, power: { n: 'Borrowed Breath', d: 'Once a day: draw the breath out of a foe, harming it and healing a quarter of your health.' }, outcast: true },
};
export const CALLINGS = {
  sellsword: { n: 'Sellsword', d: 'Paid to stand in front.', maj: ['blade', 'block', 'heavy', 'athletics', 'smith'], kit: ['w_sword_iron', 'sh_round', 'a_jerkin', 'p_heal', 'p_heal'], spells: [] },
  longwatch: { n: 'Longwatch', d: 'An archer who was taught to wait.', maj: ['archery', 'light', 'sneak', 'forage', 'athletics'], kit: ['w_bow_iron', ['arrow_iron', 40], 'w_dagger_iron', 'a_jerkin', 'p_heal'], spells: [] },
  lantern: { n: 'Lantern-bearer', d: 'Carries a light and a mace, and uses both.', maj: ['lamp', 'hafted', 'block', 'heavy', 'speech'], kit: ['w_mace_iron', 'sh_round', 'a_jerkin', 'lantern', 'p_heal'], spells: ['mend', 'lantern'] },
  elementalist: { n: 'Elementalist', d: 'One of the three old arts, kept legal by keeping it small.', maj: ['elem', 'binding', 'alchemy', 'rune', 'illusion'], kit: ['w_staff', 'c_robe_blue', 'p_mana', 'p_mana', 'p_heal'], spells: ['firebolt', 'spark', 'farhand'] },
  druid: { n: 'Hedge Druid', d: 'Knows what grows where, and what answers when called.', maj: ['druid', 'spear', 'forage', 'alchemy', 'light'], kit: ['w_spear_iron', 'a_jerkin', 'p_heal', 'p_mana'], spells: ['callwolf', 'thorns'] },
  knifeshade: { n: 'Knifeshade', d: 'In and out. Preferably unnoticed.', maj: ['blade', 'sneak', 'lock', 'pick', 'acrobatics'], kit: ['w_dagger_iron', ['lockpick', 8], 'a_jerkin', 'p_heal'], spells: [] },
  gravesinger: { n: 'Grave-singer', d: 'Raises what the Law says stays down. Do not get caught.', maj: ['necro', 'illusion', 'sneak', 'speech', 'blade'], kit: ['w_dagger_iron', 'c_robe_grey', 'p_mana', 'p_mana'], spells: ['bonespear', 'raiseskel', 'hush'] },
  journeyman: { n: 'Journeyman', d: 'A little of every trade, and a hammer for arguments.', maj: ['smith', 'leather', 'cooking', 'speech', 'hafted'], kit: ['w_mace_iron', 'a_jerkin', 't_pick', 'f_bread', 'f_bread', 'p_heal'], spells: [] },
};

// ---------- effects ----------
// kind: 'now' = applied once per second for dur (or instantly when dur 0); 'buff' = holds while active
export const EFFECTS = {
  heal: { n: 'Restore Health', good: 1, col: '#e8504a' }, mana: { n: 'Restore Mana', good: 1, col: '#4a9ae8' }, stam: { n: 'Restore Stamina', good: 1, col: '#5ac85a' },
  fortHp: { n: 'Fortify Health', good: 1, buff: 1 }, fortMp: { n: 'Fortify Mana', good: 1, buff: 1 }, fortSt: { n: 'Fortify Stamina', good: 1, buff: 1 }, fortDmg: { n: 'Fortify Harm', good: 1, buff: 1 },
  feather: { n: 'Feather', good: 1, buff: 1 }, armor: { n: 'Shield', good: 1, buff: 1 }, ward: { n: 'Ward', good: 1, buff: 1 }, resFire: { n: 'Resist Fire', good: 1, buff: 1 }, resFrost: { n: 'Resist Frost', good: 1, buff: 1 },
  nightEye: { n: 'Night-Eye', good: 1, buff: 1 }, light: { n: 'Light', good: 1, buff: 1 }, invis: { n: 'Unseen', good: 1, buff: 1 }, muffle: { n: 'Hush', good: 1, buff: 1 }, waterBr: { n: 'Water Breathing', good: 1, buff: 1 },
  regen: { n: 'Regrowth', good: 1 }, swift: { n: 'Swift', good: 1, buff: 1 }, charm: { n: 'Charm', good: 1, buff: 1 }, wellfed: { n: 'Well Fed', good: 1, buff: 1 },
  poison: { n: 'Poison', bad: 1 }, burn: { n: 'Burning', bad: 1 }, slow: { n: 'Slow', bad: 1, buff: 1 }, drainSt: { n: 'Drain Stamina', bad: 1 }, drainMp: { n: 'Drain Mana', bad: 1 }, weak: { n: 'Weakness', bad: 1, buff: 1 },
  hold: { n: 'Held', bad: 1, buff: 1 }, fear: { n: 'Fear', bad: 1, buff: 1 }, calm: { n: 'Calm', bad: 1, buff: 1 }, stoneform: { n: 'Stoneform', good: 1, buff: 1 }, howl: { n: 'Bloodhowl', good: 1, buff: 1 }, farhand: { n: 'Far Hand', good: 1, buff: 1 }, bindspirit: { n: 'Spirit-Bound', bad: 1, buff: 1 },
};

// ---------- items ----------
export const ITEMS = {};
const I = (id, o) => { ITEMS[id] = { id, wt: 1, val: 1, ...o }; };
export const MATS = {
  rusty: { n: 'Rusty', m: .7, v: .3, col: 0x8a6a52 }, iron: { n: 'Iron', m: 1, v: 1, col: 0xaab3bc }, steel: { n: 'Steel', m: 1.3, v: 2.6, col: 0xd8e0e8, need: 25 },
  silver: { n: 'Silver', m: 1.15, v: 4, col: 0xf0f4fa, silver: 1, need: 50 }, bark: { n: 'Ironbark', m: 1.2, v: 3, w: .65, col: 0x9a7240, trim: 0x6aa84a },
  kiln: { n: 'Kilnsteel', m: 1.6, v: 6, w: 1.2, col: 0x5c5c6a, trim: 0xff8a30, need: 50 }, lamp: { n: 'Lampwrought', m: 1.9, v: 12, col: 0xfff2b8, trim: 0xffd060, silver: 1, need: 100 },
};
const WBASE = { dagger: { n: 'Dagger', dmg: 5, spd: 1.55, reach: 1.25, wt: 2, val: 10, sk: 'blade' }, sword: { n: 'Sword', dmg: 11, spd: 1.0, reach: 1.75, wt: 8, val: 30, sk: 'blade' },
  axe: { n: 'War Axe', dmg: 12, spd: .92, reach: 1.6, wt: 10, val: 28, sk: 'hafted' }, mace: { n: 'Mace', dmg: 13, spd: .86, reach: 1.55, wt: 12, val: 30, sk: 'hafted' },
  hammer: { n: 'Maul', dmg: 20, spd: .62, reach: 1.95, wt: 22, val: 45, sk: 'hafted', twoH: 1 }, spear: { n: 'Spear', dmg: 11, spd: 1.02, reach: 2.5, wt: 9, val: 24, sk: 'spear' },
  bow: { n: 'Bow', dmg: 10, spd: 1, reach: 40, wt: 5, val: 30, sk: 'archery', twoH: 1 } };
for (const [mk, m] of Object.entries(MATS)) for (const [bk, b] of Object.entries(WBASE)) { if (mk === 'lamp' && (bk === 'bow' || bk === 'hammer')) continue;
  I(`w_${bk}_${mk}`, { name: `${m.n} ${b.n}`, type: 'weapon', wtype: bk, dmg: Math.round(b.dmg * m.m), spd: b.spd * (m.w ? (m.w < 1 ? 1.1 : .93) : 1), reach: b.reach, wt: +(b.wt * (m.w || 1)).toFixed(1), val: Math.round(b.val * m.v), sk: b.sk, twoH: b.twoH, mat: mk, silver: m.silver,
    look: { type: bk, col: mk === 'bark' && bk !== 'bow' ? 0xd8dfe6 : m.col, col2: mk === 'bark' ? 0x7a5a30 : 0x6c4b2b, trim: m.trim } }); }
I('w_staff', { name: 'Ashwood Staff', type: 'weapon', wtype: 'staff', dmg: 7, spd: 1.05, reach: 2.2, wt: 6, val: 20, sk: 'spear', twoH: 1, look: { type: 'staff', orb: 0x7fe0ff }, fx: { fortMp: 20 } });
I('w_staff_oak', { name: 'Heartwood Staff', type: 'weapon', wtype: 'staff', dmg: 11, spd: 1.05, reach: 2.2, wt: 5, val: 350, sk: 'spear', twoH: 1, look: { type: 'staff', orb: 0x8cf06a }, fx: { fortMp: 45 }, unique: 1 });
I('w_staff_corwin', { name: "Ashlar's Walking Stick", type: 'weapon', wtype: 'staff', dmg: 12, spd: 1.05, reach: 2.2, wt: 6, val: 400, sk: 'spear', twoH: 1, look: { type: 'staff', orb: 0xff9040 }, fx: { fortMp: 60 }, unique: 1 });
I('w_shovel', { name: 'Shovel', type: 'weapon', wtype: 'hammer', dmg: 6, spd: .8, reach: 1.8, wt: 7, val: 6, sk: 'hafted', twoH: 1, look: { type: 'shovel' }, tool: 'shovel' });
I('w_hoe', { name: 'Hoe', type: 'weapon', wtype: 'hammer', dmg: 5, spd: .85, reach: 1.8, wt: 5, val: 4, sk: 'hafted', twoH: 1, look: { type: 'hoe' } });
I('t_pick', { name: 'Pickaxe', type: 'weapon', wtype: 'axe', dmg: 7, spd: .8, reach: 1.5, wt: 9, val: 12, sk: 'hafted', look: { type: 'pick' }, tool: 'pick' });
I('w_sword_thorne', { name: 'Gilded Hand', type: 'weapon', wtype: 'sword', dmg: 19, spd: 1.08, reach: 1.8, wt: 7, val: 900, sk: 'blade', look: { type: 'sword', col: 0xffe9a0, trim: 0xffc830 }, unique: 1 });
I('arrow_iron', { name: 'Iron Arrow', type: 'ammo', dmg: 6, wt: .1, val: 1 }); I('arrow_silver', { name: 'Silver Arrow', type: 'ammo', dmg: 9, wt: .1, val: 5, silver: 1 });
// armor: slot, cls, ar
const A = (id, name, slot, cls, ar, wt, val, look, x = {}) => I(id, { name, type: 'armor', slot, cls, ar, wt, val, look, ...x });
A('a_cap', 'Leather Cap', 'head', 'light', 3, 1.5, 12, { type: 'cap', col: 0x7a5232 }); A('a_jerkin', 'Leather Jerkin', 'chest', 'light', 8, 6, 30, { cls: 'light', col: 0x8a5a34 }); A('a_breeches', 'Leather Breeches', 'legs', 'light', 4, 3, 18, { col: 0x6a4a2e });
A('a_boots', 'Leather Boots', 'feet', 'light', 3, 2, 14, { col: 0x5a3a22 }); A('a_gloves', 'Leather Gloves', 'hands', 'light', 2, 1, 10, { col: 0x6a4428 });
A('a_bark_cap', 'Ironbark Helm', 'head', 'light', 6, 2, 60, { type: 'cap', col: 0x8a6a3a }); A('a_bark_vest', 'Ironbark Vest', 'chest', 'light', 15, 7, 160, { cls: 'light', col: 0x8f6c38 });
A('a_helm_iron', 'Iron Helm', 'head', 'heavy', 6, 5, 40, { type: 'helm', col: 0xaab3bc }); A('a_cuirass_iron', 'Iron Cuirass', 'chest', 'heavy', 16, 26, 110, { cls: 'heavy', col: 0xaab3bc });
A('a_greaves_iron', 'Iron Greaves', 'legs', 'heavy', 8, 12, 60, { col: 0x9aa3ac }); A('a_sabatons_iron', 'Iron Boots', 'feet', 'heavy', 5, 8, 36, { col: 0x8a939c }); A('a_gaunt_iron', 'Iron Gauntlets', 'hands', 'heavy', 4, 5, 30, { col: 0xaab3bc });
A('a_helm_steel', 'Steel Helm', 'head', 'heavy', 9, 5, 110, { type: 'helm', col: 0xd8e0e8 }); A('a_cuirass_steel', 'Steel Cuirass', 'chest', 'heavy', 23, 28, 300, { cls: 'heavy', col: 0xd8e0e8 });
A('a_kettle_watch', 'Watch Kettle-Helm', 'head', 'heavy', 6, 4, 35, { type: 'kettle', col: 0xb9c2ca }, { faction: 'watch' }); A('a_tabard_watch', 'Watch Hauberk', 'chest', 'heavy', 14, 20, 90, { cls: 'heavy', col: 0x3a62a8 }, { faction: 'watch' });
A('a_cuirass_kiln', 'Kilnsteel Cuirass', 'chest', 'heavy', 32, 32, 800, { cls: 'heavy', col: 0x5c5c6a }); A('a_gilt', 'Gilt Raider Leathers', 'chest', 'light', 10, 7, 45, { cls: 'light', col: 0xb8922e }, { faction: 'gilt' });
A('c_robe_blue', 'Blue Robe', 'chest', 'cloth', 1, 3, 25, { cls: 'robe', col: 0x3a62b8 }, { fx: { fortMp: 15 } }); A('c_robe_grey', 'Grey Wool Robe', 'chest', 'cloth', 1, 3, 15, { cls: 'robe', col: 0x9a9aa2 }, { faction: 'choir' });
A('c_hood_grey', 'Grey Wool Hood', 'head', 'cloth', 0, .5, 8, { type: 'hood', col: 0x9a9aa2 }, { faction: 'choir' }); A('c_tunic', 'Plain Tunic', 'chest', 'cloth', 0, 2, 6, { cls: 'cloth', col: 0x8a9a5a });
A('c_fine', 'Fine Doublet', 'chest', 'cloth', 0, 2, 90, { cls: 'cloth', col: 0x7a2f5a }, { fx: { charm: 10 } }); A('c_hat_wizard', "Hermit's Hat", 'head', 'cloth', 0, 1, 60, { type: 'wizard', col: 0x5a3a8a }, { fx: { fortMp: 20 } });
A('c_straw', 'Straw Hat', 'head', 'cloth', 0, .5, 3, { type: 'straw', col: 0x7a5a36 });
I('sh_round', { name: 'Round Shield', type: 'shield', ar: 8, wt: 6, val: 25, look: { type: 'round', col: 0x8a5a2a }, cls: 'light' }); I('sh_kite', { name: 'Iron Kite Shield', type: 'shield', ar: 14, wt: 12, val: 80, look: { type: 'kite', col: 0x3a62a8 }, cls: 'heavy' });
I('sh_watch', { name: 'Watch Shield', type: 'shield', ar: 12, wt: 10, val: 60, look: { type: 'kite', col: 0x3a62a8, rim: 0xd9a441 }, cls: 'heavy', faction: 'watch' });
// potions and food: fx = [[effect, magnitude, seconds]]
const P = (id, name, fx, val, x = {}) => I(id, { name, type: 'potion', fx, wt: .5, val, ...x });
P('p_heal', 'Healing Draught', [['heal', 45, 0]], 25); P('p_heal2', 'Strong Healing Draught', [['heal', 100, 0]], 70); P('p_mana', 'Mana Draught', [['mana', 45, 0]], 25); P('p_stam', 'Stamina Tonic', [['stam', 60, 0]], 18);
P('p_night', "Cat's-Eye", [['nightEye', 1, 180]], 30); P('p_unseen', 'Draught of the Unseen', [['invis', 1, 30]], 120); P('p_feather', 'Feather Draught', [['feather', 60, 300]], 40); P('p_fire', 'Fire-ward Draught', [['resFire', 50, 120]], 35);
P('p_poison', 'Weak Poison', [['poison', 4, 10]], 20, { poison: 1 }); P('p_charm', "Granny's Charm Bag", [['ward', 30, 600]], 40);
P('p_vigor', 'Draught of Vigour', [['fortHp', 30, 300]], 45); P('p_mind', 'Clear-Head Draught', [['fortMp', 30, 300]], 45); P('p_wind', 'Second Wind', [['fortSt', 40, 300]], 40); P('p_tusk', 'Tuskroot Tonic', [['fortDmg', 20, 120]], 60); P('p_hide', 'Barkhide Draught', [['armor', 15, 120]], 50);
P('p_swift', "Hare's Draught", [['swift', 20, 120]], 45); P('p_mere', 'Mere-Breath', [['waterBr', 1, 240]], 30); P('p_frost', 'Frost-ward Draught', [['resFrost', 50, 120]], 35); P('p_regen', 'Slow Mend', [['regen', 2, 40]], 45);
const F = (id, name, fx, val, wt = .5, x = {}) => I(id, { name, type: 'food', fx, wt, val, ...x });
F('f_bread', 'Bread', [['stam', 20, 0], ['heal', 1, 20]], 2); F('f_cheese', 'Cheese', [['heal', 1, 30]], 3); F('f_apple', 'Apple', [['stam', 12, 0]], 1, .2); F('f_turnip', 'Turnip', [['stam', 8, 0]], 1, .4);
F('f_meat', 'Raw Meat', [['heal', 5, 0]], 3, 1, { raw: 1 }); F('f_roast', 'Roast Meat', [['heal', 2, 30], ['fortSt', 20, 300]], 8, 1); F('f_stew', 'Tuskwood Stew', [['heal', 2, 60], ['fortHp', 25, 600], ['wellfed', 1, 600]], 18, 1);
F('f_fish', 'Dunmere Perch', [['stam', 10, 0]], 3, .6, { raw: 1 }); F('f_grilled', 'Grilled Perch', [['mana', 2, 30], ['fortMp', 20, 300]], 9, .6); F('f_ale', 'Vale Ale', [['stam', 30, 0], ['fortSt', 15, 120], ['weak', 5, 120]], 4);
F('f_jam', "Sister Maren's Jam", [['heal', 3, 20], ['fortMp', 15, 300]], 12, .8); F('f_ghostloaf', 'Ghost Loaf', [['muffle', 1, 180], ['resFrost', 30, 180]], 20, .1); F('f_pie', 'Turnip Pie', [['heal', 2, 40], ['fortSt', 30, 600]], 14, 1);
F('f_egg', 'Egg', [['stam', 6, 0]], 1, .1); F('f_ham', 'Smoked Ham', [['heal', 2, 45], ['fortHp', 20, 600]], 20, 2);
// ingredients: four effects each, learned by tasting and by skill
const N = (id, name, fx, val = 2, x = {}) => I(id, { name, type: 'ingr', fx, wt: .1, val, ...x });
N('i_sunwort', 'Sunwort', ['stam', 'fortHp', 'resFrost', 'light']); N('i_hollin', 'Hollinberries', ['heal', 'stam', 'charm', 'fortSt']); N('i_tuskroot', 'Tuskroot', ['fortDmg', 'heal', 'slow', 'fortSt'], 4);
N('i_duskcap', 'Duskcap', ['nightEye', 'poison', 'mana', 'invis'], 5); N('i_gravebloom', 'Gravebloom', ['mana', 'ward', 'drainSt', 'fortMp'], 6); N('i_ashthistle', 'Ashthistle', ['resFire', 'poison', 'fortMp', 'slow'], 5);
N('i_bogbean', 'Bogbean', ['waterBr', 'heal', 'poison', 'feather'], 4); N('i_moonmoss', 'Moonmoss', ['nightEye', 'fortMp', 'mana', 'invis'], 8); N('i_reed', 'Mere Reed', ['feather', 'stam', 'waterBr', 'swift'], 2);
N('i_tusk', 'Boar Tusk', ['fortDmg', 'armor', 'drainMp', 'fortHp'], 12, { wt: .5 }); N('i_wolftooth', 'Wolf Tooth', ['swift', 'fortDmg', 'fear', 'nightEye'], 6); N('i_bonemeal', 'Bone Meal', ['armor', 'drainSt', 'ward', 'mana'], 4);
N('i_wispash', 'Wraith Ash', ['invis', 'drainMp', 'resFrost', 'fear'], 30); N('i_silk', 'Spider Silk', ['slow', 'hold', 'feather', 'armor'], 8); N('i_straw', 'Enchanted Straw', ['fear', 'resFire', 'swift', 'weak'], 15);
N('i_antler', 'Antler', ['fortSt', 'swift', 'resFrost', 'armor'], 10, { wt: 1 }); N('i_honey', 'Honeycomb', ['heal', 'stam', 'charm', 'regen'], 6); N('i_wheat', 'Wheat', ['stam', 'fortHp', 'slow', 'feather'], 1);
N('i_feather', 'Crow Feather', ['feather', 'swift', 'fear', 'nightEye'], 2); N('i_ectoplasm', 'Cold Air (jarred)', ['resFrost', 'invis', 'muffle', 'drainSt'], 14);
// materials, tools, valuables, keys
const M = (id, name, val, wt = 1, x = {}) => I(id, { name, type: 'misc', val, wt, ...x });
M('gold', 'Coin', 1, 0); M('bonecoin', 'Bone Coin', 8, .05, { d: 'Stamped with a skull. The Pale Choir pays in these.' }); M('lockpick', 'Lockpick', 4, .05); M('torch', 'Torch', 3, 1, { use: 'torch' }); M('bedroll', 'Bedroll', 40, 4, { use: 'bedroll', d: 'Sleep anywhere under the sky, if nothing is hunting you.' }); M('lantern', 'Hand Lantern', 30, 2, { use: 'torch' });
M('m_hide', 'Raw Hide', 5, 2); M('m_leather', 'Leather', 9, 1); M('m_wolfpelt', 'Wolf Pelt', 14, 2); M('m_boarhide', 'Boar Hide', 12, 3); M('m_deerhide', 'Deer Hide', 16, 2); M('m_bearpelt', 'Bear Pelt', 60, 6); M('m_cloth', 'Linen', 3, .5); M('m_wood', 'Firewood', 1, 2);
M('o_iron', 'Iron Ore', 6, 3); M('o_copper', 'Copper Ore', 4, 3); M('o_silver', 'Silver Ore', 25, 3); M('o_ember', 'Emberite', 60, 3); M('g_iron', 'Iron Ingot', 16, 2); M('g_steel', 'Steel Ingot', 40, 2); M('g_silver', 'Silver Ingot', 70, 2); M('g_kiln', 'Kilnsteel Ingot', 160, 3);
M('k_pearler', 'Small Brass Key', 0, .05, { key: 1 }); M('x_flour', 'Sack of Flour', 4, 4, { d: 'Stamped M.T. Only one of them has been opened.' }); M('x_marble', "Pip's Best Marble", 1, .05, { d: 'Green, with a twist in it. He has two.' });
F('f_ration', 'Trail Ration', [['stam', 40, 0], ['fortSt', 20, 600]], 6, .4); P('k_whet', 'Whetstone', [['fortDmg', 12, 600]], 12); P('k_armorkit', 'Rawhide Armour Kit', [['armor', 6, 600]], 16); P('k_bandage', 'Linen Bandage', [['heal', 3, 12]], 5);
F('f_bun', "Mabel's Bun", [['stam', 25, 0], ['fortSt', 15, 240]], 4, .3);
I('w_pipsword', { name: "Pip's Wooden Sword", type: 'weapon', wtype: 'sword', dmg: 2, spd: 1.2, reach: 1.4, wt: 1, val: 1, sk: 'blade', look: { type: 'sword', col: 0xb8824a, col2: 0x8a5a34 }, d: 'Chewed. It has been in a battle now.' });
I('w_spade_ned', { name: "Ned's Good Spade", type: 'weapon', wtype: 'hammer', dmg: 10, spd: .86, reach: 1.8, wt: 6, val: 40, sk: 'hafted', twoH: 1, look: { type: 'shovel' }, tool: 'shovel', d: 'Forty years of other people.' }); M('k_cellar', 'Cellar Gate Key', 0, .05, { key: 1 }); M('x_sticks', "Mags's Tally Sticks", 0, 1, { quest: 1, d: 'A bundle of notched sticks. Every notch is something sold, and every stick is somebody in Halwick.' }); M('x_snare', 'Iron Snare', 8, 1.5, { d: 'Jaws, a spring and a chain. Not a Varr thing.' }); M('x_queensac', "The Web-Mother's Venom Sac", 60, .5, { d: 'Warm. Do not squeeze it.' }); N('i_sap', 'Bitter Sap', ['resFire', 'heal', 'slow', 'armor'], 6);
M('x_strainer', 'Kettle With No Bottom', 3, 1, { d: 'Ambrose Pellow sold these as strainers. It strains nothing, and holds less.' }); M('x_bonecharm', 'Old Bone-Charm', 6, .1, { d: 'A story, carved very small. Something about a bear.' }); M('x_brincharm', "Brin's Best Bone-Charm", 25, .1, { d: 'A hero, a bear, and a wedding. The carving is very small and very sure of itself.' }); N('i_venom', 'Stinger Venom', ['poison', 'heal', 'swift', 'slow'], 5);
M('x_whistle', "Post-Rider's Whistle", 6, .05, { use: 'whistle', d: 'Two notes. Thursday knows them. Whether he comes is up to him, and to who is paying.' }); M('x_collar', 'Gold Dog Collar', 140, .5, { d: 'It says GILT. It is, a little.' }); M('x_tincrown', 'Tin Crown', 30, .5, { d: 'Dented. Somebody small has been wearing it.' });
I('w_dagger_mags', { name: 'The Second-Best Knife', type: 'weapon', wtype: 'dagger', dmg: 9, spd: 1.65, reach: 1.25, wt: 1.5, val: 220, sk: 'blade', look: { type: 'dagger', col: 0xd8dfe6, col2: 0x3a2a20, trim: 0xd9a441 }, fx: { swift: 6 }, unique: 1 }); A('a_mereboots', 'Mere-Walker Boots', 'feet', 'light', 4, 2, 260, { col: 0x3a6a7a }, { fx: { waterBr: 1 }, d: 'Oiled sealskin, and a pair. In water you do not tire.' }); M('x_boot', 'One Boot', 1, 1, { d: 'Left foot. Nobody has come looking for it.' }); M('gem_garnet', 'Garnet', 60, .1); M('gem_pearl', 'Dunmere Pearl', 90, .1); M('gem_star', 'Star Shard', 300, .2, { d: 'A sliver of something that fell. Warm, and it should not be.' });
M('r_flame', 'Rune of Flame', 80, .3, { rune: 'flame' }); M('r_wind', 'Rune of Wind', 80, .3, { rune: 'wind' }); M('r_stone', 'Rune of Stone', 80, .3, { rune: 'stone' }); M('r_blood', 'Rune of Blood', 110, .3, { rune: 'blood' }); M('r_star', 'Rune of Star', 150, .3, { rune: 'star' });
M('wicklamp', 'Wick-Lamp (empty)', 40, 1, { d: 'A small lamp with no oil. Binders say a spirit will burn in it.' }); M('wicklamp_lit', 'Wick-Lamp (burning)', 140, 1);
M('x_cup', 'Pewter Cup', 4, .3); M('x_plate', 'Pewter Plate', 3, .4); M('x_candle', 'Silver Candlestick', 45, 1); M('x_goblet', 'Silver Goblet', 60, .5); M('x_ring', 'Gold Ring', 120, .1); M('x_necklace', 'Silver Necklace', 85, .1); M('x_ledger', 'Ledger', 5, 1);
M('x_broom', 'Broom', 1, 2); M('x_inkwell', 'Inkwell', 6, .3); M('x_quill', 'Quill', 2, .05); M('x_dice', 'Loaded Dice', 15, .05); M('x_sock', 'A Right Sock', 0, .05, { d: 'There is never a left one.' }); M('x_tag', "A Soldier's Tag", 0, .05, { quest: 1 });
M('x_plans', 'Plans for a Tower', 0, .3, { quest: 1, d: "Forty courses drawn in a careful hand. Somebody has written 'ON WHAT?' across the footings." });
M('x_writ', 'A Watch Writ', 0, .1, { quest: 1, d: 'Sealed by the Warden. Very dull, by all accounts.' }); M('x_alms', 'Temple Alms', 0, .5, { quest: 1, d: 'Bread money, counted and blessed.' }); M('x_purse', 'A Sealed Purse', 0, 1, { quest: 1, d: "The Hand's wax. Weighed, counted, and not yours." });
M('x_map_choir', "The Choir's Grave Map", 0, .1, { quest: 1, d: 'Every old grave in the Vale, marked in red.' }); M('x_ledger2', "Tally's Second Ledger", 0, 1, { quest: 1, d: 'Every tenth crown of the guild dues, sent east to the Choir.' });
M('x_receipt', 'A Receipt in Grey Wool', 0, .05, { quest: 1, d: '"Received from the town\'s guild rolls, by way of O. T., thirty-four crowns for the Deacon\'s work."' }); M('x_spellbook', "Ashlar's Notes on Stone", 0, 1, { quest: 1 });
M('k_jail', 'Watch-House Key', 0, .05, { key: 1 }); M('k_bank', 'Vault Key', 0, .05, { key: 1 }); M('k_registrar', "Registrar's Key", 0, .05, { key: 1 }); M('k_crypt', 'Crypt Key', 0, .05, { key: 1 }); M('k_ossuary', 'Ossuary Key', 0, .05, { key: 1 }); M('x_piglet', 'A Striped Piglet', 0, 6, { quest: 1, d: 'Old Mother Bristle\'s last farrow. Bites.' }); M('x_die', 'The Coin Die', 0, 2, { quest: 1, d: 'A steel die cut with a crowned skull. It strikes bone into coin.' }); M('k_deacon', "Deacon's Key", 0, .05, { key: 1 });
// books: text shown when read; skill = +1 the first time
const BK = (id, name, text, x = {}) => I(id, { name, type: 'book', wt: 1, val: x.skill ? 60 : 12, text, ...x });
BK('b_law', 'The Fourfold Law', 'Set down at the end of the summoner wars by the necromancer, druid and elementalist courts, together with the eight kingdoms that survived them.\n\nThe dead shall stay dead.\nNo summoner shall bind more than four creatures.\nThe war ruins shall remain sealed.\nWhatever was bound in war shall be set free in peace.\n\nEight kings signed it. Four summoners witnessed it.');
BK('b_wars', 'The Summoner Wars: A Short Account', 'Three arts, three courts, and hordes past counting: six hundred a side was a skirmish. Necromancers raised the fallen faster than anyone could bury them. Druids bred beasts that thought. Elementalists woke the stone.\n\nIt ended a hundred years ago because there was almost nobody left to fight it. What the hordes left behind is still out there, under the grass.');
BK('b_peoples', 'Of the Made Peoples', 'The Varr were the druids\' war-beasts and are nobody\'s beasts now. Do not mention leashes.\n\nThe Grael are what the war golems became when nobody told them to stop. They are patient. Do not mistake it for slow.\n\nThe Sallow were thralls of the necromancers. When their masters died they woke up. The Law has no clause for them, and witchfinders count them as dead.');
BK('b_luck', 'A Warning to Debtors', 'Long before the Law there was a clan of merchant-mages called Luckluster who could undo a death, for a fee. A quarter of everything you carried if you died. Three quarters if you ran.\n\nThey are gone. Their ledgers are not. If you find one with your family name in it, burn it.');
BK('b_lamp', 'The Lantern Compact', 'Some dark does not end at dawn. The Lantern-bearers keep the lamps on the Kingsroad for a reason older than the Watch: things that will not cross a lit road.\n\nWhen the lamps go out, relight them. Then find out who put them out.');
BK('b_hymn', 'Hymnal of the Pale Choir', 'They sing while they dig. The verses are about sleep, and waking, and somebody called the Mother who is owed every voice that ever stopped.\n\nThe last page is a list of graves.');
BK('b_socks', 'Inventory of a Tower', 'Item: forty socks, all right.\nItem: one jar of jam, annual.\nItem: one war, declined to discuss.\n\n(In another hand:) Stop reading my lists. C.A.');
BK('b_bestiary', 'Beasts of the Vale', 'Boars in the Tuskwood, and their mother, who is worse. Wolves in the south wood behind an old grey one nobody has caught. A scarecrow that walks, which the Watch would like to stop hearing about.\n\nAfter dark, near old graves: the risen. They walk home. Do not be in the way.');
BK('l_hetta', "A Letter for Hetta Coalhand", 'Coalhand.\n\nThe kilnsteel order is refused. The Kilnlands do not sell to the Vale while the passes are shut, and we do not sell to you in particular since the anvil.\n\nYou know the anvil.\n\nSlag-Mother Varga', { quest: 1, val: 0, wt: .05 });
BK('l_pell', "A Letter for Mayor Pell", 'To the Mayor of Little Hollin.\n\nYour village is assessed at eleven persons, one of them deceased and milling. The Crown notes that the deceased continues to produce flour.\n\nTax is therefore due on all eleven.\n\nThe Assessor, by a clerk', { quest: 1, val: 0, wt: .05 });
BK('l_granny', "A Letter for Granny Wenlow", 'Wen.\n\nThe marsh lamps are shedding early. Quiet Tam says it means a hard winter. Quiet Tam says a great deal for a quiet man.\n\nBoil the bogbean twice. You never boil it twice. That is why your tonic tastes of pond.\n\nYour sister', { quest: 1, val: 0, wt: .05 });
BK('l_corwin', "A Letter for Corwin Ashlar", 'Master Ashlar.\n\nThe Faculty has read your paper, \'On the Disappearance of Left Socks, Considered as a Minor Translocation.\' This is the eleventh submission.\n\nIt is declined. Please stop enclosing socks.\n\nThe Registrar of the Collegium', { quest: 1, val: 0, wt: .05 });
BK('l_ilse', "A Letter for the Warden", 'Warden.\n\nThe garrison you asked for is not coming. There is no garrison. There has not been one since before you were posted.\n\nHold the Vale with what you have. Keep the passes shut. Do not write again: the rider costs more than your news is worth.\n\nFor the Crown, a secretary', { quest: 1, val: 0, wt: .05 });
BK('b_watch', 'The Deputy\'s Handbook', 'Abridged, by a deputy.\n\nOne. If nobody saw it, it did not happen. The Watch works on witnesses, not on principle.\n\nTwo. A fine is cheaper than a cell. A cell is cheaper than resisting. Resisting is cheaper than nothing, briefly.\n\nThree. What you stole is taken back when you pay. It is not taken if a guard is persuaded not to look. This is not in the long handbook.\n\nFour. The Warden pays for wolves, raiders and the walking dead. Three jobs make a Sergeant. Six make something worse.\n\nFive. Do not mention the cat.');
BK('b_ambrose', "Ambrose's Sure Thing", 'A map, drawn by a man in a hurry on the back of a receipt for one kettle.\n\nThe river. The bridge. South of the bridge, where the river bends, on the Halwick bank: three stones, one on another.\n\nUnder them, twice, underlined: "SURE THING."\n\nAnd smaller: "Bring a shovel this time."');
BK('b_chart', "A Pearler's Chart", 'Dunmere, drawn badly, on the back of a bill of sale for turnip seed.\n\nThere is a cross a little east of the rock, about as far out again as the rock is wide.\n\nUnder it: "The heavy one. Could not lift it alone. Wants a boat sat still right over it, and a strong back. I have the boat."');
BK('b_pearler', "A Pearler's Tally", 'Scratched on bark with a fish hook.\n\nFirst day. Rowed out. Two pearls and a perch. It is a good rock.\n\nSecond day. One pearl. One boot, not mine.\n\nThird day. Something under the rock took the line, and then the rod, and then had a look at me. It has a lot of eye.\n\nFourth day. It can have the chest. I am going into turnips.');
BK('b_dice', 'How to Lose at Dice', 'By B. Holloway.\n\nChapter one. Sit down.\n\nChapter two. The house rolls second, so that the house can see what it has to beat. This helps the house less than you would think.\n\nChapter three. A pair of dice may be persuaded. Three dice, with the worst one set aside, are very persuasive indeed. I keep mine on the table where I can see them.\n\nChapter four. Stop when you have lost what you came with. I never have. Stopped, I mean.');
BK('b_tusk', 'Notes on the Tuskwood', 'Set down by a Varr hunter and translated by somebody who was not.\n\nThe boars are not angry. They are busy. Do not be what they are busy with.\n\nThe great sow walks the same wallow every evening and calls. She is calling a name. Bring her what answers to it and she will go home. Bring her a spear and you had better mean it.\n\nThe big oak is hollow and webbed shut. Webs do not cut. Webs burn.\n\nMushrooms that glow are safe. Mushrooms that hum are not mushrooms.');
BK('b_plumb', 'On Towers', 'By O. Plumb, Master Builder.\n\nA tower wants three things: a bottom, a middle and a top, in that order. Clients want the top first.\n\nStone goes down faster than it goes up. If a tower sinks a hand in a season, look under it. If it sinks a hand in a week, leave.\n\nNever build on a hill somebody else chose.\n\nScaffolding will hold a careful climber. It will not hold a clumsy one, and it knows the difference at about the third rung.');
BK('b_alch', 'Granny Wenlow\'s Rules for Tasting', 'Taste everything once. Small. The first thing it does to you, you will remember.\n\nTwo things that do the same to you will do it together in a bottle. Three is showing off.\n\nSunwort for the wind. Tuskroot for the arm. Do not mix those up before a fight.\n\nBoil the bogbean once. My sister says twice. My sister\'s tonic tastes of twice.');
BK('b_cat', 'The Wrong Cat', 'A ballad in four verses, three of them lost.\n\nThe Warden had a cat to find,\nthe owner had a cat in mind,\nthe Watch brought one of the right kind\nof colour. It was not the cat.\n\n(The remaining verses were sold for ale. The inn kept the name.)');
BK('b_rewind', 'A Very Old Receipt', 'LUCKLUSTER CLAN. TERMS OF REWIND.\n\nIssued at the Duhrmarrow counter. Keep this slip. You will not remember signing it.\n\nOne. You will die. This is not a defect of the service.\n\nTwo. Death in the field: one quarter of all wealth carried, payable on waking.\n\nThree. Recall before death: three quarters. Caution is a premium service.\n\nFour. A region finished: one tenth, and our congratulations, which are free.\n\nFive. The Clan does not lend. The Clan extends.\n\n(The slip is older than the Law, older than the war, and stamped PAID in a hand that enjoyed it.)', { val: 40 });
BK('b_tally', "The Foreman's Tally", 'Day 212. Seam four broke through into worked stone. Not ours. Older. Bone in the walls, stacked like cordwood.\n\nDay 213. The Watch came and nailed a notice to the head-frame. Third article. We are to fill the seam in and say nothing.\n\nDay 214. The paymaster locked his chest and left. Nobody told the digger. It does not read notices.\n\nDay 215. It is still digging.');
BK('b_tithe', 'The Tithe Book', 'Tithe of the Vale, by season.\n\nFrom the Old Graveyard, by the Deacon: forty-one.\nFrom the Hollin lanes, walking: nine.\nFrom the mine, seam four, when it is opened again: all of it.\n\nStruck into coin here and sent north under the pass by night. The Gravelord pays one coin for one voice, and keeps both.\n\nThe Warden\'s seal is on the door. The seal was cheap.');
BK('b_gilt', 'Notice: The Gilt Band', 'Varro Gilt is dead and his raiders still wear his crown on their sleeves. They hit the farms on the shrine road by day and camp in the east hills. Raid-Captain Sorrel Gilt leads them.\n\nBounty paid at the Watch-house. Ilse, Warden.');
BK('sb_blade', 'The Third Cut', 'A fencing master\'s notes. Mostly about feet.', { skill: 'blade' }); BK('sb_archery', 'Long Watch Drill Book', 'Breathe out. Loose. Do it nine thousand more times.', { skill: 'archery' });
BK('sb_smith', 'Kilnlands Tempering', 'The Grael do not quench. They wait.', { skill: 'smith' }); BK('sb_alchemy', "Granny's Receipts", 'If it is blue and grows on a grave, do not put it in soup. Usually.', { skill: 'alchemy' });
BK('sb_sneak', 'Soft Shoes', 'The trick is not to be quiet. The trick is to sound like something that belongs.', { skill: 'sneak' }); BK('sb_lock', 'Pins and Patience', 'Every lock is a conversation. Most of them want to be talked into it.', { skill: 'lock' });
BK('sb_elem', 'Fire, Mostly', 'Stone listens. Frost waits. Storm hurries. Fire just wants out.', { skill: 'elem' }); BK('sb_lamp', 'The Bearer\'s Primer', 'A light is a promise that someone is still here.', { skill: 'lamp' });
BK('sb_necro', 'Marginalia (no title)', 'The dead are not gone. They are waiting to be asked. The Law forbids the asking.', { skill: 'necro', illegal: 1 }); BK('sb_speech', 'Odda\'s Rules of Haggling', 'Rule one: walk away. Rule two: come back.', { skill: 'speech' });
BK('sb_rune', 'Five Cuts', 'Flame, Wind, Stone, Blood, Star. Older than any school. Luckluster made its fortune on them.', { skill: 'rune' }); BK('sb_druid', 'What the Hedge Knows', 'Call softly. Whatever answers has its own plans.', { skill: 'druid' });

// ---------- plants and other things to harvest ----------
// reg: 0 fields, 1 wood, 2 waste, 3 marsh, 4 hills
export const PLANTS = {
  sunwort: { n: 'Sunwort', give: 'i_sunwort', reg: [0], col: 0xffd030, shape: 'flower' }, hollin: { n: 'Hollinberry Bush', give: 'i_hollin', reg: [0, 1], col: 0xd0304a, shape: 'bush', n2: [1, 3] },
  tuskroot: { n: 'Tuskroot', give: 'i_tuskroot', reg: [1], col: 0xd8c8a0, shape: 'root' }, duskcap: { n: 'Duskcap', give: 'i_duskcap', reg: [1, 3], col: 0x7a4fa0, shape: 'shroom' },
  gravebloom: { n: 'Gravebloom', give: 'i_gravebloom', reg: [2], col: 0xc8e8ff, shape: 'flower' }, ashthistle: { n: 'Ashthistle', give: 'i_ashthistle', reg: [2, 4], col: 0xa070c0, shape: 'thistle' },
  bogbean: { n: 'Bogbean', give: 'i_bogbean', reg: [3], col: 0xf0f0e0, shape: 'flower' }, moonmoss: { n: 'Moonmoss', give: 'i_moonmoss', reg: [3], col: 0x80ffd0, shape: 'moss' },
  reed: { n: 'Mere Reed', give: 'i_reed', reg: [3], col: 0x8a6a3a, shape: 'reed' }, wheat: { n: 'Wheat', give: 'i_wheat', reg: [], col: 0xe8c860, shape: 'wheat' }, turnip: { n: 'Turnip', give: 'f_turnip', reg: [], col: 0xe0d0e8, shape: 'root' },
  iron: { n: 'Iron Vein', give: 'o_iron', reg: [4, 2], col: 0x8a5a4a, shape: 'ore', tool: 'pick', n2: [1, 3] }, copper: { n: 'Copper Vein', give: 'o_copper', reg: [4], col: 0x3fa890, shape: 'ore', tool: 'pick', n2: [1, 3] },
  silver: { n: 'Silver Vein', give: 'o_silver', reg: [], col: 0xe8f0f8, shape: 'ore', tool: 'pick', n2: [1, 2] }, ember: { n: 'Emberite Seam', give: 'o_ember', reg: [], col: 0xff7a30, shape: 'ore', tool: 'pick', n2: [1, 2] },
};

// ---------- spells ----------
// kind: bolt | touch | self | area | summon | target ; tier 0..3 needs skill 0/25/50/75
export const SPELLS = {
  spark: { n: 'Spark', sch: 'elem', tier: 0, cost: 8, kind: 'bolt', dmg: 9, el: 'storm', spd: 34, col: [.8, .8, 1], d: 'A snap of storm. Fast and cheap.' },
  firebolt: { n: 'Firebolt', sch: 'elem', tier: 0, cost: 14, kind: 'bolt', dmg: 15, el: 'fire', spd: 22, col: [1, .55, .15], fx: [['burn', 3, 4]], d: 'Fire that wants out.' },
  frost: { n: 'Frost Shard', sch: 'elem', tier: 0, cost: 13, kind: 'bolt', dmg: 11, el: 'frost', spd: 24, col: [.6, .9, 1], fx: [['slow', 40, 5]], d: 'Slows what it strikes.' },
  stoneskin: { n: 'Stoneskin', sch: 'elem', tier: 1, cost: 25, kind: 'self', fx: [['armor', 25, 90]], col: [.7, .65, .55], d: 'Your skin remembers being rock.' },
  fireball: { n: 'Fireball', sch: 'elem', tier: 1, cost: 34, kind: 'bolt', dmg: 24, el: 'fire', spd: 18, area: 4.5, col: [1, .45, .1], fx: [['burn', 4, 4]], d: 'Bursts where it lands.' },
  firespirit: { n: 'Call Fire Spirit', sch: 'elem', tier: 1, cost: 40, kind: 'summon', summon: 'firespirit', dur: 90, col: [1, .6, .2], d: 'A small fire that follows you and dislikes your enemies.' },
  golem: { n: 'Wake Stone', sch: 'elem', tier: 2, cost: 70, kind: 'summon', summon: 'golem', dur: 120, col: [.7, .65, .55], d: 'A golem, for a while. The Grael look away.' },
  thorns: { n: 'Thorn Burst', sch: 'druid', tier: 0, cost: 16, kind: 'area', dmg: 12, el: 'nature', area: 4, col: [.4, .8, .3], d: 'Thorns, out of the ground, all around you.' },
  callwolf: { n: 'Call Wolf', sch: 'druid', tier: 0, cost: 28, kind: 'summon', summon: 'wolf', dur: 90, col: [.6, .8, .5], d: 'A wolf answers. It stays while it suits it.' },
  barkskin: { n: 'Barkskin', sch: 'druid', tier: 0, cost: 18, kind: 'self', fx: [['armor', 15, 120]], col: [.5, .7, .3], d: 'Rough, but it turns a knife.' },
  growth: { n: 'Wild Growth', sch: 'druid', tier: 1, cost: 24, kind: 'self', fx: [['heal', 4, 15]], col: [.4, .9, .4], d: 'Mends slowly, like a tree.' },
  soothe: { n: 'Soothe Beast', sch: 'druid', tier: 1, cost: 20, kind: 'target', fx: [['calm', 1, 30]], only: 'beast', col: [.6, .9, .6], d: 'A beast forgets it was angry.' },
  bear: { n: 'Call Cave Bear', sch: 'druid', tier: 2, cost: 65, kind: 'summon', summon: 'bear', dur: 90, col: [.5, .7, .3], d: 'Do not stand in front of it.' },
  bonespear: { n: 'Bone Spear', sch: 'necro', tier: 0, cost: 12, kind: 'bolt', dmg: 14, el: 'shadow', spd: 26, col: [.9, .9, .8], illegal: 1, d: 'Somebody\'s rib, at speed.' },
  raiseskel: { n: 'Raise Skeleton', sch: 'necro', tier: 0, cost: 30, kind: 'summon', summon: 'skeleton', dur: 90, col: [.7, .9, .8], illegal: 1, d: 'The first article of the Law is about exactly this.' },
  drain: { n: 'Borrowed Life', sch: 'necro', tier: 1, cost: 22, kind: 'touch', dmg: 16, el: 'shadow', leech: 1, col: [.7, .3, .9], illegal: 1, d: 'Takes health and keeps it.' },
  raisedead: { n: 'Raise the Fallen', sch: 'necro', tier: 1, cost: 45, kind: 'corpse', dur: 60, col: [.6, 1, .8], illegal: 1, d: 'A body nearby gets up and fights for you.' },
  dread: { n: 'Dread', sch: 'necro', tier: 1, cost: 26, kind: 'target', fx: [['fear', 1, 12]], col: [.5, .3, .7], illegal: 1, d: 'They run.' },
  mend: { n: 'Mend', sch: 'lamp', tier: 0, cost: 16, kind: 'self', fx: [['heal', 28, 0]], col: [1, .95, .6], d: 'Closes what is open.' },
  lantern: { n: 'Lantern', sch: 'lamp', tier: 0, cost: 10, kind: 'self', fx: [['light', 1, 180]], col: [1, .9, .5], d: 'A light that follows you. The dead dislike it.' },
  turn: { n: 'Turn the Dead', sch: 'lamp', tier: 1, cost: 30, kind: 'area', area: 9, fx: [['fear', 1, 14]], only: 'undead', col: [1, 1, .7], d: 'The dead back away from the light.' },
  ward: { n: 'Ward', sch: 'lamp', tier: 1, cost: 28, kind: 'self', fx: [['ward', 45, 60]], col: [.9, .95, 1], d: 'The next blows land on the light instead.' },
  rest: { n: 'Lay to Rest', sch: 'lamp', tier: 2, cost: 40, kind: 'bolt', dmg: 55, el: 'holy', spd: 22, only: 'undead', col: [1, 1, .8], d: 'The dead shall stay dead.' },
  mend2: { n: 'Greater Mend', sch: 'lamp', tier: 2, cost: 42, kind: 'self', fx: [['heal', 85, 0]], col: [1, .95, .6], d: 'A lot of mending, at once.' },
  hush: { n: 'Hush', sch: 'illusion', tier: 0, cost: 14, kind: 'self', fx: [['muffle', 1, 90]], col: [.7, .7, .9], d: 'Your steps stop making noise.' },
  calm: { n: 'Calm', sch: 'illusion', tier: 0, cost: 22, kind: 'target', fx: [['calm', 1, 25]], col: [.6, .8, 1], d: 'Somebody stops wanting to hurt you, briefly.' },
  glamour: { n: 'Glamour', sch: 'illusion', tier: 1, cost: 24, kind: 'target', fx: [['charm', 30, 120]], only: 'person', col: [1, .7, .9], d: 'They like you more than they have reason to.' },
  fright: { n: 'Fright', sch: 'illusion', tier: 1, cost: 26, kind: 'target', fx: [['fear', 1, 15]], col: [.6, .4, .8], d: 'They see something worse than you.' },
  unseen: { n: 'Unseen', sch: 'illusion', tier: 2, cost: 50, kind: 'self', fx: [['invis', 1, 30]], col: [.8, .9, 1], d: 'Until you touch something.' },
  farhand: { n: 'Far Hand', sch: 'binding', tier: 0, cost: 8, kind: 'self', fx: [['farhand', 1, 60]], col: [.8, .6, 1], d: 'Reach four times as far. Shopkeepers hate it.' },
  boundblade: { n: 'Bound Blade', sch: 'binding', tier: 0, cost: 30, kind: 'self', bound: 'w_sword_lamp', dur: 90, col: [.6, .8, 1], d: 'A sword of held light, for a while.' },
  open: { n: 'Open', sch: 'binding', tier: 1, cost: 30, kind: 'unlock', lvl: 2, col: [.9, .8, .5], d: 'Simple locks give up.' },
  mark: { n: 'Mark', sch: 'binding', tier: 1, cost: 20, kind: 'mark', col: [.7, .6, 1], d: 'Remember this spot.' },
  ret: { n: 'Return', sch: 'binding', tier: 1, cost: 40, kind: 'return', col: [.7, .6, 1], d: 'Be at the spot you marked.' },
  bindspirit: { n: 'Bind Spirit', sch: 'binding', tier: 1, cost: 30, kind: 'target', fx: [['bindspirit', 1, 40]], col: [.6, .9, 1], d: 'If it dies soon, an empty wick-lamp of yours lights.' },
  hold: { n: 'Hold', sch: 'binding', tier: 2, cost: 45, kind: 'target', fx: [['hold', 1, 6]], col: [.8, .7, 1], d: 'They stop. All of them.' },
};
export const TIER_NEED = [0, 25, 50, 75];

// ---------- things that fight ----------
// model: ['beast', type] | ['human', look overrides, gear] ; lvl sets health and harm; ai: 'beast'|'pack'|'timid'|'melee'|'archer'|'caster'|'undead'
export const MOBS = {
  grimtooth: { n: 'Grimtooth', model: ['beast', 'wolf', { s: 1.28, col: 0x6e6e78 }], lvl: 5, hp: 84, dmg: 11, spd: 6.6, ai: 'pack', beast: 1, named: 1, loot: [['w_pipsword', 1], ['m_wolfpelt', 1], ['i_wolftooth', 1, 2]] },
  redeye: { n: 'Old Redeye', model: ['beast', 'bear', { s: 1.25, col: 0x4a3428 }], lvl: 9, hp: 250, dmg: 22, spd: 5.8, ai: 'beast', beast: 1, named: 1, loot: [['m_bearpelt', 1, 2], ['f_meat', 1, 4], ['gem_garnet', 1]] },
  oldtom: { n: 'Old Tom Halloway', model: ['human', { kind: 'risen', skin: 0x8f9f7c, outfit: 'tunic', top: 0x4a5a6a, legs: 0x5a5648, hairStyle: 8, old: true, beard: 2 }, { weapon: 'w_spade_ned' }], lvl: 5, hp: 78, dmg: 12, spd: 3.8, ai: 'undead', undead: 1, named: 1, loot: [['w_spade_ned', 1], ['i_bonemeal', 1]] },
  wolf: { n: 'Wolf', model: ['beast', 'wolf'], lvl: 3, hp: 34, dmg: 8, spd: 6.4, ai: 'pack', beast: 1, loot: [['m_wolfpelt', .8], ['i_wolftooth', .5], ['f_meat', .6]], xp: 'beast' },
  greymane: { n: 'Old Greymane', model: ['beast', 'greymane'], lvl: 9, hp: 170, dmg: 17, spd: 6.8, ai: 'pack', beast: 1, named: 1, loot: [['m_wolfpelt', 1, 3], ['i_wolftooth', 1, 4], ['gem_garnet', 1]] },
  boar: { n: 'Tusker', model: ['beast', 'boar'], lvl: 3, hp: 46, dmg: 9, spd: 5.8, ai: 'beast', beast: 1, charge: 1, loot: [['m_boarhide', .8], ['i_tusk', .5], ['f_meat', .9, 2]] },
  bristle: { n: 'Old Mother Bristle', model: ['beast', 'bristle'], lvl: 8, hp: 190, dmg: 18, spd: 6, ai: 'beast', beast: 1, charge: 1, named: 1, loot: [['m_boarhide', 1, 3], ['i_tusk', 1, 4], ['f_meat', 1, 5]] },
  bear: { n: 'Cave Bear', model: ['beast', 'bear'], lvl: 7, hp: 150, dmg: 19, spd: 5.6, ai: 'beast', beast: 1, loot: [['m_bearpelt', 1], ['f_meat', 1, 3]] },
  spider: { n: 'Cellar Spider', model: ['beast', 'spider'], lvl: 2, hp: 24, dmg: 6, spd: 5.5, ai: 'beast', beast: 1, poison: 2, loot: [['i_silk', .8]] },
  bigspider: { n: 'Web-Mother', model: ['beast', 'spider', { s: 1.9, col: 0x4a2a2a }], lvl: 7, hp: 130, dmg: 14, spd: 5.2, ai: 'beast', beast: 1, poison: 4, named: 1, loot: [['i_silk', 1, 4], ['gem_pearl', .5], ['x_queensac', 1]] },
  stinger: { n: 'Meadow Stinger', model: ['beast', 'wasp'], lvl: 2, hp: 10, dmg: 3, spd: 6.2, ai: 'beast', beast: 1, poison: 1, loot: [['i_honey', .5], ['i_venom', .5]] },
  angryhen: { n: 'A Hen With a Grievance', model: ['beast', 'chicken'], lvl: 1, hp: 6, dmg: 1, spd: 7.4, ai: 'beast', beast: 1, loot: [['i_feather', .4]] },
  rat: { n: 'Rat', model: ['beast', 'rat', { s: 1.6 }], lvl: 1, hp: 10, dmg: 3, spd: 5, ai: 'beast', beast: 1, loot: [] },
  ratking: { n: 'The Rat King', model: ['beast', 'rat', { s: 3.4, col: 0x5a4636 }], lvl: 5, hp: 150, dmg: 11, spd: 5.6, ai: 'beast', beast: 1, named: 1, summons: 'rat', loot: [['x_tincrown', 1], ['f_cheese', 1, 3], ['gold', 1, 35]] },
  deer: { n: 'Deer', model: ['beast', 'deer'], lvl: 1, hp: 26, dmg: 0, spd: 8, ai: 'timid', beast: 1, loot: [['m_deerhide', .9], ['f_meat', 1, 2]] }, stag: { n: 'Stag', model: ['beast', 'stag'], lvl: 2, hp: 38, dmg: 7, spd: 8, ai: 'timid', beast: 1, loot: [['m_deerhide', 1], ['i_antler', .9], ['f_meat', 1, 3]] },
  rabbit: { n: 'Rabbit', model: ['beast', 'rabbit'], lvl: 1, hp: 6, dmg: 0, spd: 7, ai: 'timid', beast: 1, loot: [['f_meat', .8]] }, fox: { n: 'Fox', model: ['beast', 'fox'], lvl: 1, hp: 14, dmg: 3, spd: 7.5, ai: 'timid', beast: 1, loot: [['m_hide', .7]] },
  crow: { n: 'Crow', model: ['beast', 'crow'], lvl: 1, hp: 4, dmg: 0, spd: 6, ai: 'timid', beast: 1, loot: [['i_feather', 1, 2]] },
  chicken: { n: 'Chicken', model: ['beast', 'chicken'], lvl: 1, hp: 5, dmg: 0, spd: 3, ai: 'farm', beast: 1, owned: 1, loot: [['f_meat', 1], ['i_feather', .5]] }, pig: { n: 'Pig', model: ['beast', 'pig'], lvl: 1, hp: 30, dmg: 0, spd: 3, ai: 'farm', beast: 1, owned: 1, loot: [['f_meat', 1, 3]] },
  sheep: { n: 'Sheep', model: ['beast', 'sheep'], lvl: 1, hp: 28, dmg: 0, spd: 3, ai: 'farm', beast: 1, owned: 1, loot: [['f_meat', 1, 2], ['m_cloth', 1, 2]] }, cow: { n: 'Cow', model: ['beast', 'cow'], lvl: 1, hp: 60, dmg: 0, spd: 2.6, ai: 'farm', beast: 1, owned: 1, loot: [['f_meat', 1, 5], ['m_hide', 1, 2]] },
  dog: { n: 'Dog', model: ['beast', 'dog'], lvl: 2, hp: 30, dmg: 6, spd: 6.5, ai: 'farm', beast: 1, owned: 1, loot: [], pet: ['*Wags. All of it wags.*', '*Leans on you. This is now your problem.*', '*Fetches nothing, proudly.*'] }, cat: { n: 'Cat', model: ['beast', 'cat'], lvl: 1, hp: 8, dmg: 1, spd: 6, ai: 'farm', beast: 1, owned: 1, loot: [], pet: ['*Permits it. Briefly.*', '*Was not asleep. Is now.*', '*Has somewhere to be, and goes on not going there.*'] },
  gilthound: { n: "Gilt, Thorne's Hound", model: ['beast', 'dog', { s: 1.6, col: 0x6a5238, belly: 0xb89a6a, collar: 0xffcf40 }], lvl: 9, hp: 170, dmg: 15, spd: 7.2, ai: 'beast', beast: 1, named: 1, faction: 'gilded', guards: 'thorne', loot: [['x_collar', 1]], pet: ['*A big hound in a gold collar. The collar says GILT. The hound says nothing, very loudly.*', '*He looks at Thorne. Thorne does not look round. One pat is allowed.*'] },
  pony: { n: 'Thursday', model: ['beast', 'pony'], lvl: 3, hp: 80, dmg: 0, spd: 8, ai: 'farm', beast: 1, owned: 1, mount: 1, loot: [['f_meat', 1, 4]] },
  risen: { n: 'Risen Villager', model: ['human', { kind: 'risen', skin: 0x8f9f7c, outfit: 'tunic', top: 0x6a6a5a, legs: 0x5a5648, hairStyle: 8 }, {}], lvl: 4, hp: 52, dmg: 10, spd: 3.6, ai: 'undead', undead: 1, loot: [['i_bonemeal', .5], ['gold', .5, 6], ['m_cloth', .3]] },
  skeleton: { n: 'War-Dead', model: ['human', { kind: 'skeleton', skin: 0xefe8d4, iris: '#9cf2ff' }, { weapon: 'w_sword_rusty', shield: null }], lvl: 5, hp: 44, dmg: 12, spd: 4.8, ai: 'undead', undead: 1, loot: [['i_bonemeal', .9], ['w_sword_rusty', .25], ['gold', .4, 8], ['x_bonecharm', .4]] },
  skelarcher: { n: 'War-Dead Archer', model: ['human', { kind: 'skeleton', skin: 0xefe8d4, iris: '#9cf2ff' }, { weapon: 'w_bow_rusty' }], lvl: 5, hp: 36, dmg: 10, spd: 4.4, ai: 'archer', undead: 1, loot: [['i_bonemeal', .9], ['arrow_iron', .8, 8], ['x_bonecharm', .4]] },
  wraith: { n: 'Wraith', model: ['human', { kind: 'wraith', outfit: 'robe', top: 0x1c2630, hat: 'hood', hatCol: 0x1c2630, iris: '#b8f4ff' }, {}], lvl: 8, hp: 80, dmg: 15, spd: 5, ai: 'caster', spell: 'frost', undead: 1, ghostly: 1, loot: [['i_wispash', .9]] },
  widow: { n: 'The Lantern Widow', model: ['human', { kind: 'ghost', female: true, outfit: 'dress', top: 0xd8e8f0, hairStyle: 3, hair: 0xe8f0f8 }, { offhand: 'lantern' }], lvl: 7, hp: 130, dmg: 14, spd: 4.4, ai: 'caster', spell: 'frost', undead: 1, ghostly: 1, named: 1, loot: [['i_wispash', 1, 2], ['x_necklace', 1]] },
  inkwraith: { n: 'The Inkwraith', model: ['human', { kind: 'wraith', outfit: 'robe', top: 0x14141c, hat: 'hood', hatCol: 0x14141c, iris: '#ffffff' }, {}], lvl: 10, hp: 200, dmg: 18, spd: 5, ai: 'caster', spell: 'bonespear', undead: 1, ghostly: 1, named: 1, loot: [['i_wispash', 1, 3], ['sb_necro', 1], ['x_inkwell', 1]] },
  tatters: { n: 'Mister Tatters', model: ['human', { kind: 'sack', outfit: 'rags', top: 0x7a5a3a, legs: 0x5a4a3a, hat: 'straw', hatCol: 0x5a3a2a, h: .82, girth: .8 }, { weapon: 'w_hoe' }], lvl: 4, hp: 95, dmg: 11, spd: 5.2, ai: 'melee', named: 1, fearAura: 1, weakFire: 1, loot: [['i_straw', 1, 3], ['c_straw', 1]] },
  hunter: { n: 'Bounty Hunter', model: ['human', { brow: -.4, scar: true, stubble: true, hair: 0x2a2a2a, top: 0x4a4a52 }, { weapon: 'w_sword_steel', chest: 'a_cuirass_iron', shield: 'sh_round' }], lvl: 7, hp: 84, dmg: 13, spd: 5.5, ai: 'melee', person: 1, faction: 'hunters', yield: 1, loot: [['gold', 1, 45], ['p_heal', .5]] },
  poacher: { n: 'Poacher', model: ['human', { stubble: true, hat: 'hood', hatCol: 0x4a5a3a, top: 0x5a6a3a, brow: -.3 }, { weapon: 'w_dagger_iron', chest: 'a_jerkin' }], lvl: 4, hp: 50, dmg: 10, spd: 5.5, ai: 'melee', person: 1, faction: 'poach', yield: 1, loot: [['gold', 1, 14], ['m_hide', .5, 2], ['m_wolfpelt', .3], ['x_snare', .25]] },
  poacherbow: { n: 'Poacher with a Bow', model: ['human', { hat: 'hood', hatCol: 0x4a5a3a, top: 0x6a5a3a, brow: -.2 }, { weapon: 'w_bow_iron', chest: 'a_jerkin' }], lvl: 4, hp: 42, dmg: 10, spd: 5.2, ai: 'archer', person: 1, faction: 'poach', loot: [['gold', 1, 12], ['arrow_iron', 1, 10], ['m_deerhide', .4]] },
  sapling: { n: 'Walking Sapling', model: ['beast', 'sapling'], lvl: 4, hp: 58, dmg: 9, spd: 3.7, ai: 'beast', beast: 1, loot: [['i_sap', .55], ['m_wood', .8, 2]] },
  traveller: { n: 'A Traveller', model: ['human', { hat: 'cap', hatCol: 0x7a5a3a, top: 0x8a7a5a, stubble: true }, { chest: 'c_tunic' }], lvl: 2, hp: 170, dmg: 0, spd: 5.2, ai: 'farm', person: 1, loot: [['gold', 1, 14], ['f_bread', .6, 2], ['f_ration', .4]] },
  bandit: { n: 'Gilt Raider', model: ['human', { stubble: true, brow: -.35 }, { weapon: 'w_axe_iron', chest: 'a_gilt', shield: 'sh_round' }], lvl: 5, hp: 62, dmg: 12, spd: 5.4, ai: 'melee', person: 1, faction: 'gilt', yield: 1, loot: [['gold', 1, 22], ['f_ale', .3], ['lockpick', .3, 2]] },
  banditbow: { n: 'Gilt Raider Archer', model: ['human', { brow: -.3 }, { weapon: 'w_bow_iron', chest: 'a_gilt' }], lvl: 5, hp: 50, dmg: 11, spd: 5.2, ai: 'archer', person: 1, faction: 'gilt', loot: [['gold', 1, 18], ['arrow_iron', 1, 12]] },
  sorrel: { n: 'Raid-Captain Sorrel Gilt', model: ['human', { female: true, hair: 0xbb4a2b, hairStyle: 4, brow: -.45, scar: true, h: 1.08 }, { weapon: 'w_sword_steel', chest: 'a_cuirass_steel', shield: 'sh_kite' }], lvl: 9, hp: 210, dmg: 19, spd: 5.6, ai: 'melee', person: 1, faction: 'gilt', named: 1,
    say: ["Varro's dead, and the Gilt band eats anyway.", 'Lads! Burn the barns!'], loot: [['gold', 1, 180], ['x_ring', 1], ['x_spellbook', 1], ['b_gilt', 1]] },
  cultist: { n: 'Choir Seeker', model: ['human', { outfit: 'robe', top: 0x9a9aa2, hat: 'hood', hatCol: 0x9a9aa2 }, { weapon: 'w_shovel', chest: 'c_robe_grey' }], lvl: 4, hp: 48, dmg: 9, spd: 5, ai: 'melee', person: 1, faction: 'choir', loot: [['bonecoin', 1, 3], ['c_robe_grey', .6], ['c_hood_grey', .4], ['b_hymn', .15], ['x_receipt', .3]] },
  chanter: { n: 'Choir Chanter', model: ['human', { outfit: 'robe', top: 0xb8b8c0, hat: 'hood', hatCol: 0xb8b8c0, old: true }, { weapon: 'w_staff', chest: 'c_robe_grey' }], lvl: 6, hp: 52, dmg: 12, spd: 4.8, ai: 'caster', spell: 'bonespear', person: 1, faction: 'choir', loot: [['bonecoin', 1, 6], ['p_mana', .5], ['b_hymn', .3], ['x_receipt', .5]] },
  deacon: { n: 'The Deacon', model: ['human', { outfit: 'robe', top: 0xe8e8ee, hat: 'hood', hatCol: 0xe8e8ee, old: true, beard: 3, h: 1.1, brow: -.4 }, { weapon: 'w_staff', chest: 'c_robe_grey' }], lvl: 10, hp: 230, dmg: 17, spd: 4.8, ai: 'caster', spell: 'bonespear', summons: 'skeleton', person: 1, faction: 'choir', named: 1,
    say: ['The Mother is owed every voice that ever stopped.', 'Up. All of you. Up.'], loot: [['bonecoin', 1, 40], ['k_deacon', 1], ['sb_necro', 1], ['r_blood', 1], ['p_mana', 1, 2]] },
  bonewright: { n: 'The Bonewright', model: ['human', { outfit: 'robe', top: 0xd8d2c0, hat: 'hood', hatCol: 0x3a3a46, old: true, beard: 3, hair: 0xdcd8d0, h: 1.12, brow: -.45, apron: 0x3a3a46 }, { weapon: 'w_hammer_iron', chest: 'c_robe_grey' }], lvl: 12, hp: 330, dmg: 18, spd: 4.6, ai: 'caster', spell: 'bonespear', summons: 'skeleton', person: 1, faction: 'choir', named: 1,
    say: ['One coin, one voice. You will strike well.', 'Up. There is work.'], loot: [['bonecoin', 1, 40], ['r_blood', 1], ['gem_star', .5], ['p_mana', 1, 2]] },
  foreman: { n: 'The Foreman', model: ['human', { people: 'grael', h: 1.36, girth: 1.45, top: 0x6a4a3a }, { weapon: 'w_hammer_kiln' }], lvl: 10, hp: 270, dmg: 21, spd: 4.1, ai: 'melee', named: 1, say: ['Shift. Is not. Over.', 'Back. To. Work.'], loot: [['o_ember', 1, 3], ['r_stone', 1], ['gem_garnet', .6, 2], ['g_kiln', 1, 2]] },
  firespirit: { n: 'Fire Spirit', model: ['spirit', 0xff8020], lvl: 4, hp: 40, dmg: 10, spd: 6, ai: 'caster', spell: 'firebolt', loot: [] }, golem: { n: 'Woken Stone', model: ['human', { people: 'grael', h: 1.3, girth: 1.4 }, {}], lvl: 8, hp: 220, dmg: 18, spd: 4, ai: 'melee', loot: [] },
};
// what containers hold: [item, chance, max count]
export const LOOT = {
  barrel: [['f_apple', .4, 4], ['f_turnip', .4, 4], ['i_wheat', .3, 5], ['f_fish', .15, 2], ['f_ale', .15, 2]], crate: [['m_cloth', .3, 3], ['m_wood', .4, 3], ['torch', .25, 2], ['g_iron', .12, 2], ['lockpick', .1, 2], ['arrow_iron', .2, 10]],
  sack: [['i_wheat', .6, 6], ['f_turnip', .4, 3], ['f_bread', .3, 2]], chest: [['gold', .9, 40], ['p_heal', .4, 2], ['lockpick', .3, 3], ['gem_garnet', .12], ['x_ring', .06], ['r_flame', .04], ['r_wind', .04], ['r_stone', .04]],
  cocoon: [['gold', .7, 30], ['i_silk', 1, 3], ['x_ring', .12], ['p_heal', .3], ['lockpick', .3, 2], ['w_dagger_iron', .12], ['i_bonemeal', .4]],
  chestGood: [['gold', 1, 140], ['p_heal2', .5], ['p_mana', .5, 2], ['gem_garnet', .5], ['gem_pearl', .3], ['x_necklace', .3], ['r_blood', .12], ['r_star', .06], ['w_sword_steel', .15], ['a_helm_steel', .12], ['sb_blade', .08], ['sb_lock', .08]],
  drawers: [['m_cloth', .5, 2], ['gold', .5, 9], ['x_sock', .08], ['f_cheese', .2], ['x_ring', .03], ['x_quill', .15], ['c_tunic', .2]], cupboard: [['x_cup', .6, 3], ['x_plate', .6, 3], ['f_bread', .5, 2], ['f_cheese', .4, 2], ['f_jam', .1], ['f_ale', .3, 2], ['x_candle', .08]],
  urn: [['i_bonemeal', .7, 2], ['gold', .5, 15], ['bonecoin', .3, 3], ['gem_garnet', .08]], coffin: [['i_bonemeal', .9, 2], ['gold', .6, 25], ['x_ring', .1], ['x_necklace', .1], ['w_sword_rusty', .2], ['x_tag', .0]],
  shelf: [['b_watch', .08], ['b_tusk', .08], ['b_cat', .08], ['b_law', .1], ['b_wars', .1], ['b_peoples', .1], ['b_luck', .08], ['b_lamp', .1], ['b_bestiary', .1], ['x_inkwell', .2], ['x_quill', .3]], alch: [['i_sunwort', .5, 3], ['i_duskcap', .4, 2], ['i_tuskroot', .4, 2], ['i_gravebloom', .3, 2], ['p_heal', .3], ['p_mana', .3]],
  smith: [['g_iron', .7, 4], ['o_iron', .5, 4], ['m_leather', .4, 3], ['w_dagger_iron', .2], ['g_steel', .2, 2]], vault: [['gold', 1, 600], ['gem_garnet', 1, 3], ['gem_pearl', .8, 2], ['x_goblet', .8, 2], ['x_ring', .6], ['x_ledger', 1]],
  camp: [['gold', .9, 60], ['f_ale', .6, 3], ['f_roast', .5, 2], ['arrow_iron', .5, 15], ['a_gilt', .2], ['x_goblet', .3], ['x_candle', .3]], grave: [['i_bonemeal', 1, 2], ['gold', .5, 12], ['x_ring', .08], ['x_tag', .1]],
};
export const LOCK_NAMES = ['', 'Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'];
export const fxText = (fx) => fx.map(([e, m, d]) => `${EFFECTS[e]?.n || e}${m > 1 ? ' ' + m : ''}${d ? ` for ${d >= 60 ? Math.round(d / 60) + ' min' : d + 's'}` : ''}`).join(', ');
