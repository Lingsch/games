// Everything Slap says to the player. Logic lives in src/core/slap; look it up by id.
// Text marks: {…} is highlighted on screen. Rarity: C common, U uncommon, R rare, L legendary.
// `use` marks a joker the player taps, with how many times a round.

const J = (id, name, r, price, text, extra) => ({ id, name, r, price, text, ...extra });

export const JOKERS = [
  J('royal_census', 'Royal Census', 'U', 5, 'Counts live face cards and aces in the pile. Each gives {+2 mult}, up to {+6 mult}'),
  // --- plain and suits
  J('jackal_pup', 'Jackal Pup', 'C', 4, '{+4 mult}'),
  J('mud_brick', 'Mud Brick', 'C', 3, '{+40 chips}'),
  J('carnelian_bead', 'Carnelian Bead', 'C', 5, 'Each Heart in the pile gives {+2 mult}'),
  J('gold_ring', 'Gold Ring', 'C', 5, 'Each Diamond in the pile gives {+2 mult}'),
  J('obsidian_flake', 'Obsidian Flake', 'C', 5, 'Each Spade in the pile gives {+2 mult}'),
  J('papyrus_stem', 'Papyrus Stem', 'C', 5, 'Each Club in the pile gives {+2 mult}'),
  // --- combos
  J('twin_fish', 'Twin Fish', 'C', 4, 'Doubles give {+9 mult}'),
  J('barley_loaf', 'Barley Loaf', 'C', 4, 'Sandwiches give {+9 mult}'),
  J('tally_stick', 'Tally Stick', 'C', 4, 'Tens give {+70 chips}'),
  J('coiled_asp', 'Coiled Asp', 'C', 4, 'Top-bottoms give {+70 chips}'),
  J('wedding_cup', 'Wedding Cup', 'C', 4, 'Marriages give {+25 mult}'),
  J('capsized_boat', 'Capsized Boat', 'C', 4, 'Six-nines give {+25 mult}'),
  J('stone_stair', 'Stone Stair', 'U', 6, 'Runs give {x4 mult}'),
  // --- the size of the pile
  J('grain_basket', 'Grain Basket', 'C', 5, '{+8 chips} for every card in the pile'),
  J('quick_sparrow', 'Quick Sparrow', 'C', 4, '{+10 mult} if the pile has 4 cards or fewer'),
  J('patient_fisherman', 'Patient Fisherman', 'U', 6, '{x2 mult} if the pile has 10 cards or more'),
  J('odd_sandal', 'Odd Sandal', 'C', 4, '{+8 mult} if the pile has an odd number of cards'),
  J('paired_oars', 'Paired Oars', 'C', 4, '{+60 chips} if the pile has an even number of cards'),
  J('royal_granary', 'Royal Granary', 'R', 8, '{x0.1 mult} more for every card in the pile'),
  // --- timing and streaks
  J('falcons_eye', "Falcon's Eye", 'C', 5, 'Perfect slaps, under 0.42 seconds, give {+12 mult}'),
  J('sleepy_cat', 'Sleepy Cat', 'C', 4, 'Slaps that are not perfect give {+60 chips}'),
  J('rowers_drum', "Rower's Drum", 'U', 6, 'Gains {+1 mult} for every perfect slap. A wrong slap loses 5 of it'),
  J('rope_maker', 'Rope Maker', 'C', 5, '{+2 mult} for every pile you have won in a row'),
  J('night_watchman', 'Night Watchman', 'C', 4, 'Your first pile each round gives {+18 mult}'),
  // --- challenges and faces
  J('spear_bearer', 'Spear Bearer', 'C', 4, 'Piles won by challenge give {+12 mult}'),
  J('war_chariot', 'War Chariot', 'U', 7, 'Piles won by challenge give {x2 mult}'),
  J('young_soldier', 'Young Soldier', 'C', 4, 'Each Jack in the pile gives {+6 mult}'),
  J('lady_of_the_house', 'Lady of the House', 'C', 5, 'Each Queen in the pile gives {+6 mult}'),
  J('old_king', 'Old King', 'R', 8, 'Each King in the pile gives {x1.5 mult}'),
  J('first_stone', 'First Stone', 'C', 4, 'Each Ace in the pile gives {+20 chips} and {+4 mult}'),
  J('barred_gate', 'Barred Gate', 'U', 6, 'Rivals get {one chance fewer} to answer you, but always at least one'),
  J('side_door', 'Side Door', 'U', 6, 'You get {one more chance} to answer every challenge'),
  J('hostage_taker', 'Hostage Taker', 'C', 5, 'When a rival loses a challenge to you, take {2 more cards} from their stack'),
  // --- gold
  J('tax_scribe', 'Tax Scribe', 'C', 6, 'Earn {4 gold} at the end of every round'),
  J('tomb_robber', 'Tomb Robber', 'C', 4, 'Every rival you knock out pays {3 more gold}'),
  J('beggars_bowl', "Beggar's Bowl", 'C', 4, 'Earn {1 gold} each time a rival slaps wrong, up to 5 a round'),
  J('salt_trader', 'Salt Trader', 'C', 5, 'Piles of 12 cards or more pay {3 gold}'),
  J('pawned_necklace', 'Pawned Necklace', 'C', 1, 'You can go {20 gold} into debt'),
  J('court_jeweler', 'Court Jeweler', 'C', 4, 'Each face card in a pile you win has a {1 in 5} chance to pay {1 gold}'),
  J('gold_weigher', 'Gold Weigher', 'U', 6, '{+1 mult} for every 3 gold you have'),
  J('temple_tithe', 'Temple Tithe', 'U', 6, 'Interest pays {1 more gold} for every 5 gold you hold'),
  // --- scoring again
  J('echoing_hall', 'Echoing Hall', 'U', 6, 'The last card to land scores {two more times}'),
  J('mirror_lake', 'Mirror Lake', 'U', 7, 'Face cards in the pile score {one more time}'),
  J('small_drum', 'Small Drum', 'U', 6, 'Every 2, 3, 4 and 5 in the pile scores {one more time}'),
  J('funeral_song', 'Funeral Song', 'R', 8, 'While you hold 12 cards or fewer, every card in the pile scores {one more time}'),
  // --- time and rivals
  J('held_breath', 'Held Breath', 'C', 5, 'Everything but you stops for {half a second}', { use: 2 }),
  J('cold_stare', 'Cold Stare', 'U', 7, '{Freeze every rival} for 4 seconds', { use: 1 }),
  J('water_clock', 'Water Clock', 'U', 7, 'Time runs at {half speed} for 6 seconds', { use: 1 }),
  J('undertow', 'Undertow', 'R', 8, '{Take back} the last card played. It returns to the top of its owner’s stack', { use: 1 }),
  J('turned_to_stone', 'Turned to Stone', 'R', 8, 'The quickest rival cannot slap for {the rest of the round}', { use: 1 }),
  J('heavy_air', 'Heavy Air', 'C', 5, 'Every rival slaps {a tenth of a second} later'),
  J('blue_lotus', 'Blue Lotus', 'U', 6, 'The quickest rival at the table slaps {30% slower}'),
  J('stung_hand', 'Stung Hand', 'C', 4, 'A rival who slaps wrong cannot slap for {6 seconds}'),
  J('scarab_swarm', 'Scarab Swarm', 'U', 6, 'After you win a pile, no rival can slap for {2 seconds}'),
  J('cobra_basket', 'Cobra Basket', 'U', 6, 'A rival who wins a pile by slapping freezes for {5 seconds}'),
  J('shadow_clock', 'Shadow Clock', 'C', 4, 'You can still slap for {a quarter second} after the next card lands'),
  // --- staying alive
  J('linen_wrapping', 'Linen Wrapping', 'C', 4, 'Your first wrong slap each round {burns nothing}'),
  J('second_heart', 'Second Heart', 'U', 6, 'You can slap back in {one more time} each round'),
  J('reed_boat', 'Reed Boat', 'U', 5, 'When you would lose a round, come back with {10 cards} instead. Then it sinks. Cannot rescue a short sweep.'),
  J('ember_bowl', 'Ember Bowl', 'R', 4, '{+3 mult} for every card you have burned this round. Only the first wrong slap per new card counts'),
  J('burnt_offering', 'Burnt Offering', 'R', 6, 'Gains {+5 chips} for every card you burn. Only the first wrong slap per new card counts'),
  // --- cards, yours and theirs
  J('pickpocket', 'Pickpocket', 'C', 5, 'When you win a pile by slapping, take {1 card} from the rival with the most'),
  J('face_thief', 'Face Thief', 'U', 7, 'At the start of a round, steal {a face card} from every rival'),
  J('double_crown', 'Double Crown', 'R', 8, 'At the start of a round, {copy 10 random cards} from your deck into your stack for that round'),
  J('embalmer', 'Embalmer', 'R', 8, 'At the end of a round, a random plain card in your deck gets a {random material}'),
  J('grave_digger', 'Grave Digger', 'U', 6, 'At the end of a round, destroys the lowest card in your deck and gains {+2 mult}'),
  J('full_storehouse', 'Full Storehouse', 'C', 4, '{+2 chips} for every card in your stack'),
  J('river_stones', 'River Stones', 'C', 5, 'Each card of 5 or lower in the pile gives {+2 mult}'),
  J('scribes_palette', "Scribe's Palette", 'C', 4, 'Each card from 6 to 10 in the pile gives {+12 chips}'),
  // --- things that grow or fade
  J('unfinished_pyramid', 'Unfinished Pyramid', 'U', 6, 'Gains {+2 chips} for every pile you win'),
  J('rising_nile', 'Rising Nile', 'U', 6, 'Gains {+3 mult} for every round you win'),
  J('shedding_snake', 'Shedding Snake', 'U', 6, 'Gains {x0.1 mult} every time a god card is used'),
  J('royal_tally', 'Royal Tally', 'R', 8, 'Gains {x0.1 mult} for every rival you knock out'),
  J('fed_crocodile', 'Fed Crocodile', 'R', 8, 'When you sit down at a table, it eats the joker to its right and gains {+2 mult} for each gold that joker would sell for'),
  J('melting_wax', 'Melting Wax', 'C', 5, '{+120 chips}, 4 fewer for every pile you win. Melts away at nothing'),
  J('date_cluster', 'Date Cluster', 'C', 5, '{+20 mult}, 4 less after every round'),
  J('ripe_fig', 'Ripe Fig', 'C', 4, '{+15 mult}. {1 in 5} chance it rots at the end of a round'),
  // --- chance
  J('cheap_wine', 'Cheap Wine', 'C', 4, 'Between {+0 and +20 mult}, different every time'),
  J('knucklebones', 'Knucklebones', 'C', 4, '{1 in 3} chance of {+30 mult}'),
  // --- multipliers with a condition
  J('last_throw', 'Last Throw', 'U', 6, '{x3 mult} while you hold 10 cards or fewer'),
  J('black_land', 'The Black Land', 'U', 6, '{x1.75 mult} if the last card to land is black'),
  J('red_land', 'The Red Land', 'U', 6, '{x1.75 mult} if the last card to land is red'),
  J('crowded_table', 'Crowded Table', 'U', 6, '{x0.25 mult} more for every rival still at the table'),
  J('empty_chairs', 'Empty Chairs', 'R', 8, '{x0.5 mult} more for every rival knocked out this round'),
  J('balanced_scales', 'Balanced Scales', 'R', 8, '{x2.5 mult} if the pile has as many red cards as black'),
  J('four_corners', 'Four Corners', 'R', 8, '{x2 mult} if the pile has all four suits'),
  // --- bending the combos
  J('wide_net', 'Wide Net', 'U', 6, 'Sandwiches also count with {two cards} in the middle'),
  J('broken_stair', 'Broken Stair', 'U', 7, 'Runs can {skip a rank} between cards'),
  J('smudged_ink', 'Smudged Ink', 'U', 6, 'Hearts and Diamonds count as the same suit, and so do Spades and Clubs'),
  J('crooked_sum', 'Crooked Sum', 'U', 6, 'Tens also count at {9 and 11}'),
  J('palace_gossip', 'Palace Gossip', 'U', 6, 'Marriages also count with a {Jack} beside a Queen or King'),
  J('carved_triad', 'Carved Triad', 'U', 6, 'Adds {Triples} and {Fours} to the combos you can slap'),
  J('flood_marker', 'Flood Marker', 'U', 6, 'Adds {Flushes} to the combos you can slap'),
  J('hand_mirror', 'Hand Mirror', 'U', 6, 'Adds {Mirrors} to the combos you can slap'),
  J('moon_calendar', 'Moon Calendar', 'U', 6, 'Adds {Fifteens} and {Twenty-Ones} to the combos you can slap'),
  // --- table tricks and late market offers
  J('river_heron', 'River Heron', 'C', 4, '{+110 chips} if a rival won the previous pile'),
  J('raised_palm', 'Raised Palm', 'C', 4, 'Your first bluff each round works more often. Earn {4 gold} for the first rival you fool that round'),
  J('glyph_cutter', 'Glyph Cutter', 'C', 5, 'Each marked card that scores gives {+45 chips}', { needsMark: true }),
  J('ink_rubbing', 'Ink Rubbing', 'U', 6, 'Marked cards in the pile score {one more time}', { needsMark: true, minGate: 2 }),
  J('flood_priest', 'Flood Priest', 'U', 6, 'Win a pile of 10 or more cards for a {god card}. Once a round, if you have room', { minGate: 2 }),
  J('night_lamp', 'Night Lamp', 'C', 5, '{x1.8 mult} until your first wrong slap each round. Lasts {3 rounds}', { minGate: 2 }),
  J('ferryman', 'The Ferryman', 'U', 7, 'Pay {3 gold} for {x3 mult} on your next successful slap this round', { use: 1, minGate: 3 }),
  J('mirror_bank', 'Far Bank', 'U', 7, 'Cards originally dealt to a rival score {one more time}', { minGate: 3 }),
  J('paved_court', 'Mosaic Court', 'U', 7, '{+4 mult} per combo at level 3 or higher, up to {+24 mult}', { minGate: 3 }),
  J('vault_key', 'Gate Key', 'R', 8, '{x2.5 mult} against gatekeepers. {x0.85 mult} at other tables', { minGate: 4 }),
  J('market_scales', 'Market Scales', 'R', 8, '{x0.2 mult} more for each joker sold this run, up to {x2.4 mult}', { minGate: 4 }),
  J('twin_horizons', 'Twin Horizons', 'R', 8, 'Slap two or more combos at once for {x2.5 mult}. Other piles give {+25 chips}', { minGate: 4 }),
  // --- copies
  J('your_own_shadow', 'Your Own Shadow', 'R', 9, 'Copies the joker to its {right}'),
  J('first_memory', 'First Memory', 'R', 9, 'Copies your {leftmost} joker'),
  // --- legends
  J('osiris', 'Osiris, Who Came Back', 'L', 20, 'The first time you would lose in every round, come back with {half your deck}. Cannot rescue a short sweep.'),
  J('ra', 'Ra at Noon', 'L', 20, 'Every card in every pile scores {one more time}'),
  J('thoth', 'Thoth, Who Gambled With the Moon', 'L', 20, 'Every {fifth} pile you win gives {x5 mult}'),
  J('nut', 'Nut, Who Swallows the Sun', 'L', 20, 'Gains {x0.02 mult} for every rival’s card you win'),
  J('isis', 'Isis, Who Gathered the Pieces', 'L', 20, 'At the end of every round, add a copy of the best card you won to your deck, with a {random material}'),
];

