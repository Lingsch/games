export default `
# Ranger | bow | +rng8; per far x6: +dmg4
= hawkeye: +rng30 +crit15; per far x8: +critx10
= volley: base +n2 -dmg15; sig +n2
= beastlord: +sum60; if sum: +atk25 +dmg15
= trapper: every8: trap2.2 r1.1 n1, root1
= skyhunt: +v.fly70; on hit 15% cd1: chain.8 storm n3
= piercing: base +pierce3; +pen20
= stalk: +v.slow35; base add: slow20 t2
= vanish2: on kill cd4: stealth2.5; if stealth: +dmg60
= wild: if sum: +hp50 +atk35 +leech10
= gore4: +v.bleed35; base add: bleed.2 t4
= charm4: sig hit: charm2; +pot25
= tempo2: per cast x14: +atk5; +crit8
= zonefr: sig add: zone.7 frost r1.7 t5, chill1
= camp: if calm: +dmg45 +rng15; +regen1
> Marksman | crosshair | +rng12 +crit6 -atk8
>> Aimed Shot | crosshair | act7 c3: hit4.2 strong
- Steady Breath | sig +dmg50; if calm: +crit15 | Steady-Breather:camp, Still Arrow:still, Between Heartbeats:crit, Cold Barrel:frost
- Weak Spot | sig +crit35; sig hit: brittle4 | Weak-Spotter:brittle, Joint-Finder:pure, Eye-Threader:blind, Nut-Cracker:slay
- Through and Through | sig +pierce3 | Through-Shooter:piercing, Row-Shooter:leap, Needle's Eye:sight, Kebab Lord:bleed
- Double Tap | sig +echo45 | Double-Tapper:echo, One-More:free, Second Opinion:many, Left Barrel:twin
>> Longshot | arrow | act9 c3: hit3.3 far, stun.8; +rng20
- Horizon | +rng25; per far x9: +dmg4 | Horizon-Shooter:sight, Mile-Counter:far, Thin Blue Line:hawkeye, Edge of the Map:gold
- Lobbed Shot | sig +splash90 | Lob-Shooter:splat, Church-Roof Archer:wide, Moon-Arc:arc, Falling Quiver:rain
- Warning Shot | on wave: buff all t12 +dmg18; sig hit: fear1.2 | Warning-Giver:fear, Across-the-Bow:dawn, Polite Archer:bless, First Arrow:war
- Heavy Bolt | sig +dmg45; sig hit: knock1.6 | Heavy-Bolter:knock, Oak-Limbed:might, Castle-Arrow:slay, Wagon Bow:stun
>> Headhunter's Eye | eye | act12 c4: buff self t8 +crit35 +critx40; +v.high25
- Clear Sight | sig +t30; +pen15 | Clear-Sighted:hawkeye, Glass Nerves:glass, Sun-Squinter:holy, Far Blue:pure
- Kill Shot | on crit 20%: execute8; +v.low35 | Kill-Shooter:exec, Last Look:dark, Closing Eye:reap, Period:hush
- Calling Shots | sig add: buff others t8 +crit18 | Shot-Caller:war, Over-There:mark, Spotter:mimic, Finger to Wind:haste
- Open Eye | flag noresist; sig +dmg20 | Third-Eyed:open, Dream Archer:arc, Blind-Shooter:prism, Forehead Saint:fuse
>> Quiet Hunter | moon | act8 c3: hit2.3 weak, execute12; on kill: gain1, cool1
- Clean Kill | sig +dmg40; +v.low30 | Clean-Killer:exec, No-Waste:reap, One Arrow:open, Swift Mercy:swift
- Hide and Horn | on kill: gold1; +gold20 | Hide-Seller:gold, Antler-Trader:grow, Winter Larder:keep, Tanner's Son:years
- Follow the Blood | sig hit: bleed.6 t6; +v.bleed25 | Blood-Follower:bleed, Blood Trail:prey, Snow-Tracker:stalk, Long Pursuit:mark
- Night Hunt | on wave: stealth8; if stealth: +dmg60 | Night-Hunter:dusk, Owl-Friend:vanish2, Lantern-Out:blind, Moon-Bow:lone
> Beast Tamer | paw | +sum25
>> Call the Wolf | wolf | act12 c3: sum wolf n1 t16; if sum: +atk12
- Pack Leader | sig +n1 | Pack-Leader:horde, Gray Family:pack, Howl-Answerer:breed, Winter Pack:host
- Dire Wolf | sig +dmg80 +t30 | Dire-Friend:champ, Old Fang:beastlord, Moon-Eater:might, Black Collar:lone
- Hamstring | sig add: buff summons t10 +dmg25; base add: slow25 t2 | Hamstringer:stalk, Heel-Biter:root, Deer-Runner:mire, Circle-Closer:bleed
- Bark and Bite | sig add: nova0 r3, fear.9 | Bark-and-Bite:fear, Gate Dog's Master:guard, Good Boy:regen, Night-Barker:hush
>> Falconer | eagle | act10 c3: sum hawk n1 t16, hit1.6 strong
- Two Hawks | sig +n1 | Twin-Hawker:many, Sky-Family:horde, Feather Court:beastlord, Mews-Keeper:host
- Eye-Pecker | sig hit: blind50 t4 | Eye-Pecker's Friend:blind, Face-Scratcher:frail, Hood-Lifter:mark, Clasp-Thief:gold
- Messenger | aura3: +rng12 +cdr8 | Message-Sender:rally, Messenger Hawk:mimic, High Road:sight, News-Bringer:haste
- Storm Eagle | sig kind:storm; sig hit: shock4 | Storm-Falconer:storm, Thunder-Glove:skyhunt, Cloud-Hawker:leap, Wing and Bolt:fuse
>> Bear Friend | bear | act16 c4: sum bear n1 t18
- Mother Bear | sig +dmg60; sig add: buff summons t12 +dmg25 | Mother-Bear's Son:champ, Cub-Carrier:horde, Big Brown:beastlord, Cave-Sharer:host
- Honey | sig add: heal2.5 all; +regen.8 | Honey-Bringer:mend, Bee-Thief:venom, Sweet Paw:regen, Hive-Climber:gold
- Sleeping Bear | on low: sum1.4 bear n1 t12; +hp25 | Bear-Waker:undy, Winter-Sleeper:frost, Long Yawn:twice, Spring Hunger:dawn
- Back to Back | if sum: +dmg35 +dr15 | Back-to-Back:bind, Bear-Leaner:guard, Two-Shadow:twin, Fur Coat:vital
>> Pack Tactics | paw | act9 c3: sum hound n1 t14, buff summons t8 +dmg40 +atk30, hit1.5, mark15 t5
- Sic | sig +dmg40; +v.mark25 | Sic-Caller:mark, Pointer:exec, Whistle-Lord:quick, Finger-Snapper:prey
- Wild Family | on kill 20%: sum wolf n1 t10 | Wild-Family:breed, Orphan-Taker:horde, Den-Builder:keep, Strays' King:pack
- Boar and Hound | every14: sum boar n1 t12 | Boar-and-Hound:beastlord, Truffle Knight:gold, Mud-Path:mire, Two-Leash:champ
- One of the Pack | if sum: +hp40 +atk30; sig +t30 | One-of-the-Pack:wild, Raised by Wolves:swift, Four-Footed:leech, Tooth-Bow:gore4
> Volleyist | rain | base +n1; -dmg5
>> Volley | arrow | act6 c3: multi1 n6
- Fuller Quiver | sig +n3 | Full-Quivered:volley, Arrow-Merchant:gold, Sky-Darkener:rain, Bottomless Bag:free
- Heavy Volley | sig +dmg40; sig hit: stun.25 | Heavy Volleyer:stun, Iron Flock:might, Hail-Bow:frost, Drum-Skin:splat
- Fire Arrows | sig kind:fire; sig hit: burn.35 t4 | Fire-Archer:fire, Roof-Lighter:oil, Comet-Quiver:blast, Bonfire Night:dawn
- Staggered Ranks | sig +echo40 | Rank-and-File:echo, Never-Empty:storming, Rolling Volley:quick, Three-Row Archer:many
>> Arrow Rain | rain | act11 c4: rain.82 n10 r2.2, slow20 t2
- Downpour | sig +n4 | Down-Pourer:rain, Gutter-Filler:soak, Roof-Breaker:splat, Monsoon Bow:storm
- Pinning Rain | sig hit: root.9 | Pin-Rainer:root, Field of Quills:stalk, Porcupine Sky:thorn, Needle-Weather:mire
- Poison Rain | sig kind:poison; sig hit: poison.12 n1 | Green Rain:venom, Sick Cloud:hex, Bad Harvest:frail, Mushroom Weather:charm4
- Narrow Storm | sig -r30 +dmg60 | Storm's-Eye:might, Plug-Hole:pull, One Dark Cloud:dark, Focused Sky:slay
>> Rapid Fire | wing | act9 c3: hit.6 n7; +atk8
- No Pause | sig +dmg25 -cd25 | No-Pause:quick, Blistered Thumb:blood, String-Burner:fire, Wind-Up Archer:tempo2
- Walking Fire | sig +n2 | Walking-Fire:leap, Door-to-Door Archer:many, Steady Stream:soak, Sweeper-Up:wide
- Stitching | sig hit: bleed.12 t4 | Stitcher:bleed, Hem-Sewer:root, Needle-Shot:brittle, Red Thread:hex
- Hot String | per cast x12: +atk5; sig +gain1 | Hot-String:storming, Hummingbird Bow:swift, Bee-Line:twin, Humming Wood:rally
>> Split Arrow | trident | act6 c3: line1.8 n3
- Forked Shot | sig +n2 | Fork-Shooter:many, Branch-Bow:volley, River Delta:wide, Family Tree:leap
- Ghost Arrows | sig kind:arcane; flag noresist | Ghost-Archer:arc, Through-Walls:pure, Pale Quiver:dark, Thin Air:sight
- Knife in the Fletching | sig hit: bleed.35 t4, sunder10 t4 | Fletch-Knife:brittle, Feather-Cutter:bleed, Goose-Quill:prey, Sharp Letter:hush
- Push Back | sig hit: knock1 | Push-Backer:knock, Wind-Fence:mire, Sweeping Bow:splat, Stay-There:stun
> Warden | leaf | +hp20 +ward20; base add: slow15 t2
>> Snare | jaws | act8 c2: trap2.3 r1.1 n1, root1.8
- More Snares | sig +n1 | Snare-Sower:trapper, Trap-Line:many, Rabbit King:gold, Path-Knower:quick
- Toothed Snare | sig +dmg70; sig hit: bleed.5 t5 | Bear-Trapper:bleed, Iron Jaw:slay, Rust-Tooth:brittle, Leg-Breaker:stun
- Net and Bell | sig hit: silence4, weak25 t5 | Net-and-Bell:hush, Fisher-Warden:pull, Cobweb Lord:mire, Little Warning:mark
- Pit | sig +r50; sig hit: slow40 t4 | Pit-Digger:wide, False Floor:frail, Stake-Pitter:exec, Well-Hider:dark
>> Frost Arrow | snow | act6 c3: burst1.6 frost r1.3, chill2
- Bitter Cold | sig hit: chill2; +v.slow20 | Deep-Cold Archer:frost, Lake-Watcher:soak, White Breath:stalk, Blue Finger:mire
- Shattering | +v.freeze60; sig +dmg25 | Shatter-Shot:brittle, Icicle-Dropper:exec, Pane-Breaker:splat, Snowbound Shot:fuse
- Freezing Fog | sig add: zone.3 frost r1.5 t5, chill1 | Fog-Archer:blind, Winter Meadow:zonefr, Cold Morning:dawn, Slow River:years
- North Wind | sig hit: knock.8; sig +r30 | North-Winder:knock, Shutter-Banger:wide, Coat-Taker:hush, Long Sleigh:far
>> Nature's Mend | sprout | act8 c2: heal2.3 low, hot.53 t5 low
- Green Hands | sig +dmg50 | Green-Handed:mend, Poultice Archer:cleanse, Moss Bandage:regen, Willow-Warden:guard
- Hunter's Meal | sig add: buff low t8 +dmg25 | Meal-Sharer:bless, Stew-Pot Lord:war, Bread and Bow:rally, Full Belly:vital
- Thorn Coat | sig add: buff low t8 +thorns90 | Thorn-Coat:thorn, Bramble Bow:root, Rose-Warden:bleed, Holly King:bind
- Two for the Road | sig +n1 -cd15 | Road-Mender:quick, Pair of Waterskins:soak, Walking Orchard:years, Milestone:keep
>> Watch the Road | lighthouse | act14 c3: banner t9 r3 +rng15 +crit10, sum hawk n1 t9
- Watch Fire | sig add: banner t9 r3 +dmg18 | Watch-Firer:flag, Smoke-Signaller:haste, Hilltop Lord:sight, Ash Ring:fire
- Hidden Camp | sig add: stealth3; if calm: +regen2 | Hidden-Camper:camp, Leaf-Sleeper:vanish2, Quiet Cauldron:rally, Bush with Eyes:dodge
- Border Law | wither3: +slow20 +frail10 | Border-Lawman:stalk, Fence-Rider:guard, Toll-Bow:gold, No-Further:knock
- Old Paths | sig +t50; +cdr15 | Old-Pather:years, Stone-Stacker:trapper, Map-Skin:far, Grandfather Bow:dusk
`;
