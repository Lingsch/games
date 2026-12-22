// Wayfarer: the armoury (Build 16.33). Every design in art/gear/x that is its own weapon or shield, and where it is found.
// A metal tier or a spell staff already has an item; those only take their own model here. The rest belong to the Far Lands:
// each zone makes arms its own way, and they turn up there first, in a few smiths' shops nearer home, and now and then in a
// good chest. Zone, how hard its metal bites (1 is iron), what wearing or holding it does, then its things: id, name, words.
import { ITEMS, LOOT } from './data.js';
import { NPCS } from './people.js';
import { X } from './core.js';
import * as R from './rules.js';
import { GEARX } from './gearlist.js';

const W = { dagger: [5, 1.55, 1.25, 2, 10, 'blade'], sword: [11, 1, 1.75, 8, 30, 'blade'], axe: [12, .92, 1.6, 10, 28, 'hafted'], mace: [13, .86, 1.55, 12, 30, 'hafted'], hammer: [20, .62, 1.95, 22, 45, 'hafted', 1], spear: [11, 1.02, 2.5, 9, 24, 'spear'], bow: [10, 1, 40, 5, 30, 'archery', 1], staff: [7, 1.05, 2.2, 6, 40, 'spear', 1] };
const LOOKS = { dagger: 'dagger', sword: 'sword', axe: 'axe', mace: 'mace', hammer: 'hammer', spear: 'spear', bow: 'bow', staff: 'staff' };
export const ARMS = {
  frost: [1.45, { resFrost: 15 }, [
    ['w_sword_frost', 'Jawbone Sword', 'Cut from the jaw of a whale, with a core of clear ice that has not melted. The Marches bury their dead with these.'],
    ['w_dagger_frost', 'Icicle Dagger', 'Old glacier ice bound in bone and fur. It is cold in the hand and colder in a wound.'],
    ['w_axe_frost', 'Fjord Axe', 'A long-bearded axe from the ice roads, made to hook the top of a shield and pull.'],
    ['w_spear_frost', 'Narwhal Spear', 'One whole tusk on an ash shaft. The hunter cut a notch for each winter he came home.'],
    ['w_hammer_frost', 'Mammoth-Tooth Maul', 'A single grinding tooth, banded with iron. The herds that grew such teeth are gone.'],
    ['w_bow_frost', 'Antler Bow', 'Two antlers from the same stag, steamed, bent and bound at the grip.'],
    ['sh_frost', 'Whale-Rib Shield', 'Sealskin over ribs, with ice set in the boss. It is lighter than oak and does not split.', 13, 7]]],
  storm: [1.3, { fortSt: 10 }, [
    ['w_sword_storm', 'Boarding Cutlass', 'Short enough for a crowded deck. The guard is a ship\'s wheel, cut down.'],
    ['w_axe_storm', 'Boarding Axe', 'One side for rigging, one side for men. There is a loop for the wrist, because decks are wet.'],
    ['w_spear_storm', 'Whaler\'s Harpoon', 'Barbed iron and forty feet of line. It was never meant to come back out.'],
    ['w_hammer_storm', 'Anchor Maul', 'A small anchor with the shank rebound for two hands. The barnacles are still on it.'],
    ['sh_storm', 'Hull-Plank Shield', 'Seven planks from the side of a ship, and the port-light that was set in them.', 16, 11]]],
  isles: [1.3, { fortSt: 10 }, [
    ['w_dagger_isles', 'Shark-Tooth Knife', 'Seven teeth lashed into driftwood. It does not cut cleanly and is not supposed to.'],
    ['w_mace_isles', 'Shark-Tooth Club', 'A war club edged with teeth. Each family carves its own line of waves down the face.'],
    ['w_hammer_isles', 'Ancestor Paddle', 'A steering paddle, carved with the face of the first of the family to use it.'],
    ['w_staff_isles', 'Conch Staff', 'A great shell on a sea-worn pole. Held to the ear it gives the sound of one particular beach.', { fortMp: 40, waterBr: 1 }],
    ['w_bow_isles', 'Driftwood Bow', 'Salt-hard wood strung with gut. The curve is the one the sea gave it.'],
    ['sh_isles', 'Turtle-Shell Shield', 'The shell of a turtle that died of age. Its people asked first.', 15, 8]]],
  plains: [1.3, { swift: 3 }, [
    ['w_sword_plains', 'Rider\'s Sabre', 'Long, light and curved to leave a body as easily as it enters. Made to be used at a gallop.'],
    ['w_spear_plains', 'Banner Lance', 'A lance with its clan\'s colours under the point, so the dead know who came.'],
    ['w_mace_plains', 'Hoof Mace', 'A bronze-shod hoof on a haft. It is cast from the first horse a rider loses.'],
    ['w_bow_plains', 'Horse Bow', 'Short and bent back on itself twice over, for shooting from the saddle in any direction.'],
    ['sh_plains', 'Hide Shield', 'Horsehide over willow, laced while wet. It turns a blade and weighs almost nothing.', 11, 5]]],
  sands: [1.45, { resFire: 10 }, [
    ['w_sword_sands', 'Dune Scimitar', 'Broad at the end where the weight does the work. The stones along the spine are river turquoise.'],
    ['w_dagger_sands', 'Court Dagger', 'Worn in the front of the belt at the Sand Courts. Drawing it is an answer in law.'],
    ['w_spear_sands', 'Sun Spear', 'Carried by the guards of the sun temples. The disc is polished every dawn.'],
    ['w_hammer_sands', 'Watcher\'s Maul', 'Temple sandstone, with the open eye cut on both faces. Used to break the seals on tombs.'],
    ['w_staff_sands', 'Cobra Staff', 'Gold and black wood. The cobra is the mark of the physicians of the Sand Courts.', { fortMp: 45, resPoison: 20 }],
    ['w_bow_sands', 'Oryx-Horn Bow', 'Two horns joined by a gold grip. It is stiff, and it is accurate.'],
    ['sh_sands', 'Sun-Court Shield', 'Enamel and gilt over bronze. In a line of forty they are meant to blind.', 17, 10]]],
  canyon: [1.3, { fortSt: 10 }, [
    ['w_dagger_canyon', 'Canyon Knife', 'A heavy clipped blade on a stag-horn grip. On the Frontier it is a tool first.'],
    ['w_axe_canyon', 'Mesa Hatchet', 'Pipe-steel on hickory, with beads for each season on the trail.'],
    ['w_mace_canyon', 'Cactus Club', 'A cured and hardened cactus with the needles left on. The first outcasts had nothing else.'],
    ['w_hammer_canyon', 'Cask Maul', 'A powder cask filled with lead shot and bound twice. The old powder-mark still shows on the side.'],
    ['w_bow_canyon', 'Cactus-Rib Bow', 'The wooden rib of a tall cactus, backed with snakeskin and hung with the rattles.']]],
  jungle: [1.45, { resPoison: 15 }, [
    ['w_sword_jungle', 'Obsidian-Toothed Sword', 'Black glass set in hardwood. It breaks on armour and opens everything else.'],
    ['w_dagger_jungle', 'Jade Dagger', 'Ground from one piece. The jaguar on the guard has watched eleven priests grow old.'],
    ['w_mace_jungle', 'Harvest-God\'s Mace', 'Gold kernels round a stone core. It is carried ahead of the first cutting, and used in the second war.'],
    ['w_spear_jungle', 'Feathered Spear', 'Obsidian, and the feathers of three birds. One of the three is no longer found.'],
    ['w_bow_jungle', 'Serpent Bow', 'Painted as two snakes that meet at the hand.'],
    ['sh_jungle', 'Jaguar Shield', 'Carved from one plank and painted new each year. The teeth are real.', 14, 7]]],
  river: [1.45, { fortMp: 10 }, [
    ['w_sword_river', 'River Court Sword', 'Straight, narrow and very sharp. The jade in the guard is a rank.'],
    ['w_mace_river', 'Lotus Mace', 'A flower in lacquered steel. The petals are the flanges.'],
    ['w_spear_river', 'Dragon Glaive', 'A broad curved blade held in the jaws of a river-dragon.'],
    ['w_staff_river', 'Carp Staff', 'The carp that climbed the falls, at the moment before it changed.', { fortMp: 45 }],
    ['w_bow_river', 'Bamboo Bow', 'Split bamboo, glued, bound and left for ten years before the first string.'],
    ['sh_river', 'Cane Shield', 'Woven cane, oiled and painted with waves. An arrow stops in it and stays there.', 11, 4]]],
  fen: [1.3, { resPoison: 15 }, [
    ['w_dagger_fen', 'Reed-Cutter', 'A hooked blade for thatching reed. The inside edge does the cutting.'],
    ['w_hammer_fen', 'Bog-Oak Maul', 'Oak that lay four thousand years in black water, and is harder than iron for it.'],
    ['w_spear_fen', 'Eel Spear', 'Five barbed tines on a pole, made for black water where you cannot see what you strike.']]],
  peaks: [1.5, { resFrost: 10, fortSt: 5 }, [
    ['w_dagger_peaks', 'Hill Knife', 'Heavy toward the point and bent forward. By custom it is never drawn for show.'],
    ['w_axe_peaks', 'Climber\'s Axe', 'A toothed pick for ice, an adze for steps, and a rope that has held.'],
    ['w_mace_peaks', 'Temple Bell Mace', 'A bronze bell with the clapper pinned. It still sounds, once, on a good blow.'],
    ['w_hammer_peaks', 'Prayer-Drum Maul', 'A shrine drum on a war haft. Every turn of it is counted as a prayer.'],
    ['w_spear_peaks', 'Guide\'s Spear', 'Bell, hook, point and flags. The high paths have killed people carrying less.']]],
  fire: [1.7, { resFire: 20 }, [
    ['w_dagger_fire', 'Flame Dagger', 'The blade was drawn hot from a vent and never let cool the usual way.'],
    ['w_axe_fire', 'Basalt Axe', 'Black stone with fire still moving in the cracks.'],
    ['w_hammer_fire', 'Magma Maul', 'A boulder held in iron claws. The inside has not set.'],
    ['w_bow_fire', 'Ember Bow', 'Kiln-black limbs with a seam of heat down each. The string is woven glass.'],
    ['sh_fire', 'Crust Shield', 'Plates of cooled rock over something still hot.', 20, 14]]],
  sky: [1.5, { swift: 5 }, [
    ['w_sword_sky', 'Winged Sword', 'Carried by the wardens of the high moorings. The wings on the guard are shed feathers, gilded.'],
    ['w_staff_sky', 'Weathervane Staff', 'It turns by itself a little before the wind does.', { fortMp: 45, swift: 4 }],
    ['w_bow_sky', 'Feather Bow', 'Fletched along both limbs. It makes no sound at all.'],
    ['sh_sky', 'Sky-Silk Shield', 'Lacquered silk stretched on lath. In a high wind it takes some of your weight.', 10, 3]]],
  elder: [1.55, { fortHp: 10 }, [
    ['w_sword_elder', 'Leaf Sword', 'Grown, not forged. It was watered for ninety years.'],
    ['w_axe_elder', 'Rootbound Axe', 'A flint head held by a living root. It can be broken, but not pulled apart.'],
    ['w_hammer_elder', 'Stump Maul', 'Cut from a tree that fell by itself. The Woods do not permit the other kind.'],
    ['w_bow_elder', 'Living Bow', 'It puts out leaves in spring and has to be pruned.'],
    ['sh_elder', 'Oak-Leaf Shield', 'One leaf from the oldest oak. The stalk is as thick as a wrist.', 16, 6]]],
  dead: [1.7, { fortMp: 10 }, [
    ['w_sword_dead', 'Grave-Warden\'s Sword', 'The wardens of the Marches kept the dead in, once. This was the badge and the means.'],
    ['w_axe_dead', 'Marches Scythe', 'For barley, before the war. There is a line of cold light along the back of the blade now.'],
    ['w_mace_dead', 'Skull Mace', 'Two skulls, back to back, with a cold light in both.'],
    ['sh_dead', 'Coffin-Lid Shield', 'The plate gives a name and two dates. The second has been scratched out.', 19, 12]]],
  machine: [1.65, { fortDmg: 3 }, [
    ['w_sword_machine', 'Saw Sword', 'A bar of saw-teeth off a cutting machine, given a guard and a grip.'],
    ['w_dagger_machine', 'Spring Dagger', 'Wound at the pommel. The blade comes forward the last inch by itself.'],
    ['w_axe_machine', 'Wheel-Saw Axe', 'A round saw and the engine that drove it, on one pole.'],
    ['w_mace_machine', 'Gear Mace', 'Four gears on one shaft, rusted solid.'],
    ['w_hammer_machine', 'Piston Maul', 'The cylinder still holds pressure. It lets a little go each time it lands.'],
    ['w_spear_machine', 'Drill Lance', 'A rock drill, cut from its frame.'],
    ['w_staff_machine', 'Staff of the Count', 'One of the counting-machines had this at its centre. The hands still move, and not in hours.', { fortMp: 50, fortDmg: 3 }],
    ['w_bow_machine', 'Leaf-Spring Bow', 'Cart springs, pulleys and wire. It is ugly, and it shoots very straight.'],
    ['sh_machine', 'Boiler-Door Shield', 'Riveted plate with the grate still in it. Behind the bars something is lit.', 21, 16]]],
  under: [1.6, { fortMp: 12 }, [
    ['w_sword_under', 'Crystal Sword', 'It was found this shape, standing in the floor of a cave.'],
    ['w_mace_under', 'Geode Mace', 'Plain grey stone, broken open. The colour was inside the whole time.'],
    ['w_hammer_under', 'Stonecap Maul', 'A mushroom the size of a table that turned to stone where it stood.'],
    ['w_spear_under', 'Stalactite Spear', 'Nine thousand years of dripping water, and then somebody took it down.'],
    ['w_staff_under', 'Glowcap Staff', 'The caps open wider in the dark. They lean toward anyone who casts near them.', { fortMp: 50, nightEye: 1 }],
    ['w_bow_under', 'Silk-Strung Bow', 'Strung with cave-spider silk, which does not fray and does not stretch in the wet.'],
    ['sh_under', 'Mushroom-Cap Shield', 'Tough, light and slightly soft. It takes the weight out of a blow.', 15, 5]]],
  shire: [1.15, { fortHp: 8 }, [
    ['w_dagger_shire', 'Orchard Knife', 'A pruning knife with wheat-ears down the blade. Given at the end of an apprenticeship.'],
    ['w_axe_shire', 'Slaughterman\'s Cleaver', 'Made for beef, and heavy enough for anything. The hole is to hang it by.'],
    ['w_mace_shire', 'Millstone Mace', 'A hand-mill\'s upper stone, hooped with iron.'],
    ['w_hammer_shire', 'Boundary-Stone Maul', 'It stood at the corner of a field for three hundred years. Two families fought over where.'],
    ['w_spear_shire', 'Hay Fork', 'Three iron tines on an ash pole. The Shires have fought their wars with these.'],
    ['w_staff_shire', 'Scarecrow Staff', 'It kept birds off a field for forty years. The light in the head was put there later.', { fortMp: 30, fortHp: 8 }],
    ['sh_shire', 'Barrel-Head Shield', 'The end of a cider barrel with a strap on the back and the wheat-sheaf painted on.', 11, 8]]],
  empire: [1.55, { fortHp: 12 }, [
    ['w_sword_empire', 'Legion Sword', 'Short, wide and plain. It took most of a continent.'],
    ['w_axe_empire', 'Magistrate\'s Axe', 'Rods bound round an axe. The rods were for small offences.'],
    ['w_hammer_empire', 'Column Maul', 'A drum from a fallen colonnade. Someone has kept the gilding bright.'],
    ['w_spear_empire', 'Legion Javelin', 'A soft iron neck, made to bend in a shield so it cannot be thrown back.'],
    ['sh_empire', 'Legion Shield', 'Tall and curved, to stand edge to edge with the next one. There is no next one now.', 20, 13]]],
  giant: [1.7, { feather: 10 }, [
    ['w_sword_giant', 'Giant\'s Needle', 'From a sewing box in Giant Country. The guard is the thimble.'],
    ['w_axe_giant', 'Giant\'s Razor', 'A giant\'s folding razor, set open and bound that way.'],
    ['w_hammer_giant', 'Giant\'s-Tooth Maul', 'A back tooth, shed at about the age of seven.'],
    ['w_spear_giant', 'Giant\'s Fork', 'Silver plate. The family mark on the handle is as long as a hand.'],
    ['sh_giant', 'Giant\'s Button', 'Carved horn, dyed blue, with the thread still through it.', 18, 9]]],
  bright: [1.5, { charm: 5 }, [
    ['w_sword_bright', 'White-Harbour Sword', 'Bronze, leaf-shaped, with a dolphin at the pommel for luck at sea.'],
    ['w_axe_bright', 'Twin Axe', 'Two blades, back to back. In the island temples it is carried by women and never sharpened. This one is sharp.'],
    ['w_bow_bright', 'Lyre Bow', 'It has a second pair of strings, and they are in tune.'],
    ['sh_bright', 'Octopus Shield', 'Painted for a captain who said it was the only thing in the sea that ever frightened him.', 16, 9]]],
  market: [1.4, { charm: 5 }, [
    ['w_sword_market', 'Nine-Smith Sword', 'Three broken swords made into one by nine different smiths. Each has signed it.'],
    ['w_dagger_market', 'Punch Dagger', 'Held across the knuckles. It is made to go through mail.'],
    ['w_mace_market', 'Ten-Weight Mace', 'The standard ten-weight of the Thousand Markets. A trader with false weights was judged by it, and punished with it.'],
    ['w_hammer_market', 'Counting-House Maul', 'An iron strongbox filled with lead, carried by the guards of the counting houses.'],
    ['w_spear_market', 'Parasol Spear', 'Oiled silk furled round a spear. Caravan guards carry them where weapons are not allowed.']]],
  dream: [1.8, { fortMp: 20 }, [
    ['w_sword_dream', 'Moonwake Sword', 'The light on the water behind a boat, taken up and given a handle.'],
    ['w_dagger_dream', 'Mirror Shard', 'You are in it. You are not doing what you are doing.'],
    ['w_axe_dream', 'Crescent Axe', 'It is thinner on some nights than on others.'],
    ['w_mace_dream', 'Hourglass Mace', 'The sand runs up.'],
    ['w_hammer_dream', 'Moon Maul', 'Very old, very heavy, and pale on one side only.'],
    ['w_spear_dream', 'Lamplighter\'s Spear', 'There is a town where the stars are lit by hand. This was the pole.'],
    ['w_staff_dream', 'Star-Catcher', 'Three small lights hang from it. There were four.', { fortMp: 60, spellK: 5 }],
    ['w_bow_dream', 'Crescent Bow', 'The arrow arrives slightly before it is loosed.'],
    ['sh_dream', 'Sleeping-Moon Shield', 'Whatever strikes it is a little calmer afterward.', 18, 6]]],
  godbones: [1.75, { fortDmg: 4 }, [
    ['w_sword_godbones', 'Rib Sword', 'One of the smaller ribs, ground to an edge. There are shells in it from before there was a sea here.'],
    ['w_dagger_godbones', 'Ammonite Dagger', 'Flint and a coiled shell, on the finger-bone of something with a great many fingers.'],
    ['w_axe_godbones', 'Jawbone Axe', 'The teeth were already sharp.'],
    ['w_mace_godbones', 'Spine Mace', 'Three joints of a back. They still move against each other.'],
    ['w_hammer_godbones', 'Knucklebone Maul', 'One of twenty-eight. The hand has never been found.'],
    ['w_bow_godbones', 'Spur Bow', 'A pair of ribs, joined at the breastbone and strung.'],
    ['sh_godbones', 'Scale Shield', 'A single scale. It has rings, like a tree, and more of them.', 21, 10]]],
  hive: [1.5, { fortSt: 15 }, [
    ['w_dagger_hive', 'Stinger Dagger', 'Amber over a queen\'s guard sting. Two barbs.'],
    ['w_mace_hive', 'Dipper Mace', 'The great honey-dipper from a royal store. The wax in the grooves has set like stone.'],
    ['w_hammer_hive', 'Skep Maul', 'A straw hive packed with river stones and sealed with wax.'],
    ['w_spear_hive', 'Sting Spear', 'The palace guard carry these. The wings are from the one who carried it before.'],
    ['w_bow_hive', 'Wing Bow', 'It hums before you touch the string.'],
    ['sh_hive', 'Comb Shield', 'Wax hardened with resin, cell by cell. It mends itself in warm weather.', 14, 6]]],
};
const kindIn = id => id.startsWith('sh_') ? 'shield' : id.split('_')[1];
for (const zone in ARMS) { const [k, zfx, list] = ARMS[zone], v = Math.pow(k, 4.2);
  for (const [id, name, d, a, wt] of list) { if (ITEMS[id]) continue; const t = kindIn(id);
    if (t === 'shield') { ITEMS[id] = { id, name, type: 'shield', ar: a, wt, val: Math.round(30 * v * (a / 14)), look: { type: a > 14 ? 'kite' : 'round', art: id, col: 0x8a5a2a }, cls: wt > 9 ? 'heavy' : 'light', fx: zfx, zone, d }; continue; }
    const b = W[t]; ITEMS[id] = { id, name, type: 'weapon', wtype: t, dmg: Math.round(b[0] * k), spd: b[1], reach: b[2], wt: b[3], val: Math.round(b[4] * v), sk: b[5], twoH: b[6], look: { type: LOOKS[t], art: id, col: 0xcfd8e0 }, fx: t === 'staff' ? a : zfx, zone, d }; } }
{ const set = (id, o) => ITEMS[id] && Object.assign(ITEMS[id], o);
  set('w_axe_dead', { twoH: 1, dmg: 27, spd: .8, reach: 2.2, wt: 9 }); set('w_axe_giant', { twoH: 1, dmg: 28, spd: .74, reach: 1.9, wt: 15 }); set('w_sword_giant', { reach: 2.15, spd: 1.08, dmg: 17, wt: 5 }); set('w_sword_empire', { reach: 1.55, spd: 1.1 }); set('w_sword_plains', { spd: 1.1 }); set('w_bow_plains', { spd: 1.12 }); }
