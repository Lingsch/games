// Fourfold: every skill of the mage. How a line is written: see DESIGN.md.
export default `
* 1
S Arcanist | crystalball | arcane arc | 3 30 | +res25 +pen15
S Chronomancer | hourglass | arcane arc af1.95 rng4 | 3 00 | +cdr15 +dur10
S Geomancer | rock | phys fire rng3.5 hp165 arm20 shot:bomb | 0 11 | every20: sum.6 golem n1 t14
S Tempest | cloud | storm zap | 2 13 | +area20 +dur10
S Elementalist | prism | fire fire af1.4 | 2 22 | flag kindall; +res10
D Pyromancer | flame | fire fire | 0 03 | base add: burn.25 t3
D Stormcaller | bolt | storm zap | 2 00 | on crit: shock3; +crit5
D Sun Mage | sun | holy beam | 0 22 | +rng8; on nth4: line1
D Voidmage | spiral | shadow beam shot:dark af1.45 | 3 22 | base add: blight.14 t4
D Starcaller | star | arcane arc | 3 11 | +crit10 +rng8
H Icewarden | ice | frost ice | 1 22 | every8: shield1.3 t6 low
H Phoenix Mage | bird | fire fire hp150 | 0 21 | flag nodie; +hp5
H Tidemage | wave | frost ice af1.2 | 2 33 | every7: heal.75 low; base add: soak2
H Runemage | seal | arcane arc af1.9 | 3 03 | flag manashield35; +ward25
H Grovemage | leaf | poison beam shot:seed af1.55 | 3 33 | +regen1.5 +thorns40 +hp15
X Cryomancer | snow | frost ice | 1 01 | base add: chill1
X Gravity Mage | orb | arcane arc af1.9 rng4 | 3 21 | base add: slow18 t2; +area15
X Plaguemage | biohaz | poison beam shot:seed af1.2 | 1 33 | base add: poison.13 n1, weak8 t3
X Hexmage | heptagram | shadow beam shot:dark | 3 22 | base add: hex3
X Static Mage | tesla | storm zap | 2 20 | base add: shock2; on nth5: stun.5
* 2
S Deep Well | +res30 +cdr5
S Timekeeper | +cdr12 +dur8
S Far Sight | +rng16 +crit4
S Wide Magic | +area22 +dur8
S Little Helper | every14: sum mote n1 t12
S Stray Spark | on nth4: hit.9 storm, shock3
S Stray Ember | on nth4: burst.7 fire r1, burn.2 t3
S Stray Snow | on nth4: hit.7 frost, chill2
S Quick Study | per wave x12: +dmg2 +cdr1
S Full Cup | if full: +dmg30; +res10
S Open Mind | per skill: +res6 +dmg2
S Shared Lore | aura3: +cdr8 +res10
S Careful Work | if calm: +cdr18 +area10
D Too Much Magic | +dmg24 +cost10
D Firebrand's Haste | +atk15 +crit6
D Slow Poisoner | +pot30 +dur10
D Splitting Spell | base +n1 -dmg8
D Blast Radius | base +splash35
D Forked Spell | on nth3: chain.8 n3
D Piercing Magic | +pen20 +dmg6
D Battle Magic | +dmg14 +atk8
D Critical Mass | +crit10 +critx20
D Giantsbane | +v.big25 +v.boss20
D Eager | +v.high30 +crit4
D Merciless Math | +v.low35 +crit4
D Bright Idea | +crit7; on crit cd1: hit.7
D Burning Thoughts | base add: burn.18 t3
D Dark Thoughts | base add: blight.12 t4
H Thick Robe | +hp30 +arm20
H Spell Shield | every10: shield1.3 t6 self
H Slippery | +dodge14 +hp8
H Green Fingers | +regen1.6 +hp12
H Shared Warmth | every8: hot.4 t5 low
H Made of Sterner Stuff | +hp42 -dmg5
H Runed Cloak | +ward50 +hp8
H Healing Spark | +crit7; on crit cd2: heal.8 low
H Cold Shell | +arm15; on hurt cd6: shield1 t4 self
H Hearthside | aura2.8: +regen.7
H Borrowed Life | +leech7 +hp8
H Quiet Corner | -threat40 +ward25
H Pain Into Power | +hp15; on hurt cd2: gain6
X Numb | base add: chill1
X Heavy Air | base add: slow18 t2
X Gloom | wither3: +weak10
X Runes of Ruin | base add: sunder6 t4
X Dazzle | on nth4: blind30 t3
X Static Cling | base add: shock2
X Wet Weather | base add: soak3
X Slippery Floor | on nth2: oil3
X Witch Light | base add: mark8 t3
X Ill Wishes | on nth3: hex3
X Brain Freeze | on nth6: stun.7
X Vine Trick | on nth6: root1.2
X Sudden Dread | +crit5; on crit 30% cd3: fear1
X Shush | on nth5: silence2
* 3
S Rising Heat | sun | act15 c30: stack t30 x8 +fire12 +atk4, nova1.2 fire r2.2, burn.27 t4 | 0
> D Boiling Point | sig +dmg40; if res<30: +dmg40
> D Slow Oven | sig +t100; per wave x30: +fire2
> S Quick Kindling | sig -cd35
> D Fever Pitch | +crit15 +critx30; sig +n1
S Living Flame | person | act18 c45: buff self t9 +fire50 +atk35 +dodge20; base +splash40 | 0
> H Body of Fire | sig +t40; +thorns80
> S Twin Embers | sig add: sum flame n2 t12
> H Consume | on kill: heal1.5 self, stack t10 x8 +fire6
> X Blinding Light | sig add: nova0 r3, blind50 t4, fear.8
S Ice Golem | golem | act14 c40: sum1.2 ice n1 t18; +sum20 | 1
> D Greater Golem | sig +dmg70
> S Two Golems | sig +n1
> X Shattering Golem | on sdeath: nova3 frost r2.2, freeze1.2
> H Golem's Heart | if sum: +frost35 +dr12
S Tailwind | wings | act11 c28: buff all t7 +atk25 +rng10, rally10 all | 2
> S Stronger Wind | sig +dmg20 +t20; aura3: +atk8
> S Cooling Wind | aura3: +cdr12; sig add: cool1
> S Wind at Your Back | sig add: buff all t7 +dmg18
> H Feathers | sig add: shield1.6 t6 all, buff all t7 +dodge12
S Storm Wisps | spark | act12 c32: sum spark n2 t14; aura3: +storm12 | 2
> S More Wisps | sig +n2
> D Brighter Wisps | sig +dmg65
> S Angry Wisps | sig add: buff summons t12 +atk60
> H Wisp Shield | sig add: shield2.4 t8 all
S Eye of the Storm | eye | act16 c40: buff self t9 +storm45 +area30 +cdr20, nova1.4 storm r2.6 | 2
> S Longer Eye | sig +t50
> S Wider Eye | sig +r40; sig add: buff all t9 +atk15
> D Angrier Eye | sig +dmg45
> X All-Seeing Eye | +rng25; sig hit: mark20 t6
S Haste | wind | act9 c30: buff all t6 +atk25 +cdr15 | 3
> S Hurry | sig +dmg35
> S Long Haste | sig +t60
> S Sharp Minutes | sig add: buff all t6 +crit15 +dmg10
> D Selfish Hour | sig add: buff self t6 +dmg50 +atk30
S Constellation Map | globe | act11 c35: mark25 t8, multi1.1 n6; aura3.2: +crit8 +rng10 | 3
> D The Hunter | sig +dmg60; +v.mark25
> S The Crown | sig add: buff all t8 +dmg18
> X The Scales | sig hit: weak25 t6, sunder12 t6
> S The Twins | sig +echo35; sig +n2
S Arcane Familiar | cat | act13 c30: sum mote n2 t15 | 3
> S More Familiars | sig +n2
> D Bigger Familiar | sig +dmg70
> S Angry Familiar | on sdeath: burst1.8 r1.4; sig add: buff summons t10 +atk50
S Mirror Image | mirror | act12 c35: sum clone n2 t11; +dodge8 | 3
> S Third Mirror | sig +n1
> D True Mirror | sig +dmg70
> X Broken Mirror | on sdeath: nova1.6 r1.8, blind40 t3
> S Swap Places | flag undying; on low: stealth3, sum clone n2 t8
S Summon Golem | golem | act17 c45: sum golem n1 t18 | 3
> D Rune Golem | sig +dmg70
> S Pair of Golems | sig +n1
> X Exploding Golem | on sdeath: burst4 r2, stun1
> H Living Tower | if sum: +dmg25 +dr10; sig +t50
S Arcane Surge | atom | act13 c25: buff self t8 +dmg35 +cdr30
S Three Elements | prism | act9 c34: hit1.5 fire, hit1.5 frost, hit1.5 storm
S Mana Spring | battery | act14 c10: gain40, rally20 all, buff self t6 +dmg25
S Fire Spirit | flame | act14 c36: sum flame n1 t16
S Call the Phoenix | bird | act20 c48: sum.75 phoenix n1 t16
S Watcher's Eye | eye | act13 c32: sum eye n1 t16
S Storm in a Bottle | bottle | act11 c30: rain.6 storm n5 r2, buff self t6 +area25 +atk15
D Great Fireball | burst | act9 c30: burst2.3 fire r1.6, burn.31 t4 | 0
> D White Core | sig +crit40; +pen15
D Meteor | meteor | act14 c50: burst4.7 fire r2, stun.8 | 0
> D Meteor Shower | sig +n1 -dmg20
> X Iron Meteor | sig kind:phys +dmg40; sig hit: sunder20 t6
> D Lingering Crater | sig add: zone1 fire r2 t6
D Flame Lance | beam | act6 c25: line2.3 fire, burn.4 t4 | 0
> D Three Lances | sig +n2
> X Melt | sig hit: sunder20 t5, slow20 t3
> D Lance of Lances | sig +dmg65 +cd15
D Scatterfire | sparkle | act6 c25: multi1.1 fire n6, burn.2 t3 | 0
> D Seeking Sparks | sig +dmg35; +v.burn20
> D Bouncing Sparks | sig +chain1
D Wall of Flame | flame | act12 c35: zone.8 fire r1.8 t7, burn.21 t3 | 0
> D Longer Wall | sig +r40 +t20
> D Hotter Wall | sig +dmg55
> X Wall of Smoke | sig hit: blind40 t3, slow25 t2
D Immolate | person | act7 c25: hit1.4 fire strong, burn1.3 t6 | 0
> D Everlasting | sig +t60; sig +pot25
> D Share the Fire | sig hit: spread burn r2.2
> D Burn Out | sig hit: execute10; +v.burn20
> X Living Pyre | sig +n1; sig hit: fear1
D Scorch | flame | act4 c15: cone1.6 fire r2.6, burn.3 t3 | 0
> D Dragon's Breath | sig +r45 +dmg20
> D Never Stop | sig -cd25 -cost25
> H Point Blank | per near x6: +dmg12; +hp15
D Fire Blast | spark | act5 c20: hit3.2 fire, burn.35 t3; +critx20 | 0
> D Snap Cast | sig -cd30
> S Hot Streak | on crit 35%: reset; +crit8
> X Impact | sig hit: stun.8, spread burn r1.6
> D Through Fire | sig +dmg25; +v.burn35
D Dragon's Fire | dragon | act16 c40: roll1.6 fire, burn.38 t5, knock.6 | 0
> S Dragonkin | every18: sum wyrm n1 t12
> D Molten Path | sig add: zone.8 fire r1.6 t6
> X Roar | sig hit: fear1.4; sig +r30
D Combustion | bomb | act8 c30: hit1 fire strong, detonate1.6 burn, burst1.4 fire r1.5; +pot15 | 0
> D Bigger Bang | sig +dmg45
> D Chain Combustion | sig hit: spread burn r2; sig +n1
> X Fuel | base add: burn.2 t4, oil2
> S Clean Burn | on sig: gain12; sig +crit25
D Blizzard | cloud | act11 c40: rain.8 frost n10 r2.3, chill1 | 1
> D Worse Weather | sig +n4
> X Heavy Snow | sig hit: slow35 t3; sig +dmg25
> D Eye of Ice | sig +dmg75 -r30
D Icicle Spears | trident | act6 c25: line1.9 frost, chill2; +pen10 | 1
> D Sharp Icicles | sig hit: bleed.4 t5
> D Heavy Icicles | sig +dmg50; +v.big20
D Frozen Orb | crystalball | act13 c35: zone.7 frost r1.7 t5, chill1, multi.4 frost n4 | 1
> D Spinning Orb | sig +n3 +t20
> X Bursting Orb | sig add: nova1.8 frost r2.2, freeze.8
D Ice Lance | spear | act3 c18: hit3.6 frost, chill1; +v.freeze40 | 1
> D Splitting Lance | sig +n1
> D Lance the Frozen | +v.freeze60; sig +crit15
> S Long Winter Lance | sig +rng50; +rng15
D Shatter | glass | act8 c30: burst2.6 frost r1.5, brittle4; +critx30 | 1
> D Shards | sig hit: bleed.45 t5; sig +splash50
> D Clean Break | sig +crit35
> X Break Everything | sig +r45; sig hit: sunder15 t5
> X Refreeze | sig hit: freeze.8
D Soul Frost | ghost | act5 c25: hit2.6 frost strong, blight.45 t6, chill2, weak25 t5 | 1
> D Colder Souls | sig +pot50
> H Drink the Warmth | sig +leech60; +leech6
> S Haunting | sig add: sum wraith n1 t10
> X Two Souls | sig +n1; sig hit: hex5
D Reaping Cold | scythe | act5 c25: cone2.4 frost r2.6, execute8, chill2 | 1
D Lightning Bolt | bolt | act5 c22: hit3.7 storm strong, shock4 | 2
> D Forked Bolt | sig +chain2
> D Twice in One Place | sig +echo45
D Storm Hammer | hammer | act11 c40: burst4 storm r1.5 strong, stun1.2 | 2
> D Heavier Hammer | sig +dmg55 +cd10
> D Thrown and Returned | sig +n1
> D Hammer of Rain | sig add: rain.9 storm n6 r2.2
> X Ring the Sky | sig hit: shock6, mark18 t5
D Chain Lightning | link | act6 c26: chain1.8 storm n6 | 2
> D Longer Chain | sig +n4
> X Stronger Links | sig +dmg40; sig hit: stun.25
> H Chain of Healing | sig add: heal1.2 all; aura3: +regen.5
> D Chain Everything | base +chain2; sig +dmg15
D Wind Blades | slash | act5 c22: multi1.2 phys n5, bleed.27 t4 | 2
> D More Blades | sig +n3
> D Sharper Wind | sig +crit30; +critx25
> X Cutting Lightning | sig kind:storm; sig hit: shock3
D Ball Lightning | orb | act10 c30: zone.83 storm r1.5 t6, shock3 | 2
> D Bigger Lightning | sig +r35 +dmg25
> D Several Balls | sig +n2 -dmg20
> X Popping Ball | sig add: burst2.4 storm r1.6, stun.5
> X Hungry Ball | sig hit: pull.5; per shock x10: +storm3
D Overload | pulse | act7 c45: hit5.4 storm, stun1, shock4; if res>70: +storm35 | 2
> D Past the Red Line | sig +dmg60 +cost25
> D Clean Power | sig -cost45 +gain8
> D Surge | sig +n2
> X Blackout | sig hit: silence4, blind35 t4
D Thunderstorm | cloud | act13 c42: rain1 storm n8 r2.4, soak3 | 2
> D Longer Storm | sig +n4
> D Closer Storm | sig +dmg55 -r15
> X Storm of Ice | sig kind:frost; sig hit: chill2
> H Storm of Leaves | sig add: hot.5 t6 all; aura3: +regen.6
D Wrath of the Sky | eagle | act19 c60: rain1.9 storm n8 r3, stun.4, shock5 | 2
> D More Wrath | sig +dmg50
> H Merciful Wrath | sig add: shield2.4 t8 all, heal1.4 all
D Arcane Barrage | sparkle | act5 c25: multi1.4 n5 | 3
> D More Missiles | sig +n3
D Moonbeam | moon | act10 c32: zone1.3 r1.6 t6, silence1; +rng8 | 3
> D Fuller Moon | sig +dmg45 +r15
> X Moon and Tide | sig hit: soak4, pull.4
> H Healing Moon | sig add: hot.7 t6 all
> S Dark of the Moon | sig kind:shadow; sig hit: blight.45 t5
D Falling Star | meteor | act13 c45: burst3.7 r1.7 strong, knock.6, mark15 t6 | 3
> D Bigger Star | sig +dmg45 +r20
> D Star Shower | sig +n2 -dmg25
> S Burning Star | sig kind:fire; sig hit: burn.6 t5
> X Sharp Star | sig hit: sunder20 t6, bleed.4 t5
D Black Hole | eclipse | act21 c70: zone2 r2.2 t5, pull.9, silence1 | 3
> D Hungrier Hole | sig +dmg60
> D Longer Hole | sig +t50 +dmg15
> X White Hole | sig add: nova3 r3, knock1.5
D Conjure Beam | beam | act6 c26: line2.4; +pen15 | 3
> D Steady Beam | sig +dmg45
> D Splitting Beam | sig +n2
> X Cutting Beam | sig hit: sunder16 t5, bleed.3 t4
> S Borrowed Beam | sig -cost40 -cd15; on sig: rally6 all
D Sunbeam | beam | act7 c28: line2.3 holy, burn.2 holy t3
D Shadow Lance | spear | act6 c24: hit3.8 shadow, blight.4 t5
D Toxic Cloud | cloud | act11 c32: zone.62 poison r2 t7, poison.1 n1
D Rockslide | rock | act10 c32: rain1.1 phys n7 r2.2, stun.3
D Stone Spikes | trident | act6 c25: line2.2 phys, bleed.3 t4
H Phoenix Flight | bird | act12 c40: line2.6 fire, burn.5 t4, heal2 all | 0
> H Reborn | flag nodie; sig +dmg20
> S Wings of Dawn | sig add: buff all t6 +dmg20 +atk10
> D Bird of Prey | sig +dmg55; +v.fly40
> S Flock | every16: sum phoenix n1 t12
H Healing Flame | hearth | act7 c25: heal2.2 low, burst1.4 fire r1.4 near, burn.3 t4 | 0
> H Warm Hands | sig +dmg50
> H Cauterizing Flame | sig add: cleanse all; aura3: +ward20
> H Campfire | sig add: banner t8 r3 +regen2 +dmg12
> D Two-Faced Flame | flag healdmg60
H Ice Barrier | shieldb | act7 c25: shield5.1 t8 low; on shield: nova.6 frost r1.8, chill1 | 1
> H Thick Ice | sig +dmg55
> H Everyone Inside | sig +n2 -dmg20
> H Spiked Ice | sig add: buff low t8 +thorns110
> S Cold Clarity | sig add: rally18 low, buff low t8 +cdr25
H Frozen Armor | torso | act12 c30: buff all t10 +arm35 +dr8, shield2.2 t8 all; +arm25 | 1
> H Ringing Armor | sig add: buff all t10 +thorns50
> S Light as Snow | sig add: buff all t10 +atk15 +dodge10
> H Heavy Winter | sig +dmg60; +hp20
> H Lasting Cold | sig +t70
H Mana Shield | orb | act12 c30: shield5 t8 self, gain8
H Arcane Ward | seal | act9 c28: shield3.8 t7 low, buff low t7 +ward60
H Healing Rain | rain | act12 c36: hot.6 t6 all, nova0 r3, soak4
H Stoneskin | torso | act14 c32: buff all t8 +arm50 +ward20
H Phase Out | ghost | act13 c26: stealth2.5, heal3 self, shield2 t6 self
H Siphon Magic | spiral | act7 c26: hit2 arcane, heal1.8 low
H Sun's Warmth | sun | act10 c30: heal1.3 all, nova.8 holy r2
H Spring Water | drop | act7 c26: heal2.7 low, cleanse low
H Circle of Life | clover | act13 c34: banner t9 r3 +regen4 +hrec25 +dr5
H Turn Back the Wound | uturn | act11 c34: heal3.6 low, shield1 t5 low
H Soul Well | portal | act10 c32: multi1.2 shadow n4, heal1.1 all
H Blink | wings | act12 c24: stealth2, buff self t6 +dodge40 +dmg30
H Ember Cloak | campfire | act13 c30: buff all t7 +thorns60 +dr8
X Lava Pool | volcano | act13 c40: zone.6 fire r1.6 t8, slow40 t2, sunder8 t2 | 0
> X Deeper Pool | sig +dmg40; sig hit: root.6
> X Spreading Pool | sig +r55
> D Erupting Pool | sig add: rain.9 fire n6 r2
> S Golem of Slag | sig add: sum golem n1 t12
X Ash Cloud | cloud | act11 c30: zone.45 fire r2.1 t6, blind30 t2, silence1; wither2.8: +frail6 | 0
> X Choking Ash | sig hit: weak30 t4, silence1.5
> D Hot Ash | sig +dmg60
> X Black Sky | sig +r40 +t30
> H Fertile Ash | sig add: hot.5 t6 all; aura3: +regen.6
X Frost Nova | snow | act9 c30: nova1.3 frost r2.6, freeze1.2 | 1
> X Wider Nova | sig +r45
> X Longer Freeze | sig +t60
> X Brittle Nova | sig hit: brittle5, sunder15 t5
X Ice Tomb | coffin | act8 c35: hit4.4 frost strong, freeze3, brittle4 | 1
> X Family Crypt | sig +n1
> D Crushing Ice | sig +dmg70; +v.freeze30
> H Preserve | sig add: shield3 t7 low; aura3: +dr6
> X Melt Away | sig hit: soak6, sunder15 t6
X Glacier | mountain | act16 c45: zone.5 frost r1.9 t7, chill1, slow25 t2 | 1
> X Marching Glacier | sig +r40; sig hit: knock.4
> D Cracking Ice | sig add: rain1 frost n5 r2
> X Shelter | sig add: banner t8 r2.6 +dr12 +ward30
X Winter's Grasp | hand | act4 c25: multi1.5 frost n4, root1.4, chill2 | 1
> X Tighter Grasp | sig +t45; sig hit: weak20 t4
> X Pull Under | sig hit: pull1, soak4
> S Grasping Dark | sig kind:shadow; sig hit: blight.4 t5
X Snowball | orb | act10 c30: roll1.4 frost, chill2, knock.6; per kill x20: +frost2 | 1
> X Bigger Ball | sig +dmg35 +r35
> S Snowman | sig add: sum ice n1 t12
X Absolute Zero | hourglass | act18 c55: nova2 frost r3.4, freeze1.8, sunder20 t5 | 1
> D Harder Zero | sig +dmg70
> X Sooner | sig -cd35
> S Zero for All | sig +r40; aura3.4: +frost20
X Thunderclap | wave | act9 c28: nova1.5 storm r2.5, stun.8 | 2
> X Shockwave | sig hit: knock1.2; sig +r30
> H Close Thunder | per near x6: +storm12; +hp20
X Gust | wind | act6 c20: cone1.5 storm r3, knock1.4 | 2
> X Gale | sig +dmg40; sig hit: knock.6
> X Whirling Gust | sig hit: slow30 t3, blind25 t3
> H Second Wind | sig +echo40; +regen1
X Tornado | tornado | act13 c38: zone.99 storm r1.7 t6, pull.4, slow30 t2 | 2
> X Bigger Twister | sig +r45
> X Two Twisters | sig +n1
> D Debris | sig hit: bleed.3 t4; sig +dmg40
> H Eye of the Twister | sig add: buff all t6 +dodge20 +dr8
X Static Field | mesh | act12 c32: nova.8 storm r3, shock6, sunder15 t6; wither2.8: +unward8 | 2
> D Charged Air | sig +t40; +v.shock25
> D Discharge | sig +dmg90
> X Containing Field | sig hit: root1.2
> H Feedback | on hurt 30% cd1: chain1.2 storm n3; +ward30
X Flood | wave | act14 c34: roll1.2 frost, soak5, knock.8 | 2
> X High Tide | sig +dmg40 +r25
> X Storm Eel | sig kind:storm; sig hit: shock5
X Rewind | uturn | act8 c35: multi2 n3 front, rewind3 | 3
> X Everyone Back | sig +n3
> X Loop | sig +echo40
X Slow Time | clock | act13 c35: zone.63 r2.2 t6, slow45 t1.5, weak20 t2 | 3
> D Slower Still | sig +t40; +v.slow25
> X Wider Hour | sig +r45
> S Our Time | sig add: buff all t6 +atk22 +cdr12
> X Time Decay | sig +dmg80; sig hit: sunder12 t4
X Time Stop | hourglass | act17 c55: nova1.5 r3.4, stun2.2, silence3 | 3
> X Longer Stop | sig +t45
> D Stop and Strike | sig +dmg90
> X Stop More Often | sig -cd35 -cost25
> H Stolen Moment | sig add: heal2 all, cool2
X Gravity Well | spiral | act12 c38: zone.92 r2 t5, pull.6, slow30 t2 | 3
> X Deeper Well | sig +dmg50; sig hit: pull.4
> X Crushing Well | sig hit: sunder15 t5, brittle3
> X Collapse | sig add: burst2.6 r2, stun.6
X Crushing Weight | anvil | act5 c28: hit4 strong, slow40 t4, weak20 t5; +v.big25 | 3
> D Heavier Weight | sig +dmg55
> X Pinned to Earth | +v.fly50; sig hit: root1.4
> X Shared Weight | sig +n2
> S Lift the Weight | aura3: +atk12 +dodge8; sig +dmg20
X Repulse | wave | act8 c26: nova1.5 r2.4, knock1.8 | 3
> X Harder Push | sig +dmg45; sig hit: knock.8
> H Ring of Force | sig add: shield2.4 t6 self; +hp25
> X Bounce | sig hit: stun.7; +v.stun20
> X Push and Pull | sig add: nova1 r3.4, pull1.4
X Curse of Ages | hourglass | act9 c30: multi1 shadow n4, hex5, slow30 t5
X Choking Spores | mushroom | act11 c30: zone.35 poison r2 t6, silence1, weak20 t2
X Blinding Flash | glare | act9 c28: nova.9 holy r2.6, blind55 t4
X Doom Sigil | tomb | act10 c34: hit.9 shadow strong, doom4 t5, weak20 t5
X Oil Slick | bottle | act10 c24: zone.15 phys r1.8 t6, oil3, slow20 t2
* 4
S Thrifty | sig -cost40
S Wild Magic | sig +free30
S Broad Strokes | sig +r50
S Drawn Out | sig +t60
S Quick Casting | sig -cd35
S Mana Tide | sig +gain14
S Turned to Storm | sig kind:storm +chain1
S Turned to Fire | sig kind:fire +dmg15
S Turned to Frost | sig kind:frost; sig hit: chill1
S Familiar's Help | sig add: sum mote n1 t9
* 6
S Endless Well | +res50; sig -cost25
S Hourglass Heart | +cdr22
S World-Shaping | +area40 +dur20
S Spell Twin | sig +echo30
S Free Magic | sig +free25; +res15
S Workshop of Wonders | every13: sum mote n1 t13; +sum20
S Great Library | per skill: +cdr3 +dmg4
S High Tide of Mana | if res>70: +dmg45; +res15
S Circle of Mages | aura3.2: +cdr14 +crit5
S Eye in the Sky | +rng35 +crit6
S Every Element | on sig: hit.8 fire, hit.8 frost, hit.8 storm
S Momentum | per cast x14: +cdr2 +dmg2
S Patient Study | per wave x20: +dmg3 +cdr1
D Unstable Power | +dmg60 +cost20
D Quick Tongue | +atk35
D Splinter Spells | base +n1 +dmg12
D Great Detonation | base +splash45; +area15
D Living Lightning | base +chain2; +crit6
D No Defense | +pen40 +dmg15
D Perfect Focus | +crit16 +critx40
D Titan's Bane | +v.boss45 +v.big25
D Everything Burns | +v.burn35; base add: burn.2 t3
D Shattering Cold | +v.freeze60 +v.slow20
D Overgrown Shadows | +v.blight35; base add: blight.15 t4
D Toxic Genius | +pot50; base add: poison.1 n1
D Last Word | +v.low60; on kill 30%: cool1
D Grand Opening | +v.high50; if first15: +atk25
D Chain Casting | +crit12; on crit cd1: hit1
H Iron Will | +hp55 +regen1
H Runes of Keeping | +ward90 +arm30
H Mana Skin | flag manashield45; +res20
H Phoenix Blood | flag nodie; +regen1.5
H Out of Phase | +dodge26
H Barrier Master | every8: shield1.8 t6 low; +shp20
H Warm Rain | every9: heal.6 all, cleanse all
H Drink the Light | +leech14 +dmg10
H Guardian Circle | aura3: +dr9 +ward25
H Gentle Magic | flag dmgheal14; +hp15
H Stoneblood | +arm70 +hp25
H Far From Harm | -threat70 +dodge12 +rng8
H Frozen Moment | on low cd18: shield5 t5 self, nova0 r2.5, freeze1.2
X Winter's Breath | base add: chill1; wither3: +slow12
X Crushing Air | base add: slow30 t3; +v.slow20
X Withering Gaze | wither3.2: +weak20
X Rune Breaking | base add: sunder12 t5
X Blinding Magic | on nth3: blind35 t3; +v.blind25
X Crackling Air | base add: shock3; wither3: +unward10
X Heavy Rain | base add: soak4; +frost15 +storm15
X Slick and Spark | base add: oil4; on nth3: burn.5 t4
X Painted Targets | base add: mark13 t4
X Web of Curses | base add: hex3; +v.hex25
X Stun Runes | on nth5: stun1; +v.stun20
X Grasping Roots | on nth5: root1.4; +v.root30
X Voices in the Dark | on enter 20% cd3: fear1.3
X Null Magic | on nth4: silence3, sunder8 t4
X Thin Skin | wither3: +frail15
* 7
S Time Loop | +atk15; on nth6: reset
S Master of Time | @haste
S Borrowed Time | flag firstfree; on wave: gain60; +cdr12
S Overmind | @overmind
S Host of Motes | @familiar
S Hall of Mirrors | @mirrors
S Every Color at Once | @prism
S Perfect Combination | @fuse
S Lifetime of Learning | per skill: +dmg7 +cdr3
S Endless Echo | @echo
S Free as Air | @free
S Between Heartbeats | @quick
S Eyes of the World | @sight
S Host of the Unseen | @host
S Master's Golem | @champ
S Storm King | @champst
S Supercell | @supercell
S Gathering Power | @storming
S World-Wide Magic | @wide
S Great Teacher | @mimic
S Blood Magic | flag bloodcast; +dmg40 +cdr10
S Golden Mind | @goldst2
S Dragon Caller | @champ2
D Raw Power | @might
D Glass Cannon | @glass
D Cataclysm | @blast
D Inferno | @inferno
D Wildfire | @conflag
D Detonator | @detonator
D Absolute Shatter | @shatterer
D Overcharge | @overcharge
D Flying Hail | @hail
D Ashes to Ashes | @ashes
D Falling Sky | @rain
D Nothing Resists | @pure
D Stone-Still | @focus
D Endless Barrage | @many
D Leaping Fire | @leap
D Executioner's Rune | @exec
D Dragonslayer | @slay
D Flawless Casting | @crit
D Bigger Fire | @bigfire
D Heart of Flame | @fire
D Heart of the Storm | @storm
D Heart of Light | @holy
D Heart of Shadow | @dark
D Heart of Venom | @venom
D Heart of Magic | @arc
H Born From Ashes | @phoenix
H Ice Block | @iceblock
H Earthed | @grounded
H Deathless | @undy
H Endless Life | @regen
H Thirst for Magic | @leech
H Into Thin Air | @dodge
H Fortress of Runes | +arm80 +ward80 +hp20
H Shields Within Shields | @aegis
H Wellspring | @mend
H Dome of Light | @ward
H Hearth and Home | @hearth
H Spirit of the Tower | @ghost
H Soul Anchor | @bind
H The Keep Stands | @keep2
H Old and Wise | @years
H Ring of Ice | @ward2
H Cornered | @twice
H Weaver of Life | flag dmgheal26; +dmg10
X Frozen Solid | @deepfreeze
X Winter Without End | @winter
X Ice That Stays | @hourice
X Permafrost | @permafrost
X Heart of Winter | @frost
X Statue Garden | @stun
X Swamp of Time | @mire
X Crushed Flat | @frail
X Event Horizon | @singularity
X Lost in Time | @timelock
X Maddening Whispers | @fear
X Gale Force | @galeforce
X Static Prison | @staticfield
X Drowned World | @rainwet
X The Great Hush | @hush
X Overgrowth | @root
X Thousand Curses | @hex
X Written Doom | @doom
X Marked by the Stars | @mark
X Blinding Sun | @blind
X Brittle World | @brittle
X Sea of Fire | @oil
X Heatwave | @heatwave
* names
Arcanist: Archmage, Spellslinger, Spellwarden, Enchanter, Spellweaver, Magister, Battlemage, Disenchanter, Lorekeeper, Wandmaster, Elder Wizard, Abjurer, Thaumaturge, Spellpiercer, Bookwarden, Unweaver
Chronomancer: Time Warden, Hastener, Rewinder, Timestopper, Clockmaker, Hourreaver, Timeweaver, Timebreaker, Hourkeeper, Timeslip, Eternal, Sandkeeper, Epochist, Agebringer, Moment Thief, Paradox
Geomancer: Golemancer, Stonecaller, Cavekeeper, Quakemage, Stonethrower, Earthrender, Cragmage, Faultmaker, Monolith, Crystalmage, Bedrock, Dunewalker, Mountaincaller, Avalancher, Clayshaper, Sinkhole
Tempest: Stormlord, Thunderer, Rainkeeper, Cyclonist, Skywrath, Hurricane, Squallguard, Hailcaller, Weathermaster, Windmage, Calmweaver, Fogcaller, Monsoon, Galecaller, Cloudkeeper, Twister
Elementalist: Elemental Lord, Prismage, Balancekeeper, Primalist, Fourfold Mage, Chaosmage, Harmonist, Fluxmage, Elemental Sage, Worldshaper, Equalizer, Frostfire Mage, Conflux, Primordial, Transmuter, Entropist
Pyromancer: Dragonmage, Flamecaster, Flamewarden, Ashcaller, Meteor Mage, Pyroclast, Magmancer, Scorcher, Hearthkeeper, Flamelancer, Firewalker, Smokecaller, Flamebinder, Immolator, Heatbringer, Cinderlord
Stormcaller: Stormseer, Stormhammer, Stormwarden, Staticist, Sparkshaper, Lightning Mage, Skyrunner, Shockmage, Windsinger, Boltcaller, Stormborn, Raincaller, Overloader, Chain Mage, Stormherd, Skybreaker
Sun Mage: Heliomancer, Sunpiercer, Sunkeeper, Mirage Mage, Solarist, Sunscorcher, Noonwarden, Lightbender, Daykeeper, Beamcaster, Golden Mage, Sunset Sage, Prismkeeper, Flarecaster, Dawnmage, Glaremage
Voidmage: Voidlord, Voidcaster, Voidwarden, Nightbringer, Shadowcaster, Voidreaver, Nightcloak, Abyssmage, Shadesage, Duskcaster, Darkheart, Gloomweaver, Eclipsemage, Soulburner, Umbral Sage, Oblivion
Starcaller: Astrologer, Starfaller, Starwarden, Moon Mage, Stargazer, Comet Mage, Starheart, Nebulist, Skywatcher, Cometcaller, Starlit Sage, Moonweaver, Zodiac, Starpiercer, Nightgazer, Blackstar
Icewarden: Ice Golemist, Icelancer, Frostwarden, Winterhand, Icecarver, Shattermage, Frozen Sage, Frostweaver, Ice Architect, Icicle Mage, Glaciarch, Frostsinger, Snowcrown, Frostlancer, Icekeeper, Coldtomb
Phoenix Mage: Phoenix Lord, Firebird, Rekindler, Emberwing, Flamefeather, Sunbird, Ashborn, Cinderwing, Hearthsinger, Blazewing, Everflame, Warmthkeeper, Firecaller, Fireheart, Candlemage, Emberstorm
Tidemage: Tidecaller, Wavebreaker, Springkeeper, Drowner, Riverlord, Tidebreaker, Rainmender, Whirlpool, Wellkeeper, Waverider, Deepsage, Mistcaller, Seacaller, Riptide, Harborkeeper, Tidelord
Runemage: Runelord, Runecaster, Runekeeper, Runebinder, Runesmith, Runeburner, Runeheart, Runecutter, Glyphkeeper, Sigilmage, Wardmaster, Sealmage, Inscriber, Runepiercer, Wardweaver, Nullmage
Grovemage: Treecaller, Thornmage, Grovekeeper, Vinecaller, Wildmage, Briarmage, Barkmage, Nettlemage, Gardener, Seedcaster, Oaksage, Mossmage, Sporelord, Bramblemage, Rootkeeper, Mycomancer
Cryomancer: Winter Sage, Frost Mage, Snowkeeper, Blizzard Mage, Snowcaller, Frost Reaper, Rimemage, Soulfreezer, Winterwarden, Hailmage, Frozen Heart, Frostbringer, Absolutist, Glaciermage, Snowsage, Coldlord
Gravity Mage: Graviturge, Crusher, Levitator, Riftmaker, Orbcaster, Starcrusher, Featherweight, Weightmaster, Orbitkeeper, Juggler, Anchorite, Repulsor, Singularist, Compressor, Balancer, Worldsinker
Plaguemage: Plague Sage, Blightcaster, Leechmage, Witherer, Toxomancer, Pestmage, Swampmage, Rotcaller, Bogsage, Sludgemage, Fungal Sage, Sporemage, Epidemist, Acidmage, Quarantiner, Blightlord
Hexmage: Hexmaster, Cursecaster, Talismanist, Bewitcher, Hexweaver, Doomcaster, Hexwalker, Jinxmage, Fatereader, Spitecaster, Charmkeeper, Omencaller, Fateweaver, Doomsayer, Curse Eater, Spellcurser
Static Mage: Coil Sage, Arcmage, Stormcell, Staticweaver, Voltmage, Dynamo, Copper Mage, Shockweaver, Stormglass, Sparkmage, Conductor, Magnetist, Magnetar, Galvanist, Grounder, Currentbreaker
`;
