// Things both games use, with their own wording per game where the rule differs.
// A `text` that is an object has one line for each game. `targets` is how many of your cards it needs.

export const MATERIALS = [
  { id: 'lapis', name: 'Lapis', text: '{+30 chips} when it scores' },
  { id: 'carnelian', name: 'Carnelian', text: '{+4 mult} when it scores' },
  { id: 'alabaster', name: 'Alabaster', text: '{x1.5 mult} when it scores. {1 in 6} chance to shatter' },
  { id: 'basalt', name: 'Basalt', text: { slap: '{+60 chips} when it scores. No rank and no suit', lie: '{+60 chips} when it scores. No rank, so it is never the truth' } },
  { id: 'gold', name: 'Gold Leaf', text: '{1 in 3} chance to pay {1 gold} when it scores' },
  { id: 'iron', name: 'Sky Iron', text: { slap: '{x1.1 mult} while it is in your stack', lie: '{x1.2 mult} while it is in your hand' } },
  { id: 'malachite', name: 'Malachite', text: { slap: 'Counts as {every suit}', lie: 'Also the truth for the rank {above and below}' } },
  { id: 'natron', name: 'Natron', text: { slap: 'When a rival takes it, it {comes straight back} to your stack', lie: 'If you would pick it up with the pile, it {leaves the round} instead' } },
];

export const CARTOUCHES = [
  { id: 'red', name: 'Red Cartouche', text: 'Scores {one more time}' },
  { id: 'gold', name: 'Gold Cartouche', text: { slap: 'Pays {2 gold} if it is in your stack when you win the round', lie: 'Pays {2 gold} if it is out of your hand when you win the round' } },
  { id: 'blue', name: 'Blue Cartouche', text: { slap: 'Gives you the {god card} of your most used combo if it is in your stack when you win the round', lie: 'Gives you the {god card} of your most used move if it is in your hand when you win the round' } },
  { id: 'violet', name: 'Violet Cartouche', text: { slap: 'Gives you a {spell} when it is burned', lie: 'Gives you a {spell} when a rival takes it in a pile' } },
];

export const FINISHES = [
  { id: 'gilded', name: 'Gilded', text: '{+50 chips}' },
  { id: 'painted', name: 'Painted', text: '{+10 mult}' },
  { id: 'jeweled', name: 'Jeweled', text: '{x1.5 mult}' },
  { id: 'ka', name: 'Ka', text: 'A spirit double. Takes up {no joker space}' },
];

const S = (id, name, text, extra) => ({ id, name, text, ...extra });

