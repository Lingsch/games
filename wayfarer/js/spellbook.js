// Wayfarer: the spellbook, Build 13.3 onward. Three new schools (Alteration, Conjuration, Mysticism), every summon
// moved into Conjuration, Mark and Return into Mysticism, and the spells of each school. Called once from the end of
// data.js with the tables it fills in, so it imports nothing (no loops between modules).
// Tiers: 0 Novice, 1 Apprentice (25), 2 Journeyman (50), 3 Expert (75), 4 Master (100). A spell above your rank
// still works, at four times the mana.
// kind: bolt | touch | self | area | target | summon | corpse | wall | gust | unlock | mark | return, and from 13.3:
//   cleanse (self: lifts harmful effects up to a strength) | dispel (target: strips what is on it; unmakes summoned
//   things it can overpower) | intervene (dest: 'temple' | 'guild') | command (cmd: 'beast' | 'undead' | 'person':
//   it fights for you a while) | dismiss (sends your summoned things back) | tend (heals your summoned and raised) |
//   transmute (from, to: one ore into another) | host (raises up to n bodies at once) | mass (puts fx on everyone near
//   you, as a target spell would: calm, fear, frenzy, hold, blind)

export const NEW_SKILLS = {
  alter: { n: 'Alteration', g: 'Magic', d: 'Changing what is already there: skin into bark and iron, weight into nothing, water into a floor, the air into something that holds you up.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Master spells'] },
  conj: { n: 'Conjuration', g: 'Magic', d: 'Calling things that come when called: beasts, spirits, stone, and the dead. The second article of the Fourfold Law allows four.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Master spells'] },
  reck: { n: 'Reckoning', g: 'Magic', d: 'The makers\' own school. It does sums on what is there. Nobody teaches it but the Clerk.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Master spells'] },
  myst: { n: 'Mysticism', g: 'Magic', d: 'Magic that works on magic, and on where you are: sensing, marking, returning, turning spells back, and asking the Four to take you home.', perks: ['Apprentice spells', 'Journeyman spells', 'Expert spells', 'Master spells'] },
};

export const NEW_EFFECTS = {
  levitate: { n: 'Levitate', good: 1, buff: 1 }, flight: { n: 'Flight', good: 1, buff: 1 }, slowfall: { n: 'Slow Fall', good: 1, buff: 1 }, jumpK: { n: 'Jump', good: 1, buff: 1 },
  waterWalk: { n: 'Water Walking', good: 1, buff: 1 }, detLife: { n: 'Detect Life', good: 1, buff: 1 }, detDead: { n: 'Detect the Dead', good: 1, buff: 1 }, detTreasure: { n: 'Detect Treasure', good: 1, buff: 1 },
  reflect: { n: 'Reflect', good: 1, buff: 1 }, absorb: { n: 'Spell Absorption', good: 1, buff: 1 }, resMagic: { n: 'Resist Magic', good: 1, buff: 1 }, resStorm: { n: 'Resist Storm', good: 1, buff: 1 },
  resShadow: { n: 'Resist Shadow', good: 1, buff: 1 }, resPoison: { n: 'Resist Poison', good: 1, buff: 1 }, silence: { n: 'Silence', bad: 1, buff: 1 }, frenzy: { n: 'Frenzy', bad: 1, buff: 1 },
  blind: { n: 'Blind', bad: 1, buff: 1 }, oiled: { n: 'Oiled', bad: 1, buff: 1 }, wet: { n: 'Wet', bad: 1, buff: 1 }, mud: { n: 'Mired', bad: 1, buff: 1 }, sunder: { n: 'Sundered', bad: 1, buff: 1 }, spellK: { n: 'Fortify Magic', good: 1, buff: 1 },
  fortStr: { n: 'Fortify Strength', good: 1, buff: 1 }, fortAgi: { n: 'Fortify Agility', good: 1, buff: 1 }, fortEnd: { n: 'Fortify Endurance', good: 1, buff: 1 }, fortInt: { n: 'Fortify Intelligence', good: 1, buff: 1 },
  fortWil: { n: 'Fortify Willpower', good: 1, buff: 1 }, fortPer: { n: 'Fortify Personality', good: 1, buff: 1 }, fortLuk: { n: 'Fortify Luck', good: 1, buff: 1 },
};

// which old spells change school
export const MOVED = { callwolf: 'conj', bear: 'conj', raiseskel: 'conj', raisedead: 'conj', firespirit: 'conj', golem: 'conj', mark: 'myst', ret: 'myst' };

