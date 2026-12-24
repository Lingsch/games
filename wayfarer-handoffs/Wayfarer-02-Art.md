# Wayfarer | 02 • Art & Animation

## Approved priorities • December 18, 2026 CT

Rod approved the [Director’s roadmap](Wayfarer-01-Director.md). This section supersedes earlier task queues and sample prompts. At review, [16.27](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1) was live. Recheck current source before starting.

**Combat animation is the next art priority.** Work on `wayfarer-art`. Gameplay owns integration and release.

1. Compare [Batch 03 HD](https://github.com/Lingsch/games/tree/b9e6d25/wayfarer/art/animations/weapons/03-hd) with [combat.js](https://github.com/Lingsch/games/blob/afdf364/wayfarer/js/combat.js) and the pending Build 13 weapon changes. Account for all 14 axe, mace and hammer moves. Give Gameplay the clip names, intended moves, grip axes, contact and recovery frames, timing conversion and exact revision. Reuse working files.
2. Review a representative fight for readable enemy windup, contact, stagger and recovery. Supply missing reactions and fix demonstrated clipping or timing defects. Agree on the test opponent and rig with Gameplay before expanding coverage.
3. Prioritize remaining weapon families, trails and impact effects from the fight results. Recount spell coverage before starting a school.

Keep the existing HD, rig, timing and interactive object standards. Include placement manifests for new interactable props. Defer additional creator variations, waterfront decoration and repeat fitting passes unless a specific defect blocks play. Builds 10–13 already exist at [b9e6d25](https://github.com/Lingsch/games/tree/b9e6d25/wayfarer/art/studies/character-market-10-13).

**Cycle report.** State what changed, where and how a player can try it, what remains unpublished or untested, which roadmap goal it advances, and the next three planned builds. Include branch, revision, tests, blockers and next owner. Update your handoff and end replies with the three project links.

## Art 19 · Ground, light, the sixteen peoples, cities · live December 23, 2026 CT

Eleven builds after Art 18, each checked against the build before it. Live as [Wayfarer 17.3](https://github.com/Lingsch/games/commit/6be24a81673ef13d828472b331e3019bfd86c72c). [Blender sources and picture sheets](https://github.com/Lingsch/games/tree/wayfarer-art/wayfarer/art/studies/armoury-18) are on wayfarer-art: peoples, cities, deep places and realm banners in `peoples-and-cities`, the rest beside Art 18; the README says which script makes which file.

| Build | What it holds |
|---|---|
| 16.41, 16.42 | Town walls, gates and great structures as models; ships, the coast, the landmarks of the Vale and of the far towns |
| 16.44 | The Vale after it falls, the old forts, the Keep of Mourne, Saltmarrow harbour |
| 16.45 | New ground for every land and for floors underground, a light engine of its own, sky and weather light (`ground.js`, `lume.js`) |
| 16.46 | Weapons that swing where the player aims, for every type (`swing.js`). Combat is felt in the hands: the weapon is what hits |
| 16.47 | Everything that stands somewhere can be used, lifted, searched or taken (`everything.js`, `thingkinds.js`, `art/things.json`) |
| 16.48 | The sixteen peoples made again, with a character maker with sliders, and all clothes and armour fitted to them (`folk.js`, `folkwear.js`, `creation.js`). **Rod's choice of 22 December, 21:45, "So much better": smooth simple heads, eyes, brows and mouth drawn flat on the skin, hard edges to the shadows. Locked.** Not realism (19:49), not caricature (21:39). Every people keeps its own build, head, ears, horns, tail and skin |
| 17.0 | Cities of the Far Lands from the seed: 24 building styles, walls, districts, a room behind every door, and four ways in which a ruin changes a town it holds (`cityplan.js`, `cityart.js`, `cityrooms.js`, `cityhold.js`) |
| 17.1, 17.2 | What is left of the Vale; three to seven deep places in every land with eleven kinds of last chamber (`saga.js`, `deeps.js`), the land map |
| 17.3 | The whole script again, and hands that close round what they hold: an open and a closed hand had been drawn over each other, and fingers did not turn with the wrist. Holes in forearms beside a jerkin are gone |

**In testing as 18.0:** banners and guards of realms, a homestead with eleven buildings, scaffolds, the work at the forge, bottles, halls of twelve societies. The models are in the same folder.

**Known small flaws.** The simple version of an apron, seen from a good way off, is ragged. A fur cap comes down over a trollkin's eyes. The collar of the desert robe shows teeth when the head turns. Specks can show under a jerkin's collar.

**Not checked.** A real phone or real frame rate.

## Art 18 · The whole game's art · live December 22, 2026 CT

On December 21 Rod asked for an overnight pass: "upgrade every single bit of art the game has as well as anything we might need going forward", at least 15 to 20 designs of every weapon and armour type, and everything for the characters, the creator and the Far Lands. He attached the master art checklist. That list calls creator additions frozen; his newer message was taken as lifting that. Eight builds went to main and gh-pages, each after a regression run against the build before it; the last is [16.40 at d900d58](https://github.com/Lingsch/games/commit/d900d58b50e5d5e89c81178dac2deba30008d633). [Blender sources, bench and 65 picture sheets](https://github.com/Lingsch/games/tree/wayfarer-art/wayfarer/art/studies/armoury-18) are on wayfarer-art; its README says which script makes which file.

| Build | What it holds |
|---|---|
| 16.33 | 191 weapons and shields: sword 23, dagger 20, axe 20, mace 20, maul 23, spear 22, staff 22, bow 21, shield 20 new designs, with items, shops, loot and Far Lands sellers (`armory.js`, `gearart.js`, `gearlist.js`) |
| 16.34 | 228 armour and clothing pieces. Chest pieces: heavy 18, medium 16, light 20, robes and cloth 33; cloaks 22; the rest helms, hats, gloves, legs and boots. Fitted to all 16 peoples (`armfit.js`, `armorart.js`). New back slot and medium class. Townsfolk, shops, recipes and creator outfits use them (`clothes.js`, `townwear.js`) |
| 16.35 | 399 small objects and 905 item pictures drawn from the models (`goodslist.js`, `iconlist.js`) |
| 16.36 | An effect for all 258 spells (`spellart.js`), blade trails, hit marks by weapon, stagger and death reactions, staff and fist moves, full-draw bow release |
| 16.37 | 31 animals and beasts with skeletons and planted feet, the dead, the machines, 72 Far Lands creatures, saddled horses (`beastart.js`, `foeart.js`) |
| 16.38 | About 160 pieces of furniture, street and dungeon art; every place underground dressed (`props.js`, `propart.js`, `dungeonart.js`) |
| 16.39 | A house and a landmark for each of the 24 Far Lands, plants, finds, ravages, the Makers' Ground (`farart.js`) |
| 16.40 | Every tree, rock and plant of the four lands, plants to pick, ore, farm fields, grass and flowers (`wildart.js`); landmarks of 17 home towns (`towns.js`); crows, sparrows and ducks (`birds.js`) |

**How it is put together.** Everything loads on demand and falls back to the old drawn shape if a file is missing. Paint zones in a prop: 0 and 1 take tints, 252 painted and stirs in the wind, 253 always shines, 254 shines by night, 255 painted. Repeated things are drawn as instances, the model near and the plain shape far; phones and the Low setting use about half the distance and the lighter copies. Leaves between the lens and the player open (`uSee.w` below zero in `toon.js`).

**Left alone.** Saltmarrow's clock tower is the earlier art chat's GLB with a simpler drawn clock; a better one is modelled in `p_town.py` (`t_salt`) and needs that GLB changed. The GLB buildings, faces, hair and the creator's own features were not remade.

**Known small flaws.** The Cloud Ray's wings look thin edge-on. An older slash sprite still shows beside the new trails. A sliver of cloth can show on grael and trollkin with some sets. An old dark stone stands in front of Itzala's sun.

**Not checked.** A real phone or real frame rate, a slow connection, and saves made inside a far town. Tests: t240, t250, t260 to t262, t270s, t280, t290, t300, t310, t320 in `wayfarer-dev`. Old failures, the same before tonight: t1_boot step 8, t53_dog and t55_fair (their hook is overwritten by `lives.js`), t90_anim 5 to 9, t157 and t158 step 18, t8_ossuary now and then (the Coin Die is not always taken with E).

## Art 17 · Larder, tools, lights and heavy swings · live December 21, 2026 CT

Rod asked to keep going after Art 16. [Build 16.32](https://github.com/Lingsch/games/commit/c0e5908fa52be788cfff489484f8f6bca19c82ca) is on main and gh-pages. [Sources and picture sheet](https://github.com/Lingsch/games/tree/e19b1cb231787cc41f0d0e5e0eb2ebba6a868582/wayfarer/art/studies/larder-17) are on wayfarer-art.

- 46 models: the other 38 foods and drinks, pears and oranges for Odda's crates, hoe, broom, torch, lantern, fishing rod and Wick-Lamp. `places.js itemMesh` uses any model named after an item ID.
- **Art 14 and Art 15 are now in the game**: 14 axe, mace and hammer swings, and the Gilt Shield-Bearer's approach and attack tells. Both verification scripts passed. The combos were checked in the running game. The charged and sprint moves and the shield-bearer have not been watched in a real fight.
- Lanterns hang from the hand and torches stand upright (`chars.js holdLight`).
- Tests: 10 of 11 passed. t132_combat step 14 fails the same way on 16.31.
- Next in the combat cycle: Art 16 as numbered there (hit, stagger and recovery) is still open. Also open: speed on a physical phone.

## Art 16 · HD food, weapons and shields · live December 21, 2026 CT

Rod asked for the recent models to be higher quality, approved a three-piece sample, and asked for it to be published. [Build 16.31](https://github.com/Lingsch/games/commit/9575d21f4a7509410597e32e40b6f207342ac6b2) is on main and gh-pages. [Blender sources and picture sheets](https://github.com/Lingsch/games/tree/c15f7d63b2935493184b9a587a9ed3bfe901545d/wayfarer/art/studies/gear-hd-16) are on wayfarer-art.

- 41 models replace the Art 12 and 13 shapes and the older weapons and shields: 9 foods, 10 weapons and tools, 5 shields and 17 named pieces. Named pieces are chosen by `look.art` in data.js. `js/gearart.js` loads `art/gear/gear.bin` and falls back to the old shapes.
- Tidebreaker and the Humming Hammer now use the approved Batch 03 HD props. Art 14 clips and the Art 15 shield-bearer patch were not part of this build.
- Tests: fight, combat, bow, items, people, clips, spell effects and the new t233_gear passed. t1_boot step 8 and t95_stats fail the same way on 16.30.
- Open: frame rate on a physical phone. The other produce in Odda's crates, the hoe, broom, torch, lantern and fishing rod keep their older shapes.

## Combat cycle · Build 15 delivered December 18, 2026 CT

**2 of 4 combat art builds delivered.** [Art 15 package](https://github.com/Lingsch/games/tree/a6296d66ba19a38e844e0dbe469ded819be8a836/wayfarer/art/studies/combat-15) on wayfarer-art. One pilot rig: existing Gilt Shield-Bearer with iron sword and kite shield. Adds shield-led approach, light attack anticipation and a sustained overhead tell. Verified patch on 16.28 plus Art 14 bindings. Four attacks passed headless pose sampling and single damage-event timing. No rendered encounter or handheld measurement yet. Gameplay owns integration, normal-camera review and release. Confirm the encounter before expanding to other rigs.

Bow check: ordinary player shots still choose bow.quick when fully drawn in 16.28. Existing bow art and aim mechanics are present. Verify a full-draw release in the weapon pass. Next: 16 hit/stagger/recovery, 17 remaining weapon animation and impacts including bow review, then proposed 18 magic coverage and monster-variety planning.

## Combat cycle · Build 14 delivered December 18, 2026 CT

**1 of 4 proposed combat art builds complete.** [Art 14 integration package](https://github.com/Lingsch/games/tree/9ff53e4305d1e5c577bf0560f15ee763efb04278/wayfarer/art/studies/combat-14) on wayfarer-art. Gameplay owns integration and public release. Reused 14 existing Batch 03 HD takes, delivered 483 player pose frames, a per-move grip/timing map, reproducible baker, ready-to-copy clip bank, bindings patch and verification script. Tested binding patch after Art 13 against 16.27 (afdf364). All 14 move lookups and 483 samples passed the gameplay pose sampler. Largest quantized arm-to-prop rotation error was 1.36 degrees. HD props use local +Y; mace and hammer contain zero-scale staging keys, which the orientation bake ignores.

After integration, equip an axe using the one-handed move set, a mace or a hammer. Try full combos, charged attacks and sprint openers. The public game has not received this delivery from Art. Gameplay should confirm one opponent and rig, compare movement, contact and recovery at the normal camera, and run a real-device fight. Suggested opponent is a humanoid shield-bearer. Visual and hardware sign-off remain open.

Next three proposed art builds: 15 improves that opponent’s attack tells and movement; 16 improves hit, stagger and recovery; 17 closes demonstrated remaining weapon, trail and impact gaps, prioritizing staff and fists from fight evidence. Then recount magic effects and review monster variety. Creator changes require a demonstrated defect.

## Earlier delivery notes

## December 17, 2026 CT · Builds 10–13 ready for Gameplay

[Art delivery and installation order](https://github.com/Lingsch/games/tree/b9e6d255fddb713d976f883a8f0dd4f728c037f8/wayfarer/art/studies/character-market-10-13) at `b9e6d25` on `wayfarer-art`, tested against public 16.27 (`afdf364`). Rod retired Harry’s marked-apple event. Apply the standalone removal first, then the calamity, workwear, market and weapon patches. The removal keeps ordinary shop stock, historical inventory, and Follow the Baskets as a separate conversation-led investigation. Supersedes the earlier marked-apple direction below.

Art tested 384 race/calamity/detail/body configurations across all 16 ancestries, 2,688 expression transitions, five named outfits and 4,032 spear and sword animation frames. No sampled pupil penetrations over 0.4 mm, and support-hand distance to the spear axis stayed below 1 mm. The package includes the race comparison sheets, editable Blender prop collection, reimported GLB, and two regression scripts. Gameplay owns integration, an in-game check of Odda’s eight ordinary apples and older saves, camera and crowded-scene playtests, and public release. Physical handheld frame times remain open.

**December 17, 2026 CT. All three builds in this cycle are live.** [16.25 at 3af2ed1](https://github.com/Lingsch/games/commit/3af2ed16c6489dbcc0a3df4f3e304d6f9f380fb5), [16.26 at 1ca2e05](https://github.com/Lingsch/games/commit/1ca2e0503e737fd184dcce9e76ba0fc638ab613a), [16.27 at afdf364](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1). Gameplay published each to main and gh-pages after its playtest. All three Pages deployments and their changed public files were verified.

**Character art in ordinary play (16.27).** Equipped headwear is fitted to the sculpted skull. Covered hairstyles tuck under helmets while retaining the saved haircut. Chest equipment has visible armour or jerkin shapes. Seated and mounted poses use the body’s seat contact and the support height. The talk camera aims at the actual speaker’s eyes, tries different shoulder angles and can hide an obstructing player model for the conversation frame. The playtest found that large wings could hide Wick even with both actors inside the image; the revised view exposed his face. Checked eight headwear types on sixteen ancestries at both height extremes (256 combinations), front pupil visibility and helmet exposure. Chromium exercised four gameplay backgrounds with Bee, Treant, Kobold and Varr forms, expressions, gear, seated conversations, pony and black horse, and save/reload. Twelve seeded travellers were checked in their ordinary appearance and again in each of five calamities. The 390 × 844 portrait viewport also passed close conversation, creation and save/reload checks. On the combined release the 16.24 sold-out save traversed 16.25, 16.26 and 16.27, retaining the ordinary apples, original gold and distinction between hearing the lead and actually reading the mark. Repeated the earlier ledger, market and Vale clock regressions.

**Harry’s marked apple (16.25).** Odda’s display has eight apples. Only in_store/store/apple_01 carries the curved HARRY inscription and the reversed leg of the first R. The normal inspect control, rotation and zoom reveal it in place. A distinct inventory item retains identity through trade. The playtest covered all eight targets, a moved apple, purchase, theft, resale, buyback, eating, merchant restock and reload. Reading the mark gives no item, costs no time or coin and records the clue once. A 16.24 save that had already bought all eight apples kept its stock and money. Odda supplied the alternate lead without recording a firsthand sighting. The flags are harryAppleSeen and harryAppleLead.

**Previous proposal, superseded December 18.** The three-build cycle is complete. The recommended next Vale content is the temporary registrar, followed by Little Hollin’s family records. Map those investigations to consent, evidence, Tally’s status and existing save data. Halwick 08 remains in Writing retest. Florrie’s handcart and the other H05 branches are separate future work. Physical handheld performance remains unmeasured. A connected desktop browser could not attach during the hardware check. Repeat the close conversation, seated, mounted and crowded scenes on real devices and record frame times.


**December 17, 2026 CT · [Build 16.24](https://github.com/Lingsch/games/commit/516c4f5fe941b2b75ae74189141e55c195eedc57) is live on main and gh-pages.** [Creator 9 source](https://github.com/Lingsch/games/commit/286c4fbaaf6daaa16f84dba6fc50c7c5d6253628) is integrated in the New Journey creator and generated Far Lands residents. All sixteen visual ancestries use the current four gameplay backgrounds. Facial controls, fitted eyes, markings, wardrobe and five calamity appearances share the runtime character models. Chromium exercised customization, narrow layout, save/reload and eight residents including a lich-warped traveller. Geometry suites checked 730 corrupted models and 146 fittings. Physical handheld frame rates, mounted and seated extremes and the closest dialogue camera still need hands-on review.

**Gameplay release update · December 17, 2026 CT.** [Build 16.23 at 6c37f89](https://github.com/Lingsch/games/commit/6c37f894c4ec0318298df24e844b60a8f89ad26c) is the current integration baseline. Odda’s, Dyer House and Gale House passed on-foot window and harvest checks with the normal camera and in emulated touch on Low sharpness. Keep the near-model pivots, world positions and stable shutter/plant IDs when revising exteriors. Gameplay has added touch targeting and enabled one close detailed building on Low. Character Creator 9 at 286c4fb remains on wayfarer-art. Gameplay’s next proposed integration check covers fit with equipment, animations, all five inherited calamity appearances, and crowd performance against 16.23.


**December 17, 2026 CT.** Character Creator 9 is ready for Gameplay review at [286c4fb](https://github.com/Lingsch/games/commit/286c4fbaaf6daaa16f84dba6fc50c7c5d6253628). Inherited traits now warp through each calamity. See the [three-angle goblin comparison](https://github.com/Lingsch/games/blob/286c4fbaaf6daaa16f84dba6fc50c7c5d6253628/wayfarer/art/studies/creation-01/Calamity-09.jpg). Source and installer are in `wayfarer/art/studies/creation-01/`. Build 8 integrations take creation.js, heritage.js and adorn.js. Gameplay owns integration and release.

## Paste into the chat

> This is Wayfarer 02 | Art & Animation in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-02-Art.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Before every batch read Wayfarer-Interactive-Object-Standards.md and its schema on wayfarer-handoffs. Apply v1 to all artwork, deliver measured placement manifests, preserve HD quality and gameplay, and flag legacy retrofit needs. Follow the December 18 priorities above. Verify the 14 heavy-weapon clips and prepare enemy reactions. Publish art batches to wayfarer-art. Give Gameplay the exact commit and paths for integration. Gameplay owns game code and deployment. Skip standalone previews unless requested. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Standing requirements for all future artwork

Follow [Interactive Object Standards v1](Wayfarer-Interactive-Object-Standards.md) and the [schema](interactive-objects.schema.json) before authoring. Check the [retrofit register and validator](https://github.com/Lingsch/games/tree/7f2889cf2e15194747a6cebae916922d0451fc7d/wayfarer/art/studies/interactive-v1). Flag newly discovered legacy issues by site, source and interaction.

1. Inventory current game IDs, owners, locks, pickups, quests, lights, stations and variants. Preserve save keys, generated order, use targets and fallback behavior. Keep changeable objects independently removable with stable IDs and separable exports. Avoid duplicate pickups.
2. Include measured `<cell>.objects.json` per room and separate `<building>.exterior.objects.json` for street placements beside editable source in each batch. Use stable template placements for generated sites. Report paths, revision, bindings, pending matches and results. Never ship the hypothetical example. Leave drafts pending until measured, matched and checked.
3. Preserve HD geometry, bevels, shading, color, scale, lighting and architecture. Check clean reimport, removal, neighbor movement, exposed faces, moving parts, approach, both cameras, variants and LOD changes. Check for stale shadows, prompts or collision. Record triangles, bytes and draw calls. Keep live art until replacements work. Gameplay verifies runtime behavior and saves.

## Current status

**2026-12-16 CT • Character creator Build 8** · [Verified 77cfe63](https://github.com/Lingsch/games/tree/77cfe630aeda5a4103e47ecaffc40b3ea6f8fe04/wayfarer/art/studies/creation-01) on wayfarer-art includes Builds 1 through 7. Gameplay should use wayfarer/art/studies/creation-01/README.md and integrate.py once on clean 16.19. See Heritage-08.jpg and Patterns-08.jpg. Art has not deployed this.

Heritage adds three species-specific facial details and four pattern choices for each of the 16 peoples, six markings, eight alternate pigments and three strengths. Existing baked hair stays on the model. The new details share the head draw. Fit references are in heritage.js and the existing creation.placements.json. No changed world objects or placement retrofits.

Passed 1,898 isolated detail, pattern and marking cases on 73 models at two detail levels, 66,576 eye depth comparisons including decorations, 96 muzzle cases, 1,200 residents through five calamities and 1,440 Build 7 comparisons. Chromium saved and reloaded a customized Kobold and spawned eight travellers. The local checkout omitted building assets. Gameplay should check crowded scenes on target hardware, longest braids during speech, overlapping tattoos, helmets and extreme expressions. Next art pass could address expression and gear intersections.

## Previous complexion pass

**2026-12-16 CT • Character creator Build 7** · [Verified 676b3d2](https://github.com/Lingsch/games/tree/676b3d21eb4a8339bb45d9b7bd3950a47ae44671/wayfarer/art/studies/creation-01) on wayfarer-art includes Builds 1 through 6. Gameplay should use wayfarer/art/studies/creation-01/README.md and integrate.py on a clean 16.19 development checkout. See Features-07.jpg and Profile-07.jpg. No new world objects or placement retrofits.

Lids fit the deformed face by column. Troll kin and Kobold eye positions adjusted. Varr lip strips replaced by a continuous fitted mouth. Complexion adds age, freckles, scars and texture to all peoples, plus modular Human facial hair. Far Lands generation retains these choices through corruption. Measurements in creation.placements.json and clearance.mjs. Verified 66,576 rest-pose eye samples in 584 cases, 96 Varr mouth cases, 64 eye contours, 1,200 identities across five calamities and 1,440 baseline comparisons. Chromium passed new journey, narrow layout, customization, save, reload and eight traveller spawns. Local copy omitted building assets.

Gameplay should check speech, extreme sliders, headgear and crowd performance in the full game. Art has not deployed this. Next art work could address species-specific facial hair and markings on baked models.

## Previous face pass

**2026-12-16 CT • Character creator Build 6** · [Verified 5437889](https://github.com/Lingsch/games/tree/5437889b7677bd8086c5ef863446d58fb6e670f8/wayfarer/art/studies/creation-01) on wayfarer-art includes Builds 1 through 5. Gameplay should follow README.md on a clean 16.19 development checkout. See Features-06.jpg and Faces-06.jpg. Independent brow, nose, mouth and cheek settings with four starting looks. Reference measurements in features.js. No new world objects.

Verified 584 mixed model and eye cases, 320 single-control changes, 1,200 resident identities across five calamities and 1,440 baseline comparisons. Chromium saved and reloaded a customized Kobold and loaded eight travellers. Local checkout omitted building assets. Gameplay should check profile views, Varr muzzle seams, Troll eye corners, facial hair, expression extremes and crowd performance. No live deployment by Art.

## Previous eye pass

**2026-12-16 CT • Character creator Build 5** · [Verified ebb319e](https://github.com/Lingsch/games/tree/ebb319ec90dfa7490f4b8fcd3e43d162f2264f27/wayfarer/art/studies/creation-01) on wayfarer-art supersedes Build 4. Gameplay should use this complete package once on a clean 16.19 test checkout. See Eyes-05.jpg, Eye-Choices-05.jpg, eyelids.js, creation.placements.json and README.md. No room objects changed. Classic and unsculpted characters retain their authored eyes.

Four unique lid designs per race. Far Lands residents keep their shape through corruption. All 584 model, shape and detail combinations passed center visibility checks, with 64 distinct normalized contours. Local Chromium saved and restored a fourth-shape Kobold and loaded eight travellers. This character-only checkout omitted buildings. Gameplay should test extreme angles, eyelids against snouts and brows, crowded towns and equipment before release. No live deployment.

## Earlier creator builds

**2026-12-16 CT • Character creator through Build 4** · [Verified 45aeee0](https://github.com/Lingsch/games/tree/45aeee0a65c21f7b463741a6673a7cfb0f960f75/wayfarer/art/studies/creation-01) on wayfarer-art includes Builds 2 and 3. Gameplay should apply this installer once to a clean 16.19 development copy. Follow README.md. See Wardrobe-03.png, Trades-04.png and wardrobe.placements.json. No new room objects. Existing equipment stats and ruin rules remain unchanged.

Clothing, accessories, four postures and looks for 24 trades plus rulers and envoys. Verified 146 dressed model/detail cases and 1,440 original resident identities. Chromium saved and reloaded a dressed Kobold and loaded eight travellers. Browser checkout contained character assets only and reported missing buildings. Gameplay needs to test crowded towns, performance, existing scarves and beards hiding brooches, doubled wings and other clipping. No live deployment. Survivor and wizard event decisions remain open.

## Previous character passes

**Character creation Build 2 • 2026-12-16** · [Verified 9710961](https://github.com/Lingsch/games/tree/97109618e1f7ff711fa6e7e5865a2cd4cf8770bd/wayfarer/art/studies/creation-01) on wayfarer-art supersedes Build 1. Ready for Gameplay review. See Character-Study-02.png and the installer in that folder. Sixteen face presets, eleven new human hair choices, layered traits, tattoos and five corruption looks across all 73 model choices. Stable Far Lands residents and regional envoy forms. Local 16.19 tests covered 1,200 distinct records, 730 corruption cases, save, reload and eight traveller spawns. The isolated browser copy omitted building assets. No character requests failed.

**Gameplay** · Apply integrate.py once to a clean development copy, then run the README tests. Check hats, clipping, crowded settlements and performance. Existing ruin logic still removes residents. Confirm which NPCs should persist, how mixed disasters should look and when to apply the proposed wizard form. No live release by Art.

**Historical Build 1 • 2026-12-16** · [Art 7fc8f74](https://github.com/Lingsch/games/tree/7fc8f74a43f9322281a082ccb183266aea10aa9e/wayfarer/art/studies/creation-01) matches the tested tree. All 16 visual races, 73 reference choices including the human kit, fitted eye meshes, rig-aware proportions, race-specific adjustments, expressions, portrait views and persistent look.creation settings. Four existing gameplay backgrounds stay separate. Twelve new rulesets remain undecided. Existing models supply the wardrobe. No new world objects. See creation.placements.json for the attachment survey.

**Gameplay** · Follow creation-01/README.md and integrate.py against a development copy of 16.19 (0f1dbd6). The 73 choices passed both detail paths. Local Chromium saved and reloaded a customized Kobold. Check extreme profiles, especially Troll kin and Kobold snouts, gear on unusually sized characters, camera clearance and device performance before publication. Switch HD is a target awaiting visual review. Keep the classic path for old saves. No game deployment by Art. Wait for review before Build 2.

**Coastal closeout • 2026-12-16** · [Art a3d752e](https://github.com/Lingsch/games/tree/a3d752edf2e12324ef0cedbec8ef87a2d4aeff1c/wayfarer/art/studies/saltmarrow-offshore) covers 39 sites, 78 GLBs and 175 placements in 39 draft manifests. The tested and published trees match. Includes Kell and Grimhold, Mourne, Gull Isle, the Grotto, seven large scenic vessels including wrecks, Gullsend boats and jetty, two island landings, stalls, freight, fountain and notices. No live deployment by Art.

**Gameplay** · On a development copy of 16.18 (46f55cf), follow saltmarrow-offshore/README.md. Install saltmarrow-tide first if taking both. The new installer separates 15 replacement meshes and corrects the fallback wrecks to roll about their own origins. Original collision, fishing, prompts and fleet logic remain. Blender reimport, schema, packed ranges and near bounds passed. Coast tests passed alone and with Tide installed, including 37 nearby objects, desktop and touch distance changes, fire state and simulated missing ship. Test camera views, waterlines, frame rate, saves and quests on devices. Resolve vendor and stock identities before activation. Existing tower bases, skiff hulls, pier decks, rack cloth, fountain water, terrain and scripted vessels still need separation if made interactive.

**Coastal batch delivered.** Art shifted to character creation at the user’s request.

**Saltmarrow and the coast • 2026-12-15** · [Art 8194d49](https://github.com/Lingsch/games/tree/8194d49f4a5cfb7410d98e5a8eb7ce39368bd904/wayfarer/art/studies/saltmarrow-tide). Verified the published tree against the tested files. 14 Saltmarrow buildings and 13 surrounding sites each have a new room and near/far exterior detail. Ten additional near/far sets cover three split piers, two hoists, the wind rose and lighthouse. Total 101 GLBs and 64 draft manifests with 1,345 placements, including 674 loose objects. No live release by Art.

**Gameplay integration** · Use README.md and integrate.py in that folder on a disposable 16.17 (29e8a25) copy. Keep original buildings, 14 town fronts, runtime furniture and stock. Run parts.mjs and check.mjs. All 64 schema checks passed. Blender checked isolated movement, and Three.js matched packed placement bounds within 0.3 mm. Headless tests passed for inventory, room upgrades, 25 entrance samples per site, distance switching under both device settings, fallback, Gullsend burn state, fishing, boat zones and lighthouse state. Review actual camera views, frame time, save behavior and full gameplay on devices before deploying.

**Open retrofit work** · Draft fixtures and loose pieces require state binding and save review. Use visibility.mjs for isolated removal. The prior 14 street sets remain separate in interactive-v1/retrofit. Legacy decks, hoist loads, boats, tower body, market stalls and built-in furniture need separation if they become movable. Next art candidates are the remaining coastal landmarks and vessels after visual review.

**Interactive retrofit • three source batches delivered** · [Art a800f3b](https://github.com/Lingsch/games/tree/a800f3b770fad76d92eb0a4a0225a33847bfe1d1/wayfarer/art/studies/interactive-v1/retrofit). Odda’s street has 60 placements including 24 fruit. The other 14 legacy Halwick buildings have room and frontage splits. All 14 Saltmarrow fronts have separable near source. Use README.md and unpack.py to verify 15 archives. Keep the 43 draft manifests in development. Runtime activation is pending.

**Earlier retrofit queue** · Start with street_apple_07 and street_apple_08 under bin_01. Keep active indoor stock and in_store_i10 separate. Bind state across near and far, collision, lights and contact shadows before replacing any joined asset. Test both cameras, motion, reload, performance and fallbacks. See the draft limits in the package, including drawer cavities and the recovered Admiralty colors.

**Vale checklist • 38/38 visual sites delivered.** Gameplay reports Build 16.16 (7538825) released the farm and landmark studies from 8342550 with passes 1–8. Earlier handoffs below are historical.

**Vale agriculture 9/9 delivered for Gameplay review.** [Art 1105dcd](https://github.com/Lingsch/games/tree/1105dcd622a6172d7ac4e350e8abd1860fc04d7b/wayfarer/art/studies/vale-farms) contains four farmhouses, four non-enterable barn replacements and Haskett’s Mill. See README.md, layout.json and game/ at that revision. Gameplay should extract each barn fallback from the static batch and keep the original footprint, crops, pickups, trapdoor and live wheel. All 14 v1 files are draft. Headless tests used Gameplay 34fb895. Camera, phone, save and quest checks remain open. No release by Art.

**Little Hollin 6/6 delivered for Gameplay review.** [Art 3095d2d](https://github.com/Lingsch/games/tree/3095d2d3ebd10cc25535129e9b8cf7f4e052a7fc/wayfarer/art/studies/vale-hollin-02) contains the final cottages cotB, cotC and cotD. Gameplay integrated both Little Hollin batches in 91edf98. Use each study’s game/ files, README and layout.json. The two sets use green.png and cottages.png respectively. No new light at the Widow’s. Preserve in_cotD_i11 through i13, ownCottage, d_cotD, cotAlch and cotRune. 174 placements in 12 draft manifests across both batches. Gameplay reviewed the cameras and original pickups. The manifests remain drafts.

**Little Hollin 01 is ready for Gameplay review.** [Art 36d14f6](https://github.com/Lingsch/games/tree/36d14f612439ec4143aaff509030f6a6c02369b0/wayfarer/art/studies/vale-hollin-01) covers mayor, school and cotA. Use the study README and layout.json for local transforms, collision, lamp and room settings. Map game/ to wayfarer/art/ and select hollin/ for both near and far frontage files and green.png. Keep the original architecture, school board, four desks and in_school_i11. Six v1 drafts contain 102 placements. Independent interactions, final camera and save checks remain open. No game branch changes.

**Gameplay owns integration.** Build 16.15 remains live. Gameplay has [Odda Phase 1](https://github.com/Lingsch/games/commit/da861a8c32e3fba48cde696b6c84206e40cbb91e) based on 16.14 and will reconcile it with 16.15. Preserve the eight red apple IDs and the separate original pickup.

[Odda’s v1 retrofit](https://github.com/Lingsch/games/tree/7f2889cf2e15194747a6cebae916922d0451fc7d/wayfarer/art/studies/vale-odda) is a draft on the art branch. Use apple_07 and apple_08 for independent targeting. Preserve the game apple in_store_i10 and all 12 other existing pickups. Keep the joined game model while Gameplay reviews bindings and ownership. Art still needs door clearance, camera and shadow checks and an optimized export. [Saltmarrow audit](https://github.com/Lingsch/games/blob/7f2889cf2e15194747a6cebae916922d0451fc7d/wayfarer/art/studies/interactive-v1/Saltmarrow.md) confirms 14 joined frontage pairs needing separable exports for object changes.

**Stay in the Vale.** Group interiors in batches of three. [Build 16.15](https://github.com/Lingsch/games/tree/b73483a5cc1210e8ac1514c92c03c48b0c1536c0/wayfarer-dev/studies/vale-homes-03) completes HD street and interior coverage for all 17 targeted Halwick buildings. Weaver and Wallside have four draft manifests and 44 placements. Review the two houses in play when possible. Keep the older retrofit queue open. Use the [Vale checklist](https://github.com/Lingsch/games/blob/cce6094866c2b8f1ad08be5d53205027422bc727/wayfarer/art/studies/vale-inn/Vale-Art-Plan.md) for interiors, homes, Little Hollin and the roads beyond. Recheck Writing before adding named props.

[Build 16.14](https://github.com/Lingsch/games/commit/d22778c1c32406df7ced4189014af100775ffae9) adds Mott’s House, Old Wenlock’s House and Dyer House. [Source and placement notes](https://github.com/Lingsch/games/tree/2a3265b85aaa09311ed8085adc8b247bcdc82dde/wayfarer/art/studies/vale-homes-02). The new homes2.png sheet is independent of the first homes. Mott’s strongbox moved beside the barrel and Wenlock’s shelf moved right of the hearth. A straight approach to Mott’s is obstructed from 3.875 to 5 metres with or without the added scenery. Approach from the left.

[Build 16.13](https://github.com/Lingsch/games/commit/28ce25b37df6e2e679e6bde5e80dc3623f592cfd) adds Tallow House, Holloway’s Rooms and Marsh House. [Source and placement notes](https://github.com/Lingsch/games/tree/5c136b6cd702fcc48705f8a8489999f2255d66a3/wayfarer/art/studies/vale-homes-01). Each home has near and distant doorstep models, a lamp, a shared contact sheet and a room shell. The original architecture, owners, locks and pickups remain in place. Keep the first three homes.png tile positions intact when extending the sheet.

[Build 16.12](https://github.com/Lingsch/games/commit/085b2f8308dd258095446d27474e3e114fd23f0d) adds the Guild Registrar, Bram’s Tannery and Hobb’s Workshop on top of the Far Lands music update. [Generator and models](https://github.com/Lingsch/games/tree/fa0c32c86ed0831fc9c68c4fb5d07e9f8fd57a14/wayfarer/art/studies/vale-trades). The game uses Registrar.glb, Tannery.glb and Workshop.glb under wayfarer/art/interiors. The tanning rack and its target moved 0.45 m away from the bed. Hobb’s customer clock is a static display.

[Build 16.10](https://github.com/Lingsch/games/commit/4166388a855ea511d4afe1b3f52ad7c8b7fcc224) adds the Watch-House, Temple of the Four and Mott & Nephew. [Generator and optimized models](https://github.com/Lingsch/games/tree/58813b5844cbb3aa250009096620ecc3a4c3e8f4/wayfarer/art/studies/vale-civic). The game uses Watch.glb, Temple.glb and Bank.glb under wayfarer/art/interiors. The evidence chest moved beside the bunks and the alms box moved clear of the statue. That release brought the count to six public interiors and nine public exteriors.

[Build 16.9](https://github.com/Lingsch/games/commit/bae365cae0713e3f34fb1add4be2ceefac8f27db) adds Coalhand’s Smithy. [Editable generator and production model](https://github.com/Lingsch/games/tree/876d92f8133ff3b30ca88d36866840a5859c2ae1/wayfarer/art/studies/vale-coalhand). The game loads wayfarer/art/interiors/Coalhand.glb. The chest has moved off the bed to the east wall at (3.7, -1.65). The indoor anvil and outdoor trader follow the existing gameplay schedule. The wheel display reflects Hetta’s work in Writing’s character notes.

[Build 16.8](https://github.com/Lingsch/games/commit/42d43706f50ad12ec79a6dec723c2400f9909e46) adds Odda’s General Goods. [Editable generator and production model](https://github.com/Lingsch/games/tree/2faaea94b5c07df9e3a44c7a63972c1cf8c3336a/wayfarer/art/studies/vale-odda). The game uses wayfarer/art/interiors/Odda.glb. The room loader now shares the inn’s fallback and camera cutaway behavior. Two stock containers moved along the west wall to clear the bed. Aiming from the center targets merchandise first. Standing to the right and facing Odda opened Trade.

[Build 16.7](https://github.com/Lingsch/games/commit/5ba233bfbb5316df7327627312a0fb6ee5376898) combines the nine Halwick frontages, new lamps and The Wrong Cat interior with the 16.6 soundtrack. Both main and gh-pages have the release. Use the current game as the integration base. The separate 16.5 patches are historical. The fourth table, its seats and loose items moved clear of a bed. Saltmarrow and the Courier remain in place.

**Art delivery.** Publish new artwork only to [wayfarer-art](https://github.com/Lingsch/games/tree/wayfarer-art/wayfarer/art/studies). Group the editable source, game-ready exports, placement manifests and checks under wayfarer/art/studies/<batch>/. Skip standalone previews unless requested. Preserve HD quality and all current interactions.

For each batch, record the verified art commit, exact source and export paths, intended game destinations, game baseline, binding and placement notes, test results and open issues here. Distinguish drafts from assets ready for integration. Gameplay integrates the selected assets on wayfarer-gameplay, tests the combined game and handles releases to main and gh-pages. Art does not publish game builds.

## Halwick source notes

Source folders on wayfarer-art are wayfarer/art/studies/halwick at 127ee73 and wayfarer/art/studies/vale-inn at cce6094.

The Wrong Cat and Odda’s have new copper lanterns. Eleven light anchors share the existing three-light selection across six locations. The bank, registrar and tannery retain their existing illumination. The clock has a slimmer case and a crescent pendulum. Both cats remain, in line with Writing’s review. No lore, sign names or town coordinates changed.

All 18 GLBs were reimported. All nine doors, returns and distance models passed locally on desktop and touch emulation. Hobb’s clock fits the wider review frame. The normal follow camera shows the full clock coming from the left, but crops the display right at the doorway. Some approaches still show the opposite wall fading through the view. Gameplay should check camera occlusion, older saves and physical phone performance during follow-up testing.

## Review reference

Open `wayfarer/art/studies/halwick/Halwick.blend` in Blender 4.3.2. Select the camera markers below. Compare the study against the player camera in the preview. Check the near and distance models, daytime readability and the evening silhouette.

| Frames | Sites | Look for |
|---|---|---|
| 1, 13, 25 | The Wrong Cat, Temple of the Four, Mott and Nephew | Cat sign, four reliquaries and counting scales readable from the street |
| 37, 49, 61 | Odda’s, Coalhand’s, Watch House | Produce, hearth and pigeon loft distinct at distance |
| 73, 85, 97 | Registrar, Bram’s tannery, Hobb’s workshop | Seals and dyed hides clear of doors, clock visible in the narrow lane |

Hobb’s has a building across the lane. The close player camera and a left approach worked in testing. Preserve the street plan. Ask Writing to verify signs against character names before changing them.

## Art direction and delivery

- Use original Blender geometry with readable silhouettes, bevels, material variation, grounded shadows and restrained lighting. Preserve established architecture, scale, world coordinates and door clearances. Saltmarrow is the benchmark. Switch or Switch 2 quality is a visual ambition. No hardware result has been established.
- Include editable source, clean GLBs for close and distant views, a placement manifest, triangle counts and a short change list. Reimport the GLBs. Provide Gameplay the branch, revision and exact directory.
- For animation, follow the December 14 art handoff and `wayfarer/art/animations/README.md`. Preserve Pip’s 15-joint rest pose, GLB +Z facing and 24 fps Timing.csv. For spell effects preserve release and contact frames, emissive colors and the established 48-frame staging.
- The spell queue is deferred while the Vale is in progress. When resumed, reconcile the older 24-spell Alteration list against what exists. The prior eight-school estimate of 182 missing custom effects needs a fresh count. Deliver a small review set before a full school when direction remains uncertain.

## Working agreement

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Read `main` for the live baseline and `wayfarer-gameplay` for pending integration. Use `wayfarer-art` for new art. Build 16.15 sources remain on main under wayfarer-dev/studies/vale-homes-03. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | Halwick source and overlay at 50005b7 | Art reviews street views with Writing |
| 2026-12-15 | About 10 minutes CT. Art revision 127ee73 verified. Nine sites tested on two browser layouts, 37 gallery views checked. | Director collects release decision. Gameplay checks physical devices and the narrow lane. |
| 2026-12-15 | About 15 minutes CT. Verified cce6094. Wrong Cat indoor model, four renders, player view and Vale checklist. Standalone walkthrough and local Build 16.5 preview tested at desktop and phone widths. Fallback, interaction data, save, reload and exit passed. | Art continues with Odda’s. Gameplay reviews integration. |
| 2026-12-15 | 5ba233b on main and gh-pages. Nine entries, returns, lights, distance models, fallback and indoor save, reload and exit checked in Chromium including touch emulation for the inn. | Art continues directly in game with Odda’s. |
| 2026-12-15 | 42d4370 on main and gh-pages. Checked shop stock, lockbox, bed, art settings, save and exit in desktop and touch-emulated Chromium. Trade screen loaded. Rechecked the inn. | Art continues with Coalhand’s Smithy. |
| 2026-12-15 | bae365c on main and gh-pages. Verified six pickup meshes, three containers, bed, fallback, anvil menu, save, reload and exit on desktop and touch emulation. Hetta’s outdoor Trade menu opened. | Art continues with the Watch-House. |
| 2026-12-15 | 4166388 on main and gh-pages. Desktop and phone emulation passed all three room loads, character and item checks, fallback, saves, reloads and exits. Temple blessing and teller dialogue worked. | Art continues with Registrar, Tannery and Workshop as one batch. |
| 2026-12-15 | 085b2f8 on main and gh-pages. Desktop and phone emulation passed three room loads, fallback, pickups, container counts, Tally and Hobb dialogue, crafting menus, saves, reloads and exits. Bram’s trade screen opened outdoors on desktop. | Art continues with the first three homes. |
| 2026-12-15 | 28ce25b on main and gh-pages. Desktop and touch emulation checked doors with test unlocks, distance swaps, fallback, room contents, cooking menus, saves and exits. Initial desktop reload exceeded 30 seconds. Retested with a longer wait. | Art continues with Mott, Wenlock and Dyer. |
| 2026-12-15 | d22778c on main and gh-pages. Desktop and phone emulation passed near and distant art, fallback, locked doors with test unlocks, strongbox focus, lamp book checks, cooking, indoor saves and exits. | Art finishes Weaver and Wallside. |
| 2026-12-15 | Adopted v1. Art f7e2813 records 15 Halwick interiors and their fronts for retrofit, with Saltmarrow queued for review. No live change. | Art supplies Weaver and Wallside room and street manifests. Gameplay reviews bindings. Prioritize Odda’s grouped fruit for retrofit. |
| 2026-12-15 | Art 7f2889c. Inspected 28 Saltmarrow models. Odda draft passes schema, clean Blender reimport, 113 bounds checks, fruit separation and movement isolation. Live build unchanged. | Gameplay reviews in_store.objects.json and stock identity. Art retains Weaver and Wallside as next new homes. |
| 2026-12-15 | b73483a on main and gh-pages. Public title confirmed 16.15. Blender reimport, independent movements, reproducibility, headless room and distance swaps, collision approaches and all eight Wallside furnishing combinations passed. | Art checks rendered cameras. Gameplay reviews bindings, purchase and old saves. |
| 2026-12-15 | Rod restored separate art delivery. Build 16.15 stays on main and gh-pages. | Art delivers future batches on wayfarer-art. Gameplay integrates and releases them. |
| 2026-12-15 | Art 36d14f6 verified against the tested tree. Nine models and one contact atlas. Blender isolation and headless 16.15 integration passed for three rooms, both distances, fallback and approaches with touch on and off. | Gameplay integrates and checks cameras and saves. Art continues Little Hollin 02. |
| 2026-12-15 | Verified 3095d2d against the tested tree. All 72 cottage placements passed Blender and manifest checks. Headless tests with 3b92e84 art and object loaders passed rooms, LOD, collision, fallback, quest pickup IDs and all four owned upgrade combinations. | Gameplay integrates both batches when requested and verifies rendered views, saves and purchase. |
| 2026-12-15 | Verified art 1105dcd against the tested tree. 23 GLBs, 146 placements, 14 manifests. Blender reimport, headless LOD and fallback, stock, approaches, barn alignment and wheel rotation passed. | Gameplay integrates vale-farms on request. Art has six sites left on the Vale checklist. |
| 2026-12-15 | Verified 8342550 against the tested tree. Four interiors, 12 exterior GLBs, one atlas and 56 isolated placements in 10 draft manifests. | Headless 34fb895 overlay passed fallback, stock, near/far and approach checks. Tower door clear. Existing 4.25 and 4.375 m tower samples remain blocked. |
| 2026-12-15 | Verified a800f3b against the tested tree. 1,324 new placements passed Blender and Three.js checks. All 44 manifests validated including Odda’s previous 113. Rechecked 16.16 indoor apple records, unchanged Admiralty mesh and glTF loader. | Gameplay to review source splits and prepare runtime variants. No live art change from this retrofit. |
| 2026-12-15 | Verified 8194d49. Saltmarrow coast, 101 GLBs and 1,345 placements across 64 manifests. Headless 16.17 overlay passed. | Gameplay reviews camera, performance and bindings before release. |
| 2026-12-16 | Verified a3d752e. Coastal closeout, 39 sites, 78 GLBs, 175 placements. | Gameplay reviews and deploys. Art paused for change of direction. |
| 2026-12-16 | Verified 7fc8f74. Character creator, 16 visual races, 73 variants, local save and reload. | Gameplay reviews integration and hardware tests. Build 2 supersedes this pass. |
| 2026-12-16 | Verified 9710961. Character creation Build 2 and Far Lands generation on wayfarer-art. | Gameplay tests and integrates. Review survivor rules with Director. |
| 2026-12-16 | Verified 3168d18 and 45aeee0 on wayfarer-art. Builds 3 and 4 extend 9710961. | Gameplay reviews complete installer and full game performance. |
| 2026-12-16 | Verified ebb319e on wayfarer-art. Build 5 covers 64 eye designs on 16 peoples. | Gameplay tests and integrates the cumulative installer. |
| 2026-12-16 | Build 6 verified at 5437889 on wayfarer-art. Four independent facial controls and Far Lands variation. | Gameplay reviews and integrates the combined study. |
| 2026-12-16 | Build 7 verified at 676b3d2 on wayfarer-art. Face fitting and Complexion. | Gameplay integrates the cumulative installer and tests animation and crowd performance. |

| 2026-12-17 | Creator 9, 286c4fb. 192 mesh builds, 6,000 identity comparisons, Pip reviewed at three angles. | Gameplay verifies animation, equipment, crowd performance and release. |

| 2026-12-17 | Art b9e6d25, builds 10–13 and marked-apple removal tested against 16.27. | Gameplay integrates in package order and playtests for release. |
| 2026-12-18 | Director recorded Rod’s approved roadmap on wayfarer-handoffs at the 16.27 baseline. Planning only. | Verify the 14 heavy-weapon clips and prepare enemy reactions. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
