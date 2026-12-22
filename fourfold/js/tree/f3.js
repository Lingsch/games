export default `
# Weaponmaster | sword | on nth4: stun.7; +critx20
= edgework: +crit20 +pen15; on crit cd1: cool.8
= tempo: per cast x12: +atk5; sig +gain8
= reach: +rng35 +area20; base +pierce2
= guardup: on dodge: hit1.8; +dodge25
= breaker: base add: sunder12 t3; +v.sunder35
= standoff: if calm: +crit40 +dmg30; +dodge10
= gore3: +v.bleed40; sig hit: bleed.5 t5
= charm2: sig hit: charm2.5; +dmg30
= duel: +v.alone60; if hold: +crit15
= flurry: on nth3: hit.8 n2; +atk20
= mastery: per skill: +dmg7 +crit3; sig +cost25
> Duelist | saber | +crit8 +dodge8
>> Riposte | saber | act5 c15: hit1.8 n2; on dodge: hit1.4
- Low Guard | +dodge12; sig +dmg20 | Low-Guard Master:guardup, Fox-Step:dodge, Leaf on Water:swift, Empty Stance:standoff
- Measured Riposte | sig +dmg55 -cd10 | Measurer:open, Clock-Hand:still, Half-Step Saint:holy, Thin Smile:exec
- Bleeding Riposte | sig hit: bleed.35 t5 | Red Fencer:bleed, Rose-Cutter:prey, Ribbon Duelist:leech, Scarlet Glove:hex
- Riposte in Three | sig +n1; on nth3: hit.8 | Triplet Fencer:flurry, Waltz Master:echo, Counting Blade:tempo, Three-Finger Jack:many
>> Challenge | hand | act7 c20: hit1.8 strong, taunt5, mark18 t6
- To the Death | sig +dmg50; +v.boss20 | Death-Dueler:slay, Grave-Setter:doom, Final Word:exec, Black Glove:dark
- Single Combat | +v.alone40; if alone: +dr15 +dmg25 | Lone Champion:lone, Ring-Drawer:duel, Circle Knight:wall, Sun at Noon:dawn
- Taunting Bow | sig hit: weak30 t6; +dodge10 | Bow-and-Flourish:guardup, Feathered Hat:blind, Mocking Prince:frail, Court Duelist:gold
- Name Your Second | sig add: buff others t6 +crit15 | Second's Friend:war, Cloak-Holder:ward, Honour Guard:guard, Witness:mimic
>> Perfect Form | scroll | act11 c30: buff self t7 +crit40 +atk20
- Form of Water | sig +t30; +dodge12 | Water-Form Master:soak, River Blade:dodge, Still Pond:standoff, Tide-Stepper:tempo
- Form of Fire | sig +dmg20; base kind:fire; base add: burn.15 t3 | Fire-Form Master:fire, Lit Match:splat, Kiln Blade:oil, Dancing Flame:swift
- Form of Stone | sig add: shield3.5 t7 self; +arm25 | Stone-Form Master:plate, Statue Duelist:still, Quarry Blade:vital, Gravel Step:mire
- Form of Wind | sig add: buff self t7 +atk30; base +pierce1 | Wind-Form Master:reach, Kite Blade:far, Gust Fencer:knock, Paper Sword:glass
>> Heartseeker | heart | act5 c25: hit4 strong; +pen20
- Through the Heart | sig +dmg45; +critx25 | Heart-Piercer:crit, One True Thrust:open, Valentine Knight:mend, Needle of Hearts:pure
- Heart to Heart | sig +pierce2; +rng12 | Skewer Lord:reach, Bead-Stringer:leap, Long Needle:sight, Two for One:twin
- Broken Heart | sig hit: brittle5, sunder20 t5 | Heartbreaker:doom, Glass Rose:breaker, Cold Suitor:frost, Letter-Burner:fire
- Beating Heart | sig -cd30; on sig: gain6 | Drumbeat Blade:tempo, Quick Pulse:quick, Never-Resting:free, Racing Heart:reap
> Hammerhand | warhammer | +v.stun25 +area15
>> Groundbreaker | rock | act7 c25: burst1.8 r1.5, stun1
- Harder | sig +dmg50; sig hit: sunder12 t4 | Hard-Hitter:might, Big Dent:breaker, Anvil's Answer:plate, Heavy Friend:still
- Wider | sig +r55 | Wide-Swinger:wide, Ring of Ruin:splat, Earth-Drummer:rally, Broad Shoulder:guard
- Deeper | sig add: zone.7 r1.5 t5, slow30 t2 | Pit-Maker:mire, Well-Digger:soak, Root-Breaker:root, Grave-Hammer:dark
- Twice | sig +echo45 | Double-Hammer:echo, Ding-Dong Saint:holy, Nailer:twin, Sledge Brothers:many
>> Thunder Hammer | bolt | act8 c30: chain2.1 storm n4, stun.6
- Louder Thunder | sig +dmg45; sig hit: shock4 | Thunder Smith:storm, Storm-Bell:hush, Rolling Hammer:storming, Sky-Forger:might
- Forked Hammer | sig +n3 | Forked Hammer Lord:leap, Tree-Splitter:many, Lattice Knight:mark, Spark-Thrower:far
- Grounded | sig add: shield3 t7 self; +ward40 | Lightning Rod:wall, Copper Knight:thorn, River-Wader:soak, Supple Steel:undy
- Rainmaker | sig add: rain.6 storm n6 r2 | Rain-Hammer:rain, Cloud-Caller:wide, Weather Smith:fuse, Grey Sky:mire
>> Skullbell | bell | act5 c20: hit2.6 near, stun1.4, silence3
- Ringing Ears | sig hit: weak25 t5, blind20 t4 | Ear-Ringer:hush, Tolling Knight:fear, Vesper Hammer:holy, Dizzy-Maker:blind
- Concussion | +v.stun30; sig +crit30 | Concussor:stun, Skull-Knocker:crit, Dream-Sender:arc, Star-Counter:prey
- Knock Them Down | sig hit: knock1.2; sig +splash60 | Knock-Down King:knock, Pin-Bowler:splat, Domino Lord:leap, Low Bridge:breaker
- Quick Bell | sig -cd35 | Quick-Bell:quick, Alarm-Ringer:flurry, Battle Bell:pull, Fire-Bell:fire
>> Weight of Iron | anvil | act9 c25: hit4.1 strong; +dmg25 -atk15; flag armdmg4
- Heavier | sig +dmg60 | Iron Weight:still, Sinking Stone:slay, Lead Hand:vital, Gravity's Friend:arc
- Molten | sig kind:fire; sig hit: burn.8 t4 | Molten Hammer:fire, Slag-Pourer:oil, White-Hot:glass, Casting Lord:blast
- Forged Plate | +arm45; sig add: shield3 t8 self | Forge-Plated:plate, Rivet King:wall, Smith-Armoured:bind, Iron Apron:thorn
- Falling Anvil | sig hit: stun1.2; +v.high40 | Anvil-Dropper:stun, Roof-Crasher:open, Pulley Lord:knock, Trapdoor Smith:bomb
> Lancer | spear | +rng25; base +pierce1
>> Impale | spear | act6 c20: line2.4, bleed.4 t4
- Barbed Point | sig hit: bleed.3 t5, slow25 t3 | Barb Lancer:bleed, Fish-Hook:pull, Thorn-Spear:venom, Tear-Maker:gore3
- Longer Lance | sig +rng50 +dmg20 | Long Lance:reach, Across-the-Field:sight, Pole Star:far, Skyreacher:arc
- Pinned | sig hit: root1.6 | Butterfly-Pinner:root, Map-Pin Knight:mark, Nail of Heaven:holy, Fence-Post:mire
- Three Lines | sig +n2 | Trident Lord:many, Rake-Lancer:wide, Fork-Tongued Spear:twin, Fan of Spears:splat
>> Vault | feather | act10 c25: burst2.4 r1.4 far, stun.8, stealth2
- High Vault | sig +dmg45 | High-Vaulter:open, Cloud-Topper:slay, Treetop Lancer:far, Fallen-Star Lancer:fire
- Quick Vault | sig -cd35 | Quick-Vaulter:quick, Cricket Knight:swift, Stile-Jumper:dodge, Bounding Lance:tempo
- Vault and Guard | sig add: shield3 t6 self; +dr8 | Turtle-Vaulter:guard, Bell Knight:aegis, Canopy of Blades:ward, Soft Landing:regen
- Meteor Vault | sig kind:fire +r40; sig hit: burn.5 t4 | Meteor Lancer:stun, Smoking Stride:oil, Crater Spear:splat, Sky Coal:blast
>> Phalanx | shield | act12 c30: buff all t7 +dr15 +arm25, nova1.4 r2; +block1
- Bristling | sig add: buff all t7 +thorns60 | Porcupine Lord:thorn, Bristle Captain:bleed, Hedge of Pikes:guard, Quill Knight:reach
- Locked Shields | sig +t40 +dmg30 | Shield-Locker:ward, Tortoise General:wall, Row on Row:bind, Tight Ranks:pack
- Pike Push | sig hit: knock1.2; +block1 | Pike-Pusher:knock, Step-by-Step:years, Slow Tide:mire, Sweep of Spears:splat
- Sacred Band | per fighter x4: +dmg12 +dr4; aura3 fighter: +dmg15 | Sacred Bandsman:bind, Brother-in-Arms:mimic, Two Hundred:war, Lyre and Lance:haste
>> Javelins | arrow | act6 c20: multi1.4 n4; +rng10
- Bundle | sig +n2 | Bundle-Carrier:many, Quiver of Trees:rain, Stick-Thrower:swift, Picket Lord:splat
- Weighted | sig +dmg45; sig hit: stun.3 | Weighted Throw:might, Lead-Tipped:stun, Plumb-Line:still, Sinker:pull
- Thrown Thunder | sig kind:storm; sig hit: shock4 | Thunder-Thrower:storm, Sky-Splinter:leap, Bright Dart:blind, Kite-String:far
- Bird Hunter | +v.fly60; sig +rng40 | Bird-Hunter:sight, Net of Spears:root, Falcon-Father:gold, Feather-Counter:exec
> Weapon Collector | axe | +dmg8; per skill: +dmg3
>> Change Weapons | knot | act8 c20: hit1.4 near, cone1.4 r2.2, nova1 r1.8
- Sword and Axe | sig +dmg35; +crit8 | Sword-and-Axe:edgework, Two-Handed Tale:twin, Rack-Rattler:storming, Left and Right Hand:flurry
- Spear and Net | sig hit: root1; +rng12 | Spear-and-Net:root, Arena Fisher:pull, Retiarius:mire, Seaside Gladiator:soak
- Hammer and Horn | sig hit: stun.6; sig add: buff all t5 +dmg12 | Hammer-and-Horn:war, Smith-Piper:haste, Bull Bard:rally, Anvil Chorus:echo
- Everything at Once | sig +dmg25 -cd25 +cost40 | Everything-at-Once:mastery, Ten-Handed:many, Junk-Shop Saint:gold, Overburdened:blood
>> Steel Dance | wind | act7 c25: multi1.2 n6, stack t8 x4 +atk8
- Sword Dance | sig +n2; +crit6 | Sword-Dancer:flurry, Ribbon of Steel:bleed, Music Box Knight:tempo, Partnerless:lone
- Shadow Dance | sig kind:shadow; sig add: stealth2 | Shadow-Dancer:dark, Candle-Snuffer:hush, Late Guest:dusk, Velvet Step:open
- Slow Dance | sig +dmg60 +cd20 | Slow-Dancer:still, Last Waltz:brink, Gentle Hand:mend, Silent Slipper:charm2
- Dance of Edges | sig hit: sunder8 t5, bleed.2 t4 | Edge-Dancer:breaker, Many-Cutter:gore3, Tinsel Knight:frail, Glitter-Blade:blind
>> Arsenal | castle | act15 c30: sum turret n2 t14, buff self t10 +dmg20
- Ballista | sig -n1 +dmg90; sig hit: knock.5 | Ballista Master:slay, Crank-Turner:still, Bolt-Layer:reach, Big String:sight
- Swinging Blades | sig add: zone1 r1.8 t8 | Blade-Swinger:bleed, Pendulum Knight:tempo, Clockwork Butcher:exec, Mill of Knives:wide
- Weapon Racks | sig add: buff all t10 +dmg18 | Rack-Keeper:war, Lender of Swords:mimic, Armoury Saint:bless, Key-Ring Knight:gold
- Powder Room | sig add: burst2 fire r1.6; sig hit: burn.4 t4 | Powder-Roomer:fire, Fuse-Lighter:bomb, Black Flour:oil, Short Goodbye:blast
>> Finishing School | book | act6 c25: hit3.4 weak, execute14; on kill: gain8
- First Lesson | if first20: +dmg40; sig +dmg25 | First-Lesson Master:dawn, Chalk Knight:years, Morning Bell:quick, Clean Slate:open
- Hard Lesson | sig +dmg55; sig hit: sunder15 t5 | Hard-Lesson Master:breaker, Cane-Master:stun, Red Ink:bleed, Failing Grade:frail
- Last Lesson | +v.low60; on kill: cool1.5 | Last-Lesson Master:exec, Lights-Out:dark, Empty Classroom:reap, Graduation:grow
- Master's Lesson | sig +crit35; +v.alone30 | Private Tutor:duel, Governess of Knives:crit, House Call:far, One-to-One:lone
`;