const c = (r, g, b) => [r, g, b];
const ALT = c(.85, .75, .45), CON = c(.6, .5, 1), MYS = c(.75, .55, 1);
// [id, name, school, tier, cost, kind, extra, words]
const LIST = [
  // ---------------- Alteration ----------------
  ['oakflesh', 'Oakflesh', 'alter', 0, 14, 'self', { fx: [['armor', 12, 90]], col: ALT }, 'Your skin takes on the grain of oak. Blades bite less.'],
  ['featherweight', 'Featherweight', 'alter', 0, 12, 'self', { fx: [['feather', 50, 300]], col: ALT }, 'What you carry weighs less, for a while.'],
  ['leap', 'Leap', 'alter', 0, 10, 'self', { fx: [['jumpK', 60, 30]], col: ALT }, 'Your jumps go higher.'],
  ['softfall', 'Soft Fall', 'alter', 0, 10, 'self', { fx: [['slowfall', 1, 30]], col: ALT }, 'You come down slowly, and land on your feet.'],
  ['burden', 'Burden', 'alter', 0, 14, 'target', { fx: [['slow', 35, 15]], col: ALT }, 'Makes someone heavy. They move as if wading.'],
  ['quickstep', 'Quick Step', 'alter', 0, 12, 'self', { fx: [['swift', 15, 60]], col: ALT }, 'Your legs move faster than they should.'],
  ['gills', 'Gills', 'alter', 0, 12, 'self', { fx: [['waterBr', 1, 120]], col: c(.5, .8, 1) }, 'Breathe under water. It feels wrong, and it works.'],
  ['stoneflesh', 'Stoneflesh', 'alter', 1, 26, 'self', { fx: [['armor', 25, 90]], col: ALT }, 'Skin as hard as river stone.'],
  ['waterwalk', 'Water Walking', 'alter', 1, 22, 'self', { fx: [['waterWalk', 1, 60]], col: c(.5, .8, 1) }, 'Deep water holds you up like a floor.'],
  ['levitate', 'Levitate', 'alter', 1, 34, 'self', { fx: [['levitate', 1, 30]], col: ALT }, 'Rise with jump held, sink with sneak. The ground lets go of you.'],
  ['lighten', 'Lighten Load', 'alter', 1, 24, 'self', { fx: [['feather', 120, 300]], col: ALT }, 'Much of what you carry weighs nothing.'],
  ['sunder', 'Sunder', 'alter', 1, 24, 'target', { fx: [['sunder', 20, 20], ['armor', -20, 20]], col: c(.8, .5, .3) }, 'Weakens the armour and hide of one foe. Blows land deeper.'],
  ['mire', 'Mire', 'alter', 1, 28, 'area', { area: 7, fx: [['slow', 50, 8]], col: c(.55, .45, .3) }, 'The ground around you turns soft. Everyone near you is slowed.'],
  ['ironflesh', 'Ironflesh', 'alter', 2, 42, 'self', { fx: [['armor', 40, 90]], col: ALT }, 'Skin like a plate of iron.'],
  ['greatleap', 'Great Leap', 'alter', 2, 34, 'self', { fx: [['jumpK', 150, 30], ['slowfall', 1, 30]], col: ALT }, 'Jump over a wall, and come down gently.'],
  ['windstep', 'Wind Step', 'alter', 2, 38, 'self', { fx: [['swift', 35, 45], ['jumpK', 40, 45]], col: ALT }, 'Fast on your feet, and light with it.'],
  ['leadlimbs', 'Lead Limbs', 'alter', 2, 40, 'target', { fx: [['slow', 70, 10]], col: ALT }, 'One foe can barely lift its feet.'],
  ['transmute', 'Transmute Ore', 'alter', 2, 45, 'transmute', { from: 'o_iron', to: 'o_silver', col: c(.95, .95, 1) }, 'Turns one piece of iron ore in your pack into silver ore.'],
  ['ebonyflesh', 'Ebonyflesh', 'alter', 3, 70, 'self', { fx: [['armor', 60, 120]], col: c(.4, .35, .3) }, 'Skin as hard as black stone.'],
  ['flight', 'Flight', 'alter', 3, 85, 'self', { fx: [['flight', 1, 45]], col: c(.8, .9, 1) }, 'Fly. Jump held to climb, sneak to drop. When it ends, you fall.'],
  ['unburden', 'Unburden', 'alter', 3, 50, 'self', { fx: [['feather', 300, 600]], col: ALT }, 'Carry a cart\'s worth, for a while.'],
  ['dragonhide', 'Dragonhide', 'alter', 4, 140, 'self', { fx: [['armor', 100, 30]], col: c(.9, .4, .2) }, 'For a short time almost nothing gets through.'],
  ['wingsky', 'Wings of the Sky', 'alter', 4, 160, 'self', { fx: [['flight', 1, 180], ['slowfall', 1, 200]], col: c(.8, .9, 1) }, 'Three minutes in the air, and a gentle landing after.'],
  ['massburden', 'Mass Burden', 'alter', 4, 120, 'area', { area: 12, fx: [['slow', 60, 12]], col: ALT }, 'Everyone near you is weighed down.'],
  // ---------------- Conjuration (every summon is here now) ----------------
  ['callspider', 'Call Spider', 'conj', 0, 20, 'summon', { summon: 'spider', dur: 75, col: CON }, 'A cellar spider answers. It bites, and its bite poisons.'],
  ['callboar', 'Call Boar', 'conj', 0, 24, 'summon', { summon: 'boar', dur: 75, col: CON }, 'A tusker comes and charges what you point it at.'],
  ['callcrab', 'Call Shore Crab', 'conj', 0, 22, 'summon', { summon: 'crab', dur: 75, col: CON }, 'A hard-shelled crab, slow and stubborn.'],
  ['dismiss', 'Dismiss', 'conj', 0, 5, 'dismiss', { col: CON }, 'Sends back everything you have called or raised.'],
  ['raisedrowned', 'Raise the Drowned', 'conj', 1, 38, 'summon', { summon: 'drowned', dur: 80, illegal: 1, col: c(.5, .8, .7) }, 'A drowned body walks out of nowhere and fights for you. Forbidden.'],
  ['raisebow', 'Raise Bowman', 'conj', 1, 42, 'summon', { summon: 'skelarcher', dur: 80, illegal: 1, col: c(.85, .85, .75) }, 'A dead archer, still good with a bow. Forbidden.'],
  ['callsapling', 'Wake Sapling', 'conj', 1, 34, 'summon', { summon: 'sapling', dur: 90, col: c(.4, .8, .3) }, 'A young tree pulls up its roots and stands with you.'],
  ['banish', 'Banish', 'conj', 1, 30, 'bolt', { dmg: 45, el: 'holy', spd: 24, only: 'conjured', col: CON }, 'Hurts what was called or raised: summoned things, spirits and the dead. Little else.'],
  ['commandbeast', 'Command Beast', 'conj', 1, 34, 'command', { cmd: 'beast', dur: 40, col: CON }, 'A beast fights for you a while, then remembers itself.'],
  ['callhound', 'Call Ash Hound', 'conj', 2, 52, 'summon', { summon: 'ashhound', dur: 90, col: c(.6, .5, .5) }, 'A grey hound from the Cinderlands. It hunts in packs; it will hunt with you.'],
  ['callwisp', 'Call Fire Wisp', 'conj', 2, 55, 'summon', { summon: 'firewisp', dur: 90, col: c(1, .6, .2) }, 'A wisp of fire that throws fire.'],
  ['raisewraith', 'Raise Wraith', 'conj', 2, 60, 'summon', { summon: 'wraith', dur: 80, illegal: 1, col: c(.6, .7, .9) }, 'A wraith, bound to you for a while. Forbidden.'],
  ['commanddead', 'Command the Dead', 'conj', 2, 48, 'command', { cmd: 'undead', dur: 45, illegal: 1, col: c(.6, 1, .8) }, 'One of the walking dead turns on its own. Forbidden.'],
  ['tend', 'Tend the Called', 'conj', 2, 30, 'tend', { amt: 60, col: CON }, 'Heals everything you have called or raised, and keeps it here longer.'],
  ['calljaguar', 'Call Stone Jaguar', 'conj', 3, 80, 'summon', { summon: 'stonejaguar', dur: 100, col: c(.7, .7, .6) }, 'A jaguar of carved stone from the Thornwild temples.'],
  ['raisegiant', 'Raise Bone Giant', 'conj', 3, 95, 'summon', { summon: 'bonegiant', dur: 90, illegal: 1, col: c(.9, .9, .8) }, 'A giant\'s bones, standing again. Forbidden.'],
  ['calltree', 'Wake the Old Tree', 'conj', 3, 90, 'summon', { summon: 'walkingtree', dur: 110, col: c(.35, .7, .25) }, 'An old tree walks. It is slow, and it does not stop.'],
  ['calldustbear', 'Call Dust Bear', 'conj', 3, 85, 'summon', { summon: 'dustbear', dur: 100, col: c(.75, .6, .4) }, 'A great bear of the western canyons.'],
  ['commandperson', 'Command Person', 'conj', 3, 70, 'command', { cmd: 'person', dur: 30, col: CON }, 'Someone fights at your side, then wakes as if from a dream. An assault, in law.'],
  ['raisehost', 'Raise the Host', 'conj', 4, 150, 'host', { count: 3, dur: 90, illegal: 1, col: c(.6, 1, .8) }, 'Every body near you gets up, three at most. Forbidden, and seen for miles.'],
  ['wakemountain', 'Wake the Mountain', 'conj', 4, 150, 'summon', { summon: 'golem', dur: 240, lvlK: 1.6, col: c(.7, .65, .55) }, 'A war-golem in its full strength, for four minutes.'],
  // ---------------- Mysticism ----------------
  ['detlife', 'Detect Life', 'myst', 0, 14, 'self', { fx: [['detLife', 45, 60]], col: MYS }, 'You see the living through walls, out to forty-five paces.'],
  ['sensedead', 'Sense the Dead', 'myst', 0, 14, 'self', { fx: [['detDead', 45, 60]], col: MYS }, 'You see the dead, and the spirits, through walls.'],
  ['telekinesis', 'Telekinesis', 'myst', 0, 16, 'self', { fx: [['farhand', 1, 120]], col: MYS }, 'Take, open and use things from four times as far.'],
  ['cleanse', 'Cleanse', 'myst', 0, 14, 'cleanse', { mag: 20, col: MYS }, 'Lifts weak poisons, slows and fears from you.'],
  ['dettreasure', 'Detect Treasure', 'myst', 1, 24, 'self', { fx: [['detTreasure', 40, 60]], col: c(1, .85, .4) }, 'Chests, coin and things worth taking show through walls.'],
  ['absorb', 'Spell Absorption', 'myst', 1, 30, 'self', { fx: [['absorb', 20, 40]], col: MYS }, 'Part of any spell that strikes you becomes your mana.'],
  ['reflect', 'Reflect', 'myst', 1, 30, 'self', { fx: [['reflect', 20, 40]], col: MYS }, 'Part of any spell that strikes you goes back to whoever cast it.'],
  ['templeint', 'Temple Intervention', 'myst', 1, 40, 'intervene', { dest: 'temple', col: c(1, .95, .7) }, 'The Four take you to the door of their temple.'],
  ['guildint', 'Guild Intervention', 'myst', 1, 40, 'intervene', { dest: 'guild', col: MYS }, 'Takes you to the door of the Guild Registrar in Halwick.'],
  ['dispel', 'Dispel', 'myst', 1, 30, 'dispel', { mag: 30, col: MYS }, 'Strips the spells off one foe. Summoned things it overpowers are unmade.'],
  ['willward', 'Will Ward', 'myst', 2, 40, 'self', { fx: [['resMagic', 30, 60]], col: MYS }, 'Magic that strikes you does less.'],
  ['purge', 'Purge', 'myst', 2, 34, 'cleanse', { mag: 60, col: MYS }, 'Lifts most harm laid on you: poison, burning, slows, weakness, fear.'],
  ['silence', 'Silence', 'myst', 2, 44, 'target', { fx: [['silence', 1, 15]], col: MYS }, 'A caster cannot cast for a while.'],
  ['siphon', 'Siphon', 'myst', 2, 30, 'touch', { dmg: 8, el: 'storm', fx: [['drainMp', 6, 6]], leechMp: 24, col: c(.4, .6, 1) }, 'Draws mana out of someone and into you.'],
  ['greatreflect', 'Greater Reflect', 'myst', 3, 65, 'self', { fx: [['reflect', 45, 40]], col: MYS }, 'Nearly half of any spell goes back where it came from.'],
  ['greatabsorb', 'Greater Absorption', 'myst', 3, 65, 'self', { fx: [['absorb', 45, 40]], col: MYS }, 'Nearly half of any spell that strikes you feeds you instead.'],
  ['spiritsight', 'Spirit Sight', 'myst', 3, 55, 'self', { fx: [['detLife', 70, 120], ['detDead', 70, 120], ['detTreasure', 50, 120]], col: MYS }, 'Everything alive, dead or worth having, through walls, for two minutes.'],
  ['sever', 'Sever', 'myst', 3, 60, 'dispel', { mag: 80, dmg: 40, col: MYS }, 'Strips one foe of its spells and hurts it for each one torn off.'],
  ['mirror', 'Mirror of the Four', 'myst', 4, 130, 'self', { fx: [['reflect', 75, 20], ['resMagic', 40, 20]], col: c(1, 1, .85) }, 'For twenty seconds most magic turns back on its caster.'],
  ['unmaking', 'Unmaking', 'myst', 4, 140, 'dispel', { mag: 120, area: 14, col: MYS }, 'Strips every foe near you of its spells and unmakes their summoned things.'],
];

