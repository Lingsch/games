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
// Blood and Star are found by a discovery, then the guild researches them with knowledge.
export const RESEARCH = { blood: 150, star: 200 };

// p = attack (the selected one fires while you aim; swap between them), d = defensive (a button with a cooldown)
// r3 and r5 are what ranks 3 and 5 add. Damage grows 25% per rank, and so does nothing else: mana cost grows 15% per rank.
// A full bar (100) holds about 8 Firebolts; it refills in about 20 seconds.
export const SPELLS = {
  firebolt: { rune: 'flame', type: 'p', name: 'Firebolt', icon: 'fireball', cd: .42, mana: 12.5, dmg: 12, desc: 'A bolt of fire that sets foes burning.', r3: 'Burns hotter.', r5: 'Bursts on impact.' },
  ember: { rune: 'flame', type: 'p', name: 'Ember Spray', icon: 'three-burning-balls', cd: .8, mana: 14, dmg: 7, desc: 'A short fan of embers.', r3: 'Two more embers.', r5: 'Embers set foes burning.' },
  galeblade: { rune: 'wind', type: 'p', name: 'Gale Blade', icon: 'wind-slap', cd: .6, mana: 13, dmg: 10, desc: 'A blade of wind that cuts through two foes and pushes them back.', r3: 'Cuts through one more.', r5: 'Twice as wide.' },
  shard: { rune: 'stone', type: 'p', name: 'Shard Toss', icon: 'stone-spear', cd: 1.0, mana: 18, dmg: 28, desc: 'A heavy shard that stuns what it hits.', r3: 'Stuns longer.', r5: 'Splits into three on impact.' },
  firering: { rune: 'flame', type: 'd', name: 'Fire Ring', icon: 'fire-ring', cd: 8, dmg: 22, desc: 'A ring of fire bursts out around you and throws foes back.', r3: 'Wider ring.', r5: 'Leaves the ground burning.' },
  guststep: { rune: 'wind', type: 'd', name: 'Gust Step', icon: 'ab-ember-step', cd: 5, desc: 'Dash where you are moving. Nothing touches you mid-dash.', r3: 'One second faster.', r5: 'Knocks foes back where you land.' },
  windward: { rune: 'wind', type: 'd', name: 'Wind Ward', icon: 'ab-breeze', cd: 14, desc: 'Winds turn aside the next 3 hits for 6 seconds.', r3: 'One more hit.', r5: 'Turned bolts fly back.' },
  flamewall: { rune: 'flame', type: 'd', name: 'Flame Wall', icon: 'fire-wave', cd: 10, dmg: 8, desc: 'A wall of fire where you aim. Burns whatever crosses it.', r3: 'Lasts longer.', r5: 'Wider wall.' },
  stoneskin: { rune: 'stone', type: 'd', name: 'Stoneskin', icon: 'ab-bond-of-stone', cd: 16, desc: 'Take half damage for 5 seconds and mend a little.', r3: 'Lasts longer.', r5: 'Melee attackers are hurt.' },
  // ---- added overnight 2026-12-04
  meteor: { rune: 'flame', type: 'p', name: 'Meteor', icon: 'burning-meteor', cd: 1.4, mana: 21, dmg: 40, desc: 'Calls a burning rock down where you aim. It lands a moment later.', r3: 'Wider impact.', r5: 'Leaves the ground burning.' },
  squall: { rune: 'wind', type: 'p', name: 'Squall', icon: 'windy-stripes', cd: .7, mana: 12.5, dmg: 5, desc: 'A burst of five small gusts that nudge foes back.', r3: 'Gusts pass through one more foe.', r5: 'Seven gusts a burst.' },
  boulder: { rune: 'stone', type: 'p', name: 'Boulder', icon: 'rock', cd: 1.3, mana: 18, dmg: 22, desc: 'A slow rolling boulder that crushes everything in its path.', r3: 'A bigger boulder.', r5: 'Breaks into four shards at the end.' },
  leech: { rune: 'blood', type: 'p', name: 'Leech Bolt', icon: 'bleeding-heart', cd: .5, mana: 12.5, dmg: 14, desc: 'A bolt of stolen blood. Heals you for part of the damage it deals.', r3: 'Heals more.', r5: 'Passes through a foe.' },
  hemorrhage: { rune: 'blood', type: 'p', name: 'Hemorrhage', icon: 'bleeding-wound', cd: .9, mana: 14, dmg: 6, desc: 'A spray of blood darts that leave foes bleeding.', r3: 'Two more darts.', r5: 'Deeper bleeding.' },
  starshard: { rune: 'star', type: 'p', name: 'Star Shards', icon: 'star-swirl', cd: .7, mana: 13, dmg: 7, desc: 'Three shards of starlight that find their own targets.', r3: 'One more shard.', r5: 'Two more shards.' },
  lance: { rune: 'star', type: 'p', name: 'Lance of Stars', icon: 'sun-spear', cd: 1.1, mana: 18, dmg: 22, desc: 'A fast spear of light that passes through every foe in a line.', r3: 'A wider lance.', r5: 'Two lances.' },
  cyclone: { rune: 'wind', type: 'd', name: 'Cyclone', icon: 'ab-cyclone', cd: 12, dmg: 9, desc: 'Three blades of wind circle you for 6 seconds, cutting and pushing foes away.', r3: 'Four blades.', r5: 'Lasts 9 seconds.' },
  quake: { rune: 'stone', type: 'd', name: 'Quake', icon: 'earth-crack', cd: 11, dmg: 18, desc: 'The ground heaves around you, stunning everything nearby.', r3: 'Wider quake.', r5: 'Stuns longer.' },
  bloodpact: { rune: 'blood', type: 'd', name: 'Blood Pact', icon: 'blood', cd: 10, desc: 'Pay 15% of your health to refill 60 mana.', r3: 'Refills 80 mana.', r5: 'Also +30% damage for 4 seconds.' },
  crimson: { rune: 'blood', type: 'd', name: 'Crimson Veil', icon: 'heart-wings', cd: 18, desc: 'Heal 25% of your health over 5 seconds.', r3: 'Heals 35%.', r5: 'Foes that touch you bleed.' },
  gravity: { rune: 'star', type: 'd', name: 'Gravity Well', icon: 'vortex', dmg: 6, cd: 12, desc: 'Opens a well where you aim that drags foes in for 3 seconds.', r3: 'A stronger pull.', r5: 'Collapses in a burst at the end.' },
  timeslip: { rune: 'star', type: 'd', name: 'Time Slip', icon: 'sands-of-time', cd: 16, desc: 'Everything near you moves at less than half speed for 4 seconds, bolts included.', r3: 'Lasts 6 seconds.', r5: 'A much wider reach.' },
};
// Two spells become one. The combination takes one slot and keeps improving as its parts rank up.
export const COMBOS = {
  crescent: { name: 'Wildfire Crescent', parts: ['firebolt', 'galeblade'], type: 'p', icon: 'fire-silhouette', rune: 'flame', runes: ['flame', 'wind'], cd: .6, mana: 20, desc: 'A burning crescent that cuts through every foe in its path.' },
  firestorm: { name: 'Firestorm', parts: ['ember', 'galeblade'], type: 'p', icon: 'ab-firestorm', rune: 'flame', runes: ['flame', 'wind'], cd: 1.0, mana: 25, desc: 'Embers caught in a whirlwind, spiralling out around you.' },
  blazingdash: { name: 'Blazing Dash', parts: ['firering', 'guststep'], type: 'd', icon: 'flamethrower', rune: 'flame', runes: ['flame', 'wind'], cd: 6, desc: 'Dash through fire. Leaves a burning trail and bursts where you land.' },
  magmashard: { name: 'Magma Shard', parts: ['shard', 'firebolt'], type: 'p', icon: 'ab-magma-pool', rune: 'stone', runes: ['stone', 'flame'], cd: .8, mana: 19, desc: 'A molten shard that stuns, burns and bursts.' },
  sandstorm: { name: 'Sandstorm', parts: ['boulder', 'squall'], type: 'p', icon: 'tornado', rune: 'wind', runes: ['stone', 'wind'], cd: 1.4, mana: 23, desc: 'A slow storm of stone and wind that grinds everything it passes over.' },
  boilingblood: { name: 'Boiling Blood', parts: ['leech', 'firebolt'], type: 'p', icon: 'ab-blood-boil', rune: 'blood', runes: ['blood', 'flame'], cd: .5, mana: 15, desc: 'A burning bolt of blood that heals you and bursts.' },
  starfall: { name: 'Starfall', parts: ['starshard', 'meteor'], type: 'p', icon: 'ab-rain-of-stars', rune: 'star', runes: ['star', 'flame'], cd: 1.6, mana: 25, desc: 'Five falling stars rain down around where you aim.' },
  starwind: { name: 'Starwind', parts: ['lance', 'galeblade'], type: 'p', icon: 'ab-starfall-volley', rune: 'star', runes: ['star', 'wind'], cd: 1.0, mana: 22, desc: 'A wide wave of starlight that passes through everything and throws foes back.' },
  bloodlance: { name: 'Heartseeker', parts: ['lance', 'leech'], type: 'p', icon: 'ab-bound-to-the-stars', rune: 'blood', runes: ['blood', 'star'], cd: 1.0, mana: 21, desc: 'A lance of blood and light that pierces every foe and heals you for each one.' },
  earthsplitter: { name: 'Earthsplitter', parts: ['quake', 'guststep'], type: 'd', icon: 'hammer-drop', rune: 'stone', runes: ['stone', 'wind'], cd: 8, desc: 'Dash, then bring the ground down where you land.' },
  collapse: { name: 'Collapsing Star', parts: ['gravity', 'firering'], type: 'd', icon: 'ab-holy-nova', rune: 'star', runes: ['star', 'flame'], cd: 12, desc: 'Drag foes into a well, then burst it in fire.' },
  bloodstorm: { name: 'Red Tempest', parts: ['crimson', 'cyclone'], type: 'd', icon: 'ab-cyclone-strike', rune: 'blood', runes: ['blood', 'wind'], cd: 14, desc: 'Blades of blood circle you, healing you a little with every cut.' },
};

