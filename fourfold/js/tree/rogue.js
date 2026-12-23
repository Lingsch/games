// Fourfold: every skill of the rogue. How a line is written: see DESIGN.md.
export default `
* 1
S Assassin | dagger | phys knife | 0 02 | +critx40; on wave: stealth4
S Beastmaster | paw | phys bow | 1 11 | every18: sum wolf n1 t14; +sum15
S Swindler | coin | phys dart af1.05 crit14 | 3 33 | +gold20; on crit cd1.5: gain1
S Trapsmith | jaws | fire bomb | 3 12 | every9: trap2 r1
S Phantom | mask | arcane knife | 0 00 | every16: sum clone n1 t9; +dodge5
D Ranger | bow | phys bow | 1 03 | +rng8; per far x6: +dmg4
D Fire Archer | flame | fire bow af1.2 | 1 22 | base add: burn.22 t3
D Stormblade | bolt | storm knife chain1 | 0 11 | on crit: shock3
D Bombardier | bomb | fire bomb splash65 | 3 00 | +area15
D Nightblade | moon | shadow knife | 0 02 | +v.high30; base add: blight.1 t4
H Blood Dancer | drop | phys knife | 0 33 | +leech9 +atk6
H Snow Fox | snow | frost knife | 2 22 | +dodge12; on dodge cd1: chill2, heal.5 self
H Herbalist | leaf | poison dart af1 | 2 00 | every6: hot.55 t5 low
H Dawn Ranger | sun | holy bow | 1 30 | flag dmgheal15
H Duskrunner | hood | shadow dart af1.05 crit12 | 2 11 | +hp20; on low cd18: stealth4, heal2 self
X Venomancer | snake | poison dart | 2 02 | base add: poison.16 n1
X Frost Archer | ice | frost bow af1.25 | 1 00 | base add: chill1
X Saboteur | gear | phys bomb | 3 21 | base add: oil3, slow10 t2
X Hexslinger | heptagram | shadow dart af1.05 | 2 13 | base add: hex2, weak8 t3
X Sparkthief | spark | storm dart af1.05 | 3 22 | base add: shock2; on nth5: stun.6
* 2
S Cutpurse | +gold25 +crit5
S Shadowstep | +crit6; on kill 40%: stealth2
S Quick Fingers | +res25; on kill 30%: gain1
S Bag of Traps | every11: trap1.8 r1
S Wolf at Heel | every17: sum wolf n1 t13
S Street Magic | every15: sum decoy n1 t6; +dodge5
S Dirty Tricks | on nth5: gain1, weak15 t3
S Lucky | on hit 6%: hit2; +crit4
S Loner | if alone: +crit15 +critx15 +dodge10
S High Perch | +rng15; on wave: stealth4
S Fast Hands | +cdr14 +atk5
S Thief's Eye | +v.elite30 +gold15
S Ambush | on wave: stealth3; if first15: +crit15 +critx20
D Double Throw | base +n1 -dmg5
D Marksman | +rng12 +crit6 -atk8
D Contract Killer | +v.boss25 +v.elite25; +gold10
D Serrated | base add: bleed.16 t3
D Quickdraw | +atk22
D Dead Aim | +crit12 +critx15
D Low Blow | +v.low35 +crit4
D From the Dark | +v.high35 +crit4
D Toxic Edge | base add: poison.1 n1
D Powder Load | base +splash35; +area10
D Burning Pitch | base add: burn.17 t3
D Bank Shot | base +chain1
D Piercing Points | base +pierce1; +pen10
D Rhythm of Knives | per cast x10: +atk3
D Gambler's Strike | on nth4: hit1
H Evasive | +dodge15 +hp10
H Blood Thief | +leech9 +hp12
H Field Rations | +regen1.6 +hp15
H Smoke in the Sleeve | on hurt 25% cd5: stealth2; +hp8
H Leather and Luck | +arm30 +dodge8
H Nine Lives | +dodge6; on low cd20: heal2.5 self
H Healer's Herbs | every7: hot.4 t5 low
H Light Sleeper | if calm: +regen3; +hp15
H Charmed Life | +ward45 +dodge6
H Share the Take | on crit cd2: heal.7 low
H Quick Recovery | on kill: heal.6 self; +hp10
H Nobody Looks at Me | -threat50 +dodge10
X Caltrops | base add: slow18 t2
X Numbing Poison | base add: weak10 t3
X Armor Picks | base add: sunder7 t4
X Blinding Dust | on nth4: blind30 t3
X Knock on the Head | on nth6: stun.7
X Sign of the Guild | base add: mark8 t3
X Cold Fingers | base add: chill1
X Loose Wire | base add: shock2
X Evil Charm | on nth3: hex3
X Tar Pots | base add: oil3
X Boo | on crit 25% cd3: fear1
X Hook and Line | on nth6: pull1
X Burst Waterskin | base add: soak3
X Gag | on nth5: silence2
* 3
S Smoke Step | fog | act9 c3: stealth3, hit2 far, blind30 t3 | 0
> X Thick Smoke | sig add: zone.3 r1.6 t5, blind35 t2, slow25 t2
> S Step Through | sig -cd35
> D Poisoned Smoke | sig hit: poison.22 n3; sig add: zone.3 poison r1.5 t4
> S Leave a Shadow | sig add: sum decoy n1 t6
S Shadow Clone | mask | act13 c4: sum clone n1 t12 | 0
> D Better Clone | sig +dmg70
> S Many Clones | sig +n2 -dmg30
> D Spiteful Clone | on sdeath: burst2 shadow r1.4
> S Trade Places | flag undying; on low: stealth4
S Blur | wind | act12 c3: buff self t6 +atk70 +dodge25 | 0
> S Longer | sig +t60
> D Sharper | sig add: buff self t6 +crit25 +critx30
> S Afterimage | on dodge: hit1.4; sig add: sum clone n1 t6
S Clean Getaway | boot | act12 c2: hit2.6 weak, execute12, stealth4, gold2 | 0
> D No Witnesses | sig +n1; +v.low40
> S Fat Purse | sig hit: rob5; +gold25
> H Rooftop Run | sig add: buff self t5 +atk50 +dodge20
> S Alibi | sig add: sum decoy n1 t8, shield2 t6 self
S Headhunter's Eye | eye | act12 c4: buff self t8 +crit35 +critx40; +v.high25 | 1
> D Clear Sight | sig +t30; +pen15
> D Kill Shot | on crit 20%: execute8; +v.low35
> S Calling Shots | sig add: buff others t8 +crit18
> D Open Eye | flag noresist; sig +dmg20
S Call the Wolf | wolf | act12 c3: sum wolf n1 t16; if sum: +atk12 | 1
> S Pack Leader | sig +n1
> S Dire Wolf | sig +dmg80 +t30
> X Hamstring | sig add: buff summons t10 +dmg25; base add: slow25 t2
> X Bark and Bite | sig add: nova0 r3, fear.9
S Falconer | eagle | act10 c3: sum hawk n1 t16, hit1.6 strong | 1
> S Twin Dive | sig +n1
> X Storm Eagle | sig kind:storm; sig hit: shock4
S Bear Friend | bear | act16 c4: sum bear n1 t18 | 1
> S Mother Bear | sig +dmg60; sig add: buff summons t12 +dmg25
> H Honey | sig add: heal2.5 all; +regen.8
> S Sleeping Bear | on low: sum1.4 bear n1 t12; +hp25
> H Back to Back | if sum: +dmg35 +dr15
S Pack Tactics | paw | act9 c3: sum hound n1 t14, buff summons t8 +dmg40 +atk30, hit1.5, mark15 t5 | 1
> D Sic 'Em | sig +dmg40; +v.mark25
> S Wild Family | on kill 20%: sum wolf n1 t10
> S Bring the Boar | every14: sum boar n1 t12
> H One of the Pack | if sum: +hp40 +atk30; sig +t30
S Watch the Road | lighthouse | act14 c3: banner t9 r3 +rng15 +crit10, sum hawk n1 t9 | 1
> S Watch Fire | sig add: banner t9 r3 +dmg18
> X Border Law | wither3: +slow20 +frail10
> S Old Paths | sig +t50; +cdr15
S Rat Catcher | jaws | act12 c3: sum scarab n3 t12; on sdeath: burst.8 r1.1, poison.15 n2 | 2
> S More Vermin | sig +n2
> D Bursting Vermin | on sdeath: burst1.2 r1.3
S Snake Charmer | flute | act11 c3: sum snake n2 t14 | 2
> S Basket of Snakes | sig +n2
> D King Cobra | sig +dmg80
> X Hypnotic Tune | sig hit: stun.5; every10: nova0 r2.6, charm2
> D Dance With Me | if sum: +dmg25 +atk20; sig add: buff summons t10 +atk30
S Swarm | bug | act12 c3: sum swarm n3 t12 | 2
> S Thicker Swarm | sig +n2
> H Swarm Armor | flag intercept20; +dodge15
> S Locusts | sig hit: sunder8 t4; on kill: gold1
S Spike Trap | thorn | act6 c2: trap1.8 r.9 n2, bleed.28 t4 | 3
> D Crueler Spikes | sig +dmg50
> X Spring Trap | sig hit: knock1.5
> S Carpet of Spikes | sig +n2
S Turret | tank | act13 c3: sum turret n1 t18 | 3
> S Second Turret | sig +n1
> D Better Barrels | sig +dmg70
> S Hot Barrels | sig add: buff summons t12 +atk60
> D Self-Destruct | on sdeath: burst3 r1.6; sig -t30
S Decoy | robot | act11 c2: sum decoy n1 t9; +dodge8 | 3
> D Exploding Decoy | on sdeath: burst2.6 fire r1.6
> S Sturdy Decoy | sig +dmg90 +t30
> X Mocking Decoy | sig add: nova0 r3, taunt4, weak20 t5
> D Two of Them | sig +n1; if sum: +dmg25
S Tinker's Tune-Up | wrench | act10 c2: buff all t6 +atk20 +cdr15, heal1 all | 3
> S Grease | sig +dmg30; aura3: +atk10
> H Spare Parts | sig +dmg70; aura3: +regen.6
> S Overwound | sig add: buff all t6 +dmg20, hurt4
> H Plating | sig add: shield1.8 t7 all; aura3: +arm15
S Pickpocket | hand | act6 c2: hit2, rob3, weak15 t4 | 3
> S Nimble | sig -cd30
> D Deep Pockets | per gold x20: +dmg3
> X Take the Weapon | sig hit: weak30 t6; sig +dmg30
> S Cut and Run | sig +dmg40; sig add: stealth2
S Loaded Dice | dice | act7 c2: hit1.4; on sig 50%: hit1.8; on sig 20%: hit3.2 | 3
> S High Stakes | sig +dmg60 +cost40
> S Rigged Table | sig hit: rob2; +gold20
> D Lucky Streak | on crit: stack t8 x8 +crit5; +crit8
> D Snake Eyes | sig kind:poison; sig hit: poison.25 n4
S Marked Cards | scroll | act10 c2: gain2, buff self t6 +crit25 +critx20
S Vanishing Act | mask | act12 c2: stealth4, cool2, buff self t6 +dmg30
S Shade Pact | ghost | act13 c4: sum shade n2 t12
S Gold Rush | coins | act14 c3: gold4, buff self t8 +atk30
S Trap Field | jaws | act11 c3: trap1.7 r1 n3
S Storm Kite | eagle | act12 c3: sum spark n1 t14, hit1.4 storm
D Backstab | knife | act5 c3: hit3.2, bleed.3 t4; if stealth: +dmg40 | 0
> D Between the Ribs | sig +crit35 +dmg15; +pen15
D Fan of Knives | shuriken | act6 c3: nova1.1 r2.4 | 0
> D Poisoned Fan | sig hit: poison.2 n2
D Thousand Cuts | slash | act7 c4: hit.45 n8 | 0
> X Cut to the Bone | sig hit: sunder4 t5, bleed.08 t4
> D Two Thousand | sig +dmg35
> H Cuts That Heal | sig +leech40
D Ricochet | spiral | act6 c3: chain1.4 n5 | 0
> D Trick Angles | sig +n3
> X Harder Bounce | sig +dmg40; sig hit: stun.3
> X Sparks Fly | sig kind:storm; sig hit: shock4
> D Bounce Back | on kill: chain1 n3; sig +gain1
D Crimson Waltz | rose | act8 c3: multi1 n4, bleed.4 t5 | 0
> D Second Partner | sig +n2
> D Closer | sig +dmg40; +v.bleed25
> X Slow Waltz | sig +dmg60 +cd20; sig hit: slow30 t3
> H Till Dawn | +regen1; sig +leech40
D Open Vein | pulse | act6 c3: hit1.2, bleed1 t6 | 0
> D Artery | sig +pot60
> X Cold Blood | sig kind:frost; sig hit: chill2
> D Bleed for Bleed | sig +dmg30; on sig: hurt5; +dmg20
D Death Blossom | flower | act12 c5: nova2.2 r2.4, bleed.27 t5 | 0
> D Wider Bloom | sig +r45
> D Quick Bloom | sig -cost40 -cd20
> S Bloom Again | on kill 25%: cool4; sig +dmg20
D Aimed Shot | crosshair | act7 c3: hit4.2 strong | 1
> D Steady Breath | sig +dmg50; if calm: +crit15
> X Weak Spot | sig +crit35; sig hit: brittle4
> D Through and Through | sig +pierce3
> D Double Tap | sig +echo45
D Longshot | arrow | act9 c3: hit3.3 far, stun.8; +rng20 | 1
> X Heavy Bolt | sig +dmg45; sig hit: knock1.6
D Quiet Hunter | moon | act8 c3: hit2.3 weak, execute12; on kill: gain1, cool1 | 1
> D Clean Kill | sig +dmg40; +v.low30
> S Hide and Horn | on kill: gold1; +gold20
> D Follow the Blood | sig hit: bleed.6 t6; +v.bleed25
> S Night Hunt | on wave: stealth8; if stealth: +dmg60
D Volley | arrow | act6 c3: multi1 n6 | 1
> D Fuller Quiver | sig +n3
> X Heavy Volley | sig +dmg40; sig hit: stun.25
> D Fire Arrows | sig kind:fire; sig hit: burn.35 t4
> D Staggered Ranks | sig +echo40
D Arrow Rain | rain | act11 c4: rain.82 n10 r2.2, slow20 t2 | 1
> D Downpour | sig +n4
> X Pinning Rain | sig hit: root.9
> D Poison Rain | sig kind:poison; sig hit: poison.12 n1
> D Narrow Storm | sig -r30 +dmg60
D Rapid Fire | wing | act9 c3: hit.68 n7; +atk8 | 1
> D No Pause | sig +dmg25 -cd25
> D Stitching | sig hit: bleed.12 t4
> D Hot String | per cast x12: +atk5; sig +gain1
D Split Arrow | trident | act6 c3: line1.8 n3 | 1
> D Forked Shot | sig +n2
> X Barbed Fletching | sig hit: bleed.35 t4, sunder10 t4
> X Push Back | sig hit: knock1
D Venom Bolt | dart | act4 c2: hit2.2, poison.25 n4 | 2
> D Concentrate | sig +pot60
> X Paralytic | sig hit: stun.8, slow30 t3
> D Catalyst | sig hit: detonate.6 poison
> D Double Dose | sig +n1
D Contagion | biohaz | act8 c3: hit1.1, poison.22 n4, spread poison r2 | 2
> D Patient Zero | sig +pot40; +v.poison15
> X Fever | sig hit: weak30 t5
D Epidemic | globe | act15 c5: multi.69 n8, poison.2 n4 | 2
> D Deadlier | sig +pot50
> X Quarantine | sig hit: root1.5, slow30 t4
> D Second Wave | sig +echo50
D Snake Strike | snake | act5 c2: hit1.5 n2, poison.18 n2; +rng5 | 2
> D Two Heads | sig +n1; base +n1
> X Constrict | sig hit: root1.2, weak20 t4
> H Shed Skin | on low: stealth4, heal4 self; +dodge10
> D Fang Deep | sig +crit30; flag critdot
D Venom Spray | drop | act4 c1: cone.97 r2.8, poison.15 n1 | 2
> X In the Eyes | sig hit: blind40 t3
> D Burning Spit | sig kind:fire; sig hit: burn.25 t3
> D Keep Spraying | sig +echo35 +gain1
D Lethal Dose | syringe | act6 c3: hit1.6 strong, poison.3 n5; +v.poison15 | 2
> D Measured Dose | sig +pot45 -cd10
> D Big Animal | +v.boss30 +v.big25; sig +dmg25
> X Mixed Dose | sig hit: burn.4 t4, chill2
D Fungal Bloom | mushroom | act14 c4: zone.51 r1.6 t7, poison.1 n1, sum sapling n1 t12 | 2
> X Spore Cloud | sig +r40; sig hit: blind25 t2
> H Good Mushrooms | sig add: hot.5 t7 all
> D Mycelium | per poison x12: +dmg3; sig +t40
D Big Bomb | dynamite | act9 c3: burst2.7 r1.7, knock.8 | 3
> D Bigger Bomb | sig +dmg35 +r25
> X Shrapnel Bomb | sig hit: bleed.5 t5, sunder10 t5
> D Cluster Bomb | sig add: rain1 n5 r1.8
> X Sticky Bomb | sig +dmg45; sig hit: root1.2
D Fire Bottle | flame | act9 c2: burst.73 fire r1.3, burn.29 t4, zone.44 fire r1.3 t4 | 3
> D Better Spirits | sig +pot50 +dmg20
> X Tar Bottle | sig hit: oil5, slow30 t3
> D Slow Burn | sig +t60
D Mortar | rocket | act9 c3: rain1.1 n4 r1.9, stun.3; +rng25 | 3
> D Range Finder | +rng25; sig +dmg25
> D Barrage | sig +n3
> X Gas Shells | sig kind:poison; sig hit: poison.2 n2, silence1.5
D Chain Reaction | burst | act8 c3: chain1.3 n4; on kill 35%: burst1.5 r1.3 | 3
> D Dominoes | sig +n2
> D Powder Trail | sig kind:fire; sig hit: burn.4 t4
> D Controlled Blast | sig +dmg45; +crit10
D Wild Card | scroll | act8 c3: burst1.2 fire r1.2, burst1.2 frost r1.2, chain1 storm n3 | 3
> S Ace | sig +crit30
> H King of Hearts | sig +dmg45; +hp20
> X Queen of Hearts | sig hit: charm1.5; aura3: +crit6
> S Joker | sig +echo35; flag twocombo
D Flaming Arrows | flame | act6 c3: multi.9 fire n4, burn.28 t4
D Lightning Step | bolt | act7 c3: chain1.5 storm n5, shock4
D Shadow Flurry | moon | act6 c3: hit.6 shadow n5, blight.2 t4
D Arcane Daggers | atom | act6 c3: multi1.15 arcane n5; +pen12
D Frostbite | ice | act6 c3: hit2.3 frost, chill2; +v.freeze30
D Sunlit Shot | sun | act8 c3: hit3.4 holy strong, heal.8 low
H Vampiric Edge | bat | act9 c3: buff self t6 +leech25 +dmg25; +leech6 | 0
> H Thirst | sig +dmg40; on kill: heal1 self
> H Shared Thirst | sig add: buff others t6 +leech12
> S Wasp Nest | sig add: sum swarm n2 t10
> H Pale Skin | +hp30 +ward30; sig +t30
H Nature's Mend | sprout | act8 c2: heal2.3 low, hot.53 t5 low | 1
> H Green Hands | sig +dmg50
> H Hunter's Meal | sig add: buff low t8 +dmg15 +dr12
> H Thorn Coat | sig add: buff low t8 +thorns90
> H Two for the Road | sig +n1 -cd15
H Antidote | potion | act6 c2: heal3 low, cleanse low; aura3: +ward20 | 2
> H Tonic | sig add: buff low t8 +atk25 +dmg15
> H Second Dose | sig add: hot.6 t6 low; sig +dmg30
> H Immunity | aura3: +dr10; +ward40
> D Borrowed Poison | sig add: hit2, poison.2 n3
H Slip Away | fog | act10 c3: stealth2.5, heal2.4 self
H Stolen Life | fang | act6 c3: hit2, heal2 self
H Poultice | leaf | act7 c2: hot.9 t6 low, cleanse low
H Dodge and Weave | feather | act11 c3: buff self t6 +dodge40, heal1 self
H Smoke Screen | cloud | act13 c3: nova0 r2.6, blind40 t4, shield1.6 t5 all
H Share the Spoils | coins | act8 c3: multi1.2 n4, heal1.1 all
H Cloak for Two | hood | act12 c3: shield3 t7 low, buff low t6 +dodge25
H Back-Alley Surgeon | knife | act7 c3: heal3.8 low
H Play Dead | coffin | act16 c2 hp<50: stealth4, hot2 t5 self
H Healing Arrow | arrow | act7 c3: hit1.6 holy far, heal1.9 low
H Leech Dart | dart | act6 c3: hit1.2 poison, poison.2 n2, heal1.6 self
H Campfire Rest | campfire | act15 c3: banner t7 r2.4 +regen2.5 +dr8
H Smuggled Potions | potion | act12 c2: heal2.2 all
H Shadow Veil | moon | act12 c3: buff all t6 +dodge28, stealth2
H Frost Veil | snow | act12 c3: shield2.6 t6 self, nova.5 frost r2, chill2
X Night Terror | ghost | act10 c4: multi1.7 shadow n3, fear1.4 | 0
> D More Teeth | sig +dmg40; +v.fear40
> X Contagious Fear | sig +n2; on kill: nova0 r2, fear.8
X Death Mark | target | act7 c3: hit1.7 strong, mark28 t7 | 0
> D Bigger Contract | +v.big35; sig +dmg40
> X Shared Contract | sig hit: hex6; aura3: +v.mark20
> S Open Contract | on kill: cool2; sig +n1
> X Last Warning | sig hit: doom3 t5
X Poisoned Cup | flask | act8 c3: hit.85 strong, poison.35 n5, weak25 t6 | 0
> D Slow Poison | sig +pot50; +dur20
> D Poisoned Feast | sig hit: spread poison r2
> X Sweet Poison | sig hit: charm2.5
> X Bitter Poison | sig hit: sunder25 t6; +pen10
X Garrote | knot | act6 c3: hit2.7 near, silence4, stun1.2, weak20 t4 | 0
> X Chokehold | sig +dmg50; sig +t30
> X Drag Away | sig hit: pull1.5, root1
> D Bigger Necks | +v.big40 +v.boss15; sig +dmg25
X Snare | jaws | act8 c2: trap2.3 r1.1 n1, root1.8 | 1
> X More Snares | sig +n1
> D Toothed Snare | sig +dmg70; sig hit: bleed.5 t5
> X Net and Bell | sig hit: silence4, weak25 t5
> X Pit | sig +r50; sig hit: slow40 t4
X Frost Arrow | snow | act6 c3: burst1.4 frost r1.3, chill2 | 1
> X Bitter Cold | sig hit: chill2; +v.slow20
> D Shattering | +v.freeze60; sig +dmg25
> X Freezing Fog | sig add: zone.3 frost r1.5 t5, chill1
X Acid Flask | flask | act8 c3: burst1.4 r1.4, sunder22 t6 | 2
> X Stronger Acid | sig hit: sunder12 t6; +pen15
> X Acid Pool | sig add: zone.7 r1.5 t5, sunder10 t2
> X Big Flask | sig +r50 +dmg20
X Witch's Brew | pot | act13 c4: zone.57 r1.8 t6, poison.12 n1, weak20 t3 | 2
> D Boil Over | sig +dmg45; on kill: burst1.2 r1.4
> X Thick Brew | sig hit: slow35 t2; sig +t30
> X Seconds | sig +n1
X Miasma | fog | act12 c4: nova.9 r2.8, poison.15 n3, silence2; wither2.6: +weak12 | 2
> X Green Mist | sig +r30; wither3: +frail12
> D Stinging Mist | sig +dmg50; sig hit: bleed.2 t4
> H Healing Fumes | sig add: heal1.4 all
X Spider's Web | web | act9 c3: zone.4 r1.6 t5, root.7, slow25 t2 | 2
> X Stickier | sig +t40; sig hit: slow20 t3
> S Spider Mother | sig add: sum spider n2 t10
> D Razor Silk | sig hit: bleed.3 t4; sig +dmg40
> X Two Webs | sig +n1
X Withering | leaf | act7 c3: multi.58 n4, blight.53 t6, weak20 t5 | 2
> D Wither to Dust | sig +pot50
> H Drink It In | sig +leech60; +leech6
> D Creeping Rot | on kill: spread all r2.2
> X Autumn | wither3.2: +slow15 +weak15; sig +n1
X Frost Mine | ice | act10 c3: trap1.5 frost r1.4 n1, freeze1.2 | 3
> X Deep Freeze | sig +t50 +dmg20
> D Icicle Mine | +v.freeze50; sig +dmg40
> X More Mines | sig +n1
X Net Launcher | mesh | act7 c2: burst.74 r1.5, root1.8, weak20 t4 | 3
> D Weighted Net | sig +t40; +v.root25
> D Barbed Net | sig hit: bleed.6 t5
> X Two Nets | sig +n1; sig -cd15
X Pressure Plate | target | act11 c3: trap1.3 r1.2 n2, stun.8, mark15 t4 | 3
> X Trapdoor | sig hit: rewind3
> X Swinging Log | sig +dmg70; sig hit: knock1
> D False Step | +v.stun25 +v.mark20; sig +t40
X Shock Coil | tesla | act7 c3: chain1.2 storm n4, stun.3, shock3 | 3
> D Bigger Coil | sig +dmg45
> X Magnet | sig hit: pull.7; sig +dmg25
> D Capacitor | sig +dmg120 +cd60; if full: +dmg30
X Con Artist | mask | act10 c3: multi.6 n3, charm2.5 | 3
> X Longer Con | sig +t50
> X Bigger Crowd | sig +n2
> X Turn on Each Other | sig hit: mark20 t5, hex4
> S Sell the Bridge | sig +dmg20; on sig: gold4
X Flash Powder | glare | act9 c3: nova.6 fire r2.4, blind50 t4
X Tar Flask | bottle | act9 c2: burst.6 r1.5, oil5, slow25 t4
X Curse Bag | heptagram | act8 c3: multi.6 shadow n4, hex6, weak15 t4
X Thunder Dart | bolt | act6 c3: hit1.5 storm, stun.7, shock4
X Nerve Poison | flask | act7 c3: hit1 poison, poison.2 n3, slow40 t4
X Sand in the Eyes | eye | act7 c2: cone.8 r2.4, blind45 t4
X Dawn Flare | sun | act10 c3: burst.9 holy r1.6, blind25 t4, mark12 t4
* 4
S Out of Sight | sig add: stealth2.5
S Cheap Trick | sig -cost34 +gain1
S On the House | sig +free30
S Sleight of Hand | sig -cd30
S Rigged Throw | sig +crit35; on crit cd2: gain1
S Light Fingers | sig hit: rob1; +gold15
S One Left Behind | sig add: trap1.4 r1
S Look Over There | sig add: sum decoy n1 t6
* 6
S Master of Disguise | on kill 50% cd2: stealth2.5; +crit8
S Bottomless Purse | +gold50; per gold x15: +dmg3
S Ace up the Sleeve | flag firstfree; +cdr12
S Combo Artist | +res40; on crit cd2: gain1
S Old Habits | every8: trap1.9 r1.1; +area15
S Wolfpack | every14: sum hound n1 t13; +sum20
S Mirror Trick | every13: sum clone n1 t9; +dodge8
S Daylight Robbery | on hit 6% cd2: rob2; +gold20
S Let It Ride | sig +free30; +crit6
S Same Again | on sig 25%: again; +cdr6
S Rooftop View | +rng30 +crit8; on kill 25% cd3: stealth2
S Early Bird | on wave: stealth3, gain2; if first15: +crit30 +atk25
S Work Alone | if alone: +crit25 +critx40 +dodge15
S Cool Head | if calm: +critx50 +crit10
D Handful of Knives | base +n1 +dmg10
D Killer's Eye | +crit18 +critx35
D Swift Death | +atk38
D Big Game Hunter | +v.boss45 +v.elite45
D Finish the Job | +v.low60; on kill: gain1
D Never Saw It Coming | +v.high50; flag surecrit
D Bleed Them Dry | +v.bleed35; base add: bleed.2 t4
D Deadlier Doses | +pot45; base add: poison.1 n1
D Blasting Powder | base +splash42; +area15
D Skewer | base +pierce2 +dmg15
D Skipping Blade | base +chain2
D Feed the Fire | +v.burn35; base add: burn.2 t3
D Hot Hands | per cast x15: +atk4
D One-Two | on nth3: hit.9
D Glass Dagger | +dmg65 -hp25
D Long Shadows | +v.blight35; base add: blight.15 t4
H Shadow Skin | +dodge25; on dodge cd1: heal.6 self
H Red Thirst | +leech16 +atk10
H Cat's Grace | flag nodie; +dodge8
H Gone in Smoke | on low cd15: stealth4, heal3 self; +hp25
H Reinforced Leather | +arm55 +hp30
H Warded Cloak | +ward80 +dodge8
H Medicine Bag | every6: hot.5 t5 low, cleanse low
H Life for a Life | on kill: heal.8 all
H Healing Edge | flag dmgheal15; +crit5
H Safe House | if calm: +regen6; +hp30
H Hard to Hit | -threat60 +dodge16
H Antivenom | aura3: +ward30 +regen.6
H Take Heart | on crit cd1: heal.6 low; +hp20
X Crippling Venom | base add: slow28 t3, weak12 t3
X Acid Edge | base add: sunder12 t5; +v.sunder15
X Knockout | on nth5: stun1; +v.stun25
X Pocket Sand | on nth3: blind35 t3; +v.blind25
X Wanted Poster | base add: mark13 t4
X Frostbitten | base add: chill1; +v.slow25
X Short Circuit | base add: shock3; on nth4: stun.4
X Hex Merchant | base add: hex3; +v.hex20
X Slick Streets | base add: oil4; wither2.6: +slow14
X Things in the Dark | on enter 20% cd3: fear1.3; +v.fear30
X Tangling Lines | on nth5: root1.4; +v.root30
X Drenched | base add: soak4; on crit: shock3
X Cut Tongues | on nth4: silence3; +v.silence30
X Smoke All Around | wither2.8: +weak18 +dull8
* 7
S Master Thief | @heist
S The House Always Wins | @jackpot
S Vanished | @vanish
S Endless Night | @nightfall
S Field of Teeth | @minefield
S King of Beasts | @beastlord
S Grand Inventor | @tinkerer
S Full House | @wildcard
S Shadow Army | @shadowkin
S Sure Thing | @free
S Second Helping | @echo
S Faster Than Sight | @quick
S First and Last | @dawn
S Eyes Everywhere | @sight
S Lone Shadow | on wave: stealth5; if alone: +crit30 +critx60 +dodge15
S Golden Touch | +gold30; per gold x25: +dmg3 +crit1
S Double Trouble | @champ
S Perfect Timing | @patience
S Copycat | @mimic
S Trap Master | on kill 30%: trap2.4 r1.2; +dur20 +area15
D Twin Fangs | @twinfang
D Heartstopper | +crit25 +critx50; on crit cd1.5: gain1
D A Knife for Everyone | @many
D Hawkeye | @hawkeye
D Storm of Arrows | @volley
D Straight Through | @piercing
D Kill List | @contract
D Leave No One | @reap
D Bodies Drop | @blast
D One Clean Kill | @exec
D Plague Carrier | @outbreak
D Virulence | @virulent
D Everlasting Wounds | @festering
D Cocktail | @cocktail
D Killing Dose | @critvenom
D Bigger Bombs | @bigboom
D Double Charge | @doublebomb
D Glass Assassin | @glass
D Death From Afar | @far
D Sky Hunter | @skyhunt
D Quicksilver | @tempo2
D Burning Blades | @fire
D Lightning Blades | @storm
D Blades of Night | @dark
D Sunlit Blades | @holy
D Enchanted Blades | @arc
D Dripping Blades | @venom
D Red Harvest | @gore4
H Never There | @dodge
H Immortal Thief | @undy
H Feast on Fear | @leech
H Cheat Death | @twice
H Ghost in the Alley | @ghost
H Feeding Frenzy | @feast2
H Brother's Keeper | @oathb
H Wild Heart | @wild
H Evergreen | @regen
H Thick as Thieves | @bind
H Everybody Drinks | @mend
H Cloak of Many | @ward
H Street Doctor | @cleanse
H Rescue Party | @raise
H Hideout | @keep
H Hard Living | @pain2
H On the Edge | @edge2
H Camp in the Wild | @camp
H Old Fox | @years
H Good Company | @guard
H Angel of the Alley | flag dmgheal26; +crit10
X Webs Everywhere | @mire
X Paralysis | @stun
X Snared | @root
X Not a Sound | @hush
X Price on Your Head | @deathmark
X Smoke and Mirrors | @smoke
X Weak Points | @frail
X Bad Dreams | @fear
X Curse of the Guild | @hex
X The Last Cup | @doom
X Blindfold | @blind
X Brittle Bones | @brittle
X Oil Fire | @oil
X Drowning Rain | @soak
X Grappling Hook | @pull
X Winter Stalker | @stalk
X Frozen Blades | @frost
X Cut Throats | @throat
X Charmer | @charm3
X Caustic Rain | @caustic
X Blowback | @knock
X Turn Back the Clock | @rewound
* names
Assassin: Vanisher, Backstabber, Smokewalker, Silencer, Deathmarker, Cutthroat, Ghostblade, Garroter, Alley Cat, Dirkmaster, Shadewalker, Footpad, Spymaster, Bounty Killer, Lurker, Kidnapper
Beastmaster: Packleader, Wolfmaster, Bearmaster, Houndmaster, Hawkmaster, Beasthunter, Wolfblood, Tuskhunter, Stagrunner, Beastclaw, Denkeeper, Snarekeeper, Wildcaller, Fangmaster, Shepherd, Cagemaster
Swindler: Grifter, Gambler, Smuggler, Blackmailer, Cardsharp, Coinblade, Racketeer, Extortionist, Fence, Pirate, Lucky Devil, Forger, Ringleader, Highway Robber, Loan Shark, Crime Lord
Trapsmith: Trapmaster, Minelayer, Tunnel Rat, Netcaster, Sapper, Demolitionist, Fuselighter, Boobytrapper, Tinkerer, Grenadier, Bunkerkeeper, Snaresmith, Engineer, Firetrapper, Barricader, Ambusher
Phantom: Illusionist, Mirrorblade, Dreamwalker, Trickster, Mindthief, Phantom Blade, Blinkblade, Spellthief, Mirage, Riftdancer, Mistwalker, Dreamthief, Hypnotist, Mindcutter, Daydreamer, Mindbender
Ranger: Pathfinder, Sharpshooter, Greenwarden, Stalker, Deadeye, Sniper, Longstrider, Kneecapper, Scoutmaster, Bowmaster, Woodwalker, Trailblazer, Outrider, Trophy Hunter, Gamekeeper, Tracker
Fire Archer: Beacon Archer, Firebow, Emberscout, Smoke Archer, Flamebow, Pyre Archer, Phoenix Archer, Cinderbow, Torchrunner, Sparkbow, Hearth Ranger, Ashscout, Signal Archer, Blazebow, Emberfox, Arsonist
Stormblade: Stormdancer, Lightning Thief, Windrunner, Thunderfoot, Flashblade, Boltblade, Galedancer, Sparkblade, Cloudwalker, Windblade, Stormrider, Static Dancer, Skydancer, Thunderknife, Breezewalker, Shockdancer
Bombardier: Cannoneer, Rocketeer, Powdermaster, Smoke Bomber, Bombmaker, Blastmaster, Shellshocker, Blastbinder, Siegebreaker, Firecracker, Blast Shield, Flarethrower, Fireworker, Firebomber, Sandbagger, Wrecker
Nightblade: Shadowmaster, Shadowblade, Nightwalker, Nightshade, Duskblade, Nightstalker, Moonthief, Gloomstalker, Shadecloak, Nightraven, Umbrawalker, Murkblade, Gloomcaller, Soulthief, Veilwalker, Night Haunt
Blood Dancer: Crimson Mask, Crimson Dancer, Bloodthief, Red Siren, Redblade, Bloodfang, Vampire, Veincutter, Rosewalker, Petal Dancer, Bloodmoon, Leechblade, Masquerader, Veinripper, Bloodwarden, Carver
Snow Fox: Arctic Fox, Frostfang, Snowstep, Icefoot, Silver Fox, Winterfang, Frostfox, Icicle Thief, Whitecloak, Snowblade, Snow Hare, Frostwalker, Snowdrifter, Coldblade, Ice Skater, Snowblinder
Herbalist: Apothecary, Nettle Thief, Wildmender, Mushroomer, Alchemist, Wormwood, Medicine Thief, Hemlock, Brewmaster, Thornpicker, Herbwarden, Sleepbringer, Potioneer, Thornbrewer, Salvemaker, Toadkeeper
Dawn Ranger: Dawnrunner, Sunarrow, Morningstar, Flarebow, Lightstrider, Sunshot, Dawnstrider, Glintbow, Sunscout, Goldbow, Mercybow, Halohunter, Daybreaker, Lightlancer, Sunshade, Glarebow
Duskrunner: Duskthief, Twilight Thief, Fadewalker, Gravedigger, Sundowner, Dreadknife, Barrow Thief, Tomb Robber, Lantern Thief, Crowfoot, Deathdodger, Mothwing, Crypt Runner, Ravenblade, Hollow Walker, Bogeyman
Venomancer: Serpent Lord, Venomcaster, Toxicologist, Webspinner, Viper, Poisoner, Cobra, Acidmancer, Adder, Scorpion, Basilisk, Fenwalker, Plaguelord, Asp, Swampviper, Miasmist
Frost Archer: Winterbow, Frostbow, Snowscout, Icehunter, Hailbow, Icebow, Winterwolf, Shiverbow, Snowstrider, Rimebow, Arctic Warden, Frost Trapper, Blizzard Archer, Glacierbow, Snowwarden, Froststalker
Saboteur: Gremlin, Wrench Thief, Greaser, Monkeywrench, Tunneler, Wallbreaker, Scrapper, Wheelbreaker, Junkdealer, Scrapblade, Scrapshield, Oilrunner, Machinist, Fuseblower, Rigger, Dismantler
Hexslinger: Jinxer, Hexthrower, Charmseller, Curse Dealer, Hexthief, Curseknife, Dollmaker, Voodoo Thief, Fortune Teller, Hexdancer, Luckstealer, Omenreader, Black Cat, Evil Twin, Witchfriend, Misfortune
Sparkthief: Coilmaster, Sparkshooter, Lightning Rod, Staticfoot, Voltblade, Arcshooter, Cloudcloak, Zapper, Wirewalker, Boltrunner, Copperheart, Wiretapper, Stormtrapper, Thunderdart, Insulator, Short Fuse
`;
