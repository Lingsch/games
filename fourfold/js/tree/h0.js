export default `
# Priest | heart | +heal10; on heal 15%: shield.8 t5
= martyr: flag intercept30; +hp50; on hurt cd1: heal.8 low
= sanctuary: sig add: banner t7 r2.8 +dr18 +regen1
= wrathful: flag healdmg90; +holy35
= miracle: on heal 12%: heal3 low, cleanse low; +heal20
= bulwarkh: aura3.3: +arm30 +ward30 +shp25
= sunfire: base add: burn.3 holy t4; +v.burn25
= saint: +heal35; on allydown cd25: revive50
= burnseye: sig hit: burn.6 holy t4; +v.blind45
= contractor: +v.boss50 +v.mark25; sig +dmg20
= charmh: sig hit: charm2.5; +holy30
= vigil: if calm: +heal40 +dmg40; +regen1.2
> High Priest | cross | +heal15 +res10
>> Greater Heal | heart | act6 c25: heal4 low
- Greatest Heal | sig +dmg50 +cost15 | Great-Healer:saint, Deep Mercy:mend, Heavy Kindness:vital, Well of Light:years
- Two Hands | sig +n1 | Two-Handed Priest:many, Left and Right Mercy:twin, Shared Loaf:pack, Even Kindness:bind
- Quick Mercy | sig -cd30 | Quick-Merciful:quick, Bedside Runner:swift, No-Wait Priest:free, First to the Door:dawn
- Leftover Light | flag overheal; sig +dmg20 | Light-Saver:aegis, Candle Drawer:ward, Second Helping:echo, Full Cup:guard
>> Holy Circle | halo | act12 c40: heal1.8 all, burst1.4 holy r1.6
- Wider Circle | aura4: +hrec15; sig +dmg25 +r30 | Circle-Widener:wide, Open Church:sight, Ring of Hands:rally, Village Priest:keep
- Brighter Circle | sig +dmg50 | Circle-Brightener:might, High Window:holy, Gold Leaf:gold, Noon Mass:dawn
- Lasting Circle | sig add: hot.6 t8 all | Circle-Keeper:regen, Slow Blessing:years, Warm Stone Floor:mend, Evening Prayer:dusk
- Burning Circle | sig hit: burn.6 t5; flag healdmg25 | Circle-Burner:sunfire, Hot Coals Priest:fire, Lit Altar:wrathful, Incense and Fire:blind
>> Resurrection | wings | act24 c50 downs: revive60, heal2 all; +hp15
- Many Risen | sig +n1 | Many-Raiser:raise, Whole Churchyard:host, Family Reunion:pack, Trumpet Priest:rally
- Risen in Glory | on revive: buff all t10 +dmg25 +atk15; sig +dmg40 | Glory-Raiser:war, Easter Morning:bless, White Robes:holy, Opened Tomb:flag
- Never Lost | on allydown cd30: revive40 | Never-Loser:saint, Held Rope:bind, Net Under All:guard, Second Bell:twice
- Between Deaths | +dmg25 +heal15; sig -cd30 | Life-Between:regen, Waiting Room Priest:vigil, Daily Bread:mend, Unhurried Saint:still
>> Miracle | sparkle | act19 c60: heal3.2 party, cleanse party, shield2.2 t6 party
- Greater Miracle | sig +dmg45 | Miracle-Worker:miracle, Water into Wine:gold, Mountain-Mover:might, Loaves and Fishes:breed
- Everyday Miracle | sig -cd35 -dmg15 | Daily Miracle:quick, Small Mercies:rally, Found Keys:free, Chalice Priest:storming
- Terrible Miracle | sig add: nova3 holy r3, blind60 t4 | Terror-Saint:fear, Pillar of Salt:brittle, Parted Sea:knock, Darkness at Noon:hex
- Hidden Miracle | on low: heal8 self; sig add: buff party t8 +dr15 | Hidden Saint:undy, Quiet Miracle:ghost, Beggar King:keep, Unthanked:ward
> Templar | shieldb | +hp35 +arm25 +block1; base +splash25
>> Holy Shield | shieldb | act8 c28: shield4 t7 low
- Thicker Light | sig +dmg50 | Light-Thickener:ward, Pearl Priest:guard, Stained Glass:bulwarkh, Gold Shell:plate
- Blessed Thorns | sig add: buff low t7 +thorns120 | Thorn-Blesser:thorn, Thorn-Crowned:bleed, Rose Window:root, Hard Halo:stun
- Bursting Shield | on shield: burst1.2 holy r1.5 near; sig +dmg15 | Shield-Burster:blast, Light Through Cracks:sunfire, Bright Shell:blind, Pop of Grace:splat
- Shield Them All | sig +n2 -dmg20 | All-Shielder:pack, Canopy Priest:bind, Tent of Meeting:sanctuary, Roof for Everyone:keep
>> Smite | hammer | act5 c18: hit2.8 holy, stun.4; +dmg20
- Harder Smite | sig +dmg50 | Hard-Smiter:might, Old Testament:slay, Fist of Heaven:brittle, No Nonsense:pure
- Healing Smite | flag dmgheal35 | Smite-Healer:leech, Rough Kindness:mend, Blow and Blessing:bless, Both Cheeks:twin
- Smite the Wicked | +v.boss25 +v.elite25; sig +crit20 | Wicked-Smiter:crit, Devil's Bane:prey, Name-Taker Priest:mark, Broken Horn:exec
- Smite Them All | sig +chain3 | All-Smiter:leap, Rolling Judgment:storm, Long Sermon:storming, Pew by Pew:many
>> Consecration | sun | act12 c34: zone.96 holy r2 t7, weak15 t2; +hp15
- Holier Ground | sig +dmg50 | Ground-Hallower:might, Burnt Footprints:fire, White Floor:pure, Salted Earth:frail
- Safe Ground | sig add: banner t7 r2.2 +dr15 +regen.8 | Safe-Grounder:sanctuary, Churchyard Wall:wall, Welcome Mat:mend, Sleeping Dogs:guard
- Wide Ground | sig +r45 | Wide-Hallower:wide, Parish Bounds:sight, Procession:years, Whole Hill Holy:rally
- Holding Ground | +block2; if choke: +dmg40 +arm40 | Ground-Holder:bulwarkh, Gate of Prayer:root, Last Step:brink, Threshold Saint:mire
>> Martyrdom | candle | act14 c20: hurt15, heal5 low, buff all t8 +dmg20; +hp25
- Deeper Wounds | sig add: hurt10; sig +dmg60 | Wound-Bearer:martyr, Red Vestments:blood, Open Side:leech, Nail Priest:bleed
- Gladly | on hurt 25% cd2: heal1.6 all | Glad Martyr:regen, Singing Victim:rally, Laughing Saint:haste, Easy Yoke:bind
- Not Yet | flag undying; if hp<40: +heal60 +dr15 | Not-Yet Priest:undy, Mule of Heaven:wall, Last Candle Lit:brink, Borrowed Breath:twice
- My Life for Theirs | flag swapsoul; flag nodie | Life-Trader:raise, Empty Chair:ghost, Greater Love:martyr, Quiet Exchange:holy
> Inquisitor | eye | +dmg25 -heal20; base add: mark8 t3
>> Holy Fire | flame | act6 c24: hit1.7 holy, burn.75 holy t5
- Hotter Faith | sig +pot50 | Faith-Heater:sunfire, White Pyre:might, Coal on the Tongue:fire, Burning Bush:years
- Spreading Faith | sig hit: spread burn r2; sig +n1 | Faith-Spreader:leap, Street Preacher:wide, Word of Fire:hex, Torch to Torch:many
- Purging Fire | sig hit: dispel, sunder18 t6 | Purger:hush, Clean House:pure, Broken Idols:brittle, Swept Temple:knock
- Confession | sig hit: weak30 t6, silence2.5 | Confessor:frail, Tell Me Everything:mark, Small Dark Box:dark, Penance:doom
>> Judgment | scales | act8 c36: hit5.2 holy strong, mark20 t7
- Harsher Judgment | sig +dmg55 | Harsh Judge:slay, Dropped Gavel:stun, No Appeal:exec, Book Thrown:knock
- Open Court | sig +n2 | Court-Opener:many, Busy Docket:storming, Jury of Twelve:pack, Assizes:wide
- Fast Verdict | sig -cd35 | Swift Judge:quick, Fast Trial:free, Roadside Judge:swift, Already Decided:open
- Weighed and Wanting | +v.low50; sig hit: execute10 | Soul-Weigher Priest:crit, Feather and Heart:reap, Light Scale:doom, Last Account:gold
>> Searing Light | sun | act9 c28: cone1.5 holy r3, blind60 t4
- Brighter Still | sig +dmg45; sig hit: stun.5 | Bright-Blinder:blind, Snow at Noon:frost, Hands over Eyes:stun, Mirror-Bearer:prism
- Light in the Dark | sig add: buff all t6 +crit15 +dmg10 | Dark-Lighter:war, Lantern Priest:sight, Guiding Star Priest:bless, Harbor Saint:keep
- Look Away | sig hit: fear1.4 | Away-Looker:fear, Unbearable Face:frail, Burning Gaze:burnseye, Averted Eyes:mire
- See Clearly | +pen20 +rng15; sig +r25 | Clear-Seer:pure, Scales Fallen:open, Washed Window:cleanse, Long Sight:far
>> Exorcism | ghost | act6 c30: hit4.1 holy strong, silence4, dispel; +v.elite30
- Cast Out | sig hit: knock1.8, sunder20 t6 | Out-Caster:knock, Slammed Gate:hush, Swine and Cliff:exec, Begone:brittle
- Name the Devil | sig hit: mark25 t7; +v.boss30 | Devil-Namer:slay, True Name:contractor, Written in Smoke:hex, Called to Account:mark
- Bind the Devil | sig hit: root2; sig +dmg20 | Devil-Binder:root, Chalk Circle:mire, Iron and Salt:stun, Bottle Priest:gold
- Turn the Devil | sig hit: charm3 | Devil-Turner:charmh, Prodigal:pull, Borrowed Demon:champ, Changed Heart:mimic
> Archon | wings | +holy20 +rng10
>> Guardian Angel | wings | act24 c45: sum angel n1 t18
- Second Angel | sig +n1 | Two-Angeled:horde, Choir Loft:many, Stair of Angels:host, Heaven's Relay:leap
- Greater Angel | sig +dmg70 | Angel-Caller:champ, Six Wings:might, Sword at the Gate:guard, Bright Marshal:war
- Fallen Angel | sig kind:shadow; on sdeath: nova3 shadow r2.2 | Fallen's Friend:dark, Broken Halo:blast, Burnt Feathers:fire, Pride:glass
- Watchful Angel | if sum: +heal30; aura3: +dr10 | Watched-Over:regen, Shoulder Angel:ward, Night Watch Priest:vigil, Soft Wings:undy
>> Radiance | halo | act7 c28: multi1.5 holy n4, heal.8 all
- More Rays | sig +n3 | Ray-Counter:many, Sunburst Priest:splat, Fan of Light:wide, Morning Window:dawn
- Warmer Rays | sig add: hot.5 t5 all | Ray-Warmer:mend, Cat in the Sun:regen, White Linen:cleanse, June Priest:years
- Fiercer Rays | sig +dmg45; flag healdmg30 | Ray-Sharpener:wrathful, High Summer:fire, White Heat Priest:crit, Desert Father:pure
- Colored Rays | flag kindall; sig +dmg15 | Ray-Painter:prism, Rose Glass:holy, Seven Colors:fuse, Oil on Water:oil
>> Wings of Light | feather | act13 c34: buff all t8 +atk15 +dmg15 +dodge8
- Higher Still | sig +dmg35 | High-Winged:war, Thermal Saint:haste, Dove Priest:rally, Steeple-Jumper:swift
- Sheltering Wings | sig add: shield2 t8 all | Wing-Shelterer:ward, Hen and Chicks:guard, Folded Wings:sanctuary, Nest-Keeper Priest:bind
- Beating Wings | sig add: nova1.6 holy r2.6, knock1.2 | Wing-Beater:knock, Dust and Glory:blind, Swan's Temper:fear, Great Fan:splat
- Shared Wings | sig +t60 | Wing-Sharer:years, Long Flight:regen, Migrating Saint:dusk, Borrowed Feathers:mimic
>> Ascension | crown | act20 c60: buff self t10 +holy70 +heal50 +atk25, stealth2; +hp15
- Ever Higher | sig +t40 | Ever-Ascender:years, Ladder Priest:grow, Cloud-Sitter:sight, Thin Air Saint:far
- Bring Them With You | sig add: buff others t10 +dmg20 +atk10 | All-Ascender:bless, Rope Team:pack, Heavenly Rise:haste, Full Chariot:war
- Burning Glory | sig add: zone1.4 holy r2.2 t8, burn.3 holy t3 | Glory-Burner:sunfire, Unlooked-At:blind, Wheel of Fire:storming, Too Bright:glass
- Out of Reach | sig add: shield5 t10 self; +dodge15 | Un-Touched:aegis, Above It All:dodge, Marble Saint:wall, Off the Ground:undy
`;
