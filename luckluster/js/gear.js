// What gear is called in each land, which picture it has in the menus, and how it looks on the wizard who wears it.
// name: [picture, look]. For a weapon the look is a staff (hero.js, STAFFS); for a robe, one of the robes; for an offhand, what is held: 0 orb, 1 book, 2 lantern.
export const GEAR = {
  duhrmarrow: {
    weapon: { 'Ashwood Wand': ['w_staff_oak', 0], 'Bog-Oak Staff': ['w_staff_under', 19], 'Barrow Rod': ['w_staff_gravechill', 12], 'Reedwhistle Wand': ['w_staff_sky', 2], 'Iron-Shod Staff': ['w_staff_spark', 6] },
    offhand: { 'Cracked Orb': ['x_marble', 0], 'Tide Tome': ['tome_shaping_1', 1], 'Grave Lantern': ['lantern', 2], 'Rune Ledger': ['x_ledger', 1], 'Mudglass Orb': ['gem_jade', 0] },
    robe: { 'Fen Robe': ['c_robe_fen', 12], 'Moss-Hemmed Robe': ['c_robe_elder', 8], 'Ledger Robe': ['c_robe_scholar', 1], 'Tarred Coat': ['c_robe_dead', 11], 'Gravecloth Robe': ['c_robe_dead', 11] },
    ring1: { 'Copper Band': ['j_ring_copper'], 'Bone Ring': ['x_mothring'], 'Reed Ring': ['x_cranering'], 'Signet': ['j_ring_gold'], 'Drowned Band': ['j_ring_jade'] },
    amulet: { 'Shell Charm': ['x_bonecharm'], 'Rune Pendant': ['j_amulet_silver'], 'Tooth Necklace': ['j_amulet_bone'], 'Coin Amulet': ['j_amulet_gold'], 'Barrow Torc': ['j_amulet_silver'] },
    shoes: { 'Bog Boots': ['a_boots_fen'], 'Wading Shoes': ['a_mereboots'], 'Soft Slippers': ['c_shoes'], 'Hobnail Boots': ['a_boots'], 'Reed Sandals': ['a_clogs_river'] } },
  brannoch: {
    weapon: { 'Charred Staff': ['w_staff_fireball', 1], 'Cinder Rod': ['w_staff_firebolt', 1], 'Thornwood Wand': ['w_staff_shire', 18] },
    offhand: { 'Smoke Censer': ['wicklamp_lit', 2], 'Ember Orb': ['gem_garnet', 0], 'Ash Primer': ['tome_blast_1', 1] },
    robe: { 'Singed Robe': ['c_robe_fire', 4], 'Sootcloth Mantle': ['c_robe_conj', 3], 'Bark Robe': ['c_robe_elder', 8] },
    ring1: { 'Coal Ring': ['j_ring_garnet'], 'Ember Band': ['j_ring_garnet'], 'Thorn Loop': ['j_ring_copper'] },
    amulet: { 'Ash Locket': ['j_amulet_ruby'], 'Cinder Charm': ['j_amulet_amber'], 'Antler Pendant': ['j_amulet_bone'] },
    shoes: { 'Ashwalkers': ['a_boots_canyon'], 'Charred Boots': ['a_boots_dead'], 'Fireproof Clogs': ['a_clogs_river'] } },
  glasmuir: {
    weapon: { "Glassblower's Rod": ['w_staff_icespear', 7], 'Prism Staff': ['w_staff_river', 17], 'Dune Crook': ['w_staff_sands', 16], 'Sunfused Wand': ['w_staff_sunlance', 13] },
    offhand: { 'Lens of Glasmuir': ['j_keeperlens', 0], 'Sand Codex': ['tome_shaping_2', 1], 'Prism Orb': ['gem_diamond', 0], 'Mirror Lantern': ['wicklamp', 2] },
    robe: { 'Dune Robe': ['c_robe_sands', 14], 'Mirror-Hemmed Robe': ['c_robe_illusion', 7], 'Sun-Bleached Robe': ['c_robe_lamp', 10], 'Glassweave Robe': ['c_robe_frost', 5] },
    ring1: { 'Fused Ring': ['j_ring_sapphire'], 'Sandglass Band': ['j_ring_gold'], 'Prism Loop': ['j_ring_diamond'], 'Scorpion Ring': ['j_ring_garnet'] },
    amulet: { 'Shard Pendant': ['j_amulet_silver'], 'Sun Disc': ['j_amulet_gold'], 'Wyrmscale Charm': ['j_amulet_pearl'], 'Eye of Glass': ['j_keeperlens'] },
    shoes: { 'Glasswalkers': ['a_boots_sands'], 'Dune Sandals': ['a_sandals_empire'], 'Sandsilk Slippers': ['c_shoes'], 'Shard-Soled Boots': ['a_boots_frost'] } },
  vhalkenn: {
    weapon: { 'Stormglass Staff': ['w_staff_lightning', 6], 'Rime Rod': ['w_staff_frost', 7], 'Choir Pipe': ['w_staff_isles', 8], 'Weathervane Staff': ['w_staff_sky', 2] },
    offhand: { 'Thunder Primer': ['tome_blast_3', 1], 'Rime Orb': ['gem_sapphire', 0], "Bellringer's Lantern": ['wicklamp_lit2', 2], 'Hymnal of the Choir': ['b_hymn', 1] },
    robe: { 'Rime-Laced Robe': ['c_robe_frost', 5], 'Storm Coat': ['c_robe_blue', 2], 'Choir Vestment': ['c_robe_silk', 16], 'Ramswool Robe': ['c_robe_peaks', 13] },
    ring1: { 'Horn Ring': ['x_mothring'], 'Thunder Band': ['j_ring_sapphire'], 'Frostbitten Band': ['j_ring_silver'], 'Echo Ring': ['j_ring_jade'] },
    amulet: { 'Bell Charm': ['x_bell'], 'Ramhorn Torc': ['j_amulet_bone'], 'Stormcrow Feather': ['x_crowfeather'], 'Icebound Locket': ['j_coldtide'] },
    shoes: { 'Snowshoes': ['a_boots_frost'], 'Cragwalkers': ['a_boots_storm'], 'Ramhide Boots': ['a_boots_plains'], 'Cloudstep Shoes': ['a_boots_sky'] } },
  teskaroth: {
    weapon: { "Runewright's Staff": ['w_staff_chainlight', 9], 'Quill Staff': ['w_staff_callwolf', 10], 'Cog Rod': ['w_staff_machine', 11], 'Obelisk Wand': ['w_staff_dream', 5] },
    offhand: { 'First Primer': ['sb_rune', 1], 'Bound Lexicon': ['tome_binding_3', 1], 'Inkwell of the Index': ['x_inkwell', 0], 'Reading Lamp': ['wicklamp_lit3', 2] },
    robe: { 'Scriptorium Robe': ['c_robe_scholar', 1], 'Inkstained Robe': ['c_robe_conj', 3], 'Constellation Robe': ['c_robe_dream', 6], "Binder's Robe": ['c_robe_alter', 17] },
    ring1: { 'Seal Ring': ['j_ring_garnet'], 'Cipher Band': ['j_ring_jade'], 'Brass Loop': ['j_ring_gold'], 'Ink Band': ['j_deaconring'] },
    amulet: { 'Glyph Pendant': ['r_star'], 'Page Locket': ['j_amulet_pearl'], 'Bronze Eye': ['j_amulet_gold'], 'Quill Charm': ['x_quill'] },
    shoes: { 'Silent Slippers': ['c_shoes'], "Archivist's Shoes": ['a_boots_dream'], 'Bronze-Soled Boots': ['a_boots_machine'], 'Dust-Treaders': ['a_boots_canyon'] } },
  aurmouth: {
    weapon: { "Collector's Crook": ['w_staff_corwin', 15], 'Gilded Rod': ['w_staff_sunlance', 13], 'Hourglass Staff': ['w_staff_holyspark', 14], 'Caged Skull Staff': ['w_staff_raiseskel', 4] },
    offhand: { 'Open Ledger': ['x_ledger2', 1], 'Rewound Orb': ['gem_pearl', 0], 'Vault Lantern': ['wicklamp_lit3', 2], 'Tally Book': ['b_tally', 1] },
    robe: { 'Gilt Robe': ['c_robe_hive', 15], 'Sundial Robe': ['c_robe_alter', 17], "Clerk's Robe": ['c_robe_scholar', 1], 'Nightcount Robe': ['c_robe_dream', 6] },
    ring1: { "Founder's Signet": ['j_ring_gold'], "Debtor's Ring": ['j_ring_copper'], 'Hour Band': ['j_ring_diamond'], 'Vault Ring': ['j_ring_silver'] },
    amulet: { 'Coin of Passage': ['bonecoin'], 'Hour Charm': ['j_amulet_star'], 'Seal of Account': ['x_giltbill'], 'Rewound Locket': ['j_amulet_ruby'] },
    shoes: { 'Gilded Shoes': ['a_boots_elder'], "Vault-Keeper's Boots": ['a_boots_dead'], "Runner's Shoes": ['a_runners'], 'Backstep Boots': ['a_boots_dream'] } },
  vale: { weapon: { 'Green Branch': ['w_staff_shire', 18], 'Bone-Tipped Rod': ['w_staff_plains', 12], 'Riverstone Staff': ['w_staff_elder', 2] }, offhand: { 'Warm Stone': ['x_stones', 0], 'Fallen Star': ['x_star', 0], 'Firefly Lantern': ['lantern', 2] }, robe: { 'Hide Robe': ['c_robe_peaks', 13], 'Leaf Robe': ['c_robe_elder', 8], 'Reed Robe': ['c_robe_fen', 12] },
    ring1: { 'Horn Loop': ['x_mothring'], 'Braided Ring': ['x_cranering'], 'River Pebble Ring': ['j_ring_jade'] }, amulet: { 'First Tooth': ['j_amulet_bone'], 'Amber Drop': ['j_amulet_amber'], 'Painted Shell': ['x_bonecharm'] }, shoes: { 'Bark Shoes': ['a_boots_elder'], 'Hide Boots': ['a_boots_plains'], 'Grass Sandals': ['a_clogs_river'] } },
  shore: { weapon: { 'Coral Staff': ['w_staff_isles', 8], 'Driftwood Rod': ['w_staff_oak', 0], 'Narwhal Staff': ['w_staff_icespear', 7] }, offhand: { 'Unopened Pearl': ['gem_pearl', 0], 'Glow Jar': ['wicklamp_lit3', 2], 'Folded Kelp': ['tome_shaping_2', 1] }, robe: { 'Kelp Robe': ['c_robe_fen', 12], 'Foam Robe': ['c_robe_frost', 5], 'Scale Robe': ['c_robe_blue', 2] },
    ring1: { 'Pearl Ring': ['j_ring_diamond'], 'Shell Ring': ['j_ring_silver'], 'Urchin Band': ['j_ring_sapphire'] }, amulet: { 'Tide Charm': ['j_amulet_pearl'], 'Shark Tooth': ['j_amulet_bone'], 'Cold Lantern Charm': ['j_coldtide'] }, shoes: { 'Dry Boots': ['a_mereboots'], 'Sand Slippers': ['a_boots_sands'], 'Barnacled Boots': ['a_boots_fen'] } },
  tally: { weapon: { 'Counting Rod': ['w_staff_machine', 11], 'Black Needle': ['w_staff_dream', 5], 'Uncounted Staff': ['w_staff_holyspark', 14] }, offhand: { 'Blank Ledger': ['x_ledger2', 1], 'Still Eye': ['gem_diamond', 0], 'Zero': ['x_marble', 0] }, robe: { 'Tallied Robe': ['c_robe_alter', 17], 'Robe of No Number': ['c_robe_dream', 6], "Borrower's Robe": ['c_robe_conj', 3] },
    ring1: { 'Ring of One': ['j_ring_gold'], 'Remainder': ['j_ring_silver'], 'Carried Band': ['j_deaconring'] }, amulet: { 'First Coin': ['bonecoin'], 'Small Sum': ['j_amulet_star'], 'Hour Unspent': ['j_amulet_gold'] }, shoes: { 'Measured Shoes': ['a_boots_machine'], 'Quiet Boots': ['a_boots_dream'], 'Counted Steps': ['a_runners'] } },
};
// legendaries by id, sets by key
const ONE = { lantern: ['wicklamp_lit2', 2], whistle: ['x_windreed', 2], bogiron: ['j_ring_silver'], ledger: ['x_ledger2'], emberheart: ['x_livingember'], hourglass: ['w_staff_holyspark', 0], bloodglass: ['j_ring_garnet'], galeweave: ['a_boots_sky'], stonecutter: ['w_staff_nettlelash', 3], starborn: ['c_robe_dream', 6], pauper: ['x_tuppence'], wellspring: ['x_tidepearl', 0], twintongue: ['w_staff_chainlight', 9], cinderstep: ['a_boots_canyon'], thornmail: ['c_robe_elder', 8], fool: ['j_amulet_star'],
  stormneedle: ['w_staff_lightning', 6], finalclause: ['x_quill', 10], prismwand: ['w_staff_river', 17], echochamber: ['x_bell', 0], inkwell: ['x_inkwell', 0], winterheart: ['j_coldtide'], clockheart: ['j_amulet_star'], ninthbell: ['x_bell'], midas: ['j_ring_gold'], compound: ['j_ring_copper'], secondhour: ['c_robe_alter', 17], mirrorcoat: ['c_robe_illusion', 7], stormstep: ['a_boots_storm'], trackless: ['c_shoes'], tithe: ['j_deaconring'], lastpage: ['tome_necro_4', 1], firststaff: ['w_staff_shire', 18], lastacorn: ['x_heartseed', 0], hartstine: ['j_amulet_bone'], undertow: ['j_ring_sapphire'], lowtide: ['c_robe_blue', 2], greatpearl: ['x_tidepearl', 0], fifthstroke: ['w_staff_machine', 11], fullcount: ['j_amulet_gold'], countedboots: ['a_boots_machine'] };
