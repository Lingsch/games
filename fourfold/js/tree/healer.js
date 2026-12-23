// Fourfold: every skill of the healer. How a line is written: see DESIGN.md.
export default `
* 1
S Bard | guitar | arcane song | 2 01 | aura3.1: +atk12
S Shaman | tesla | storm hot shot:zap vel40 | 1 22 | every16: sum spirit n1 t12
S Torchbearer | flame | fire heal shot:fire | 0 02 | every9: buff all t4 +dmg15
S Oracle | eye | arcane heal shot:arc | 1 33 | +res15; every10: rally14 all
S Necromancer | crossbones | shadow drain | 3 22 | +sum10; on kill 25%: sum bones n1 t12
D Inquisitor | gavel | holy drain shot:light drain.5 af1.35 | 0 22 | +dmg22 -heal20; base add: mark6 t3
D Ember Prophet | campfire | fire drain shot:fire drain.55 | 0 23 | base add: burn.2 t3
D Thunder Priest | bolt | storm drain shot:zap vel60 chain1 drain.6 | 0 31 | +crit5; on crit: shock3
D Occultist | spiral | shadow drain | 3 30 | base add: blight.12 t4
D Moonkeeper | moon | arcane drain shot:arc drain.6 af1.4 rng4 | 1 33 | +crit8; on crit cd1: heal.6 low
H Priest | cross | holy heal | 0 00 | +heal10; on heal 15%: shield.8 t5
H Druid | leaf | poison hot | 1 00 | aura2.5: +regen.6 +thorns20
H Tidemender | wave | frost heal shot:ice | 1 30 | every8: heal.7 all; base add: soak2
H Field Medic | bandage | phys heal hp230 arm25 shot:arrow | 0 11 | +hp15; on wave: shield1.5 t9 all
H Blood Priest | drop | shadow heal shot:dark | 3 00 | +heal32; on heal: hurt.5
X Snow Priest | snow | frost drain shot:ice drain.6 | 1 22 | base add: chill1
X Witch | heptagram | shadow drain drain.65 | 3 11 | base add: hex2
X Thorn Druid | thorn | poison drain shot:seed drain.6 | 1 11 | base add: slow18 t2, poison.07 n1
X Dirge Singer | skull | shadow song | 2 33 | wither3: +weak10 +slow6
X Lightbinder | glare | holy drain shot:light drain.6 | 0 33 | base add: blind12 t2
* 2
S Good Shepherd | aura3: +hrec12 +dmg6
S War Singer | aura3.1: +dmg10 +crit3
S Choirleader | aura3: +cdr9 +res8
S Candle Keeper | +res25 +cdr5
S Spirit Guide | every15: sum spirit n1 t11
S Animal Friend | every16: sum stag n1 t12
S Blessing Hands | on nth4: buff low t5 +dmg25
S Banner of Faith | every14: banner t7 r2.6 +dmg10 +crit6
S Restless Dead | on kill 20%: sum bones n1 t12
S Inspiring Words | every9: rally12 all
S Lucky Charm | +gold20; aura3: +crit4
S Far Voice | +rng15 +area12
S Steady Faith | if calm: +cdr15 +heal10
S Kind Word | every7: cleanse low, gain6
D Righteous | +dmg22
D Hammer and Prayer | +dmg14 +arm20
D Zeal | +atk20
D Burning Faith | base add: burn.16 t3
D Shadowed Soul | base add: blight.12 t4
D Thorny | base add: poison.1 n1
D Judge of Kings | +v.elite30 +v.boss25
D Sharp Tongue | +crit10 +critx20
D Skipping Light | base +chain1
D Wide Light | base +splash35
D No Mercy | +v.low35 +crit4
D Head Start | +v.high30 +crit4
D Double Verse | on nth4: hit1
D Harm and Heal | +dmg12 +heal10
H Soft Hands | +heal20
H Quick Prayers | +heal8 +cdr10
H Strong Shoulders | +hp35 +arm20
H Overflowing Grace | flag overheal; +heal8
H Wells of Life | aura2.8: +regen.8
H Shielding Prayer | every8: shield1.2 t6 low
H Warding Song | aura3: +ward22 +arm12
H Deep Rooted | +regen1.5 +hp20
H First Aid | if hurtally: +heal30 +atk10
H Last Breath | on allydown cd20: heal1.5 all
H Watchful Nurse | every6: heal.6 low
H Blood Gift | +leech8 +hp10
X Cold Comfort | base add: chill1
X Weight of Sin | base add: slow18 t2
X Discouraging Words | wither3: +weak10
X Stripped of Pride | base add: sunder6 t4
X Blinding Halo | on nth4: blind30 t3
X Cross Look | base add: mark8 t3
X Little Curses | on nth3: hex3
X Vine Staff | on nth6: root1.3
X Bell Strike | on nth6: stun.7
X Thunder Prayer | base add: shock2
X Holy Water | base add: soak3
X Lamp Oil | base add: oil3
X Awful Truth | +crit5; on crit 30% cd3: fear1
X Vow of Silence | on nth5: silence2
* 3
S Resurrection | wings | act24 c50 downs: revive60, heal2 all; +hp15 | 0
> S Many Risen | sig +n1
> S Risen in Glory | on revive: buff all t10 +dmg25 +atk15; sig +dmg40
> S Never Lost | on allydown cd30: revive40
> H Between Deaths | +dmg25 +heal15; sig -cd30
S Guardian Angel | wings | act24 c45: sum angel n1 t18 | 0
> S Second Angel | sig +n1
> D Greater Angel | sig +dmg70
> D Fallen Angel | sig kind:shadow; on sdeath: nova3 shadow r2.2
> H Watchful Angel | if sum: +heal30; aura3: +dr10
S Wings of Light | feather | act13 c34: buff all t8 +atk15 +dmg15 +dodge8 | 0
> S Higher Still | sig +dmg35
> H Sheltering Wings | sig add: shield2 t8 all
> X Beating Wings | sig add: nova1.6 holy r2.6, knock1.2
> S Lasting Wings | sig +t60
S Ascension | crown | act20 c60: buff self t10 +holy70 +heal50 +atk25, stealth2; +hp15 | 0
> S Ever Higher | sig +t40
> S Bring Them With You | sig add: buff others t10 +dmg20 +atk10
> D Burning Glory | sig add: zone.9 holy r2 t6, burn.25 holy t3
> H Out of Reach | sig add: shield5 t10 self; +dodge15
S Spirit of the Grove | ghost | act15 c36: sum spirit n1 t16, heal1.4 all | 1
> D Elder Spirit | sig +dmg60
> S Two Spirits | sig +n1
> H Spirit Within | if sum: +heal35 +dmg20
> S Protective Spirit | sig add: buff all t10 +dr10 +ward25
S Stag Companion | deer | act13 c32: sum stag n1 t17; aura3: +atk8 | 1
> D White Stag | sig +dmg65
> S Herd | sig +n1
> H Stag of Light | sig kind:holy; sig add: heal1.8 all
> S Run with Them | sig add: buff all t8 +atk22
S Great Ape | gorilla | act17 c42: sum1.2 ape n1 t18 | 1
> D Silverback | sig +dmg65
> X Stone Thrower | sig hit: stun1; sig add: rain.9 phys n5 r2
> S Troop | sig +n1
> S Gentle Giant | aura3: +dr10 +regen.6
S Swarm of Wasps | bug | act14 c30: sum swarm n3 t13; on sdeath: heal.6 low | 1
> S Bigger Nest | sig +n2
> D Poison Stings | sig +dmg45; +poison20
> H Honey Bees | sig add: hot.7 t7 all
> X Angry Cloud | wither2.8: +dull20 +slow15
S Battle Hymn | trumpet | act10 c26: buff all t7 +dmg25 +atk10 | 2
> S Louder Hymn | sig +dmg45
> S Steel Hymn | sig add: buff all t7 +arm40 +dr6
S War Drums | drum | act8 c24: nova1.2 r2.8, stun.5, buff all t5 +atk20 | 2
> S Bigger Drum | sig +dmg45 +r20
> S Faster Beat | sig -cd30
> X Fear the Drum | sig hit: fear1.2, weak20 t5
> H Heartbeat | sig add: heal1 all; aura3: +regen.6
S Anthem of Heroes | flag | act15 c36: banner t9 r3.2 +dmg22 +crit12, rally12 all | 2
> S Prouder Anthem | sig +dmg40
> D Sung as One | per ally x8: +dmg6; sig +r25
> S Old Heroes | sig add: sum knight n1 t12
> S Last Stand | if last: +dmg40 +atk25; sig add: buff all t8 +dr12
S Rhapsody | harp | act12 c30: buff all t8 +cdr20 +crit10, rally10 all | 2
> S Brighter Rhapsody | sig +dmg35; aura3: +cdr6
> S Wandering Rhapsody | sig +t50
S Encore | hand | act16 c34: cool2.5, rally18 all, buff all t6 +atk18 | 2
> S Louder Applause | sig +dmg40
> S One More Song | sig -cd35
> S Bring Them Back | on allydown cd25: revive45; sig add: heal1.6 all
S Puppet Show | person | act13 c30: sum decoy n1 t9, sum dancer n1 t12 | 2
> S Bigger Cast | sig +n1
> D Master Puppet | sig +dmg70
> X Cut the Strings | on sdeath: burst2 r1.6, stun.6
> X Enemy Puppets | sig add: multi.4 n2, charm3
S Dance of the Dead | crossbones | act14 c36: sum bones n3 t13, buff summons t10 +atk25 | 2
> S Bigger Dance | sig +n2
> D Bone Champion | sig +dmg65
> D Exploding Bones | on sdeath: burst1.6 shadow r1.4
> X Dance to Death | sig add: multi.3 n4, charm2
S Pact in Blood | knife | act11 c10: hurt8, buff all t8 +dmg25 +leech6; +hp20 | 3
> S Sealed Deeper | sig add: hurt6; sig +dmg60
> S Everyone Signs | sig add: buff all t8 +atk15
> H Pact of Return | flag nodie; on down: heal3 all
S Raise Skeletons | crossbones | act12 c32: sum bones n2 t15 | 3
> S More Bones | sig +n2
> D Bigger Bones | sig +dmg65
> H Useful Bones | on sdeath: heal1.2 all, shield.8 t5 low
> D Bone Shrapnel | on sdeath: burst1.6 phys r1.4, bleed.3 t4
S Haunt | ghost | act12 c32: sum wraith n1 t15, multi.7 shadow n3, slow25 t4 | 3
> S Wider Haunting | sig +n1
> X Colder Ghosts | sig kind:frost; sig hit: chill2
> H Friendly Ghosts | aura3: +dodge10 +dr6; if sum: +heal25
> D Vengeful Ghosts | sig +dmg60; if downs: +dmg40
S Army of the Dead | skull | act20 c60: sum bones n5 t14, buff summons t10 +dmg20 | 3
> S Bigger Army | sig +n3
> D Armored Dead | sig +dmg55
> S Marching Dead | sig add: buff summons t12 +atk60
S Blessing of Might | fist | act9 c26: buff tank t8 +dmg40 +atk15 +thorns30
S Storm Totem | tesla | act14 c34: sum spark n1 t14, buff all t7 +atk15
S Prayer Wheel | hourglass | act12 c18: rally25 all, cool1
S Blessing of Fire | flame | act11 c28: buff all t7 +dmg20, burst1 fire r1.4
D Smite | hammer | act5 c18: hit2.8 holy, stun.4; +dmg20 | 0
> D Harder Smite | sig +dmg50
> H Healing Smite | flag dmgheal35
> D Smite Them All | sig +chain3
D Consecration | sun | act12 c34: zone.96 holy r2 t7, weak15 t2; +hp15 | 0
> D Holier Ground | sig +dmg50
> S Safe Ground | sig add: banner t7 r2.2 +dr15 +regen.8
> D Wide Ground | sig +r45
D Holy Fire | flame | act6 c24: hit1.7 holy, burn.75 holy t5 | 0
> D Hotter Faith | sig +pot50
> D Spreading Faith | sig hit: spread burn r2; sig +n1
> X Purging Fire | sig hit: dispel, sunder18 t6
> X Confession | sig hit: weak30 t6, silence2.5
D Judgment | scales | act8 c36: hit5.2 holy strong, mark20 t7 | 0
> D Harsher Judgment | sig +dmg55
> D Fast Verdict | sig -cd35
> D Weighed and Wanting | +v.low50; sig hit: execute10
D Exorcism | ghost | act6 c30: hit4.8 holy strong, silence4, dispel; +v.elite30 | 0
> X Cast Out | sig hit: knock1.8, sunder20 t6
> X Bind the Devil | sig hit: root2; sig +dmg20
> X Turn the Devil | sig hit: charm3
D Radiance | halo | act7 c28: multi1.5 holy n4, heal.8 all | 0
> D More Rays | sig +n3
> H Warmer Rays | sig add: hot.5 t5 all
> H Fiercer Rays | sig +dmg45; flag healdmg30
> D Colored Rays | flag kindall; sig +dmg15
D Thornlash | whip | act5 c20: line1.9 poison, bleed.35 t4 | 1
> D Longer Lash | sig +rng50 +dmg20
> D Three Lashes | sig +n2
> X Barbed Lash | sig hit: sunder12 t5, bleed.25 t4
> H Lash of Life | sig +leech45; flag dmgheal25
D Poison Ivy | clover | act9 c28: multi.7 poison n5, poison.2 n4, weak15 t5 | 1
> D Worse Rash | sig +pot50
> D Climbing Ivy | sig hit: spread poison r2; sig +n1
> X Sleepy Poppies | sig hit: stun.8, slow25 t4
> D Bitter Vine | sig +dmg45; +pen15
D Jaguar Form | cat | act12 c30: buff self t9 +atk60 +crit25 +dmg25, stealth2; +leech6 | 1
> D Black Jaguar | sig +dmg40; +v.high35
> X Pouncing | sig add: hit2.8 weak, stun.8
> H Long Hunt | sig +t50; on kill: heal2 self
> S Mother Cat | sig add: sum cat n2 t9
D Moonfire | moon | act5 c20: hit2.3 arcane, burn.45 arcane t6 | 1
> D Full Moon | sig +dmg45 +pot30
> D Half Moon | sig +n1
> S Moonlit Path | sig hit: slow35 t4; aura3: +atk8
> X Mad Moon | sig hit: charm1.2, hex4
D Starfall | star | act11 c40: rain.94 arcane n9 r2.6 | 1
> D More Stars | sig +n4
> X Heavier Stars | sig +dmg50; sig hit: stun.3
> H Kind Stars | sig add: heal1.8 all; flag dmgheal15
> X Cold Stars | sig kind:frost; sig hit: chill1
D Power Chord | bolt | act6 c22: cone2 storm r3, shock4, knock.4 | 2
D Chorus | notes | act10 c28: multi.98 arcane n6, heal.98 all; per ally x6: +heal5 | 2
> D More Voices | sig +n3
> X Higher Voices | sig +crit25; sig hit: silence1.5
> X Lower Voices | sig hit: slow30 t3, weak20 t4
> D Fuller Sound | sig +dmg40
D Fool's Luck | dice | act7 c22: hit2.1; on sig 40%: heal2.3 all; on sig 40%: hit2.7 rand | 2
> H Beginner's Luck | if first20: +dmg50 +heal30
> D Dumb Luck | sig +echo45
> X Bad Luck | sig hit: hex5, blind30 t4
> D All the Luck | +crit15; on crit 20% cd1: gold1
D Drain Life | drop | act5 c20: hit2.2 shadow, heal1.4 low | 3
> D Deeper Drain | sig +dmg50
> D Drain Many | sig +n2
> S Drain Strength | sig hit: weak30 t5; sig add: buff low t6 +dmg20
> H Overflow | flag overheal; sig +dmg20
D Soul Siphon | ghost | act10 c30: multi1.4 shadow n5, heal1 all | 3
> D Wider Siphon | sig +n3
> D Stronger Siphon | sig +dmg45
> D Siphon Soul | on kill: grow x60 +shadow1 +heal1
> S Siphon Speed | sig hit: slow30 t4; sig add: buff all t5 +atk18
D Feast | fang | act13 c36: burst2.4 shadow r1.8, blight.5 t6, heal1.6 all | 3
> D Wider Feast | sig +r45
> H Leftovers | on kill 40%: heal1.2 low, gain6
> D Never Enough | sig -cd30
D Shadow Bolt | orb | act4 c16: hit2.7 shadow, blight.28 t4 | 3
> D Twin Bolts | sig +n1
D Void Rift | portal | act13 c38: zone1 shadow r1.9 t6, pull.5, weak20 t2 | 3
> D Wider Rift | sig +r45
> X Deeper Rift | sig +dmg50; sig hit: sunder14 t4
> S Things from the Rift | sig add: sum eye n2 t12
> D Closing Rift | sig add: burst2.8 shadow r2
D Cleansing Fire | flame | act7 c26: burst1.8 fire r1.5, burn.35 t4
D Storm's Verdict | bolt | act7 c28: chain2 storm n5
D Frozen Tears | drop | act6 c24: hit3.1 frost, chill2
D Arcane Psalm | atom | act8 c28: multi1.5 arcane n5
H Greater Heal | heart | act6 c25: heal4 low | 0
> H Greatest Heal | sig +dmg50 +cost15
> H Two Hands | sig +n1
> H Quick Mercy | sig -cd30
> H Leftover Light | flag overheal; sig +dmg20
H Holy Circle | halo | act12 c40: heal1.8 all, burst1.4 holy r1.6 | 0
> S Wider Circle | aura4: +hrec15; sig +dmg25 +r30
> H Brighter Circle | sig +dmg50
> H Lasting Circle | sig add: hot.6 t8 all
> D Burning Circle | sig hit: burn.6 t5; flag healdmg25
H Miracle | sparkle | act19 c60: heal3.2 party, cleanse party, shield2.2 t6 party | 0
> H Greater Miracle | sig +dmg45
> H Everyday Miracle | sig -cd35 -dmg15
> X Terrible Miracle | sig add: nova3 holy r3, blind60 t4
> H Hidden Miracle | on low: heal8 self; sig add: buff party t8 +dr15
H Holy Shield | shieldb | act8 c28: shield4.8 t7 low | 0
> H Thicker Light | sig +dmg50
> S Blessed Thorns | sig add: buff low t7 +thorns120
> D Bursting Shield | on shield: burst1.2 holy r1.5 near; sig +dmg15
> H Shield Them All | sig +n2 -dmg20
H Martyrdom | candle | act14 c20: hurt15, heal5 low, buff all t8 +dmg20; +hp25 | 0
> H Deeper Wounds | sig add: hurt10; sig +dmg60
> H Willing Sacrifice | on hurt 25% cd2: heal1.6 all
> H Not Yet | flag undying; if hp<40: +heal60 +dr15
H Rejuvenate | leaf | act6 c22: hot.75 t8 low, hot.75 t8 tank | 1
> H Deeper Roots | sig +dmg45
> H Many Leaves | sig +n1; sig add: hot.4 t6 all
> H Rising Sap | sig add: shield1.4 t6 low
> H Bloom | on kill: hot1 t5 low; sig -cd20
H Wild Growth | oak | act11 c34: hot.83 t8 all; aura3: +hrec10 | 1
> H Wilder | sig +dmg45
> H Longer Summer | sig +t60
> S Growing Strong | sig add: buff all t8 +dmg16 +arm20
> X Choking Vines | sig add: nova.8 poison r3, root1
H Tranquility | wave | act15 c46: heal3.2 all, hot.6 t6 all, cleanse all | 1
> H Deeper Calm | sig +dmg45
> X Calm the Beasts | sig add: nova0 r3.2, charm2, weak30 t6
> H Sooner Calm | sig -cd30
> D Rain of Leaves | sig add: rain.8 poison n8 r2.4
H Lunar Shield | shieldb | act10 c30: shield2.4 t8 all; if late: +shp30 | 1
> H Brighter Shield | sig +dmg45
> S Shield of Thorns | sig add: buff all t8 +thorns70
> H Waxing Shield | sig add: hot.6 t7 all
> X Falling Shield | sig add: nova1.4 arcane r2.6, blind30 t3
H Tides | wave | act12 c34: roll1 frost, soak5, heal1 all | 1
> H Spring Tide | sig +dmg45; +heal15
> H Ebb and Flow | sig +echo40
> X Salt Water | sig hit: sunder14 t6; sig add: cleanse all
> X Deep Water | sig hit: slow40 t4, silence2
H Song of Mending | note | act8 c26: heal1.6 all, hot.5 t6 all | 2
> H Sweeter Song | sig +dmg45
> H Second Verse | sig +echo40
> S Cleansing Song | sig add: cleanse all, buff all t6 +ward40
> H Song of Two | sig add: heal2.4 low
H Lament | drop | act10 c26: heal3.4 low, blight.7 t6 strong | 2
> H Deeper Lament | sig +dmg45
> D Bitter Lament | sig +pot60
> H Shared Lament | sig +n1; sig add: heal.8 all
> D Angry Lament | if downs: +dmg60 +atk30; sig +dmg20
H Bone Shield | torso | act10 c26: shield2 t8 all, buff all t8 +thorns40; +arm20 | 3
> H Thicker Bones | sig +dmg50
> S Sharp Bones | sig add: buff all t8 +thorns90
> D Bursting Bones | on shield 50% cd.5: burst1.2 shadow r1.4 near
H Wave of Renewal | wave | act10 c34: heal1.5 all, cleanse all
H Cauterize | flame | act6 c24: heal3.1 low, burst.8 fire r1.2
H Blood Transfusion | drop | act8 c18: hurt6, heal4.6 low
H Stitch and Splint | bandage | act7 c22: heal2.4 low, buff low t6 +dr15
H Halo | halo | act12 c34: shield1.6 t7 all, hot.3 t7 all
X Searing Light | sun | act9 c28: cone1.5 holy r3, blind60 t4 | 0
> X Brighter Still | sig +dmg45; sig hit: stun.5
> S Light in the Dark | sig add: buff all t6 +crit15 +dmg10
> X Look Away | sig hit: fear1.4
> D See Clearly | +pen20 +rng15; sig +r25
X Entangle | vine | act8 c26: burst1.2 poison r1.4, root1.8 | 1
> D Tighter Vines | sig +t45; +v.root20
> D Thorned Vines | sig hit: bleed.5 t5
> X Wide Roots | sig +r55
> D Hungry Vines | sig +dmg55; sig hit: poison.2 n2
X Bramble Wall | thorn | act15 c30: zone.73 poison r1.7 t7, slow40 t2, bleed.13 t3 | 1
> D Higher Hedge | sig +dmg45
> X Creeping Bramble | sig +r45 +t25
> S Living Fence | aura2.8: +thorns60 +arm15
> D Fire in the Bramble | sig kind:fire; sig hit: burn.35 t4
X Mockery | tongue | act7 c20: multi.97 n4, weak25 t5, taunt2.5 | 2
> X Crueler Jokes | sig +dmg50; sig hit: sunder10 t5
> X Bigger Audience | sig +n3
> H Self-Mockery | +hp35 +dr10; sig add: heal2 self
X Tumble | mask | act9 c22: nova1.5 r1.8, stun.7, buff self t4 +dodge40 | 2
> X Cartwheel | sig +dmg45; sig hit: knock.8
> X Handspring | sig -cd30
> D Juggling Knives | sig add: multi1 n4, bleed.3 t4
> H Pratfall | on dodge: nova.8 r1.4; +dodge10
X Funeral March | boot | act9 c26: nova1.3 shadow r2.8, slow40 t4, weak20 t4 | 2
> X Slower March | sig hit: slow20 t4, stun.4
> D Heavier March | sig +dmg55
> S March of the Dead | sig add: sum bones n2 t12
> H Last Respects | on kill: heal.8 all, rally4 all
X Banshee's Wail | megaphone | act10 c32: cone1.9 shadow r3.2, fear1.8, silence2 | 2
> X Longer Wail | sig +t40
> X Sharper Wail | sig +dmg50; sig hit: sunder16 t6
> X Wail of Names | sig hit: doom2.5 t5
> X Wail and Echo | sig +echo40
X Curse of Weakness | hand | act7 c22: multi.7 shadow n4, hex6, weak30 t6 | 3
> X Weaker Still | sig hit: weak20 t6, sunder12 t6
> X Longer Curse | sig +t50; sig +dmg30
> D Spreading Curse | sig hit: spread hex r2.4; sig +n1
> S Kind Curse | sig add: buff all t6 +dr12
X Evil Eye | eye | act7 c26: hit2.4 shadow strong, mark25 t7, slow30 t5 | 3
> D Sharper Eye | sig +dmg55; +v.mark20
> X Many Eyes | sig +n2
> X Petrify | sig hit: stun1.4, brittle4
> S Eye That Follows | sig add: sum eye n1 t12
X Voodoo Doll | yarn | act10 c30: hit1.1 shadow strong, hex7, doom3 t5 | 3
> D More Pins | sig +dmg45; sig hit: bleed.5 t5
> D Burn the Doll | sig hit: burn.7 shadow t5
> H Doll of a Friend | sig add: shield2.4 t7 low, heal1.8 low
X Jinx | cat | act6 c20: chain1.3 shadow n4, hex4, blind25 t3 | 3
> X Bad Penny | sig +n3
> D Worse Luck | sig +dmg45; +v.hex20
> X Twice Unlucky | sig +echo40
X Whispers of Madness | brain | act10 c32: multi.8 shadow n4, charm2.2, silence2 | 3
> X Louder Whispers | sig +n2
> X Longer Madness | sig +t50
> X Truer Whispers | sig +dmg50; sig hit: mark20 t6
X Eclipse | eclipse | act16 c48: nova2.6 shadow r3.2, blind50 t5, buff all t7 +leech8 | 3
> D Total Eclipse | sig +dmg55
> X Long Eclipse | sig +t50; sig +r25
> H Red Eclipse | sig hit: bleed.6 t6; sig add: heal1.4 all
> H Ring of Light | sig kind:holy; sig add: shield2 t7 all
X Frost Sermon | snow | act9 c28: nova.9 frost r2.6, chill3
X Thunder Bell | bell | act9 c28: nova1 storm r2.4, stun.7
X Quiet, Please | lips | act8 c22: nova0 r3, silence3, slow25 t4
X Sleep Song | notes | act12 c32: nova0 r2.6, stun1.6
X Sap Strength | leaf | act7 c24: multi.8 poison n4, weak25 t6
X Blinding Dawn | sun | act10 c28: nova.9 holy r2.6, blind45 t4, mark10 t4
X Smoke and Incense | cloud | act11 c28: zone.4 fire r2 t6, blind30 t2, weak15 t2
* 4
S Blessing | sig add: buff all t6 +dmg15 +atk8
S Raised Voices | sig add: rally16 all
S Made Clean | sig add: cleanse all; sig -cd15
S Hopeful | sig -cost35 +gain8
S Hand to the Fallen | on allydown cd25: revive40
S Spirit's Help | sig add: sum spirit n1 t9
S Hymn | sig add: banner t6 r2.6 +dmg12 +crit8
S Often Prayed | sig -cd30
* 6
S Great Choir | aura3.4: +dmg14 +atk8
S Holy Order | aura3.2: +cdr14 +res12
S Gathering of Spirits | every13: sum spirit n1 t13; +sum15
S Procession | every13: banner t9 r3 +atk14 +regen1.2
S Chain of Blessings | on nth3: buff low t6 +dmg30 +atk10
S Deep Faith | +res55; sig -cost25
S Unity | per ally x7: +heal5 +dmg5
S Grave Choir | on kill 30%: sum bones n1 t13; +sum20
S Raise the Fallen | on allydown cd25: revive45; +cdr8
S Battle Rhythm | on nth5: rally8 all; +atk12
S Faith Without Borders | +rng25 +area20
S Answered Prayers | sig +free25; +res10
S Shared Strength | aura3: +hp12 +dmg8
D Fury of the Faithful | +dmg48 -heal15
D Swift Sentence | +atk35
D Flames of Faith | +v.burn35; base add: burn.2 t3
D Creeping Dark | +v.blight35; base add: blight.15 t4
D Poisoned Chalice | +pot50; base add: poison.1 n1
D Judge and Jury | +v.boss45 +v.elite45
D Piercing Truth | +crit16 +critx40
D Light That Leaps | base +chain2
D Blast of Glory | base +splash60
D Final Rites | +v.low60; on kill: gain6
D Cast the First Stone | +v.high50 +crit6
D Two Voices | on nth3: hit1
D Pain Shared | flag healdmg50; +dmg10
D Storm of Faith | +v.shock30; base add: shock2
H Saintly | +heal40
H Rapid Relief | +heal15 +cdr16 +atk10
H Pillar of Strength | +hp55 +arm40
H Cup Runs Over | flag overheal; +heal22
H Spring of Life | aura3: +regen1.2
H Shield of Faith | every8: shield1.8 t6 low; +shp20
H Sacred Ground | aura3: +dr8 +ward20
H Emergency | if hurtally: +heal55 +atk20
H Not Today | flag nodie; +hp20
H Vampire's Kiss | +leech15 +hp15
H Clean Hands | every7: cleanse all, heal.4 all
H Long Life | +regen3 +hp30
H Critical Care | +crit15; on crit cd1: heal.7 low
X Frozen Hearts | base add: chill1; wither3: +slow12
X Burden of Guilt | base add: slow30 t3; +v.slow20
X Crushing Despair | wither3.2: +weak20
X Broken Vows | base add: sunder12 t5
X Blinding Grace | on nth3: blind35 t3; +v.blind25
X Mark of Judgment | base add: mark13 t4
X Coven | base add: hex3; +v.hex25
X Strangling Vines | on nth5: root1.4; +v.root30
X Great Bell | on nth5: stun1; +v.stun20
X Storm Psalm | base add: shock3; on nth4: hit.7 storm
X Flood of Tears | base add: soak4; wither2.6: +slow10
X Burning Incense | base add: oil4; on nth3: burn.5 t4
X Dread Sermon | on enter 20% cd3: fear1.3
X Silent Prayer | on nth4: silence3, weak10 t3
X Frail Flesh | wither3: +frail15
* 7
S Anthem of the Ages | @anthem2
S Encore Without End | @encore
S Chorus of Many | @chorus
D Showstopper | @showstopper
S Rhythm of War | @rhythm
S Harmony | @harmony
S Ritual of Power | @ritual
S Blood Bargain | on allydown: reset, rally30 all, buff all t10 +dmg30
S Dark Pact | @pact
S Saint of the Fallen | on allydown cd20: revive55; +hp20
S Guardian of the Grove | @grovekin
S Angel's Call | @champ
S Spirit Army | @horde
S Eternal Company | @host
S High Blessing | @bless
S War Priest | @war
S Holy Haste | @haste
S Standard of Faith | @flag
S Rally the Faithful | @rally
S Echo of Heaven | @mimic
S Golden Idol | @gold
S Turning Seasons | @seasons
D Wrathful Saint | @wrathful
D Sunfire | @sunfire
D Moonlit | @moonlit
D Everlasting Torment | @entropy
D Pollen Storm | @pollen
D Hammer of Judgment | @might
D Angel of Death | @exec
D Vengeance | @slay
D Chain of Judgment | @leap
D Rain of Light | @rain
D Purest Light | @pure
D Burst of Glory | @blast
D Many Voices | @many
D Glass Halo | @glass
D Repeat After Me | @echo
D Baptism of Fire | @fire
D Baptism of Thunder | @storm
D Baptism of Light | @holy
D Baptism of Night | @dark
D Baptism of Stars | @arc
D Baptism of Thorns | @venom
D Soul Feast | @soulfeast
H Living Miracle | @miracle
H Sanctuary | @sanctuary
H Martyr's Crown | @martyr
H Bulwark of Faith | @bulwarkh
H Endless Spring | @wildgrowth
H Barkskin | @barkskin
H Vigil | @vigil
H Graveward | aura3: +dr6 +ward20; on low: shield4 t7 self, nova0 r2.6, fear1.5
H Healing for All | @mend
H Shield of Dawn | @ward
H Purification | @cleanse
H Deathless Faith | @undy
H Endless Renewal | @regen
H Spirit Healer | @ghost
H Halo of Thorns | @thorn
H Hearts as One | @bind
H Keeper of Hope | @keep
H Old Faith | @years
H Blood of the Saints | @leech
H Give Everything | +heal80; on heal: hurt1.2
X Lullaby | @lullaby
X Crowd of Hecklers | @heckler
X Cursebearer | @cursebearer
X Third Eye | @thirdeye
X Winter Sermon | @winterd
X Overgrown | @overgrown
X Crown of Brambles | @bramble
X Fear of Heaven | @fear
X Silence in Church | @hush
X Weight of the World | @mire
X Frail and Fallen | @frail
X Struck Dumb | @stun
X Bound by Roots | @root
X Endless Hexes | @hex
X Day of Doom | @doom
X Judged and Marked | @mark
X Blinded by Faith | @blind
X Drowned Sinners | @soak
X Burning Sins | @oil
X Shattered Souls | @brittle
X Turned Hearts | @charmh
X Banished | @knock
X Baptism of Ice | @frost
* names
Bard: Virtuoso, War Drummer, Songmender, Satirist, Skald, Battlesinger, Troubadour, Loudmouth, Choirmaster, Hymnist, Balladeer, Harpist, Ringmaster, Acrobat, Fool, Puppeteer
Shaman: Spiritcaller, Stormshaman, Spiritmender, Totemist, Thundercaller, Stormspeaker, Ancestor Warden, Skyspeaker, Elder Shaman, Rain Dancer, Spirit Walker, Fogspeaker, Omenkeeper, Bolt Speaker, Dreamcatcher, Stormbinder
Torchbearer: Beaconlord, Flamebearer, Lampkeeper, Smokepriest, Firesinger, Pyrepriest, Candlebearer, Brandbearer, Hearthmender, Lightkeeper, Warmheart, Incensekeeper, Signalkeeper, Fire Preacher, Emberpriest, Ashpriest
Oracle: Seer, Foreseer, Dreamreader, Soothsayer, Truthspeaker, Fatecaller, Farseer, Mindreader, Visionary, Prophet, Sage, Dreamweaver, Riddlekeeper, Doomseer, Cardreader, Mindbreaker
Necromancer: Lich, Bonecaller, Medium, Gravecaller, Deathspeaker, Reaper, Boneguard, Soulharvester, Cryptkeeper, Bonelancer, Undertaker, Ghostkeeper, Wraithcaller, Deathmonger, Embalmer, Gravelord
Inquisitor: High Inquisitor, Justicar, Absolver, Exorcist, Zealot, Smiter, Battle Priest, Condemner, Consecrator, Hammerpriest, Martyr, Questioner, Magistrate, High Judge, Purger, Tribunal
Ember Prophet: Firespeaker, Flameprophet, Phoenix Priest, Ashprophet, Firedancer, Pyreprophet, Flameheart, Brimstoner, Kindler, Cauterizer, Emberkeeper, Smokereader, Pyrekeeper, Cinderpriest, Coalbearer, Scourge
Thunder Priest: Thunderspeaker, Stormpriest, Rainbringer, Stormcantor, Tempest Priest, Thunderjudge, Cloudpriest, Shockpriest, Storm Abbot, Sparkpriest, Skypriest, Stormsinger, Thunderprophet, Boltpriest, Bellkeeper, Skyjudge
Occultist: Voidpriest, Devourer, Soulbinder, Riftwalker, Warlock, Souleater, Lifedrinker, Nightpriest, Soulkeeper, Shadowpriest, Soulmender, Veilkeeper, Whisperer, Soulflayer, Dusk Priest, Nightwhisperer
Moonkeeper: Star Druid, Moonpiercer, Moonpriest, Moonsinger, Moondancer, Starpriest, Moonguard, Crescent, Lunar Sage, Nightingale, Moonheart, Dreamkeeper, Tidewatcher, Eclipse Priest, Moonmender, Mooneater
Priest: High Priest, Hierophant, Miracle Worker, Abbot, Bishop, Sun Priest, Cleric, Shriver, Resurrector, Lifebringer, Saint, Almsgiver, Cardinal, Preacher, Comforter, Pardoner
Druid: Stag Druid, Ape Druid, Rejuvenator, Rootbinder, Shapeshifter, Jaguar Druid, Bear Druid, Nettle Druid, Grovespeaker, Wildclaw, Lifebloom, Hedgekeeper, Hivekeeper, Wasp Druid, Ivy Druid, Swamp Druid
Tidemender: Rainspeaker, Wavecaller, Riverpriest, Fogpriest, Tidepriest, Tidelancer, Spring Priest, Floodbringer, Wellpriest, Dewbringer, Seamender, Mistmender, Raincantor, Glacier Priest, Lighthouse Keeper, Drowned Priest
Field Medic: Chief Medic, Combat Medic, Surgeon, Bonesetter, Battle Surgeon, Sawbones, Barber Surgeon, Anatomist, Stretcher Bearer, Triage Master, Lifesaver, Anesthetist, Camp Doctor, Leech Doctor, Bandager, Plague Doctor
Blood Priest: Blood Bishop, Blood Zealot, Bloodgiver, Blood Oracle, Crimson Priest, Sacrificer, Red Saint, Blood Witch, Blood Abbot, Blood Cantor, Heartgiver, Blood Binder, Red Prophet, Blood Judge, Transfuser, Blood Curser
Snow Priest: Winter Priest, Frostpriest, Snowmender, Blizzard Priest, Winter Cantor, Iceprophet, Snow Monk, Frost Judge, White Abbot, Hailpriest, Snowlight, Frostsong, Winter Oracle, Rimepriest, Cold Comforter, Silent Snow
Witch: Grand Witch, Curseweaver, Hedge Witch, Voodoo Priest, Broomrider, Swamp Witch, Bone Witch, Eyebiter, Cauldron Keeper, Night Witch, White Witch, Potion Witch, Charmspeaker, Doomwitch, Cat Witch, Nightmare Witch
Thorn Druid: Bramblekeeper, Thornlasher, Rosekeeper, Vinekeeper, Ivylord, Thornpriest, Cactus Druid, Poison Gardener, Hedgepriest, Thistle Druid, Rosemender, Mosskeeper, Fungus Druid, Nettlelasher, Willow Druid, Strangleroot
Dirge Singer: Elegist, Deathdrummer, Mourner, Banshee, Grave Dancer, Doomsinger, Black Bard, Screamer, Funeral Priest, Gravesinger, Keener, Weeper, Dirgemaster, Shrieker, Consoler, Wailer
Lightbinder: Lightweaver, Lightspear, Lightmender, Lightwarden, Seraph, Valkyrie, Halo Priest, Flashpriest, Halobearer, Radiant, Ascendant, Glowkeeper, Dawnpriest, Prism Priest, Twilight Priest, Sunblinder
`;
