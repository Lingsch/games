// Farm names for items with shared effects. Keep IDs, targets and prices in shared.js.
import * as shared from './shared.js';

function farm(items, names, effects = {}) {
  return items.map(item => {
    const name = names[item.id];
    if (!name) throw new Error('Missing farm name for ' + item.id);
    return { ...item, name, text: effects[item.id] ?? item.text.lie ?? item.text };
  });
}

export const MATERIALS = farm(shared.MATERIALS, {
  lapis: 'Blueberry', carnelian: 'Chili', alabaster: 'Eggshell', basalt: 'Fieldstone',
  gold: 'Honeycomb', iron: 'Horseshoe', malachite: 'Pea Pod', natron: 'Dandelion',
});

export const CARTOUCHES = farm(shared.CARTOUCHES, {
  red: 'Red Ribbon', gold: 'Gold Ribbon', blue: 'Blue Ribbon', violet: 'Purple Ribbon',
}, { blue: 'Hold this when you win the round to get a {Tractor Card} for your most used move' });

export const FINISHES = farm(shared.FINISHES, {
  gilded: 'Polished', painted: 'Barn Red', jeweled: 'Prizewinning', ka: 'Stowaway',
}, { ka: 'Takes up {no joker space}' });

// A material spell keeps its original card limits, including the two-card choices.
const conversions = {};
for (const spell of shared.SPELLS) if (spell.makes) {
  const material = MATERIALS.find(m => m.id === spell.makes);
  const count = spell.targets.max;
  conversions[spell.id] = 'Give ' + (count === 1 ? '{1 card}' : 'up to {' + count + ' cards}') + ' the {' + material.name + '} bonus';
}
export const SPELLS = farm(shared.SPELLS, {
  s_lapis: 'Berry Picking', s_carnelian: 'Hot Sauce', s_malachite: 'Shelling Peas', s_alabaster: 'Fresh Eggs',
  s_basalt: 'Stone Wall', s_gold: 'Honey Harvest', s_iron: 'Lucky Horseshoe', s_natron: 'Make a Wish',
  s_rising: 'Spring Growth', s_sinking: 'Early Frost', s_becoming: 'Grafting', s_forgetting: 'Pruning Shears',
  s_south: 'Sweet Cherries', s_east: 'Diamondback', s_north: 'Dig a Ditch', s_west: 'Four-Leaf Clover',
  s_names: 'Harvest Moon', s_voices: 'Twin Sprouts', s_purse: 'Cash Crop', s_market: 'Market Day',
  s_company: 'Help Wanted', s_again: 'Second Helping', s_shine: 'Show Polish',
}, {
  ...conversions,
  s_names: 'Gives you {2 Tractor Cards} if there is room',
  s_again: 'Gives you a copy of {the last spell or Tractor Card} you used',
});

export const CURSES = farm(shared.CURSES, {
  c_thin: 'Hitchhiker', c_jewels: 'Best in Show', c_twin: 'Two-Headed Calf', c_oneface: 'Family Resemblance',
  c_onesuit: 'Monoculture', c_grave: 'Hungry Harvester', c_ennead: 'Tuition at the Grange',
  c_soul: 'Wolf at the Door', c_guest: 'Prize Auction', c_crypt: 'Incubator', c_ink: 'Ribbon Cutting', c_royal: 'Parade Float',
}, {
  c_thin: 'A random joker becomes a {Stowaway} and takes up no space. Draw {1 extra card} at the start of every round',
  c_jewels: 'A random joker becomes {Prizewinning}. Every other joker is destroyed',
  c_ink: 'Give up to {2 cards} a random ribbon. Lose 5 gold',
});

export const AMULETS = farm(shared.AMULETS, {
  loop1: 'Market Stall', loop2: 'Trading Post', scales1: 'Coupon', scales2: 'Coupon Book',
  scarab1: 'Wagon Wheel', scarab2: 'Tractor Tire', case1: 'Saddlebag', case2: 'Saddlebags',
  djed1: 'Auction Bell', djed2: 'Auction Block', knot1: 'Savings Tin', knot2: 'Strongbox',
  plume1: 'Fair Ticket', plume2: 'Golden Ticket', eye1: 'Weathercock', eye2: 'Windmill',
}, {
  case1: '{1 more} space for Tractor Cards, spells and curses',
  eye1: '“Raise a move” always includes the Tractor Card for {your most used move}',
  eye2: 'Every Tractor Card raises its move {two levels}',
});

export const OMENS = farm(shared.OMENS, {
  o_guest: 'Stray at the Gate', o_prince: 'Prize Bull', o_gods: 'Morning Crow', o_scribe: 'Seed Delivery',
  o_stranger: 'New Neighbor', o_debt: 'Bounty', o_mirror: 'Double Harvest', o_school: 'One-Room School',
  o_shine: 'Show Day', o_door: 'Changing Shifts', o_wheel: 'Free Rides', o_grave: 'Black Cloud',
}, { o_gods: 'Choose a {Tractor Card} for free now' });
