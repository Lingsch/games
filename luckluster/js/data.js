// Luckluster: everything the game knows that is not code. Runes, spells, upgrades, combinations, gear, foes,
// the region, guild knowledge, contracts. Numbers here are first guesses for playtesting.

export const RUNES = {
  flame: { name: 'Flame', col: '#ff7a2a', glow: '#ffd27a', icon: 'flame' },
  wind: { name: 'Wind', col: '#8fe8d8', glow: '#e8fff8', icon: 'whirlwind' },
  stone: { name: 'Stone', col: '#c8a06a', glow: '#ffe2a8', icon: 'rock' },
  blood: { name: 'Blood', col: '#d0303a', glow: '#ff8a8a', icon: 'heart-drop' },
  star: { name: 'Star', col: '#b9a6ff', glow: '#ffffff', icon: 'triorb' },
};
export const START_RUNES = ['flame', 'wind'];

// p = attack (the selected one fires while you aim; swap between them), d = defensive (a button with a cooldown)
// r3 and r5 are what ranks 3 and 5 add. Damage grows 25% per rank, and so does nothing else: mana cost grows 15% per rank.
// A full bar (100) holds about 8 Firebolts; it refills in about 20 seconds.
export const SPELLS = {
  firebolt: { rune: 'flame', type: 'p', name: 'Firebolt', icon: 'fireball', cd: .42, mana: 11.9, dmg: 12, desc: 'A bolt of fire that sets foes burning.', r3: 'Burns hotter.', r5: 'Bursts on impact.' },
  ember: { rune: 'flame', type: 'p', name: 'Ember Spray', icon: 'three-burning-balls', cd: .8, mana: 15.3, dmg: 7, desc: 'A short fan of embers.', r3: 'Two more embers.', r5: 'Embers set foes burning.' },
  galeblade: { rune: 'wind', type: 'p', name: 'Gale Blade', icon: 'wind-slap', cd: .6, mana: 13.6, dmg: 10, desc: 'A blade of wind that cuts through two foes and pushes them back.', r3: 'Cuts through one more.', r5: 'Twice as wide.' },
  shard: { rune: 'stone', type: 'p', name: 'Shard Toss', icon: 'stone-spear', cd: 1.0, mana: 19.6, dmg: 28, desc: 'A heavy shard that stuns what it hits.', r3: 'Stuns longer.', r5: 'Splits into three on impact.' },
  firering: { rune: 'flame', type: 'd', name: 'Fire Ring', icon: 'fire-ring', cd: 8, dmg: 22, desc: 'A ring of fire bursts out around you and throws foes back.', r3: 'Wider ring.', r5: 'Leaves the ground burning.' },
  guststep: { rune: 'wind', type: 'd', name: 'Gust Step', icon: 'ab-ember-step', cd: 5, desc: 'Dash where you are moving. Nothing touches you mid-dash.', r3: 'One second faster.', r5: 'Knocks foes back where you land.' },
  windward: { rune: 'wind', type: 'd', name: 'Wind Ward', icon: 'ab-breeze', cd: 14, desc: 'Winds turn aside the next 3 hits for 6 seconds.', r3: 'One more hit.', r5: 'Turned bolts fly back.' },
  flamewall: { rune: 'flame', type: 'd', name: 'Flame Wall', icon: 'fire-wave', cd: 10, dmg: 8, desc: 'A wall of fire where you aim. Burns whatever crosses it.', r3: 'Lasts longer.', r5: 'Wider wall.' },
  stoneskin: { rune: 'stone', type: 'd', name: 'Stoneskin', icon: 'ab-bond-of-stone', cd: 16, desc: 'Take half damage for 5 seconds and mend a little.', r3: 'Lasts longer.', r5: 'Melee attackers are hurt.' },
};
// Two spells become one. The combination takes one slot and keeps improving as its parts rank up.
export const COMBOS = {
  crescent: { name: 'Wildfire Crescent', parts: ['firebolt', 'galeblade'], type: 'p', icon: 'fire-silhouette', rune: 'flame', runes: ['flame', 'wind'], cd: .6, mana: 21.3, desc: 'A burning crescent that cuts through every foe in its path.' },
  firestorm: { name: 'Firestorm', parts: ['ember', 'galeblade'], type: 'p', icon: 'ab-firestorm', rune: 'flame', runes: ['flame', 'wind'], cd: 1.0, mana: 28.9, desc: 'Embers caught in a whirlwind, spiralling out around you.' },
  blazingdash: { name: 'Blazing Dash', parts: ['firering', 'guststep'], type: 'd', icon: 'flamethrower', rune: 'flame', runes: ['flame', 'wind'], cd: 6, desc: 'Dash through fire. Leaves a burning trail and bursts where you land.' },
};