// ---------------- Build 13.4: the eight older schools, each brought to twenty or more ----------------
const FI = c(1, .55, .15), FR = c(.65, .9, 1), ST = c(.8, .8, 1), SH = c(.6, .35, .8), HO = c(1, 1, .75), NA = c(.45, .8, .35), IL = c(.75, .7, .95), BI = c(.65, .8, 1), EA = c(.7, .62, .48);
const LIST2 = [
  // Blasting
  ['cinder', 'Cinder', 'blast', 0, 9, 'bolt', { dmg: 10, el: 'fire', spd: 30, col: FI, fx: [['burn', 2, 3]] }, 'A coal thrown from the hand. Quick and small.'],
  ['slingstone', 'Sling Stone', 'blast', 0, 10, 'bolt', { dmg: 13, el: 'phys', spd: 28, col: EA }, 'A stone pulled out of the air and thrown hard.'],
  ['static', 'Static', 'blast', 0, 8, 'bolt', { dmg: 7, el: 'storm', spd: 38, col: ST, fx: [['drainSt', 4, 4]] }, 'A crackle that leaves the muscles tired.'],
  ['lightning', 'Lightning Bolt', 'blast', 1, 26, 'bolt', { dmg: 26, el: 'storm', spd: 42, col: ST }, 'A straight line of storm. Very fast.'],
  ['icespear', 'Ice Spear', 'blast', 1, 26, 'bolt', { dmg: 22, el: 'frost', spd: 26, col: FR, fx: [['slow', 45, 6]] }, 'A spear of ice. What it strikes moves slowly after.'],
  ['hail', 'Hail', 'blast', 1, 30, 'bolt', { dmg: 16, el: 'frost', spd: 22, area: 3.5, col: FR }, 'Bursts into hail where it lands.'],
  ['shockburst', 'Shock Burst', 'blast', 1, 30, 'bolt', { dmg: 17, el: 'storm', spd: 30, area: 3.5, col: ST }, 'Bursts into sparks where it lands.'],
  ['scald', 'Scald', 'blast', 1, 24, 'bolt', { dmg: 18, el: 'fire', spd: 22, col: c(1, .8, .6), fx: [['burn', 4, 4]] }, 'Boiling water and fire together. It keeps burning.'],
  ['chainlight', 'Chain Lightning', 'blast', 2, 48, 'bolt', { dmg: 40, el: 'storm', spd: 42, area: 5, col: ST }, 'Strikes one and leaps to those near it.'],
  ['icestorm', 'Ice Storm', 'blast', 2, 52, 'bolt', { dmg: 34, el: 'frost', spd: 20, area: 6, col: FR, fx: [['slow', 40, 6]] }, 'A burst of ice and cold wind.'],
  ['greatfireball', 'Great Fireball', 'blast', 2, 56, 'bolt', { dmg: 42, el: 'fire', spd: 18, area: 6, col: FI, fx: [['burn', 5, 4]] }, 'A larger fireball, and a wider burst.'],
  ['boulder', 'Boulder', 'blast', 2, 46, 'bolt', { dmg: 50, el: 'phys', spd: 16, col: EA }, 'A rock the size of a head. Slow, and heavy when it lands.'],
  ['acidspray', 'Acid Spray', 'blast', 2, 44, 'bolt', { dmg: 30, el: 'nature', spd: 24, area: 3, col: c(.7, 1, .3), fx: [['weak', 20, 10], ['armor', -10, 10]] }, 'Eats into armour and the strength behind it.'],
  ['thunderbolt', 'Thunderbolt', 'blast', 3, 80, 'bolt', { dmg: 75, el: 'storm', spd: 46, col: ST }, 'The storm\'s own stroke.'],
  ['glacierlance', 'Glacier Lance', 'blast', 3, 82, 'bolt', { dmg: 70, el: 'frost', spd: 28, col: FR, fx: [['hold', 1, 2]] }, 'Ice that pins what it strikes for a moment.'],
  ['sunfire', 'Sunfire', 'blast', 3, 90, 'bolt', { dmg: 80, el: 'fire', spd: 22, area: 5, col: c(1, .8, .3), fx: [['burn', 8, 4]] }, 'Fire as hot as the southern sun.'],
  ['meteor', 'Meteor', 'blast', 3, 95, 'bolt', { dmg: 90, el: 'phys', spd: 18, area: 7, col: c(.9, .5, .3) }, 'A burning stone that breaks everything near where it lands.'],
  ['incinerate', 'Incinerate', 'blast', 4, 150, 'bolt', { dmg: 140, el: 'fire', spd: 24, area: 6, col: FI, fx: [['burn', 12, 5]] }, 'Little is left after this.'],
  ['fourwinds', 'Storm of the Four Winds', 'blast', 4, 150, 'bolt', { dmg: 120, el: 'storm', spd: 40, area: 9, col: ST }, 'Every wind at once, where it lands.'],
  ['absolutecold', 'Absolute Cold', 'blast', 4, 150, 'bolt', { dmg: 120, el: 'frost', spd: 24, area: 6, col: FR, fx: [['hold', 1, 3]] }, 'Cold that stops everything it touches.'],
  // Touch
  ['shockpalm', 'Shock Palm', 'touch', 0, 12, 'touch', { dmg: 16, el: 'storm', col: ST }, 'The storm, through your palm.'],
  ['numbing', 'Numbing Touch', 'touch', 0, 12, 'touch', { dmg: 12, el: 'frost', col: FR, fx: [['slow', 40, 6]] }, 'Cold enough to slow a limb.'],
  ['sting', 'Stinging Hand', 'touch', 0, 12, 'touch', { dmg: 12, el: 'nature', col: NA, fx: [['poison', 2, 6]] }, 'A touch like a nettle, and it keeps stinging.'],
  ['weaken', 'Weaken', 'touch', 0, 12, 'touch', { dmg: 4, el: 'phys', col: c(.8, .7, .6), fx: [['weak', 20, 20]] }, 'They strike a fifth softer for a while.'],
  ['searing', 'Searing Grip', 'touch', 1, 26, 'touch', { dmg: 34, el: 'fire', col: FI, fx: [['burn', 5, 4]] }, 'Take hold and burn.'],
  ['thunderpalm', 'Thunder Palm', 'touch', 1, 28, 'touch', { dmg: 30, el: 'storm', col: ST, stag: 1 }, 'A blow of storm that staggers.'],
  ['rimehand', 'Rime Hand', 'touch', 1, 26, 'touch', { dmg: 30, el: 'frost', col: FR, grip: 2 }, 'A colder grip. Two freeze most things solid.'],
  ['sapstrength', 'Sap Strength', 'touch', 1, 22, 'touch', { dmg: 14, el: 'shadow', col: c(.7, .6, .5), fx: [['drainSt', 8, 6]] }, 'Pulls the stamina out of someone.'],
  ['manaburn', 'Mana Burn', 'touch', 1, 24, 'touch', { dmg: 20, el: 'storm', col: c(.4, .6, 1), fx: [['drainMp', 8, 5]] }, 'Burns away a caster\'s mana.'],
  ['moltengrip', 'Molten Grip', 'touch', 2, 46, 'touch', { dmg: 55, el: 'fire', col: FI, fx: [['burn', 6, 6]] }, 'Your hand runs like molten iron.'],
  ['winterheart', 'Heart of Winter', 'touch', 2, 46, 'touch', { dmg: 55, el: 'frost', col: FR, grip: 3 }, 'A grip that freezes almost anything at once.'],
  ['thunderclap', 'Thunderclap', 'touch', 2, 48, 'touch', { dmg: 60, el: 'storm', col: ST, stag: 1.5 }, 'Throws them back and leaves them reeling.'],
  ['stonefist', 'Stone Fist', 'touch', 2, 44, 'touch', { dmg: 70, el: 'phys', col: EA, stag: 1.2 }, 'Your fist turns to stone for the one blow.'],
  ['dragonhand', 'Dragon\'s Hand', 'touch', 3, 80, 'touch', { dmg: 95, el: 'fire', col: FI, fx: [['burn', 10, 5]], stag: .8 }, 'Fire like the breath of the old beasts.'],
  ['deepgrip', 'Grip of the Deep', 'touch', 3, 80, 'touch', { dmg: 90, el: 'frost', col: FR, fx: [['hold', 1, 3]] }, 'Cold from the bottom of the sea. They cannot move.'],
  ['stormheart', 'Storm Heart', 'touch', 3, 85, 'touch', { dmg: 100, el: 'storm', col: ST, stag: 2 }, 'All the storm you have, in one touch.'],
  ['ruinhand', 'Hand of Ruin', 'touch', 4, 140, 'touch', { dmg: 160, el: 'phys', col: EA, stag: 2 }, 'Breaks bone and armour alike.'],
  ['sunheart', 'Sunheart', 'touch', 4, 140, 'touch', { dmg: 150, el: 'fire', col: c(1, .85, .4), fx: [['burn', 14, 5]] }, 'The heat at the middle of the sun.'],
  // Shaping
  ['dustcloud', 'Dust Cloud', 'shaping', 0, 14, 'mass', { area: 5, fx: [['blind', 1, 6]], col: EA }, 'A cloud of dust. Those near you cannot see far.'],
  ['frostrime', 'Rime Coat', 'shaping', 0, 12, 'self', { fx: [['resFrost', 30, 120]], col: FR }, 'A thin coat of rime that keeps the cold out.'],
  ['emberward', 'Ember Ward', 'shaping', 0, 12, 'self', { fx: [['resFire', 30, 120]], col: FI }, 'A warmth around you that fire does not pass easily.'],
  ['pebbleskin', 'Pebble Skin', 'shaping', 0, 10, 'self', { fx: [['armor', 8, 60]], col: EA }, 'Grit over your skin. It turns a little.'],
  ['stormward', 'Storm Ward', 'shaping', 1, 24, 'self', { fx: [['resStorm', 40, 90]], col: ST }, 'Lightning slides off you.'],
  ['gale', 'Gale', 'shaping', 1, 26, 'gust', { dmg: 9, el: 'storm', col: c(.85, .95, 1) }, 'A stronger wind. It throws them further.'],
  ['firering', 'Ring of Fire', 'shaping', 1, 30, 'area', { area: 5, dmg: 18, el: 'fire', col: FI, fx: [['burn', 3, 4]] }, 'Fire bursts out of the ground all around you.'],
  ['frostnova', 'Frost Nova', 'shaping', 1, 30, 'area', { area: 6, dmg: 12, el: 'frost', col: FR, grip: 2 }, 'Cold bursts out of you. Close foes begin to freeze.'],
  ['earthquake', 'Earthquake', 'shaping', 2, 55, 'area', { area: 10, dmg: 28, el: 'phys', col: EA, quake: 2 }, 'The ground heaves. Everyone near you falls.'],
  ['thunderstorm', 'Thunderstorm', 'shaping', 2, 55, 'area', { area: 8, dmg: 30, el: 'storm', col: ST }, 'Lightning strikes all around you.'],
  ['elemward', 'Elemental Ward', 'shaping', 2, 45, 'self', { fx: [['resFire', 40, 90], ['resFrost', 40, 90], ['resStorm', 40, 90]], col: c(.9, .8, .7) }, 'Fire, frost and storm all do less.'],
  ['whirlwind', 'Whirlwind', 'shaping', 2, 48, 'gust', { dmg: 16, el: 'storm', col: c(.85, .95, 1) }, 'A wind that lifts and flings.'],
  ['inferno', 'Inferno', 'shaping', 3, 85, 'area', { area: 9, dmg: 45, el: 'fire', col: FI, fx: [['burn', 6, 5]] }, 'Everything near you burns.'],
  ['blizzard', 'Blizzard', 'shaping', 3, 85, 'area', { area: 10, dmg: 40, el: 'frost', col: FR, fx: [['slow', 50, 8]] }, 'Snow and ice from nowhere, all around you.'],
  ['mountainskin', 'Mountain Skin', 'shaping', 3, 70, 'self', { fx: [['armor', 50, 90], ['resFire', 30, 90]], col: EA }, 'Skin like the side of a mountain.'],
  ['cataclysm', 'Cataclysm', 'shaping', 4, 160, 'area', { area: 14, dmg: 80, el: 'phys', col: EA, quake: 2.5 }, 'The ground breaks open around you.'],
  ['firestorm', 'Firestorm', 'shaping', 4, 160, 'area', { area: 12, dmg: 100, el: 'fire', col: FI, fx: [['burn', 10, 5]] }, 'A storm of fire with you at its eye.'],
  // Druidry
  ['nettlelash', 'Nettle Lash', 'druid', 0, 11, 'bolt', { dmg: 11, el: 'nature', spd: 26, col: NA, fx: [['poison', 2, 5]] }, 'A lash of nettles thrown from the hand.'],
  ['wildsense', 'Wild Sense', 'druid', 0, 12, 'self', { fx: [['detLife', 30, 60]], col: NA }, 'You feel where living things are, through walls.'],
  ['haresspeed', 'Hare\'s Speed', 'druid', 0, 12, 'self', { fx: [['swift', 20, 60]], col: NA }, 'Run like a hare.'],
  ['entangle', 'Entangle', 'druid', 0, 14, 'target', { fx: [['slow', 60, 6]], col: NA }, 'Roots catch at their feet.'],
  ['thornskin', 'Thornskin', 'druid', 1, 24, 'self', { fx: [['armor', 20, 90], ['reflect', 10, 90]], col: NA }, 'Bark and thorns. Some of what is thrown at you comes back.'],
  ['sporecloud', 'Spore Cloud', 'druid', 1, 28, 'area', { area: 5, dmg: 8, el: 'nature', col: c(.7, .8, .4), fx: [['poison', 3, 8]] }, 'Spores burst around you. Breathing them hurts.'],
  ['root', 'Root', 'druid', 1, 30, 'target', { fx: [['hold', 1, 4]], col: NA }, 'Roots hold someone where they stand.'],
  ['bearstrength', 'Bear\'s Strength', 'druid', 1, 24, 'self', { fx: [['fortDmg', 15, 60]], col: NA }, 'Your blows land like a bear\'s.'],
  ['calmwild', 'Calm the Wild', 'druid', 1, 26, 'mass', { area: 10, only: 'beast', fx: [['calm', 1, 30]], col: NA }, 'Every beast near you settles.'],
  ['swarm', 'Swarm', 'druid', 2, 44, 'bolt', { dmg: 30, el: 'nature', spd: 20, area: 4, col: c(.8, .75, .3), fx: [['poison', 4, 6]] }, 'A cloud of stinging things, sent where you point.'],
  ['rejuvenate', 'Rejuvenate', 'druid', 2, 40, 'self', { fx: [['heal', 50, 0], ['regen', 3, 20]], col: NA }, 'Mends you now, and goes on mending.'],
  ['wolfsnose', 'Wolf\'s Nose', 'druid', 2, 34, 'self', { fx: [['detLife', 70, 120], ['nightEye', 1, 120]], col: NA }, 'You sense the living from far off, and see in the dark.'],
  ['vines', 'Strangling Vines', 'druid', 2, 50, 'area', { area: 7, dmg: 15, el: 'nature', col: NA, fx: [['slow', 70, 8]] }, 'Vines climb everyone near you.'],
  ['oakheart', 'Oakheart', 'druid', 3, 70, 'self', { fx: [['fortHp', 50, 120], ['regen', 2, 120]], col: NA }, 'The patience of an old oak.'],
  ['wildwrath', 'Wrath of the Wild', 'druid', 3, 85, 'area', { area: 9, dmg: 50, el: 'nature', col: NA, fx: [['poison', 5, 6]] }, 'Thorn, root and sting, all around you.'],
  ['frenzybeast', 'Madden Beast', 'druid', 3, 60, 'mass', { area: 3, only: 'beast', fx: [['frenzy', 1, 20]], col: c(.9, .4, .3) }, 'A beast turns on whatever is nearest.'],
  ['forestheart', 'Heart of the Forest', 'druid', 4, 150, 'self', { fx: [['heal', 200, 0], ['armor', 40, 60]], col: NA }, 'The forest closes every wound you have.'],
  ['thornplague', 'Plague of Thorns', 'druid', 4, 160, 'area', { area: 12, dmg: 110, el: 'nature', col: NA, fx: [['poison', 8, 6]] }, 'Thorns out of every inch of ground near you.'],
  // Necromancy (all forbidden)
  ['gravechill', 'Grave Chill', 'necro', 0, 11, 'bolt', { dmg: 10, el: 'shadow', spd: 24, col: SH, fx: [['slow', 30, 5]], illegal: 1 }, 'The cold of the grave.'],
  ['rot', 'Rot', 'necro', 0, 12, 'touch', { dmg: 12, el: 'shadow', col: c(.5, .6, .3), fx: [['poison', 2, 8]], illegal: 1 }, 'Flesh begins to spoil where you touch it.'],
  ['corpsesense', 'Corpse Sense', 'necro', 0, 10, 'self', { fx: [['detDead', 40, 60]], illegal: 1, col: SH }, 'You feel the dead around you, walking or lying.'],
  ['bonearmour', 'Bone Armour', 'necro', 0, 14, 'self', { fx: [['armor', 14, 90]], illegal: 1, col: c(.9, .9, .8) }, 'Bone grows over you like a shell.'],
  ['wither', 'Wither', 'necro', 1, 24, 'target', { fx: [['weak', 25, 20]], illegal: 1, col: SH }, 'Their strength drains away.'],
  ['lifetap', 'Life Tap', 'necro', 1, 26, 'touch', { dmg: 24, el: 'shadow', leech: 1, illegal: 1, col: SH }, 'Takes health and gives it to you.'],
  ['soulrend', 'Soul Rend', 'necro', 1, 28, 'bolt', { dmg: 26, el: 'shadow', spd: 26, fx: [['drainMp', 6, 5]], illegal: 1, col: SH }, 'Tears at the spirit as well as the body.'],
  ['shadowveil', 'Shadow Veil', 'necro', 1, 24, 'self', { fx: [['resShadow', 40, 90], ['muffle', 1, 90]], illegal: 1, col: SH }, 'Shadow wraps you. You make no sound.'],
  ['blight', 'Blight', 'necro', 1, 30, 'area', { area: 5, dmg: 10, el: 'shadow', fx: [['poison', 3, 8]], illegal: 1, col: c(.5, .6, .3) }, 'Sickness spreads from you to those near.'],
  ['drainvital', 'Drain Vitality', 'necro', 2, 44, 'touch', { dmg: 45, el: 'shadow', leech: 1, illegal: 1, col: SH }, 'Drinks deeply.'],
  ['bonestorm', 'Bone Storm', 'necro', 2, 50, 'bolt', { dmg: 40, el: 'shadow', spd: 24, area: 4, illegal: 1, col: c(.9, .9, .8) }, 'A burst of splintered bone.'],
  ['dreadaura', 'Dread Aura', 'necro', 2, 46, 'mass', { area: 8, fx: [['fear', 1, 12]], illegal: 1, col: SH }, 'Everyone near you is afraid of you.'],
  ['blackbolt', 'Black Bolt', 'necro', 2, 48, 'bolt', { dmg: 55, el: 'shadow', spd: 28, illegal: 1, col: c(.3, .2, .4) }, 'Darkness, thrown.'],
  ['curseweak', 'Curse of Weakness', 'necro', 2, 44, 'target', { fx: [['weak', 45, 30], ['slow', 20, 30]], illegal: 1, col: SH }, 'A curse that leaves them weak and slow.'],
  ['deathmark', 'Death Mark', 'necro', 3, 60, 'target', { fx: [['sunder', 30, 30], ['armor', -35, 30], ['weak', 30, 30]], illegal: 1, col: SH }, 'Marks someone for death: their armour fails and their arm weakens.'],
  ['necrowave', 'Necrotic Wave', 'necro', 3, 85, 'area', { area: 9, dmg: 55, el: 'shadow', illegal: 1, col: SH }, 'A wave of death from your body outward.'],
  ['graveembrace', 'Embrace of the Grave', 'necro', 3, 80, 'touch', { dmg: 90, el: 'shadow', leech: 1, illegal: 1, col: SH }, 'Takes most of a life, and keeps it.'],
  ['soulharvest', 'Soul Harvest', 'necro', 4, 160, 'area', { area: 10, dmg: 100, el: 'shadow', illegal: 1, col: SH }, 'Everything living near you begins to die.'],
  ['lichskin', 'Lichskin', 'necro', 4, 140, 'self', { fx: [['armor', 70, 90], ['resFrost', 50, 90], ['resShadow', 50, 90]], illegal: 1, col: c(.7, .8, .9) }, 'Your skin dries and hardens like an old king\'s in his tomb.'],
  // Lamplight
  ['soothe2', 'Soothe Wounds', 'lamp', 0, 12, 'self', { fx: [['regen', 2, 12]], col: HO }, 'Small wounds close over a little while.'],
  ['holyspark', 'Holy Spark', 'lamp', 0, 12, 'bolt', { dmg: 12, el: 'holy', spd: 26, col: HO }, 'A spark of the Lantern. The dead feel it most.'],
  ['lesserward', 'Lesser Ward', 'lamp', 0, 14, 'self', { fx: [['ward', 20, 45]], col: c(.9, .95, 1) }, 'A small ward that takes the next blows.'],
  ['curepoison', 'Cure Poison', 'lamp', 0, 12, 'cleanse', { mag: 30, col: HO }, 'Lifts poison and other harm laid on you.'],
  ['sunlight', 'Sunlight', 'lamp', 1, 30, 'area', { area: 7, dmg: 20, el: 'holy', only: 'undead', col: HO }, 'A burst of light that burns the dead.'],
  ['bless', 'Blessing', 'lamp', 1, 26, 'self', { fx: [['fortHp', 20, 120], ['resShadow', 20, 120]], col: HO }, 'The Four keep you a little safer.'],
  ['steadfast', 'Steadfast', 'lamp', 1, 22, 'self', { fx: [['fortSt', 30, 120]], col: HO }, 'You tire more slowly.'],
  ['restoration', 'Restoration', 'lamp', 2, 50, 'self', { fx: [['heal', 120, 0]], col: HO }, 'A great deal of mending.'],
  ['sunlance', 'Sun Lance', 'lamp', 2, 44, 'bolt', { dmg: 45, el: 'holy', spd: 30, col: HO }, 'A lance of light.'],
  ['guardward', 'Guardian Ward', 'lamp', 2, 48, 'self', { fx: [['ward', 80, 60]], col: c(.9, .95, 1) }, 'A strong ward.'],
  ['purify', 'Purify', 'lamp', 2, 40, 'cleanse', { mag: 80, col: HO }, 'Lifts almost any harm laid on you.'],
  ['dawnbreak', 'Dawnbreak', 'lamp', 3, 85, 'area', { area: 12, dmg: 70, el: 'holy', only: 'undead', col: HO }, 'The dead around you burn as at sunrise.'],
  ['renewal', 'Renewal', 'lamp', 3, 80, 'self', { fx: [['heal', 200, 0], ['regen', 5, 20]], col: HO }, 'Mends nearly anything, and keeps mending.'],
  ['aegis', 'Aegis', 'lamp', 3, 85, 'self', { fx: [['ward', 150, 60], ['resMagic', 20, 60]], col: c(.9, .95, 1) }, 'A ward of the Four. Blows and spells both break on it.'],
  ['lightfour', 'Light of the Four', 'lamp', 4, 160, 'area', { area: 15, dmg: 140, el: 'holy', col: HO }, 'The full light of the Lantern. The dead are undone by it; the living are hurt.'],
  ['miracle', 'Miracle', 'lamp', 4, 150, 'self', { fx: [['heal', 500, 0], ['regen', 8, 20], ['ward', 100, 30]], col: HO }, 'The Four answer all at once.'],
  // Illusion
  ['nighteye', 'Night-Eye', 'illusion', 0, 10, 'self', { fx: [['nightEye', 1, 120]], col: IL }, 'You see in the dark.'],
  ['courage', 'Courage', 'illusion', 0, 12, 'self', { fx: [['fortDmg', 10, 60]], col: c(1, .8, .5) }, 'You strike as if you were not afraid.'],
  ['blindspell', 'Blind', 'illusion', 0, 14, 'target', { fx: [['blind', 1, 15]], col: IL }, 'Someone cannot see past arm\'s length.'],
  ['charm', 'Charm', 'illusion', 0, 14, 'target', { fx: [['charm', 15, 90]], only: 'person', col: c(1, .7, .9) }, 'They warm to you a little.'],
  ['clearsight', 'Clear Sight', 'illusion', 1, 22, 'self', { fx: [['nightEye', 1, 300], ['detLife', 20, 60]], col: IL }, 'See in the dark, and see who is near.'],
  ['frenzy', 'Frenzy', 'illusion', 1, 26, 'target', { fx: [['frenzy', 1, 15]], col: c(.9, .4, .3) }, 'They attack whatever is nearest, friend or foe.'],
  ['rout', 'Rout', 'illusion', 1, 30, 'mass', { area: 6, fx: [['fear', 1, 12]], col: IL }, 'Those near you run.'],
  ['shadowstep', 'Shadow Step', 'illusion', 1, 26, 'self', { fx: [['invis', 1, 8]], col: IL }, 'Unseen for a few heartbeats.'],
  ['phantompain', 'Phantom Pain', 'illusion', 1, 24, 'target', { fx: [['weak', 30, 15]], col: IL }, 'They feel a wound that is not there, and hold back.'],
  ['masscalm', 'Mass Calm', 'illusion', 2, 50, 'mass', { area: 10, fx: [['calm', 1, 30]], col: c(.6, .8, 1) }, 'Everyone near you stops wanting to fight.'],
  ['fury', 'Fury', 'illusion', 2, 44, 'target', { fx: [['frenzy', 1, 30]], col: c(.9, .4, .3) }, 'A long frenzy.'],
  ['terror', 'Terror', 'illusion', 2, 50, 'mass', { area: 10, fx: [['fear', 1, 18]], col: IL }, 'Everyone near you flees.'],
  ['silentstep', 'Silent Step', 'illusion', 2, 44, 'self', { fx: [['muffle', 1, 120], ['invis', 1, 15]], col: IL }, 'Unseen and unheard, for a while.'],
  ['harmony', 'Harmony', 'illusion', 3, 80, 'mass', { area: 16, fx: [['calm', 1, 45]], col: c(.6, .8, 1) }, 'A wide stillness. Nobody near you fights.'],
  ['mayhem', 'Mayhem', 'illusion', 3, 85, 'mass', { area: 12, fx: [['frenzy', 1, 25]], col: c(.9, .4, .3) }, 'Everyone near you turns on whoever is nearest.'],
  ['invisibility', 'Invisibility', 'illusion', 3, 75, 'self', { fx: [['invis', 1, 90]], col: c(.8, .9, 1) }, 'Unseen until you touch something.'],
  ['vanish', 'Vanish', 'illusion', 4, 130, 'self', { fx: [['invis', 1, 180], ['muffle', 1, 180]], col: c(.8, .9, 1) }, 'Three minutes unseen and unheard.'],
  ['dominate', 'Dominate', 'illusion', 4, 120, 'target', { fx: [['charm', 80, 300], ['calm', 1, 60]], only: 'person', col: c(1, .7, .9) }, 'Their will bends almost all the way to yours.'],
  // Binding
  ['bounddagger', 'Bound Dagger', 'binding', 0, 18, 'self', { bound: 'w_dagger_lamp', dur: 90, col: BI }, 'A knife of held light.'],
  ['spiritward', 'Spirit Ward', 'binding', 0, 14, 'self', { fx: [['resShadow', 40, 90], ['ward', 15, 90]], col: BI }, 'Spirits and the dead strike you less.'],
  ['snare', 'Snare', 'binding', 0, 12, 'target', { fx: [['slow', 80, 4]], col: BI }, 'A loop of binding around the ankles.'],
  ['boundaxe', 'Bound Axe', 'binding', 1, 32, 'self', { bound: 'w_axe_lamp', dur: 90, col: BI }, 'An axe of held light.'],
  ['boundmace', 'Bound Mace', 'binding', 1, 32, 'self', { bound: 'w_mace_lamp', dur: 90, col: BI }, 'A mace of held light.'],
  ['boundspear', 'Bound Spear', 'binding', 1, 32, 'self', { bound: 'w_spear_lamp', dur: 90, col: BI }, 'A spear of held light.'],
  ['boundarmour', 'Bound Armour', 'binding', 1, 30, 'self', { fx: [['armor', 30, 90]], col: BI }, 'Plates of held light around you.'],
  ['lesserhold', 'Lesser Hold', 'binding', 1, 28, 'target', { fx: [['hold', 1, 3]], col: c(.8, .7, 1) }, 'They stop, briefly.'],
  ['boundmaul', 'Bound Maul', 'binding', 2, 48, 'self', { bound: 'w_hammer_kiln', dur: 90, col: BI }, 'A maul bound out of a kiln-spirit.'],
  ['opengreat', 'Greater Open', 'binding', 2, 45, 'unlock', { lvl: 4, col: c(.9, .8, .5) }, 'Most locks give up.'],
  ['greatbind', 'Greater Bind Spirit', 'binding', 2, 40, 'target', { fx: [['bindspirit', 1, 90]], col: c(.6, .9, 1) }, 'Holds a spirit longer, so a wick-lamp has time to catch it.'],
  ['openmaster', 'Master Open', 'binding', 3, 70, 'unlock', { lvl: 9, col: c(.9, .8, .5) }, 'Any lock there is.'],
  ['masshold', 'Mass Hold', 'binding', 3, 80, 'mass', { area: 8, fx: [['hold', 1, 4]], col: c(.8, .7, 1) }, 'Everyone near you stops.'],
  ['lordsblade', 'Bound Lord\'s Blade', 'binding', 3, 75, 'self', { bound: 'w_sword_lamp', dur: 300, fx: [['armor', 40, 300]], col: BI }, 'A blade and plates of held light, for five minutes.'],
  ['spiritchains', 'Spirit Chains', 'binding', 4, 140, 'mass', { area: 12, fx: [['hold', 1, 8]], col: c(.8, .7, 1) }, 'Chains of held spirit hold everyone near you.'],
  ['bindingfour', 'Binding of the Four', 'binding', 4, 150, 'self', { bound: 'w_sword_lamp', dur: 120, fx: [['armor', 80, 120], ['ward', 80, 120]], col: BI }, 'Blade, armour and ward, all of held light.'],
];