// tiers, staves: the item was here first, and now has a shape of its own
for (const id of GEARX) { const d = ITEMS[id]; if (d?.look && !d.look.art) d.look.art = id; }

// ---------- where they are found ----------
export const ARM_IDS = Object.values(ARMS).flatMap(a => a[2].map(x => x[0]));
for (const id of ARM_IDS) LOOT.chestGood.push([id, .0035]);
const sell = (who, list) => { const n = NPCS[who]; if (!n) return; const s = n.sells = n.sells || []; for (const id of list) if (ITEMS[id] && !s.some(x => x[0] === id)) s.push([id, 1]); };
const of = z => ARMS[z][2].map(x => x[0]);
sell('gorm', of('storm')); sell('brann', of('canyon')); sell('oro', of('jungle')); sell('hetta', ['w_axe_steel', 'w_mace_steel', 'w_dagger_steel', 'w_spear_steel', 'w_dagger_shire', 'w_axe_shire', 'w_mace_shire', 'w_spear_shire', 'sh_shire']);
// What a land makes. `farPrize` is the one thing its trouble was sitting on: the same thing every time you ask.
X.farArms = L => (ARMS[L?.zone] ? of(L.zone) : []);
X.farPrize = (L, n = 0) => { const a = X.farArms(L); return a.length ? a[(L.gx * 7 + L.gy * 13 + L.level + n * 5) % a.length] : null; };
// Settle a land and whoever rules it gives you something made there. A few of its things are for sale on the square, too.
X.farGift = L => { const id = X.farPrize(L, 1), d = ITEMS[id]; if (!d) return; R.addItem(id, 1); setTimeout(() => X.toast?.(`${L.ruler.title} ${L.ruler.name} gives me the ${d.name}.`, 'quest'), 1800); R.journal(`${L.ruler.title} ${L.ruler.name} of ${L.town} gave me the ${d.name}.`); };
export const farSeller = L => { const f = L.folkNames.slice(0, 5), i = f.findIndex(p => /smith|armou?r|trader|merchant|pedlar|peddler|tinker|broker|shop|chandler|maker/i.test(p.trade || '')); return i < 0 ? 1 : i; };
X.farTrade = (c, i, back) => { const L = c.far, a = X.farArms(L), key = 'farshop_' + c.id, n = { id: key, name: L.folkNames[i].name, faction: 'none', gold: 260 + L.level * 25, buys: ['weapon', 'armor', 'shield', 'misc', 'ingr', 'potion'], sells: [...a.map(id => [id, 1]), ['p_heal', 3], ['p_mana', 2], ['arrow_steel', 30], ['torch', 3], ['lockpick', 3]] };
  X.barter?.({ key, npc: n, farBack: back, talking: false }); };
X.armoryTest = { ARMS, ARM_IDS };
