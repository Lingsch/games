export default `
# Druid | leaf | aura2.5: +regen.6 +thorns20
= wildgrowth: +heal25 +dur40; aura3: +regen.8
= bramble: base add: root.35; +v.root45
= grovekin: every18: sum treant n1 t16; +sum45
= moonlit: if late: +heal45 +dmg45; +rng12
= overgrown: sig add: zone.8 poison r1.8 t7, root.5
= barkskin: aura3.2: +arm35 +dr8; +hp20
= pollen: on kill: hot.8 t5 all; +poison25
= charmd: sig hit: charm2; +dmg20 +heal20
= gored: +v.bleed40; base add: bleed.2 t4
= virulentd: +pot60; base add: poison.14 n1
= winterd: wither3.2: +slow28; +frost30; sig hit: chill1
= seasons: per wave x30: +heal2 +dmg3; +regen1
> Grove Keeper | sprout | +heal12 +dur20
>> Rejuvenate | leaf | act5 c20: hot1.1 t8 low, hot1.1 t8 tank
- Deeper Roots | sig +dmg45 | Root-Deepener:wildgrowth, Old Orchard:years, Black Soil:vital, Well-Watered:mend
- Many Leaves | sig +n1; sig add: hot.4 t6 all | Leaf-Counter:many, Whole Forest:pack, Green Roof:wide, Ivy Druid:bind
- Sap | sig add: shield1.4 t6 low | Sap-Shielder:ward, Amber Druid:guard, Sticky Bark:barkskin, Maple Saint:gold
- Bloom | on kill: hot1 t5 low; sig -cd20 | Bloom-Druid:pollen, Quick Spring:quick, Hedge in Flower:swift, May Morning:dawn
>> Wild Growth | oak | act11 c34: hot.83 t8 all; aura3: +hrec10
- Wilder | sig +dmg45 | Wilder-Grower:wildgrowth, Jungle Keeper:might, Untrimmed:storming, Runaway Garden:grow
- Longer Summer | sig +t60 | Summer-Lengthener:years, Evergreen Druid:regen, Never Frost:seasons, Long Grass:mire
- Growing Strong | sig add: buff all t8 +dmg16 +arm20 | Strong-Grower:war, Spinach Saint:bless, Tall Children:rally, Oak from Acorn:guard
- Choking Vines | sig add: nova.8 poison r3, root1 | Vine-Choker:root, Green Noose:bramble, Strangler Fig:pull, Ruined Wall:brittle
>> Tranquility | wave | act17 c50: heal2.6 all, hot.6 t6 all, cleanse all
- Deeper Calm | sig +dmg45 | Calm-Deepener:mend, Still Lake Druid:still, Moss Underfoot:moonlit, Slow Heart:vital
- Calm the Beasts | sig add: nova0 r3.2, charm2, weak30 t6 | Beast-Calmer:charmd, Snake in the Lap:venom, Lion and Lamb:holy, Hush Now Child:hush
- Sooner Calm | sig -cd30 | Calm-Hastener:quick, Short Nap:free, Deep Sigh Druid:rally, Birdsong:haste
- Rain of Leaves | sig add: rain.8 poison n8 r2.4 | Leaf-Rainer:rain, October Druid:dusk, Raked Path:splat, Gutter of Gold:gold
>> Spirit of the Grove | ghost | act15 c36: sum spirit n1 t16, heal1.4 all
- Elder Spirit | sig +dmg60 | Elder-Spirited:champ, Grandmother Tree:might, First Seed:years, Hollow Trunk:grovekin
- Two Spirits | sig +n1 | Spirit-Pairer:horde, Willow and Alder:many, River and Bank:soak, Twins of Moss:twin
- Spirit Within | if sum: +heal35 +dmg20 | Inner Spirit:host, Second Pulse:regen, Shared Root:bind, Quiet Rider:mimic
- Protective Spirit | sig add: buff all t10 +dr10 +ward25 | Spirit-Warded:ward, Boundary Tree:barkskin, Hedge Saint:guard, Stone Circle:wall
> Thornweaver | thorn | +poison15; base add: slow18 t2
>> Entangle | vine | act8 c26: burst1.2 poison r1.4, root1.8
- Tighter Vines | sig +t45; +v.root20 | Vine-Tightener:root, Knot Garden:mire, Green Fist:stun, Slow Strangle:doom
- Thorned Vines | sig hit: bleed.5 t5 | Thorn-Viner:bleed, Rose Snare:prey, Blackberry Winter:bramble, Red Hedge:leech
- Wide Roots | sig +r55 | Wide-Rooter:wide, Under the Road:sight, Mangrove:soak, Mother Vine:overgrown
- Hungry Vines | sig +dmg55; sig hit: poison.2 n2 | Hunger-Viner:venom, Pitcher Plant:grow, Fly-Trap Druid:exec, Sundew:pull
>> Bramble Wall | thorn | act15 c30: zone.73 poison r1.7 t7, slow40 t2, bleed.13 t3
- Higher Hedge | sig +dmg45 | Hedge-Raiser:might, Maze-Keeper:mire, Sleeping Castle:years, No Gate:wall
- Creeping Bramble | sig +r45 +t25 | Bramble-Creeper:wide, Lost Lane:overgrown, Abandoned Farm:dusk, Eaten Road:frail
- Living Fence | aura2.8: +thorns60 +arm15 | Fence-Grower:thorn, Holly Druid:barkskin, Good Neighbour:guard, Hawthorn Saint:bind
- Fire in the Bramble | sig kind:fire; sig hit: burn.35 t4 | Bramble-Burner:fire, Stubble Field:oil, Autumn Pyre:blast, Smoke Rising:blind
>> Thornlash | whip | act5 c20: line1.9 poison, bleed.35 t4
- Longer Lash | sig +rng50 +dmg20 | Lash-Lengthener:far, Fishing Vine:pull, Tall Hedge Druid:sight, Cane and Reed:swift
- Three Lashes | sig +n2 | Triple-Lasher:many, Cat o' Nine Thorns:wide, Whip-Fern:storming, Braided Briar:echo
- Barbed Lash | sig hit: sunder12 t5, bleed.25 t4 | Lash-Trimmer:brittle, Skinned Knee:bleed, Rust and Roses:gored, Torn Sleeve:prey
- Lash of Life | sig +leech45; flag dmgheal25 | Life-Lasher:leech, Stolen Sap:vital, Kind Nettle:mend, Green Trade:bind
>> Poison Ivy | clover | act9 c28: multi.7 poison n5, poison.2 n4, weak15 t5
- Itchier | sig +pot50 | Itch-Maker:venom, Red Rash:fire, Calamine Druid:cleanse, Bad Picnic:virulentd
- Climbing Ivy | sig hit: spread poison r2; sig +n1 | Ivy-Climber:leap, Old Chapel:hex, Covered House:wide, Three-Leaved:many
- Sleepy Poppies | sig hit: stun.8, slow25 t4 | Poppy-Grower:stun, Red Field:hush, Drowsy Druid:mire, Long Afternoon Nap:charmd
- Bitter Root | sig +dmg45; +pen15 | Bitter-Rooted:pure, Hemlock:exec, Nightshade Druid:dark, Foxglove:crit
> Beast Druid | paw | +sum30 +hp15
>> Stag Companion | deer | act13 c32: sum stag n1 t17; aura3: +atk8
- White Stag | sig +dmg65 | White-Stagged:champ, Antler Crown:might, Snowfield Druid:frost, Never Caught:dodge
- Herd | sig +n1 | Herd-Leader:horde, Thunder of Hooves:knock, River Crossing:many, Salt Lick:host
- Stag of Light | sig kind:holy; sig add: heal1.8 all | Light-Stagged:holy, Candle Antlers:mend, Midwinter Druid:dawn, Forest Altar:bless
- Run with Them | sig add: buff all t8 +atk22 | Herd-Runner:haste, Fast Hooves:swift, Open Plain:far, Wind in the Grass:rally
>> Great Ape | gorilla | act17 c42: sum ape n1 t18
- Silverback | sig +dmg65 | Silver-Backed:champ, Mountain Elder:might, Chest-Beater:fear, Branch-Breaker:brittle
- Stone Thrower | sig hit: stun1; sig add: rain.9 phys n5 r2 | Stone-Thrower's Friend:rain, Coconut King:stun, Bad Zookeeper:splat, Ruined Temple Druid:knock
- Troop | sig +n1 | Troop-Leader:horde, Canopy Council:many, Fruit-Thief:gold, Loud Morning:host
- Gentle Giant | aura3: +dr10 +regen.6 | Giant's Friend:barkskin, Held Hand:mend, Groomer Saint:cleanse, Leaf Bed:guard
>> Jaguar Form | cat | act12 c30: buff self t9 +atk60 +crit25 +dmg25, stealth2; +leech6
- Black Jaguar | sig +dmg40; +v.high35 | Black-Jaguared:open, Night Paw:dark, River Hunter:soak, Eyes in the Leaves:prey
- Pouncing | sig add: hit2.8 weak, stun.8 | Pounce-Druid:exec, Branch-Dropper:stun, Long Leap:leap, Soft Landing Cat:dodge
- Long Hunt | sig +t50; on kill: heal2 self | Hunt-Lengthener:reap, Patient Cat:years, Full Moon Druid:moonlit, Spotted Coat:grow
- Mother Cat | sig add: sum cat n2 t9 | Cat-Mother:horde, Cub Mother:breed, Den of Eyes:pack, Whisker Family:host
>> Swarm of Wasps | bug | act14 c30: sum swarm n3 t13; on sdeath: heal.6 low
- Bigger Nest | sig +n2 | Nest-Shaker:horde, Paper House:host, Summer Hum:storming, Orchard Guard:guard
- Poison Stings | sig +dmg45; +poison20 | Sting-Sweetener:venom, Hot Needle:fire, Barefoot Mistake:fear, Swollen Hand:frail
- Honey Bees | sig add: hot.7 t7 all | Honey-Druid:mend, Clover Keeper:gold, Waggle-Dancer:haste, Queen's Friend:pollen
- Angry Cloud | wither2.8: +dull20 +slow15 | Cloud-Shaker:blind, Buzzing Ears:hush, Field-Emptier:mire, Nest of Stings:wide
> Moonkeeper | moon | +rng10 +regen.6
>> Moonfire | moon | act5 c20: hit1.8 arcane, burn.4 arcane t6
- Full Moon | sig +dmg45 +pot30 | Full-Mooned:might, High Tide Druid:soak, Bright Snow Path:frost, Wolf Night:pack
- Half Moon | sig +n1 | Half-Mooned:many, Two Silver Bowls:twin, Shared Night:bind, Pale Pair:echo
- Moonlit Path | sig hit: slow35 t4; aura3: +atk8 | Path-Lighter:haste, Silver Road:mire, Late Walker:swift, Owl's Company:sight
- Mad Moon | sig hit: charm1.2, hex4 | Moon-Maddened:charmd, Howling Druid:fear, Cracked Mirror Moon:hex, Tide in the Blood:bleed
>> Starfall | star | act11 c40: rain.94 arcane n9 r2.6
- More Stars | sig +n4 | Star-Druid:rain, Basin of Stars:many, Clear Night:sight, August Field:splat
- Heavier Stars | sig +dmg50; sig hit: stun.3 | Heavy-Starred:stun, Fallen Lantern:might, Meteor Meadow:fire, Crater Pond:soak
- Kind Stars | sig add: heal1.8 all; flag dmgheal15 | Kind-Starred:mend, Wish-Keeper:bless, Bedtime Druid:regen, Milky Road:holy
- Cold Stars | sig kind:frost; sig hit: chill1 | Cold-Starred:frost, Winter Sky Druid:winterd, Frosted Pond:brittle, Breath and Stars:mire
>> Lunar Shield | shieldb | act10 c30: shield2.4 t8 all; if late: +shp30
- Brighter Shield | sig +dmg45 | Moon-Shielder:ward, Pearl Druid:guard, Silver Plate:barkskin, Halo Round the Moon:holy
- Shield of Thorns | sig add: buff all t8 +thorns70 | Moon-Thorned:thorn, Silver Bramble:bramble, White Rose Druid:root, Night Hedge:bleed
- Waxing Shield | sig add: hot.6 t7 all | Shield-Waxer:regen, Candle Moon:mend, Bread and Moonlight:vital, Fuller Each Night:seasons
- Falling Shield | sig add: nova1.4 arcane r2.6, blind30 t3 | Shield-Dropper:blind, Broken Moon:blast, Silver Splinters:bomb, Loud Eclipse:stun
>> Tides | wave | act12 c34: roll1.2 frost, soak5, heal1.1 all
- Spring Tide | sig +dmg45 +r25 | Spring-Tider:might, Sea Wall Druid:wall, Pulled Shore:pull, Big Wash:knock
- Ebb and Flow | sig +echo40 | Ebb-and-Flow:echo, Twice a Day:twin, Beach Druid:years, Slow Breather:regen
- Salt Water | sig hit: sunder14 t6; sig add: cleanse all | Salt-Waterer:cleanse, Rusted Ship:brittle, Driftwood:pure, Gull Druid:hush
- Deep Water | sig hit: slow40 t4, silence2 | Deep-Waterer:mire, Blue Silence:soak, Whale-Listener:vital, Drowned Moon:dark
`;