// ---------- Build 13.6: scrolls, spell tomes and staves ----------
// A scroll (sc_<spell>) casts its spell once, free, at a fixed strength; each one you read aloud also counts toward
// learning the spell (Novice 2, Apprentice 3 ... Master 6). A tome (st_<spell>) teaches it outright. A staff holds
// charges of one spell and casts it when you strike; it recharges slowly with the hours.
export const STAVES = [['firebolt', 'Staff of Embers', 0xff8a30], ['frost', 'Staff of Rime', 0x9fe0ff], ['spark', 'Staff of Sparks', 0xd0d8ff], ['lightning', 'Staff of Lightning', 0xc8d0ff], ['icespear', 'Staff of the Ice Spear', 0x9fe0ff],
  ['fireball', 'Staff of Fireballs', 0xff6a1a], ['chainlight', 'Staff of Chain Lightning', 0xb0c0ff], ['nettlelash', 'Thornwood Staff', 0x7ad050], ['holyspark', 'Lantern Staff', 0xfff0a0], ['sunlance', 'Staff of the Sun', 0xffe070],
  ['gravechill', 'Grave Staff', 0x9a7ac8], ['callwolf', 'Staff of the Pack', 0x9ab070], ['raiseskel', 'Bone Staff', 0xe8e8d0], ['mend', 'Mending Staff', 0xffe8a0]];