// Level-up upgrades. max = how many times it can be taken. need = a rune the build must hold.
export const UPGRADES = {
  focus: { name: 'Focus', icon: 'concentration-orb', max: 5, desc: '+15% spell damage.' },
  kindling: { name: 'Kindling', icon: 'campfire', max: 3, need: 'flame', desc: '+25% Flame damage.' },
  tailwind: { name: 'Tailwind', icon: 'windy-stripes', max: 3, need: 'wind', desc: '+25% Wind damage.' },
  bedrock: { name: 'Bedrock', icon: 'stone-sphere', max: 3, need: 'stone', desc: '+25% Stone damage.' },
  sanguine: { name: 'Sanguine', icon: 'heart-drop', max: 3, need: 'blood', desc: '+25% Blood damage.' },
  astral: { name: 'Astral', icon: 'round-star', max: 3, need: 'star', desc: '+25% Star damage.' },
  thirst: { name: 'Thirst', icon: 'vampire-dracula', max: 2, need: 'blood', desc: 'Every kill heals 1 health.' },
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
  blood: ['% Blood damage', 10, 22, null],
  star: ['% Star damage', 10, 22, null],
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
  weapon: ['Ashwood Wand', 'Bog-Oak Staff', 'Barrow Rod', 'Reedwhistle Wand', 'Iron-Shod Staff', 'Charred Staff', 'Cinder Rod', 'Thornwood Wand'],
  offhand: ['Cracked Orb', 'Tide Tome', 'Grave Lantern', 'Rune Ledger', 'Mudglass Orb', 'Smoke Censer', 'Ember Orb', 'Ash Primer'],
  robe: ['Fen Robe', 'Moss-Hemmed Robe', 'Ledger Robe', 'Tarred Coat', 'Gravecloth Robe', 'Singed Robe', 'Sootcloth Mantle', 'Bark Robe'],
  ring1: ['Copper Band', 'Bone Ring', 'Reed Ring', 'Signet', 'Drowned Band', 'Coal Ring', 'Ember Band', 'Thorn Loop'],
  amulet: ['Shell Charm', 'Rune Pendant', 'Tooth Necklace', 'Coin Amulet', 'Barrow Torc', 'Ash Locket', 'Cinder Charm', 'Antler Pendant'],
  shoes: ['Bog Boots', 'Wading Shoes', 'Soft Slippers', 'Hobnail Boots', 'Reed Sandals', 'Ashwalkers', 'Charred Boots', 'Fireproof Clogs'],
};
BASES.ring2 = BASES.ring1;
// Legendaries: random stats like everything else, plus their own effect.
export const UNIQUES = [
  { id: 'lantern', slot: 'offhand', name: "The Reeve's Lantern", fx: 'Fire Ring recovers 40% faster and burns longer.' },
  { id: 'whistle', slot: 'weapon', name: 'Wickwhistle', fx: 'Gale Blades fly in pairs.' },
  { id: 'bogiron', slot: 'ring1', name: 'Bog-Iron Band', fx: 'Projectiles pass through two more foes, but fly slower.' },
  { id: 'ledger', slot: 'amulet', name: 'Collector\'s Ledger', fx: 'Foes drop 50% more gold. The guild loves you.' },
  { id: 'emberheart', slot: 'amulet', name: 'Emberheart', fx: 'Foes killed by Flame burst for 15 damage around them.' },
  { id: 'hourglass', slot: 'offhand', name: 'Hourglass of the Reeve', fx: 'Defensive spells recover 25% faster, but 15 less max mana.' },
  { id: 'bloodglass', slot: 'ring1', name: 'Bloodglass Ring', fx: 'Heal for 2% of the damage you deal.' },
  { id: 'galeweave', slot: 'shoes', name: 'Galeweave Slippers', fx: '+15% move speed, and dashes go half again as far.' },
  { id: 'stonecutter', slot: 'weapon', name: "Stonecutter's Rod", fx: 'Stuns last 50% longer.' },
  { id: 'starborn', slot: 'robe', name: 'Starborn Robe', fx: 'Every 8th attack costs no mana.' },
  { id: 'pauper', slot: 'ring1', name: "Pauper's Charm", fx: '+30% damage while you carry under 20 gold.' },
  { id: 'wellspring', slot: 'offhand', name: 'Wellspring Orb', fx: '+50% mana regeneration, but 20 less max mana.' },
  { id: 'twintongue', slot: 'weapon', name: 'Twin-Tongued Wand', fx: 'Attacks also fire a copy behind you at half damage.' },
  { id: 'cinderstep', slot: 'shoes', name: 'Cinderstep Boots', fx: 'You leave burning footprints while you move.' },
  { id: 'thornmail', slot: 'robe', name: 'Thornmail Robe', fx: 'Melee attackers take 15 damage.' },
  { id: 'fool', slot: 'amulet', name: "Fool's Amulet", fx: '+40% damage, but you take 25% more damage.' },
];
export const SETS = {
  barrowmoor: { name: 'Barrowmoor Regalia', slots: ['robe', 'shoes', 'amulet'], two: '+15% max health', three: 'Kills mend 1 health', pre: 'Barrowmoor' },
  cinderborn: { name: 'Cinderborn Vestments', slots: ['robe', 'weapon', 'ring1'], two: '+20% Flame damage', three: 'Flame kills restore 2 mana', pre: 'Cinderborn' },
  stormcaller: { name: "Stormcaller's Kit", slots: ['offhand', 'shoes', 'ring1'], two: '+15% cast speed', three: 'Projectiles pass through one more foe; defensive spells 10% faster', pre: 'Stormcaller' },
  starreader: { name: "Star-Reader's Regalia", slots: ['amulet', 'offhand', 'robe'], two: '+25 max mana', three: '+20% mana regeneration and attacks cost 10% less', pre: 'Star-Reader' },
};
export const FAMILIARS = {
  wisp: { name: 'Marsh Wisp', desc: 'Zaps the nearest foe.', col: '#c8ffb0' },
  sprite: { name: 'Ember Sprite', desc: 'Throws small flames that burn.', col: '#ffb347' },
  tide: { name: 'Tide Spirit', desc: 'Throws water that slows foes.', col: '#7ad8ff' },
  storm: { name: 'Stormlet', desc: 'Lightning that jumps between three foes.', col: '#e8f0ff' },
  sapling: { name: 'Grave Sapling', desc: 'Mends you a little every few seconds.', col: '#9be36b' },
  pebble: { name: 'Pebble Golem', desc: 'Throws stones that stun.', col: '#c8a06a' },
};
// Potions: bought at the guild, three slots, used in the field. They count toward the fee like anything else you carry.
export const POTIONS = { hp: { name: 'Health Potion', icon: 'health-potion', price: 25, desc: 'Heals 40% of your health.' }, mp: { name: 'Mana Potion', icon: 'potion-ball', price: 20, desc: 'Restores 60 mana.' } };
export const POTION_SLOTS = 3;

