// Fourfold: everything that is carried from map to map. One line each, in the same language as the skills, so the words are always right.
// name | picture | how rare (c u r x) | whose (- all, f r m h) | what it does | what it does once improved
// @words are for the run itself: gold, prices, the keep, the enemy
import { parse, describe } from './dsl.js'; import { CLS, CNAME, num, cap } from './core.js'; import { ANCIENT } from './ancients.js';
const R = `
Whetstone | anvil | c | - | +phys12 | +phys20
Ember Jar | jar | c | - | +fire12 | +fire20
Cold Glass | glass | c | - | +frost12 | +frost20
Copper Wire | bolt | c | - | +storm12 | +storm20
Green Vial | flask | c | - | +poison12 | +poison20
Tallow Candle | candle | c | - | +holy12 | +holy20
Black Button | nut | c | - | +shadow12 | +shadow20
Pink Prism | prism | c | - | +arcane12 | +arcane20
Light Boots | boot | c | - | +dodge4 | +dodge7
Padded Vest | torso | c | - | +hp10 | +hp17
Iron Buckle | chain | c | - | +arm12 | +arm20
Blue Thread | yarn | c | - | +ward12 | +ward20
Quick Gloves | glove | c | - | +atk7 | +atk12
Lucky Coin | coin | c | - | +crit4 | +crit7
Sharp Nail | syringe | c | - | +critx18 | +critx30
Long String | bow | c | - | +rng7 | +rng12
Wide Brush | feather | c | - | +area10 | +area18
Slow Candle | hourglass | c | - | +dur12 | +dur20
Bitter Root | roots | c | - | +pot14 | +pot24
Winding Key | key | c | - | +cdr7 | +cdr12
Warm Soup | bowl | c | - | +regen.6 | +regen1
Leech in a Bottle | bottle | c | - | +leech3 | +leech5
Thorn Bracelet | thorn | c | - | +thorns25 | +thorns45
Clean Bandage | bandage | c | - | +heal10 +hrec6 | +heal17 +hrec10
Dog Whistle | horn | c | - | +sum14 | +sum24
Merchant's Bell | bell | c | - | +gold12 | +gold20
Small Change | coins | c | - | @start45 | @start80
Tithe Box | tomb | c | - | @purse10 | @purse17
Mason's Trowel | pick | c | - | @keepmax12 | @keepmax20
Stone in the Gate | rock | c | - | @leak-12 | @leak-20
Carpenter's Rule | planks | c | - | @place-14 | @place-24
Heavy Pauldron | torso | c | f | +dr6 | +dr10
Drill Manual | book | c | f | +block1 +arm10 | +block1 +arm25 +hp8
Red Sash | ribbon | c | f | on hurt cd4: gain10 | on hurt cd3: gain15
Grey Cloak | cloak | c | r | on wave: stealth4; +dodge4 | on wave: stealth6; +dodge8
Rope and Hook | anchor | c | r | on hit 6% cd2: gain1 | on hit 12% cd2: gain1
Spare Quiver | arrow | c | r | +atk9 | +atk15
Ink Bottle | potion | c | m | +res25 | +res40
Loose Page | paper | c | m | on sig 25%: gain25 | on sig 40%: gain30
Tall Hat | wizhat | c | m | +cdr9 | +cdr15
Prayer Beads | beads | c | h | +heal15 | +heal25
Hymn Sheet | note | c | h | on sig: rally4 all | on sig: rally8 all
Herb Pouch | leaf | c | h | on heal 15%: hot.3 t4 | on heal 25%: hot.4 t4
Broken Crown | crown | u | - | if hp<50: +dmg22 +dr8 | if hp<50: +dmg35 +dr12
Full Plate | plate | u | - | if hp>90: +dmg13 | if hp>90: +dmg21
Lone Tooth | fang | u | - | if alone: +dmg28 | if alone: +dmg45 +hp15
Round Table | circle | u | - | if party: +dmg13 +cdr6 | if party: +dmg21 +cdr10
Gate Key | lock | u | - | if choke: +dr12 +thorns40 | if choke: +dr18 +thorns70 +dmg15
First Light | sun | u | - | if first12: +atk35 | if first18: +atk45
Late Supper | drumstick | u | - | if late: +dmg18 | if late: +dmg29
Cracked Bell | bell | u | - | on nth5: hit.7 holy | on nth4: hit.8 holy
Tuning Fork | trident | u | - | on nth4: chain.45 storm n3 | on nth4: chain.6 storm n4
Matchbox | match | u | - | on crit 35%: burn.3 t3 | on crit 60%: burn.35 t3
Hoarfrost Pin | pin | u | - | on hit 8%: chill2 | on hit 14%: chill2
Rat Poison | skull | u | - | on hit 10%: poison.2 n2 | on hit 16%: poison.25 n2
Rusty Hook | jaws | u | - | on crit: bleed.2 t4 | on crit: bleed.35 t4
Ink Blot | blob | u | - | on hit 5%: blind30 t3 | on hit 9%: blind35 t3
Pot of Tar | pot | u | - | on hit 8%: oil4, slow20 t2 | on hit 13%: oil5, slow25 t2
Water Skin | bottle | u | - | on hit 8%: soak4 | on hit 14%: soak5
Bent Pin | syringe | u | - | on hit 5%: hex4 | on hit 9%: hex5
Red Chalk | target | u | - | on crit 35%: mark10 t4 | on crit 60%: mark14 t4
Magpie's Egg | egg | u | - | on kill 6%: gold3 | on kill 9%: gold4
Black Hood | hood | u | - | +v.low28 | +v.low45
Giant's Toe | foot | u | - | +v.boss20 +v.elite20 | +v.boss32 +v.elite32
Fly Swatter | mesh | u | - | +v.fly32 | +v.fly55
Ice Pick | pick | u | - | +v.freeze40 +v.slow9 | +v.freeze60 +v.slow15
Bellows | wind | u | - | +v.burn15 +fire8 | +v.burn25 +fire12
Snake Oil | bottle | u | - | +v.poison15 +pot8 | +v.poison25 +pot14
Table Salt | bowl | u | - | +v.bleed18 +v.blight18 | +v.bleed30 +v.blight30
Butcher's Hook | meat | u | - | +v.stun22 +v.root22 | +v.stun36 +v.root36
Alchemist's Index | book | u | - | on combo: gain6, cool.4 | on combo: gain10, cool.7
Soul Lantern | lantern | u | - | on kill 18%: heal.6 low | on kill 30%: heal.7 low
Spare Shield | shield | u | - | on wave: shield3 t20 self | on wave: shield5 t25 self
Signal Fire | campfire | u | - | on allydown: buff self t10 +dmg40 +atk20 | on allydown: buff self t15 +dmg60 +atk30
Long Ladder | tower | u | - | per far x6: +dmg3 | per far x6: +dmg5
Crowded Room | person | u | - | per foe x8: +dmg2 | per foe x10: +dmg3
Study Notes | scroll | u | - | per skill: +dmg3 | per skill: +dmg5
Miser's Ledger | book | u | - | per gold x8: +dmg2 | per gold x10: +dmg3
Collector's Case | toolbox | u | - | per relic x24: +dmg1.2 | per relic x24: +dmg2
War Diary | quill | u | - | per wave x25: +dmg1 | per wave x25: +dmg1.6
Grudge List | paper | u | - | per leak x10: +dmg4 | per leak x10: +dmg6
Golden Goose | bird | u | - | @purse20 | @purse32
Guild Papers | seal | u | - | @price-8 | @price-13
Old Map | globe | u | - | @crowns25 | @crowns40
Haggler's Hat | hood | u | - | @shop-20 | @shop-33
Bigger Satchel | gift | u | - | @potions1 | @potions2
Surgeon's Kit | medkit | u | - | @mend4 | @mend7
Bear Trap | jaws | u | - | @foespd-5 | @foespd-8
Siege Plans | castle | u | - | @bosshp-9 | @bosshp-15
Tin Whistle | flute | u | f | on wave: sum squire n1 t22 | on wave: sum soldier n1 t30
Boxing Wraps | fist | u | f | +atk12 +crit5 | +atk20 +crit8
Spiked Collar | chain | u | f | on taunt: hurt0, shield1 t4 self; +thorns40 | on taunt: shield1.6 t4 self; +thorns70
Wolf Collar | wolf | u | r | on wave: sum wolf n1 t24 | on wave: sum wolf n2 t28
Loaded Dice | dice | u | r | on crit 14%: gain1 | on crit 24%: gain1
Poison Ring | ring | u | r | base add: poison.1 n1 | base add: poison.14 n1
Paper Golem | golem | u | m | on wave: sum mote n2 t26 | on wave: sum golem n1 t28
Rune Stone | rune | u | m | +pen14 | +pen24
Hot Coal | rock | u | m | on sig: stack t10 x4 +dmg6 | on sig: stack t12 x5 +dmg8
Paper Angel | wings | u | h | on wave: sum spirit n1 t26 | on wave: sum spirit n2 t28
Smelling Salts | flask | u | h | on allydown cd45: revive40 | on allydown cd30: revive55
Silver Cup | trophy | u | h | flag healdmg18 | flag healdmg30
Twin Medallion | medal | r | - | flag twin20 | flag twin32
Crown of Four | crown | r | - | if party: +dmg26 +hp15 +cdr10 | if party: +dmg40 +hp25 +cdr15
Perpetual Wheel | gear | r | - | on sig 14%: reset | on sig 23%: reset
Titan's Belt | bear | r | - | +hp15; flag hpdmg1.4 | +hp25; flag hpdmg2.2
Jar of Storms | jar | r | - | on nth4: chain.55 storm n4 | on nth3: chain.6 storm n5
Frozen Clock | clock | r | - | flag deepice; on hit 7%: chill2 | flag deepice; on hit 13%: chill2
Book of Fusions | atom | r | - | flag twocombo; on combo: cool.3 | flag twocombo; on combo: cool.6, gain5
Philosopher's Stone | gem | r | - | +gold25; per gold x12: +dmg2 | +gold45; per gold x14: +dmg3
Final Notice | tomb | r | - | on hit 25%: execute5 | on hit 45%: execute7
Ghost Bell | ghost | r | - | flag ghost; on allydown: gain30 | flag ghost; on allydown: gain60; +hp12
General's Baton | trumpet | r | - | aura2.4: +dmg5 +atk3 | aura2.6: +dmg7 +atk5
Master's Thesis | scroll | r | - | sig +dmg18 | sig +dmg30
Stopped Watch | clock | r | - | sig -cd12 | sig -cd20
Echo Shell | shell | r | - | sig +echo13 | sig +echo22
Everything Oil | bottle | r | - | flag kindall | flag kindall; +dmg12
Heartstone | heart | r | - | flag undying | flag undying; +hp18 +regen.8
Vampire's Tooth | bat | r | - | +leech8 | +leech12 +dmg8
Weathervane | eagle | r | - | +rng16 +crit6 | +rng25 +crit10
Golden Apple | egg | r | - | @keepmax30 @mend3 | @keepmax50 @mend5
Royal Charter | flag | r | - | @price-14 | @price-20 @start50
Third Eye | eye | r | - | @choice1 @crowns15 | @choice1 @crowns35
Merchant Prince | coins | r | - | @purse30 @start60 | @purse45 @start120
Mirror Shield | mirror | r | f | flag thornsaoe; +thorns70 | flag thornsaoe; +thorns120
Titan's Grip | hammer | r | f | base +splash35 | base +splash60
Unbroken Banner | banner | r | f | flag nodie; +dr6 | flag nodie; +dr10 +hp20
Quiet Knife | dagger | r | r | flag surecrit | flag surecrit; +critx35
Endless Quiver | arrow | r | r | base +n1 | base +n1 +crit10; +atk10
Shadow Pact | mask | r | r | on kill 12%: sum shade n1 t10 | on kill 20%: sum shade n1 t14
Grand Grimoire | book | r | m | flag firstfree; +cdr10 | flag firstfree; +cdr18 +res30
Focus Lens | magnifier | r | m | flag noresist | flag noresist; +dmg14
Storm Crown | crown | r | m | base +chain1 | base +chain2
Saint's Finger | hand | r | h | flag overheal; +shp20 | flag overheal; +shp40 +heal15
Cathedral Bells | church | r | h | sig +echo20 | sig +echo35
Red Rosary | beads | r | h | flag dmgheal12; +dmg15 | flag dmgheal18; +dmg25
Monkey's Paw | paw | x | - | +dmg28; @keepmax-20 | +dmg40; @keepmax-20
Cursed Idol | tomb | x | - | +gold55 -dmg9 | +gold85 -dmg9
Bleeding Stone | drop | x | - | +atk30; on attack: hurt.5 | +atk45; on attack: hurt.5
Heavy Crown | crown | x | - | +hp40 +dr10 -atk16 | +hp60 +dr14 -atk16
Glass Sword | glass | x | - | +critx75 +crit6 -hp22 | +critx110 +crit10 -hp22
Devil's Loan | horn | x | - | @start170 @purse-9 | @start260 @purse-9
Black Milk | bottle | x | - | +heal45 -dmg14 | +heal70 -dmg14
Whispering Skull | skull | x | - | on kill 9%: sum bones n1 t12; -hp12 | on kill 15%: sum bones n1 t16; -hp12
Rotten Apple | leaf | x | - | +poison50 +pot20 -heal28 | +poison75 +pot35 -heal28
Burnt Map | paper | x | - | @crowns70 @leak25 | @crowns110 @leak25
Gambler's Bones | dice | x | - | on hit 5%: hit3; -crit8 | on hit 8%: hit3; -crit8
Cracked Mirror | mirror | x | - | flag twin40; @price12 | flag twin60; @price12
Hungry Ring | ring | x | - | +leech12 +dmg12; flag nohealing | +leech18 +dmg20; flag nohealing
Mad King's Seal | seal | x | - | on sig 30%: reset; +cost40 | on sig 45%: reset; +cost40
Wolf in the Fold | wolf | x | - | +sum70 -dmg12 | +sum105 -dmg12
`;
// ---------- the run's own words ----------
export const RUNW = { start: v => `Start each map with ${Math.abs(v)} ${v < 0 ? 'less' : 'more'} gold`, purse: v => `${Math.abs(v)} ${v < 0 ? 'less' : 'more'} gold after every wave`, keepmax: v => `The keep has ${Math.abs(v)} ${v < 0 ? 'less' : 'more'} health`, mend: v => `The keep is repaired by ${v} after each map`, leak: v => `Enemies that get through do ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'} damage`, price: v => `Towers and levels cost ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'}`, place: v => `Placing a tower costs ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'}`, level: v => `Levels cost ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'}`,
  crowns: v => `${Math.abs(v)}% ${v < 0 ? 'fewer' : 'more'} crowns`, shop: v => `Shops charge ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'}`, potions: v => `Carry ${v} more potion${v > 1 ? 's' : ''} or scroll${v > 1 ? 's' : ''}`, foehp: v => `Enemies have ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'} health`, foedmg: v => `Enemies hit ${Math.abs(v)}% ${v < 0 ? 'softer' : 'harder'}`, foespd: v => `Enemies are ${Math.abs(v)}% ${v < 0 ? 'slower' : 'faster'}`, bosshp: v => `Bosses have ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'} health`, elitehp: v => `Elites have ${Math.abs(v)}% ${v < 0 ? 'less' : 'more'} health`,
  choice: v => `${v} more to choose from in every reward`, party: v => `The full-party bonus is ${v}% stronger`, lastkeep: v => `Once a map, the keep holds at ${v} health instead of falling`, phoenix: () => 'The first tower to fall on each map gets straight up', undo: () => 'Undoing a pick costs nothing', sell: () => 'Letting a tower go gives back everything it cost', early: v => `Calling a wave early pays ${v}% more`, towers: v => `${v} more tower${v > 1 ? 's' : ''} on the field`, free: v => `The first ${v > 1 ? v + ' towers are' : 'tower is'} free on every map`, brew: v => `Potions and scrolls are ${v}% stronger`, camp: v => `Camps repair ${v}% more` };