function addScrolls({ SPELLS, ITEMS, LOOT }) {
  const RANK = ['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'];
  for (const [id, sp] of Object.entries(SPELLS)) { if (id.startsWith('cs_') || !(sp.tier >= 0 && sp.tier <= 4)) continue;
    ITEMS['sc_' + id] = { id: 'sc_' + id, name: `Scroll of ${sp.n}`, type: 'scroll', spell: id, wt: .2, val: 18 + sp.tier * 30 + Math.round(sp.cost * .6), d: `${RANK[sp.tier]} ${sp.sch}. Read it aloud to cast ${sp.n} once. Read enough of them and the spell stays with you.`, illegal: sp.illegal };
    ITEMS['st_' + id] = { id: 'st_' + id, name: `Tome: ${sp.n}`, type: 'book', spell: id, wt: 2, val: 60 + sp.tier * 120 + sp.cost * 2, text: `${sp.d}\n\nThe working of it is set down here, line by line, with the hand-signs drawn in the margins.`, illegal: sp.illegal }; }
  for (const [sid, name, col] of STAVES) if (SPELLS[sid]) { const sp = SPELLS[sid];
    ITEMS['w_' + 'staff_' + sid] = { id: 'w_' + 'staff_' + sid, name, type: 'weapon', wtype: 'staff', dmg: 7, spd: 1.05, reach: 2.2, wt: 6, val: 120 + sp.tier * 150, sk: 'spear', twoH: 1, look: { type: 'staff', orb: col }, staff: sid, charges: 12 + (3 - Math.min(3, sp.tier)) * 4, d: `Holds charges of ${sp.n}. Strike to cast it. It recharges with the hours.` }; }
  const by = (t, f = () => true) => Object.keys(SPELLS).filter(k => !k.startsWith('cs_') && SPELLS[k].tier === t && f(SPELLS[k]));
  const pickN = (l, n, seed) => { const o = []; let x = seed; for (let i = 0; i < n && l.length; i++) { x = (x * 9301 + 49297) % 233280; o.push(l.splice(x % l.length, 1)[0]); } return o; };
  const add = (tab, ids, ch, pre = 'sc_') => { if (LOOT[tab]) for (const id of ids) LOOT[tab].push([pre + id, ch]); };
  const legal = s => !s.illegal, dark = s => !!s.illegal;
  add('chest', pickN(by(0, legal), 8, 3), .035); add('chest', pickN(by(1, legal), 6, 5), .025);
  add('chestGood', pickN(by(2, legal), 8, 7), .05); add('chestGood', pickN(by(3, legal), 6, 11), .03); add('chestGood', pickN(by(2, legal), 4, 13), .02, 'st_'); add('chestGood', pickN(by(4, legal), 4, 17), .012, 'st_');
  add('coffin', pickN([...by(0, dark), ...by(1, dark)], 6, 19), .05); add('urn', pickN(by(1, dark), 4, 23), .04); add('coffin', pickN(by(2, dark), 3, 29), .02, 'st_');
  add('shelf', pickN(by(0, legal), 6, 31), .03, 'st_'); add('shelf', pickN(by(1, legal), 6, 37), .02, 'st_');
  add('vault', pickN(by(4, legal), 3, 41), .15, 'st_'); add('camp', pickN(by(1, legal), 4, 43), .04);
  for (const s of ['firebolt', 'frost', 'holyspark', 'nettlelash']) add('chestGood', [s], .02, 'w_' + 'staff_'); for (const s of ['spark', 'lightning', 'icespear', 'fireball', 'callwolf']) add('chestGood', [s], .01, 'w_' + 'staff_');
}

