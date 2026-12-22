// Fourfold: the twelve ancients. art: which creature stands for each. src: name | picture | whose | what it does. Nothing here is found anywhere else.
export const ANCIENT = [
  { id: 'oak', act: 1, n: 'Old Father Oak', art: 'fz_elder_m', col: '#7ec850', d: 'Things that grow.', src: `
Acorn of the First Tree | egg | - | per wave x40: +dmg2 +hp2
Living Bark | log | - | +hp25 +regen1.2 +arm20
Green Crown | crown | h | +heal40; on heal 12%: hot.6 t6 all
Root Network | roots | - | base add: slow12 t2; +v.root50 +v.slow18
Walking Grove | oak | - | on wave: sum treant n1 t24; +sum30
Sap of Ages | potion | - | on low: heal8 self, buff self t8 +dmg40; +hrec25
Seed Vault | toolbox | - | @start90 @purse20
Ring of Seasons | ring | - | if late: +dmg30 +atk15 +regen1` },
  { id: 'bell', act: 1, n: 'The Drowned Bell', art: 'fz_isles_m', col: '#4ac8e0', d: 'Water, cold and quiet.', src: `
Tide Chart | wave | - | on hit 14%: soak4; +frost25 +storm15
Anchor Stone | anchor | f | +block2 +dr12; on hold: slow40 t3
Pearl of Silence | gem | - | on crit 25%: silence3, blind25 t3; +crit8
Undertow Ring | ring | m | sig hit: pull1, soak4; sig +dmg20
Salt-Eaten Bell | bell | - | on nth6: nova.9 frost r1.8, chill1
Captain's Rum | bottle | - | @potions2 @brew40
Deep Cold | snow | - | +frost35 +v.freeze50; on freeze: brittle3
Message in a Bottle | paper | - | @choice1 @crowns30` },
  { id: 'toll', act: 1, n: 'The Toll-Taker', art: 'fz_market_m', col: '#f0b83a', d: 'Gold, and what it buys.', src: `
Bottomless Purse | coins | - | @purse45
Golden Ruler | planks | - | @price-18
Coin Golem | golem | f | per gold x15: +dmg3 +arm3
Tax Collector's Seal | seal | - | on kill 12%: gold3; +gold25
The First Contract | scroll | - | @free1 @sell @undo
Weight in Gold | scales | - | per gold x16: +crit1.5 +critx4
Market Day | pack | - | @shop-35 @crowns40
Interest | book | - | @start60 @purse15 @early100` },
  { id: 'wolf', act: 1, n: 'The First Wolf', art: 'greymane', col: '#c8ccd8', d: 'Speed, and the hunt.', src: `
Hunter's Moon | moon | - | +atk18 +crit6; on kill: stack t5 x5 +atk4
Red Trail | paw | - | on crit: bleed.35 t5; +v.bleed25
Leader of the Pack | wolf | r | on wave: sum wolf n3 t26; +sum35
Throat-Bite | fang | - | +v.low45; on kill 20%: cool1.5
Winter Coat | bear | - | +dodge10 +hp15 +frost15
Silver Eye | eye | - | +rng18; per far x8: +critx8
Never Alone | wolf | - | per ally x6: +atk4 +dmg3
Howl at the Gate | megaphone | - | on wave: buff self t15 +atk40 +dmg20` },
  { id: 'giant', act: 2, n: 'The Sleeping Giant', art: 'fz_giant_m', col: '#c89a6a', d: 'Weight, patience, one great blow.', src: `
Giant's Thumb | hand | - | +hp40; flag hpdmg2.2
Mountain Heart | mountain | f | +arm70 +ward50; flag armdmg4
Slow Fist | fist | - | flag stillness; +dmg25 +critx40
Boulder for a Pillow | rock | - | on nth6: stun1; +v.stun50 +v.big30
Deep Breath | wind | - | if calm: +dmg50 +regen2
Belt of the Hill | circle | - | +area25 +dmg18
Too Big to Fall | tower | - | flag undying; +dr10; on low: nova3 r2.4, knock1.5
Snore | zzz | - | @foespd-12` },
  { id: 'kiln', act: 2, n: 'The Kiln', art: 'fz_fire_m', col: '#ff7a2e', d: 'Fire, and what is left after.', src: `
Everburning Coal | rock | - | base add: burn.18 t3; +fire30
Heart of Slag | volcano | - | on kill 30%: burst1.4 fire r1.4, burn.4 t3
Glassblower's Breath | glass | m | sig kind:fire; sig +dmg45; sig hit: burn.6 t4
Ash Crown | crown | - | +v.burn50 +pot25
Fire in the Belly | campfire | f | on hurt 25%: nova.8 fire r1.6; +thorns70
Tempered Steel | anvil | - | +dmg28 +arm15 -frost20
Smoke and Mirrors | cloud | r | +dodge18; on dodge: burst1 fire r1.3
Forge-Mark | hammer | - | per skill: +dmg5 +hp4` },
  { id: 'eyes', act: 2, n: 'The Thousand-Eyed', art: 'fz_dream_m', col: '#c07aff', d: 'Seeing far, and seeing through.', src: `
Lidless Gaze | eye | - | +rng30; base add: mark6 t3
Loose Threads | yarn | - | flag noresist; +arcane20
The Long Look | binoc | m | flag allmap; +dmg12
Folded Space | cube | - | sig +echo30
Whispered Names | lips | - | on hit 10%: hex5; +v.hex25
Second Thoughts | brain | - | on sig 25%: reset; +res20
Dream Eater | bat | - | on kill: gain8, cool.4; +cdr12
All at Once | atom | - | flag twocombo; on combo: burst.8 arcane r1.3, gain8` },
  { id: 'saint', act: 2, n: 'The Bone Saint', art: 'fz_dead_m', col: '#d8e0c0', d: 'Falling, and getting up.', src: `
Splinter of the Saint | bone | - | flag nodie; +hp15
Ossuary Key | key | - | on kill 16%: sum bones n1 t16; +sum40
Borrowed Time | hourglass | - | per revive x8: +dmg14 +atk6; flag undying
Black Halo | hcross | h | flag healdmg55; +shadow25 +holy25
Grave Goods | tomb | - | on allydown: gold6, buff self t14 +dmg50; @phoenix
Hollow Bones | feather | - | +atk28 +crit8 -hp12
Last Rites | cross | h | on allydown cd18: revive75; +heal20
Patient Worm | snake | - | base add: blight.12 t4; +v.blight40` },
  { id: 'storm', act: 3, n: 'The Storm Mother', art: 'fz_sky_m', col: '#ffe14d', d: 'Lightning, wind, and more lightning.', src: `
Thunderhead | cloud | - | on nth3: chain.8 storm n5
Eye of Calm | eye | - | +cdr28 +res30
Conductor's Rod | rod | - | base +chain1; +storm30
Wings of the Gale | wings | - | +atk32 +rng10
Static Heart | heart | - | on hit 20%: shock4; +v.shock35
Rain Without End | rain | m | sig add: rain.8 storm n7 r2.4, soak3; +storm20
Crown of Lightning | crown | - | +critx70; on crit 30%: chain.6 storm n3
Downdraft | wind | - | on nth8: knock1.2, stun.5; @foespd-8` },
  { id: 'hive', act: 3, n: 'The Hive Queen', art: 'fz_hive_m', col: '#ffc12e', d: 'Many small things.', src: `
Royal Jelly | jar | - | +sum90; if sum: +dmg25
Brood Chamber | egg | - | on wave: sum swarm n2 t30; on kill 10%: sum swarm n1 t14
Venom Sac | flask | - | base add: poison.2 n1; +pot40
Hexagon | nut | - | per ally x8: +dmg6 +dr2
Worker's Creed | bug | - | per skill: +atk6 +dmg3
Sweet Rot | tongue | r | on hit 10%: charm1.2, poison.3 n3; +poison30
Wax Armour | shield | - | on wave: shield10 t60 self; if shield: +dmg22
The Swarm Provides | gift | - | @towers2 @place-40` },
  { id: 'engine', act: 3, n: 'The Unmade Engine', art: 'fz_machine_m', col: '#9ab8d0', d: 'Doing it again, faster.', src: `
Infinite Spring | gear | - | sig -cd28
Master Cylinder | battery | - | per cast x15: +dmg4 +cdr2
Copy of a Copy | robot | - | flag copycat18; sig +dmg20
Overclock | clock | - | +atk30 +cdr20; on sig: hurt1.5
Turret Plans | tank | r | on wave: sum turret n2 t40; +sum40
Second Shift | uturn | - | flag twin45
Fail-Safe | wrench | - | @lastkeep25 @keepmax30; flag undying
Perfect Ratio | dna | - | +dmg14 +atk14 +crit7 +cdr14 +hp14` },
  { id: 'dragon', act: 3, n: 'The Last Dragon', art: 'fz_canyon_m', col: '#ff5a3a', d: 'Power, at a price.', src: `
Dragon's Heart | heart | - | +dmg55 -hp10
Hoard | coins | - | @start200 @purse40 @crowns40
Scales of the Last | dragon | - | +arm60 +ward60 +dr14
Breath Held | flame | - | sig +dmg65 +cd15
Tooth of the Wyrm | fang | - | +crit14 +critx60
Tyrant's Eye | glare | - | +v.boss60 +v.elite60 +v.high25
Wrath | fist | f | per hurt x14: +dmg6; +leech10
Final Bargain | seal | - | +dmg85 +atk25; @keepmax-35 @leak20` },
];
