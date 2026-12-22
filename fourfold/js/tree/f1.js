export default `
# Berserker | axe | per miss x9: +dmg6 +atk3
= edge: if hp<40: +dmg70 +atk50 +leech15; flag nohealing
= redmist: per kill x25: +atk3 +dmg2
= gore: on crit: bleed.5 t5; +crit15; +v.bleed30
= maelstrom: every4: nova1.3 r2; +area20
= feast: on kill: heal1.2 self, stack t8 x6 +dmg8
= trophy: on kill: grow x60 +dmg1 +hp1; +v.elite40
= pain: per hurt x15: +dmg6; +hp35
= berserk: +atk70 +dmg40 -dr25
> Bloodrager | drop | +leech8; per miss x9: +dmg3
>> Red Fury | heart | act10 c30: hurt10, buff self t7 +atk70 +dmg30
- Bitten Tongue | sig +dmg50; sig add: hurt5 | Tongue-Biter:edge, Madblood:berserk, Self-Eater:pain, Red Prophet:dark
- Slow Boil | sig +t70 -dmg10 | Slowburn:grow, Simmerer:years, Kettle of Blood:fire, Long Rager:dusk
- Shared Fury | sig add: buff others t6 +atk25 | Frenzy Leader:haste, Blood Chorus:war, Wild Host:pack, Fury-Bringer:rally
- Fury Unspent | if res>60: +dmg35 +crit15 | Clenched Fist:might, Coiled Bear:open, Held Breath:still, Bursting Vein:crit
>> Bloodletting | drop | act7 c20: hurt6, cone1.5 r2.5, bleed.57 t5
- Deep Cuts | sig +pot60; +v.bleed20 | Deepcutter:gore, Vein-Reader:bleed, Red Surgeon:exec, Butcher's Boy:brittle
- Spray | sig +r40; sig hit: blind35 t3 | Red Spray:wide, Eye-Stinger:blind, Crimson Fan:many, Fountain Lord:splat
- Transfusion | sig +leech50 | Transfuser:leech, Blood Baron:vital, Red Well:mend, Lifedrinker:regen
- Bad Blood | sig kind:poison; sig hit: poison.2 n4 | Badblood:venom, Rot-Vein:hex, Gangrene King:frail, Bitter Heart:doom
>> Death's Edge | skull | act6 c25: hit3.1, execute8; if hp<35: +dmg50 +dodge20
- Edge Walker | if hp<35: +atk50 +leech15 | Edgewalker:edge, Cliff-Dancer:dodge, Knife-Balancer:brink, One Foot Out:twice
- Second Heart | flag undying; +regen1 | Two-Hearted:undy, Death-Cheater:ghost, Unkilled:regen, Twice-Buried:raise
- Reaper's Debt | sig +dmg40; on kill: heal2 self | Debt-Reaper:reap, Grim Tally:exec, Harvestman:feast, Soul Tithe:dark
- Laughing Skull | sig hit: fear1.3 | Laughing-Skulled:fear, Jawbone King:hush, Bone-Grinner:frail, Mad Jester:prey
>> Blood Pact | ring | act14 c0: hurt15, gain60, buff self t8 +crit25 +critx40
- Signed in Red | sig +dmg40; +cdr20 | Pactmaker:storming, Red Signature:crit, Bond-Breaker:pure, Oath in Blood:glass
- Pact of Iron | sig add: shield5 t8 self | Iron Pact:aegis, Rustblood:plate, Red Mail:wall, Bleeding Anvil:thorn
- Pact of Fire | sig add: nova2 fire r2.2, burn.5 t4 | Pyre Pact:fire, Burning Vow:blast, Ash-Sworn:oil, Hearth of Blood:vital
- Pact of Two | sig add: heal2 others, buff others t8 +dmg15 | Blood-Sister:bless, Red Brother:mend, Shared Heart:bind, Kin-Keeper:guard
> Reaver | axe | base +n1; +area20
>> Whirlwind | tornado | act7 c25: nova1.8 r2.1
- Endless Whirl | sig +echo40 | Whirlmaster:echo, Spinning Top:quick, Maelstrom:maelstrom, Everturning:free
- Wide Whirl | sig +r50 | Hurricane:wide, Broad Reaver:splat, Gale of Axes:far, Great Wheel:many
- Cutting Whirl | sig hit: bleed.5 t5 | Thresher:bleed, Red Mill:gore, Harvest Wheel:exec, Mincer:swift
- Pulling Whirl | sig hit: pull.8; sig +dmg30 | Whirlpool:pull, Undertow Reaver:soak, Drain-Spinner:leech, Vortex Lord:arc
>> Cleaving Blow | slash | act5 c20: cone2.4 r2.4
- Splitter | sig +dmg50; +pen20 | Woodsplitter:pure, Shield-Splitter:brittle, Skull-Splitter:stun, Log-Lord:might
- Follow Through | on kill: cone1.4 r2.2 | Follow-Through:reap, Chain-Cleaver:leap, Falling Axe:blast, Unbroken Swing:swift
- Low Sweep | sig hit: root1.2, slow30 t3 | Leg-Sweeper:root, Reed-Cutter:mire, Ankle-Biter:frail, Low Moon:frost
- Heavier Axe | +dmg60 -atk20 | Great Axe:still, Treefeller:slay, Timber King:knock, Iron Lumberjack:vital
>> Reckless Charge | horse | act13 c25: roll1.3, knock1.2, stun.5
- Unstoppable | sig +dmg40; +dr10 | Unstopped:undy, Battering Reaver:stun, Bull Rusher:knock, Juggernaut:vital
- Run Them Down | sig +n1; sig hit: bleed.4 t4 | Rundown Lord:bleed, Trample King:many, Hoof and Axe:swift, Roadrager:horde
- Fire in the Heels | sig kind:fire; sig hit: burn.5 t4 | Heelfire:fire, Comet Reaver:blast, Hot Hooves:oil, Sparkstrider:storm
- Come Back Around | sig -cd35 | Wheeling Reaver:quick, Turnabout:echo, Circling Shark:lone, Loop-Rider:rally
>> Axe Storm | shuriken | act8 c30: multi1.5 n5
- More Axes | sig +n3 | Axe-Juggler:many, Hatchet Rain:rain, Armful of Axes:twin, Steel Flock:splat
- Homing Hatchets | sig +dmg40; +rng20 | Hatchet Hunter:far, Bird-Splitter:open, Longthrow:sight, Falcon Axe:crit
- Biting Axes | sig hit: sunder15 t5, bleed.3 t4 | Biting Steel:brittle, Toothed Reaver:gore, Rust-Thrower:venom, Notch-Maker:frail
- Rain of Edges | sig add: rain.8 n8 r2 | Edge-Rainer:years, Guillotine Sky:exec, Cloud of Knives:wide, Black Hail:dark
> Frenzied | claws | +atk25 -arm10
>> Rampage | paw | act12 c25: buff self t8 +atk60, stack t20 x5 +dmg8
- Kill and Go | on kill: cool1, stack t6 x8 +atk6 | Kill-Runner:reap, Momentum King:redmist, Red Rusher:swift, Never-Stopping:storming
- Foam at the Mouth | sig +dmg40; -hrec40 | Foaming Jaw:edge, Rabid Lord:venom, Mad Hound:bleed, Froth King:berserk
- Pack Rampage | sig add: sum hound n2 t12 | Houndmaster of Blood:horde, Beast-Caller:champ, Dog of War:breed, Rampage Pack:host
- Storm of Blows | on nth6: nova1 r1.8 | Blow-Storm:maelstrom, Sixth Hit:splat, Fist-Flurry:echo, Hail of Hands:frost
>> Feral Claws | claws | act5 c15: hit.75 n5, bleed.16 t4
- Longer Claws | sig +dmg40; sig hit: bleed.2 t5 | Longclaw:gore, Rake King:bleed, Badger Lord:thorn, Talon Queen:many
- Venomed Claws | sig hit: poison.12 n1; base add: poison.1 n1 | Snake-Clawed:venom, Green Claw:prey, Scorpion's Son:frail, Bile-Biter:doom
- Shredder | sig hit: sunder8 t5; +pen15 | Shred-Lord:pure, Ribbon-Maker:brittle, Tatterclaw:mark, Flesh-Weaver:hex
- Wild Swings | sig +crit30 | Wildswing:crit, Lucky Paw:gold, Cat-Tongue:open, Thrash King:twin
>> Beast Within | werewolf | act20 c35: buff self t10 +hp50 +dmg45 +atk30 +leech10
- Wolf Within | sig +t30; +crit10 | Wolf-Skinned:redmist, Moonhowler:dusk, Grey Hunger:feast, Pack-Father:pack
- Bear Within | sig add: shield4 t10 self; +hp25 | Bear-Skinned:vital, Honey-Eater:regen, Cave Lord:lone, Den-Mother:guard
- Boar Within | sig add: nova1.6 r2, stun.8 | Boar-Skinned:stun, Tusk Lord:knock, Mud-Wallower:soak, Bristleback:thorn
- Drake Within | sig kind:fire; base kind:fire; base +splash50 | Drake-Skinned:fire, Scaled Fury:plate, Smoke-Breather:blind, Wyrm-Blooded:splat
>> Howl | wolf | act11 c25: nova0 r3, fear1, weak20 t5, buff self t6 +atk30
- Long Howl | sig +t60 | Night-Howler:fear, Far Howler:wide, Lonely Howl:lone, Winter Howl:frost
- Answering Howl | sig add: buff others t6 +atk20 +dmg10 | Choir of Wolves:haste, Howl-Leader:war, Moon Chorus:bless, Pack Voice:rally
- Red Howl | sig hit: bleed.5 t5; +v.fear30 | Blood-Howler:bleed, Terror Hound:prey, Throat of Knives:gore, Panic-Maker:exec
- Broken Howl | sig hit: silence3, sunder15 t5 | Broken Voice:hush, Ear-Splitter:stun, Crackjaw:brittle, Hollow Throat:dark
> Headhunter | skull | +v.boss30 +v.elite30
>> Mark the Prey | target | act6 c15: hit1.8 strong, mark22 t6
- Big Game | sig +dmg30; +v.big35 | Giant-Hunter:slay, Elephant Gunner:still, Mountain-Stalker:vital, Titanbane:trophy
- Patient Hunter | +v.high50; sig +t40 | Long-Waiter:open, Blind-Sitter:far, Quiet Axe:dodge, Dawn Stalker:dawn
- Red Mark | sig hit: bleed.6 t6 | Red Marker:bleed, Blood-Tracker:gore, Scent-Follower:prey, Wound-Reader:crit
- Bounty | sig hit: rob4; +gold30 | Bounty King:gold, Head-Counter:pack, Purse-Taker:reap, Price-Setter:mark
>> Execution | gavel | act6 c30: hit3.8 weak, execute12
- Clean Cut | sig +dmg40; +v.low30 | Headsman:exec, Clean Cutter:pure, Axe of the Block:crit, Neck-Measurer:open
- Public Execution | on kill: buff all t5 +dmg15 | Public Headsman:war, Arena Favourite:rally, Block-Speaker:fear, Hooded Host:haste
- Quick Work | on kill: cool2; sig -cd20 | Quickwork:reap, Rolling Heads:leap, Two-Minute Man:quick, Next in Line:storming
- Long Drop | sig hit: doom3 t4 | Long-Dropper:slay, Rope-Tier:root, Trapdoor Reaver:bomb, Gallows Lord:dark
>> Trophy Rack | trophy | act16 c30: buff self t10 +dmg40 +hp20; on kill 40%: grow x40 +dmg1
- Skull Shelf | on kill 40%: grow x40 +hp1; per skill: +dmg3 | Skull-Shelver:trophy, Bone Collector:grow, Trophy King:years, Dust-Keeper:regen
- Horned Helm | sig +dmg40; +arm30 | Horned King:wall, Antler Lord:thorn, Ram's Head:knock, Elk-Crowned:might
- Tooth Necklace | +crit15 +critx30 | Tooth-Stringer:crit, Ivory Reaver:brittle, Smile of Others:frail, Rattling Man:swift
- Stuffed Beast | sig add: sum1.2 bear n1 t16 | Hide-Collector:champ, Straw-Beast Lord:host, Moth-Eaten:hex, Sawdust King:horde
>> Leap | boot | act9 c25: burst2.7 r1.6 strong, stun.7
- Higher | sig +dmg50 +cd10 | Sky-Leaper:slay, Moon-Jumper:arc, Highfall:still, Hawk-Axe:far
- Crater | sig +r50; sig hit: slow30 t3 | Crater Lord:wide, Meteor Man:fire, Hole-Digger:pull, Earth-Kicker:splat
- Leapfrog | sig +n1; sig -cd15 | Bounding Axe:many, Grasshopper Lord:quick, Skip-Killer:echo, Skipping Axe:redmist
- Drop on Them | +v.stun35; sig hit: brittle4 | Drop-Hammer:stun, Anvil from Above:brittle, Pouncer:exec, Falling Bear:mire
`;