const cache = new Map();
// a line is split into what the towers get and what the run gets
export function split(code) { let o = cache.get(code); if (o) return o; const hero = [], run = {}; for (const part of code.split(';')) { const s = part.trim(); if (!s) continue; if (s[0] === '@') for (const w of s.split(/\s+/)) { const m = /^@([a-z]+)(-?\d+(?:\.\d+)?)?$/.exec(w); if (!m || !RUNW[m[1]]) throw Error('what is ' + w + '?'); run[m[1]] = (run[m[1]] || 0) + (m[2] === undefined ? 1 : +m[2]); } else hero.push(s); } o = { hero: hero.join('; '), run }; if (o.hero) parse(o.hero); cache.set(code, o); return o; }
const WHOSE = { f: 'fighter', r: 'rogue', m: 'mage', h: 'healer' };
export function words(q, plus) { const c = plus && q.up ? q.up : q.code, s = split(c), L = []; if (s.hero) { const d = describe(s.hero, {}).replace(/Its signature ability/g, 'Its named ability').replace(/its signature ability|the signature ability/g, 'its named ability').replace(/by Its named/g, 'by its named'); L.push((q.cls ? CNAME[q.cls] + 's: ' : 'All towers: ') + d); } for (const k in s.run) L.push(RUNW[k](s.run[k]) + '.'); return L.join(' '); }
const read = (src, set) => src.trim().split('\n').map(l => { const [n, g, t, w, a, b] = l.split('|').map(s => s.trim()); return { id: n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), n, g, t, cls: WHOSE[w] || null, code: a, up: b, set }; });
export const RELICS = read(R, 'relic'); export const RAR = { c: ['Common', '#cfd6e4'], u: ['Uncommon', '#7ed0ff'], r: ['Rare', '#ffc94a'], x: ['Cursed', '#d06aff'], a: ['Ancient', '#ff8f5a'] };
// ---------- the twelve ancients: four to an act, each with things found nowhere else ----------
export const ANCIENTS = ANCIENT.map(a => ({ ...a, relics: a.src.trim().split('\n').map(l => { const [n, g, w, c] = l.split('|').map(s => s.trim()); return { id: 'a-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), n, g, t: 'a', cls: WHOSE[w] || null, code: c, up: null, set: 'ancient', by: a.id }; }) }));
// ---------- gear: a weapon, armour and a charm for each class ----------
const G = `
Notched Sword | sword | w | c | +dmg12 | +dmg20
Old Spear | spear | w | c | +rng8 +dmg6 | +rng13 +dmg11
Bone Club | bone | w | c | +critx28 | +critx45
Hunter's Knife | knife | w | c | +atk11 | +atk18
Apprentice Wand | wand | w | c | +cdr10 | +cdr16
Woodsman's Axe | axe | w | c | base +splash22 | base +splash36
Iron Mace | hammer | w | u | on nth5: stun.6; +dmg8 | on nth4: stun.7; +dmg12
Fire-Hardened Staff | staff | w | u | base add: burn.1 t3; +fire10 | base add: burn.16 t3; +fire16
Frost-Bitten Blade | saber | w | u | on hit 14%: chill2; +frost10 | on hit 22%: chill2; +frost16
Barbed Whip | whip | w | u | base add: bleed.08 t3; +v.bleed12 | base add: bleed.13 t3; +v.bleed20
Venom Fang | fang | w | u | base add: poison.1 n1; +poison10 | base add: poison.15 n1; +poison16
Duelling Foil | dart | w | u | +crit9 +critx15 | +crit14 +critx26
Heavy Crossbow | bow | w | u | sig +dmg26 | sig +dmg42
Reaper's Scythe | scythe | w | r | on hit 30%: execute6; +v.low25 | on hit 50%: execute8; +v.low40
Splitting Maul | warhammer | w | r | base +n1 | base +n1 +dmg20
Sunblade | lsaber | w | r | flag noresist; +dmg15 | flag noresist; +dmg28
Storm Trident | trident | w | r | base +chain1; +storm15 | base +chain2; +storm25
King's Sceptre | gavel | w | r | sig +dmg22 -cd10 | sig +dmg34 -cd16
Leather Coat | torso | a | c | +hp14 | +hp23
Ring Mail | chain | a | c | +arm20 | +arm34
Woven Robe | robe | a | c | +ward20 +res10 | +ward34 +res18
Travel Cloak | cloak | a | c | +dodge6 | +dodge10
Iron Cap | helmet | a | c | +dr6 | +dr10
Spiked Plate | thorn | a | u | +thorns60 +arm15 | +thorns100 +arm25
Wool Mantle | flag | a | u | +regen1 +hp8 | +regen1.6 +hp14
Mirror Vest | mirror | a | u | on hurt 10%: shield1.2 t4 self | on hurt 17%: shield1.4 t4 self
Bearskin | bear | a | u | +hp20 +leech3 | +hp33 +leech5
Knight's Helm | ahelmet | a | u | if hp<50: +dr20 +regen1 | if hp<50: +dr30 +regen2
Phoenix Down | wing | a | r | flag undying; +hp12 | flag undying; +hp25 +dr6
Dragonscale | dragon | a | r | +arm40 +ward40 | +arm60 +ward60 +dr8
Shroud of Night | hood | a | r | on low: stealth4, heal3 self; +dodge8 | on low: stealth6, heal6 self; +dodge14
Guardian's Plate | torso | a | r | flag intercept12; +hp25 | flag intercept20; +hp40
Copper Ring | ring | m | c | +crit6 | +crit10
Rabbit's Foot | foot | m | c | +dodge3 +crit3 | +dodge5 +crit6
Glass Eye | eye | m | c | +rng10 | +rng16
Small Idol | pawn | m | c | +area14 | +area23
Hourglass Charm | hourglass | m | c | +dur16 | +dur26
Rune Pendant | rune | m | u | +res22 +cdr6 | +res36 +cdr10
Wolf's Tooth | wolf | m | u | on kill: stack t6 x5 +atk5 | on kill: stack t7 x6 +atk7
Blood Vial | drop | m | u | +leech6 | +leech10
Coin Necklace | coins | m | u | +gold35 | +gold60
Beast Totem | paw | m | u | +sum30 | +sum50
Healer's Charm | cross | m | u | +heal22 | +heal36
Eye of Power | crystalball | m | r | sig +echo16 | sig +echo27
Heart of the Party | heart | m | r | aura2.6: +dmg9 +atk5 | aura2.8: +dmg14 +atk8
Time-Worn Dial | clock | m | r | on sig 16%: reset; +cdr6 | on sig 26%: reset; +cdr10
Prismatic Tear | gem | m | r | flag kindall; +dmg12 | flag kindall; +dmg22
Crown of Thorns and Gold | crown | m | r | +dmg25 -hp10 | +dmg40 -hp10
`;
export const SLOT = { w: 'Weapon', a: 'Armour', m: 'Charm' };
export const GEAR = G.trim().split('\n').map(l => { const [n, g, s, t, a, b] = l.split('|').map(q => q.trim()); return { id: 'g-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), n, g: g === 'pawn' ? 'person' : g, slot: s, t, code: a, up: b, set: 'gear' }; });
export const gearWords = (q, plus) => describe(split(plus && q.up ? q.up : q.code).hero, {}).replace(/Its signature ability/g, 'Its named ability').replace(/its signature ability|the signature ability/g, 'its named ability').replace(/by Its named/g, 'by its named');
// ---------- potions and scrolls: used once, in a battle ----------
// party: every tower has this for so many seconds. cast: struck from nowhere, at the spot you tap. do: something plain
const P = `
Potion of Strength | potion | c | party 20 | +dmg40
Potion of Haste | wind | c | party 20 | +atk45
Potion of Iron | shield | c | party 25 | +dr25 +arm40
Potion of Focus | brain | c | party 25 | +cdr50 +res60
Healing Draught | heart | c | do heal70 |
Potion of Precision | crosshair | c | party 20 | +crit30 +critx40
Oil of Thorns | thorn | c | party 30 | +thorns150
Fire Oil | flame | u | party 25 | base add: burn.35 t4; +fire25
Frost Oil | snow | u | party 25 | on hit 30%: chill2; +frost25
Venom Oil | flask | u | party 25 | base add: poison.18 n1; +poison25
Potion of the Leech | drop | u | party 20 | +leech18
Potion of Giants | bear | u | party 25 | +hp60 +dmg20
Smoke Bomb | cloud | u | do stealth6 |
Potion of Echoes | shell | r | party 20 | sig +echo60
Potion of Rage | fist | r | party 15 | +dmg60 +atk40; on attack: hurt.6
Elixir of Life | sun | r | do revive100 |
Bag of Gold | coins | c | do gold120 |
Mason's Mortar | wall | u | do keep12 |
Scroll of Fire | meteor | c | cast | burst9 fire r2.2, burn1 t5
Scroll of Frost | snow | c | cast | burst4 frost r2.8, freeze2.5
Scroll of Storms | bolt | c | cast | chain5 storm n9, shock6
Scroll of Roots | vine | c | cast | burst2 poison r3, root3.5, weak30 t6
Scroll of Banishing | spiral | u | cast | burst3 arcane r2.4, rewind5
Scroll of Hail | rain | u | cast | rain3 frost n16 r3, chill2
Scroll of Doom | skull | u | cast | burst2 shadow r2.6, doom9 t5, hex8
Scroll of Judgement | scales | u | cast | burst8 holy r2, mark30 t8, stun1.5
Scroll of Fear | ghost | u | cast | burst2 shadow r3.4, fear3
Scroll of the Pit | tornado | r | cast | zone4 arcane r2.6 t8, pull1, slow40 t2
Scroll of the Wyrm | dragon | r | cast | roll14 fire, burn1.5 t6
Scroll of Ending | tomb | r | cast | burst6 shadow r2.8, execute25
`;
export const POTIONS = P.trim().split('\n').map(l => { const [n, g, t, how, code] = l.split('|').map(q => q.trim()), [k, v] = how.split(/\s+/); return { id: 'p-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), n, g, t, k, v: k === 'party' ? +v : v, code, set: 'potion', scroll: k === 'cast' }; });
const DO = { heal: v => `Every tower regains ${v}% of its health at once.`, stealth: v => `Every tower vanishes for ${v} s: enemies look elsewhere, and their next blow is sure to be critical.`, revive: () => 'Every fallen tower gets up at full health.', gold: v => `Gain ${v} gold now.`, keep: v => `Repair the keep by ${v}.` };
export function potionWords(p) { if (p.k === 'do') { const m = /^([a-z]+)(\d+)$/.exec(p.v); return DO[m[1]](+m[2]); } if (p.k === 'party') return `Every tower, for ${p.v} s: ` + describe(p.code, {}).replace(/Its signature ability/g, 'Its named ability'); const t = describe('act9: ' + p.code, {}).replace(/^Every 9\ss: /, ''); return cap(t).replace(/around one enemy/, 'around the spot').replace('for ', 'for ') + ' Strength follows the wave.'; }
// ---------- ready-made sets to begin an Endless game with ----------
export const SETS = [
  { n: 'Honest Work', d: 'A little of everything.', r: ['whetstone', 'padded-vest', 'quick-gloves', 'winding-key', 'tithe-box'] }, { n: 'Fire and Oil', d: 'Everything burns.', r: ['ember-jar', 'bellows', 'matchbox', 'pot-of-tar', 'bitter-root'] }, { n: 'Deep Winter', d: 'Slow them, freeze them, break them.', r: ['cold-glass', 'hoarfrost-pin', 'ice-pick', 'frozen-clock', 'slow-candle'] }, { n: 'Storm Season', d: 'Lightning on every fourth blow.', r: ['copper-wire', 'tuning-fork', 'jar-of-storms', 'water-skin', 'quick-gloves'] },
  { n: 'The Long Sickness', d: 'Poison, bleeding, patience.', r: ['green-vial', 'rat-poison', 'snake-oil', 'rusty-hook', 'bitter-root'] }, { n: 'Open Sores', d: 'Crits that keep on hurting.', r: ['lucky-coin', 'sharp-nail', 'rusty-hook', 'red-chalk', 'table-salt'] }, { n: 'Full Purse', d: 'Rich first, strong later.', r: ['small-change', 'golden-goose', 'magpie-s-egg', 'miser-s-ledger', 'merchant-s-bell'] }, { n: 'Four Friends', d: 'One of each class, close together.', r: ['round-table', 'crown-of-four', 'general-s-baton', 'clean-bandage', 'signal-fire'] },
  { n: 'Good Company', d: 'Let others do the fighting.', r: ['dog-whistle', 'tin-whistle', 'wolf-collar', 'paper-golem', 'paper-angel'] }, { n: 'Glass and Knives', d: 'Very strong, and very easily broken.', r: ['glass-sword', 'bleeding-stone', 'sharp-nail', 'black-hood', 'vampire-s-tooth'] }, { n: 'The Wall', d: 'Nothing gets through.', r: ['iron-buckle', 'heavy-pauldron', 'gate-key', 'spare-shield', 'mirror-shield'] }, { n: 'The Alchemist\u2019s Shelf', d: 'Two kinds of trouble at once, all the time.', r: ['alchemist-s-index', 'book-of-fusions', 'water-skin', 'pot-of-tar', 'bent-pin'] },
];
export const byId = new Map(); for (const q of [...RELICS, ...ANCIENTS.flatMap(a => a.relics), ...GEAR, ...POTIONS]) { if (byId.has(q.id)) throw Error('twice: ' + q.id); byId.set(q.id, q); }
