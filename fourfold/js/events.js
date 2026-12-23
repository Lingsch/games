// Fourfold: what may turn up between maps, and what each choice does.
// needs: crowns or a potion or a curse. does: crowns+40 keep-6 max+8 relic:u (c u r x) gear:c potion:2 up (improve a relic) upgear uncurse sell swap copy lose:potion next:hp25 choice; "60% a | b" is a chance
export const EVENTS = [
  { id: 'box', n: 'A locked strongbox', g: 'lock', d: 'Heavy, and something slides around inside.', o: [['Pay for a key', 'crowns45', 'crowns-45 relic:u'], ['Break it open', '', 'keep-6 relic:c'], ['Leave it', '', '']] },
  { id: 'doors', n: 'Two doors', g: 'key', d: 'One is plain. One is warm to the touch.', o: [['The plain door', '', 'crowns+35'], ['The warm door', '', '50% crowns+95 | keep-10']] },
  { id: 'guard', n: 'A wounded guard', g: 'bandage', d: 'He can still walk, with help.', o: [['Give him a potion', 'potion', 'lose:potion relic:u'], ['Pay for a doctor', 'crowns30', 'crowns-30 keep+14'], ['Go on', '', '']] },
  { id: 'forge', n: 'An old forge', g: 'anvil', d: 'The coals are still hot.', o: [['Improve a relic', 'relic', 'keep-7 up'], ['Melt a relic down', 'relic', 'sell crowns+85'], ['Go on', '', '']] },
  { id: 'marks', n: 'Four marks on a wall', g: 'shieldb', d: 'A shield, a knife, a staff, a cup. One of them will open.', o: [['The shield', '', 'gear:u:fighter'], ['The knife', '', 'gear:u:rogue'], ['The staff', '', 'gear:u:mage'], ['The cup', '', 'gear:u:healer']] },
  { id: 'chest', n: 'A black chest', g: 'toolbox', d: 'It is not locked, and something inside is moving.', o: [['Open it', '', 'relic:x crowns+60'], ['Reach in quickly', '', 'keep-9 relic:c'], ['Leave it', '', '']] },
  { id: 'dice', n: 'A game of dice', g: 'dice', d: 'The dice look fair.', o: [['Stake 40', 'crowns40', '50% crowns+45 | crowns-40'], ['Stake 80', 'crowns80', '46% crowns+130 | crowns-80'], ['Watch', '', '']] },
  { id: 'herbs', n: 'A herb garden', g: 'sprout', d: 'Somebody has kept it well.', o: [['Pick what you need', '', 'potion:2'], ['Rest among the beds', '', 'keep+14']] },
  { id: 'camp', n: 'An empty camp', g: 'campfire', d: 'The fire is out and everyone has gone.', o: [['Take the money box', '', 'crowns+50'], ['Take the gear', '', 'gear:c'], ['Search it all', '', 'crowns+30 gear:c keep-8']] },
  { id: 'mason', n: "A mason's yard", g: 'wall', d: 'Cut stone, stacked and ready.', o: [['Thicker walls', 'crowns60', 'crowns-60 max+15'], ['Patch the walls', 'crowns30', 'crowns-30 keep+20'], ['Go on', '', '']] },
  { id: 'library', n: 'A small library', g: 'book', d: 'The rain has got in, but most of it can be read.', o: [['Copy out scrolls', '', 'scroll:2'], ['Study', 'relic', 'up'], ['Sell the good ones', '', 'crowns+45']] },
  { id: 'toll', n: 'A toll', g: 'coin', d: 'Thirty-five crowns to pass.', o: [['Pay', 'crowns35', 'crowns-35'], ['Push through', '', 'keep-9 crowns+20'], ['Go around', '', 'next:hp12']] },
  { id: 'mirror', n: 'A strange mirror', g: 'mirror', d: 'It shows what you carry, a moment late.', o: [['Reach through', 'relic', 'keep-12 copy'], ['Break it', '', '55% crowns+70 | relic:x'], ['Turn it to the wall', '', '']] },
  { id: 'well', n: 'A deep well', g: 'drop', d: 'You do not hear the stone land.', o: [['Drop in 25 crowns', 'crowns25', '50% crowns-25 relic:c | crowns-25'], ['Drink', '', 'keep+9']] },
  { id: 'grave', n: 'An open grave', g: 'tomb', d: 'Whoever it was meant for never came.', o: [['Dig', '', '58% relic:u | relic:x'], ['Fill it in', '', 'keep+7']] },
  { id: 'rain', n: 'A trader in the rain', g: 'cloud', d: 'She wants to sell before the road floods.', o: [['Sell a potion', 'potion', 'lose:potion crowns+55'], ['Swap a relic', 'relic', 'swap'], ['Go on', '', '']] },
  { id: 'arena', n: 'A challenge', g: 'sword', d: 'The next map can be made harder, for a price.', o: [['Accept', '', 'next:hp28 relic:r'], ['Decline', '', 'crowns+20']] },
  { id: 'smith', n: "A smith's stall", g: 'hammer', d: 'Good work, at a fair price.', o: [['Improve one piece of gear', 'crowns40', 'crowns-40 upgear'], ['Buy a piece', 'crowns50', 'crowns-50 gear:u'], ['Go on', '', '']] },
  { id: 'statue', n: 'A statue with open hands', g: 'person', d: 'It wants something that will be missed.', o: [['Give it strength', '', 'max-18 relic:r'], ['Give it coin', 'crowns70', 'crowns-70 relic:u'], ['Give it nothing', '', '']] },
  { id: 'pool', n: 'A quiet pool', g: 'wave', d: 'Things left in it do not come back up.', o: [['Leave a curse in it', 'curse', 'uncurse'], ['Wash the wounded', '', 'keep+10'], ['Take the coins from it', '', 'crowns+45 keep-5']] },
  { id: 'bees', n: 'A wild hive', g: 'bug', d: 'There is a great deal of honey.', o: [['Take some', '', '60% keep+16 potion:1 | keep-8'], ['Leave it', '', '']] },
  { id: 'maps', n: 'A seller of maps', g: 'globe', d: 'She has walked the road ahead.', o: [['Buy one', 'crowns30', 'crowns-30 choice'], ['Ask the way', '', 'crowns+10']] },
  { id: 'fork', n: 'Time to spare', g: 'hourglass', d: 'You are ahead of schedule.', o: [['Rest', '', 'keep+11'], ['Work', '', 'crowns+38'], ['Practice', 'relic', 'keep-4 up']] },
  { id: 'crate', n: 'Lost supplies', g: 'pack', d: 'Three crates, and time to open one.', o: [['The light one', '', 'potion:2'], ['The heavy one', '', 'gear:c'], ['The one that rattles', '', 'crowns+42']] },
  { id: 'twins', n: 'Two sellers', g: 'scales', d: 'Each says the other is a thief.', o: [['Buy from the first', 'crowns55', 'crowns-55 relic:u'], ['Buy from the second', 'crowns30', '65% crowns-30 relic:u | crowns-30 relic:x'], ['Buy from neither', '', '']] },
  { id: 'flood', n: 'High water', g: 'wave', d: 'The crossing is under a foot of water.', o: [['Carry everything over', '', 'keep-6'], ['Leave the money', 'crowns30', 'crowns-30'], ['Wait it out', '', 'next:hp10']] },
];
// harder levels, each on top of those before it. One more opens with every win
export const FOLDS = [
  ['Enemies have 8% more health.', { hp: 8 }], ['Elites have one more power each.', { affix: 1 }], ['Start each map with 25 less gold.', { start: -25 }], ['Enemies hit 10% harder.', { dmg: 10 }], ['Camps repair a quarter less.', { camp: -25 }], ['Bosses have 15% more health.', { boss: 15 }], ['Shops charge 15% more.', { shop: 15 }], ['Enemies are 5% faster.', { spd: 5 }],
  ['The run begins with a cursed relic.', { curse: 1 }], ['Every wave pays 8% less gold.', { gold: -8 }], ['Enemies have another 10% more health.', { hp: 10 }], ['The keep begins with 80 health.', { keep: -20 }], ['Enemies that get through do 25% more damage.', { leak: 25 }], ['Every wave brings 10% more enemies.', { count: 10 }], ['The last map of each act has two bosses at the end.', { two: 1 }], ['Towers and levels cost 8% more.', { price: 8 }],
];
