export default `
# Trickster | bomb | every9: trap2 r1; +gold10
= minefield: every6: trap2.2 r1.2 n1; +area25
= jackpot: on hit 6%: hit4, gold1; +crit10
= heist: +gold80; on hit 8% cd2: rob2
= bigboom: +area45 +dmg20; base +splash40
= tinkerer: +sum55; every16: sum turret n1 t16
= wildcard: on sig: burst1.4 fire r1.2, burst1.4 frost r1.2, burst1.4 storm r1.2
= smoke: wither2.8: +slow20 +weak20; +dodge15
= charm6: sig hit: charm2.5; +crit10
= festers: flag lastdot; +pot30
= hourfr: flag deepice; +frost40
= rewound: sig hit: rewind2; sig +dmg30
= tempo6: per cast x12: +dmg5 +cdr3
= deathstep: sig hit: execute10; +v.low50
= vanish3: on kill cd4: stealth2; if stealth: +dmg70
= doublebomb: sig +echo35 +splash40; on kill 25%: burst2 r1.3
> Bombardier | bomb | +area20; base +splash25
>> Big Bomb | dynamite | act9 c3: burst2.7 r1.7, knock.8
- Bigger Bomb | sig +dmg35 +r25 | Bigger-Bomber:bigboom, Deaf in One Ear:hush, Singed Master:fire, Crater-Maker:wide
- Shrapnel Bomb | sig hit: bleed.5 t5, sunder10 t5 | Shrapneller:bleed, Nail-Packer:brittle, Shrapnel Lord:prey, Scrap Storm:doublebomb
- Cluster Bomb | sig add: rain1 n5 r1.8 | Cluster-Bomber:rain, Crackling King:splat, Seed-Thrower:many, Falling Iron:leap
- Sticky Bomb | sig +dmg45; sig hit: root1.2 | Sticky-Bomber:root, Clay Pot:pull, Clinging Charge:mire, Wall-Hugger:thorn
>> Fire Bottle | flame | act9 c2: burst.73 fire r1.3, burn.29 t4, zone.44 fire r1.3 t4
- Better Spirits | sig +pot50 +dmg20 | Spirit-Bottler:fire, Hot Spirits:leech, Blue-Flame Bottler:arc, Last Flask:dusk
- Tar Bottle | sig hit: oil5, slow30 t3 | Tar-Bottler:oil, King of Tar:mire, Pitch-Walker:dark, Feather-Finder:charm6
- Case of Bottles | sig +n1 | Case-Carrier:many, Bar Fight:storming, Bottle-Juggler:echo, Six for Five:gold
- Slow Burn | sig +t60 | Slow-Burner:years, Peat Fire:grow, Smoulderer:festers, Long Wick:doom
>> Mortar | rocket | act9 c3: rain1.1 n4 r1.9, stun.3; +rng25
- Range Finder | +rng25; sig +dmg25 | Range-Finder:sight, Chalk-on-Slate:pure, Far Thunder:far, Up-and-Over:slay
- Barrage | sig +n3 | Barrager:rain, Saint of Thunder:storming, Ceaseless Shelling:years, Smoke on the Hill:smoke
- Heavy Shells | sig +dmg55 -n1 | Heavy-Sheller:might, Roof-Finder:stun, Brass Bell:knock, Pot-Belly:vital
- Gas Shells | sig kind:poison; sig hit: poison.2 n2, silence1.5 | Gas-Sheller:venom, Yellow Fog:frail, Mask-Seller:hush, Wind-Checker:fear
>> Chain Reaction | burst | act8 c3: chain1.3 n4; on kill 35%: burst1.5 r1.3
- Dominoes | sig +n2 | Domino-Setter:leap, Card-Tower King:doublebomb, One by One:reap, Long Row:far
- Powder Trail | sig kind:fire; sig hit: burn.4 t4 | Powder-Trailer:fire, Match-Tosser:oil, Runs-and-Hides:dodge, Fizzing Line:blast
- Bigger Reaction | on kill 35%: burst1.3 r1.6 | Runaway Blast:blast, Town-Leveller:bigboom, Unplanned Blast:glass, Hair Trigger:stun
- Controlled Blast | sig +dmg45; +crit10 | Shaped Charge:crit, Careful Powder:pure, Neat Hole:exec, Stand Back There:ward
> Trapsmith | gear | every10: trap2 r1; +dur15
>> Spike Trap | thorn | act6 c2: trap2.1 r.9 n2, bleed.31 t4
- Longer Spikes | sig +dmg50 | Long-Spiker:might, Pit and Prayer:holy, Iron Garden:bleed, Hoof-Piercer:slay
- Spring Trap | sig hit: knock1.5 | Spring-Trapper:knock, Spring Lord:echo, Up-You-Go:open, King of Springs:gold
- Rusty Spikes | sig hit: poison.25 n3, sunder10 t5 | Rust-Spiker:venom, Lockjaw:hush, Old Nail:brittle, Bad Foot:mire
- Carpet of Spikes | sig +n2 | Spike-Carpeter:minefield, Bed-of-Nails:many, Hedgehog Lane:thorn, Prickle Road:quick
>> Frost Mine | ice | act10 c3: trap1.5 frost r1.4 n1, freeze1.2
- Deep Freeze | sig +t50 +dmg20 | Freezer-Maker:frost, Ice-House Lord:brittle, Cold Cellar:mire, Frozen Hour:hourfr
- Snow Cage | sig +r50; sig add: zone.3 frost r1.8 t5, chill1 | Snow-Packer:wide, Winter in a Box:years, Shake-Well:storm, Glass Prison:stun
- Icicle Mine | +v.freeze50; sig +dmg40 | Icicle-Miner:exec, Glass Splinters:crit, Falling Shards:splat, Cold Snap:reap
- More Mines | sig +n1 | Frost-Sower:minefield, Skating Rink:soak, White Field:many, Slip Hazard:gold
>> Net Launcher | mesh | act7 c2: burst.74 r1.5, root1.8, weak20 t4
- Weighted Net | sig +t40; +v.root25 | Net-Weighter:root, Sea-Floor:soak, Drag-Netter:pull, Dead Weight:mire
- Live Wire | sig kind:storm +dmg60; sig hit: shock4 | Live-Wirer:storm, Buzzing Net:leap, Hair-Raiser:stun, Fish-Fryer:splat
- Barbed Net | sig hit: bleed.6 t5 | Barb-Netter:bleed, Rose Hammock:prey, Red Catch:leech, Fishmonger:gold
- Two Nets | sig +n1; sig -cd15 | Two-Netter:many, Butterfly Year:echo, Quick Cast:quick, Flying Catch:free
>> Pressure Plate | target | act11 c3: trap1.3 r1.2 n2, stun1.2, mark20 t5
- Warning Bell | sig hit: silence2; sig add: buff all t6 +atk20 | Bell-Setter:haste, String and Bell:hush, Wide-Awake:dawn, Night Watcher:rally
- Trapdoor | sig hit: rewind3 | Trapdoor-Maker:rewound, Back-You-Go:knock, Ladder-Taker:pull, Square One:echo
- Swinging Log | sig +dmg70; sig hit: knock1 | Log-Swinger:stun, Pendulum Lord:tempo6, Tree-Dropper:slay, Bark and Boom:splat
- False Step | +v.stun25 +v.mark20; sig +t40 | False-Stepper:prey, Loose Stone:brittle, King of Falls:mire, Third Stair:deathstep
> Gadgeteer | wrench | +sum22 +dodge5
>> Turret | tank | act13 c3: sum turret n1 t18
- Second Turret | sig +n1 | Twin Guns:horde, Paired Engines:many, Flanking Guns:host, Clockwork Family:breed
- Better Barrels | sig +dmg70 | Barrel-Borer:champ, Oil-Can Saint:tinkerer, Long Gun:far, Brass Friend:might
- Hot Barrels | sig add: buff summons t12 +atk60 | Hot-Barreller:swift, Belt-Feeder:storming, Glowing Muzzle:fire, Ratchet:haste
- Self-Destruct | on sdeath: burst3 r1.6; sig -t30 | Self-Destructor:blast, Parting Gift:bomb, Short Fuse:quick, Loud Ending:bigboom
>> Decoy | robot | act11 c2: sum decoy n1 t9; +dodge8
- Exploding Decoy | on sdeath: burst2.6 fire r1.6 | Decoy-Burster:blast, Hollow Man:fire, Straw Embrace:stun, Straw Surprise:oil
- Sturdy Decoy | sig +dmg90 +t30 | Sturdy Fake:guard, Scarecrow Saint:wall, Iron Dummy:bind, Pincushion:ward
- Mocking Decoy | sig add: nova0 r3, taunt4, weak20 t5 | Mocking Dummy:frail, Tongue-Out:fear, Rude Puppet:hush, Jeering Barrel:thorn
- Two of Them | sig +n1; if sum: +dmg25 | Decoy-Doubler:many, Which One:dodge, Shell Game:gold, Three Cups:undy
>> Tinker's Tune-Up | wrench | act10 c2: buff all t6 +atk20 +cdr15, heal1 all
- Grease | sig +dmg30; aura3: +atk10 | Grease-Monkey:haste, Squeak-Killer:swift, Well-Oiled:oil, Smooth Runner:rally
- Spare Parts | sig +dmg70; aura3: +regen.6 | Spare-Parter:mend, Bolts to Spare:regen, Patch-Kit:keep, Iron Surgeon:cleanse
- Overclock | sig add: buff all t6 +dmg20, hurt4 | Red-Hot Gears:war, Red Needle:blood, Loose Governor:bless, Steam Valve:storm
- Plating | sig add: shield1.8 t7 all; aura3: +arm15 | Plate-Fitter:ward, Rivet-Counter:guard, Riveted Plate:plate, Great Helm:bind
>> Shock Coil | tesla | act7 c3: chain1.2 storm n4, stun.3, shock3
- Bigger Coil | sig +dmg45 | Coil-Winder:storm, Hum-Maker:might, Blue Glow:arc, Dimming Coil:dark
- Shower of Sparks | sig +n3 | Sparkler:leap, Loose Spark:many, Static Gatherer:splat, Flickering Coil:far
- Magnet | sig hit: pull.7; sig +dmg25 | Magneteer:pull, Horseshoe Lord:gold, Compass-Spoiler:mire, Iron Filings:brittle
- Capacitor | sig +dmg120 +cd60; per res x10: +dmg2 | Charge-Holder:still, Stored Thunder:open, Great Lever:slay, Jar of Lightning:fuse
> Swindler | coin | +gold25 +crit5
>> Pickpocket | hand | act6 c2: hit1.4, rob3, weak15 t4
- Nimble | sig -cd30 | Nimble-Fingered:quick, Watch-Winder:swift, Ring-Turner:heist, Glove-Saint:holy
- Deep Pockets | per gold x20: +dmg3 | Deep-Pocketed:years, Coat of Coins:guard, Jingling King:rally, Gold-Hoarder:keep
- Take the Weapon | sig hit: weak30 t6; sig +dmg30 | Weapon-Taker:frail, Belt-Cutter:stun, Boot-Lifter:mire, Sword-Seller:gold
- Cut and Run | sig +dmg40; sig add: stealth2 | Cut-and-Runner:vanish3, Alley Rat:dodge, Back-Window:crit, Loose Cobble:bleed
>> Loaded Dice | dice | act7 c2: hit1.4; on sig 50%: hit1.8; on sig 20%: hit3.2
- High Stakes | sig +dmg60 +cost40 | High-Staker:glass, All-In:jackpot, Shirt-Loser:blood, One More Roll:echo
- House Always Wins | sig hit: rob2; +gold20 | House-Keeper:heist, Green Table:gold, Chip-Stacker:grow, Green Visor:keep
- Lucky Streak | on crit: stack t8 x8 +crit5; +crit8 | Streaker of Luck:crit, Rabbit's Foot:dodge, Seven-Seven:open, Ladybird:gold
- Snake Eyes | sig kind:poison; sig hit: poison.25 n4 | Snake-Eyed:venom, Two Pips:twin, Unlucky Thirteen:doom, Cold Dice:frost
>> Wild Card | scroll | act8 c3: burst1.2 fire r1.2, burst1.2 frost r1.2, chain1 storm n3
- Ace | sig +crit30 | Ace-Holder:crit, Sleeve-Saint:holy, Top of the Deck:dawn, Single Pip:lone
- King | sig +dmg45; +hp20 | King of Clubs:might, Suicide King:brink, Throne of Cards:years, Royal Flush:gold
- Queen | sig hit: charm1.5; aura3: +crit6 | Queen of Spades:charm6, Black Lady:dark, Heart-Holder:mend, Red Queen:swift
- Joker | sig +echo35; flag twocombo | Wild Joker:wildcard, Fifty-Three:fuse, Bell-Cap:hush, Torn Card:prism
>> Con Artist | mask | act10 c3: multi.6 n3, charm2.5
- Longer Con | sig +t50 | Long-Conner:charm6, Paper Prince:years, Slow Smile:mire, Third Meeting:doom
- Bigger Crowd | sig +n2 | Crowd-Worker:many, Soapbox King:wide, Snake-Oiler:venom, Tent Preacher:holy
- Turn on Each Other | sig hit: mark20 t5, hex4 | Rumour-Starter:hex, Lover's Quarrel:prey, Split the Gang:mark, Whispered Name:dark
- Sell the Bridge | sig +dmg20; on sig: gold4 | Bridge-Seller:heist, Deed-Forger:gold, Land Agent:keep, Moon for Sale:arc
`;
