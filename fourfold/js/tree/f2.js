export default `
# Warlord | banner | aura2.8: +dmg12 +atk6
= marshal: per ally x8: +dmg6; aura3.2: +dmg12
= legion: per sum x7: +dmg8 +dr3; +sum40
= anthem: every8: buff all t5 +atk30 +dmg15
= standard: every12: banner t12 r3.4 +dmg20 +dr10
= tactics: aura3.4: +cdr20 +res25
= colours: aura3.4: +pen15 +crit8
= muster: every14: sum1.2 soldier n2 t14; aura3: +dr6
= gate2: +block3; if choke: +dr15 +hp30; if hold: +dmg35
= redstep: +atk50; per miss x9: +atk4
= gore2: aura3.2: +phys15; sig hit: bleed.5 t5
= charming: sig hit: charm3; +dmg30
= hero: if choke: +dmg70 +dr15; if hold: +atk30
> Bannerlord | flag | +area20 +hp10
>> War Banner | banner | act12 c30: banner t9 r2.8 +dmg20 +atk12
- Taller Banner | sig +r50 | Tall Banner:wide, Sky-Flag:sight, Horizon Lord:far, Cloth of Heaven:holy
- Banner of Blood | sig add: banner t9 r2.8 +leech8 | Red Banner:leech, Blood-Flag:bleed, Crimson Marshal:marshal, Vampire Standard:dark
- Banner of Iron | sig add: banner t9 r2.8 +dr12 +arm20 | Iron Banner:guard, Steel Standard:wall, Mailed Flag:plate, Shelter Lord:ward
- Two Banners | sig -cd30 +t20 | Twin Colours:standard, Flag-Sower:quick, Bannerwright:echo, Field of Flags:host
>> Plant the Flag | spear | act8 c25: burst2.2 r1.6, stun.8, banner t6 r2 +dmg15
- Deep Planted | sig +dmg50; sig hit: root1.2 | Deep-Planter:root, Pole-Driver:knock, Stake-Lord:brittle, Ground-Taker:hero
- Burning Flag | sig kind:fire; sig hit: burn.5 t4 | Burning Colours:fire, Torch-Marshal:oil, Smoke Banner:blind, Hot Standard:blast
- Claim the Field | sig +r40; sig add: heal1.2 all | Field-Claimer:mend, Land-Lord:wide, Boundary Man:mire, Homesteader:keep
- Capture | on kill: gain6, stack t8 x6 +dmg6 | Flag-Taker:reap, Colour-Thief:gold, Trophy Marshal:grow, Prize Captain:slay
>> Rally | horn | act12 c30: buff all t6 +dmg22, rally20 all, heal1.1 all
- Rally the Hurt | sig +dmg60; sig add: hot.5 t5 all | Hearth Captain:mend, General of Mercy:cleanse, Second Dawn:raise, Warm Voice:regen
- Rally the Quick | sig add: buff all t6 +atk20 | Quickstep Marshal:haste, Drum-Major:anthem, Fast March:swift, Double-Time:rally
- Rally the Few | per down: +dmg25; if alone: +dmg50 | Last Captain:brink, Lone Banner:lone, Forlorn Hope:twice, Thin Line:hero
- Rally the Dead | on allydown: sum1.3 knight n1 t16; on allydown cd25: revive40 | Ghost General:ghost, Grave Marshal:horde, Bone Standard:champ, Pale Banner:undy
>> Heraldry | shieldb | act15 c25: buff fighters t10 +dmg35, buff rogues t10 +crit20, buff mages t10 +cdr30, buff healers t10 +heal35
- Lion Arms | sig +dmg30; aura3: +crit6 | Lion Herald:colours, Golden Mane:might, King's Beast:slay, Roar of Arms:fear
- Eagle Arms | aura3.4: +rng15; sig +t25 | Eagle Herald:far, High Wing:sight, Sharp-Eyed Marshal:open, Sky Blazon:storm
- Serpent Arms | aura3: +pot25 +poison15 | Serpent Herald:venom, Green Blazon:prey, Coiled Crest:hex, Fang on a Field:frail
- Bear Arms | aura3: +hp15 +regen.8; sig +dmg20 | Bear Herald:regen, Broad Crest:vital, Winter Blazon:frost, Oak and Bear:guard
> Commander | crown | aura3: +cdr10; +res20
>> Focus Fire | crosshair | act8 c20: hit1.3 strong, mark22 t5, sunder12 t5
- Kill Order | sig +dmg40; aura3: +v.mark25 | Kill-Orderer:mark, Pointing Finger:exec, Black List:doom, Chosen Target:slay
- Spread Orders | sig +n2 | Order-Giver:many, Many Voices:leap, Lord of Maps:wide, General Staff:tactics
- Weak Point | sig hit: brittle5, sunder15 t6 | Weak-Point:brittle, Armour-Reader:pure, Chink-Finder:colours, Crack Shot Captain:crit
- Standing Command | sig +t70 -cd15 | Standing Order:years, Drill-Sergeant:quick, Iron Discipline:standard, Rule-Keeper:bind
>> Tactics | scroll | act14 c30: buff all t7 +cdr35 +atk12, cool1
- Hammer and Anvil | sig add: nova1.4 r2.2, stun.8 | Hammer-and-Anvil:stun, Smith of Battles:splat, Pincer Lord:pull, Closing Jaw:bleed
- Feint | sig add: buff all t7 +dodge15 | Feinter:dodge, False Retreat:mire, Fox General:blind, Mirror Tactician:twin
- Deep Reserves | aura3.4: +res30; sig +t25 | Quartermaster:rally, Deep Pocket:gold, Storekeeper:keep, Reserve Marshal:dusk
- Gambit | sig +dmg60; on sig 35%: reset | Gambler General:echo, Chessmaster:tactics, Knight's Fork:many, Last Gambit:glass
>> Forced March | boot | act12 c25: buff all t6 +atk35, hurt4
- Double March | sig +dmg35; -hp10 | Double-Marcher:swift, Blistered King:blood, Road-Eater:haste, Footsore Lord:redstep
- Marching Song | sig add: heal1.4 all | March-Singer:anthem, Boot and Drum:mend, Column Voice:war, Long Road:years
- Iron Shoes | sig add: nova1.4 r2, slow25 t3; +arm25 | Iron-Shod:plate, Ground-Shaker:wide, Cobble-Cracker:knock, Heel-and-Toe:mire
- Dust Cloud | sig hit: blind30 t3; wither2.4: +weak15 | Dust-Raiser:blind, Dry Wind:storm, Grey Column:guard, Sand-Marshal:frail
>> Command Presence | eye | act11 c30: nova0 r3, weak25 t6, taunt3; aura3: +dr6
- Stare Them Down | sig hit: fear1.1 | Starer-Down:fear, Cold Eye:frost, Iron Gaze:hush, Unblinking Captain:mark
- Lead from the Front | if choke: +dmg50 +hp30; sig +dmg20 | Front-Leader:hero, Vanguard King:gate2, First In:dawn, Point Man:slay
- Untouchable | +dodge15 +dr12 | Never-Touched:dodge, White Gloves:holy, Clean Uniform:ward, Parade Marshal:guard
- Word of Command | sig hit: stun.8, silence3 | Word-Giver:stun, One-Word King:frail, Sharp Tongue:bleed, Quiet Order:mimic
> Drillmaster | sword | +sum30 +hp10
>> Call Squires | person | act12 c30: sum squire n2 t16
- More Squires | sig +n1 | Squire-Father:horde, Full Barracks:many, Tent-Filler:muster, House of Swords:legion
- Trained Squires | sig +dmg70 | Swordmaster's Pride:champ, Old Tutor:host, Steel Nursery:might, Graduation Day:dusk
- Shield Squires | sig add: sum guard n1 t16 | Wall of Boys:guard, Shieldling Lord:gate2, Tall Rampart:bind, Small Mercy:ward
- Fire-Eaters | sig add: buff summons t12 +dmg40 +atk25 | Fire-Eater:fire, Brash Captain:anthem, Hot-Head Host:breed, Powder Boys:blast
>> Drill | drum | act10 c25: buff all t6 +dmg15 +crit8, buff summons t8 +dmg40
- Hard Drill | sig +dmg50; +hp15 | Hard Driller:years, Blister-Maker:grow, Sergeant of Stone:wall, Broken-In:regen
- Sword Drill | aura3: +phys20 | Blade Sergeant:war, Cutting Lesson:gore2, Measure Master:colours, Edge Tutor:open
- Shield Drill | aura3: +arm25 +dr5 | Shield Sergeant:guard, Lock-Step:bind, Turtle Lord:ward, Rim to Rim:thorn
- Shouting Match | sig hit: stun.5; sig add: nova1.2 r2 | Loudest Man:stun, Parade Thunder:storm, Barking Sergeant:hush, Echo Drill:echo
>> Levy | coins | act14 c25: sum soldier n2 t14, gold3
- Paid Soldiers | per gold x20: +dmg3; +gold20 | Paymaster General:gold, Mercenary King:champ, Coin and Blade:might, Deep Purse:keep
- Peasant Levy | sig +n3 -dmg40 | Peasant King:legion, Pitchfork Lord:horde, Sea of Hats:many, Harvest Army:breed
- Veteran Levy | sig +dmg80 +t30 | Old Soldiers:host, Grey Beards:dusk, Scarred Company:regen, Long Service:years
- Conscript Fire | on sdeath: burst1.6 fire r1.4 | Grim Conscript:fire, Spent Men:dark, Cannon Fodder:blast, Cold Arithmetic:exec
>> Champion | trophy | act18 c40: sum1.4 knight n1 t16, buff summons t8 +dmg30
- Champion's Shield | sig add: shield4 t8 summons; +sum20 | Shield of Champions:guard, Squire's Dream:ward, Big Brother:bind, Ringside Lord:mend
- Two Champions | sig +n1 -dmg20 | Duel-Maker:twin, Brother Knights:legion, Pair of Aces:crit, Left and Right:many
- Undying Champion | on sdeath cd8: sum knight n1 t10 | Ghost Champion:ghost, Ever-Champion:host, Grave Tourney:raise, Second Bout:echo
- Champion's Purse | on kill: gain5; sig +dmg40 | Prize-Fighter:gold, Tourney King:slay, Belt-Holder:might, Winner's Row:reap
> Conqueror | trident | +dmg15 +v.held20
>> Trample | horse | act7 c25: nova1.8 r2, slow25 t3
- Iron Hooves | sig +dmg40; sig hit: stun.6 | Iron-Hoofed:stun, Bell-Hooves:storm, Anvil Rider:splat, Farrier King:plate
- Ride Through | sig add: roll1.8, knock.6 | Rider-Through:knock, Lance-Head:pure, Gate-Crasher:hero, Wedge Lord:many
- Trample the Fallen | on kill: nova1.2 r1.8; +v.low30 | Bone-Trampler:exec, Harvest Rider:reap, Red Horse:bleed, Heap-Climber:blast
- Dust and Thunder | sig hit: blind30 t3, shock3 | Dust-and-Thunder:dusk, Storm Rider:leap, Cloud of Hooves:blind, Rolling Dark:dark
>> Subjugate | chain | act8 c30: multi1.6 n4, root1.6, weak25 t5
- Heavy Chains | sig +t50; sig hit: slow30 t4 | Chain Lord:root, Shackler:mire, Link-Counter:bind, Drag-King:pull
- Kneel | sig hit: stun.8; +v.root30 | Knee-Bender:stun, Crown-Taker:slay, Throne of Backs:frail, Bow or Break:brittle
- Turncoats | sig hit: charm3; sig -n2 | Turncoat King:charming, Silver Tongue:gold, Coat-Changer:mimic, New Banners:muster
- Tribute | sig hit: rob2; on kill: gain4 | Tribute-Taker:gold, Tribute Lord:mark, Wagon King:keep, Ransom-Holder:rally
>> Siege Orders | castle | act12 c30: rain.91 n7 r2.2, stun.3
- Heavier Stones | sig +dmg45 | Stone-Orderer:splat, Mangonel Lord:might, Siege-King:slay, Quarry Marshal:knock
- Fire Pots | sig kind:fire; sig hit: burn.4 t4 | Fire-Pot Lord:fire, Pitch-Pourer:oil, Red Sky:rain, Roof-Burner:blast
- Longer Range | sig +rng50 +n2; +rng20 | Far Siege:sight, Map-Maker:far, Horizon Breaker:wide, Second Hill:echo
- Undermine | sig hit: sunder20 t6, slow25 t3 | Underminer:brittle, Tunnel Marshal:frail, Sapper King:bomb, Rotten Wall:venom
>> Triumph | medal | act15 c35: buff all t8 +dmg25 +crit10, heal1.1 all, gold2
- Parade | sig +t40 -cd15 | Parade King:anthem, Flower-Strewn:mend, Brass and Gold:gold, Long Street:years
- Bloody Triumph | sig +dmg50; per kill x20: +dmg2 | Red Triumph:grow, Wreath of Teeth:bleed, Skull Procession:fear, Spoils-Sharer:war
- Eternal Triumph | sig add: shield2.5 t7 all | Eternal Crown:undy, Marble King:wall, Statue Lord:plate, Arch-Builder:standard
- Hubris | +dmg55 -dr15; sig +dmg30 | Proud King:glass, Sun-Challenger:holy, High Tower:lone, Fall-Waiter:brink
`;