// ---- foes. gold: [min, max] coins on average (fractions are a chance of one more). Tuned so a shallow full clear gives about 75 gold.
// model: the MMO creature or enemy it is drawn as. anim: how it moves.
export const FOES = {
  rat: { name: 'Bog Rat', model: 'Plague Rat', anim: 'boar', hp: 10, spd: 4.6, dmg: 7, r: .42, xp: 1, gold: [0, .08] , gib: '#6a5a4a' },
  bones: { name: 'Restless Bones', model: 'Restless Bones', anim: 'person', hp: 24, spd: 2.9, dmg: 12, r: .45, xp: 2, gold: [0, .12] , gib: '#e6dcc2' },
  drowned: { name: 'Night-Tide Drowned', model: 'Night-Tide Drowned', anim: 'person', hp: 46, spd: 2.4, dmg: 19, r: .5, xp: 3, gold: [0, .2] , gib: '#5a7a6a' },
  wight: { name: 'Tide Wight', model: 'Tide Wight', anim: 'wraithlike', hp: 28, spd: 2.2, dmg: 14, r: .45, xp: 3, gold: [0, .2], ranged: 1 , gib: '#9affe0' },
  mother: { name: 'Old Bog-Mother', model: 'Old Bog-Mother', anim: 'person', hp: 320, spd: 1.9, dmg: 16, r: .6, xp: 25, gold: [4, 8], named: 1, caster: 1, scale: 1.15 },
  beast: { name: 'The Bog-Beast', model: 'The Bog-Beast', anim: 'person', hp: 460, spd: 2.5, dmg: 30, r: .9, xp: 30, gold: [5, 9], named: 1, charger: 1 },
  grave: { name: 'Restless Grave', model: null, anim: 'prop', hp: 110, spd: 0, dmg: 0, r: .9, xp: 6, gold: [.5, 1.5], spawner: 1 },
  boss: { name: 'The Barrow-Reeve', model: 'The Barrow-King', anim: 'person', hp: 2200, spd: 2.5, dmg: 26, r: 1.0, xp: 120, gold: [15, 25], boss: 1, scale: 1.55, kit: 'reeve' },
  // Duhrmarrow, deeper floors
  ghoul: { name: 'Fen Ghoul', model: 'Fen Ghoul', anim: 'person', hp: 30, spd: 3.6, dmg: 11, r: .45, xp: 2, gold: [0, .12] , gib: '#6a7a5a' },
  moth: { name: 'Gravemoth', model: 'Gravemoth', anim: 'wasp', hp: 14, spd: 4.2, dmg: 8, r: .4, xp: 1, gold: [0, .06], flyer: 1, scale: .8 , gib: '#c8c0a8' },
  bogwight: { name: 'Bogwight', model: 'Bogwight', anim: 'wraithlike', hp: 34, spd: 2.0, dmg: 12, r: .45, xp: 3, gold: [0, .2], ranged: 1, slows: 1 },
  gaoler: { name: 'The Drowned Gaoler', model: 'The Drowned Gaoler', anim: 'person', hp: 520, spd: 2.2, dmg: 24, r: .8, xp: 35, gold: [5, 9], named: 1, slammer: 1, scale: 1.25 },
  // Brannoch
  wolf: { name: 'Ashwood Wolf', model: 'Ashwood Wolf', anim: 'wolf', hp: 16, spd: 5.0, dmg: 9, r: .5, xp: 1, gold: [0, .08], pair: 1 , gib: '#3a3430' },
  hound: { name: 'Emberhound', model: 'Emberhound', anim: 'wolf', hp: 30, spd: 4.2, dmg: 12, r: .55, xp: 2, gold: [0, .12], ignites: 1 , gib: '#ff7a2a' },
  ashwraith: { name: 'Ashwraith', model: 'Ashwraith', anim: 'wraithlike', hp: 32, spd: 2.2, dmg: 15, r: .45, xp: 3, gold: [0, .2], ranged: 1, firebolt: 1 , gib: '#5a5654' },
  troll: { name: 'Ashen Troll', model: 'Ashen Troll', anim: 'person', hp: 95, spd: 2.0, dmg: 26, r: .7, xp: 5, gold: [0, .4], scale: 1.1 , gib: '#5a5654' },
  cinderwing: { name: 'Cinderwing', model: 'Cinderwing', anim: 'harpy', hp: 22, spd: 3.6, dmg: 12, r: .5, xp: 2, gold: [0, .12], flyer: 1, diver: 1 },
  thornling: { name: 'Thornling', model: 'Thornling', anim: 'spider', hp: 8, spd: 4.8, dmg: 6, r: .4, xp: 1, gold: [0, .04], swarm: 1, scale: .7 , gib: '#5a6a3a' },
  cmother: { name: 'Mother Cinder', model: 'Mother Cinder', anim: 'person', hp: 420, spd: 1.9, dmg: 20, r: .6, xp: 35, gold: [6, 10], named: 1, caster: 1, summons: 'wolf', scale: 1.15 },
  giant: { name: 'Fire-Mad Giant', model: 'Fire-Mad Giant', anim: 'giant16', hp: 620, spd: 2.3, dmg: 34, r: 1.1, xp: 40, gold: [6, 11], named: 1, charger: 1, scale: .34 },
  ashmother: { name: 'The Ash-Mother', model: 'The Ash-Mother', anim: 'salamander16', hp: 540, spd: 2.4, dmg: 22, r: 1.0, xp: 40, gold: [6, 11], named: 1, breather: 1, scale: 1.1 },
  nest: { name: 'Smouldering Nest', model: null, anim: 'prop', hp: 130, spd: 0, dmg: 0, r: .9, xp: 7, gold: [.5, 1.5], spawner: 1 },
  // Glasmuir
  glassmite: { name: 'Glassmite', model: 'Glassmite', anim: 'spider', hp: 9, spd: 5.0, dmg: 6, r: .35, xp: 1, gold: [0, .04], scale: 1.0, gib: '#9ae8f0' },
  gspider: { name: 'Glass Spider', model: 'Glass Spider', anim: 'spider', hp: 34, spd: 3.8, dmg: 14, r: .55, xp: 2, gold: [0, .12], scale: .8, gib: '#9ae8f0' },
  shardwing: { name: 'Shardwing', model: 'Shardwing', anim: 'wasp', hp: 20, spd: 4.4, dmg: 10, r: .45, xp: 2, gold: [0, .1], flyer: 1, diver: 1, gib: '#c8f4ff' },
  lenswraith: { name: 'Lens-Wraith', model: 'Lens-Wraith', anim: 'wraithlike', hp: 36, spd: 2.2, dmg: 16, r: .45, xp: 3, gold: [0, .2], ranged: 1, fastbolt: 1, gib: '#fff4c8' },
  mirrorwright: { name: 'Mirrorwright', model: 'Covenant Mirrorwright', anim: 'person', hp: 44, spd: 2.4, dmg: 14, r: .45, xp: 3, gold: [0, .2], ranged: 1, blinker: 1 },
  cgolem: { name: 'Crystal Golem', model: 'Crystal Golem', anim: 'golempet', hp: 140, spd: 1.9, dmg: 32, r: .8, xp: 6, gold: [0, .5], scale: .9, gib: '#9ae8f0' },
  maiden: { name: 'The Glass Maiden', model: 'The Glass Maiden', anim: 'person', hp: 560, spd: 2.0, dmg: 22, r: .6, xp: 45, gold: [7, 12], named: 1, caster: 1, summons: 'glassmite', scale: 1.15 },
  pgolem: { name: 'Prism Golem', model: 'Prism Golem', anim: 'golempet', hp: 760, spd: 2.0, dmg: 38, r: 1.0, xp: 50, gold: [8, 13], named: 1, slammer: 1, scale: 1.2, gib: '#e8dcff' },
  shardbeast: { name: 'The Shard-Beast', model: 'The Shard-Beast', anim: 'boarbig', hp: 680, spd: 2.6, dmg: 36, r: 1.0, xp: 50, gold: [8, 13], named: 1, charger: 1, scale: 1.0, gib: '#9ae8f0' },
  spire: { name: 'Shard Spire', model: null, anim: 'prop', hp: 150, spd: 0, dmg: 0, r: .9, xp: 8, gold: [.5, 1.5], spawner: 1 },
  wyrm: { name: 'The Prism Wyrm', model: null, anim: 'prop', hp: 1600, spd: 6, dmg: 24, r: 1.0, xp: 120, gold: [14, 22], boss: 1, mini: 1, kit: 'wyrm', gib: '#9ae8f0' },
  colossus: { name: 'The Glass Colossus', model: 'Crystal Golem', anim: 'golempet', hp: 4600, spd: 2.2, dmg: 36, r: 1.6, xp: 240, gold: [30, 45], boss: 1, scale: 2.4, kit: 'colossus', gib: '#9ae8f0' },
  // Vhalkenn
  sram: { name: 'Stormhorn Ram', model: 'Stormhorn Ram', anim: 'wolf', hp: 42, spd: 4.4, dmg: 16, r: .55, xp: 3, gold: [0, .14], pair: 1, gib: '#b8b4a8' },
  crow: { name: 'Stormcrow', model: 'Stormcrow', anim: 'wasp', hp: 14, spd: 5.2, dmg: 9, r: .38, xp: 1, gold: [0, .05], flyer: 1, swarm: 1, scale: .8, gib: '#14141a' },
  gharpy: { name: 'Gale Harpy', model: 'Gale Harpy', anim: 'harpy', hp: 40, spd: 3.9, dmg: 16, r: .5, xp: 3, gold: [0, .16], flyer: 1, diver: 1, gib: '#4a5560' },
  thunderling: { name: 'Thunderling', model: 'Thunderling', anim: 'wraithlike', hp: 36, spd: 2.6, dmg: 19, r: .45, xp: 4, gold: [0, .22], ranged: 1, fastbolt: 1, gib: '#bfe0ff' },
  chanter: { name: 'Wind-Chanter', model: 'Wind-Chanter', anim: 'wraithlike', hp: 52, spd: 2.2, dmg: 17, r: .45, xp: 4, gold: [0, .24], ranged: 1, slows: 1, gib: '#2a3040' },
  rimebound: { name: 'Rime-Bound', model: 'Rime-Bound', anim: 'person', hp: 78, spd: 2.7, dmg: 24, r: .5, xp: 4, gold: [0, .24], gib: '#bfe6f4' },
  cairn: { name: 'Cairn Giant', model: 'Cairn Giant', anim: 'golempet', hp: 210, spd: 1.9, dmg: 38, r: .85, xp: 8, gold: [0, .6], scale: .72, gib: '#5a5e66' },
  thunderram: { name: 'Old Thunder-Ram', model: 'Old Thunder-Ram', anim: 'wolf', hp: 900, spd: 3.0, dmg: 42, r: 1.0, xp: 60, gold: [9, 15], named: 1, charger: 1, scale: 1.9, gib: '#6a6e78' },
  bellringer: { name: 'The Bellringer', model: 'The Bellringer', anim: 'wraithlike', hp: 760, spd: 2.0, dmg: 26, r: .65, xp: 60, gold: [9, 15], named: 1, caster: 1, summons: 'crow', scale: 1.3 },
  rimegiant: { name: 'The Rime Giant', model: 'The Rime Giant', anim: 'golempet', hp: 1050, spd: 2.0, dmg: 44, r: 1.1, xp: 65, gold: [10, 16], named: 1, slammer: 1, scale: 1.0, gib: '#bfe6f4' },
  eyrie: { name: 'Storm Eyrie', model: null, anim: 'prop', hp: 180, spd: 0, dmg: 0, r: .9, xp: 9, gold: [.5, 1.5], spawner: 1 },
  choir: { name: 'The Wind-Choir', model: 'The Wind-Choir', anim: 'wraithlike', hp: 6400, spd: 2.6, dmg: 40, r: 1.5, xp: 320, gold: [40, 60], boss: 1, scale: 1.25, kit: 'choir', gib: '#bfe0ff' },
  // Teskaroth
  leaf: { name: 'Whisperleaf', model: 'Whisperleaf', anim: 'wasp', hp: 18, spd: 5.4, dmg: 11, r: .38, xp: 2, gold: [0, .06], flyer: 1, swarm: 1, gib: '#d8cca8' },
  inkling: { name: 'Inkling', model: 'Inkling', anim: 'spider', hp: 24, spd: 4.6, dmg: 12, r: .4, xp: 2, gold: [0, .08], swarm: 1, gib: '#0c0a14' },
  ghound: { name: 'Glyph-Hound', model: 'Glyph-Hound', anim: 'wolf', hp: 64, spd: 4.6, dmg: 21, r: .55, xp: 4, gold: [0, .2], pair: 1, gib: '#a89878' },
  scribe: { name: 'Rune-Scribe', model: 'Rune-Scribe', anim: 'wraithlike', hp: 62, spd: 2.4, dmg: 22, r: .45, xp: 5, gold: [0, .3], ranged: 1, blinker: 1, gib: '#5a4a6a' },
  tome: { name: 'Bound Tome', model: 'Bound Tome', anim: 'harpy', hp: 58, spd: 3.8, dmg: 22, r: .5, xp: 4, gold: [0, .24], flyer: 1, diver: 1, gib: '#d8cca8' },
  oeye: { name: 'Obelisk Eye', model: 'Obelisk Eye', anim: 'wraithlike', hp: 50, spd: 1.6, dmg: 24, r: .45, xp: 5, gold: [0, .3], ranged: 1, fastbolt: 1, gib: '#b48cff' },
  sentinel: { name: 'Bronze Sentinel', model: 'Bronze Sentinel', anim: 'person', hp: 260, spd: 2.2, dmg: 44, r: .7, xp: 10, gold: [0, .8], scale: 1.0, gib: '#8a6a3a' },
  proofreader: { name: 'The Proofreader', model: 'The Proofreader', anim: 'person', hp: 1500, spd: 2.2, dmg: 54, r: 1.1, xp: 80, gold: [12, 19], named: 1, slammer: 1, scale: 1.6, gib: '#6a6a72' },
  inkmother: { name: 'The Ink-Mother', model: 'The Ink-Mother', anim: 'spider', hp: 1150, spd: 2.0, dmg: 32, r: 1.0, xp: 80, gold: [12, 19], named: 1, caster: 1, summons: 'inkling', scale: 1.3, gib: '#0c0a14' },
  theindex: { name: 'The Index', model: 'The Index', anim: 'wolf', hp: 1300, spd: 3.2, dmg: 50, r: 1.0, xp: 80, gold: [12, 19], named: 1, charger: 1, scale: 1.8, gib: '#5a5460' },
  lectern: { name: 'Open Lectern', model: null, anim: 'prop', hp: 240, spd: 0, dmg: 0, r: .9, xp: 11, gold: [.5, 1.5], spawner: 1 },
  archivist: { name: 'The Last Archivist', model: 'The Last Archivist', anim: 'wraithlike', hp: 9000, spd: 2.2, dmg: 50, r: 1.5, xp: 420, gold: [55, 80], boss: 1, scale: 1.3, kit: 'archivist', gib: '#d8cca8' },
  // Aurmouth
  debtor: { name: 'Hollow Debtor', model: 'Hollow Debtor', anim: 'person', hp: 70, spd: 3.2, dmg: 22, r: .45, xp: 4, gold: [0, .2], gib: '#5a5a5a' },
  coinling: { name: 'Coinling', model: 'Coinling', anim: 'spider', hp: 30, spd: 5.0, dmg: 14, r: .38, xp: 2, gold: [.2, .8], swarm: 1, gib: '#c8a03a' },
  giltmoth: { name: 'Gilt Moth', model: 'Gilt Moth', anim: 'wasp', hp: 34, spd: 5.0, dmg: 16, r: .4, xp: 3, gold: [0, .2], flyer: 1, diver: 1, gib: '#c8a03a' },
  misrew: { name: 'Mis-Rewound', model: 'Mis-Rewound', anim: 'person', hp: 110, spd: 3.8, dmg: 28, r: .5, xp: 5, gold: [0, .3], gib: '#8a9a98' },
  collector: { name: 'Collector', model: 'Collector', anim: 'person', hp: 90, spd: 2.5, dmg: 26, r: .45, xp: 6, gold: [0, .5], ranged: 1, slows: 1, gib: '#1e1a1c' },
  sealwraith: { name: 'Seal-Wraith', model: 'Seal-Wraith', anim: 'wraithlike', hp: 80, spd: 2.4, dmg: 28, r: .45, xp: 6, gold: [0, .4], ranged: 1, fastbolt: 1, gib: '#8a1c2a' },
  keeper: { name: 'Vault Keeper', model: 'Vault Keeper', anim: 'person', hp: 240, spd: 2.5, dmg: 46, r: .55, xp: 9, gold: [0, .8], scale: 1.15, gib: '#b8c4c0' },
  lgolem: { name: 'Ledger-Golem', model: 'Ledger-Golem', anim: 'golempet', hp: 420, spd: 1.9, dmg: 56, r: .9, xp: 14, gold: [.5, 1.5], scale: .75, gib: '#3a2616' },
  bailiff: { name: 'The Bailiff', model: 'The Bailiff', anim: 'person', hp: 1700, spd: 2.2, dmg: 40, r: .7, xp: 100, gold: [16, 24], named: 1, caster: 1, summons: 'coinling', scale: 1.35 },
  auditor: { name: 'The Auditor', model: 'The Auditor', anim: 'golempet', hp: 2300, spd: 2.0, dmg: 66, r: 1.2, xp: 110, gold: [18, 26], named: 1, slammer: 1, scale: 1.1 },
  firstdebtor: { name: 'First Debtor', model: 'First Debtor', anim: 'person', hp: 1900, spd: 3.2, dmg: 60, r: .9, xp: 100, gold: [16, 24], named: 1, charger: 1, scale: 1.6 },
  mark: { name: 'Rewind Mark', model: null, anim: 'prop', hp: 320, spd: 0, dmg: 0, r: .9, xp: 13, gold: [.5, 1.5], spawner: 1 },
  founder: { name: 'The Founder', model: 'The Founder', anim: 'wraithlike', hp: 7000, spd: 0, dmg: 58, r: 1.6, xp: 600, gold: [120, 160], boss: 1, scale: 1.15, kit: 'founder', gib: '#c8a03a' },
  stag: { name: 'The Cinder Stag', model: 'The Hollow Stag', anim: 'wolf', hp: 3200, spd: 3.0, dmg: 30, r: 1.2, xp: 180, gold: [22, 34], boss: 1, scale: 1.8, kit: 'stag' },
};
export const ELITE_AFFIX = {
  swift: { name: 'Swift', col: '#8fe8d8' },
  burning: { name: 'Burning', col: '#ff7a2a' },
  shielded: { name: 'Shielded', col: '#c9d2e0' },
  vengeful: { name: 'Vengeful', col: '#b9a6ff' },
};