// ---------------- Build 13.7: the elements meet (oil, water, mud, steam) ----------------
const LIST3 = [
  ['naphtha', 'Naphtha Bolt', 'blast', 0, 12, 'bolt', { dmg: 6, el: 'phys', spd: 24, col: c(.35, .3, .2), fx: [['oiled', 1, 25]] }, 'Throws lamp oil. Oiled things burn twice as hard, and storm sets them alight.'],
  ['douse', 'Douse', 'shaping', 0, 10, 'bolt', { dmg: 5, el: 'water', spd: 24, col: c(.4, .7, 1), fx: [['wet', 1, 20]] }, 'A throw of water. Puts out what is burning; wet things freeze faster and carry storm.'],
  ['oilslick', 'Oil Slick', 'shaping', 1, 26, 'mass', { area: 6, fx: [['oiled', 1, 30], ['slow', 20, 30]], col: c(.35, .3, .2) }, 'Oil spreads over everyone near you. They slip, and they will burn.'],
  ['mudslide', 'Mudslide', 'shaping', 1, 30, 'area', { area: 7, dmg: 12, el: 'phys', col: c(.5, .4, .25), fx: [['wet', 1, 15], ['slow', 40, 8]] }, 'Wet earth runs out from you. Those near you are caught in mud.'],
  ['steamburst', 'Steam Burst', 'shaping', 2, 40, 'area', { area: 5, dmg: 16, el: 'fire', col: c(.9, .9, .95), fx: [['blind', 1, 4]] }, 'Scalding steam bursts around you. Nobody in it can see.'],
  ['flashfreeze', 'Flash Freeze', 'blast', 1, 26, 'bolt', { dmg: 18, el: 'frost', spd: 26, col: c(.6, .9, 1), fx: [['wet', 1, 6]] }, 'Water and cold together. It freezes far faster than frost alone.'],
];

