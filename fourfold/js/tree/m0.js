export default `
# Pyromancer | flame | base add: burn.25 t3
= inferno: sig hit: burn.5 t5; +v.burn35
= conflag: on burn 15% cd.6: spread burn r1.8; +fire25
= phoenix: flag undying; on low: nova3 fire r2.6, burn.6 t4; +hp30
= lavaflow: sig add: zone.9 fire r1.8 t6
= detonator: sig add: detonate.9 burn; +fire25
= heatwave: wither3.2: +unward18 +slow10
= ashes: on kill: burst1.1 fire r1.4, burn.4 t3
= gate4: sig +t40; wither2.4: +slow25; +hp20
= bigfire: base +splash50; sig +r35 +dmg20
= festerf: flag lastdot; +pot35
= fearf: sig hit: fear1; +thorns90
= champ2: every20: sum wyrm n1 t16; +fire20
= hearth: aura3.4: +regen1 +fire20 +arm10
> Fireball | burst | +area15
>> Great Fireball | burst | act9 c30: burst2.3 fire r1.6, burn.31 t4
- Greater Still | sig +dmg45 +r20 +cost20 | Greatfire Mage:might, Sun-Thrower:slay, House-Sized:wide, Overdoer:glass
- Twin Fireballs | sig +n1 -dmg15 | Twin-Fire Mage:twin, Two Suns:many, Left Hand of Fire:echo, Juggler of Coals:splat
- Rolling Fire | sig add: roll1.6 fire, burn.4 t4 | Fire-Roller:knock, Hill of Flame:lavaflow, Burning Wheel:swift, Road-Scorcher:oil
- White Core | sig +crit40; +pen15 | White-Core Mage:crit, Star-Hearted:holy, Blue-Hot:pure, Needle of the Sun:exec
>> Meteor | meteor | act14 c50: burst4.7 fire r2, stun.8
- Meteor Shower | sig +n1 -dmg20 | Meteor-Showerer:rain, Sky-Emptier:many, Wish-Granter:gold, Loud Night:dusk
- Iron Meteor | sig kind:phys +dmg40; sig hit: sunder20 t6 | Iron-Meteorite:brittle, Moon-Chipper:vital, Heavy Star:still, Hammer of Heaven:knock
- Lingering Crater | sig add: zone1 fire r2 t6 | Crater-Keeper:lavaflow, Glass Desert:heatwave, Long Smoke:blind, Boiling Pool:mire
- Called Shot | sig -cd35 | Star-Caller:quick, Pointing Mage:mark, Once More With Fire:free, Clockwork Comet:storming
>> Flame Lance | beam | act6 c25: line2.3 fire, burn.4 t4
- Three Lances | sig +n2 | Lance-Fanner:many, Burning Hand:wide, Trident of Flame:leap, Peacock Mage:blind
- Melt | sig hit: sunder20 t5, slow20 t3 | Armor-Candler:brittle, Wax Lord:mire, Solder Mage:root, Drip of Iron:frail
- Lengthened Lance | sig +rng60 +dmg20 | Far-Lancer:sight, Lighthouse Mage:far, Border of Fire:gate4, Sun-Beamer:arc
- Lance of Lances | sig +dmg65 +cd15 | Lance-Lord of Fire:might, One Straight Line:pure, Cauteriser:mend, Spit-Roaster:leech
>> Scatterfire | sparkle | act6 c25: multi1.1 fire n6, burn.2 t3
- More Sparks | sig +n4 | Spark-Scatterer:many, Dandelion of Fire:splat, Firefly King:hush, Confetti Mage:gold
- Seeking Sparks | sig +dmg35; +v.burn20 | Spark-Seeker:inferno, Homing Coal:mark, Moth-Hunter:prey, Knowing Flame:open
- Bouncing Sparks | sig +chain1 | Spark-Bouncer:leap, Skipping Coal:storm, Ember Rain:echo, Cricket Fire:swift
- Big Sparks | sig +splash60 | Big-Sparker:bigfire, Garden of Fire:blast, Festival Mage:rally, Whizz-Popper:bomb
> Cinderborn | campfire | +pot30
>> Wall of Flame | flame | act12 c35: zone.8 fire r1.8 t7, burn.21 t3
- Longer Wall | sig +r40 +t20 | Wall-Lengthener:wide, Hedge of Fire:gate4, Boundary Burner:guard, Garden Wall:hearth
- Hotter Wall | sig +dmg55 | Kiln-Waller:might, Oven Door:festerf, Glassblower:crit, Blue Veil:pure
- Wall of Smoke | sig hit: blind40 t3, slow25 t2 | Smoke-Waller:blind, Gray Veil:mire, Chimney Mage:hush, Cough and Weep:fear
- Second Wall | sig +n1 | Second-Waller:many, Corridor of Fire:echo, Between Two Fires:pull, Maze-Lighter:years
>> Immolate | person | act7 c25: hit1.4 fire strong, burn1.3 t6
- Everlasting | sig +t60; sig +pot25 | Ever-Burner:festerf, Eternal Lamp:years, Guttering Candle:doom, Peat-Hearted:grow
- Share the Fire | sig hit: spread burn r2.2 | Fire-Sharer:conflag, Burning Roof:leap, Straw Village:wide, Torch Relay:hex
- Burn Out | sig hit: execute10; +v.burn20 | Burn-Outer:exec, Final Match:detonator, Black Wick:dark, Cinder-Counter:reap
- Human Torch | sig +n1; sig hit: fear1 | Torch-Maker:fear, Running Flame:swift, Panic Fire:many, Effigy-Burner:frail
>> Lava Pool | volcano | act13 c40: zone1 fire r1.6 t8, slow40 t2, sunder8 t2
- Deeper Pool | sig +dmg40; sig hit: root.6 | Pool-Deepener:root, Ankle-Deep:mire, Stone-Drinker:vital, Red Well Mage:leech
- Spreading Pool | sig +r55 | Pool-Spreader:wide, Overflowing:splat, Hot Tide:soak, Valley-Filler:lavaflow
- Erupting Pool | sig add: rain.9 fire n6 r2 | Pool-Bubbler:rain, Geyser Mage:knock, Throat of the World:blast, Stutter of Fire:storming
- Golem of Slag | sig add: sum golem n1 t12 | Slag-Golemist:champ, Kiln Father:host, Clay and Coal:guard, Warm Stone:bind
>> Ash Cloud | cloud | act11 c30: zone.53 fire r2.2 t6, blind35 t2, silence1; wither2.8: +frail8
- Choking Ash | sig hit: weak30 t4, silence1.5 | Ash-Choker:hush, Gray Snow:frost, Buried City:dark, Throat-Coater:frail
- Hot Ash | sig +dmg60 | Hot-Asher:inferno, Snow of Coals:rain, Itching Sky:prey, Bed of Fire:might
- Black Sky | sig +r40 +t30 | Sky-Blackener:dusk, Noon-Ender:fear, Long Shadow Mage:sight, Canopy of Ash:ward
- Fertile Ash | sig add: hot.5 t6 all; aura3: +regen.6 | Ash-Gardener:mend, After the Fire:raise, Vine-Dresser:keep, Green Shoot:regen
> Phoenix Heart | feather | +hp25 +regen.8
>> Phoenix Flight | bird | act12 c40: line2.6 fire, burn.5 t4, heal2 all
- Reborn | flag nodie; sig +dmg20 | Re-Born:phoenix, From the Ashes:twice, Egg of Fire:undy, Second Sunrise:raise
- Wings of Dawn | sig add: buff all t6 +dmg20 +atk10 | Dawn-Winged:bless, Rooster Mage:dawn, Gold Feather:gold, Morning's Son:war
- Bird of Prey | sig +dmg55; +v.fly40 | Fire-Hawker:slay, Talons of Flame:crit, Swooping Sun:swift, Heron of Fire:pull
- Flock | every16: sum phoenix n1 t12 | Phoenix-Flocker:champ, Aviary of Fire:horde, Nest-Burner:host, Sky Full of Red:breed
>> Healing Flame | hearth | act7 c25: heal2.2 low, burst1.4 fire r1.4 near, burn.3 t4
- Warm Hands | sig +dmg50 | Warm-Handed:mend, Shared Hearth:hearth, Saint of the Hearth:ward, Steam-Singer:regen
- Cauterise | sig add: cleanse all; aura3: +ward20 | Wound-Sealer:cleanse, Hot Iron Healer:guard, Clean-Burn Healer:pure, Field Surgeon Mage:leech
- Campfire | sig add: banner t8 r3 +regen2 +dmg12 | Camp-Firer:flag, Story-Teller:rally, Ring of Friends:pack, Marshmallow Knight:gold
- Two-Faced Flame | flag healdmg60 | Two-Faced:twin, Kind and Cruel:bind, Candle at Both Ends:blood, Mercy's Torch:holy
>> Rising Heat | sun | act15 c30: stack t30 x8 +fire12 +atk4, nova1.2 fire r2.2, burn.27 t4
- Boiling Point | sig +dmg40; if res<30: +dmg40 | Boiler:might, Lid's Off:blast, Steam Scream:hush, Steam King:storm
- Slow Oven | sig +t100; per wave x30: +fire2 | Oven-Keeper:years, Kiln Mage:mend, Long Afternoon:dusk, Brick by Brick:wall
- Sun Dance | sig -cd35 | Sun-Dancer:quick, Barefoot on Coals:dodge, Ring of Summer:haste, Hot Feet:swift
- Fever Pitch | +crit15 +critx30; sig +n1 | Fever-Pitcher:crit, Red-Faced:brink, Shouting Cauldron:rally, Choir of Fire:echo
>> Living Flame | person | act18 c45: buff self t9 +fire50 +atk35 +dodge20; base +splash40
- Body of Fire | sig +t40; +thorns80 | Fire-Bodied:thorn, Untouchable Sun:guard, Walking Hearth:hearth, Hot to Hold:fearf
- Twin Embers | sig add: sum flame n2 t12 | Spirit of Flame:horde, Candle Children:breed, Lamp Djinn:host, Spark Family:pack
- Consume | on kill: heal1.5 self, stack t10 x8 +fire6 | Consumer:grow, Dry Forest:ashes, Fuel-Eater:leech, Never Full:reap
- Blinding Light | sig add: nova0 r3, blind50 t4, fear.8 | Light-Blinder:blind, Second Noon:holy, Mirror of the Sun:arc, White Night:open
> Firebrand | wand | +atk15 +crit6
>> Scorch | flame | act4 c15: cone1.6 fire r2.6, burn.3 t3
- Dragon's Breath | sig +r45 +dmg20 | Dragon-Breather:wide, Scale and Smoke:plate, Wyrm's Cousin:champ2, Dragon's Yawn:mire
- Blue Flame | sig +dmg50; +pen15 | Blue-Flamer:pure, Gas-Lamp Mage:venom, Welder:brittle, Quiet Burner:hush
- Never Stop | sig -cd25 -cost25 | Never-Stopper:free, Furnace Mouth:storming, All Day Fire:swift, Bellows Lord:rally
- Point Blank | per near x6: +dmg12; +hp15 | Point-Blanker:lone, Close-Quarters Mage:thorn, Shoulder to Shoulder:pack, Beard-Singer:leech
>> Fire Blast | spark | act5 c20: hit2.6 fire, burn.3 t3; +critx20
- Instant | sig -cd30 | Snap-Caster:quick, Finger-Clicker:free, No-Waiting:dawn, Quick Temper:blood
- Hot Streak | on crit 35%: reset; +crit8 | Hot-Streaker:crit, Three in a Row:echo, Lucky Match:gold, Double or Nothing:glass
- Impact | sig hit: stun.8, spread burn r1.6 | Impactor:stun, Hard Knock:knock, Comet Fist:splat, Door-Blower:conflag
- Through Fire | sig +dmg25; +v.burn35 | Through-Firer:inferno, Fan the Flame:prey, Oil and Match:oil, Rekindler:detonator
>> Dragon's Fire | dragon | act16 c40: roll1.6 fire, burn.38 t5, knock.6
- Older Dragon | sig +dmg50 | Elder-Drake Mage:might, Hoard-Guard:gold, Mountain Fire:vital, Sleepless Wyrm:years
- Dragonkin | every18: sum wyrm n1 t12 | Dragon-Kin:champ, Egg-Warmer:host, Scaled Family:breed, Drake-Rider:swift
- Molten Path | sig add: zone.8 fire r1.6 t6 | Path-Melter:lavaflow, Red Road:mire, Sinking Cobble:root, Lava's Brother:frail
- Roar | sig hit: fear1.4; sig +r30 | Fire-Roarer:fear, Bell of Brass:hush, Great Lungs:wide, Hall-Shaker:stun
>> Combustion | bomb | act8 c30: hit1 fire strong, detonate1.6 burn, burst1.4 fire r1.5; +pot15
- Bigger Bang | sig +dmg45 | Big-Banger:detonator, Cellar of Powder:blast, Stand Clear:knock, Bright Idea:blind
- Chain Combustion | sig hit: spread burn r2; sig +n1 | Chain-Burner:conflag, Tinder Street:leap, Fuse-Box Mage:storm, Village Fair:gold
- Fuel | base add: burn.2 t4, oil2 | Fuel-Layer:oil, Lamp-Filler:rally, Greasy Hands:mire, Coal-Shoveller:grow
- Clean Burn | on sig: gain12; sig +crit25 | Clean-Burner:free, Nothing Left:exec, No Smoke:pure, White Ash:holy
`;
