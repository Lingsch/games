export default `
# Stormcaller | bolt | on crit: shock3; +crit5
= overcharge: +storm35; on nth4: chain.9 storm n4
= supercell: every7: rain.8 storm n6 r2.4; +area15
= conductor: aura3.4: +storm25 +atk10
= grounded: +ward60 +dr10; on hurt cd2: chain1 storm n3
= galeforce: base add: knock.25; sig hit: knock1.2
= staticfield: wither3: +unward15; base add: shock2
= squall: +atk35; per cast x12: +atk3
= winterm2: wither3.2: +slow25; +frost30; sig hit: chill1
= campm: if calm: +storm45 +cdr20; +regen1
= leapst: sig +chain4; +storm10
= goldst: +gold50; sig +dmg25
= goldst2: +gold45; on kill 12%: gold5; +cdr10
= rootst: sig hit: root1.8, silence2; +v.root30
= bigst: +storm70; sig +cost40; -hp20
= champst: every18: sum1.6 spark n2 t18; +sum40
= keep2: on end: mend3; +hp30
= grudgest: per hurt x12: +storm8; +dr8
= rainwet: base add: soak3; +storm20
> Thunderlord | bolt | +dmg8 +critx20
>> Lightning Bolt | bolt | act5 c22: hit3.7 storm strong, shock4
- Bigger Bolt | sig +dmg50 | Bolt-Hurler:might, Oak-Splitter:slay, Sky's Hammer:stun, Weathervane:gold
- Forked Bolt | sig +chain2 | Bolt-Forker:leap, River of Light:wide, Tree of Lightning:splat, Many-Fingered Sky:many
- Bolt from the Blue | sig +crit35; if first15: +storm30 | Blue-Bolter:open, Sudden Mage:dawn, Picnic-Ruiner:crit, Clear-Day Killer:pure
- Twice in One Place | sig +echo45 | Twice-Striker:echo, Unlucky Tree:free, Church Steeple:holy, Golfer's Bane:exec
>> Thunderclap | wave | act9 c28: nova1.5 storm r2.5, stun.8
- Louder Clap | sig +dmg45; sig hit: silence2.5 | Clap-Louder:hush, Window-Shaker:splat, Deafener:fear, Drum of Heaven:rally
- Rolling Thunder | sig +n1 | Thunder-Roller:echo, Long Rumble:years, Long Roll:knock, Cart on Cobbles:storming
- Shockwave | sig hit: knock1.2; sig +r30 | Wave-Shocker:stun, Pond Ring:wide, Leaf-Scatterer:galeforce, Wall-Leveller:brittle
- Close Thunder | per near x6: +storm12; +hp20 | Close-Thunderer:thorn, In the Room:lone, Storm Bear:vital, Loud Hugger:leech
>> Storm Hammer | hammer | act11 c40: burst4 storm r1.5 strong, stun1.2
- Heavier Hammer | sig +dmg55 +cd10 | Storm-Hammerer:still, Skyfall Smith:might, Bridge-Breaker:brittle, Cloud Anvil:plate
- Thrown and Returned | sig +n1 | Hammer-Returner:many, Red Beard:twin, Goat-Cart Lord:champ, Feast and Fury:leech
- Hammer of Rain | sig add: rain.9 storm n6 r2.2 | Hammer-Rainer:supercell, Roof-Render:rain, Gutter Thunder:soak, Wet Forge:fuse
- Ring the Sky | sig hit: shock6, mark18 t5 | Sky-Ringer:mark, Copper Dome:staticfield, Bell-Tower Mage:war, Gong of the Gods:holy
>> Chain Lightning | link | act6 c26: chain1.8 storm n6
- Longer Chain | sig +n4 | Chain-Lengthener:leap, Paperclip Mage:gold, Prison of Light:root, Daisy Chain:pack
- Stronger Links | sig +dmg40; sig hit: stun.25 | Link-Forger:stun, Iron Necklace:brittle, Bracelet of Storms:conductor, Hard Chain:might
- Chain of Healing | sig add: heal1.2 all; aura3: +regen.5 | Chain-Healer:mend, Kind Lightning:holy, Spark of Life:raise, Hand in Hand:bind
- Chain Everything | base +chain2; sig +dmg15 | Everything-Chainer:overcharge, Cat's Cradle:swift, Web of Light:mire, Knotted Sky:hex
> Windwalker | wind | +rng12 +atk8
>> Gust | wind | act6 c20: cone1.5 storm r3, knock1.4
- Gale | sig +dmg40; sig hit: knock.6 | Gale-Bringer:galeforce, Kite-Snatcher:far, Roof-Lifter:slay, Autumn Gale:wide
- Whirling Gust | sig hit: slow30 t3, blind25 t3 | Gust-Whirler:blind, Sand in the Eyes:mire, Hair-Tangler:frail, Leaf-Dancer:dodge
- Cold Wind | sig kind:frost; sig hit: chill3 | Cold-Winder:frost, Open Door:winterm2, Whistling Keyhole:hush, North Face:brittle
- Second Wind | sig +echo40; +regen1 | Wind-Seconder:echo, Runner's Friend:haste, Deep Lung:regen, Up Again:twice
>> Tornado | tornado | act13 c38: zone.99 storm r1.7 t6, pull.4, slow30 t2
- Bigger Twister | sig +r45 | Twister-Maker:wide, Barn-Taker:splat, Oak-Lifter:gold, County-Crosser:sight
- Two Twisters | sig +n1 | Twister-Doubler:many, Dancing Storms:twin, Dust Devils:swift, Braided Wind:echo
- Debris | sig hit: bleed.3 t4; sig +dmg40 | Debris-Slinger:bleed, Flying Fence:might, Shingle King:prey, Flying Debris:brittle
- Eye of the Twister | sig add: buff all t6 +dodge20 +dr8 | Eye-Sitter:guard, Calm at the Centre:campm, Whirling Saint:ward, Quiet Middle:mend
>> Tailwind | wings | act11 c28: buff all t7 +atk25 +rng10, rally10 all
- Stronger Wind | sig +dmg20 +t20; aura3: +atk8 | Tail-Winder:haste, Fair Weather:gold, Full Sails:storming, Lifted Coat:swift
- Cooling Wind | aura3: +cdr12; sig add: cool1 | Wind-Cooler:mimic, Open Window Mage:cleanse, Summer Evening Wind:dusk, Shade-Bringer:rally
- Wind at Your Back | sig add: buff all t7 +dmg18 | Back-Winder:war, Pilgrim's Friend:bless, Running Banner:flag, Long Stride:dawn
- Feathers | sig add: shield1.6 t6 all, buff all t7 +dodge12 | Feather-Caster:ward, Soft Thunder:dodge, Swan Mage:holy, Soft-Fall:undy
>> Wind Blades | slash | act5 c22: multi1.2 phys n5, bleed.27 t4
- More Blades | sig +n3 | Blade-Winder:many, Flock of Razors:leap, Sky Scissors:splat, Paper-Cut King:storming
- Sharper Wind | sig +crit30; +critx25 | Wind-Sharpener:crit, Thin Wind:pure, Silk-Cutter:exec, Whisper of Steel:open
- Cutting Lightning | sig kind:storm; sig hit: shock3 | Lightning-Cutter:overcharge, Blue Edge:leapst, Static Knife:staticfield, Ozone:arc
- Blade Dance | sig add: stack t10 x6 +atk6 | Wind-Dancer:squall, Ribbon Storm:swift, Tassel and Edge:goldst, Turning Leaf:dodge
> Static Sage | tesla | +res20 +cdr8
>> Ball Lightning | orb | act10 c30: zone.83 storm r1.5 t6, shock3
- Bigger Lightning | sig +r35 +dmg25 | Ball-Lightninger:wide, Drawing-Room Ghost:fear, Glow in the Hall:blind, Round Thunder:might
- Several Balls | sig +n2 -dmg20 | Several-Baller:many, Lantern Parade:storming, Juggling Storm:twin, Beads of Light:leap
- Popping Ball | sig add: burst2.4 storm r1.6, stun.5 | Ball-Popper:blast, Surprise Mage:stun, Bang in the Night:dusk, Drifting Bubble:bomb
- Hungry Ball | sig hit: pull.5; per shock x10: +storm3 | Ball-Feeder:pull, Growing Light:grow, Swallowed Lamp:dark, Moth Mage:prey
>> Static Field | mesh | act12 c32: nova.8 storm r3, shock6, sunder15 t6; wither2.8: +unward8
- Charged Air | sig +t40; +v.shock25 | Air-Charger:staticfield, Hair on End:prey, Hum in the Air:hush, Before the Storm:dawn
- Discharge | sig +dmg90 | Field-Discharger:might, Doorknob Saint:holy, Wool and Amber:gold, Storm-Cloaked:vital
- Containing Field | sig hit: root1.2 | Field-Container:root, Bird on the Mast:rootst, Humming Fence:mire, Invisible Wall:guard
- Feedback | on hurt 30% cd1: chain1.2 storm n3; +ward30 | Feed-Backer:grounded, Eel-Skinned:thorn, Touch and Learn:frail, Copper Bones:plate
>> Overload | pulse | act7 c45: hit4.5 storm, stun1, shock4; if res>70: +storm35
- Past the Red Line | sig +dmg60 +cost25 | Red-Liner:glass, Gauge-Breaker:blood, Melted Fuse:brink, Too Much:bigst
- Clean Power | sig -cost45 +gain8 | Power-Cleaner:free, Efficient Mage:rally, Steady Hum:years, Well-Kept Machine:quick
- Surge | sig +n2 | Surge-Rider:many, City of Lights:wide, Ripple in the Air:leap, Master Spark:echo
- Blackout | sig hit: silence4, blind35 t4 | Black-Outer:hush, Lamp-Killer:dark, All the Bulbs:splat, Candle-Seller:goldst2
>> Storm Wisps | spark | act12 c32: sum spark n2 t14; aura3: +storm12
- More Wisps | sig +n2 | Wisp-Gatherer:horde, Jar of Lights:many, Swamp Lanterns:host, Firefly Father:breed
- Brighter Wisps | sig +dmg65 | Wisp-Brightener:champst, Evening Star:might, Reading Lamp:mimic, Friendly Comet:sight
- Angry Wisps | sig add: buff summons t12 +atk60 | Wisp-Angerer:swift, Hornets of Light:storming, Buzzing Halo:fear, Rude Fireworks:blast
- Wisp Shield | sig add: shield2.4 t8 all | Wisp-Shielder:ward, Night-Light:guard, Glow-Worm Saint:mend, Orbiting Sparks:grounded
> Tempest | cloud | +area20 +dur10
>> Thunderstorm | cloud | act13 c42: rain1.1 storm n9 r2.6, soak4
- Longer Storm | sig +n4 | Storm-Lengthener:supercell, Third Day of Rain:years, Leaking Roof:gold, Wet Dog Mage:pack
- Closer Storm | sig +dmg55 -r15 | Storm-Closer:might, Overhead:stun, Count to One:quick, Rod of the Church:holy
- Storm of Ice | sig kind:frost; sig hit: chill2 | Ice-Stormer:frost, Hail and Farewell:brittle, Shattered Panes:splat, Bruised Fruit:bleed
- Storm of Leaves | sig add: hot.5 t6 all; aura3: +regen.6 | Leaf-Stormer:mend, After the Rain:cleanse, Field-Waterer:keep, Rainbow Mage:prism
>> Flood | wave | act14 c34: roll1.3 frost, soak6, knock1
- High Tide | sig +dmg40 +r25 | Tide-Raiser:wide, Moon-Pulled:arc, Street-Washer:knock, Cellar-Filler:mire
- Undertow | sig hit: pull1.4, slow30 t3 | Under-Tower:pull, Lost Footing:gold, Swimmer's Fear:root, Green Water:venom
- Storm Eel | sig kind:storm; sig hit: shock5 | Eel-Keeper:rainwet, Live Water:fuse, Bathtub Mage:splat, Bright Current:leap
- Endless Rain | sig +n1; base add: soak3 | Rain-Ender:echo, Ark-Builder:keep2, Forty Nights:years, Wet Ground:rainwet
>> Eye of the Storm | eye | act16 c40: buff self t9 +storm45 +area30 +cdr20, nova1.4 storm r2.6
- Longer Eye | sig +t50 | Eye-Lengthener:years, Still Air:campm, Bird in the Middle:dodge, Blue Hole:regen
- Wider Eye | sig +r40; sig add: buff all t9 +atk15 | Eye-Widener:war, Hurricane Court:haste, Sheltering Storm:guard, Ring of Weather:pack
- Angrier Eye | sig +dmg45 | Eye-Angerer:overcharge, Red Weather:blood, Mad Weathervane:crit, Glass Falling:brink
- All-Seeing Eye | +rng25; sig hit: mark20 t6 | Eye-Opener:sight, Weather Prophet:mark, Lookout Mage:far, Cloud-Reader:open
>> Wrath of the Sky | eagle | act19 c60: rain1.9 storm n8 r3, stun.4, shock5
- More Wrath | sig +dmg50 | Wrath-Bearer:might, Broken Heaven:slay, Old Quarrel:grudgest, Sky's Fist:knock
- Faster Wrath | sig -cd35 -cost20 | Wrath-Quickener:quick, Short-Tempered:storming, Slammed Door:free, Boiling Cloud:squall
- Wider Wrath | sig +r40 +n3 | Wrath-Widener:wide, Kingdom of Rain:rain, From Coast to Coast:sight, Everyone's Weather:many
- Merciful Wrath | sig add: shield2.4 t8 all, heal1.4 all | Wrath-Softener:holy, Stern Grandfather:ward, Rain on Dry Fields:mend, Clearing Skies:raise
`;