const SET = { barrowmoor: { robe: ['c_robe_dead', 11], shoes: ['a_boots_dead'], amulet: ['j_amulet_bone'] }, cinderborn: { robe: ['c_robe_fire', 4], weapon: ['w_staff_fireball', 1], ring1: ['j_ring_garnet'] }, stormcaller: { offhand: ['tome_blast_4', 1], shoes: ['a_boots_storm'], ring1: ['j_ring_sapphire'] }, starreader: { amulet: ['j_amulet_star'], offhand: ['sb_rune', 1], robe: ['c_robe_dream', 6] },
  firstcomer: { robe: ['c_robe_elder', 8], ring1: ['x_cranering'], shoes: ['a_boots_elder'] }, glassbound: { weapon: ['w_staff_river', 17], amulet: ['j_keeperlens'], shoes: ['a_boots_sands'] }, stormchoir: { robe: ['c_robe_silk', 16], offhand: ['b_hymn', 1], ring1: ['j_ring_sapphire'] }, firstwright: { weapon: ['w_staff_machine', 11], offhand: ['sb_rune', 1], robe: ['c_robe_scholar', 1] }, ledgerbound: { ring1: ['j_ring_gold'], amulet: ['x_giltbill'], shoes: ['a_boots_elder'] } };
const ANY = { weapon: ['w_staff', 0], offhand: ['tome_blast_0', 1], robe: ['c_robe_plain', 0], ring1: ['j_ring_copper'], ring2: ['j_ring_copper'], amulet: ['j_amulet_bone'], shoes: ['a_boots'] }, EGG = { wisp: 'gem_jade', sprite: 'x_livingember', tide: 'gem_sapphire', storm: 'gem_diamond', sapling: 'x_heartseed', pebble: 'x_stones', crow: 'x_crowfeather', cat: 'b_cat', mimic: 'bonecoin', tome: 'b_ellbook' };
const BY = {}; for (const r in GEAR) for (const sl in GEAR[r]) for (const n in GEAR[r][sl]) BY[sl + ':' + n] = GEAR[r][sl][n];
const row = it => (it.uniq && ONE[it.uniq]) || (it.set && SET[it.set] && SET[it.set][it.slot]) || BY[(it.slot === 'ring2' ? 'ring1' : it.slot) + ':' + it.name] || ANY[it.slot] || ['x_ring'];
export const picOf = it => it.fam ? EGG[it.fam.kind] || 'f_egg' : row(it)[0];
export const lookOf = it => row(it)[1] || 0;
export const namesFor = (region, slot) => { const g = GEAR[region] || GEAR.duhrmarrow, sl = slot === 'ring2' ? 'ring1' : slot; let L = Object.keys(g[sl]); if (region === 'brannoch') L = [...L, ...Object.keys(GEAR.duhrmarrow[sl]).slice(0, 2)]; return L; };
export const allPics = () => { const S = new Set(['p_heal', 'p_mana', 'f_egg', 'gold', 'x_purse', 'x_writ', 'x_ledger', 'x_ledger2', 'b_rewind', 'b_tally', 'b_ellbook', 'x_receipt', 'x_sagaletter', 'scroll_binding_2', 'x_plans', 'b_tmap_vale', 'b_tmap_north', 'k_bank', 'k_crypt', 'r_flame', 'r_wind', 'r_stone', 'r_blood', 'r_star', 'x_star', 'x_die']); for (const r in GEAR) for (const sl in GEAR[r]) for (const n in GEAR[r][sl]) S.add(GEAR[r][sl][n][0]); for (const k in ONE) S.add(ONE[k][0]); for (const k in SET) for (const s in SET[k]) S.add(SET[k][s][0]); for (const k in ANY) S.add(ANY[k][0]); for (const k in EGG) S.add(EGG[k]); return [...S]; };
