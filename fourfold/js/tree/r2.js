export default `
# Venomancer | snake | base add: poison.16 n1
= virulent: +pot60; base add: poison.12 n1
= outbreak: on kill: spread all r2.4; +area20
= cocktail: base add: poison.1 n1, bleed.12 t3, burn.1 t3
= festering: flag lastdot; +pot25
= caustic: wither3: +unward20; +poison25
= serpent: every11: sum snake n2 t12; +sum30
= critvenom: flag critdot; +crit20 +critx20
= charm5: sig hit: charm2.5; +pot20
= zoneac: sig add: zone.9 r1.8 t6, sunder10 t2
= gate3: +hp60 +dr15; if choke: +dmg60 +block3
= beast5: +sum50; if sum: +crit15 +dmg20
= stalk2: +v.slow40; +v.root25
= gore5: +v.bleed35; sig hit: bleed.4 t5
= reaction: sig add: detonate.8 poison; +poison20
> Toxicologist | flask | +pot20
>> Venom Bolt | dart | act4 c2: hit2.2, poison.25 n4
- Concentrate | sig +pot60 | Concentrator:virulent, Black Drop:doom, Boiled Down:might, Essence-Maker:pure
- Paralytic | sig hit: stun.8, slow30 t3 | Paralyzer:stun, Numb-Tongue:hush, Frozen Face:mire, Puppet-Cutter:root
- Catalyst | sig hit: detonate.6 poison | Quickened Venom:reaction, Fizz-Maker:blast, Quick Chemist:quick, Lab Fire:fire
- Double Dose | sig +n1 | Double-Doser:many, Two Bottles:echo, Careful Pourer:gold, One for You:twin
>> Acid Flask | flask | act8 c3: burst1.4 r1.4, sunder22 t6
- Stronger Acid | sig hit: sunder12 t6; +pen15 | Armor-Melter:brittle, Hole-in-the-Floor:caustic, Clasp-Dissolver:frail, Acid-Eater:pure
- Acid Pool | sig add: zone.7 r1.5 t5, sunder10 t2 | Pool-Maker:zoneac, Wet Sizzle:soak, Drain-Poet:mire, Slippery When:oil
- Big Flask | sig +r50 +dmg20 | Big-Flasked:wide, Barrel-Roller:knock, Cask-Bearer:splat, Vat Lord:vital
- Smoking Flask | sig hit: blind40 t3 | Smoke-Chemist:blind, Tear-Bringer:fear, King of Tears:gold, Gray Apron:dark
>> Antidote | potion | act6 c2: heal3 low, cleanse low; aura3: +ward20
- Tonic | sig add: buff low t8 +atk25 +dmg15 | Tonic-Seller:bless, Pep-Pourer:haste, Blue Bottle:rally, Wake-Up Man:dawn
- Hair of the Snake | sig add: hot.6 t6 low; sig +dmg30 | Snake-Hair Healer:mend, Bitter Medicine:cleanse, Old Remedy:years, Saint of Remedies:regen
- Immunity | aura3: +dr10; +ward40 | Immune-Maker:guard, Hedge Doctor:ward, Clean Water:bind, Iron Stomach:wall
- Borrowed Poison | sig add: hit2, poison.2 n3 | Poison-Borrower:leech, Give-and-Take:virulent, Sin-Eater's Cook:dark, Swap-Cup:mimic
>> Witch's Brew | pot | act13 c4: zone.57 r1.8 t6, poison.12 n1, weak20 t3
- Toad and Tail | sig hit: hex4 | Toad-and-Tail:hex, Newt-Eyed:blind, Moon-Stirrer:arc, Cat on the Sill:doom
- Boil Over | sig +dmg45; on kill: burst1.2 r1.4 | Boiled-Over:blast, Lid-Rattler:storm, Long Ladle:far, Hearth Hag:fire
- Thick Brew | sig hit: slow35 t2; sig +t30 | Thick-Souper:mire, Thick as Tar:root, Cold Broth:frost, Swamp Cauldron:festering
- Seconds | sig +n1 | Seconds-Server:many, Two Cauldrons:echo, Shared Cauldron:wide, Never-Empty Pot:free
> Plaguebringer | skull | on kill 40%: spread poison r1.8
>> Contagion | biohaz | act8 c3: hit1.1, poison.22 n4, spread poison r2
- Patient Zero | sig +pot40; +v.poison15 | Zeroth Patient:virulent, First Cough:dawn, Door-Handle:hush, Plague Profits:gold
- Airborne | sig +r60; sig +n1 | Air-Bearer:outbreak, Dandelion:wide, Open Window:far, King of Coughs:knock
- Mutation | sig hit: burn.3 t4, bleed.3 t4 | Mutator:cocktail, Three-Headed Cold:prism, New Strain:fuse, Odd Lump:prey
- Fever | sig hit: weak30 t5 | Fever-Dreamer:frail, Hot Forehead:fire, Sweat and Shake:storm, Delirium:charm5
>> Rat Catcher | jaws | act12 c3: sum scarab n3 t12; on sdeath: burst.8 r1.1, poison.15 n2
- More Vermin | sig +n2 | Vermin-Friend:horde, Pied Killer:many, King Below:host, Under-Floor:breed
- Fat Vermin | sig +dmg70 | Fat-Rat Lord:champ, Prize Ferret:might, Bait-Layer:gold, Tail-Counter:serpent
- Bursting Vermin | on sdeath: burst1.2 r1.3 | Vermin-Burster:blast, Popping Rat:bomb, Tainted Bait:doom, Red Pantry:bleed
- Nest | sig add: zone.5 r1.4 t5 | Nest-Keeper:zoneac, Straw Mother:regen, Warm Corner:festering, Egg-Counter:grow
>> Miasma | fog | act12 c4: nova.9 r2.8, poison.15 n3, silence2; wither2.6: +weak12
- Choking Air | sig hit: silence2, stun.4 | Choker:hush, Closed Door:stun, Sealed Tomb:dark, Stolen Breath:root
- Green Mist | sig +r30; wither3: +frail12 | Green Veil:frail, Swamp-Breath:wide, Lantern of Rot:mark, Willow-Smoke:blind
- Stinging Mist | sig +dmg50; sig hit: bleed.2 t4 | Mist-Stinger:bleed, Hornet Fog:prey, Needles in Air:splat, Salt Wind:brittle
- Healing Fumes | sig add: heal1.4 all | Fume-Healer:mend, Incense-Bearer:holy, Steam Doctor:cleanse, Cauldron Saint:ward
>> Epidemic | globe | act15 c5: multi.69 n8, poison.2 n4
- Everyone | sig +n5 | Everyone's Problem:many, Whole Town:outbreak, Long Sickbed:leap, Church Bells:echo
- Deadlier | sig +pot50 | Deadlier Strain:virulent, Short Season:exec, Chalk Doors:doom, Cart-Puller:reap
- Quarantine | sig hit: root1.5, slow30 t4 | Quarantiner:root, Gate-Closer:gate3, Rope and Bell:mire, Forty Days:years
- Second Wave | sig +echo50 | Second-Waver:rally, Back Again:free, Winter Sickness:frost, Late Bloom:dusk
> Serpent-Tongue | fang | +atk10 +crit5
>> Snake Strike | snake | act5 c2: hit1.5 n2, poison.18 n2; +rng5
- Two Heads | sig +n1; base +n1 | Two-Headed:twin, Forked Mind:many, Coin-Toss Snake:gold, Sister Snakes:leap
- Constrict | sig hit: root1.2, weak20 t4 | Constrictor:root, Slow Embrace:mire, Coil and Hold:frail, Rib-Counter:brittle
- Shed Skin | on low: stealth4, heal4 self; +dodge10 | Skin-Shedder:dodge, New Scales:regen, Paper Snake:undy, Left-Behind:twice
- Fang Deep | sig +crit30; flag critdot | Fang-Deep:critvenom, Pressure Point:crit, Blue Vein:virulent, Hollow Tooth:leech
>> Snake Charmer | flute | act11 c3: sum snake n2 t14
- Basket of Snakes | sig +n2 | Snake-Basket:serpent, Market Charmer:horde, Rope Trick:many, Wicker Lord:host
- King Cobra | sig +dmg80 | Cobra-Keeper:champ, Hooded Dancer:might, Swaying King:fear, Gold Eye:mark
- Hypnotic Tune | sig hit: stun.5; every10: nova0 r2.6, charm2 | Hypnotist:charm5, Slow Piper:mire, Eyes Like Coins:gold, Sleepy Flute:hush
- Dance With Me | if sum: +dmg25 +atk20; sig add: buff summons t10 +atk30 | Snake-Dancer:swift, Barefoot Piper:haste, Belly-Dancer:dodge, Two-Step Viper:beast5
>> Spit | drop | act4 c1: cone.97 r2.8, poison.15 n1
- In the Eyes | sig hit: blind40 t3 | Eye-Spitter:blind, Rude Snake:fear, Stinging Breath:frail, Spectacled Cobra:mark
- Long Spit | sig +r50 +dmg20 | Long-Spitter:far, Fence-Clearer:wide, Contest Winner:might, River-Crosser:soak
- Burning Spit | sig kind:fire; sig hit: burn.25 t3 | Fire-Spitter:fire, Burning Tongue:oil, Drake-Snake:splat, Kiln Tongue:cocktail
- Keep Spitting | sig +echo35 +gain1 | Spit-Repeater:free, Llama Lord:echo, Dribble King:storming, Rainy Day:quick
>> Lethal Dose | syringe | act6 c3: hit1.6 strong, poison.3 n5; +v.poison15
- Overdose | sig hit: detonate1 poison | Over-Doser:reaction, Final Draught:exec, Empty Bottle:blast, Last Swallow:doom
- Measured Dose | sig +pot45 -cd10 | Dose-Measurer:virulent, Careful Measure:festering, Drip-Counter:years, Glass Rod:critvenom
- Big Animal | +v.boss30 +v.big25; sig +dmg25 | Big-Animal Doctor:slay, Elephant Dart:stun, Ox-Dropper:pure, Hydra's Vet:vital
- Mixed Dose | sig hit: burn.4 t4, chill2 | Mixer:cocktail, Every Poison:fuse, Rainbow Vial:prism, Wrong Label:storm
> Blightweaver | web | +area15; flag slowkill
>> Spider's Web | web | act9 c3: zone.4 r1.7 t6, root.8, slow30 t2
- Stickier | sig +t40; sig hit: slow20 t3 | Sticky-Webber:mire, Glue-Maker:root, Fly-Counter:stalk2, Honey Net:pull
- Spider Mother | sig add: sum spider n2 t10 | Spider-Mother:horde, Egg-Sac Lord:breed, Eight-Legged Court:host, Queen of Webs:champ
- Razor Silk | sig hit: bleed.3 t4; sig +dmg40 | Razor-Silker:bleed, Loom of Knives:gore5, Thread-Cutter:brittle, Silk Guillotine:exec
- Two Webs | sig +n1 | Two-Webber:many, Corner to Corner:wide, Lace-Maker:echo, Rafter to Rafter:far
>> Swarm | bug | act12 c3: sum swarm n3 t12
- Thicker Swarm | sig +n2 | Swarm-Thickener:horde, Living Cloud:host, Black Weather:storm, Buzzing King:breed
- Biting Swarm | sig +dmg50; +v.poison15 | Midge-Master:virulent, Red Welts:bleed, Itch-Bringer:frail, Summer Evening:dusk
- Swarm Armor | flag intercept20; +dodge15 | Bee-Coated:dodge, Hive-Skinned:guard, Wasp-Waist:thorn, Crawling Cloak:undy
- Locusts | sig hit: sunder8 t4; on kill: gold1 | Locust-Caller:gold, Stripped Field:caustic, Eighth Curse:doom, Bare Branch:brittle
>> Withering | leaf | act7 c3: multi.58 n4, blight.53 t6, weak20 t5
- Wither to Dust | sig +pot50 | Dust-Witherer:dark, Dry Riverbed:virulent, Brown Garden:festering, Old Rot:years
- Drink It In | sig +leech60; +leech6 | Life-Drinker:leech, Root-Thirst:vital, Sap-Stealer:mend, Fat Tick:grow
- Creeping Rot | on kill: spread all r2.2 | Rot-Creeper:outbreak, Under-Bark:hex, Wet Leaf:soak, Quiet Mold:hush
- Autumn | wither3.2: +slow15 +weak15; sig +n1 | Autumn-Bringer:mire, Last Leaf:brink, Harvest Moth:exec, October King:dusk
>> Fungal Bloom | mushroom | act14 c4: zone.51 r1.6 t7, poison.1 n1, sum sapling n1 t12
- Spore Cloud | sig +r40; sig hit: blind25 t2 | Spore-Cloud:blind, Puffball King:splat, Damp Hollow:wide, Fairy Ring:charm5
- Good Mushrooms | sig add: hot.5 t7 all | Good-Mushroomer:mend, Forager Saint:regen, Broth-Maker:cleanse, Basket and Knife:ward
- Strange Mushrooms | sig hit: fear1, hex4 | Strange-Mushroomer:fear, Purple Cap:arc, Talking Stump:hex, Wide Pupils:fuse
- Mycelium | per poison x12: +dmg3; sig +t40 | Mycelist:festering, Thread Under All:bind, Slow Kingdom:years, Pale Root:caustic
`;