// ---- the regions. mix: the foes of each floor, with weights. Each region is one floor longer than the last.
export const REGIONS = {
  duhrmarrow: {
    name: 'Duhrmarrow', blurb: 'Drowned burial mounds. The dead do not stay down here.', floors: 3, style: 'marsh', next: 'brannoch',
    mix: [[['rat', 3], ['bones', 4], ['drowned', 1], ['wight', 1]],
      [['rat', 2], ['bones', 3], ['drowned', 2], ['wight', 2], ['ghoul', 2], ['moth', 1]],
      [['bones', 2], ['drowned', 3], ['wight', 2], ['ghoul', 3], ['moth', 2], ['bogwight', 2]]],
    named: ['mother', 'beast', 'gaoler'], boss: 'boss', spawner: 'grave',
    ground: { walk: ['#44503a', '#4a5640'], bog: '#14201c', specks: ['#2e3a28', '#5a6a44', '#3a3428', '#6a7a4a'], water: '#1e3a3a', fog: '#1c2420' },
  },
  brannoch: {
    name: 'Brannoch', blurb: 'A forest that has been burning for a hundred years and has not run out of forest.', floors: 4, style: 'ember', prev: 'duhrmarrow',
    mix: [[['wolf', 4], ['hound', 2], ['thornling', 3], ['ashwraith', 1]],
      [['wolf', 3], ['hound', 3], ['thornling', 2], ['ashwraith', 2], ['cinderwing', 1]],
      [['wolf', 2], ['hound', 3], ['ashwraith', 2], ['cinderwing', 2], ['troll', 1], ['thornling', 2]],
      [['hound', 3], ['ashwraith', 3], ['cinderwing', 2], ['troll', 2], ['thornling', 2]]],
    named: ['cmother', 'giant', 'ashmother'], boss: 'stag', spawner: 'nest', next: 'glasmuir',
    ground: { walk: ['#4a3e36', '#52443a'], bog: '#1a0e0a', specks: ['#2a1e18', '#6a4a30', '#3a2a22', '#ff7a2a'], water: '#5a1a08', fog: '#2a1812', fires: 1 },
  },
  glasmuir: {
    name: 'Glasmuir', blurb: 'A desert the first runewrights fused into glass. Something long and bright moves under the sand.', floors: 5, style: 'steppe', prev: 'brannoch',
    mix: [[['glassmite', 4], ['gspider', 3], ['shardwing', 2], ['lenswraith', 1]],
      [['glassmite', 3], ['gspider', 3], ['shardwing', 2], ['lenswraith', 2], ['mirrorwright', 1]],
      [['glassmite', 3], ['gspider', 2], ['shardwing', 2], ['lenswraith', 2], ['mirrorwright', 2], ['cgolem', 1]],
      [['glassmite', 2], ['gspider', 3], ['shardwing', 2], ['lenswraith', 2], ['mirrorwright', 2], ['cgolem', 1]],
      [['gspider', 3], ['shardwing', 3], ['lenswraith', 3], ['mirrorwright', 2], ['cgolem', 2], ['glassmite', 2]]],
    named: ['maiden', 'pgolem', 'shardbeast'], boss: 'colossus', mid: { floor: 3, boss: 'wyrm' }, spawner: 'spire', desert: 1, next: 'vhalkenn',
    ground: { walk: ['#b89a6a', '#c2a472'], bog: '#2a5a66', specks: ['#d8c08a', '#8ad8e8', '#a08060', '#f0f8ff'], water: '#5ad0e0', fog: '#5a5040', glass: 1 },
  },
  vhalkenn: {
    name: 'Vhalkenn', blurb: 'Storm mountains. The wind up here has been taught to sing, and it has not been taught to stop.', floors: 6, style: 'storm', prev: 'glasmuir', storm: 1,
    mix: [[['sram', 3], ['crow', 4], ['rimebound', 2], ['gharpy', 1]],
      [['sram', 3], ['crow', 3], ['rimebound', 2], ['gharpy', 2], ['thunderling', 1]],
      [['sram', 2], ['crow', 3], ['rimebound', 3], ['gharpy', 2], ['thunderling', 2], ['chanter', 1]],
      [['sram', 2], ['crow', 3], ['rimebound', 2], ['gharpy', 2], ['thunderling', 2], ['chanter', 2], ['cairn', 1]],
      [['crow', 3], ['rimebound', 3], ['gharpy', 3], ['thunderling', 2], ['chanter', 2], ['cairn', 1]],
      [['crow', 2], ['rimebound', 3], ['gharpy', 3], ['thunderling', 3], ['chanter', 3], ['cairn', 2]]],
    named: ['thunderram', 'bellringer', 'rimegiant'], boss: 'choir', spawner: 'eyrie', next: 'teskaroth',
    ground: { walk: ['#565a62', '#5e626a'], bog: '#8e98a8', specks: ['#3a3e46', '#c8d0da', '#4a4e56', '#7a8088'], water: '#10141e', fog: '#1a1e28', snow: 1 },
  },
  teskaroth: {
    name: 'Teskaroth', blurb: 'The ruins of the first runewrights. Everything they wrote is still being carried out.', floors: 7, style: 'ruin', prev: 'vhalkenn', wards: 1,
    mix: [[['leaf', 4], ['inkling', 4], ['ghound', 2], ['scribe', 1]],
      [['leaf', 3], ['inkling', 4], ['ghound', 3], ['scribe', 2], ['tome', 1]],
      [['leaf', 3], ['inkling', 3], ['ghound', 3], ['scribe', 2], ['tome', 2], ['oeye', 1]],
      [['leaf', 3], ['inkling', 3], ['ghound', 2], ['scribe', 2], ['tome', 2], ['oeye', 2], ['sentinel', 1]],
      [['leaf', 2], ['inkling', 3], ['ghound', 3], ['scribe', 3], ['tome', 2], ['oeye', 2], ['sentinel', 1]],
      [['inkling', 3], ['ghound', 3], ['scribe', 3], ['tome', 3], ['oeye', 2], ['sentinel', 2]],
      [['leaf', 2], ['ghound', 3], ['scribe', 3], ['tome', 3], ['oeye', 3], ['sentinel', 2]]],
    named: ['proofreader', 'inkmother', 'theindex'], boss: 'archivist', spawner: 'lectern', next: 'aurmouth',
    ground: { walk: ['#7a6e58', '#857860'], bog: '#2a2436', specks: ['#5a5040', '#a89878', '#4a4034', '#6a5a8a'], water: '#0a0814', fog: '#1c1826', runes: 1 },
  },
  aurmouth: {
    name: 'Aurmouth', blurb: 'Beneath the guild. Every stair you have ever paid for goes down to here.', floors: 8, style: 'vault', prev: 'teskaroth', echoes: 1,
    mix: [[['debtor', 4], ['coinling', 4], ['giltmoth', 2], ['collector', 1]],
      [['debtor', 4], ['coinling', 3], ['giltmoth', 2], ['collector', 2], ['misrew', 1]],
      [['debtor', 3], ['coinling', 3], ['giltmoth', 2], ['collector', 2], ['misrew', 2], ['sealwraith', 1]],
      [['debtor', 3], ['coinling', 3], ['giltmoth', 2], ['collector', 2], ['misrew', 2], ['sealwraith', 2], ['keeper', 1]],
      [['debtor', 3], ['coinling', 2], ['giltmoth', 2], ['collector', 2], ['misrew', 3], ['sealwraith', 2], ['keeper', 1], ['lgolem', 1]],
      [['debtor', 2], ['coinling', 3], ['collector', 3], ['misrew', 3], ['sealwraith', 2], ['keeper', 2], ['lgolem', 1]],
      [['coinling', 3], ['giltmoth', 2], ['collector', 3], ['misrew', 3], ['sealwraith', 3], ['keeper', 2], ['lgolem', 1]],
      [['debtor', 2], ['collector', 3], ['misrew', 3], ['sealwraith', 3], ['keeper', 3], ['lgolem', 2]]],
    named: ['bailiff', 'auditor', 'firstdebtor'], boss: 'founder', spawner: 'mark',
    ground: { walk: ['#3a3a44', '#40404a'], bog: '#16161c', specks: ['#2a2a32', '#6a5420', '#22222a', '#1e5a50'], water: '#04100e', fog: '#0e1414', veins: 1 },
  },
};
export const REGION_ORDER = ['duhrmarrow', 'brannoch', 'glasmuir', 'vhalkenn', 'teskaroth', 'aurmouth'];
// travel cost: tier 1 of the starter region is free (so a broke wizard can always go)
export const travelCost = (region, tier) => region === 'aurmouth' ? Math.round(280 + 150 * Math.pow(tier - 1, 1.6)) : region === 'teskaroth' ? Math.round(200 + 115 * Math.pow(tier - 1, 1.6)) : region === 'vhalkenn' ? Math.round(140 + 85 * Math.pow(tier - 1, 1.6)) : region === 'glasmuir' ? Math.round(90 + 60 * Math.pow(tier - 1, 1.6)) : region === 'brannoch' ? Math.round(50 + 40 * Math.pow(tier - 1, 1.6)) : tier <= 1 ? 0 : Math.round(30 * Math.pow(tier - 1, 1.6));
// FOE_HP and FOE_DMG scale every foe (Rod, 2026-12-03: 5% weaker, 10% more damage)
export const FOE_HP = .95, FOE_DMG = 1.1;
export const TIER = t => ({ hp: FOE_HP * (1 + .65 * (t - 1)), dmg: FOE_DMG * (1 + .35 * (t - 1)), loot: (t - 1) * .5, gold: 1 + .4 * (t - 1) });

