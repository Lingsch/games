export default `
# Cryomancer | snow | base add: chill1
= deepfreeze: sig hit: freeze1.3; +v.freeze40
= shatterer: +v.freeze80; on freeze: brittle4
= winter: wither3.4: +slow28 +dull15
= iceblock: on low: shield8 t6 self, nova1 frost r2.6, freeze1.4; +hp25
= permafrost: sig add: zone.6 frost r1.8 t7, chill1
= snowball: per kill x30: +frost3; sig +r25
= hail: sig add: rain.8 frost n8 r2.2, chill1
= hourice: flag deepice; +dur30 +frost20
= ward2: sig +n2; aura3: +dr8 +ward20
= legionice: +sum50; per sum x6: +dmg9
= hawkice: +rng30 +crit15; +v.high40
= gore7: +v.bleed35; +crit10 +critx30
= stalkice: +v.slow40; sig hit: slow35 t3
= mirror: every14: sum clone n1 t10; +sum40
> Frostbinder | ice | +dur20
>> Frost Nova | snow | act9 c30: nova1.3 frost r2.6, freeze1.2
- Wider Nova | sig +r45 | Nova-Widener:wide, White Ring:winter, Pond-Freezer:soak, Breath of Winter:mire
- Longer Freeze | sig +t60 | Long-Freezer:deepfreeze, Stopped Clock:hourice, Gallery of Ice:years, Sleeping Lake:hush
- Brittle Nova | sig hit: brittle5, sunder15 t5 | Brittle-Maker:brittle, Thin-Ice Mage:shatterer, Glazier:crit, Cold Hammer:exec
- Second Nova | sig +echo45 | Nova-Repeater:echo, Two Winters:many, Ripple Mage:quick, Skipping Frost:leap
>> Ice Tomb | coffin | act8 c35: hit3.7 frost strong, freeze3, brittle4
- Family Crypt | sig +n1 | Crypt-Freezer:many, Row of Tombs:leap, Cold Cousins:pack, Winter Cemetery:dark
- Crushing Ice | sig +dmg70; +v.freeze30 | Tomb-Crusher:might, Slow Glacier:still, Nutcracker Mage:shatterer, Deep Pressure:pure
- Preserve | sig add: shield3 t7 low; aura3: +dr6 | Preserver:ward, Larder Mage:keep, Amber and Ice:guard, Snow-Sleeper:regen
- Melt Away | sig hit: soak6, sunder15 t6 | Melt-Awayer:soak, April Mage:fuse, Dripping Tomb:mire, Slush King:storm
>> Glacier | mountain | act16 c45: zone.57 frost r2 t8, chill1, slow40 t2
- Marching Glacier | sig +r40; sig hit: knock.4 | Glacier-Marcher:knock, Valley-Carver:wide, Slow Army:permafrost, Boulder in Ice:might
- Blue Heart | sig +dmg60; +frost20 | Blue-Hearted:might, Old Ice:years, Whale-Colour:vital, Deep Blue:pure
- Cracking Ice | sig add: rain1 frost n5 r2 | Ice-Cracker:hail, Loud Lake:storming, Calving Berg:splat, Creaking Mage:fear
- Shelter | sig add: banner t8 r2.6 +dr12 +ward30 | Ice-Shelterer:guard, Igloo Saint:bind, Snow-Wall Lord:wall, Warm Inside:mend
>> Winter's Grasp | hand | act4 c25: multi1.5 frost n4, root1.4, chill2
- Many Hands | sig +n3 | Many-Handed Winter:many, Fingers of Frost:leap, Cold Crowd:winter, Handshake Mage:gold
- Tighter Grasp | sig +t45; sig hit: weak20 t4 | Tight-Grasper:root, White Knuckles:frail, Wrist-Breaker:brittle, Held Hands:bind
- Pull Under | sig hit: pull1, soak4 | Under-Puller:pull, Cold Water:soak, Drowning Mage:hush, Lake's Daughter:deepfreeze
- Grasping Dark | sig kind:shadow; sig hit: blight.4 t5 | Dark-Grasper:dark, Black Ice:doom, Midnight Frost:dusk, Long Fingers:fear
> Hailstorm | rain | +area20 +rng5
>> Blizzard | cloud | act11 c40: rain.8 frost n10 r2.3, chill1
- Worse Weather | sig +n4 | Weather-Worsener:hail, Shutter-Rattler:storming, Three-Day Snow:years, Snowed-In:gold
- Whiteout | sig hit: blind40 t3 | White-Outer:blind, Lost Shepherd:fear, Nothing to See:hush, Blank Page:arc
- Heavy Snow | sig hit: slow35 t3; sig +dmg25 | Heavy-Snower:winter, Roof-Collapser:splat, Shovel Saint:mend, Deep Drift:mire
- Eye of Ice | sig +dmg75 -r30 | Ice-Eyed:might, Needle Storm:pure, One Bad Cloud:slay, Focused Winter:deepfreeze
>> Icicle Spears | trident | act6 c25: line1.9 frost, chill2; +pen10
- Row of Icicles | sig +n2 | Icicle-Rower:many, Hanging Teeth:wide, Organ of Ice:rally, Comb of Ice:leap
- Sharp Icicles | sig hit: bleed.4 t5 | Icicle-Sharpener:bleed, Red Snow:fuse, Winter Butcher:exec, Frozen Rose:prey
- Heavy Icicles | sig +dmg50; +v.big20 | Heavy-Icicler:slay, Hanging Ice:stun, Cathedral Ice:holy, Long Tooth:still
- Falling Icicles | sig add: rain1.1 frost n4 r1.8 | Icicle-Dropper Mage:hail, Door-Slammer:knock, Eaves-Lurker:open, Drip Drop:storming
>> Snowball | orb | act10 c30: roll1.4 frost, chill2, knock.6; per kill x20: +frost2
- Bigger Ball | sig +dmg35 +r35 | Ball-Roller:snowball, Downhill King:wide, Boulder of Snow:vital, Winter Games:gold
- Rock Inside | sig hit: stun1 | Rock-Insider:stun, Mean Child:crit, Black Eye Mage:blind, Hard-Packed:might
- Snowslide | sig +n2 | Avalancher:many, Loud White:echo, Mountain-Emptier:splat, Yodeller:rally
- Snowman | sig add: sum ice n1 t12 | Snow-Manner:champ, Snow King's Crown:horde, Coal-Eyed Friend:host, Snow-Shaper:mirror
>> Frozen Orb | crystalball | act13 c35: zone.77 frost r1.8 t5, chill1, multi.45 frost n4
- Spinning Orb | sig +n3 +t20 | Orb-Spinner:many, Skating Mage:swift, Blue Carousel:storming, Toy Moon:arc
- Orb of Edges | sig +dmg50; sig hit: sunder8 t4 | Edge-Orber:brittle, Crystal Porcupine:thorn, Mirrorball Mage:prism, Star of Ice:splat
- Still Orb | sig hit: slow45 t2; sig +t40 | Still-Orber:winter, Quiet Moon:hush, Frost Lantern:permafrost, Held Snow:root
- Bursting Orb | sig add: nova1.8 frost r2.2, freeze.8 | Orb-Burster:blast, New Year Mage:deepfreeze, Glass Harvest:shatterer, Cold Starburst:bomb
> Winter's Shield | shieldb | +ward30 +hp20
>> Ice Barrier | shieldb | act7 c25: shield5.1 t8 low; on shield: nova.6 frost r1.8, chill1
- Thick Ice | sig +dmg55 | Ice-Thickener:ward, Winter Armour:guard, Oyster Mage:regen, Double Glazing:iceblock
- Everyone Inside | sig +n2 -dmg20 | Barrier for All:ward2, Snow-Fort Lord:pack, Glass House:keep, Cold Family:war
- Spiked Ice | sig add: buff low t8 +thorns110 | Spike-Icer:thorn, Winter Hedge:bleed, Frost Porcupine:root, Cruel Coat:frail
- Cold Clarity | sig add: rally18 low, buff low t8 +cdr25 | Clarity-Bringer:rally, Clear Morning:haste, Cool Head:mimic, Glass of Water:cleanse
>> Frozen Armour | torso | act12 c30: buff all t10 +arm35 +dr8, shield2.2 t8 all; +arm25
- Ringing Armour | sig add: buff all t10 +thorns50 | Armour-Ringer:thorn, Bell of Ice:hush, Chime Knight:storm, Cold Greeting:stun
- Light as Snow | sig add: buff all t10 +atk15 +dodge10 | Snow-Light:haste, Feather and Frost:dodge, Skater's Friend:swift, Paper Winter:quick
- Heavy Winter | sig +dmg60; +hp20 | Winter-Heavy:wall, Ox in Snow:vital, Barrel-Chested Mage:plate, Bear's Cousin:undy
- Lasting Cold | sig +t70 | Cold-Laster:years, December:dusk, Permanent Winter:permafrost, Old Ice-House:guard
>> Ice Golem | golem | act14 c40: sum1.2 ice n1 t18; +sum20
- Greater Golem | sig +dmg70 | Greater-Golemist:champ, Statue Garden:host, Iceberg's Father:might, Blue Giant:vital
- Two Golems | sig +n1 | Golem-Twinner:horde, Bookends:many, Salt and Snow:legionice, Brother Ice:bind
- Shattering Golem | on sdeath: nova3 frost r2.2, freeze1.2 | Golem-Shatterer:blast, Broken Vase:bomb, Expensive Friend:gold, Cold Goodbye:deepfreeze
- Golem's Heart | if sum: +frost35 +dr12 | Golem-Hearted:leech, Shared Winter:mimic, One Heartbeat:regen, Cold Marriage:twin
>> Absolute Zero | hourglass | act18 c55: nova2 frost r3.4, freeze1.8, sunder20 t5
- Longer Silence | sig +t45; sig hit: silence4 | Zero-Holder:hush, End of Sound:deepfreeze, Star-Cold:arc, Held Breath of Ages:hourice
- Harder Zero | sig +dmg70 | Zero-Hardener:might, Last Number:exec, Perfect Cold:pure, Bone-Whitener:shatterer
- Sooner | sig -cd35 | Zero-Hastener:quick, Early Frost:dawn, Impatient Winter:storming, Snap Freeze:free
- Zero for All | sig +r40; aura3.4: +frost20 | Zero-Spreader:wide, White Horizon:sight, Winter Court:war, Even the Sun:brink
> Rime Reaper | scythe | +crit10; +v.slow20
>> Ice Lance | spear | act3 c18: hit3.6 frost, chill1; +v.freeze40
- Splitting Lance | sig +n1 | Lance-Splitter:many, Forked Winter:leap, Two-Pronged:twin, Sleet Lancer:splat
- Lance the Frozen | +v.freeze60; sig +crit15 | Frozen-Lancer:shatterer, Cold-Blooded Mage:exec, Ice-Fisher:crit, Statue-Breaker:open
- Long Winter Lance | sig +rng50; +rng15 | Winter-Lancer:far, Snow-Line Mage:sight, Pole-Star Lancer:hawkice, Distant Cold:pure
- Quick Lance | sig -cd25 -cost30 | Lance-Quickener:quick, Sewing Frost:storming, Tattoo Mage:swift, Knitting Winter:free
>> Shatter | glass | act8 c30: burst2.6 frost r1.5, brittle4; +critx30
- Shards | sig hit: bleed.45 t5; sig +splash50 | Shard-Sower:bleed, Broken Window:splat, Seven Years' Luck:gold, Mirror-Breaker:prism
- Clean Break | sig +crit35 | Clean-Breaker:crit, Fault-Line Mage:pure, One Light Tap:exec, Diamond Cutter:shatterer
- Break Everything | sig +r45; sig hit: sunder15 t5 | Everything-Breaker:wide, China-Shop Mage:brittle, Shattered Gallery:fear, Bull in Winter:knock
- Refreeze | sig hit: freeze.8 | Re-Freezer:deepfreeze, Thaw and Freeze:fuse, Ice-Tray Saint:years, Slippery Morning:mire
>> Soul Frost | ghost | act5 c25: hit2.6 frost strong, blight.7 t6, chill2, weak25 t5
- Colder Souls | sig +pot50 | Soul-Colder:dark, Breath on Glass:fear, Unlit Church:hush, Pale Winter:doom
- Drink the Warmth | sig +leech60; +leech6 | Warmth-Drinker:leech, Winter Vampire:vital, Warmth-Stealer:frail, Hungry Snow:grow
- Haunting | sig add: sum wraith n1 t10 | Frost-Haunter:horde, Snow-Ghost Mage:breed, Vault of Winter:host, Drafty Hall:champ
- Two Souls | sig +n1; sig hit: hex5 | Soul-Pairer:hex, Twin Graves:many, Shared Shiver:leap, Cold Letters:mark
>> Reaping Cold | scythe | act5 c25: cone2.4 frost r2.6, execute8, chill2
- Wide Reaping | sig +r40 | Wide-Reaper:wide, Hay-Cutter Mage:splat, Silver Field:winter, Long Handle:far
- Last Harvest | sig hit: execute7; on kill: gain8 | Last-Harvester:exec, November:reap, Empty Barn:grow, Short Days:dusk
- Cold Iron | sig kind:phys; sig hit: bleed.4 t5, sunder12 t4 | Cold-Ironer:bleed, Anvil Snow:brittle, Skate-Blade:gore7, Butcher's Window:might
- Frost and Ruin | sig +dmg40; +v.slow20 | Frost-Ruiner:stalkice, Famine Mage:frail, Dead River:mire, Bare Orchard:doom
`;