// Level-up upgrades. max = how many times it can be taken. need = a rune the build must hold.
export const UPGRADES = {
  focus: { name: 'Focus', icon: 'concentration-orb', max: 5, desc: '+15% spell damage.' },
  kindling: { name: 'Kindling', icon: 'campfire', max: 3, need: 'flame', desc: '+25% Flame damage.' },
  tailwind: { name: 'Tailwind', icon: 'windy-stripes', max: 3, need: 'wind', desc: '+25% Wind damage.' },
  bedrock: { name: 'Bedrock', icon: 'stone-sphere', max: 3, need: 'stone', desc: '+25% Stone damage.' },
  split: { name: 'Split Casting', icon: 'triorb', max: 2, desc: 'Bolts fire one more projectile.' },
  pierce: { name: 'Driving Force', icon: 'ringed-beam', max: 3, desc: 'Projectiles pass through one more foe.' },
  wide: { name: 'Wide Reach', icon: 'magic-portal', max: 3, desc: '+20% area.' },
  quick: { name: 'Quick Hands', icon: 'hourglass', max: 4, desc: '+12% cast speed.' },
  well: { name: 'Deep Well', icon: 'potion-ball', max: 3, desc: '+25 max mana.' },
  spring: { name: 'Spring', icon: 'pouring', max: 3, desc: '+25% mana regeneration.' },
  vigor: { name: 'Vigor', icon: 'heart-plus', max: 3, desc: '+25 max health.' },
  swift: { name: 'Light Feet', icon: 'footsteps', max: 3, desc: '+10% move speed.' },
  thrift: { name: 'Thrift', icon: 'coins', max: 3, desc: 'Attacks cost 12% less mana.' },
  ward: { name: 'Steady Hand', icon: 'magic-shield', max: 3, desc: 'Defensive spells recover 12% faster.' },
  magnet: { name: 'Long Reach', icon: 'extraction-orb', max: 2, desc: '+40% pickup range.' },
  searing: { name: 'Searing Gale', icon: 'ab-flame-wave', max: 1, need: 'wind', locked: 1, desc: 'Wind spells set foes burning.' },
};