export const SPELLS = [
  S('s_lapis', 'Spell of Lapis', 'Turns up to {2 cards} into Lapis', { targets: { min: 1, max: 2 }, makes: 'lapis' }),
  S('s_carnelian', 'Spell of Carnelian', 'Turns up to {2 cards} into Carnelian', { targets: { min: 1, max: 2 }, makes: 'carnelian' }),
  S('s_malachite', 'Spell of Malachite', 'Turns up to {2 cards} into Malachite', { targets: { min: 1, max: 2 }, makes: 'malachite' }),
  S('s_alabaster', 'Spell of Alabaster', 'Turns {1 card} into Alabaster', { targets: { min: 1, max: 1 }, makes: 'alabaster' }),
  S('s_basalt', 'Spell of Basalt', 'Turns {1 card} into Basalt', { targets: { min: 1, max: 1 }, makes: 'basalt' }),
  S('s_gold', 'Spell of Gold Leaf', 'Turns {1 card} into Gold Leaf', { targets: { min: 1, max: 1 }, makes: 'gold' }),
  S('s_iron', 'Spell of Sky Iron', 'Turns {1 card} into Sky Iron', { targets: { min: 1, max: 1 }, makes: 'iron' }),
  S('s_natron', 'Spell of Natron', 'Turns up to {2 cards} into Natron', { targets: { min: 1, max: 2 }, makes: 'natron' }),
  S('s_rising', 'Spell for Rising', 'Raises the rank of up to {2 cards} by one', { targets: { min: 1, max: 2 } }),
  S('s_sinking', 'Spell for Sinking', 'Lowers the rank of up to {2 cards} by one', { targets: { min: 1, max: 2 } }),
  S('s_becoming', 'Spell for Becoming Another', 'The first card you choose becomes {a copy of the second}', { targets: { min: 2, max: 2 } }),
  S('s_forgetting', 'Spell for Being Forgotten', 'Destroys up to {2 cards}', { targets: { min: 1, max: 2 } }),
  S('s_south', 'Spell of the South Wind', 'Turns up to {3 cards} into Hearts', { targets: { min: 1, max: 3 } }),
  S('s_east', 'Spell of the East Wind', 'Turns up to {3 cards} into Diamonds', { targets: { min: 1, max: 3 } }),
  S('s_north', 'Spell of the North Wind', 'Turns up to {3 cards} into Spades', { targets: { min: 1, max: 3 } }),
  S('s_west', 'Spell of the West Wind', 'Turns up to {3 cards} into Clubs', { targets: { min: 1, max: 3 } }),
  S('s_names', 'Spell for Knowing the Names', 'Gives you {2 god cards}, if there is room'),
  S('s_voices', 'Spell for Two Voices', 'Gives you {2 other spells}, if there is room'),
  S('s_purse', 'Spell for a Full Purse', '{Doubles your gold}, adding 20 at most'),
  S('s_market', 'Spell for the Market', 'Pays what {all your jokers} would sell for, up to 50. You keep them'),
  S('s_company', 'Spell for Company', 'Gives you a {random joker}, if there is room'),
  S('s_again', 'Spell for Saying It Again', 'Gives you a copy of {the last spell or god card} you used'),
  S('s_shine', 'Spell for a Bright Face', '{1 in 3} chance to give a random joker a {finish}'),
];

export const CURSES = [
  S('c_thin', 'Curse of Thin Blood', { slap: 'A random joker becomes a {Ka}, which takes up no space. From now on you start every round with {3 fewer cards}', lie: 'A random joker becomes a {Ka}, which takes up no space. From now on you are dealt {1 more card} every round' }),
  S('c_jewels', 'Curse of Bright Jewels', 'A random joker becomes {Jeweled}. Every other joker is destroyed'),
  S('c_twin', 'Curse of the Twin', '{Copies a random joker}. Every other joker is destroyed'),
  S('c_oneface', 'Curse of One Face', 'All your face cards become {the same face}, chosen by chance'),
  S('c_onesuit', 'Curse of One Suit', 'All your cards become {the same suit}, chosen by chance. Lose half your gold'),
  S('c_grave', 'Curse of the Hungry Grave', 'Destroys {5 random cards}. Pays {20 gold}'),
  S('c_ennead', 'Curse of the Nine', { slap: 'Raises {every combo} by one level. Lose all your gold', lie: 'Raises {every move} by one level. Lose all your gold' }, { rare: true }),
  S('c_soul', 'Curse of the Open Mouth', 'Gives you a {legendary joker}. Your cheapest joker is destroyed', { rare: true }),
  S('c_guest', 'Curse of the Costly Guest', 'Gives you a {rare joker}. Lose all your gold'),
  S('c_crypt', 'Curse of the Crypt', 'Choose a card and get {2 copies} of it. Destroys 1 random card', { targets: { min: 1, max: 1 } }),
  S('c_ink', 'Curse of Fresh Ink', 'Stamps up to {2 cards} with a random cartouche, which does something extra. Lose 5 gold', { targets: { min: 1, max: 2 } }),
  S('c_royal', 'Curse of the Royal Court', 'Destroys 2 random cards. Adds {3 face cards}, each with a material'),
];