// One god card per combo. `up` text is filled in from the combo's own numbers.
export const GODS = [
  { id: 'g_double', combo: 'double', name: 'Shu and Tefnut', line: 'The first twins' },
  { id: 'g_sandwich', combo: 'sandwich', name: 'Geb and Nut', line: 'Earth and sky, held apart' },
  { id: 'g_ten', combo: 'ten', name: 'Thoth', line: 'Who counts the days' },
  { id: 'g_marriage', combo: 'marriage', name: 'Hathor', line: 'Lady of the feast' },
  { id: 'g_run', combo: 'run', name: 'Ra', line: 'The climb and the descent' },
  { id: 'g_topbottom', combo: 'topbottom', name: 'Mehen', line: 'The coil around the boat' },
  { id: 'g_sixnine', combo: 'sixnine', name: 'Bes', line: 'Guard of the threshold' },
  { id: 'g_triple', combo: 'triple', name: 'Amun', line: 'First of the three' },
  { id: 'g_four', combo: 'four', name: 'The Sons of Horus', line: 'Four jars, four winds' },
  { id: 'g_flush', combo: 'flush', name: 'Hapi', line: 'The flood' },
  { id: 'g_mirror', combo: 'mirror', name: 'Nephthys', line: 'The sister’s face' },
  { id: 'g_fifteen', combo: 'fifteen', name: 'Khonsu', line: 'The moon on the fifteenth night' },
  { id: 'g_twentyone', combo: 'twentyone', name: 'Seshat', line: 'Keeper of the count' },
  { id: 'g_challenge', combo: 'challenge', name: 'Horus and Set', line: 'The contenders' },
];