// ---- gear
export const SLOTS = ['weapon', 'offhand', 'robe', 'ring1', 'ring2', 'amulet', 'shoes', 'familiar'];
export const SLOT_NAME = { weapon: 'Weapon', offhand: 'Offhand', robe: 'Robe', ring1: 'Ring', ring2: 'Ring', amulet: 'Amulet', shoes: 'Shoes', familiar: 'Familiar' };
export const SLOT_ICON = { weapon: 'fairy-wand', offhand: 'open-book', robe: 'robe', ring1: 'ring', ring2: 'ring', amulet: 'skull-signet', shoes: 'footsteps', familiar: 'plain-egg' };
export const RARITY = [
  { name: 'Common', col: '#d8d4cc', n: 1, v: 1 },
  { name: 'Rare', col: '#4aa8ff', n: 2, v: 2.4 },
  { name: 'Epic', col: '#b46aff', n: 3, v: 5 },
  { name: 'Legendary', col: '#ff9a2a', n: 3, v: 10 },
  { name: 'Set', col: '#5ad07a', n: 2, v: 7 },
];
// stat: [label, roll min, roll max, slots it can appear on (null = any)]
export const AFFIX = {
  dmg: ['% spell damage', 6, 14, null],
  fire: ['% Flame damage', 10, 22, null],
  wind: ['% Wind damage', 10, 22, null],
  stone: ['% Stone damage', 10, 22, null],
  cast: ['% cast speed', 4, 10, ['weapon', 'offhand', 'ring1', 'ring2', 'amulet']],
  mana: [' max mana', 10, 30, null],
  regen: ['% mana regeneration', 8, 20, null],
  hp: [' max health', 10, 30, null],
  armor: ['% less damage taken', 3, 7, ['robe', 'shoes', 'offhand', 'amulet']],
  move: ['% move speed', 4, 9, ['shoes', 'amulet']],
  cdr: ['% faster defensive spells', 5, 12, ['offhand', 'ring1', 'ring2', 'amulet']],
  area: ['% area', 6, 15, ['weapon', 'offhand', 'amulet']],
  pickup: ['% pickup range', 15, 35, ['shoes', 'ring1', 'ring2', 'familiar']],
  gold: ['% gold found', 8, 20, ['ring1', 'ring2', 'amulet', 'familiar']],
  xp: ['% experience', 5, 12, ['amulet', 'robe', 'familiar']],
  proj: [' projectile', 1, 1, ['weapon']],
  pierceA: [' pierce', 1, 1, ['weapon', 'offhand']],
  reroll: [' reroll per expedition', 1, 1, ['amulet']],
  ban: [' ban per expedition', 1, 1, ['ring1', 'ring2']],
  aslot: [' attack slot', 1, 1, ['weapon']],
  dslot: [' defensive slot', 1, 1, ['offhand']],
};
export const RARE_AFFIX = { proj: 1, pierceA: 1, reroll: 1, ban: 1, aslot: 1, dslot: 1 };   // only on Epic or better
export const BASES = {
  weapon: ['Ashwood Wand', 'Bog-Oak Staff', 'Barrow Rod', 'Reedwhistle Wand', 'Iron-Shod Staff'],
  offhand: ['Cracked Orb', 'Tide Tome', 'Grave Lantern', 'Rune Ledger', 'Mudglass Orb'],
  robe: ['Fen Robe', 'Moss-Hemmed Robe', 'Ledger Robe', 'Tarred Coat', 'Gravecloth Robe'],
  ring1: ['Copper Band', 'Bone Ring', 'Reed Ring', 'Signet', 'Drowned Band'],
  amulet: ['Shell Charm', 'Rune Pendant', 'Tooth Necklace', 'Coin Amulet', 'Barrow Torc'],
  shoes: ['Bog Boots', 'Wading Shoes', 'Soft Slippers', 'Hobnail Boots', 'Reed Sandals'],
};
BASES.ring2 = BASES.ring1;
// Legendaries: random stats like everything else, plus their own effect.
export const UNIQUES = [
  { id: 'lantern', slot: 'offhand', name: "The Reeve's Lantern", fx: 'Fire Ring recovers 40% faster and burns longer.' },
  { id: 'whistle', slot: 'weapon', name: 'Wickwhistle', fx: 'Gale Blades fly in pairs.' },
  { id: 'bogiron', slot: 'ring1', name: 'Bog-Iron Band', fx: 'Projectiles pass through two more foes, but fly slower.' },
  { id: 'ledger', slot: 'amulet', name: 'Collector\'s Ledger', fx: 'Foes drop 50% more gold. The guild loves you.' },
];
export const SETS = {
  barrowmoor: { name: 'Barrowmoor Regalia', slots: ['robe', 'shoes', 'amulet'], two: '+15% max health', three: 'Kills mend 1 health' },
};
export const FAMILIARS = {
  wisp: { name: 'Marsh Wisp', desc: 'Zaps the nearest foe.', col: '#c8ffb0' },
  sprite: { name: 'Ember Sprite', desc: 'Throws small flames that burn.', col: '#ffb347' },
};

// ---- foes. gold: [min, max] coins on average (fractions are a chance of one more). Tuned so a shallow full clear gives about 75 gold.
// model: the MMO creature or enemy it is drawn as. anim: how it moves.
export const FOES = {
  rat: { name: 'Bog Rat', model: 'Plague Rat', anim: 'boar', hp: 10, spd: 4.6, dmg: 7, r: .42, xp: 1, gold: [0, .08] },
  bones: { name: 'Restless Bones', model: 'Restless Bones', anim: 'person', hp: 24, spd: 2.9, dmg: 12, r: .45, xp: 2, gold: [0, .12] },
  drowned: { name: 'Night-Tide Drowned', model: 'Night-Tide Drowned', anim: 'person', hp: 46, spd: 2.4, dmg: 19, r: .5, xp: 3, gold: [0, .2] },
  wight: { name: 'Tide Wight', model: 'Tide Wight', anim: 'wraithlike', hp: 28, spd: 2.2, dmg: 14, r: .45, xp: 3, gold: [0, .2], ranged: 1 },
  mother: { name: 'Old Bog-Mother', model: 'Old Bog-Mother', anim: 'person', hp: 320, spd: 1.9, dmg: 16, r: .6, xp: 25, gold: [4, 8], named: 1, caster: 1, scale: 1.15 },
  beast: { name: 'The Bog-Beast', model: 'The Bog-Beast', anim: 'person', hp: 460, spd: 2.5, dmg: 30, r: .9, xp: 30, gold: [5, 9], named: 1, charger: 1 },
  grave: { name: 'Restless Grave', model: null, anim: 'prop', hp: 110, spd: 0, dmg: 0, r: .9, xp: 6, gold: [.5, 1.5], spawner: 1 },
  boss: { name: 'The Barrow-Reeve', model: 'The Barrow-King', anim: 'person', hp: 2200, spd: 2.5, dmg: 26, r: 1.0, xp: 120, gold: [15, 25], boss: 1, scale: 1.55 },
};
export const ELITE_AFFIX = {
  swift: { name: 'Swift', col: '#8fe8d8' },
  burning: { name: 'Burning', col: '#ff7a2a' },
  shielded: { name: 'Shielded', col: '#c9d2e0' },
  vengeful: { name: 'Vengeful', col: '#b9a6ff' },
};

