export default `
# Bard | guitar | aura3.1: +atk12
= anthem: aura3.8: +dmg18 +atk10; +res20
= encore: on sig 35%: again; +cdr10
= chorus: per ally x7: +heal8 +dmg8
= lullaby: sig hit: slow35 t4, stun.5; +v.slow25
= showstopper: on boss: reset; +v.boss50 +v.elite30
= rhythm: on nth4: rally5 all; +atk25
= harmony: aura3.4: +cdr14 +res15
= charmb: sig hit: charm2.5; +dodge10
= heckler: wither3.4: +weak22 +dull12
> War Singer | drum | aura3.1: +dmg8
>> Battle Hymn | trumpet | act10 c26: buff all t7 +dmg25 +atk10
- Louder Hymn | sig +dmg45 | Hymn-Shouter:anthem, Barracks Bard:might, Red-Cheeked Singer:war, Marching Mile:storming
- Longer Hymn | sig +t60 | Hymn-Lengthener:years, Ninety Verses:regen, All Night Long:dusk, Road Song:echo
- Bloody Hymn | sig add: buff all t7 +leech10 | Red Hymnist:leech, Butcher's Ballad:blood, Knife and Fiddle:bleed, Shared Cup Bard:bind
- Steel Hymn | sig add: buff all t7 +arm40 +dr6 | Steel Hymnist:guard, Anvil and Lute:plate, Helmet Drum:wall, Rivet Song:ward
>> War Drums | drum | act8 c24: nova1.2 r2.8, stun.5, buff all t5 +atk20
- Bigger Drum | sig +dmg45 +r20 | Drum-Beater:might, Thunder Bard:storm, House-Shaker Bard:splat, Skin and Sticks:wide
- Faster Beat | sig -cd30 | Beat-Quickener:quick, Double Time:swift, Sixteen to the Bar:rhythm, Hands Like Rain:free
- Fear the Drum | sig hit: fear1.2, weak20 t5 | Drum-Fearer:fear, Jungle Night:frail, Distant Army:heckler, Slow Boom:doom
- Heartbeat | sig add: heal1 all; aura3: +regen.6 | Heart-Drummer:mend, First Sound:regen, Two Pulses:twin, Chest to Chest:vital
>> Anthem of Heroes | flag | act15 c36: banner t9 r3.2 +dmg22 +crit12, rally12 all
- Prouder Anthem | sig +dmg40 | Anthem-Raiser:flag, Hand on Heart:bless, Kingdom's Treasure:gold, Tears at Dawn:dawn
- Sung Together | per ally x8: +dmg6; sig +r25 | All-Together Bard:chorus, Ten Thousand Voices:pack, Arm in Arm:bind, Everyone Knows It:mimic
- Old Heroes | sig add: sum knight n1 t12 | Hero-Rememberer:champ, Statue Song:host, Names on a Wall:raise, Ghost Regiment Bard:horde
- Last Stand | if last: +dmg40 +atk25; sig add: buff all t8 +dr12 | Last-Stander:brink, Broken Flagpole:undy, Song for the Wall:keep, Short Chorus:lone
>> Power Chord | bolt | act6 c22: cone2 storm r3, shock4, knock.4
- Louder Still | sig +dmg50 | Chord-Crusher:might, Turned to Thunder:splat, Broken-String Bard:blast, Window-Breaker Bard:brittle
- Ringing Loop | sig +echo40; sig hit: silence2 | Loop-Player:echo, Howling String Bard:hush, Ringing Room:encore, Static Bard:storm
- Solo | if alone: +dmg60; sig +crit30 | Solo-Player:lone, Centre Stage:crit, Kneeling Bard:open, Fire and Lightning:glass
- Rhythm Section | aura3: +atk10; sig +n1 | Section-Leader:rhythm, Steady Stamp:many, Close Harmony:pack, Bass Bard:mire
> Songweaver | note | +heal20 +res15
>> Song of Mending | note | act8 c26: heal1.6 all, hot.5 t6 all
- Sweeter Song | sig +dmg45 | Song-Sweetener:mend, Honey Voice:gold, Warm Milk Bard:regen, Mother's Tune:vital
- Second Verse | sig +echo40 | Verse-Doubler:echo, Same as the First:encore, Little Bit Louder:grow, Round-Singer:many
- Cleansing Song | sig add: cleanse all, buff all t6 +ward40 | Song-Cleanser:cleanse, Clear Bell Bard:holy, Rain Song:soak, Washday Singer:ward
- Song of Two | sig add: heal2.4 low | Duet-Singer:twin, Porch Swing:bind, Harmony Line:harmony, Old Couple:years
>> Rhapsody | harp | act12 c30: buff all t8 +cdr20 +crit10, rally10 all
- Brighter Rhapsody | sig +dmg35; aura3: +cdr6 | Rhapsody-Brightener:harmony, Sunlit Room Bard:dawn, Blue Lute:arc, Open Hands:haste
- Wandering Rhapsody | sig +t50 | Rhapsody-Wanderer:years, Long Improvisation:storming, Lost the Tune:mire, Found It Again:raise
- Rhapsody of Knives | sig add: buff all t8 +critx45 | Knife-Rhapsodist:crit, Sharp Keys:war, Staccato:swift, Cut-Glass Bard:exec
- Free Rhapsody | sig -cost50 -cd15; on sig: cool.6 | Rhapsody-Freer:free, Barefoot Bard:quick, Hat of Coins:rally, By Heart:prism
>> Encore | hand | act16 c34: cool2.5, rally18 all, buff all t6 +atk18
- Louder Applause | sig +dmg40 | Applause-Gatherer:encore, Standing Ovation:might, Roses on the Stage:thorn, Full Hall:showstopper
- One More Song | sig -cd35 | One More Bard:quick, Third Return:echo, Candles Relit:blind, Long Road Home:dusk
- Bring Them Back | on allydown cd25: revive45; sig add: heal1.6 all | Back-Bringer:raise, Curtain Call:twice, Not Over Yet:undy, Late Applause:bless
- Everyone Sings | sig add: sum dancer n2 t10 | Stage-Filler:horde, Grand Finale:host, Chorus Line:breed, Back-Row Dancer:mimic
>> Chorus | notes | act10 c28: multi.98 arcane n6, heal.98 all; per ally x6: +heal5
- More Voices | sig +n3 | Voice-Gatherer:many, Full Choir:chorus, Rafters Ringing:leap, Village Green:pack
- Higher Voices | sig +crit25; sig hit: silence1.5 | High-Voicer:hush, Shattered Goblet:brittle, Descant:far, Soprano Knife:crit
- Lower Voices | sig hit: slow30 t3, weak20 t4 | Low-Voicer:lullaby, Cellar Choir:dark, Slow Bell Bard:frail, Whale Song:stun
- Rounder Sound | sig +dmg40 | Sound-Rounder:might, Domed Ceiling:wide, Warm Hall:guard, Velvet Seats:ward
> Jester | mask | +dodge12 +gold15
>> Mockery | tongue | act7 c20: multi.97 n4, weak25 t5, taunt2.5
- Crueler Jokes | sig +dmg50; sig hit: sunder10 t5 | Joke-Sharpener:heckler, Low Blow:exec, Roast-Master:fire, Bitter Laugh:venom
- Bigger Audience | sig +n3 | Audience-Grower:many, Full House:wide, Loudest in the Room:splat, Tavern Table:pack
- Self-Mockery | +hp35 +dr10; sig add: heal2 self | Self-Mocker:guard, Falling Fool:thorn, Mud in the Eye:undy, Painted Tear:regen
- Rhyming Insults | sig +echo35; sig hit: silence1.5 | Insult-Rhymer:hush, Couplet Killer:twin, Quick Wit:quick, Last Word Bard:mark
>> Tumble | mask | act9 c22: nova1.5 r1.8, stun.7, buff self t4 +dodge40
- Cartwheel | sig +dmg45; sig hit: knock.8 | Cart-Wheeler:knock, Dizzy Fool:splat, Flying Boot:stun, Hay-Bale Hero:gold
- Handspring | sig -cd30 | Hand-Springer:quick, Boneless Fool:swift, Rope-Walker:dodge, Never Still:storming
- Juggling Knives | sig add: multi1 n4, bleed.3 t4 | Knife-Juggler:bleed, Dropped One:exec, Five in the Air:many, Flaming Clubs:fire
- Pratfall | on dodge: nova.8 r1.4; +dodge10 | Tumbling Fool:dodge, Tripping Bard:mire, Big Shoes:heckler, Trick Floor:bomb
>> Puppet Show | person | act13 c30: sum decoy n1 t9, sum dancer n1 t12
- Bigger Cast | sig +n1 | Puppet-Master:horde, Full Theatre:many, Box of Strings:host, Wooden Family:breed
- Master Puppet | sig +dmg70 | Puppet-Carver:champ, Real Boy:might, Painted King:mimic, Best Seat:gold
- Cut the Strings | on sdeath: burst2 r1.6, stun.6 | String-Cutter:blast, Dead Wood:bomb, Limp Arm:frail, Empty Stage:ghost
- Enemy Puppets | sig add: multi.4 n2, charm3 | Enemy-Puppeteer:charmb, Glove Lord:pull, Hidden Hand:hex, Dancing Bear:fear
>> Fool's Luck | dice | act7 c22: hit2.1; on sig 40%: heal2 all; on sig 40%: hit2.5 rand; on sig 15%: rally30 all
- Beginner's Luck | if first20: +dmg50 +heal30 | Luck-Beginner:dawn, Clean Shoes:free, First Throw:open, New Hat:gold
- Dumb Luck | sig +echo45 | Dumb-Lucky:echo, Happy Accident:prism, Found a Penny:keep, Slept Through Battle:regen
- Bad Luck | sig hit: hex5, blind30 t4 | Bad-Lucky:hex, Black Cat Bard:dark, Salt Over Shoulder:doom, Ladder-Walker:brittle
- All the Luck | +crit15; on crit 20% cd1: gold1 | All-Lucky:crit, Four-Leafed:grow, Born Lucky:holy, Heads Again:storming
> Dirge Singer | skull | +shadow20; wither3: +weak10
>> Funeral March | boot | act9 c26: nova1.3 shadow r2.8, slow40 t4, weak20 t4
- Slower March | sig hit: slow20 t4, stun.4 | March-Slower:lullaby, Muffled Drum:mire, Rain on the Coffin:soak, Long Black Line:stun
- Heavier March | sig +dmg55 | March-Leader:might, Lead Boots Bard:still, Six Pallbearers:slay, Closed Lid:doom
- March of the Dead | sig add: sum bones n2 t12 | Dead-Marcher:horde, Skull Parade:host, Rattle and Hum:breed, Everyone Comes:champ
- Last Respects | on kill: heal.8 all, rally4 all | Respect-Payer:reap, Flowers After:mend, Kind Words:bless, Wake Singer:rally
>> Banshee's Wail | megaphone | act10 c32: cone1.9 shadow r3.2, fear1.8, silence2
- Longer Wail | sig +t40 | Wail-Lengthener:fear, Moor at Night:dusk, No Breath Left:hush, Window Rattle:storming
- Sharper Wail | sig +dmg50; sig hit: sunder16 t6 | Wail-Sharpener:brittle, Glass Throat:glass, Bone-Splitter Bard:exec, Ice in the Ear:frost
- Wail of Names | sig hit: doom2.5 t5 | Name-Wailer:doom, Family Banshee:mark, Third Night:hex, Fulfilled Omen:prey
- Wail and Echo | sig +echo40 | Wail-Echoer:echo, Canyon Bard:wide, Empty House Bard:ghost, Answered Cry:encore
>> Lament | drop | act10 c26: heal2.8 low, blight.6 t6 strong
- Deeper Lament | sig +dmg45 | Lament-Deepener:mend, Long Grief:years, Ocean of Tears:soak, Sad Giant:vital
- Bitter Lament | sig +pot60 | Bitter-Lamenter:dark, Wormwood Bard:venom, Old Wound Bard:bleed, Unsent Letter:doom
- Shared Lament | sig +n1; sig add: heal.8 all | Shared-Lamenter:bind, Black Armband:pack, Holding Hands:guard, Candle Vigil:holy
- Angry Lament | if downs: +dmg60 +atk30; sig +dmg20 | Angry-Lamenter:brink, Broken Lute:blood, Who Shall Pay:prey, Vow at the Grave:raise
>> Dance of the Dead | crossbones | act14 c36: sum bones n3 t13, buff summons t10 +atk25
- Bigger Dance | sig +n2 | Dance-Caller:horde, Ballroom of Bones:host, Midnight Reel:storming, Whole Graveyard:breed
- Bone Champion | sig +dmg65 | Bone-Championed:champ, King Under Hill:might, Rattling Knight:brittle, Old Soldier Bard:years
- Exploding Bones | on sdeath: burst1.6 shadow r1.4 | Bone-Popper:blast, Ribs Everywhere:splat, Knuckle-Thrower:bomb, Marrow Bard:leech
- Dance to Death | sig add: multi.3 n4, charm2 | Death-Dancer:charmb, Red Shoes Bard:swift, Plague Year:wide, Last Waltz of All:exec
`;