export const AMULETS = [
  { id: 'loop1', name: 'Ankh', price: 10, text: 'The market shows {1 more item}' },
  { id: 'loop2', name: 'Great Ankh', price: 10, needs: 'loop1', text: 'The market shows {2 more items} instead' },
  { id: 'scales1', name: 'Honest Scales', price: 10, text: 'Everything in the market costs {a quarter less}' },
  { id: 'scales2', name: 'Friendly Scales', price: 10, needs: 'scales1', text: 'Everything in the market costs {half}' },
  { id: 'scarab1', name: 'Scarab', price: 10, text: 'Refresh costs {2 less gold}' },
  { id: 'scarab2', name: 'Winged Scarab', price: 10, needs: 'scarab1', text: 'Refresh costs {4 less gold} instead' },
  { id: 'case1', name: 'Papyrus Case', price: 10, text: '{1 more} space for gods, spells and curses' },
  { id: 'case2', name: 'Great Papyrus Case', price: 10, needs: 'case1', text: '{2 more} spaces instead' },
  { id: 'djed1', name: 'Djed', price: 10, text: 'Jokers sell for {their full price}' },
  { id: 'djed2', name: 'Great Djed', price: 10, needs: 'djed1', text: 'Space for {1 more joker}' },
  { id: 'knot1', name: 'Knot of Isis', price: 10, text: 'Interest can pay up to {10 gold} a round' },
  { id: 'knot2', name: 'Great Knot', price: 10, needs: 'knot1', text: 'Interest can pay up to {20 gold} a round' },
  { id: 'plume1', name: 'Plume', price: 10, text: 'Jokers with a finish turn up {twice as often}' },
  { id: 'plume2', name: 'Double Plume', price: 10, needs: 'plume1', text: 'Jokers with a finish turn up {four times as often}' },
  { id: 'eye1', name: 'Eye of Horus', price: 10, text: { slap: '“Raise a combo” always includes the God card for {your most used combo}', lie: '“Raise a move” always includes the Tractor Card for {your most used move}' } },
  { id: 'eye2', name: 'Both Eyes', price: 10, needs: 'eye1', text: { slap: 'Every god card raises its combo {two levels}', lie: 'Every god card raises its move {two levels}' } },
];

// Skip a gambler's table and take an omen instead. Gatekeepers cannot be skipped.
export const OMENS = [
  { id: 'o_guest', name: 'Omen of the Guest', text: 'The next market has a {free uncommon joker}' },
  { id: 'o_prince', name: 'Omen of the Prince', text: 'The next market has a {rare joker} at half price' },
  { id: 'o_gods', name: 'Omen of the Gods', text: { slap: 'Choose a {God card} for free now', lie: 'Choose a {Tractor Card} for free now' } },
  { id: 'o_scribe', name: 'Omen of the Scribe', text: { slap: 'Choose a {spell} for free now', lie: 'Choose a {spell} for free now' } },
  { id: 'o_stranger', name: 'Omen of the Stranger', text: { slap: 'Choose a {joker} for free now', lie: 'Choose a {joker} for free now' } },
  { id: 'o_debt', name: 'Omen of the Debt', text: 'Beat this gate’s gatekeeper to earn {15 gold} on top' },
  { id: 'o_mirror', name: 'Omen of the Mirror', text: '{Doubles your gold}, adding 25 at most' },
  { id: 'o_school', name: 'Omen of the School', text: { slap: 'Raises a random combo you know by {3 levels}', lie: 'Raises a random move by {3 levels}' } },
  { id: 'o_shine', name: 'Omen of the Bright Face', text: 'The next joker you buy comes with a {finish}' },
  { id: 'o_door', name: 'Omen of the Other Door', text: 'A {different gatekeeper} stands at this gate' },
  { id: 'o_wheel', name: 'Omen of the Turning Wheel', text: 'Refresh stock for {free} at the next market' },
  { id: 'o_grave', name: 'Omen of the Grave', text: { slap: 'Choose a {curse} for free now', lie: 'Choose a {curse} for free now' } },
];

// Keep stable internal product IDs for omens, the shop, and an open selection.
export const JARS = [
  { id: 'joker', holds: 'joker', price: 4, picks: 1, size: 2 },
  { id: 'joker_big', holds: 'joker', price: 6, picks: 1, size: 4 },
  { id: 'god', holds: 'god', price: 4, picks: 1, size: 3 },
  { id: 'god_big', holds: 'god', price: 8, picks: 2, size: 5 },
  { id: 'spell', holds: 'spell', price: 4, picks: 1, size: 3 },
  { id: 'spell_big', holds: 'spell', price: 8, picks: 2, size: 5 },
  { id: 'card', holds: 'card', price: 4, picks: 1, size: 3 },
  { id: 'card_big', holds: 'card', price: 8, picks: 2, size: 5 },
  { id: 'mark', holds: 'mark', price: 4, picks: 1, size: 3 },
  { id: 'mark_big', holds: 'mark', price: 8, picks: 2, size: 5 },
  { id: 'curse', holds: 'curse', price: 5, picks: 1, size: 2 },
];