// ---- the region. Floors: rooms in a row, the last is the stair or the boss.
export const REGIONS = {
  duhrmarrow: {
    name: 'Duhrmarrow', blurb: 'Drowned burial mounds. The dead do not stay down here.', floors: 2, style: 'marsh',
    mix: [['rat', 3], ['bones', 4], ['drowned', 2], ['wight', 2]], named: ['mother', 'beast'],
  },
};
// travel cost: tier 1 of the starter region is free (so a broke wizard can always go)
export const travelCost = (region, tier) => tier <= 1 ? 0 : Math.round(30 * Math.pow(tier - 1, 1.6));
// FOE_HP and FOE_DMG scale every foe (Rod, 2026-12-03: 5% weaker, 10% more damage)
export const FOE_HP = .95, FOE_DMG = 1.1;
export const TIER = t => ({ hp: FOE_HP * (1 + .65 * (t - 1)), dmg: FOE_DMG * (1 + .35 * (t - 1)), loot: (t - 1) * .5, gold: 1 + .4 * (t - 1) });

export const FEES = { death: .25, recall: .75, finish: .10 };

// ---- guild knowledge. Hidden: no numbers are shown, unlocks just appear.
export const GUILD_LEVELS = [0, 100, 300, 700, 1300];       // guild XP needed for level 1..5
export const GUILD_UNLOCK = {
  2: { shelving: 1, rerolls: 1, bank: 36, say: 'The guild has learned enough to sell you new services: shelving runes, and one reroll an expedition.' },
  3: { merchant: 1, bans: 1, bank: 48, route: 'brannoch', say: 'The guild\'s merchant has opened, you may ban one offer an expedition, and a road to Brannoch has been charted.' },
};
export const MASTERY = [0, 120, 320, 650, 1100];             // rune XP needed for mastery level 1..5
export const MASTERY_UNLOCK = {
  flame: { 2: { combo: 'firestorm' } },
  wind: { 2: { combo: 'blazingdash' } },
};
// Specific discoveries: a certain thing unlocks a certain thing. Each happens once.
export const DISCOVERIES = {
  flamewall: { say: 'The rewind recorded a flame pushed further than any before. The guild can now offer Flame Wall.', spell: 'flamewall' },
  stone: { say: 'The Barrow-Reeve\'s crown held a rune the guild had never seen. Stone is now known.', rune: 'stone' },
  crescent: { say: 'The guild studied a death where fire rode the wind. Wildfire Crescent can now be formed.', combo: 'crescent' },
  searing: { say: 'Three tablets, read together, tell how wind can carry heat. Searing Gale can now be offered.', up: 'searing' },
};

// ---- contracts. Three at a time; paid on any return if done. The guild keeps a handling cut.
export const CONTRACTS = [
  { id: 'boss', text: 'Slay the Barrow-Reeve.', gold: 140, kn: 40 },
  { id: 'nohit', text: 'Survive a trap room without being touched.', gold: 60, kn: 15 },
  { id: 'flame', text: 'Kill 60 foes with Flame spells in one expedition.', gold: 70, kn: 20, n: 60 },
  { id: 'wind', text: 'Kill 60 foes with Wind spells in one expedition.', gold: 70, kn: 20, n: 60 },
  { id: 'deep', text: 'Reach the second floor of Duhrmarrow.', gold: 50, kn: 15 },
  { id: 'elite', text: 'Kill 2 named foes in one expedition.', gold: 80, kn: 25, n: 2 },
  { id: 'tablet', text: 'Bring home a rune tablet.', gold: 50, kn: 15 },
  { id: 'survive', text: 'Break 4 restless graves in one expedition.', gold: 90, kn: 25, n: 4 },
];
export const CONTRACT_CUT = .1;

// What the guild's factor says. The guild is openly a business that profits from you.
export const FACTOR = [
  'Welcome back. Your account is open, your debts are noted, and your corpse is insured. Mostly.',
  'The guild does not do charity. The guild does do loans, at very reasonable rates.',
  'Every death is a lesson, and every lesson is billed.',
  'Recall if you like. We will be keeping three quarters of whatever you carry.',
  'Do not mistake the rewind for kindness. It is a service, and services are paid for.',
  'Our ledgers tell us you are worth more alive. For now.',
];
export const LOAN = { amount: [100, 200, 300], rate: .5 };
