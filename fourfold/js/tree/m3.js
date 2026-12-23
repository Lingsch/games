export default `
# Arcanist | crystalball | +res25 +pen15
= paradox: on sig 35%: reset; sig +dmg20
= singularity: sig hit: pull1.4, slow35 t3; +area30
= overmind: per cast x15: +arcane5; +cdr12
= familiar: every14: sum mote n2 t14; +sum45
= timelock: sig hit: rewind2.5; +v.slow30
= focus: flag stillness; +pen25 +dmg20
= borrowed: flag firstfree; on wave: reset, gain60
= flurry3: on nth3: multi.7 n4; +atk20
= mirrors: every13: sum clone n1 t11; if sum: +dmg25
> Timekeeper | hourglass | +cdr12
>> Rewind | uturn | act8 c35: multi2 n3 front, rewind3
- Further Back | sig hit: rewind2; sig +dmg15 | Back-Turner:timelock, Yesterday Mage:years, Undoer:doom, Second Chances:raise
- Everyone Back | sig +n3 | Line-Restarter:many, Milestone Mage:mire, Recess Bell:hush, Whole Parade:wide
- Sore Feet | sig +dmg50; sig hit: weak25 t6 | Foot-Wearier:frail, Long Way Round:root, Old Man's Errand:might, Forgotten Hour:prey
- Loop | sig +echo40 | Loop-Maker:echo, Repeating Mage:paradox, Broken Record:storming, Round and Round:quick
>> Slow Time | clock | act13 c35: zone.63 r2.2 t6, slow45 t1.5, weak20 t2
- Slower Still | sig +t40; +v.slow25 | Time-Thickener:mire, Honey Clock:timelock, Statue Hour:root, Dripping Minute:doom
- Wider Hour | sig +r45 | Hour-Widener:wide, Town Clock:sight, Sleepy Valley:fear, Whole Afternoon:dusk
- Fast for Us | sig add: buff all t6 +atk22 +cdr12 | Time-Lender:haste, Quick Side:swift, Early Riser Mage:dawn, Borrowed Minutes:bless
- Time Decay | sig +dmg80; sig hit: sunder12 t4 | Rust-Bringer Mage:brittle, Crumbled Wall:pure, Dust and Clocks:dark, Final Hour:exec
>> Haste | wind | act9 c30: buff all t6 +atk25 +cdr15
- Hurry | sig +dmg35 | Hurry-Caller:haste, Late Hour:storming, Boiling Clock:blood, Winged Shoes:rally
- Long Haste | sig +t60 | Haste-Keeper:years, Tireless Clock:regen, Second Lap:echo, Steady Runner:guard
- Sharp Minutes | sig add: buff all t6 +crit15 +dmg10 | Minute-Sharpener:war, Watchmaker:crit, Split Second:open, Tick-Tock Saint:holy
- Selfish Hour | sig add: buff self t6 +dmg50 +atk30 | Hour-Hoarder:lone, Me First:quick, My Own Time:free, Closed Door Mage:glass
>> Time Stop | hourglass | act17 c55: nova1.5 r3.4, stun2.2, silence3
- Longer Stop | sig +t45 | Stop-Holder:stun, Caught Mid-Step:prey, Painted Clock:still, Breathless Mage:timelock
- Stop and Strike | sig +dmg90 | Stop-Striker:might, Ten Blows in None:flurry3, Fair Warning:exec, Unseen Hand Mage:crit
- Stop More Often | sig -cd35 -cost25 | Stop-Repeater:quick, Stutter Clock:storming, Blink Mage:free, Stutter in Time:paradox
- Private Moment | sig add: heal2 all, cool2 | Moment-Giver:mend, Stolen Rest:regen, Quiet Room:cleanse, Caught Breath:ward
> Starcaller | star | +rng10 +crit8
>> Arcane Barrage | sparkle | act5 c25: multi1.4 n5
- More Missiles | sig +n3 | Barrage-Caller:many, Purple Rain Mage:rain, Constellation:leap, Star-Counter Mage:gold
- Harder Missiles | sig +dmg45 | Missile-Hardener:might, Nail-Star:brittle, Comet Fists:stun, Heavy Light:slay
- Building Barrage | per cast x12: +arcane6 | Barrage-Builder:overmind, Rising Scale:storming, Snowballing Star:grow, One Then Ten:swift
- Clever Missiles | sig +crit30; +v.low25 | Clever-Caster:exec, Thinking Star:pure, Found You Mage:mark, Sharp Eyes in the Sky:open
>> Moonbeam | moon | act10 c32: zone1.3 r1.6 t6, silence1; +rng8
- Fuller Moon | sig +dmg45 +r15 | Moon-Fuller:might, Harvest Night:reap, Wolf's Lamp:pack, Silver Coin Mage:gold
- Moon and Tide | sig hit: soak4, pull.4 | Tide-Mooner:soak, Night Swimmer:pull, Salt Moon:mire, Harbor Light:keep
- Healing Moon | sig add: hot.7 t6 all | Moon-Healer:mend, Milk and Stars:regen, Cradle Light:ward, Night Healer Mage:cleanse
- Dark of the Moon | sig kind:shadow; sig hit: blight.45 t5 | New-Mooner:dark, Moon-Eclipser:dusk, Hidden Face:blind, Owl Hour:fear
>> Falling Star | meteor | act13 c45: burst3.7 r1.7 strong, knock.6, mark15 t6
- Bigger Star | sig +dmg45 +r20 | Star-Feller:slay, Crater Wish:splat, Sky's Anvil Mage:still, Loud Landing:stun
- Star Shower | sig +n2 -dmg25 | Star-Showerer:many, August Night:rain, Wishes for All:bless, Meadow of Light:wide
- Burning Star | sig kind:fire; sig hit: burn.6 t5 | Star-Burner:fire, Red Tail:oil, Coal from Heaven:blast, Hot Wish:fuse
- Sharp Star | sig hit: sunder20 t6, bleed.4 t5 | Star-Sharpener:brittle, Five Points:bleed, Glass Comet:glass, Needle of Night:pure
>> Constellation Map | globe | act11 c35: mark25 t8, multi1.1 n6; aura3.2: +crit8 +rng10
- The Hunter | sig +dmg60; +v.mark25 | Hunter's Star:prey, Belt of Three:far, Bow of Stars:sight, Winter Stars:frost
- The Crown | sig add: buff all t8 +dmg18 | Crown of Stars:war, Seven Kings Mage:flag, North Throne:guard, Queen of Night:holy
- The Scales | sig hit: weak25 t6, sunder12 t6 | Star-Weigher:frail, Balance of Night:bind, Fair Measure:pure, Cold Judge:exec
- The Twins | sig +echo35; sig +n2 | Twin-Stars:twin, Two Wanderers:mirrors, Double Orbit:many, Hand in Hand Above:mimic
> Gravity Mage | orb | +area18; +v.slow12
>> Gravity Well | spiral | act12 c38: zone.92 r2 t5, pull.6, slow30 t2
- Deeper Well | sig +dmg50; sig hit: pull.4 | Well-Deepener:singularity, Plug-Puller:pull, Falling Room:might, Dropped Anchor:still
- Wider Well | sig +r45 | Well-Widener:wide, Bowl of the World:sight, Marble Mage:leap, Whirl of Plates:splat
- Crushing Well | sig hit: sunder15 t5, brittle3 | Well-Crusher:brittle, Heavy Hour:mire, Pressed Flower:pure, Diver's Ear:hush
- Collapse | sig add: burst2.6 r2, stun.6 | Well-Collapser:blast, Star's End:exec, Folding House:stun, Swallowed Bell:bomb
>> Crushing Weight | anvil | act5 c28: hit4 strong, slow40 t4, weak20 t5; +v.big25
- Heavier Weight | sig +dmg55 | Weight-Bringer:might, Elephant Dream:slay, Pocket Mountain:vital, Lead Sky:still
- Pinned to Earth | +v.fly50; sig hit: root1.4 | Wing-Clipper Mage:root, Kite in a Tree:prey, Down You Come:mark, Dropped Bird:exec
- Shared Weight | sig +n2 | Weight-Sharer:many, Heavy Blanket:mire, Paving Stone:leap, Collective Sigh:frail
- Lighter Friends | aura3: +atk12 +dodge8; sig +dmg20 | Friend-Lightener:haste, Feather Pocket:dodge, Moon-Walker:swift, Weightless Mage:rally
>> Repulse | wave | act8 c26: nova1.5 r2.4, knock1.8
- Harder Push | sig +dmg45; sig hit: knock.8 | Push-Hardener:knock, Door Without Handle:splat, Bouncer of Worlds:might, Outward Mage:wide
- Ring of Force | sig add: shield2.4 t6 self; +hp25 | Force-Ringer:aegis, Bubble Mage:ward, Personal Space:wall, Soft Wall:undy
- Bounce | sig hit: stun.7; +v.stun20 | Force-Bouncer:stun, Bounding Star:echo, Wall and Back:leap, Trampoline Saint:open
- Push and Pull | sig add: nova1 r3.4, pull1.4 | Push-and-Puller:singularity, Tide of Force:mire, Changed My Mind:paradox, Accordion Mage:storming
>> Black Hole | eclipse | act21 c70: zone2 r2.2 t5, pull.9, silence1
- Hungrier Hole | sig +dmg60 | Hole-Feeder:might, Bottomless Mage:grow, Light-Eater:dark, Zero of Stars:doom
- Two Holes | sig +n1 -dmg20 | Hole-Doubler:many, Seal of Night:twin, Moth-Eaten Sky:storming, Nostrils of God:leech
- Longer Hole | sig +t60 | Hole-Lengthener:years, Slow Swallow:singularity, Endless Drop:mire, Dark Tide Mage:dusk
- White Hole | sig add: nova3 r3, knock1.5 | White-Holer:knock, Spat-Out Star:blast, Newborn Light:dawn, Great Gust:splat
> Conjurer | wand | +sum25 +res10
>> Arcane Familiar | cat | act13 c30: sum mote n2 t15
- More Familiars | sig +n2 | Familiar-Gatherer:horde, Full Lap Mage:many, Desk of Eyes:host, Whiskers and Stars:breed
- Bigger Familiar | sig +dmg70 | Familiar-Feeder:champ, Only Friend:might, Talking Lamp:mimic, Well-Read Cat:overmind
- Helpful Familiar | aura3: +cdr10 +res20 | Familiar's Friend:rally, Potion-Carrier:mend, Page-Turner:haste, Shoulder Owl:sight
- Angry Familiar | on sdeath: burst1.8 r1.4; sig add: buff summons t10 +atk50 | Familiar-Teaser:blast, Hissing Star:fear, Nine Lives Mage:twice, Knocked-Over Vase:bomb
>> Mirror Image | mirror | act12 c35: sum clone n2 t11; +dodge8
- Third Mirror | sig +n1 | Third-Mirrorer:mirrors, Hall of Selves:horde, Hair's Breadth Mage:many, Choir of Me:echo
- True Mirror | sig +dmg70 | Mirror-Truer:champ, Silvered Glass:pure, Honest Twin:might, Fairer One:holy
- Broken Mirror | on sdeath: nova1.6 r1.8, blind40 t3 | Mirror-Dropper:blast, Seven Bad Years:doom, Splinter Mage:bleed, Cracked Smile:fear
- Swap Places | flag undying; on low: stealth3, sum clone n2 t8 | Place-Swapper:undy, Wrong One:dodge, Behind You Mage:open, Empty Robe:ghost
>> Summon Golem | golem | act17 c45: sum golem n1 t18
- Rune Golem | sig +dmg70 | Rune-Golemist:champ, Clay Mentor:guard, Written Giant:years, Forehead Word:hush
- Pair of Golems | sig +n1 | Golem-Pairer:horde, Gateposts:host, Left and Right Stone:many, Quarry Mage:gold
- Exploding Golem | on sdeath: burst4 r2, stun1 | Golem-Exploder:blast, Bad Workmanship:bomb, Rubble Rain:rain, Brief Giant:glass
- Living Tower | if sum: +dmg25 +dr10; sig +t50 | Tower-Waker:bind, House with Legs:vital, Slow Parade:familiar, Moving Castle:wall
>> Conjure Beam | beam | act6 c26: line2.4; +pen15
- Steady Beam | sig +dmg45 | Beam-Steadier:focus, Ruler of Light:pure, Long Exposure:still, Lens Mage:sight
- Splitting Beam | sig +n2 | Beam-Splitter:many, Prism Mage:prism, Rainbow Edge:wide, Fork of Light:leap
- Cutting Beam | sig hit: sunder16 t5, bleed.3 t4 | Beam-Cutter:brittle, Surgeon of Light:bleed, Glass Etcher:crit, Clean Slice:exec
- Borrowed Beam | sig -cost40 -cd15; on sig: rally6 all | Beam-Borrower:borrowed, Shared Lantern:rally, Free Light:free, Window Mage:bless
`;
