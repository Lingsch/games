export default `
# Assassin | dagger | +critx40; on wave: stealth4
= vanish: on kill cd3: stealth2.5; +v.high40
= twinfang: flag twin65; +crit8
= nightfall: if stealth: +dmg90; on sig: stealth2
= throat: sig hit: silence4, bleed.6 t5; +v.silence30
= contract: +v.elite50 +v.boss35; on kill: gold2
= shadowkin: on crit 20% cd2: sum shade n1 t8; +sum30
= patience: if calm: +critx80 +crit15
= charm3: sig hit: charm3; +v.any25
= slowkiss: +pot60 +dur30; sig hit: poison.2 n2
= reach2: +rng35; base +pierce2
= feast2: on kill: heal1 self, stack t8 x6 +atk7
= edge2: if hp<45: +dmg60 +leech20; flag nohealing
= pain2: per hurt x12: +dmg7; +leech10
= oathb: flag swapsoul; flag nodie; +leech15
= zonebl: sig add: zone.9 r1.9 t5, bleed.2 t3
= deathmark: sig hit: mark30 t5; +v.mark25
> Shadowblade | hood | +crit6; on kill 40%: stealth2
>> Backstab | knife | act5 c3: hit3.2, bleed.3 t4; if stealth: +dmg40
- Twist the Knife | sig hit: bleed.4 t5; +v.bleed20 | Knife-Twister:bleed, Slow Goodbye:prey, Red Whisper:throat, Corkscrew:leech
- Between the Ribs | sig +crit35 +dmg15; +pen15 | Rib-Finder:crit, Lung-Taker:hush, Quiet Surgeon:pure, Soft Spot:brittle
- From the Rafters | sig +rng60; sig hit: stun.8 | Rafter-Hanger:stun, Chandelier Killer:splat, Ceiling Cat:far, Dropped Coin:gold
- Two in the Back | sig +n1 | Two-Knife Tale:twinfang, Double-Crosser:many, Seamstress:leap, Pair of Shadows:echo
>> Smoke Step | fog | act9 c3: stealth3, hit2 far, blind30 t3
- Thick Smoke | sig add: zone.3 r1.6 t5, blind35 t2, slow25 t2 | Thick-Smoker:blind, Chimney King:mire, Grey Lung:hush, Fog-Seller:gold
- Step Through | sig -cd35 | Through-Stepper:quick, Door-to-Door:nightfall, Hop-Skip Killer:swift, Elsewhere:sight
- Poisoned Smoke | sig hit: poison.22 n3; sig add: zone.3 poison r1.5 t4 | Green Smoke:venom, Smoke-Dreamer:charm3, Bad Air:frail, Coughing Death:doom
- Leave a Shadow | sig add: sum decoy n1 t6 | Shadow-Leaver:shadowkin, Empty Cloak:dodge, Empty Boots:undy, Two Places:twice
>> Night Terror | ghost | act10 c4: multi1.7 shadow n3, fear1.4
- Worse Dreams | sig hit: blight.5 t6 | Dream-Worsener:dark, Night Visitor:fear, Black Lullaby:hush, Cold Sweat:frost
- More Teeth | sig +dmg40; +v.fear40 | Tooth-Counter:prey, Closet Thing:exec, Smile in the Dark:crit, King of Nightmares:pull
- Contagious Fear | sig +n2; on kill: nova0 r2, fear.8 | Fear-Spreader:leap, Whisper Plague:hex, City of Fear:many, Screaming Hall:blast
- Night Without End | sig +t60; if late: +dmg35 | Endless Night:dusk, Moonless One:nightfall, Last Candle:brink, Sleep-Thief:rally
>> Shadow Clone | mask | act13 c4: sum clone n1 t12
- Better Clone | sig +dmg70 | Better Half:champ, Flattering Mirror:might, Perfect Copy:mimic, Original:lone
- Many Clones | sig +n2 -dmg30 | Many-Faced:horde, Hall of Mirrors:many, Crowd of One:breed, Family Resemblance:host
- Spiteful Clone | on sdeath: burst2 shadow r1.4 | Spiteful Echo:blast, Popping Shade:dark, Bad Reflection:hex, Last Laugh:bomb
- Trade Places | flag undying; on low: stealth4 | Place-Trader:undy, Swift Change:dodge, Not-There:ghost, Second Coat:vanish
> Bladestorm | shuriken | +atk18; base +n1
>> Fan of Knives | shuriken | act6 c3: nova1.1 r2.4
- More Knives | sig +dmg40 | Knife-Fan:might, Hidden Armoury:gold, Fistful of Edges:splat, Glinting Ring:holy
- Wide Fan | sig +r50 | Wide-Fanner:wide, Peacock of Knives:blind, Open Hand:far, Starburst Killer:arc
- Poisoned Fan | sig hit: poison.2 n2 | Green Fan:venom, Nettle-Thrower:slowkiss, Hornet's Friend:prey, Wasp-Mother:breed
- Second Fan | sig +echo40 | Second-Fanner:echo, Again-and-Again:free, Revolving Knife:quick, Applause:storming
>> Blur | wind | act12 c3: buff self t6 +atk70 +dodge25
- Faster | sig +dmg35 | Fast-as-Sight:swift, Hummingbird:twinfang, Quick-Quick:quick, Last Seen:nightfall
- Longer | sig +t60 | Long Blur:years, Marathon Knife:regen, Second Breath:twice, Steady Hands:patience
- Sharper | sig add: buff self t6 +crit25 +critx30 | Sharp Blur:crit, Whetstone Heart:pure, Razor Wind:reach2, Hair-Splitter:exec
- Afterimage | on dodge: hit1.4; sig add: sum clone n1 t6 | After-Image:shadowkin, Trailing Coat:dodge, Slow Shadow:mire, Where He Was:bomb
>> Thousand Cuts | slash | act7 c4: hit.45 n8
- Each One Deeper | sig hit: sunder4 t5, bleed.08 t4 | Deeper Cut:brittle, Woodpecker:bleed, Drip-Drip:frail, Water on Stone:grow
- Two Thousand | sig +dmg35 | Two Thousand Cuts:might, Tailor of Meat:gold, Sewing Machine:storming, Never the Last:echo
- Cuts That Heal | sig +leech40 | Leech-Knife:leech, Razor Saint:mend, Red Bowl:vital, Thirsty Edge:blood
- Finishing Cut | sig hit: execute7; +v.low35 | Cut-Finisher:exec, Full Stop:hush, Last of Many:reap, Signature:deathmark
>> Ricochet | spiral | act6 c3: chain1.4 n5
- Trick Angles | sig +n3 | Trick-Angler:leap, Billiard Lord:many, Corner-Looker:far, Glass Alley:crit
- Harder Bounce | sig +dmg40; sig hit: stun.3 | Hard Bounce:stun, Skipping Knife:soak, Wall-Kisser:splat, Bank Shot:gold
- Sparks Fly | sig kind:storm; sig hit: shock4 | Spark-Skipper:storm, Copper Knife:fuse, Bright Bounce:blind, Kite-Killer:fire
- Bounce Back | on kill: chain1 n3; sig +gain1 | Bounce-Back:reap, Home Again:quick, Yo-Yo Man:free, Return to Sender:thorn
> Contract Killer | target | +v.boss25 +v.elite25; +gold10
>> Death Mark | target | act7 c3: hit1.7 strong, mark28 t7
- Bigger Contract | +v.big35; sig +dmg40 | Big-Game Knife:slay, Kingslayer:contract, Crown-Collector:gold, Titan's Tailor:pure
- Shared Contract | sig hit: hex6; aura3: +v.mark20 | Contract-Sharer:war, Guild Master:deathmark, Fine Print:bind, Court Killer:bless
- Open Contract | on kill: cool2; sig +n1 | Contract-Opener:reap, Name After Name:leap, Long List:storming, Bounty-Taker:many
- Final Notice | sig hit: doom3 t5 | Notice-Server:doom, Black Envelope:dark, Appointment-Keeper:exec, Grave Summons:hush
>> Poisoned Cup | flask | act8 c3: hit.85 strong, poison.35 n5, weak25 t6
- Slow Poison | sig +pot50; +dur20 | Slow Poisoner:slowkiss, Patient Cup:patience, Long Banquet:years, Quiet Butler:venom
- Poisoned Feast | sig hit: spread poison r2 | Feast-Ender:wide, Banquet's End:blast, Shared Bottle:hex, Punch-Bowl:leap
- Sweet Poison | sig hit: charm2.5 | Sweet-Poisoner:charm3, Sugar-Tongue:gold, Honeyed Cup:prey, Dessert Course:exec
- Bitter Poison | sig hit: sunder25 t6; +pen10 | Bitter Cup:brittle, Wormwood:frail, Black Dregs:doom, Antidote-Seller:cleanse
>> Garrote | knot | act6 c3: hit2.2 near, silence4, stun1.2, weak20 t4
- Tighter | sig +dmg50; sig +t30 | Tight-Lacer:throat, Bow-Tier:stun, Silver Wire:pure, Last Breath:exec
- Drag Away | sig hit: pull1.5, root1 | Drag-Away:pull, Alley-Mouth:nightfall, Behind the Arras:root, Red-Handed Killer:mire
- Gentle Hands | if stealth: +critx80; sig +dmg20 | Gentle-Handed:open, Breath-Taker:holy, Nursemaid:mend, Hush-Now:hush
- Bigger Necks | +v.big40 +v.boss15; sig +dmg25 | Ox-Strangler:slay, Bear-Hugger:vital, Bull-Rope:knock, Mountain's Collar:contract
>> Clean Getaway | boot | act12 c2: hit2.6 weak, execute12, stealth4, gold2
- No Witnesses | sig +n1; +v.low40 | No-Witness:exec, Door-Closer:reap, Quiet Alley:vanish, Lamp-Out:dark
- Fat Purse | sig hit: rob5; +gold25 | Fat-Pursed:gold, Silver Chalice:contract, Jewel-Thief:crit, Vault-Dreamer:keep
- Rooftop Run | sig add: buff self t5 +atk50 +dodge20 | Rooftop Runner:dodge, Chimney-Hopper:swift, Tile-Skipper:quick, Moon-Lit Exit:far
- Alibi | sig add: sum decoy n1 t8, shield2 t6 self | Alibi-Keeper:undy, Unwelcome Guest:ghost, Twin Brother:twice, Honest Face:guard
> Blood Dancer | drop | +leech8 +atk8
>> Crimson Waltz | rose | act8 c3: multi1 n4, bleed.4 t5
- Second Partner | sig +n2 | Partner-Swapper:many, Ballroom Killer:wide, Card Full:storming, Everyone's Turn:leap
- Closer | sig +dmg40; +v.bleed25 | Close-Dancer:prey, Cheek to Cheek:lone, Rose in Teeth:crit, Tango Knife:twinfang
- Slower | sig +dmg60 +cd20; sig hit: slow30 t3 | Slow Waltz:still, Mourning Dance:doom, Candle-Lit:holy, Long Goodnight:slowkiss
- Till Dawn | +regen1; sig +leech40 | Till-Dawn Dancer:regen, Sunrise Killer:dawn, Red Shoes:blood, Never Sits:undy
>> Vampiric Edge | bat | act9 c3: buff self t6 +leech25 +dmg25; +leech6
- Thirst | sig +dmg40; on kill: heal1 self | Thirsting One:leech, Wine-Taster:gold, Red Cup:feast2, Dry Mouth:edge2
- Shared Thirst | sig add: buff others t6 +leech12 | Thirst-Sharer:bind, Blood Family:war, Last Toast:bless, Lord's Table:mend
- Bat Swarm | sig add: sum swarm n2 t10 | Bat-Keeper:horde, Cave-Mouth:breed, Leather Wings:host, Dusk Flock:dusk
- Pale Skin | +hp30 +ward30; sig +t30 | Pale Prince:vital, Marble Killer:wall, Old Blood:years, Mirrorless:ghost
>> Open Vein | pulse | act6 c3: hit1.2, bleed1 t6
- Artery | sig +pot60 | Artery-Opener:bleed, Fountain-Maker:splat, Red Gardener:grow, Paint-the-Wall:wide
- Clotless | sig hit: spread bleed r1.8 | Never-Clotting:leap, Family Trait:hex, Ruby Chain:many, Stain-Spreader:venom
- Cold Blood | sig kind:frost; sig hit: chill2 | Cold-Blooded:frost, Winter Vein:fuse, Snow and Roses:brittle, Ice in the Cup:mire
- Bleed for Bleed | sig +dmg30; on sig: hurt5; +dmg20 | Even Trade:blood, Red Handshake:glass, Cut Palm:pain2, Blood Brother:oathb
>> Death Blossom | flower | act12 c5: nova2.2 r2.4, bleed.27 t5
- Wider Bloom | sig +r45 | Wide Bloom:wide, Garden of Blades:zonebl, Spring of Knives:dawn, Petal-Counter:many
- Black Bloom | sig kind:shadow; sig hit: blight.5 t6 | Black-Bloomer:dark, Funeral Flower:doom, Night-Bloomer:nightfall, Widow's Garden:fear
- Quick Bloom | sig -cost40 -cd20 | Quick-Bloomer:quick, Weed-Killer:exec, Hedge-Clipper:swift, Wild Seed:free
- Bloom Again | on kill 25%: cool4; sig +dmg20 | Bloom-Again:reap, Evergreen Knife:echo, Seed of Blades:bomb, Second Spring:twice
`;