export function bundles(game) {
  const slap = game === 'slap', merchant = slap ? 'Scribe' : 'Farmhand';
  const labels = { joker: 'Jokers', god: slap ? 'God cards' : 'Tractor Cards', spell: 'Spells', card: 'Playing cards', mark: slap ? 'Glyphs' : 'Emoji', curse: 'Curses' };
  const notes = {
    joker: 'Keep a joker or swap one from your row.',
    god: 'Raise a ' + (slap ? 'combo' : 'move') + ' right away.',
    spell: 'Cast each spell now. Table spells go into your items.',
    card: 'Add your picks to the deck. At least two cards have marks.',
    mark: 'Put each mark on one unmarked card in your deck.',
    curse: 'Use the curse immediately. Read its cost before choosing.',
  };
  return JARS.map(j => {
    const label = labels[j.holds], large = j.id.endsWith('_big');
    return { ...j, label, large, name: merchant + ' · ' + label,
      text: `Pay first, then choose {${j.picks} of ${j.size}}. ${notes[j.holds]}` };
  });
}

// The regulars. `gate` is the first gate they sit down at.
// slap: speed (below 1 is quicker), loves and slow (combos), sloppy (wrong slaps), fake (how often they bluff).
// lie: honest (plays true cards straight when they have them), bold (size of their lies), wary (resting suspicion 0-100),
//      shows (how often the tell shows when lying), slips (how often it shows on the truth), nerve (how little a big pile scares them).
const R = (id, name, trade, gate, tell, habit, slap, lie) => ({ id, name, trade, gate, tell, habit, slap, lie });
export const RIVALS = [
  R('ipuy', 'Ipuy', 'fisherman', 1, 'smile', 'Slow, and never in a hurry. Smiles when he has nothing.', { speed: 1.2, loves: ['topbottom'], slow: ['ten'], sloppy: 0.02, fake: 0 }, { honest: 0.9, bold: 0.1, wary: 15, shows: 0.95, slips: 0.05, nerve: 0.3 }),
  R('senu', 'Senu', 'baker', 1, 'touch', 'Never misses a Sandwich. Wipes his cheek before he fakes.', { speed: 1.12, loves: ['sandwich'], slow: ['ten', 'run'], sloppy: 0.04, fake: 0.03 }, { honest: 0.85, bold: 0.2, wary: 20, shows: 0.92, slips: 0.08, nerve: 0.4 }),
  R('baki', 'Baki', 'stonecutter', 1, 'tap', 'Heavy hands. Burns more than he wins, and drums when he is up to something.', { speed: 1.08, loves: ['double'], slow: ['ten', 'marriage'], sloppy: 0.12, fake: 0.02 }, { honest: 0.8, bold: 0.45, wary: 25, shows: 0.94, slips: 0.12, nerve: 0.8 }),
  R('kawit', 'Kawit', 'hairdresser', 1, 'talk', 'Talks the whole time. Talks more when it matters.', { speed: 1.1, loves: ['marriage'], slow: ['topbottom'], sloppy: 0.05, fake: 0.05 }, { honest: 0.75, bold: 0.3, wary: 30, shows: 0.9, slips: 0.15, nerve: 0.5 }),
  R('meru', 'Old Meru', 'beggar', 1, 'stiff', 'Looks asleep. Sometimes is.', { speed: 1.15, loves: ['ten'], slow: [], sloppy: 0.03, fake: 0.02, lapse: 0.2 }, { honest: 0.7, bold: 0.25, wary: 20, shows: 0.85, slips: 0.1, nerve: 0.6 }),
  R('merit', 'Merit', 'perfumer', 1, 'eyes', 'Patient. Lets the pile grow. Looks away when she fakes.', { speed: 1.05, loves: ['marriage'], slow: [], sloppy: 0.02, fake: 0.05, patient: 5 }, { honest: 0.8, bold: 0.2, wary: 25, shows: 0.9, slips: 0.06, nerve: 0.3 }),
  R('nebamun', 'Nebamun', 'scribe', 1, 'touch', 'Counts under his breath. Sharp on Tens. Touches his reed pen before he fakes.', { speed: 1.05, loves: ['ten', 'fifteen', 'twentyone'], slow: ['marriage'], sloppy: 0.02, fake: 0.04 }, { honest: 0.88, bold: 0.1, wary: 40, shows: 0.9, slips: 0.06, nerve: 0.4 }),
  R('paneb', 'Paneb', 'tomb robber', 1, 'rush', 'Slaps at anything that glitters. Hurries when he lies.', { speed: 1.0, loves: ['double', 'marriage'], slow: ['ten'], sloppy: 0.14, fake: 0.08 }, { honest: 0.45, bold: 0.6, wary: 35, shows: 0.88, slips: 0.12, nerve: 0.8 }),
  R('tiaa', 'Tiaa', 'mourner', 2, 'touch', 'Cries on cue. Do not believe it.', { speed: 1.05, loves: ['topbottom'], slow: [], sloppy: 0.03, fake: 0.12 }, { honest: 0.6, bold: 0.35, wary: 30, shows: 0.82, slips: 0.18, nerve: 0.5 }),
  R('huya', 'Huya', 'steward', 2, 'stiff', 'Careful with everything. Goes very still when something is wrong.', { speed: 1.02, loves: ['ten'], slow: ['double'], sloppy: 0.01, fake: 0.03 }, { honest: 0.85, bold: 0.1, wary: 45, shows: 0.88, slips: 0.05, nerve: 0.2 }),
  R('sabu', 'Sabu', 'butcher', 2, 'tap', 'Comes down hard on Doubles.', { speed: 0.98, loves: ['double', 'triple', 'four'], slow: ['sandwich'], sloppy: 0.08, fake: 0.04 }, { honest: 0.75, bold: 0.5, wary: 35, shows: 0.9, slips: 0.12, nerve: 0.9 }),
  R('nefer', 'Nefer', 'singer', 2, 'tap', 'Keeps time with the deal, and loses it when she lies.', { speed: 0.97, loves: ['run', 'topbottom'], slow: [], sloppy: 0.03, fake: 0.06 }, { honest: 0.7, bold: 0.3, wary: 30, shows: 0.86, slips: 0.1, nerve: 0.5 }),
  R('djau', 'Djau', 'ferryman', 2, 'pause', 'Has seen everyone off. Takes a breath before a lie.', { speed: 1.04, loves: ['topbottom', 'mirror'], slow: [], sloppy: 0.01, fake: 0.05 }, { honest: 0.78, bold: 0.25, wary: 40, shows: 0.84, slips: 0.08, nerve: 0.7 }),
  R('amenia', 'Amenia', 'weaver', 2, 'eyes', 'Follows long threads. Quick on Runs and Flushes.', { speed: 0.98, loves: ['run', 'flush', 'mirror'], slow: ['ten'], sloppy: 0.02, fake: 0.05 }, { honest: 0.72, bold: 0.3, wary: 35, shows: 0.85, slips: 0.08, nerve: 0.5 }),
  R('khety', 'Khety', 'soldier', 2, 'rush', 'Quick hands, short temper.', { speed: 0.92, loves: ['double'], slow: ['ten', 'mirror'], sloppy: 0.1, fake: 0.04 }, { honest: 0.8, bold: 0.4, wary: 45, shows: 0.86, slips: 0.12, nerve: 0.9 }),
  R('sennedjem', 'Sennedjem', 'gravedigger', 3, 'pause', 'Patience itself. Waits for a pile worth digging for.', { speed: 1.0, loves: ['topbottom'], slow: [], sloppy: 0.01, fake: 0.03, patient: 7 }, { honest: 0.85, bold: 0.2, wary: 35, shows: 0.8, slips: 0.06, nerve: 0.8 }),
  R('kenna', 'Kenna', 'sailor', 3, 'eyes', 'Reads a table like weather. Checks the horizon before he fakes.', { speed: 0.95, loves: ['six', 'sixnine', 'marriage'], slow: [], sloppy: 0.04, fake: 0.08 }, { honest: 0.6, bold: 0.45, wary: 40, shows: 0.8, slips: 0.12, nerve: 0.8 }),
  R('pashed', 'Pashed', 'painter', 3, 'touch', 'Sees color before number.', { speed: 0.95, loves: ['flush', 'mirror', 'marriage'], slow: ['ten', 'fifteen'], sloppy: 0.03, fake: 0.06 }, { honest: 0.65, bold: 0.35, wary: 35, shows: 0.82, slips: 0.1, nerve: 0.5 }),
  R('roma', 'Roma', 'priest', 3, 'smile', 'Swears he never lies.', { speed: 1.0, loves: ['ten', 'topbottom'], slow: [], sloppy: 0.02, fake: 0.1 }, { honest: 0.35, bold: 0.4, wary: 30, shows: 0.78, slips: 0.14, nerve: 0.6 }),
  R('userhat', 'Userhat', 'tax collector', 3, 'tap', 'Calls everybody, sooner or later.', { speed: 0.96, loves: ['ten', 'twentyone'], slow: [], sloppy: 0.04, fake: 0.05 }, { honest: 0.7, bold: 0.3, wary: 65, shows: 0.82, slips: 0.1, nerve: 0.95 }),
  R('tuya', 'Tuya', 'midwife', 3, 'eyes', 'Has heard every excuse.', { speed: 0.96, loves: ['sandwich', 'topbottom'], slow: [], sloppy: 0.02, fake: 0.04 }, { honest: 0.85, bold: 0.2, wary: 60, shows: 0.8, slips: 0.06, nerve: 0.6 }),
  R('tamit', 'Tamit', 'cat keeper', 3, 'stiff', 'Fakes for the fun of it. Freezes first, like the cats do.', { speed: 0.94, loves: ['double'], slow: [], sloppy: 0.03, fake: 0.22 }, { honest: 0.5, bold: 0.35, wary: 30, shows: 0.8, slips: 0.12, nerve: 0.7 }),
  R('hori', 'Hori', 'charioteer', 4, 'rush', 'All speed and no brakes.', { speed: 0.82, loves: ['double', 'run'], slow: ['ten', 'mirror'], sloppy: 0.11, fake: 0.05 }, { honest: 0.6, bold: 0.65, wary: 35, shows: 0.8, slips: 0.14, nerve: 1 }),
  R('ankhu', 'Ankhu', 'embalmer', 4, 'stiff', 'Steady fingers. Wastes nothing.', { speed: 0.93, loves: ['sandwich', 'mirror'], slow: [], sloppy: 0.005, fake: 0.04 }, { honest: 0.75, bold: 0.25, wary: 45, shows: 0.74, slips: 0.06, nerve: 0.6 }),
  R('iti', 'Iti', 'beekeeper', 4, 'pause', 'Never flinches. Thinks a moment too long.', { speed: 0.94, loves: ['ten', 'fifteen'], slow: [], sloppy: 0.01, fake: 0.05 }, { honest: 0.7, bold: 0.3, wary: 40, shows: 0.74, slips: 0.08, nerve: 0.8 }),
  R('henut', 'Henut', 'snake charmer', 4, 'eyes', 'Moves slowly until she does not.', { speed: 0.88, loves: ['topbottom', 'run'], slow: [], sloppy: 0.03, fake: 0.1, lapse: 0.12 }, { honest: 0.5, bold: 0.45, wary: 40, shows: 0.74, slips: 0.12, nerve: 0.8 }),
  R('neshi', 'Neshi', 'sea captain', 5, 'talk', 'Only wants the big piles. Tells a story when he has nothing.', { speed: 0.9, loves: ['marriage', 'six', 'sixnine'], slow: [], sloppy: 0.03, fake: 0.08, patient: 6 }, { honest: 0.5, bold: 0.7, wary: 45, shows: 0.74, slips: 0.14, nerve: 1 }),
  R('bunefer', 'Bunefer', 'dancer', 5, 'touch', 'Fast hands and a light touch.', { speed: 0.82, loves: ['double', 'sandwich', 'run'], slow: [], sloppy: 0.03, fake: 0.1 }, { honest: 0.55, bold: 0.4, wary: 40, shows: 0.7, slips: 0.12, nerve: 0.7 }),
  R('naunakht', 'Naunakht', 'landlady', 5, 'smile', 'Remembers every debt and every card.', { speed: 0.9, loves: ['ten', 'topbottom', 'twentyone'], slow: [], sloppy: 0.01, fake: 0.06 }, { honest: 0.65, bold: 0.3, wary: 60, shows: 0.68, slips: 0.08, nerve: 0.8 }),
  R('djehuti', 'Djehuti', 'physician', 5, 'pause', 'Takes your pulse while you play.', { speed: 0.88, loves: ['ten', 'fifteen', 'mirror'], slow: [], sloppy: 0.01, fake: 0.06 }, { honest: 0.65, bold: 0.35, wary: 65, shows: 0.64, slips: 0.08, nerve: 0.9 }),
];

