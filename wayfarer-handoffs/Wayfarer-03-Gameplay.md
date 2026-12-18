# Wayfarer | 03 • Gameplay & Engineering

## Approved priorities • December 18, 2026 CT

Rod approved the [Director’s roadmap](Wayfarer-01-Director.md). This section supersedes earlier task queues and sample prompts. At review, [16.27](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1) was live. Recheck current source before starting.

**Finish integration, play the campaign, then prioritize combat.** Gameplay owns game changes and publishing through `main` and `gh-pages`. Check current revisions and existing saves before applying patches.

1. Follow the [delivery order](https://github.com/Lingsch/games/tree/b9e6d25/wayfarer/art/studies/character-market-10-13). Remove Harry’s marked-apple event first. Keep all eight ordinary apples, old inventories and the conversation-led Follow the Baskets investigation. Integrate Art 10–13, verify crowded scenes, equipment and combat, and reconcile approved dialogue against the [Script Hub](https://github.com/Lingsch/games/tree/975abf9/wayfarer-script). Preserve unpublished drafts separately.
2. Starting from a fresh character, follow a Vale storyline through the fall, escape and a regional intervention. Use ordinary controls. Compare two choices after reload, including what a surviving NPC knows. Tell Writing which route you used. Report where a player gets lost, combat feels weak or consequences disappear. Distinguish ordinary play, accelerated tests and untested steps.
3. Integrate the 14 existing axe, mace and hammer moves with Art’s timing guidance. Compare the same encounter before and after. Check impact, damage timing, recovery, enemy reactions, visibility and performance. Record real-device results separately from emulation.

Defer the registrar, family records and workshop cycle until after this review. Test each release candidate, fix regressions and verify published revisions and files when release is authorized.

**Cycle report.** State what changed, where and how a player can try it, what remains unpublished or untested, which roadmap goal it advances, and the next three planned builds. Include branch, revision, tests, blockers and next owner. Update your handoff and end replies with the three project links.

## Gameplay cycle • December 18, 2026 CT

**Build 16.28, first of six.** Gameplay published [50a55f0](https://github.com/Lingsch/games/commit/50a55f074a19bbee6b58f6ed24e66728492db8ce) to main and gh-pages. All 18 changed public files matched the tested bytes and both retired modules returned HTTP 404. Art 10–13 came from [b9e6d25](https://github.com/Lingsch/games/tree/b9e6d25/wayfarer/art/studies/character-market-10-13). All eight display placements at Odda’s sell ordinary apples. Harry’s Talk option “What happened to your baskets?” starts the separate investigation. A purchased or stolen legacy fruit keeps its inventory identity and functions as an ordinary apple. Loading removes the two retired clue entries and flags, even when a journal entry survives without its flag.

**Player checks.** Open a new journey or continue an older one. Visit Odda in Halwick for the fruit and speak to Harry for the basket trail. Look at Pim and Tally’s clerk clothes, Tam, Ada and Jory’s aprons, or equip a spear or sword. Regional calamities also change wings, fins, tails and vegetation on the corresponding character forms.

**Testing.** Chromium exercised the four-step creator, title-screen Continue, and the actual Harry conversation button. The shop checks used accelerated travel and actual display transactions. A 16.27 character bought the formerly marked fruit and carried an in-progress basket investigation, a witness flag and unrelated journal text into 16.28. The old fruit could be eaten and stayed consumed after save and reload. The purchase remained absent from the display, the coin and inventory matched, and the old clue cleared. A fresh character could purchase once. A staged crowd of eight calamity-altered residents rendered with the player’s spear equipped. Runtime checks covered five named outfits, 4,032 spear/sword animation samples, 384 character configurations and 2,688 expression transitions. Desktop Chromium used software graphics. Physical-device frame times and a complete ordinary-control campaign remain open.

**Writing reconciliation.** Checked the nine Script Hub files against their manifest at [975abf9](https://github.com/Lingsch/games/tree/975abf9/wayfarer-script) and regenerated the live script. All 9 previously mapped H04, 60 H07 and 71 S01 entries still match after normalization for punctuation and live actor names. Of the 61 prior basket entries, 53 match in full. H05-051 keeps Marta’s runtime signature. H05-068 keeps her signed-bill agreement and removes the clue callback. H05-014–017, 021 and 058 are superseded in the basket route, alongside Odda’s earlier 001–005 and 010. Linnet’s witness consent and the counter evidence still have their own route. Unmapped writing and Halwick 08 retest 03 remain outside the game.

| Build | Gameplay deliverable |
|---|---|
| 16.28 | Consolidate Art 10–13, retire the clue, reconcile writing and test old and fresh characters. Released. |
| 16.29 | Play the Choir from Wick through the fall and north pass into Salt Coast gameplay. Compare Wenlock teaching the player with teaching Tam Reed. Track whether a surviving witness can recall the choice. Record the actual calamity and a regional intervention separately. |
| 16.30 | Fix and replay verified campaign problems in controls, object interactions, fights and consequences. |
| 16.31 | Integrate Art’s delivered 14 axe, mace and hammer moves. Compare the same fight against the Combine Guard, a humanoid shield-bearer, using the same player rig and equipment per weapon. |
| 16.32 | Improve enemy windups, reactions, dodge and block using that encounter. |
| 16.33 | Tune impact, sound and effects. Replay the fight and collect physical-device timing where available. |

**Next owner.** Gameplay owns 16.29. Writing can use the Choir, the seven lamps and Tam for its two-choice witness trace. Art’s [Build 14 combat package](https://github.com/Lingsch/games/tree/9ff53e4305d1e5c577bf0560f15ee763efb04278/wayfarer/art/studies/combat-14) is ready for 16.31. Workshop and merchant expansion and additional minor investigations stay deferred through the campaign and combat review.

## Earlier delivery notes

## Paste into the chat

> This is Wayfarer 03 | Gameplay & Engineering in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-03-Gameplay.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Follow the December 18 priorities above. Complete pending integration, test a campaign route and prioritize combat. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

**December 17, 2026 CT. All three builds in this cycle are live.** [16.25 at 3af2ed1](https://github.com/Lingsch/games/commit/3af2ed16c6489dbcc0a3df4f3e304d6f9f380fb5), [16.26 at 1ca2e05](https://github.com/Lingsch/games/commit/1ca2e0503e737fd184dcce9e76ba0fc638ab613a), [16.27 at afdf364](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1). Gameplay published each to main and gh-pages after its playtest. All three Pages deployments and their changed public files were verified.

**Harry’s marked apple (16.25).** Odda’s display has eight apples. Only in_store/store/apple_01 carries the curved HARRY inscription and the reversed leg of the first R. The normal inspect control, rotation and zoom reveal it in place. A distinct inventory item retains identity through trade. The playtest covered all eight targets, a moved apple, purchase, theft, resale, buyback, eating, merchant restock and reload. Reading the mark gives no item, costs no time or coin and records the clue once. A 16.24 save that had already bought all eight apples kept its stock and money. Odda supplied the alternate lead without recording a firsthand sighting. The flags are harryAppleSeen and harryAppleLead.

**Follow the Baskets (16.26).** Harry Bell, May Bell, Vi Bell, Toby Dill, Penny Lake and Linnet Ford now have schedules. The investigation can start with Harry, Odda’s lead or firsthand inspection. At the Wrong Cat, talk with Vi and Marta about the laundry. Prove the return using the note and receipt, or obtain witness consent and inspect the tarred weave on Odda’s counter. An accusation made in front of customers must be corrected publicly. Harry can receive cash, Harry and May can each agree to meals, or the player can leave the loss unresolved and come back. The playtest covered missing witnesses, lost papers, refusal, correction, single settlement, displacement and reload. Counter goods used to crowd out Marta’s Talk prompt. Moving her to the customer-facing side allowed the complete on-foot conversation and paper route.

**Character art in ordinary play (16.27).** Equipped headwear is fitted to the sculpted skull. Covered hairstyles tuck under helmets while retaining the saved haircut. Chest equipment has visible armour or jerkin shapes. Seated and mounted poses use the body’s seat contact and the support height. The talk camera aims at the actual speaker’s eyes, tries different shoulder angles and can hide an obstructing player model for the conversation frame. The playtest found that large wings could hide Wick even with both actors inside the image; the revised view exposed his face. Checked eight headwear types on sixteen ancestries at both height extremes (256 combinations), front pupil visibility and helmet exposure. Chromium exercised four gameplay backgrounds with Bee, Treant, Kobold and Varr forms, expressions, gear, seated conversations, pony and black horse, and save/reload. Twelve seeded travellers were checked in their ordinary appearance and again in each of five calamities. The 390 × 844 portrait viewport also passed close conversation, creation and save/reload checks. On the combined release the 16.24 sold-out save traversed 16.25, 16.26 and 16.27, retaining the ordinary apples, original gold and distinction between hearing the lead and actually reading the mark. Repeated the earlier ledger, market and Vale clock regressions.

Writing source [975abf9](https://github.com/Lingsch/games/commit/975abf9abbaf05367dff595d9a5e267bdc0e6c3c). H05 IDs used in 16.25 · 001–005, 010. H05 IDs used in 16.26 · 013–017, 021, 024, 027, 031–033, 035–039, 041–043, 045–052, 054–058, 060, 066–076, 079–083, 085, 087, 092–094, 099, 102, 105, 107–109, 211. Existing runtime names are retained where the manuscripts use aliases.

**Previous proposal, superseded December 18.** The three-build cycle is complete. The recommended next Vale content is the temporary registrar, followed by Little Hollin’s family records. Map those investigations to consent, evidence, Tally’s status and existing save data. Halwick 08 remains in Writing retest. Florrie’s handcart and the other H05 branches are separate future work. Physical handheld performance remains unmeasured. A connected desktop browser could not attach during the hardware check. Repeat the close conversation, seated, mounted and crowded scenes on real devices and record frame times.

### Previous release through 16.24

**December 17, 2026 CT · [Build 16.24](https://github.com/Lingsch/games/commit/516c4f5fe941b2b75ae74189141e55c195eedc57) is live on main and gh-pages.**

[Creator 9 source](https://github.com/Lingsch/games/commit/286c4fbaaf6daaa16f84dba6fc50c7c5d6253628) is integrated in the New Journey creator and generated Far Lands residents. All sixteen visual ancestries use the current four gameplay backgrounds. Facial controls, fitted eyes, markings, wardrobe and five calamity appearances share the runtime character models. Chromium exercised customization, narrow layout, save/reload and eight residents including a lich-warped traveller. Geometry suites checked 730 corrupted models and 146 fittings. Physical handheld frame rates, mounted and seated extremes and the closest dialogue camera still need hands-on review.

[Writing source](https://github.com/Lingsch/games/commit/975abf9abbaf05367dff595d9a5e267bdc0e6c3c) contributed 140 indexed entries. The player can use the new graveyard and Choir replies, temple jam and tower conversations, the physical letter from Rose, the North Gate and Salt Cellar leads, the Gullwatch decision and local Salt Coast side quests. Existing live actor names were retained in dialogue. A player can defer the Admiral’s offer and an already-burning lamp can be reported, including in older saves. Regenerated the regional and world script exports.

Chromium passed Wick’s Talk button, graveyard reports to all three NPCs, all three burial choices, letter and North Gate, Aldric and Peg, both Admiral allegiances and deferral, early lighting, single payouts, inventory priority, Dunstan’s inheritance branches and reload. Repeated desktop and emulated-touch on-foot checks of 18 window and plant targets each, Dunstan’s three purchases across two shifts, the Build 16.19 save and ledger clues, and all three Vale clock scenarios.

Only the IDs listed below were integrated in this release. Other indexed entries remain pending. H08 still has an open retest. Harry’s marked apple, the temporary registrar, Little Hollin’s family records and the other new investigation paths still need their physical clues, consent and evidence states or proposed actors before those conversations can work.

- H04 · 002, 005, 009–014, 019
- H07 · 001–003, 030–031, 040–044, 046, 054, 058, 060, 067–070, 104–108, 114–117, 124–126, 135–140, 156–158, 160, 162–166, 171, 178–179, 181–184, 187–188, 191, 194–195, 198, 201–202
- S01 · 001–002, 004, 007–016, 020–021, 024, 037–039, 062–063, 075, 077, 080–085, 091–092, 094–095, 117, 119, 124–125, 135, 137, 143–144, 149, 151, 156–157, 159–161, 167, 169, 174–178, 183–184, 190–191, 193, 196–200, 203–208

### Previous release through 16.23

**December 17, 2026 CT · [Build 16.23 at 6c37f89](https://github.com/Lingsch/games/commit/6c37f894c4ec0318298df24e844b60a8f89ad26c).** Gameplay published directly to main and gh-pages. The three Build 16.22 follow-up playtests and the Vale clock correction are complete. GitHub Pages run 317 succeeded and all ten changed public files matched the tested build byte for byte.

- **Window routes.** Chromium walked with normal player movement, collisions and third-person camera from the doors to both sides of Odda’s shop, Dyer House and Gale House. Six shutters and twelve plants passed in each configuration. The opened shutters and picked plants survived a return to Odda’s after saving and changing cells. Touch now has Aim, tap-to-select, Inspect and the action prompt. Low sharpness with HD models enabled loads one close detailed building. Reviewed rendered open-shutter views from all three sites. A separate full-coverage Chromium sweep reached all 34 shutters, 68 plants and 27 market goods with no misses. The touch run was emulated; physical-device frame pacing remains unmeasured.
- **Dunstan.** A beast-dismissal timer shared a field with NPC walking time and could remove a merchant mid-shift. They now have separate fields. In fair weather Dunstan walked both routes with NPC steering and collision, without forced placement during either shift. Bought one item at each stall, tested refusal before arrival at fish and spice stalls, and checked charges, repeat purchases and persistence.
- **Older save.** Loaded a private save generated by Build 16.19 with a displaced apple. Odda restored the original item in an occupied shop. Both Registrar inscriptions were read in the model viewer and persisted through reload. Code 4729 opened the desk without starting the quest. Taking the physical quest ledger started The Second Ledger at stage 20 once. The shop regression also passed handling, trade, theft, returns and fallback checks.
- **Clock.** Elapsed-day tests passed for completion on day 5 → Vale day 12 → wave day 42, completion on day 34 → 41 → 71, and no completion → 37 → 67. The displayed calendar begins at day one. Regions use the actual fall date, including when the fall awaited leaving a Vale interior. A visit cannot restart the shared clock. The earned exit is exempt; prevented and already fallen regions retain their outcomes. Checked all four exits, saves before and after deadlines, and migration of a post-fall save. The timer for saves predating the Vale fall system retains its historical behavior. Started-but-unfinished lines and simultaneous triggers have no new design decision.
- **Next owner.** Gameplay. The next suggested integration is a private test of Creator 9 against this build, including equipment, faces in motion and Far Lands crowds. On Writing integration, map selected closed batches to speakers, evidence, hearing and quest states. Separate sources remain on wayfarer-art and wayfarer-script. Revert the release commit against 534a7b7 on both release branches if rollback is needed; use separate saves for rollback testing.

### Previous release through 16.22

**[Build 16.22](https://github.com/Lingsch/games/commit/534a7b76af54c613755e95eb517b31c8cb04bcd4)** combines the three approved passes on main and gh-pages. GitHub Pages run 316 succeeded. The live index and all eight changed modules matched the tested files byte for byte.

With near HD models enabled, hold Z and use E on the side windows at Odda’s, seven Halwick homes, four Little Hollin cottages and Saltmarrow’s Gale, Salter and Ropewalk houses. 34 paired shutters expose a dark recess. Interiors remain separate. Each window has Sunwort and Hollinberries with independent three-day regrowth. These window boxes are free to pick. Other decorative planting and windows remain scenery.

Dunstan works the northeast apples 08–12, northwest perch 12–15 and southeast baking spices 15–18. Allow walking time and normal schedule overrides. Each stall offers nine separate goods. Physical stock stays taken across reloads. Regular merchant inventory follows its existing restock rules.

Local Chromium with scripted cameras targeted 34 shutters, 68 plants and 27 goods on the actual near models. With Dunstan positioned at each scheduled location, one purchase and one theft per stall passed in Chromium. Node tested inspection, opening, closing, harvesting, regrowth, save/reload, seller and funds checks, paid and stolen transfers, and duplicate prevention with a payment stub. Next, walk the routes, check Dunstan’s path at shift changes, test touch and performance, and visually review shutter clearance. Revert 534a7b7 against 0f1dbd6 on both branches for rollback.

### Previous release

**Build [16.19 at 0f1dbd6](https://github.com/Lingsch/games/commit/0f1dbd6e88b7f9c7aedbfe796aa898eacf52b43c) • Saltmarrow and the northern coast**. Published directly to main and gh-pages on 2026-12-16. Three requested gameplay passes complete in one release. Integrated [Art through a3d752e](https://github.com/Lingsch/games/commit/a3d752edf2e12324ef0cedbec8ef87a2d4aeff1c) including Tide and Offshore, 179 GLBs. Regenerated the script index from current source. No Writing hub import.

- Hold Z with HD models on. E interacts, I inspects. Verified 692 indoor targets, 126 movable, across Halwick 17 rooms, Little Hollin 6, Saltmarrow 14, Gullsend 4, Bramblemoor 2, Cragwick 3, Blackwater Cove 3, Gullwatch Keeper’s Hut 1 and nine outlying Vale interiors. The new coastal art includes scenic details. Draft placements do not grant actions. Windows and flower beds still need bindings.
- 60 chests and 86 cupboards or drawer units use existing locks and inventories. Select a visible stack, the frame to browse or a panel to close. Owners can approach displaced goods after 15 game minutes. Current tuning allows six metres to notice, six seconds to approach and 1.8 metres to both locations before restoring. A blocked attempt waits ten game minutes. Long carries and reclaiming stolen inventory remain open.
- Gameplay chose Dunstan as the merchant at Saltmarrow’s fruit stall northeast of the square. The nine apples are separate from his regular goods. Buy when present or sneak to steal. Tested all nine from the south with the normal camera, a sale, theft, duplicate prevention and seven remaining after reload. No free dragging here.
- Gameplay added two underside clues on the placed Registrar ledgers. Inspect both before pickup, rotate and zoom, then use Z and E on Tally’s locked desk. The key and pick routes remain. Tested journal flags, incorrect and correct codes, visible drawer contents, saving and reload. The Second Ledger stayed unstarted through unlocking and reached stage 20 with one quest ledger upon pickup.

**Checks** All 201 changed files served by GitHub Pages matched the tested files byte for byte, including 193 runtime and hub files. Both branches match. Scripted Chromium targeting reached 692/692 in loaded HD rooms. Node reached 684/684 before Odda’s eight manifest apples. Odda, Hollin, viewer and placement checks passed. Coastal loading tests passed on desktop and simulated touch after accounting for the existing 16.18 Admiralty placement in Tide’s older fixture snapshot. All 191 JS modules parsed, imports and duplicate checks passed, same 64 static findings. Roll back by reverting 0f1dbd6 against 46f55cf and retesting both branches.

**Open questions and next step** Does the owner approach feel natural in crowded rooms? Are the market prices and the ledger route balanced? Gameplay should walk the new rooms from their doors and test long saves and device performance. Proposed next passes cover windows and shutters, flowers and harvesting, then more outdoor market goods. Scope beyond this three-pass batch remains open.

## Previous builds

**Build [16.18 at 46f55cf](https://github.com/Lingsch/games/commit/46f55cfaf6d69dee093e195b4803c428a67bb7fd) • Vale interactions**. One combined release on main and gh-pages. The overnight request was about six times the previous two-pass batch. Gameplay grouped this into 12 work areas. No new Art or Writing hub imports. The script index was regenerated from the live game.

- Inspection now covers 368 targets in all 32 modelled Vale interiors, up from 75. There are 73 movable targets including the purchased cottage dining set. The Wrong Cat gained loose pickups. Baked scenery and most furniture remain fixed.
- Each of 33 hinged chests has separate lid and inventory state. Keep existing locks, storage, ownership and ordinary E interaction. Visible stacks are additional, temporary targets.
- Hold Z and press I over the soldier’s tag before taking it. A reverse view at 1.2× or higher teaches the existing Tobias connection on in_cotD_i13 only. This was a Gameplay choice from the existing Lamps quest. It adds one persistent journal observation without advancing the quest. Generic tags and inventory copies have no inscription.
- Z + R returns a displaced small item if both spots are clear and in range. Handling alone carries no bounty. Owners can ask for it back if they perceive the player. After 15 in-game minutes an idle awake owner can put a visible item back within 1.8 m of both positions. These are initial tuning choices. A lawful owner who witnesses theft remembers the last item for that game day in conversation.

**Verification** All 11 changed public files matched the tested release byte for byte. Chromium scripted views reached 368/368 targets with HD rooms loaded. The shop and six-room suites passed including 48 fixtures, returns, sleeping owners, theft memory, locks, reloads and two reads yielding a single journal entry. Node checked three concurrent vault lids, 360 underlying targets plus legacy placement and collision tests. All 190 modules passed syntax checks. Imports and duplicate checks passed. Same 64 existing static findings. For rollback, revert 46f55cf, test against 29e8a25 and publish both branches.

**Open questions and next step** Do the owner delay and reach feel natural? Which authored clue should follow the tag? Next, verify on-foot reach and long saves, then consider cupboard and drawer mechanisms, owner recovery over longer distances and an approved second clue. Physical hardware and phone performance remain unverified. Coordinate Writing and Art hub imports only on request.

**Build [16.17 at 29e8a25](https://github.com/Lingsch/games/commit/29e8a255f7086faf4266eed4897d58ac2d21aba0) • Gameplay passes 9 and 10 of 10.** Main and gh-pages verified. All seven changed public files matched the tested release byte for byte. No separate Gameplay branch or new Art or Script hub import. Regenerated the game script index.

Hold Z over an in-range precision target at Odda’s or in Little Hollin, press I, drag to turn, scroll to zoom and use Reset or Escape. Inspection pauses play and isolates the object. Closed chests show only the shell. Visible stacks can be examined individually after opening. No new clue or quest content. The pilot covers the existing 75 base targets and visible chest stacks.

Build 10 checks ownership on furniture restore, ignores invalid placement data and releases temporary contents when lids close. The viewer renders on demand in one reusable canvas. In 16 Chromium cycles its tracked geometry, texture and program counts returned to zero on close. Software rendering does not establish physical PC or phone frame rates. Shop and Hollin browser tests passed, including inspect without transfer, 48 fixture targets, locks, contents, theft, purchase, movement and reload. Node checked legacy and malformed placements, identity and collisions. 189 modules passed syntax, imports and duplicate ID checks passed, and all 64 prior static findings matched. Long-running saves, sustained play and physical devices remain open.

**Next decision** Which location should receive the next interaction pass, and which object will carry Writing’s first approved clue? Recommend testing an authored clue on one distinct object before expanding. Broader rollout is unnumbered. Roll back by reverting 29e8a25 onto the current main, retesting and publishing both branches.

**Build 16.16 • Gameplay pass 8 of 10** · [Release 7538825](https://github.com/Lingsch/games/commit/75388256f9b7b7c123976af6c16845b7ebaa46e6) includes passes 1–8 and [Art 8342550](https://github.com/Lingsch/games/tree/834255016f252cab431cda10502d0092a3413c21/wayfarer/art/studies) farms and landmarks. Gameplay publishes through main and gh-pages. The old Gameplay branch is historical. No Script hub import. Regenerated the game script index.

Little Hollin’s six chests have hinged lids. Hold Z and press E on an unlocked chest, then target a stack to take, the body to browse or the lid to close. Up to six stacks share the underlying container inventory. Ordinary interaction opens the menu. The 75 base targets include 29 movable objects. Dynamic contents are counted separately. Art adds 15 sites including four exterior-only barns, with nine interiors.

All 75 changed runtime and hub files matched the public site byte for byte. Chromium passed 48 fixture targets, chest lock denial, direct and menu transfers, lid closure, furniture, reloads and shop regression. Farm and landmark tests passed. Syntax and imports passed. Same 64 baseline findings.

Open checks include uninterrupted play, long-running saves, physical devices and full quest routes. Two straight-line samples at Harron’s tower were blocked in both the original and upgraded versions. Should visible storage expand to cupboards or more towns first? Next is pass 9, object inspection with rotation and zoom. For rollback, revert the release against its first parent b73483a, verify and publish the revert to both branches.

**Gameplay development** • [f735e43](https://github.com/Lingsch/games/commit/f735e43daa6666ab351000b65461d35044a62c8e) on wayfarer-gameplay, verified tree 4d53f7cdb568d0a64ae704ebdc7f5956c31cddd7. Pass 7 of 10. No hub imports or release. Live branches still 16.15. Both chairs and the table move only in the purchased Widow’s Cottage. Table turns in 90-degree steps, chairs in 30-degree steps. 75 precision targets including 29 movable and 46 fixed. Original-frame pickup coordinates preserve older table placements. The book and tag travel with the table under their original IDs. Floor and taken items stay separate.

Stepped Chromium passed both chairs, cancel, rotation, tabletop pickup targeting after reload, cupboard, locked chest, purchase and 48 fixture checks. Node passed 100 table poses plus chair and reach tests. Syntax, imports and static baseline matched. Continuous play, physical devices, NPC furniture permissions and broader rollout remain open.

**Pass 6** • [bc2c9ba](https://github.com/Lingsch/games/commit/bc2c9bacc4e3ed35f4172236e5ddfe20648fb58d) on wayfarer-gameplay, verified tree 2516c9123ab0a1f1c4094606e1c540490f34e028. Pass 6 of 10. No hub imports or release. The left chair in the purchased Widow’s Cottage is movable with Z + left drag and wheel rotation. This pilot restricts rearranging to the purchased home. E still sits. The same 74 targets now include 27 movable and 47 fixed. One mesh replaces the chair’s original triangles. Its seating point and collider follow the saved pose under in_cotD/chair_left.

Stepped Chromium passed all 48 fixture targets, purchase gate, simulated NPC occupancy, blocked drop, rotation, old and new collision, reload, drawn fallback, seated direction and standing. Node tests passed reach, 100 reindexings and malformed or blocked save fallback. Syntax and imports passed, with unchanged 64 static findings. Still test continuous play, actual NPC routines and long-running saves.

**Pass 5** • [34fb895](https://github.com/Lingsch/games/commit/34fb895edb988ef2b6926c432c2a58052f194a6f) on wayfarer-gameplay, verified tree 9771ba29ebe552b38f3cd530481b0c52d29d1e4a. No hub imports or release. In modelled Little Hollin rooms Z targets four containers, two chairs, one bed and one hearth per room. E routes to their original actions. The 48 fixed targets use existing mesh triangle ranges and preserve locks, inventory and IDs. The 26 loose objects remain movable. Z hides the avatar during third-person targeting in these rooms and Odda’s shop. Actual obstructions remain.

Stepped Chromium hit 48/48 targets and tested chair use, cupboard opening, chest denial, cottage purchase, moved cup persistence and Odda’s shop. A close screenshot confirmed the mayor’s cup is visible. The reach test passed all 48 including Far Hand restrictions. Static findings match all 64 in 16.15. Physical hardware, continuous play and completing each action in every room remain untested.

**Previous integration** • [91edf98](https://github.com/Lingsch/games/commit/91edf98ca7d5157669fda29e47899c058a6b4d4c) on wayfarer-gameplay, tree 027887703ae3ef12571960c6449ba7c3d9ebd0a7. Both Little Hollin batches integrated from [3095d2d](https://github.com/Lingsch/games/tree/3095d2d3ebd10cc25535129e9b8cf7f4e052a7fc/wayfarer/art/studies). Verified all 18 models and two sheets against the source blobs. Main and gh-pages remain on 16.15 (b73483a). Script untouched.

Mayor, school and cotA through cotD keep their existing locks, lighting rules, furniture and pickups. Z and left drag now move 18 original table items (i4 to i6) on table surfaces and a clear floor strip near the hearth. E uses original pickup and ownership rules. Preserve the schoolbook and Widow quest IDs. The 174 draft placements are not active bindings.

Both Art test suites passed near and far views, fallback, desktop and touch flags, approaches and cottage upgrades. Chromium checked both cameras and cup targeting in six rooms, Pell’s purchase callbacks at 499 and 600 coins with Lamps set complete, cottage unlock, moved cup save and pickup reload, and Odda regression. Additional checks passed for old keys, invalid positions and trading without loaded art. Syntax and imports passed. All 64 baseline findings match. Browser tests used stepped frames. At close range third-person heads can obscure table targets. B helps. School desks can obstruct one angle. Physical phone, street camera sweep and long-running saves remain open.

Rod authorizes routine gameplay development and GitHub uploads of code, generated models and related files. Gameplay owns integration. Pull dedicated Art and Script deliveries only when Rod requests each update. Follow release checks before publishing.

At Odda’s eight red apples, hold Z and left mouse, walk with WASD and rotate with the wheel. Green permits release on clear counter wood or the customer floor and rug. Z release cancels. Only settled positions persist in world.displayPositions. Existing counter saves and in_store_i10 remain independent. Refresh the individual mesh matrix after movement because room transforms are frozen.

Provisional ownership rule for this trial: Odda keeps stock until E buys or sneak-steals a placed apple. Pressing E while carrying near the door returns it to its last spot with a warning. Forced room changes cancel carrying. No automatic theft charge.

Stepped Chromium passed walking beyond original reach, saving while held, mat placement and reload into a rebuilt interior, retargeting, unpaid exit, sneak theft, purchase, shared trade stock, travel, art toggle, legacy ID and fallback. Syntax and imports passed. Static output matches all 64 baseline findings. Physical hardware, continuous play, pointer lock and cold restart remain unverified for this change.

**Next** • Pilot an opening container with separate lid and visible stock, respecting existing lock, ownership and inventory records. Check art separability and prevent duplicate loot. Keep NPC homes fixed pending permission rules.

## Earlier planning notes

Use the [Gameplay Design Bible](Wayfarer-Gameplay-Design-Bible.md) for gameplay decisions 1–180. The [Vale timing rules](Wayfarer-Gameplay-Design-Bible.md#6-the-vale) supersede the earlier fixed regional deadline. The latest source review covered [Build 16.14](https://github.com/Lingsch/games/commit/d22778c1c32406df7ced4189014af100775ffae9). This was documentation work only. The current game still caps active Vale countdowns at 37 days.

The [Interactive Object Standards](Wayfarer-Interactive-Object-Standards.md) v1 now defines placement identity and removable parts. Review Art’s first manifest against existing game IDs. Confirm how original, moved and replaced quest evidence will behave for Writing. The initial apple test is recorded above.

## Historical verification at Build 16.5

[Build 16.5](https://github.com/Lingsch/games/commit/a1d1d7d5187851f67230ac14ebff874afa4b3923) is live on `main` and `gh-pages`. On December 15 the public HTML, hub script, title, art loader, Quay Courier, Saltmarrow contact sheet and both srose models matched the release byte for byte. Browser tests used isolated local copies. No game files were published.

**Halwick is ready for review.** The [50005b7 preview](https://github.com/Lingsch/games/tree/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/studies/halwick/Preview) on `wayfarer-art` applied cleanly to a1d1d7d. Syntax and imports passed on both copies. The full `check.mjs` output matched, including all 64 existing findings. Desktop and touch-emulated Chromium passed all nine door targets, entry and return, close and far models, drawn fallback and asset checks. Test saves unlocked locked doors after checking focus. These runs do not validate normal lock progression.

**Hobb’s** had identical straight-line obstruction from 4.25 to 5 m with all 22 display colliders enabled or disabled. Five left routes passed at offsets of −3 to −2 m. Eight other approaches were clear straight ahead. The close follow-camera image crops the clock on both layouts. Art should review the left approach in motion before recommending any change.

**Release checks.** Build 16.5 passed all 14 Saltmarrow entries and returns, distance and drawn swaps, travel unloading, Courier on/off, equipment and both appearance reloads. Startup passed. t199 hit a 30 s reload timeout under load, then passed with manual game stepping and longer reload waits, including the 333 to 444 gold update and missing fields. t221, t224 and t230 completed without console errors. A fresh 16.5 save at The Wrong Cat at 19:00 retained position, time, inventory and gear in the preview. With the game loop paused, the display needed explicit art synchronization. Blocking the Courier file on reload restored the original kit. The continuous gallery sweep was slow under software rendering. With background game frames paused, all 32 gallery selections loaded and Alert and Walk played.

**Test maintenance.** The [t111 test](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/t111_salt3.json) counted [Highlight words](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/highlight.js#L21) as a fourth reply. Excluding the control in a temporary test passed all state checks through the Salt-Warden rewards. The original battle capture timed out and the stepped rerun produced identical screenshots. Visual verification remains open.

**Decision.** Keep Halwick unpublished pending a physical phone run with moving market crowds, evening lighting and active effects, Art and Writing review, and Rod’s release decision. Record frame times and check ordinary play with a long-running save. Use only the reviewed overlay if approved.

## Historical Halwick preview procedure

1. Fetch current branches. Read `wayfarer-dev/README.md` and `wayfarer-dev/artbake/saltmarrow/README.md` on main. Use separate checkouts for production and experiments. Adapt any older machine-specific paths to the actual workspace.
2. Open the [Halwick preview instructions](https://github.com/Lingsch/games/blob/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/studies/halwick/README.md). In a clean test checkout, check `Preview/halwick.patch` before applying it with the matching overlay. Do not merge the entire art branch into main.
3. Run `Preview/inspect_streets.py` for desktop and touch emulation. Check nine door targets, actual entry and exit, distance swaps and fallback geometry. At Hobb’s, compare the original narrow approach and the route from the left. The saved dusk character at The Wrong Cat reloaded in the last test. Repeat after changes.
4. Check the public release separately. Use `wayfarer-dev/artbake/saltmarrow/verify.py`, startup, save/reload and gallery checks. Exercise an existing save, Courier on and off, original gear, unavailable models, and travel between towns. Record actual failures and distinguish emulation from hardware measurements.

## Release checklist

- Confirm which changes Rod has requested for release. Art and Writing provide exact source revisions. Keep unpublished drafts out of the game.
- Check syntax, imports and `check.mjs` against the same baseline. Build 16.5 had 64 existing findings. Compare their identities. Investigate new findings even if the total stays unchanged.
- Rebuild `wayfarer-dev/script/` with `tools/dumpscript.py` and `tools/script.py` under `wayfarer-dev/`. Check the generated diff, version, news and game hub. Run the relevant tests. The old t111 dialogue check counted a highlight control as a reply. Reproduce before diagnosing a quest regression.
- Fetch again before publishing. Preserve concurrent changes and avoid force pushes. Verify the intended game revision on both main and gh-pages, then check the public title and changed assets. Record release SHA, test coverage, known issues and any rollback plan.

## Other engineering work

Batch 03 HD is still the next animation integration. The [14 takes](https://github.com/Lingsch/games/tree/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/animations/weapons/03-hd) are absent from the [live clip mappings](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/combat.js#L140-L150). Correction to December 14: [Tidebreaker](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L182) and [The Humming Hammer](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L460) already have unique item records. Preserve them. Should the new art supply motion alone or also replace visuals? No Lanternhead item was found by name.

Live FXMAP covers 76 of 258 spells. The 182 remaining include 24 Alteration spells. Daylight glow review, NPC clip playback, trails, staff and fist clips, facial motion beyond blinking, keyword dialogue tests and phone performance remain open. Keep balance changes separate.

## Gameplay cycle reporting

Rod wants each update to briefly summarize completed work, the next few builds and the current cycle total. Distinguish development from live. Count gameplay passes separately from public releases and report changes to scope.

**Interaction cycles** • First cycle 10/10 through 16.17. The 16.18 overnight batch covered 12 work areas in one release. They were tag model, angle and zoom check, journal persistence, home and farm bindings, workplace stations, civic rooms, loose pickups, independent chests, voluntary returns, owner requests, owner tidying and theft memory. 16.19 completed 3/3 requested gameplay passes with Art integration. The following cycle remains open.

## Working agreement

Gameplay integrates and publishes each requested build through main and gh-pages, including requested deliveries from Art and Script. Do not create or maintain a separate gameplay branch. The previous one remains for history.

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Use `main` for current game code and `wayfarer-art` for source art. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | 16.5 at a1d1d7d, Halwick preview tested separately | Gameplay checks current release readiness |
| 2026-12-15 | Gameplay review, about 12 min CT. Live a1d1d7d verified. Preview 50005b7 passed 9/9 on desktop and emulated touch. Hobb’s clock cropped. No publication. | Gameplay checks physical phone and older saves. Art reviews framing. Director gathers Writing and Art findings for Rod. |
| 2026-12-15 | [Gameplay Design Bible, edition 1](https://github.com/Lingsch/games/commit/49de0293ca246c4a1b5507033fe1e4a61aa109cf) on wayfarer-handoffs. Confirmed actual Vale fall plus 30 days for regional events. Day 37 is the no-trigger wizard fallback. | Gameplay and Director resolve started but unfinished quests and control scoring. Art and Writing consult section 11. |
| 2026-12-15 | Published [Interactive Object Standards](Wayfarer-Interactive-Object-Standards.md) v1 on wayfarer-handoffs. Verified sample JSON and schema against three negative controls. Source baseline main d22778c and wayfarer-art 2a3265b. No runtime changes. | Art prepares Weaver and Wallside manifests. Gameplay reviews fallback IDs, save migration and record ownership before integration. |
| 2026-12-15 | Uploaded [Odda Phase 1](https://github.com/Lingsch/games/commit/da861a8c32e3fba48cde696b6c84206e40cbb91e) to wayfarer-gameplay. Verified remote branch and identical tested tree. No live update. | Gameplay integrates and retests against current production before release. |
| 2026-12-15 | [3b92e84](https://github.com/Lingsch/games/commit/3b92e841ff80d867d9c62679f47d3d9a7e486230) on wayfarer-gameplay integrates 16.15 and adds persistent counter movement. Verified branch and regression checks. Unpublished. | Gameplay tests free carry and ownership boundaries. Await Rod’s requests for hub imports. |
| 2026-12-15 | [4ad830a](https://github.com/Lingsch/games/commit/4ad830a8afdbddc8c34eaddb9c230af7607c4d33) on wayfarer-gameplay. Verified carry, rug placement, reload and unpaid exit in Odda’s shop. Unpublished. | Gameplay expands support surfaces and tests another prop. |
| 2026-12-15 | [91edf98](https://github.com/Lingsch/games/commit/91edf98ca7d5157669fda29e47899c058a6b4d4c) on wayfarer-gameplay integrates both Little Hollin batches and 18 movable pickups. Tested cottage purchase and save paths. Unpublished. | Gameplay checks camera obstruction and release readiness. |
| 2026-12-15 | [34fb895](https://github.com/Lingsch/games/commit/34fb895edb988ef2b6926c432c2a58052f194a6f) on wayfarer-gameplay. Verified 48 fixed targets and improved close view. Unpublished. | Gameplay tests moving a chair with collision and seat position. |
| 2026-12-15 | Recorded update format and proposed 10-pass interaction cycle. No game changes. | Gameplay revisits the estimate after the chair pilot. |
| 2026-12-15 | [bc2c9ba](https://github.com/Lingsch/games/commit/bc2c9bacc4e3ed35f4172236e5ddfe20648fb58d) on wayfarer-gameplay. Pass 6 tested movable chair collision, rotation, seating and persistence. Unpublished. | Gameplay expands furniture and tests table support. |
| 2026-12-15 | [f735e43](https://github.com/Lingsch/games/commit/f735e43daa6666ab351000b65461d35044a62c8e) on wayfarer-gameplay. Tested the cottage dining set and persistent table contents. Unpublished. | Gameplay checks lid and contents support for pass 8. |
| 2026-12-15 | [16.16 at 7538825](https://github.com/Lingsch/games/commit/75388256f9b7b7c123976af6c16845b7ebaa46e6) published on both branches. Pass 8 and Art 8342550. All 75 changed runtime and hub files matched the public site byte for byte. | Gameplay takes pass 9 and owns publishing. |
| 2026-12-15 | [16.17 at 29e8a25](https://github.com/Lingsch/games/commit/29e8a255f7086faf4266eed4897d58ac2d21aba0) shipped inspection and completed cycle checks. All seven changed public files matched the tested release byte for byte. | Gameplay plans wider coverage and coordinates the first clue with Writing. |
| 2026-12-15 | [16.18 at 46f55cf](https://github.com/Lingsch/games/commit/46f55cfaf6d69dee093e195b4803c428a67bb7fd) live and verified. 368 targets, 33 hinged chests, one inscription and owner responses. | Gameplay checks ordinary routes and expands storage. |
| 2026-12-16 | [16.19 at 0f1dbd6](https://github.com/Lingsch/games/commit/0f1dbd6e88b7f9c7aedbfe796aa898eacf52b43c) live. Three passes, Tide and Offshore, 692 indoor targets and nine market apples. Verified all 201 published changes. | Gameplay checks on-foot reach and long saves, then outdoor interactions. |
| 2026-12-17 | 16.22 live at 534a7b7. 34 shutters, 68 harvests, 27 market goods. | Gameplay checks approaches, merchant pathfinding and touch. |
| 2026-12-17 | 16.23 live at 6c37f89. All three route and save checks complete, Vale and regional clocks corrected, Pages run 317 verified. | Gameplay owns the next approved integration and physical-device checks. |
| 2026-12-18 | Director recorded Rod’s approved roadmap on wayfarer-handoffs at the 16.27 baseline. Planning only. | Complete pending integration, test a campaign route and prioritize combat. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