// Hired company (Build 4.9): wizards deep enough in debt that the guild rents them out. Each has a rune and a way of fighting.
export const PARTNERS = {
  hesk: { name: 'Hesk the Ashen', rune: 'flame', col: '#ff8a3c', share: .15, blurb: 'Flame. Slow fireballs that burst among them. Owes the guild for eleven deaths.', look: { v2: 1, race: 'human', hood: 0, face: 3, hair: 0, hairStyle: 3, skin: 2, robe: 0, staff: 2 },
    say: { go: '"Stay behind the fire. That is the whole plan."', boss: '"I have died to this one before. Twice."', kill: '"Ash. Good."' } },
  mirelle: { name: 'Mirelle Gant', rune: 'wind', col: '#c8ffb0', share: .15, blurb: 'Wind. Quick arcs that jump from one to the next. Signed for her brother\'s debt as well as her own.', look: { v2: 1, race: 'varr', hood: 0, face: 5, hair: 4, hairStyle: 1, skin: 0, robe: 2, staff: 1 },
    say: { go: '"Keep moving. I will keep them off your back."', boss: '"That one is yours. I will take the small ones."', kill: '"Next."' } },
  borrow: { name: 'Old Borrow', rune: 'stone', col: '#c9a25a', share: .20, blurb: 'Stone. Short, heavy bursts of shard, and he will patch you up when it is quiet. Nobody remembers what he first owed.', look: { v2: 1, race: 'grael', hood: 1, face: 4, hair: 5, hairStyle: 0, skin: 0, robe: 3, staff: 3 },
    say: { go: '"Slow and paid. That is how you get old down here."', boss: '"Mind its feet. They always go for the feet."', kill: '"Hm."' } },
};
export const partnerShare = (id, downs = 0) => Math.min(.5, PARTNERS[id].share + .05 * downs);   // their cut of what you carry home; each rewinding adds five in the hundred
// Horde perks (after Boneyard): bought once with gold, then slotted before a horde run. Two slots to start, two more for sale.
export const PERKS = {
  vigor: { name: 'Thick Blood', text: '+25% health.', cost: 150, st: s => { s.hp *= 1.25; } },
  well: { name: 'Deep Well', text: '+25% mana.', cost: 150, st: s => { s.mana *= 1.25; } },
  edge: { name: 'Whetted Runes', text: '+12% spell damage.', cost: 250, st: s => { s.dmg += 12; } },
  purse: { name: 'Bookmaker\'s Friend', text: '+30% gold found.', cost: 200, st: s => { s.gold += 30; } },
  fleet: { name: 'Light Boots', text: '+10% movement.', cost: 200, st: s => { s.move *= 1.1; } },
  hide: { name: 'Thick Hide', text: 'Take 10% less damage.', cost: 300, st: s => { s.taken *= .9; } },
};
export const PERK_SLOT_COST = [0, 0, 400, 900];
export const TAUNTS = ['"Two to one he does not see wave ten."', '"Do try to die somewhere the crowd can see."', '"The house thanks you for your custom."', '"I have money on the skeletons. Nothing personal."', '"Wave after wave. It is almost as if somebody is paying for them."', '"Lovely form. Dreadful odds."', '"Recall is always open. Seventy-five in the hundred. A bargain."'];
export const FEES = { death: .25, recall: .75, finish: .10 };