// Gatekeepers. `gate` is the first gate they can stand at. last = only at gate 8.
export const BOSSES = [
  { id: 'sobek', name: 'Sobek', title: 'the Snapping Jaw', gate: 1, text: 'Almost never misses a {double}' },
  { id: 'bastet', name: 'Bastet', title: 'Soft Feet', gate: 1, text: 'Slaps her way {back in} twice after you knock her out' },
  { id: 'khepri', name: 'Khepri', title: 'the Roller', gate: 1, text: 'Every {8 cards played}, the face-up pile reverses. The bottom card goes on top.' },
  { id: 'taweret', name: 'Taweret', title: 'the Heavy Hand', gate: 1, text: 'Your wrong slaps burn {2 more cards}' },
  { id: 'serket', name: 'Serket', title: 'the Sting', gate: 1, text: 'One suit is poisoned. Its cards score {nothing}' },
  { id: 'wepwawet', name: 'Wepwawet', title: 'Opener of Ways', gate: 1, text: 'You get {one chance fewer} to answer a challenge, but always at least one' },
  { id: 'babi', name: 'Babi', title: 'the Wild Ape', gate: 2, text: '{Slaps at everything}, very fast and often wrong' },
  { id: 'heket', name: 'Heket', title: 'the Leaping Frog', gate: 2, text: 'Cards land in {uneven leaps}' },
  { id: 'khnum', name: 'Khnum', title: 'the Potter', gate: 2, text: 'Face cards turn to clay and score {no chips}' },
  { id: 'nephthys', name: 'Nephthys', title: 'the Reflection', gate: 3, text: 'Half the time she plays {a copy of your last card}' },
  { id: 'sekhmet', name: 'Sekhmet', title: 'the Red', gate: 3, text: 'Every pile she takes makes her {faster}' },
  { id: 'set', name: 'Set', title: 'the Storm', gate: 3, text: 'When he takes a pile he {shuffles your stack}' },
  { id: 'medjed', name: 'Medjed', title: 'the Unseen', gate: 4, text: 'Your {leftmost joker} does nothing' },
  { id: 'geb', name: 'Geb', title: 'the Weight', gate: 4, text: 'The bet is {25% higher}' },
  { id: 'apep', name: 'Apep', title: 'the Dark', gate: 8, last: true, text: 'The pile {goes dark} a moment after each card lands, and the deal keeps speeding up' },
  { id: 'ammit', name: 'Ammit', title: 'the Devourer', gate: 8, last: true, text: 'Eats {the bottom half} of every pile you win before it scores' },
  { id: 'osiris_boss', name: 'Osiris', title: 'Lord of the Hall', gate: 8, last: true, text: 'The first time you knock him out, he comes back with {a full stack}' },
];

export const AMULETS = [
  { id: 'falcon1', name: 'Falcon Amulet', price: 10, text: 'Start every round with {5 extra cards}, copied from your deck' },
  { id: 'falcon2', name: 'Great Falcon', price: 10, needs: 'falcon1', text: 'Start with {10 extra cards} instead of 5' },
  { id: 'cobra1', name: 'Cobra Amulet', price: 10, text: 'Rivals slap {6% slower}' },
  { id: 'cobra2', name: 'Great Cobra', price: 10, needs: 'cobra1', text: 'Rivals slap {12% slower} instead' },
];

export const SPELLS = [
  { id: 's_sun', name: 'Spell for Stopping the Sun', text: 'Use at the table: {freeze every rival} for 3 seconds', table: true },
  { id: 's_hour', name: 'Spell for Knowing the Hour', text: 'Use at the table: see {the next 5 cards} before they are played', table: true },
  { id: 's_twice', name: 'Spell for Not Dying Twice', text: 'Use at the table: take {5 cards} from the rival with the most', table: true },
];
