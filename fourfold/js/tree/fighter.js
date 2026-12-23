// Fourfold: every skill of the fighter. How a line is written: see DESIGN.md.
export default `
* 1
S Guardian | shield | phys guard | 0 01 | +dr8; every7: nova0 r1.8, taunt2.5
S Warlord | banner | phys leader | 2 01 | aura2.8: +dmg12 +atk6
S Crusader | sun | holy leader | 2 12 | every10: banner t6 r2.5 +dmg15 +arm20
S Forgemaster | hammer | fire leader | 2 32 | every16: sum squire n1 t14; +arm15
S Runeguard | seal | arcane guard threat3 | 0 11 | flag intercept20; +ward40
D Berserker | axe | phys bruiser | 1 03 | per miss x9: +dmg6 +atk3
D Flameblade | flame | fire duel n1 crit5 | 2 33 | base add: burn.22 t3
D Stormbreaker | bolt | storm duel chain1 | 3 11 | on crit: shock3; +crit5
D Duelist | saber | phys duel | 3 02 | +crit8; on nth4: hit1
D Shadow Knight | moon | shadow duel crit5 | 3 33 | base add: blight.14 t4
H Juggernaut | mountain | phys guard hp520 arm30 threat3 | 0 22 | +hp20 +regen1
H Blood Knight | drop | phys bruiser n1 | 1 00 | +leech9
H Sunguard | halo | holy leader arm35 | 2 21 | flag dmgheal14
H Thornguard | thorn | poison guard hp400 threat3 | 0 33 | +thorns60 +hp10
H Frostguard | ice | frost guard hp390 threat3 | 0 20 | every8: shield1.6 t5 self
X Frost Knight | snow | frost leader | 1 11 | base add: chill1
X Thunderfist | hammer | storm duel | 3 12 | on nth4: stun.7; +critx20
X Plague Knight | flask | poison bruiser n1 | 1 22 | base add: poison.1 n1, weak10 t3
X Hexblade | heptagram | arcane duel crit14 | 3 03 | base add: sunder6 t4; on crit: hex4
X Terror Knight | skull | shadow bruiser n1 | 1 33 | wither2.2: +weak12; on nth6: fear.8
* 2
S Bulwark | +arm40 +block2 +hp15
S Sentinel | flag intercept30; +hp20 +ward25
S Banner Arm | every14: banner t7 r2.6 +dmg14 +atk8
S Commander | aura3: +cdr10; +res20
S Squire's Keeper | every15: sum squire n1 t13
S Loud Voice | base add: taunt2; +arm25 +hp10
S Battle Cry | aura2.8: +dmg10 +crit4
S Wide Stance | +block2; if hold: +dr10 +dmg10
S Soldier's Pay | +gold15; every18: sum soldier n1 t12
S Short Temper | +res35; on hurt cd1: gain5
S Shoulder to Shoulder | per ally x6: +dmg4 +arm6
S Hold the Bridge | if choke: +dmg22 +dr8
S Old Soldier | aura2.6: +dmg6 +arm10; per wave x10: +hp2
D Reaver | base +n1; +area20
D Frenzied | +atk25 -arm10
D Headhunter | +v.boss30 +v.elite30
D Heavy Hand | +dmg28 -atk8
D Sharp Edge | +crit10 +critx20
D Long Reach | +rng25; base +pierce1
D Weapon Collector | +dmg8; per skill: +dmg3
D Second Weapon | on nth4: hit.9
D Blood Up | per kill x12: +dmg2 +atk1
D Splitting Blows | base +splash35
D Grudge | per hurt x8: +dmg5
D Killing Eye | +v.low35 +crit4
D First Blow | +v.high28 +dmg6
D Storm-Touched | on nth4: hit.9 storm, shock3
D Flame-Touched | base add: burn.18 t3
D Ragged Edge | base add: bleed.16 t3
H Stoneheart | +hp45 +regen1
H Bloodrager | +leech8; per miss x9: +dmg3
H Thick Hide | +arm45 +hp12
H Back on Your Feet | +hp15; on low cd20: heal2.5 self
H Thornwall | +thorns70 +hp15
H Camp Cook | aura2.6: +regen.7; +hp15
H Parry | +dodge14; on dodge cd1: shield.6 t3 self
H Spell Ward | +ward50 +dr4
H Hard to Kill | if hp<50: +dr18 +regen1
H Shared Shield | every9: shield1.1 t5 low
H Good Patient | +hrec30 +hp20
H Grit | on hurt 20% cd1: heal.6 self
H Helping Hand | on nth5: heal.7 low
X Heavy Hammer | on nth5: stun.7; +v.stun15
X Crippling Blows | base add: slow20 t2
X Sundering Blows | base add: sunder7 t4
X Menace | wither2.4: +weak12
X Ringing Blow | on nth5: silence2, stun.4
X Grim Look | on enter 15% cd3: fear1
X Pointed Out | base add: mark8 t3
X Frost-Touched | base add: chill1
X Net and Trident | on nth7: root1.5, pull.4
X Bad Omens | wither2.6: +slow10 +dull6
X Thunderous Welcome | on hold cd4: stun.8
X Black Oil | base add: oil3
X Rain-Soaked | base add: soak3
X Cursed Steel | on nth4: hex4, weak10 t3
* 3
S Hold the Line | castle | act17 c40: buff self t7 +dr30 +block3 +thorns80, nova0 r2.2, taunt5 | 0
> D Set Spears | sig add: nova1.6 r2, bleed.4 t5
> H Rooted Stance | +regen1.6; if hold: +dr12
> D No Retreat | sig +t60; if hp<50: +dmg60
> D Answering Steel | on hurt 30%: hit1.2
S Shield Throw | shuriken | act5 c20: chain1.8 n4, taunt3 | 0
> D Sharpened Rim | sig +dmg40; sig hit: bleed.5 t4
> S Returning Shield | sig -cd30 +gain12
> X Dazing Throw | sig hit: stun.7, blind30 t3
> H Shield of Light | sig kind:holy; sig add: heal.9 low
S Barbed Shout | megaphone | act12 c25: nova.56 r2.6, taunt4; +thorns40 | 0
> D Barbed Words | sig hit: bleed.45 t6
> X Cowing Shout | sig hit: weak30 t5
> S Louder | sig +r50 -cd20
> S Dare | sig +t60; per held x6: +thorns30
D Blood Pact | ring | act14 c0: hurt15, gain60, buff self t8 +crit25 +critx40 | 1
> S Signed in Red | sig +dmg40; +cdr20
> H Pact of Iron | sig add: shield5 t8 self
> D Pact of Fire | sig add: nova2 fire r2.2, burn.5 t4
> H Pact of Two | sig add: heal2 others, buff others t8 +dmg15
S War Banner | banner | act12 c30: banner t9 r2.8 +dmg20 +atk12 | 2
> S Taller Banner | sig +r50
> S Banner of Blood | sig add: banner t9 r2.8 +leech8
> S Banner of Iron | sig add: banner t9 r2.8 +dr12 +arm20
> S Two Banners | sig -cd30 +t20
S Plant the Flag | spear | act8 c25: burst2.2 r1.6, stun.8, banner t6 r2 +dmg15 | 2
> X Driven Deep | sig +dmg50; sig hit: root1.2
> D Burning Flag | sig kind:fire; sig hit: burn.5 t4
> H Claim the Field | sig +r40; sig add: heal1.2 all
> D On a Roll | on kill: gain6, stack t8 x6 +dmg6
S Rally | horn | act12 c30: buff all t6 +dmg22, rally20 all, heal1.1 all | 2
> H Rally the Hurt | sig +dmg60; sig add: hot.5 t5 all
> S Rally the Quick | sig add: buff all t6 +atk20
> D Rally the Few | per down: +dmg25; if alone: +dmg50
> S Rally the Dead | on allydown: sum1.3 knight n1 t16; on allydown cd25: revive40
S Heraldry | shieldb | act15 c25: buff fighters t10 +dmg35, buff rogues t10 +crit20, buff mages t10 +cdr30, buff healers t10 +heal35 | 2
> S Lion Arms | sig +dmg30; aura3: +crit6
> S Serpent Arms | aura3: +pot25 +poison15
> S Bear Arms | aura3: +hp15 +regen.8; sig +dmg20
S Tactics | scroll | act14 c30: buff all t7 +cdr35 +atk12, cool1 | 2
> X Hammer and Anvil | sig add: nova1.4 r2.2, stun.8
> S Feint | sig add: buff all t7 +dodge15
> S Deep Reserves | aura3.4: +res30; sig +t25
> S Gambit | sig +dmg60; on sig 35%: reset
S Forced March | boot | act12 c25: buff all t6 +atk35, hurt4 | 2
> S Double March | sig +dmg35; -hp10
> H Marching Song | sig add: heal1.4 all
> X Iron Shoes | sig add: nova1.4 r2, slow25 t3; +arm25
S Call Squires | person | act12 c30: sum squire n2 t16 | 2
> S More Squires | sig +n1
> D Trained Squires | sig +dmg70
> S Shield Squires | sig add: sum guard n1 t16
> S Fire-Eaters | sig add: buff summons t12 +dmg40 +atk25
S Drill | drum | act10 c25: buff all t6 +dmg15 +crit8, buff summons t8 +dmg40 | 2
> H Hard Drill | sig +dmg50; +hp15
> S Shield Drill | aura3: +arm25 +dr5
S Levy | coins | act14 c25: sum soldier n2 t14, gold3 | 2
> S War Chest | per gold x20: +dmg3; +gold20
> S Peasant Levy | sig +n3 -dmg40
> S Veteran Levy | sig +dmg80 +t30
> D Conscript Fire | on sdeath: burst1.6 fire r1.4
S Champion | trophy | act18 c40: sum1.4 knight n1 t16, buff summons t8 +dmg30 | 2
> H Champion's Shield | sig add: shield4 t8 summons; +sum20
> S Two Champions | sig +n1 -dmg20
> S Champion's Purse | on kill: gain5; sig +dmg40
S Triumph | medal | act15 c35: buff all t8 +dmg25 +crit10, heal1.1 all, gold2 | 2
> S Parade | sig +t40 -cd15
> D Bloody Triumph | sig +dmg50; per kill x20: +dmg2
> H Eternal Triumph | sig add: shield2.5 t7 all
> D Hubris | +dmg55 -dr15; sig +dmg30
S Challenge | hand | act7 c20: hit1.8 strong, taunt5, mark18 t6 | 3
> D To the Death | sig +dmg50; +v.boss20
> D Single Combat | +v.alone40; if alone: +dr15 +dmg25
> X Taunting Bow | sig hit: weak30 t6; +dodge10
> S Name Your Second | sig add: buff others t6 +crit15
S Arsenal | castle | act15 c30: sum turret n2 t14, buff self t10 +dmg20 | 3
> X Ballista | sig -n1 +dmg90; sig hit: knock.5
> D Swinging Blades | sig add: zone1 r1.8 t8
> S Weapon Racks | sig add: buff all t10 +dmg18
> D Powder Room | sig add: burst2 fire r1.6; sig hit: burn.4 t4
S Iron Guard | shieldb | act13 c30: sum guard n1 t16; +hp10
S Blessed Banner | flag | act13 c30: banner t8 r2.6 +dmg14 +regen1.5
S Oath of the Company | link | act12 c28: buff others t7 +dmg18 +dr8, nova0 r2.4, taunt3
D Retribution | gavel | act7 c25: hit3.4 strong, sunder20 t6; +v.boss20 | 0
> S Eye for an Eye | +thorns90; sig +dmg25
> X Verdict | sig hit: mark25 t6
> D Swift Justice | sig -cd40 -cost30
D Boulder Fist | fist | act6 c25: hit2.4, knock1; flag hpdmg2 | 0
> D Landslide | sig +splash90 +dmg20
> H Granite Knuckles | sig +dmg70; +arm30
> X Falling Rock | sig +n1 +cd15; sig hit: stun.8
D Reprisal | saber | act7 c15: hit1.5, bleed.23 t4; on hurt 25%: hit1.4 | 0
> X Measured Blow | sig +dmg60; sig hit: sunder20 t5
> H Red Reprisal | +leech12; sig +leech40
> S Mirror Steel | flag thornsaoe; +thorns60
D Shrapnel | burst | act10 c25: nova1.4 r2, bleed.19 t5; on hurt cd2: nova.6 r1.6 | 0
> X Iron Splinters | sig +dmg35; sig hit: sunder15 t5
> D Burning Splinters | sig kind:fire; sig hit: burn.5 t4
> H Chain Mail Burst | sig +echo30; +arm30
> D Everything Sharp | base add: bleed.2 t3; +v.bleed25
D Blood Price | drop | act13 c30: hurt8, nova2.9 r2.2; per miss x9: +thorns20 | 0
> D Paid in Full | sig +dmg60
> X Shared Pain | sig hit: hex6
> D Quickened Blood | on low: buff self t10 +atk80 +dmg40; +regen1
> H Martyr's Thorns | on down: nova6 r3; flag nodie
D Red Fury | heart | act10 c30: hurt10, buff self t7 +atk70 +dmg30 | 1
> D Bitten Tongue | sig +dmg50; sig add: hurt5
> S Shared Fury | sig add: buff others t6 +atk25
> D Fury Unspent | if res>60: +dmg35 +crit15
D Bloodletting | drop | act7 c20: hurt6, cone1.5 r2.5, bleed.57 t5 | 1
> D Deep Cuts | sig +pot60; +v.bleed20
> X Spray | sig +r40; sig hit: blind35 t3
> H Transfusion | sig +leech50
D Death's Edge | skull | act6 c25: hit3.1, execute8; if hp<35: +dmg50 +dodge20 | 1
> H Edge Walker | if hp<35: +atk50 +leech15
> X Laughing Skull | sig hit: fear1.3
D Whirlwind | tornado | act7 c25: nova1.8 r2.1 | 1
> D Wide Whirl | sig +r50
> D Cutting Whirl | sig hit: bleed.5 t5
> X Pulling Whirl | sig hit: pull.8; sig +dmg30
D Cleaving Blow | slash | act5 c20: cone2.4 r2.4 | 1
> D Splitter | sig +dmg50; +pen20
> X Low Sweep | sig hit: root1.2, slow30 t3
> D Heavier Axe | +dmg60 -atk20
D Axe Storm | shuriken | act8 c30: multi1.5 n5 | 1
> X Biting Axes | sig hit: sunder15 t5, bleed.3 t4
> D Rain of Edges | sig add: rain.8 n8 r2
D Rampage | paw | act12 c25: buff self t8 +atk60, stack t20 x5 +dmg8 | 1
> D Frothing | sig +dmg40; -hrec40
> S Pack Rampage | sig add: sum hound n2 t12
> D Storm of Blows | on nth6: nova1 r1.8
D Feral Claws | claws | act5 c15: hit.75 n5, bleed.16 t4 | 1
> D Longer Claws | sig +dmg40; sig hit: bleed.2 t5
> X Shredder | sig hit: sunder8 t5; +pen15
> D Wild Swings | sig +crit30
D Execution | gavel | act6 c30: hit3.8 weak, execute12 | 1
> D Clean Cut | sig +dmg40; +v.low30
> S Public Execution | on kill: buff all t5 +dmg15
> S Quick Work | on kill: cool2; sig -cd20
> X Long Drop | sig hit: doom3 t4
D Trophy Rack | trophy | act16 c30: buff self t10 +dmg40 +hp20; on kill 40%: grow x40 +dmg1 | 1
> H Skull Shelf | on kill 40%: grow x40 +hp1; per skill: +dmg3
> H Horned Helm | sig +dmg40; +arm30
> D Tooth Necklace | +crit15 +critx30
> S Trophy Bear | sig add: sum1.2 bear n1 t16
D Leap | boot | act9 c25: burst2.7 r1.6 strong, stun.7 | 1
> D Higher | sig +dmg50 +cd10
> D Leapfrog | sig +n1; sig -cd15
> X Drop on Them | +v.stun35; sig hit: brittle4
D Siege Orders | castle | act12 c30: rain.91 n7 r2.2, stun.3 | 2
> D Heavier Stones | sig +dmg45
> D Longer Range | sig +rng50 +n2; +rng20
> X Undermine | sig hit: sunder20 t6, slow25 t3
D Riposte | saber | act5 c15: hit1.8 n2; on dodge: hit1.4 | 3
> H Low Guard | +dodge12; sig +dmg20
> D Bleeding Riposte | sig hit: bleed.35 t5
D Perfect Form | scroll | act11 c30: buff self t7 +crit40 +atk20 | 3
> H Form of Water | sig +t30; +dodge12
> H Form of Stone | sig add: shield3.5 t7 self; +arm25
> D Form of Wind | sig add: buff self t7 +atk30; base +pierce1
D Heartseeker | heart | act5 c25: hit4 strong; +pen20 | 3
> D Through the Heart | sig +dmg45; +critx25
> D Heart to Heart | sig +pierce2; +rng12
> X Broken Heart | sig hit: brittle5, sunder20 t5
> S Beating Heart | sig -cd30; on sig: gain6
D Weight of Iron | anvil | act9 c25: hit4.1 strong; +dmg25 -atk15; flag armdmg4 | 3
> D Heavier | sig +dmg60
> D Molten | sig kind:fire; sig hit: burn.8 t4
> H Forged Plate | +arm45; sig add: shield3 t8 self
> X Falling Anvil | sig hit: stun1.2; +v.high40
D Impale | spear | act6 c20: line2.4, bleed.4 t4 | 3
> X Barbed Point | sig hit: bleed.3 t5, slow25 t3
> D Longer Lance | sig +rng50 +dmg20
> X Pinned | sig hit: root1.6
D Vault | feather | act10 c25: burst2.2 r1.4 far, stun.7, stealth2 | 3
> D Quick Vault | sig -cd35
> H Vault and Guard | sig add: shield3 t6 self; +dr8
> D Meteor Vault | sig kind:fire +r40; sig hit: burn.5 t4
D Javelin Volley | arrow | act6 c20: multi1.4 n4; +rng10 | 3
> X Weighted | sig +dmg45; sig hit: stun.3
> X Thrown Thunder | sig kind:storm; sig hit: shock4
> D Bird Hunter | +v.fly60; sig +rng40
D Change Weapons | knot | act8 c20: hit1.4 near, cone1.4 r2.2, nova1 r1.8 | 3
> D Sword and Axe | sig +dmg35; +crit8
> X Spear and Net | sig hit: root1; +rng12
> X Hammer and Horn | sig hit: stun.6; sig add: buff all t5 +dmg12
> D Everything at Once | sig +dmg25 -cd25 +cost40
D Steel Dance | wind | act7 c25: multi1.2 n6, stack t8 x4 +atk8 | 3
> D Sword Dance | sig +n2; +crit6
> D Shadow Dance | sig kind:shadow; sig add: stealth2
> D Slow Dance | sig +dmg60 +cd20
> X Dance of Edges | sig hit: sunder8 t5, bleed.2 t4
D Finishing School | book | act6 c25: hit3.4 weak, execute14; on kill: gain8 | 3
> X Hard Lesson | sig +dmg55; sig hit: sunder15 t5
> D Last Lesson | +v.low60; on kill: cool1.5
> D Master's Lesson | sig +crit35; +v.alone30
D Flaming Arc | flame | act6 c22: cone1.7 fire r2.4, burn.35 t4
D Thunder Rush | bolt | act8 c28: line2.1 storm, shock4
D Soul Cleaver | scythe | act6 c25: hit2.7 shadow, blight.5 t5
D Holy Wrath | sun | act9 c28: nova2 holy r2.2, heal.7 all
D Frozen Edge | ice | act6 c24: hit2.6 frost, chill2; +v.freeze30
D Venom Cleave | flask | act7 c22: cone1.2 poison r2.3, poison.2 n3
D Arcane Flurry | atom | act7 c25: hit.76 arcane n5; +pen10
D Burning Axe | axe | act9 c28: burst2.1 fire r1.6 far, burn.25 t4
H Tower Stance | tower | act18 c35: shield6 t9 self, buff self t9 +dmg60 +area30 | 0
> X Portcullis | sig add: nova1.2 r1.8, knock1.4
> H Battlements | sig add: shield3 t7 all
> D Siege Weight | base +splash70; sig +dmg25
> D Hollow Tower | +dmg70 -arm60; sig +dmg60
H Oathshield | link | act9 c25: shield4.3 t6 tank, buff tank t6 +dr15 | 0
> S Oath of Blades | sig add: buff all t6 +dmg18
> H Unbroken Vow | sig +dmg60 +t40
> D Vow of Ash | on shield: burst1.1 fire r1.3
H Rescue | hand | act7 c20 hurtally: heal3.1 low, shield2.4 t5 low, nova0 r3, taunt3 | 0
> H Swift Rescue | sig -cd35
> D Wrathful Rescue | on allydown: buff self t12 +dmg80 +atk40; sig add: nova1.8 r2.2
> H Field Dressing | sig +dmg50; sig add: hot.7 t6 low
> H Body Shield | flag swapsoul; +hp45
H Mountain's Patience | hourglass | act20 c30 hp<70: hot2.5 t8 self, buff self t8 +dr20 +dmg40 | 0
> D Slow Anger | per hurt x12: +dmg8
> X Snowcap | wither2: +slow20 +dull20; on hurt 20%: chill1
> H Deep Roots | sig +t60 +dmg30; +hrec25
> X Avalanche | on low: nova5 r3, knock2, stun1
H Grow | gorilla | act16 c40: buff self t9 +hp60 +dmg50 +area40 +block2 | 0
> H Bigger Still | sig +dmg40 +t30
> X Trample Down | sig add: nova2.2 r2.2, stun.6
> H Giant's Hunger | on kill: heal1.5 self; per kill x20: +hp2 +dmg2
> H Shoulder the Load | flag intercept35; sig add: shield2 t8 others
H Beast Within | werewolf | act20 c35: buff self t10 +hp50 +dmg45 +atk30 +leech10 | 1
> D Wolf Within | sig +t30; +crit10
> H Bear Within | sig add: shield4 t10 self; +hp25
> X Boar Within | sig add: nova1.6 r2, stun.8
H Phalanx | shield | act12 c30: buff all t7 +dr15 +arm25, nova1.4 r2; +block1 | 3
> S Bristling | sig add: buff all t7 +thorns60
> H Locked Shields | sig +t40 +dmg30
> X Pike Push | sig hit: knock1.2; +block1
> S Sacred Band | per fighter x4: +dmg12 +dr4; aura3 fighter: +dmg15
H Stand Firm | wall | act11 c25: shield4.5 t7 self, heal1 self
H Blood for Blood | drop | act7 c25: hit2.7, heal2.4 self
H Healing Shout | horn | act12 c30: heal1.6 all, cleanse all
H Guardian's Light | glare | act9 c25: hit2.2 holy, heal2 low
H Iron Skin | torso | act15 c30: buff self t8 +arm120 +ward60 +thorns60
H Splint and Bandage | bandage | act9 c20: hot.9 t7 low, hot.5 t7 self
H Unyielding | mountain | act18 c35 hp<60: heal4.5 self, buff self t6 +dr25
H Shield the Weak | shield | act10 c25: shield2.4 t7 low, shield2.4 t7 self
H Drink Deep | fang | act9 c25: cone1.4 r2.3, buff self t5 +leech20
H Forge Heat | campfire | act13 c30: zone.5 fire r2 t6, hot.45 t6 all
H Frost Shell | ice | act10 c25: shield3.4 t7 self, nova.4 frost r2, chill2
H Take My Place | hand | act12 c22 hurtally: shield3.6 t5 low, buff self t6 +dr20 +dmg20
X Shield Slam | shieldb | act6 c25: hit2.6, stun1.3, taunt4 | 0
> X Ricochet Slam | sig +n2
> X Quaking Slam | sig +splash80; sig hit: slow35 t3
> D Grudge Slam | per hurt x10: +dmg6; sig +dmg30
X Watchtower | lighthouse | act15 c30: zone.3 holy r2 t5, slow20 t2, mark8 t3; +rng25 | 0
> S Lit Beacon | sig +r40; aura3: +rng12
> D Burning Watch | sig kind:fire +dmg40; sig hit: burn.4 t3
> X Cold Watch | sig kind:frost; sig hit: chill1
> S Sleepless | +cdr25; on enter: gain4
X Quake | rock | act12 c35: nova1.8 r2.8, slow30 t3, stun.6 | 0
> X Aftershock | sig +echo40
> X Fissure | sig add: zone.8 r1.6 t5, slow30 t2
> D Magma Vein | sig kind:fire; sig hit: burn.6 t4
> H Stand on Stone | sig add: shield3.5 t8 self; if choke: +hp30
X Reckless Charge | horse | act13 c25: roll1.2, knock1.2, stun.3 | 1
> H Unstoppable | sig +dmg40; +dr10
> D Run Them Down | sig +n1; sig hit: bleed.4 t4
> D Fire in the Heels | sig kind:fire; sig hit: burn.5 t4
> X Come Back Around | sig -cd35
X Howl | wolf | act11 c25: nova0 r3, fear1, weak20 t5, buff self t6 +atk30 | 1
> X Long Howl | sig +t60
> S Answering Howl | sig add: buff others t6 +atk20 +dmg10
> D Red Howl | sig hit: bleed.5 t5; +v.fear30
> X Broken Howl | sig hit: silence3, sunder15 t5
X Mark the Prey | target | act6 c15: hit1.8 strong, mark22 t6 | 1
> D Big Game | sig +dmg30; +v.big35
> D Patient Hunter | +v.high50; sig +t40
> D Red Mark | sig hit: bleed.6 t6
> S Bounty | sig hit: rob4; +gold30
X Focus Fire | crosshair | act10 c22: hit1.4 strong, mark26 t6, buff all t6 +crit15 | 2
> S Kill Order | sig +dmg40; aura3: +v.mark25
> X Spread Orders | sig +n2
> X Weak Point | sig hit: brittle5, sunder15 t6
> X Standing Command | sig +t70 -cd15
X Command Presence | eye | act11 c30: nova0 r3, weak25 t6, taunt3; aura3: +dr6 | 2
> X Stare Them Down | sig hit: fear1.1
> H Lead from the Front | if choke: +dmg50 +hp30; sig +dmg20
> H Untouchable | +dodge15 +dr12
> X Word of Command | sig hit: stun.8, silence3
X Trample | horse | act7 c25: nova1.8 r2, slow25 t3 | 2
> X Iron Hooves | sig +dmg40; sig hit: stun.6
> X Ride Through | sig add: roll1.8, knock.6
> D Trample the Fallen | on kill: nova1.2 r1.8; +v.low30
> X Dust and Thunder | sig hit: blind30 t3, shock3
X Subjugate | chain | act8 c30: multi1.6 n4, root1.6, weak25 t5 | 2
> X Kneel | sig hit: stun.8; +v.root30
> S Tribute | sig hit: rob2; on kill: gain4
X Groundbreaker | rock | act7 c25: burst1.8 r1.5, stun1 | 3
> X Heavier Fall | sig +dmg50; sig hit: sunder12 t4
> X Broad Break | sig +r55
> X Second Quake | sig +echo45
X Thunder Hammer | bolt | act8 c30: chain2.1 storm n4, stun.6 | 3
> H Grounded | sig add: shield3 t7 self; +ward40
> D Rainmaker | sig add: rain.6 storm n6 r2
X Skullbell | bell | act5 c20: hit2.6 near, stun1.4, silence3 | 3
> D Concussion | +v.stun30; sig +crit30
> X Knock Them Down | sig hit: knock1.2; sig +splash60
> X Quick Bell | sig -cd35
X Winter Sweep | snow | act7 c25: cone1.4 frost r2.4, chill3
X Static Slam | bolt | act9 c28: nova1.1 storm r2.3, shock5, stun.4
X Poisoned Blade | flask | act7 c20: hit1.8 poison, poison.26 n4, weak20 t5
X Smoke and Cinders | cloud | act11 c28: zone.4 fire r2 t5, blind35 t2
X Hexing Strike | heptagram | act7 c22: multi1 shadow n3, hex5, weak15 t4
X Tar Pit | bottle | act12 c25: zone.15 r1.8 t6, slow35 t2, oil3
X Shatter Armor | pick | act7 c22: hit2.7 strong, sunder28 t7
X Arcane Shackles | chain | act10 c28: nova.8 arcane r2.4, root1.6, silence2
X Blinding Glare | eye | act9 c24: nova.8 holy r2.4, blind50 t4
* 4
S Voice of Command | sig add: buff all t6 +dmg16
S Over Here! | sig add: nova0 r2.6, taunt3
S Raise the Colors | sig add: banner t6 r2.4 +dmg14 +atk8
S Cold Anger | sig -cost40 +gain10
S Call to Order | sig add: rally18 all
S Squire's Help | sig add: sum squire n1 t9
S Drilled In | sig -cd30
S Hold and Strike | +block1; if hold: +dmg25
* 6
S Wall of Shields | +block3 +arm60; flag soulbind25
S Great Banner | every13: banner t9 r3 +dmg20 +atk12
S Marching Orders | aura3.2: +dmg16 +crit6
S Born Leader | aura3: +cdr14 +res20
S Shield Brother | flag intercept35; +hp35 +arm30
S Reserve Company | every14: sum soldier n1 t13; +sum15
S Come and Get Me | base add: taunt3; on hurt cd2: gain6, heal.4 self
S Endless Rage | +res60; sig -cost30
S War Stories | aura3.2: +dmg10 +arm15; per wave x20: +hp2 +dmg2
S Spoils of War | +gold30; on kill 8%: sum soldier n1 t12
S Bridge Veteran | if choke: +dmg40 +dr12
S One Body | per ally x7: +dmg6 +hp5
S Victory Cheer | on kill 20% cd2: rally10 all, heal.5 all
D Whirl of Steel | base +n1 +dmg15; +area20
D Blood Frenzy | +atk40; on attack: hurt.4
D Giant Slayer | +v.boss45 +v.elite45
D Butcher | +dmg45 -atk10
D Vital Points | +crit16 +critx40
D Run Them Through | base +pierce2 +dmg15; +rng15
D Twin Strike | on nth3: hit1
D Slaughter | per kill x20: +dmg3
D Shock Waves | base +splash60
D Payback | per hurt x12: +dmg6; on hurt cd2: hit.9
D Headsman's Eye | +v.low60; on kill 30%: cool1
D Opening Strike | +v.high45; flag surecrit
D Pride of Arms | per skill: +dmg6
D Open Wounds | +v.bleed35; base add: bleed.2 t4
D Wildfire Edge | +v.burn35; base add: burn.2 t3
D Reckless | +dmg70 -dr15
D Leaping Sparks | base +chain2; +v.shock20
D Black Blood | base add: blight.2 t5; +shadow20
H Mountain Blood | +hp70 +regen1.5
H Vampire's Bargain | +leech16 +dmg15 -hp10
H Plate and Mail | +arm90 +ward30
H Refuse to Fall | flag nodie; +hp25
H Iron Thorns | +thorns130; on hurt cd2: nova.5 r1.6
H Hearth Fire | aura3: +regen1.1 +hrec15; +hp20
H Deflect | +dodge22; on dodge: hit.9
H Spellproof | +ward90 +dr8
H Last Reserves | if hp<50: +dr28 +leech12
H A Shield for Every Back | every9: shield1.3 t6 all
H Strong Heart | flag hpdmg2; +hp45
H Healing Strikes | flag dmgheal16; +dmg10
H Blood Is Life | on kill: heal1.1 self; +hp30
H Strength of Iron | flag armdmg5; +arm50
X Thunder Fists | on nth4: stun.8; +v.stun25
X Cut the Tendons | base add: slow30 t3; +v.slow20
X Armor Breaker | base add: sunder12 t5; +pen10
X Fearsome | wither3: +weak20
X Deafening | on nth4: silence3, weak15 t4
X Walking Nightmare | on enter 20% cd3: fear1.3; +v.fear30
X Marked for Death | base add: mark13 t4
X Biting Cold | base add: chill1; +v.slow25
X Drag Them In | on nth5: pull1, root1
X Heavy Presence | wither3: +slow16 +dull10
X Crushing Grip | on hold: stun1, weak25 t4; +v.held25
X Oil and Fire | base add: oil4; on nth4: burn.5 t4
X Storm Drenched | base add: soak4; on nth4: hit.8 storm
X Hexed Steel | base add: hex3; +v.hex20
X Frail Bones | wither2.8: +frail14
* 7
S The Unbroken Gate | @gate
S Bastion | @bastion
S Oath of the Shield | @oath
S Living Rampart | @rampart
S High Marshal | @marshal
S Legion | @legion
S War Without End | @anthem
S Standard of Kings | @standard
S Grand Tactics | @tactics
S Colors of the King | @colors
S Muster the Host | @muster
S King of the Hill | @hero
S Field Command | @war
S Shield of the Realm | @guard
S Victory Standard | @flag
S Rallying Cry | @rally
S Champion of Ages | @champ
S Blood Money | +gold50; on kill 12%: sum soldier n1 t14, gold2
D First Into Battle | @dawn
D Master of Arms | @mastery
S Standfast | flag intercept25; +block2; on hurt cd3: shield1.5 t5 self
S Fight as One | @mimic
S Everyone's Enemy | every6: nova0 r3.4, taunt4; per hurt x12: +dmg5 +arm6
D Unleashed | @berserk
D Red Mist | @redmist
D Edge of Death | @edge
D Maelstrom | @maelstrom
D Twin Storm | @twin
D Mountain Breaker | +dmg60 +crit10
D Echoing Blows | @echo
D Endless Hunt | @reap
D Chain of Deaths | @blast
D Godslayer | @slay
D Clean Execution | @exec
D Everywhere at Once | @many
D World Splitter | @wide
D Flurry Without End | @flurry
D Reach of the Giant | @reach
D Glass Blade | @glass
D Calm Before the Storm | @still
D Blade of Fire | @fire
D Blade of Storms | @storm
D Blade of Light | @holy
D Blade of Night | @dark
D Blade of Venom | @venom
D Runed Blade | @arc
D Blood Sport | @gore
D Crown of Trophies | @trophy
D Pure Steel | @pure
D Lone Wolf | @lone
D Duel to the Death | @duel
H Undying | @undy
H Never Tired | @regen
H Drinker of Battles | @leech
H Body of Iron | @plate
H Heart of the Mountain | @vital
H Twice-Born | @twice
H Ghost Warrior | @ghost
H Never Touched | @dodge
H Wall of Thorns | +thorns30; flag thornsaoe
H Walking Fortress | @wall
H Unbreakable Aegis | @aegis
H Healer in Armor | @mend
H Shield of Many | @ward
H Feast of Battle | @feast
H Keeper of the Keep | @keep
H Bound Souls | @bind
H Saint of Steel | flag dmgheal28; +hp25
H Rise Again | @raise
H Long Watch | @years
H Pain Is Nothing | @pain
X Thunderstruck | @stun
X Walking Swamp | @mire
X Breaker of Bodies | @frail
X Terror Incarnate | @fear
X Send Them Flying | @knock
X Silence of the Grave | @hush
X Rooted in Place | @root
X Master of Hexes | @hex
X Herald of Doom | @doom
X Death Sentence | @mark
X Blinding Fury | @blind
X Shattered Plate | @brittle
X Sea of Oil | @oil
X Storm and Flood | @soak
X The Long Chain | @pull
X Deep Winter | wither3.2: +slow25 +dull12; base add: chill1
X Silver Tongue | @charming
X Total Ruin | @breaker
X Winter's Blade | @frost
X Slow Death | flag slowkill; wither2.8: +slow40; base add: slow30 t3
* names
Guardian: Shieldbearer, Shieldhurler, Towerguard, Linekeeper, Vanguard, Shieldbreaker, Protector, Battering Ram, Gatewarden, Stonefist, Living Wall, Castellan, Watchman, Avenger, Oathkeeper, Jailer
Warlord: General, Battlemaster, Field Marshal, Tactician, Captain, Conqueror, War Chief, Siegemaster, Quartermaster, Veteran, Rearguard, Strategist, Commandant, Subjugator, Garrison Lord, Tyrant
Crusader: Standard Bearer, Holy Knight, Pilgrim Knight, Confessor, Templar, Lightblade, Redeemer, Purifier, Warpriest, Sunblade, Paladin, Penitent, Dawn Herald, Witchfinder, Hospitaller, Excommunicator
Forgemaster: Master Smith, Weaponsmith, Armorsmith, Ironbrander, Foundry Captain, Forgehammer, Anvil Knight, Slagbreaker, Furnace Keeper, Kilnguard, Ironheart, Smelter, Chainmaker, Firebrand, Cinderguard, Coalwalker
Runeguard: Runemarshal, Runeblade, Runewarden, Sigil Knight, Spellblade, Runebreaker, Wardblade, Spellbreaker, Arcane Guard, Runefist, Runewall, Nullguard, Glyphbinder, Magebane, Sealkeeper, Nullifier
Berserker: Warhowler, Rampager, Bearheart, Headtaker, Whirlaxe, Ravager, Bloodguard, Cleaver, Wildheart, Beastblood, Unbowed, Mauler, Howler, Executioner, Werebear, Terrorizer
Flameblade: Fire Captain, Flamedancer, Torchguard, Smokeblade, Blazeknight, Infernal Blade, Emberheart, Scorchblade, Hearthguard, Phoenix Knight, Ashwarden, Emberguard, Pyre Warden, Firebreaker, Cinder Knight, Ashmaker
Stormbreaker: Storm Captain, Thunderblade, Stormguard, Skyhammer, Thunderlord, Stormreaver, Tempest Knight, Boltbreaker, Skyguard, Galeheart, Stormheart, Cloudbreaker, Stormcrier, Boltreaver, Galewarden, Stormcrusher
Duelist: Swordsaint, Blademaster, Fencing Master, Challenger, Sword Dancer, Heartpiercer, Swashbuckler, Disarmer, Knight-Errant, Fencer, Blade Warden, Feinter, Provoker, Lancer, Counterblade, Hamstringer
Shadow Knight: Black Captain, Gloomblade, Duskguard, Dread Herald, Dark Champion, Soulreaver, Nightguard, Soulbreaker, Grave Captain, Deathblade, Deathless Knight, Umbral Guard, Doombringer, Soulcleaver, Gravewarden, Voidbreaker
Juggernaut: Colossus, Titan, Mountain King, Boulder Lord, Trampler, Goliath, Ironhide, Earthshaker, Stonewarden, Giantblood, Mountainheart, Rockbreaker, Overlord, Skullcracker, Stonehide, Worldshaker
Blood Knight: Blood Captain, Bloodletter, Bloodsworn, Blood Tyrant, Crimson Blade, Bloodreaver, Vampire Knight, Veinbreaker, Red Warden, Bloodfist, Bloodheart, Leechlord, Red Herald, Goreblade, Scarlet Guard, Tormentor
Sunguard: Sun Captain, Sunstriker, Dawnguard, Sunherald, Sun Champion, Dawnbreaker, Lightbringer, Radiant Blade, Halo Knight, Sunforged, Lifewarden, Sun Shepherd, Beaconkeeper, Sunlancer, Mercy Knight, Glare Knight
Thornguard: Briar Captain, Thornblade, Briarheart, Bramble Lord, Nettle Knight, Thornreaver, Barkguard, Thistleblade, Hedge Knight, Briarfist, Oakheart, Spikeguard, Vinemarshal, Retaliator, Mossguard, Vinestrangler
Frostguard: Winter Captain, Frostfist, Glacier Guard, Snow Marshal, Icebreaker, Frostreaver, Iceheart, Shatterblade, Winterguard, Rimefist, Glacierheart, Frostbinder, Frozen Herald, Icicle Knight, Snowbound, Frostjailer
Frost Knight: Winterlord, Frostblade, Snowguard, Icebinder, Rimeblade, Icereaver, Frostheart, Frostbiter, Hoarfrost Knight, Icefist, Winterheart, Frostshroud, Blizzard Lord, Coldsteel, Rimeguard, Hailbreaker
Thunderfist: Thunder Chief, Thunderhammer, Thunderguard, Bellringer, Stormfist, Skysplitter, Stormhide, Concussor, Thunderwarden, Boltfist, Thunderheart, Shockguard, Thunderherald, Quakefist, Stormshield, Paralyzer
Plague Knight: Pestilence, Venomblade, Rotguard, Blightmarshal, Plague Captain, Plaguereaver, Carrion Knight, Rotblade, Fen Knight, Venomfist, Rotheart, Swampguard, Blightherald, Festerblade, Bogwarden, Plaguebringer
Hexblade: Hexmarshal, Curseblade, Hexguard, Hexlord, Spiteblade, Hexreaver, Wardbreaker, Cursebreaker, Talisman Knight, Omen Knight, Charmed Knight, Hexwarden, Fatebinder, Maledictor, Warlock Knight, Doomcaller
Terror Knight: Dread Lord, Dreadblade, Dreadguard, Nightmare Knight, Fearmonger, Dreadreaver, Skull Knight, Fearblade, Gallows Knight, Grim Warrior, Dreadheart, Gloomguard, Nightcaller, Headsman, Grave Knight, Nightmare
`;