const REC = c(.95, .85, .5);
// ---------------- Reckoning (reckon.js) ----------------
const LIST4 = [
  ['tally', 'Tally', 'reck', 0, 14, 'tally', { col: REC }, 'Marks something. Your next five blows on it count for a third more, and the fifth one crosses it through.'],
  ['carryover', 'Carry Over', 'reck', 1, 26, 'carry', { amt: 60, col: REC }, 'Sixty health, now. A little later it will be wanted back.'],
  ['halving', 'Halve', 'reck', 2, 48, 'halve', { col: REC }, 'Takes half of whatever something has left. Very large things only lose a tenth.'],
  ['correction', 'Correction', 'reck', 3, 62, 'undo', { col: REC }, 'Puts you back where you were eight seconds ago, and as you were.'],
  ['equals', 'Equals', 'reck', 3, 80, 'equals', { area: 14, col: REC }, 'Adds up the health of everybody near you, and shares it out evenly. You are one of them.'],
  ['strikeout', 'Strike Out', 'reck', 4, 120, 'strike', { col: REC }, 'Something that is weak enough, or nearly finished, is crossed out. It leaves nothing behind, and nobody remembers it.'],
];

export function addSpellbook(T) {
  const { SKILLS, SKILL_KEYS, SPELLS, TIER_NEED, CALLINGS, EFFECTS } = T;
  for (const [k, s] of Object.entries(NEW_SKILLS)) if (!SKILLS[k]) { SKILLS[k] = s; SKILL_KEYS.push(k); }
  Object.assign(EFFECTS, NEW_EFFECTS);
  if (TIER_NEED.length < 5) TIER_NEED.push(100);
  for (const [k, sch] of Object.entries(MOVED)) if (SPELLS[k]) SPELLS[k].sch = sch;
  for (const [id, n, sch, tier, cost, kind, x, d] of [...LIST, ...LIST2, ...LIST3, ...LIST4]) SPELLS[id] = { n, sch, tier, cost, kind, ...x, d };
  // callings that live by calling things learn the school that calls them
  if (CALLINGS.druid) CALLINGS.druid.maj = ['druid', 'conj', 'spear', 'forage', 'alchemy'];
  if (CALLINGS.gravesinger) CALLINGS.gravesinger.maj = ['necro', 'conj', 'illusion', 'sneak', 'blade'];
  if (T.ITEMS && T.LOOT) addScrolls(T);
}
export const SPELL_LIST = [...LIST, ...LIST2, ...LIST3, ...LIST4];