// ---- guild knowledge. Hidden: no numbers are shown, unlocks just appear.
export const GUILD_LEVELS = [0, 100, 300, 700, 1300];       // guild XP needed for level 1..5
export const GUILD_UNLOCK = {
  2: { shelving: 1, rerolls: 1, bank: 36, say: 'The guild has learned enough to sell you new services: shelving runes, and one reroll an expedition.' },
  3: { merchant: 1, bans: 1, bank: 48, say: 'The guild\'s merchant has opened, and you may ban one offer an expedition.' },
  4: { bank: 60, say: 'The guild has room for more of your things. For a fee, naturally.' },
};
export const MASTERY = [0, 120, 320, 650, 1100];             // rune XP needed for mastery level 1..5
export const MASTERY_UNLOCK = {
  flame: { 2: { combo: 'firestorm' }, 3: { spell: 'meteor' } },
  wind: { 2: { combo: 'blazingdash' }, 3: { combo: 'sandstorm' }, 4: { combo: 'starwind' } },
  stone: { 2: { combo: 'magmashard' }, 3: { combo: 'earthsplitter' } },
  blood: { 2: { combo: 'boilingblood' }, 3: { combo: 'bloodlance' }, 4: { combo: 'bloodstorm' } },
  star: { 2: { combo: 'starfall' }, 3: { combo: 'collapse' } },
};
// Specific discoveries: a certain thing unlocks a certain thing. Each happens once.
export const DISCOVERIES = {
  flamewall: { say: 'The rewind recorded a flame pushed further than any before. The guild can now offer Flame Wall.', spell: 'flamewall' },
  stone: { say: 'The Barrow-Reeve\'s crown held a rune the guild had never seen. Stone is now known.', rune: 'stone' },
  crescent: { say: 'The guild studied a death where fire rode the wind. Wildfire Crescent can now be formed.', combo: 'crescent' },
  searing: { say: 'Three tablets, read together, tell how wind can carry heat. Searing Gale can now be offered.', up: 'searing' },
  blood: { say: 'The Cinder Stag\'s heart was still beating in the ashes. The guild has found the Blood rune, and can research it.', find: 'blood' },
  star: { say: 'The cold light leaking from the graves is starlight. The guild has found the Star rune, and can research it.', find: 'star' },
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
  { id: 'third', text: 'Reach the third floor of Duhrmarrow.', gold: 80, kn: 20 },
  { id: 'stag', text: 'Slay the Cinder Stag.', gold: 220, kn: 60, need: 'brannoch' },
  { id: 'ash', text: 'Reach the third floor of Brannoch.', gold: 140, kn: 35, need: 'brannoch' },
  { id: 'potionless', text: 'Clear a floor without drinking a potion.', gold: 60, kn: 15 },
  { id: 'wyrm', text: 'Slay the Prism Wyrm.', gold: 260, kn: 60, need: 'glasmuir' },
  { id: 'colossus', text: 'Topple the Glass Colossus.', gold: 360, kn: 90, need: 'glasmuir' },
  { id: 'eyries', text: 'Break 5 storm eyries in one expedition.', gold: 240, kn: 50, n: 5, need: 'vhalkenn' },
  { id: 'peak', text: 'Reach the fourth floor of Vhalkenn.', gold: 280, kn: 60, need: 'vhalkenn' },
  { id: 'choir', text: 'Silence the Wind-Choir.', gold: 480, kn: 120, need: 'vhalkenn' },
  { id: 'lecterns', text: 'Close 6 open lecterns in one expedition.', gold: 320, kn: 65, n: 6, need: 'teskaroth' },
  { id: 'stacks', text: 'Reach the fifth floor of Teskaroth.', gold: 380, kn: 80, need: 'teskaroth' },
  { id: 'archivist', text: 'Retire the Last Archivist.', gold: 640, kn: 160, need: 'teskaroth' },
  { id: 'marks', text: 'Break 6 rewind marks beneath the guild. (This contract was not posted by the guild.)', gold: 420, kn: 90, n: 6, need: 'aurmouth' },
  { id: 'cellar', text: 'Reach the sixth floor of Aurmouth. (Someone has pinned this over the guild\'s seal.)', gold: 500, kn: 100, need: 'aurmouth' },
];
export const CONTRACT_CUT = .1;
// Contracts pay 2.5x what they used to, plus a prize. Clearing them without dying builds the guild's trust (a streak); one death wipes it.
export const CONTRACT_PAY = 2.5;
export const STREAK = [
  { n: 0, name: 'Unproven', k: 1, rar: 1, say: 'The guild does not know you yet.' },
  { n: 3, name: 'Trusted', k: 1.5, rar: 1, say: 'Pay x1.5. Gear prizes rare or better.' },
  { n: 6, name: 'Favoured', k: 2, rar: 2, say: 'Pay x2. Gear prizes epic or better.' },
  { n: 10, name: 'Indispensable', k: 3, rar: 2, extra: 1, say: 'Pay x3. Gear prizes epic or better, and a familiar egg with every contract.' },
];
export const streakTier = n => STREAK.filter(t => n >= t.n).pop();
export const contractSlots = glvl => glvl >= 2 ? 3 : 2;
// the prize a posted contract carries, on top of its gold
export const PRIZES = {
  gear: { name: 'A piece of gear', icon: 'backpack' },
  mastery: { name: 'Rune mastery', icon: 'rune-stone' },
  kn: { name: 'Guild knowledge', icon: 'open-book' },
  egg: { name: 'A familiar egg', icon: 'plain-egg' },
  potions: { name: 'Potions to fill your belt', icon: 'health-potion' },
  waiver: { name: 'Half the guild fee on your next return', icon: 'scales' },
};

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
