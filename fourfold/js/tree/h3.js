export default `
# Occultist | eye | base add: blight.12 t4
= soulfeast: on kill: heal1 all, gain8; +shadow20
= pact: flag bloodcast; +dmg40 +heal30
= thirdeye: +rng25; base add: hex3
= entropy: flag lastdot; +pot35
= cursebearer: per hex x10: +dmg8 +heal5; base add: hex2
= graveward: sig add: shield2 t7 all; +shp30
= ritual: per cast x12: +shadow5 +heal3
= charmo: sig hit: charm2.5; +shadow25
= bargain: on allydown: reset, buff self t12 +dmg60; +dmg20
> Soul Drinker | lips | flag dmgheal20; +leech5
>> Drain Life | drop | act5 c20: hit2.2 shadow, heal1.4 low
- Deeper Drain | sig +dmg50 | Drain-Deepener:might, Dry Well:soulfeast, Straw in the Heart:leech, Long Swallow:vital
- Drain Many | sig +n2 | Many-Drainer:many, Mosquito Saint:leap, Trough:wide, Every Last Drop:storming
- Drain Strength | sig hit: weak30 t5; sig add: buff low t6 +dmg20 | Strength-Drainer:frail, Borrowed Muscle:war, Fair Exchange:bless, Limp Banner:mire
- Overflow | flag overheal; sig +dmg20 | Over-Flower:aegis, Brimming Cup:graveward, Red Bubble:ward, Fat Vein:regen
>> Soul Siphon | ghost | act10 c30: multi1.1 shadow n5, heal.86 all
- Wider Siphon | sig +n3 | Siphon-Widener:many, Net of Souls:pull, Choir of Sighs:hush, Crowd-Thinner:wide
- Stronger Siphon | sig +dmg45 | Siphon-Strengthener:might, Hungry Church:soulfeast, Black Bellows:years, Tallow Lamp:fire
- Siphon Soul | on kill: grow x60 +shadow1 +heal1 | Soul-Collector:grow, Shelf of Souls:keep, Labelled Bottles:gold, Full Cellar:bind
- Siphon Speed | sig hit: slow30 t4; sig add: buff all t5 +atk18 | Speed-Siphoner:haste, Stolen Hours:mire, Quick at Your Cost:swift, Late for Death:quick
>> Pact in Blood | knife | act11 c10: hurt8, buff all t8 +dmg25 +leech6; +hp20
- Cut the Palm | sig add: hurt6; sig +dmg60 | Palm-Cutter:pact, Red Ink Occultist:blood, Long Contract:years, Oath of Iron:guard
- Everyone Signs | sig add: buff all t8 +atk15 | All-Signer:war, Witnessed Thrice:rally, Group Rate:pack, Dotted Line:mimic
- Fine Print Pact | if hp<50: +dmg50 +heal40 | Clause-Reader:brink, Hidden Fee:gold, Late Payment:doom, Small Letters:hex
- Pact of Return | flag nodie; on down: heal3 all | Return-Pacter:twice, Borrowed Grave:raise, Rain Check:undy, Revolving Tomb:ghost
>> Feast | fang | act13 c36: burst2.4 shadow r1.8, blight.5 t6, heal1.6 all
- Wider Feast | sig +r45 | Feast-Widener:wide, Long Benches:rally, Everyone Eats:mend, Second Feast:echo
- Richer Meat | sig +dmg50 | Meat-Enricher:might, Marrow-Drinker:brittle, Gravy Lord:oil, Fat of the Land:vital
- Leftovers | on kill 40%: heal1.2 low, gain6 | Leftover-Eater:reap, Hound at the Feast:champ, Cold Cuts:frost, Midnight Larder:soulfeast
- Never Enough | sig -cd30 | Never-Fuller:quick, Tapeworm:grow, Empty Plate:storming, Third Helping:free
> Hexer | mesh | +pen15; base add: hex2
>> Curse of Weakness | hand | act7 c22: multi.7 shadow n4, hex6, weak30 t6
- Weaker Still | sig hit: weak20 t6, sunder12 t6 | Weakness-Weaver:frail, Weak Knees:mire, Dropped Sword:brittle, Shaking Hand:blind
- Longer Curse | sig +t50; sig +dmg30 | Curse-Lengthener:years, Seventh Son:cursebearer, Family Curse:doom, Old Grudge:entropy
- Spreading Curse | sig hit: spread hex r2.4; sig +n1 | Curse-Spreader:hex, Bad Neighbourhood:leap, Handed-Down:many, Touch Wood:splat
- Kind Curse | sig add: buff all t6 +dr12 | Curse-Softener:guard, Backwards Blessing:bless, Good Witch:mend, Salt at the Door:graveward
>> Evil Eye | eye | act7 c26: hit2.4 shadow strong, mark25 t7, slow30 t5
- Sharper Eye | sig +dmg55; +v.mark20 | Eye-Sharpener:mark, Long Stare:still, Needle Pupil:pure, Unblinking:thirdeye
- Many Eyes | sig +n2 | Eye-Gatherer:many, Peacock Occultist:wide, Wall of Eyes:sight, Root Witch:gold
- Petrify | sig hit: stun1.4, brittle4 | Petrifier:stun, Stone Garden:brittle, Snake-Haired:fear, Statue Seller:root
- Eye That Follows | sig add: sum eye n1 t12 | Eye-Followed:thirdeye, Door-Viewer:hush, Portrait Occultist:mimic, Floating Lid:far
>> Voodoo Doll | yarn | act10 c30: hit1.1 shadow strong, hex7, doom3 t5
- More Pins | sig +dmg45; sig hit: bleed.5 t5 | Pin-Sticker:bleed, Needle Witch:crit, Tailor of Woe:prey, Hundred Needles:storming
- Two Dolls | sig +n1 | Doll-Maker:many, Matched Pair:twin, Shelf of Dolls:host, Sewn Together:bind
- Burn the Doll | sig hit: burn.7 shadow t5 | Doll-Burner:fire, Wax and Hair:oil, Hearth Witch:doom, Ash in a Locket:dark
- Doll of a Friend | sig add: shield2.4 t7 low, heal1.8 low | Friend-Doller:ward, Mended Eye:mend, Stuffed Saint:guard, Love Charm:bless
>> Jinx | cat | act6 c20: chain1.3 shadow n4, hex4, blind25 t3
- Bad Penny | sig +n3 | Penny-Jinxer:leap, Black Canopy:many, Bent Horseshoe:gold, Opened Indoors:rain
- Worse Luck | sig +dmg45; +v.hex20 | Luck-Worsener:cursebearer, Broken Shoelace:mire, Ill Waking:might, Spilt Salt:brittle
- Backfire | sig hit: silence2.5, sunder10 t5 | Back-Firer:hush, Jammed Lock:root, Sneezed Spell:knock, Own Foot:stun
- Friday | sig +echo40 | Friday-Born:echo, Thirteenth Guest:exec, Calendar Witch:dusk, Every Single Time:ritual
> Necromancer | crossbones | +sum30; on kill 20%: sum bones n1 t12
>> Raise Skeletons | crossbones | act12 c32: sum bones n2 t15
- More Bones | sig +n2 | Bone-Raiser:horde, Churchyard Emptier:many, Rattlebag:host, Loose Teeth:breed
- Bigger Bones | sig +dmg65 | Bone-Thickener:champ, Giant's Grave:might, Femur Lord:brittle, Horse and Rider:swift
- Useful Bones | on sdeath: heal1.2 all, shield.8 t5 low | Bone-Broth Witch:mend, Rib Cage:graveward, Splint-Maker:guard, Blood from a Stone:regen
- Bone Shrapnel | on sdeath: burst1.6 phys r1.4, bleed.3 t4 | Bone-Shatterer:blast, Splinter Grave:splat, Toe-Counter:bleed, Knucklebones:bomb
>> Haunt | ghost | act12 c32: sum wraith n1 t15, multi.7 shadow n3, slow25 t4
- More Ghosts | sig +n1 | Ghost-Gatherer:horde, Draughty House:many, Guest Room:host, Creaking Stair:fear
- Colder Ghosts | sig kind:frost; sig hit: chill2 | Ghost-Chiller:frost, Frost in Summer:mire, Frozen Handle:brittle, Snowed Grave:soak
- Friendly Ghosts | aura3: +dodge10 +dr6; if sum: +heal25 | Ghost-Befriender:guard, Ancestor's Throne:keep, Tidy Poltergeist:cleanse, Borrowed Voice Witch:mimic
- Vengeful Ghosts | sig +dmg60; if downs: +dmg40 | Ghost-Avenger:bargain, Unfinished Vengeance:raise, Named in the Will:prey, Red Lady:blood
>> Army of the Dead | skull | act20 c60: sum bones n5 t14, buff summons t10 +dmg20
- Bigger Army | sig +n3 | Army-Raiser:horde, Whole Battlefield:many, Forgotten War:host, Mud and Bone:mire
- Armoured Dead | sig +dmg55 | Armour-Raiser:champ, Rust Regiment:plate, Last Legion:might, Shield-Wall of Dead:wall
- Marching Dead | sig add: buff summons t12 +atk60 | Dead-Hastener:swift, Drum of Skin:haste, Never Tired:storming, Fast Funeral:quick
- Dead Remember | on kill: cool.6; sig -cd20 | Dead-Rememberer:reap, Roll-Caller Witch:grow, Names in the Dirt:keep, Medals and Moss:years
>> Bone Shield | torso | act10 c26: shield2 t8 all, buff all t8 +thorns40; +arm20
- Thicker Bones | sig +dmg50 | Bone-Shielder:graveward, Ivory Wall:guard, Elephant Yard:vital, Skull Helmet:plate
- Sharp Bones | sig add: buff all t8 +thorns90 | Bone-Sharpener:thorn, Fish-Bone Witch:bleed, Antler Shield:knock, Tooth Fence:root
- Bursting Bones | on shield 50% cd.5: burst1.2 shadow r1.4 near | Shield-Splinterer:blast, Loud Knuckles:stun, Spare Ribs:splat, Cracked Crown:brittle
- Whole Skeleton | sig +n1; sig add: heal1.4 all | Bone-Whole Saint:mend, Hip and Thigh:bind, Spine of Iron:wall, Head to Toe:undy
> Voidcaller | spiral | +shadow25 +area15 -heal10
>> Shadow Bolt | orb | act4 c16: hit2.7 shadow, blight.28 t4
- Darker Bolt | sig +dmg50 | Bolt-Darkener:might, Ink Bolt:pure, No Moon Witch:dusk, Velvet Hammer:stun
- Bouncing Bolt | sig +chain2 | Bolt-Bouncer:leap, Black Tar:echo, Corner Shadow:splat, Bat in a Room:storming
- Burning Shadow | sig hit: burn.4 shadow t4 | Shadow-Burner:fire, Black Candle:doom, Negative Sun:blind, Coal Heart:entropy
- Twin Bolts | sig +n1 | Twin-Bolter:twin, Two Black Dogs:many, Double Midnight:dark, Left-Hand Path:open
>> Void Rift | portal | act13 c38: zone1 shadow r1.9 t6, pull.5, weak20 t2
- Wider Rift | sig +r45 | Rift-Widener:wide, Torn Veil:sight, Missing Page:hush, Stitchless:splat
- Deeper Rift | sig +dmg50; sig hit: sunder14 t4 | Rift-Deepener:might, No Bottom:brittle, Cold Below:frost, Fallen Upward:knock
- Things from the Rift | sig add: sum eye n2 t12 | Rift-Opener:horde, Visitors:host, Ill-Omened Bird:breed, What Came Through:champ
- Closing Rift | sig add: burst2.8 shadow r2 | Rift-Closer:blast, Slammed Dark:stun, Last One Out:exec, Zipped Sky:pull
>> Whispers of Madness | brain | act10 c32: multi.8 shadow n4, charm2.2, silence2
- Louder Whispers | sig +n2 | Whisper-Louder:many, Crowded Head:wide, Voices in the Wall:leap, Everyone's Talking:storming
- Longer Madness | sig +t50 | Madness-Keeper:charmo, Padded Room:root, Slow Unravelling:entropy, Forty Years of Night:years
- Truer Whispers | sig +dmg50; sig hit: mark20 t6 | Truth-Whisperer:mark, Said Too Much:prey, Whole Truth:pure, Naked Fact:brittle
- Shared Madness | sig hit: hex6, spread all r2 | Madness-Sharer:hex, Catching Laugh:fear, Same Dream:mimic, Folded Mind:cursebearer
>> Eclipse | eclipse | act16 c48: nova2.6 shadow r3.2, blind50 t5, buff all t7 +leech8
- Total Eclipse | sig +dmg55 | Totality:might, Noon at Midnight:dusk, Swallowed Sun:doom, Dark Star Witch:slay
- Long Eclipse | sig +t50; sig +r25 | Eclipse-Lengthener:wide, Frightened Birds:fear, Cold Noon:frost, Slow Shadow Witch:mire
- Red Eclipse | sig hit: bleed.6 t6; sig add: heal1.4 all | Red-Eclipsed:bleed, Butcher's Moon:leech, Rust Sun:brittle, Copper Sky:storm
- Ring of Light | sig kind:holy; sig add: shield2 t7 all | Light-Ringed:holy, Diamond Edge:crit, Wedding of Sky:bind, Hope at the Rim:brink
`;
