export default `
# Guardian | shield | +dr8; every7: nova0 r1.8, taunt2.5
= bastion: per held x6: +dr5 +dmg10
= gate: +block3; if choke: +dr20 +thorns60
= iron: +arm120; if hold: +dmg40
= oath: flag swapsoul; flag nodie; +hp50
= shove: on hold: knock.8, stun.6; sig +dmg25
= rampart: flag intercept50; +hp40 +regen1.5
= standfast: if calm: +dmg60; on hurt cd3: shield1.5 t5 self
= hold: per held x8: +dmg14; sig +n1
> Bulwark | wall | +arm40 +block2 +hp15
>> Shield Slam | shieldb | act6 c25: hit2.6, stun1.3, taunt4
- Ricochet Slam | sig +n2 | Gatewarden:gate, Shieldbreaker:brittle, Bell Ringer:stun, Skipping Stone:leap
- Quaking Slam | sig +splash80; sig hit: slow35 t3 | Earthshaker:wide, Wallmaker:wall, Tremor Knight:knock, Field Marshal of Stone:mire
- Grudge Slam | per hurt x10: +dmg6; sig +dmg30 | Grudgekeeper:thorn, Paymaster:gold, Tallyman:years, Iron Judge:exec
- Heavy Price | sig +dmg110; on sig: hurt6 | Skullcracker:might, Widowshield:blood, Red Bulwark:leech, Last Hinge:brink
>> Hold the Line | castle | act17 c40: buff self t7 +dr30 +block3 +thorns80, nova0 r2.2, taunt5
- Set Spears | sig add: nova1.6 r2, bleed.4 t5 | Spearwall:thorn, Hedge of Iron:bleed, Pikemaster:pack, Breakwater Knight:bastion
- Rooted Stance | +regen1.6; if hold: +dr12 | Old Stone:regen, Unmoved Captain:undy, Mossback:vital, Deep Foundation:guard
- No Retreat | sig +t60; if hp<50: +dmg60 | Lasthold:twice, Doorkeeper:gate, Desperate Captain:dusk, Stubborn Saint:holy
- Answering Steel | on hurt 30%: hit1.2 | Steelreply:dodge, Counterwarden:swift, Riposte Marshal:crit, Echoing Wall:echo
>> Tower Stance | tower | act18 c35: shield6 t9 self, buff self t9 +dmg60 +area30
- Portcullis | sig add: nova1.2 r1.8, knock1.4 | Portcullis Knight:knock, Drawbridge:pull, Gatefall:stun, Iron Teeth:bleed
- Battlements | sig add: shield3 t7 all | Castellan:guard, Rampart Lord:rampart, Keepwright:keep, Curtain Wall:ward
- Siege Weight | base +splash70; sig +dmg25 | Siegebreaker:splat, Ram-Bearer:shove, Trebuchet Knight:still, Avalanche Guard:wide
- Hollow Tower | +dmg70 -arm60; sig +dmg60 | Leaning Tower:glass, Bone Citadel:ghost, Rookfall:dark, Empty Helm:lone
>> Shield Throw | shuriken | act5 c20: chain1.8 n4, taunt3
- Sharpened Rim | sig +dmg40; sig hit: bleed.5 t4 | Discmaster:leap, Rimcutter:bleed, Whirling Aegis:many, Saw-Edge:crit
- Returning Shield | sig -cd30 +gain12 | Boomerang Knight:quick, Everhand:free, Orbiting Wall:echo, Quoit Champion:swift
- Dazing Throw | sig hit: stun.7, blind30 t3 | Star-Seer Guard:blind, Headringer:stun, Thunder Disc:storm, Cymbal Knight:hush
- Shield of Light | sig kind:holy; sig add: heal.9 low | Sun Disc:holy, Daybreak Guard:dawn, Halo-Bearer:mend, Mirror Knight:pure
> Sentinel | eye | flag intercept30; +hp20 +ward25
>> Oathshield | link | act9 c25: shield4.3 t6 tank, buff tank t6 +dr15
- Sworn Brothers | sig +n1; sig add: shield2 t6 self | Oathbrother:bind, Blood Oath:oath, Pact Knight:pack, Twin Shield:twin
- Oath of Blades | sig add: buff all t6 +dmg18 | Swordsworn:war, Banner Oath:flag, Vowblade:bless, Edgekeeper:might
- Unbroken Vow | sig +dmg60 +t40 | Vowkeeper:undy, Lifelong Guard:years, Steadfast:standfast, Everwatch:regen
- Vow of Ash | on shield: burst1.1 fire r1.3 | Ashen Vow:fire, Kilnguard:splat, Smoke Sentinel:blind, Beacon Knight:haste
>> Rescue | hand | act7 c20 hurtally: heal3.1 low, shield2.4 t5 low, nova0 r3, taunt3
- Swift Rescue | sig -cd35 | Quickhand:quick, First Response:dawn, Runner of Mercy:haste, Saint of Doors:gate
- Wrathful Rescue | on allydown: buff self t12 +dmg80 +atk40; sig add: nova1.8 r2.2 | Avenger:blast, Furious Friend:might, Red Mercy:leech, Vengeant Shield:reap
- Field Dressing | sig +dmg50; sig add: hot.7 t6 low | Battle Surgeon:mend, Splintmaker:regen, Medic Captain:cleanse, Bone-Setter:raise
- Body Shield | flag swapsoul; +hp45 | Living Shield:oath, Martyr Knight:ghost, Second Skin:rampart, Sacrifice:brink
>> Retribution | gavel | act7 c25: hit3.4 strong, sunder20 t6; +v.boss20
- Eye for an Eye | +thorns90; sig +dmg25 | Lawbringer:thorn, Even Hand:pure, Balance Knight:bind, Hangman's Shield:exec
- Verdict | sig hit: mark25 t6 | Magistrate:mark, Bailiff:hush, High Judge:slay, Court Champion:crit
- Swift Justice | sig -cd40 -cost30 | Constable:quick, Circuit Judge:free, Beadle:swift, Marshal of Roads:far
- Blind Justice | sig +dmg90; -rng10; sig kind:holy | Blind Saint:holy, Scalebearer:still, Hooded Judge:open, White Gavel:dusk
>> Watchtower | lighthouse | act15 c30: zone.35 holy r2.2 t6, slow25 t2, mark10 t3; +rng25
- Lit Beacon | sig +r40; aura3: +rng12 | Beaconlord:wide, Lamp Knight:sight, Lighthouse:war, Signal Captain:rally
- Burning Watch | sig kind:fire +dmg40; sig hit: burn.4 t3 | Firewatch:fire, Kiln Sentry:oil, Coal Eye:frail, Watchfire:grow
- Cold Watch | sig kind:frost; sig hit: chill1 | Winter Sentry:frost, Snow-Eye:mire, Frost Lamp:root, Long Night:dusk
- Sleepless | +cdr25; on enter: gain4 | Sleepless Knight:storming, Red-Eyed Guard:blood, Vigil Keeper:keep, Nightstand:standfast
> Stoneheart | mountain | +hp45 +regen1
>> Boulder Fist | fist | act6 c25: hit2.4, knock1; flag hpdmg2
- Landslide | sig +splash90 +dmg20 | Landslider:wide, Scree Lord:splat, Hillbreaker:knock, Gravel King:many
- Fist of Clay | sig hit: slow40 t4, weak20 t4 | Clay Giant:mire, Potter's Son:mend, Mud Fist:soak, Riverbank Guard:regen
- Granite Knuckles | sig +dmg70; +arm30 | Granite Lord:plate, Flintfist:fire, Basalt Knight:iron, Anvil Hand:stun
- Falling Rock | sig +n1 +cd15; sig hit: stun.8 | Rockfall:rain, Cliff Lord:still, Boulderback:vital, Peak Guard:slay
>> Quake | rock | act12 c35: nova1.8 r2.8, slow30 t3, stun.6
- Aftershock | sig +echo40 | Aftershocker:echo, Faultline:wide, Rumbler:quick, Deep Drum:rally
- Fissure | sig add: zone.8 r1.6 t5, slow30 t2 | Chasm Knight:mire, Cracked Earth:frail, Ravine Lord:doom, Rift Guard:arc
- Magma Vein | sig kind:fire; sig hit: burn.6 t4 | Magma Heart:fire, Slag Lord:oil, Furnace Giant:vital, Vent Keeper:blast
- Stand on Stone | sig add: shield3.5 t8 self; if choke: +hp30 | Bedrock:wall, Keystone:gate, Cornerstone:bind, Pillar Knight:undy
>> Mountain's Patience | hourglass | act20 c30 hp<70: hot2.5 t8 self, buff self t8 +dr20 +dmg40
- Slow Anger | per hurt x12: +dmg8 | Slow-Angered:years, Patient Giant:still, Old Thunder:storm, Waking Hill:grow
- Snowcap | wither2: +slow20 +dull20; on hurt 20%: chill1 | Snowcap Lord:frost, Glacier Guard:mire, White Peak:regen, Icefall Knight:stun
- Deep Roots | sig +t60 +dmg30; +hrec25 | Rootstone:root, Oakheart Guard:thorn, Grove Giant:mend, Mosslord:venom
- Avalanche | on low: nova5 r3, knock2, stun1 | Avalanche Lord:twice, White Ruin:ghost, Tumbling Giant:brink, Snowbreaker:slay
>> Grow | gorilla | act16 c40: buff self t9 +hp60 +dmg50 +area40 +block2
- Bigger Still | sig +dmg40 +t30 | Colossus:vital, Hill Giant:wide, High Bastion:still, Heavy Tread:knock
- Trample Down | sig add: nova2.2 r2.2, stun.6 | Trampler:stun, Stampede Lord:swift, Heel of Stone:splat, Thunderfoot:storm
- Giant's Hunger | on kill: heal1.5 self; per kill x20: +hp2 +dmg2 | Devourer:grow, Glutton King:leech, Ogre Lord:reap, Ravenous Hill:blood
- Shoulder the Load | flag intercept35; sig add: shield2 t8 others | Load-Bearer:rampart, World-Holder:guard, Atlas Knight:bind, Kind Giant:ward
> Thornwall | thorn | +thorns70 +hp15
>> Barbed Shout | megaphone | act12 c25: nova.56 r2.6, taunt4; +thorns40
- Barbed Words | sig hit: bleed.45 t6 | Briar Lord:bleed, Hedge Knight:thorn, Red Tongue:leech, Cutting Voice:hush
- Cowing Shout | sig hit: weak30 t5 | Cower-Maker:fear, Roaring Shield:mire, Warden of Wolves:horde, Brow-Beater:frail
- Louder | sig +r50 -cd20 | Bellower:wide, Town Crier:quick, Horn of Thorns:rally, Echo Knight:echo
- Dare | sig +t60; per held x6: +thorns30 | Daredevil:dodge, Taunting Prince:hold, Challenge-Giver:lone, Gauntlet Lord:slay
>> Reprisal | saber | act7 c15: hit1.5, bleed.23 t4; on hurt 25%: hit1.4
- Snap Counter | on hurt 25%: cool1.2 | Snapjaw:swift, Whiplash Knight:quick, Flinchless:crit, Mousetrap:stun
- Measured Blow | sig +dmg60; sig hit: sunder20 t5 | Cold Reckoner:pure, Fencing Wall:open, Exact Hand:exec, Iron Reckoning:gold
- Red Reprisal | +leech12; sig +leech40 | Red Reaper Guard:leech, Bloodbriar:bleed, Wound-Drinker:blood, Scarlet Wall:regen
- Mirror Steel | flag thornsaoe; +thorns60 | Mirror Wall:thorn, Glass Knight:glass, Silver Hedge:holy, Lantern of Knives:many
>> Shrapnel | burst | act10 c25: nova1.4 r2, bleed.19 t5; on hurt cd2: nova.6 r1.6
- Iron Splinters | sig +dmg35; sig hit: sunder15 t5 | Splinterlord:splat, Nailstorm:wide, Burr Knight:thorn, Rustmaker:brittle
- Burning Splinters | sig kind:fire; sig hit: burn.5 t4 | Cinder Hedge:fire, Sparkwall:oil, Hot Iron:blast, Forge Wall:plate
- Chain Mail Burst | sig +echo30; +arm30 | Mailbreaker:echo, Loose Links:leap, Ringmail Saint:wall, Scatter Knight:knock
- Everything Sharp | base add: bleed.2 t3; +v.bleed25 | Caltrop King:mire, Razor Hedge:crit, Thistle Lord:venom, Needle Knight:swift
>> Blood Price | drop | act13 c30: hurt8, nova2.9 r2.2; per miss x9: +thorns20
- Paid in Full | sig +dmg60 | Debt Collector:exec, Full Measure:might, Pound of Flesh:blood, Last Coin:gold
- Shared Pain | sig hit: hex6 | Pain-Binder:hex, Effigy Knight:doom, Doll-Keeper:dark, Common Wound:bind
- Quickened Blood | on low: buff self t10 +atk80 +dmg40; +regen1 | Quickblood:swift, Fever Knight:fire, Heartpump:regen, Second-Winder:twice
- Martyr's Thorns | on down: nova6 r3; flag nodie | Thorn Martyr:ghost, Briar Saint:holy, Crown of Thorns:undy, Grave Hedge:root
`;