// Slap art and goals. Lie has its own artwork, goals and selections.
export const BOARDS = [
  { id: 'limestone', name: 'Limestone', start: true },
  { id: 'reed', name: 'Reed Mat', start: true },
  { id: 'ochre', name: 'Red Ochre', goal: 'Win 10 rounds' },
  { id: 'lapis', name: 'Lapis', goal: 'Win a run of Slap' },
  { id: 'malachite', name: 'Malachite', goal: 'Slap 40 Sandwiches' },
  { id: 'papyrus', name: 'Papyrus', goal: 'Find 40 jokers' },
  { id: 'river', name: 'Night River', goal: 'Reach gate 5' },
  { id: 'granite', name: 'Black Granite', goal: 'Win a run on Granite or harder' },
  { id: 'carnelian', name: 'Carnelian', goal: 'Score 50,000 at once' },
  { id: 'stars', name: 'Star Ceiling', goal: 'Win with 6 different decks' },
  { id: 'temple', name: 'Temple Floor', goal: 'Win a run on Lead or harder' },
  { id: 'goldleaf', name: 'Gold Leaf', goal: 'Win a run on Devourer' },
];

export const BACKS = [
  { id: 'lotus', name: 'Lotus', start: true },
  { id: 'eye', name: 'Eye', start: true },
  { id: 'scarab', name: 'Scarab', start: true },
  { id: 'reeds', name: 'Reeds', goal: 'Win 5 rounds' },
  { id: 'waves', name: 'River', goal: 'Win 15 rounds' },
  { id: 'feathers', name: 'Feathers', goal: 'Win 30 rounds' },
  { id: 'pyramids', name: 'Pyramids', goal: 'Reach gate 4' },
  { id: 'sun', name: 'Sun', goal: 'Reach gate 6' },
  { id: 'moon', name: 'Moon', goal: 'Reach gate 8' },
  { id: 'cobra', name: 'Cobra', goal: 'Win any run' },
  { id: 'night', name: 'Night Sky', goal: 'Win 60 rounds' },
  { id: 'jackal', name: 'Jackal', goal: 'Beat 10 gatekeepers' },
  { id: 'cat', name: 'Cat', goal: 'Beat 25 gatekeepers' },
  { id: 'falcon', name: 'Falcon', goal: 'Win a run on Reed or harder' },
  { id: 'bees', name: 'Bees', goal: 'Hold 50 gold at once' },
  { id: 'ankh', name: 'Ankh', goal: 'Win a run on Clay or harder' },
  { id: 'djed', name: 'Djed', goal: 'Win a run on Granite or harder' },
  { id: 'crocodile', name: 'Crocodile', goal: 'Win a run on Bronze or harder' },
  { id: 'ibis', name: 'Ibis', goal: 'Find 80 jokers' },
  { id: 'boat', name: 'Sun Boat', goal: 'Win with 2 different decks' },
  { id: 'flames', name: 'Flames', goal: 'Score 100,000 at once' },
  { id: 'lioness', name: 'Lioness', goal: 'Win a run on Lead or harder' },
  { id: 'serpent', name: 'Serpent', goal: 'Win a run on Gold or harder' },
  { id: 'gold', name: 'Gold', goal: 'Win a run on Devourer' },
];
