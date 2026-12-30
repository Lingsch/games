# Wayfarer • Feature completion through Build 19.0

Approved development queue, December 27, 2026 CT. [Gameplay handoff](Wayfarer-03-Gameplay.md) · [180 design answers](Wayfarer-Gameplay-Design-Bible.md) · [Interactive object standards](Wayfarer-Interactive-Object-Standards.md) · [18.11 baseline](https://github.com/Lingsch/games/commit/c61d5ad45aed55a75cd2c35f6ba75b55e7130423)

**Target.** A player on PC can create a character, live in the Vale, affect a regional campaign and a settlement, reach an ending, then start another life. The world must retain people, property and consequences when the player leaves, returns or reloads. The estimate of 85 to 90 percent complete was a planning judgment. Record actual coverage in the test log.

**Ownership.** Gameplay implements, integrates, tests and publishes. Art supplies assets and checks presentation. Writing reviews conditional lines and logs text approvals. Director resolves open rules in section 12 of the design bible. Keep existing saves and unapproved writing intact. The creator freeze remains in effect except for defects. Focus on the single-player PC game.

## 1. Reliability and playability

| Build | Lead and scope | Evidence needed to close |
| --- | --- | --- |
| 18.12 | Gameplay + Art, PC controls and performance | Measure startup and frame times with full art in a populated town, a fight and a paused menu. Exercise keyboard, mouse, controller, resize, quality settings, focus and return to play. Record hardware separately from software rendering. |
| 18.13 | Gameplay, group combat | Fight mixed melee and ranged groups at ordinary damage. Check different builds, pressure, retreat, walls, stagger, dodge, block, stamina and recovery. Record losses as well as wins. |
| 18.14 | Gameplay, existing saves | Restore older packs, homes, quests and dungeon saves. Change settings between sessions. Verify room, puzzle, exit, return point and a second save. |

## 2. Everyday life

| Build | Lead and scope | Evidence needed to close |
| --- | --- | --- |
| 18.15 | Gameplay + Art, interaction and magic | Test cluttered counters, windows, plants, loose goods and heavy fixtures in several buildings. Check selection, reach, weight, line of sight, magical theft and breakage. |
| 18.16 | Gameplay, individual ownership | Trace one of two identical items from theft to sale, seizure, recovery, storage, a dropped pile and reload. Preserve owner, quantity and identity. Keep anonymous old stacks usable. |
| 18.17 | Gameplay, economy | Follow a physical good across counter, purse, supplier, shortage and replacement. Demonstrate no free duplication or automatic erasure of a known loss. |
| 18.18 | Gameplay, work and orders | Place, supply, craft, deliver and collect a commission across a rest and reload. Verify tools, materials, payment, cancellation and an interrupted order. |
| 18.19 | Gameplay + Writing, NPC behavior | A witness remembers an event, recognizes relevant property and reacts in a later conversation. An uninvolved neighbor has independent knowledge. Check schedules and trust. |
| 18.20 | Gameplay, integration | Repeat interaction, crime, trade, crafting and survival in Vale, coast and Far Lands sites across travel, sleep and save. Publish a coverage table with actual exceptions. |

## 3. A persistent world

| Build | Lead and scope | Evidence needed to close |
| --- | --- | --- |
| 18.21 | Gameplay, settlements | Invite a particular person and confirm that exact recruit arrives once, retains relationships and contributes a suitable skill after reload. |
| 18.22 | Gameplay + Director, government | Exercise succession, new leadership, agreements, tribute, conquest and overlapping alliances. Verify each holding counts once. |
| 18.23 | Gameplay, competing calamities | Exercise automatic, early and delayed Vale falls, simultaneous fronts and survivor migration. Check the actual fall date plus 30 days, with day 42 for a day 12 fall. |
| 18.24 | Gameplay + Art, restoration | Revisit destroyed and repaired buildings, renewed resources and protected homes. Verify one-time loot, owners and displaced residents over multiple cycles. |
| 18.25 | Gameplay + Director, victory and replay | Test just below and at 70 percent, alternate victories, speed controls, ending choice and New Game Plus. Verify carryover and clean reset on the second life. |

## 4. Completion checks

| Build | Lead and scope | Evidence needed to close |
| --- | --- | --- |
| 18.26 | Writing + Gameplay, dialogue | Reconcile reviewed text, local personalities, conditional lines and delayed consequences. Log unresolved review batches and compare the extracted script with the running game. |
| 18.27 | Gameplay, campaign balance | Run from creation through an ending with ordinary damage and resources. Record elapsed play, progression, deaths, equipment, guidance and difficulty spikes. |
| 18.28 | Gameplay + Art, regression | Cross-check four Vale paths, regional campaigns, earned alternative outcomes, every supported map size, old and new saves and full-art PC performance. Distinguish simulated, accelerated and hands-on runs. |
| 18.29 | Gameplay + Director, feature freeze | Retest repaired defects from clean and upgraded saves. Audit outstanding gaps, missing content, duplicate items and lost progress. Record sign-off and rollback revision. |

**19.0 decision.** Close each row with reproducible evidence or an explicit scope decision. Hold the milestone for any required feature gap, progression blocker, save loss or reproducible duplication. A published build can deliver a repair while its broader test row stays open. Keep hidden outcomes out of public change notes.

**Following the milestone.** Finish Switch HD consistency, animation and clipping, writing and sound polish, native PC packaging, performance tuning, extended balance runs and release preparation. Any presentation problem that prevents play belongs in the earlier fixes.

## Build 18.28.16 • December 30, 2026 CT

[Release 9e51108](https://github.com/Lingsch/games/commit/9e511085b8b08410a3c671d3b143212f4c8a2724) · [Run record, retries and rollback](https://github.com/Lingsch/games/blob/9e511085b8b08410a3c671d3b143212f4c8a2724/wayfarer-dev/feature-18.28.16.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52823184923)

**18.28 coverage.** All four first-conversation routes passed from the creator through a regional contact and the first wave. Separate automated Fair runs used the human Sellsword Rowan, seed 100042. No quest stages or supplies were granted. The pilot knew its destinations and used simulated rendering. Human discovery time and win rates remain open.

| Vale story | Finish / fall / deadline | Dead / moved at fall | Next region and objective | Witness |
| --- | --- | --- | --- | --- |
| Choir | 4 / 11 / 41 | 11 / 50 | Salt Coast, salt3 | Warden Ilse |
| Folly | 3 / 10 / 40 | 7 / 54 | Red Reach, west4 | Osric Plumb |
| Harron | 1 / 8 / 38 | 5 / 56 | Cinderlands, east3 | Nan Dyer |
| Dunmere | 2 / 9 / 39 | 9 / 52 | Thornwild, south3 | Netmender Aldous |

Each route passed reloads on both sides of the fall, gear, casualties, relocation, the tracked objective, witness dialogue and the safe region at the deadline. The 37 staged calendar cases and the separate no-completion replay passed. Save, persistence, ownership, combat, layout and registry checks also passed.

**Open balance question.** Rowan died in the first Choir fight against the Bonewright. Both hires died on the successful retry. Shorter caster retreats and different supplies and party size prevent attributing the win to one change. Revisit this room in the ranged and magic campaigns. Also repaired indoor guidance, the last-pin exception and duplicate spades. The linked record includes the retries and rerun commands.

**Publication.** main and gh-pages received the same tested tree. The Pages deployment succeeded. The live title showed Build 18.28.16. What’s new opened to Four Roads from the Vale and closed back to the title without using a save. The save format and approved dialogue are unchanged. To roll back, back up slots and revert only 9e51108 on both branches. Preserve unrelated games and later edits.

**Next builds.** Gameplay takes the remaining Makers fights in 18.28.17. For 18.29, audit alternate factions and routes, fresh ranged and magic campaigns, player-supplied older saves, full-art PC performance, controller play, unaided discovery and Writing review. Hold 19.0 for Director approval.

## Build 18.28.15 • December 29, 2026 CT

[Release 170808e](https://github.com/Lingsch/games/commit/170808e673dc397584e0594777d195a126139367) · [Campaign, floor results and rollback](https://github.com/Lingsch/games/blob/170808e673dc397584e0594777d195a126139367/wayfarer-dev/feature-18.28.15.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52672231139)

**Thornwild.** A Fair human Sellsword from the creator, seed 100042, freed Little Wat, warned the low homes, raised the bell, photographed the creature, arranged a flood watch on day 2 and beat Sorrel with Brakka. The Choir took the Vale on day 9. Rowan escaped downriver, met both priestesses, returned five moonmoss, defeated Old Grey, entrusted the seed to Tahla, read the tablet, defended the Moon Temple and reported back. Fought Ixmel and the Green Father starting at level 4 and chose sleep. Aldous received Ama’s letter at the refugee camp. All twelve chapters closed with Moon-Sworn, the Moon-Spear, the Moon-Hide and 950 coin on day 11. The net went to the Green Cup and its first harvest survived reload on day 13.

**On returning.** After a title and delivery of Ama’s letter, visit her trade-house in Itzala. The Net on the Peg leads to the Dunmere ferry rack and back to the Landing. Choose two fish or one moonmoss per day starting the next day. The crew can forward the letter or take it if Aldous has died. Travel takes eighteen hours each way.

**Fixes.** Hobb’s picture box can catch a sighting when the bell comes up. The southern compass points to the next fight, report or exit. The Warden’s orders and the Itzala board cover missing leaders. Raid progress survives dawn and reload. Old slots past the raid keep that progress. Guarded supplies, saved boss wounds and reinforcements, a single Restoration for Ixmel and limited retreats for summoned underground casters address combat and recovery.

**Verification.** The original two-seed pass lost one melee run after the Deepcut stair boss. The pilot ran against two props while a Listener fired. A sidestep cleared that scenario. With the caster correction and the direct chase, 324 of 324 floor attempts cleared on Fair across 27 floors and three builds, with standard and slower reaction profiles. A separate run reached all 81 shortcuts and caches. The additional tablet and Throne rooms passed 27 of 27. The 37 southern checks, 37 Vale checks, 650 layouts, 8,664 registry references, three synthetic slots, regional deadlines, three staged eastern endings and long world checks passed.

**Next for Gameplay.** 18.28.16 follows the four Vale leads from their first steps. 18.28.17 covers remaining Makers fights. The earlier test setup could see an unbuilt garden. Thornwild now loads housing and buys ingredients. Recheck older pilots before tuning the economy. These were scripted runs with known destinations, simulated rendering and retries. Keep fresh ranged and magic campaigns, other factions, real player slots, PC timing, controller and unaided discovery tests, Writing review and Director sign-off open. Reserve 18.29 and 19.0 for the planned reviews.

## Build 18.28.14 • December 29, 2026 CT

[Release aaa431c](https://github.com/Lingsch/games/commit/aaa431c967cfa123d304b232c7fe076ab62d3166) · [Campaign, floor results and rollback](https://github.com/Lingsch/games/blob/aaa431c967cfa123d304b232c7fe076ab62d3166/wayfarer-dev/feature-18.28.14.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52667870449)

**Red Reach.** Two automated Fair Sellsword journeys reached Marshal of the Reach with retries. Rowan took Plumb’s way down, hired Brakka, cleared the War Shaft and the two Undercity floors, stopped the Warden, turned the wheels and met Pask. Vantry and Ruby paid for the Dust Well and wagon jobs. Rowan chose the Combine, held Ironwater through three waves, cleared both Deepcut floors, fought Crane, stopped the Engine and received the title, Marshal’s Star, Star-Iron and 900 coin. The second journey began at the creator and finished the new board job on day 4 with 1,061 coin after reload. No calamity was required on this voluntary route.

**On returning.** Water for the Dry Road opens on Ironwater’s notice board after the title. Shutting the Engine down leads to a counterweight at the crater, taking power needs two iron ingots and the call draws Listeners to the well at night. Each path pays 120 once. The restored well can heal the player once a day outside combat. Only the counterweight path was played from creation. The other outcomes were staged.

**Fixes.** The arch is visibly open, the notes differ and the compass points to the next leader. The lift and defeated attackers persist. Western campfires carry one supply bundle per floor. Missing leaders can be covered by an Ironwater board report. Crane has a visible model in the room. His three escorts at Ironwater replace repeated extra summons. Deepcut has guarded supplies, clear space for the Engine and saved health and reinforcement counts. Fighters resolve against dungeon walls after crowding.

**Verification.** All 81 fixed-seed Fair floor attempts cleared. These used representative kits per dungeon, known paths and three builds across 27 floors. The 29 focused western tests cover all 24 lift orders, 21 allegiance and ending combinations, and the follow-up jobs. The 650 generated layouts and all 8,660 registry references passed. The Vale decision suite, regional deadlines, three staged eastern endings, three synthetic slots, fleet, rivals and long world checks passed. The two old static scans match the parent with its existing warnings. Tagged script changes are in the index, Vale and Red Reach files.

**Next for Gameplay.** 18.28.15 follows Thornwild from the creator. 18.28.16 covers all four Vale leads from their first steps. 18.28.17 covers remaining Makers fights. Keep ranged and magic campaign runs, alternate factions, player-supplied saves, rendered PC timing, controllers, Writing review and Director sign-off open. The automated campaigns use disposable saves, known routes, accelerated waits and simulated rendering. Keep 18.29 and 19.0 reserved.

## Build 18.28.13 • December 29, 2026 CT

[Release 5a03755](https://github.com/Lingsch/games/commit/5a037554796d7f37beda57d2c5cbc8d328d9bf2a) · [Test instructions and rollback](https://github.com/Lingsch/games/blob/5a037554796d7f37beda57d2c5cbc8d328d9bf2a/wayfarer-dev/feature-18.28.13.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52663346259)

**Salt Coast.** Two automated Fair Sellsword runs reached the Salt-Warden reward on day 51 using saved progress and retries. The second earned route went from the creator through the day 37 escape, Rose and Brina, Gullsend, Gullwatch, Fort Grimhold, the Merrow Cave and Shellhome. Rowan commissioned The Lantern using materials and 300 coin. He evacuated Gullsend, cleared the siege, kept the Admiral on side, sank four ships, landed at Mourne and defeated Orvane. Reload retained 997 coin after the 800-coin payout, the harbor house, Tidebreaker, the Bone Crown and the title. The Iron Company remained optional. The other two fleet configurations sank three and five ships in staged tests.

**Repairs.** The compass follows the current coast lead through ship construction and return trips. Only the current cell should display its marker. Gorm sells a silver sword and Tamsin has silver arrows. The blue flag on the east quay calls the Kestrel if the captain dies. Siege rosters and fleet casualties survive reloads. A challenge for the throne now needs a real victory and can resume after a loss. The three revised chambers preserve guard counts and defeat keys. The Merrow Mother can heal twice. Her reinforcements and Orvane’s arrive as their health falls.

**Vale and regression.** All 37 staged Vale checks passed, up from 18 on the parent. Ended quests stay closed, deadlines persist through travel, and regional effects follow the loaded slot. Thirteen guide and balance checks plus four siege tests passed. All three earned Cinderlands endings passed again. The pilot buys a sword in Halwick if Sorrel drops armor. The regional runner no longer waits idle through the Hydra’s attacks. Three synthetic slots, 27 named floors and 650 generated layouts passed. The registry checked 8,654 references with zero invalid. The older text scans match the parent, including old warnings. The script export includes the index, coast text and [six title-screen lines in the Vale file](https://github.com/Lingsch/games/commit/b528a358fda43152aa392395bb09ca69cca8fe33). Writing review remains open.

**Next for Gameplay.** Continue the Red Reach from creation, then Thornwild, then the four Vale story routes from their first leads. Track the remaining Makers combats and ranged and magic coast runs independently. Full-scene checks used headless automation, known paths, accelerated waits, disposable saves and retries. The alternate throne and Vale decision tests stage prerequisites. Original player saves, full-art PC timing, physical controllers and Writing and Director approval remain open. Keep 18.29 and 19.0 reserved.

## Build 18.28.12 • December 29, 2026 CT

[Release 9a6e25f](https://github.com/Lingsch/games/commit/9a6e25fa3cd09be5ebd9f9dd0fedbaa0d4cbc84c) · [Test instructions, results and rollback](https://github.com/Lingsch/games/blob/9a6e25fa3cd09be5ebd9f9dd0fedbaa0d4cbc84c/wayfarer-dev/feature-18.28.12.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52469512686)

**Campaign.** A Fair Sellsword followed the ward route from creation through both Emberdeep floors. Three continuations from the same earned decision completed all eleven eastern quests and preserved the one-time 800 coin payment. The neutral route went through the three Titanheart floors and the War-Engine. The compass distinguishes the throne from the opening. Binding the Hydra consumes the chain and corrects older victories. No damage or health changes were needed.

**The Vale.** A separate creator run left all storylines open. The wizard came on day 37, the escape was saved and reloaded, and 18 displaced residents arrived in Saltmarrow. Rose passed tracking to Brina. Regional consequences and the pace unlock arrived on day 67 and persisted on day 68. Keep existing due dates. Only escapes saved with the new pending flag can be restored reliably.

**World and next life.** Seed 100042 reached 178 of 254 lands on day 433. The Makers story began through the usual threshold. The personal signature on day 436 unlocked The Undersigned. Both dates repeated. Each of the ten new starts preserved the original slot. All four occupied starts took envoy work. One completed the well purchase and a repeated report paid once. Interrupted arrivals resume, duplicate finishes cannot increase the victory count and older victors cannot replace the latest carryover. Reopen a victorious save to restore a missing carryover profile.

**Regression.** Ninety world scenarios, 16 rival checks, eight persistence checks, 176 assignment destinations and 32 old assignment repairs passed. A defeated front closes or serves its conqueror. Protect the last foothold needed for active service and specific Long War objectives. Do not override a liberated town. The 36,000-day contested world still had no false victory. Structural coverage includes 27 named dungeon floors and 650 generated samples. Chromium passed 58 simulated controls checks. The registry test checked 8,652 references with zero invalid. The script index, Vale and shared Far Lands extracts changed. Writing review stays open.

**Next.** Start with the rest of the Salt Coast from Rose, then the Red Reach and Thornwild branches. Track all four Vale decisions and combat paths through the Makers separately. These runs used automated inputs, accelerated time, disposable saves and shortcuts between late-game destinations. No human elapsed time or hardware results are implied. Original player save samples, full-art PC frame timing, physical controllers, Writing and Director sign-off remain open. Keep 18.29 and 19.0 reserved.

## Build 18.28.11 • December 28, 2026 CT

[Release 3e761fc](https://github.com/Lingsch/games/commit/3e761fcc906cf7d40f1d8e862e37909957cb83cc) · [Reproduction and remaining checks](https://github.com/Lingsch/games/blob/3e761fcc906cf7d40f1d8e862e37909957cb83cc/wayfarer-dev/feature-18.28.11.md) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52437598334)

**Campaign.** One Fair Sellsword went from the creator to a regional ending through the actual toll-house, returning the notes, keeping the ward, taking Harron’s challenge, walking the Cinderlands and clearing both Emberdeep floors. A clean repeat produced identical checkpoint logs. The run spent the last supplies and finished all eleven eastern quests. The saved title, equipment, depleted stock and one-time payment were verified after reload. The route used scripted movement, game actions, accelerated travel and disposable saves. No level, item, clock or quest grants were used. Early attempts died at Sorrel, the Ember Lord and the Titan. The other branches and the world ending remain open.

**Release checks.** The new controller and timing suite passed 58 checks in software Chromium. Sixteen tests cover ownership and merchant inventory. Eight cover same-day world events and the 70 percent threshold. The long world suite passed all 90 scenarios. An additional runtime audit checked 8,651 references after loading the game modules. Spikes and blades now have independent hit cycles. A trap killing a companion no longer creates a false murder charge.

**Next work.** Verify the other eastern branch and a continuous Vale fall and escape, carry an earned world victory through New Game Plus, and resolve rival calamity succession. Check the new System performance readout on hardware with full art and a physical controller. Finish the outstanding Writing reviews. 18.29 and 19.0 stay open. No percentage is inferred from the count of tests.

### Intervening releases

* [18.28.7 and 18.28.8](https://github.com/Lingsch/games/commit/75bba3e0fc7b19b5ed02bfb79ffea6b41c1581a8) improved quest directions and exits, protected one-time payments, restored paid stock and checked mixed combat.
* [18.28.9](https://github.com/Lingsch/games/commit/71e69d6880ea9de56754ca2810f738322d7cc575) changed all 27 named dungeon approaches and the Far Lands generator. It added clues, hidden paths, encounter placement and persistent shortcuts.
* [18.28.10](https://github.com/Lingsch/games/commit/c72d0b00507be451832f5fb57fdf35c950e822a2) addressed supply budgets, guardians, cover and weapon properties. The 243 scripted floor checks used separate dungeon starts. The 18.28.11 campaign checks one character’s resource budget across the regions instead.

## Build 18.28.1 • December 27, 2026 CT

[Release 09eb44d](https://github.com/Lingsch/games/commit/09eb44d9673c71b344dd7e69d2b9acf295ec8ccb) on main and gh-pages. [Pages deployed successfully](https://github.com/Lingsch/games/actions/runs/52089833300). Continue preserves the choice to Wake up or Skip. The cell door and recovered starter kit survive a browser reload. A dungeon fire processes the hour through the shared time system, then saves the recovered resources. [Tests and reproduction notes](https://github.com/Lingsch/games/blob/09eb44d9673c71b344dd7e69d2b9acf295ec8ccb/wayfarer-dev/campaign-18.28.1.md).

The fresh human Sellsword finished the toll-house on Fair and earned 40 coins from Ilse. One attempt died near the dart-room lever. A repeat cleared the nearby rat and used the safe fire, beat the Gaoler with starter equipment and then finished the jam errand. That repeat had both healing draughts, Mend, 100 coins and level 1. Hetta quoted 130 for the steel sword and 133 for the kite shield. Scripted movement and targeting assisted the route. The ordinary campaign after these early quests and the full PC and controller checks remain open.

**Next work.** Continue tracking earned resources past Halwick. 18.28.2 checks purchases of physical stock and deliveries. 18.28.3 checks existing saves, full-art performance and controls. 18.29 remains the feature-freeze review. Keep 19.0 pending.

## Build 18.28.2 • December 27, 2026 CT

[Release 09b81ed](https://github.com/Lingsch/games/commit/09b81ed56659af12b135013a01999385e9a729be) on main and gh-pages. [GitHub Pages deployed successfully](https://github.com/Lingsch/games/actions/runs/52090616838). Loose shop goods use the merchant till, stop offering a purchase during a closure, and stay sold out until a later open visit. Sneaking and theft marks continue to work. [Trade test results](https://github.com/Lingsch/games/blob/09b81ed56659af12b135013a01999385e9a729be/wayfarer-dev/trade-18.28.2.md).

Odda sold the existing apple for two coins. The till went to 302. That sale did not create a theft record. An old quote failed after closure, and a different item was still stealable while sneaking. Confirmed the reopen and refill, with the stolen good still missing. Nearby purchases at Saltmarrow and Odda passed with partial art. The shortage and timed-delivery assertions passed. Physical supplier travel and full room coverage remain open.

## Build 18.28.3 • December 27, 2026 CT

[Release b135287](https://github.com/Lingsch/games/commit/b1352872faa17af252ab96a26225deb40231bb3e) on main and gh-pages. [GitHub Pages deployed successfully](https://github.com/Lingsch/games/actions/runs/52090932839). Standard browser gamepads can move, look, fight, use objects, open the pack and choose menu actions. System lists the controls. Release after focus loss or disconnect before the controller sends another action. [Controls and test notes](https://github.com/Lingsch/games/blob/b1352872faa17af252ab96a26225deb40231bb3e/wayfarer-dev/controls-18.28.3.md).

Twenty-four gamepad checks passed with an injected standard mapping. The title opened and closed the release notes using controller input while rendering normally in Chromium. The keyboard, resize and menu regressions passed in software WebGL. On the published tree, the opening and independent save slots passed again, the New Game Plus and ending checks passed, and the extended world checks passed. One mixed bandit fight left one opponent standing on both 18.28.2 and 18.28.3. The other three encounters and the 17 focused combat assertions passed on both. Physical input, full-art hardware performance and the complete earned-money run remain open.

**Next work.** Continue the same Fair campaign from the first 100 earned coins in 18.28.4. Track gear, defeats, supplies and the regional ending without purse or experience grants. Use 18.28.5 to test a supplier moving actual goods between settlements, then broaden the object checks. Keep 18.29 for clean and existing save checks, a physical controller, full-art PC performance, and remaining Writing review before deciding whether 19.0 is ready.

## Builds 18.28.4 and 18.28.5 • December 27, 2026 CT

**18.28.4** protects Maren’s delivery parcel from ordinary food actions. Existing saves can deliver the old jar or ask Maren for a replacement. Quest and payout checks passed in three disposable slots. The quest replay reached 640 coins using supplied combat and pickup events. Hetta quoted 263 for the steel sword and kite shield. [Release dbf3797](https://github.com/Lingsch/games/commit/dbf379701f8c4feffca547a4abe49ded38392199) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52103277727) · [Campaign regression](https://github.com/Lingsch/games/blob/dbf379701f8c4feffca547a4abe49ded38392199/wayfarer-dev/campaign-18.28.4.md)

**18.28.5** adds a saved produce shipment from Little Hollin to Fenna’s Halwick stall. Linnet Ford carries a crate along the Shrine Road. The stall receives a shipment once. Tests ran the Vale geometry and NPC movement, and checked reload, closure, absence, older shipment records and marked stolen goods. The tested delivery was 12 apples and four turnips. Other suppliers keep timed deliveries. The extended world regression also passed. [Release cdb5acd](https://github.com/Lingsch/games/commit/cdb5acd6a2cca5eae65f85c796b591d68ee85e81) · [Pages deployment](https://github.com/Lingsch/games/actions/runs/52103759915) · [Route regressions](https://github.com/Lingsch/games/blob/cdb5acd6a2cca5eae65f85c796b591d68ee85e81/wayfarer-dev/supply-18.28.5.md)

**Fair combat check.** An isolated Sellsword used the starter iron sword, round shield and one healing draught to defeat Greymane at ordinary damage. The bounty brought the purse to 160. Ilse’s graveyard advance then brought it to 220. The Sellsword defeated the two guards in a separate Deacon chamber test and died with the Deacon still alive. The engine ran scripted movement and targeting, with assisted scene entry and dialogue. The test skipped the Catacombs approach and procedural floor, and it rendered no graphics. The complete creation-to-ending campaign, full-art PC performance and physical controller checks remain open.

**Follow-up.** The 18.28.6 entry carries the latest campaign and sign-off queue.

## Build 18.28.6 • December 27, 2026 CT

The half-day after defeat now processes daily world changes and elapsed-time effects before the recovery saves. The new test reproduced intoxication stuck at 64 and verified it cleared on waking. It also checked the day rollover, one time event, daily shortages, Hardy needs, recovery fee and reload. A combat defeat followed by the actual Wake up action preserved the steel sword and graveyard quest and left 41 coins after care. The parcel and shipment regressions passed again. [Release 1ce622f](https://github.com/Lingsch/games/commit/1ce622f4a36ed32797f4577ec04a8e32c7d44443) · [Successful Pages deployment](https://github.com/Lingsch/games/actions/runs/52104377159) · [Recovery test notes](https://github.com/Lingsch/games/blob/1ce622f4a36ed32797f4577ec04a8e32c7d44443/wayfarer-dev/recovery-18.28.6.md)

**Campaign checkpoint.** A repeat Fair Sellsword earned 220 coins from the opening and quest payments. Actual Trade actions spent 214 on a steel sword and two draughts, and Wait let the player enter the chamber at full health. The Deacon fell after three casts of Mend and five rolls, with four draughts still in the pack. The player looted his key, opened his coffer and handed its map to Ilse. The 250-coin reward brought the purse to 256 and added the Watch shield. Reload restored both rewards. This isolated engine scenario used scripted movement and targeting, direct dialogue and assisted scene entry. It skipped the dungeon approach and procedural floor and omitted graphics. It tested an affordable setup for the encounter. The full creation-to-ending run and physical PC and controller checks remain open.

An extended engine run took the Deacon’s bone coins to Gharro for a second Ossuary clue. Ilse supplied the key and Maren taught Ward and Turn and supplied two strong draughts. In a staged Ossuary chamber, the Sellsword fully defeated the Bonewright on Fair with the purchased steel sword and earned Watch shield. The game’s interaction put the die into the pack, and Ilse’s turn-in raised the purse to 656 and awarded the lampwrought sword. This tested fight, pickup and rewards with assisted entry. It leaves the dungeon approach and continuous campaign open.

**Next work.** 18.28.7 retraces the early route without scene jumps, then follows the Vale fall, escape and a regional ending with earned resources. 18.28.8 extends physical stock and object tests across more settlements and checks mixed enemy groups. 18.29 verifies clean and upgraded saves, full-art PC performance, physical controls and outstanding Writing review before the 19.0 decision.

## Test and publication log

December 27, 2026 CT. Published through Build 18.28 on main and gh-pages. Reproducible tests live in [wayfarer-dev](https://github.com/Lingsch/games/tree/1af5c9c2014df9bc8d7c71c08ac7e74f833270a3/wayfarer-dev). Each result describes the tested portion of its row. Use isolated browser saves. Tests use targeted setup and time jumps unless stated. Browser logic checks often suppress idle drawing.

| Build | Revision | Evidence and remaining work |
| --- | --- | --- |
| 18.12 | [db2f505](https://github.com/Lingsch/games/commit/db2f5059b53012d2d7b291a25016c18b7d77671c) | t424 measured 20 renderer passes before and zero after across ten refreshes in each of two paused menus. Five keyboard tabs, blur, resize, picture setting and resume passed. Partial art and software rendering. Full hardware and controller checks remain. |
| 18.13 | [8aec91d](https://github.com/Lingsch/games/commit/8aec91d4f312a442d5811db549f21b81951483ec) | t425 passed four starter-kit group fights and 17 focused checks including thin walls and target order. A mixed group defeated the unhealed starter in an exploratory run. The passing route used two draughts. t410 also passed. |
| 18.14 | [5251cca](https://github.com/Lingsch/games/commit/5251cca883b70cace124deb0d4ce50d1b70499e9) | t426 passed four groups covering legacy puzzle maps, saved chamber, shortcut, Far Lands reload and the original exit. Version 1 remains unsupported. Some missing fields were simulated. |
| 18.15 | [c8231a7](https://github.com/Lingsch/games/commit/c8231a7c6a1bcad6cf17d060373c32deba422d7b) | t427 passed 13 checks on fourfold light reach, load, skill, cover, expiration, physical actions and pickup. t415 passed the three stalls, Salter House and Odda’s shop. Coverage of all buildings remains open. |
| 18.16 | [8ff27cd](https://github.com/Lingsch/games/commit/8ff27cd1d9a26e96d8f170619e19af90183269f5) | t428 passed 22 checks with identical goods from two owners, legacy stacks, fine, storage, fence, buyback, confiscation and recovery. New stolen units carry identity. Unmarked old stacks stay anonymous. |
| 18.17 | [112e0f9](https://github.com/Lingsch/games/commit/112e0f921062f291dfef0f23f4ddde011904e0a1) | t429 passed 18 checks on replacement needs, purse limits, delivery delays, closures, shortages and earnings. Deliveries use timed routes. Visible travelling suppliers remain open. |
| 18.18 | [2622eaf](https://github.com/Lingsch/games/commit/2622eaf92482e955427f565ec236c3c8fadcc9ec) | t430 passed six groups with supplied materials, travel, manual hammer work, spare copies, deadlines and partial returns. A stale action formerly paid twice. Verified a single 385-coin payment. Elevated smithing and simulated dates. |
| 18.19 | [4b7e6a9](https://github.com/Lingsch/games/commit/4b7e6a96509ed4f6aa635c65141aeb4881d1a497) | t431 passed 13 checks. Two identical thefts on the same day had different witnesses. Sleep, departure, recognition of magic, a false story, conversation, trust and return survived reload. Controlled witness positions. Full daily schedules remain open. |
| 18.20 | [cf3200a](https://github.com/Lingsch/games/commit/cf3200a5cf3c5de8d96990e7832386b0df557c5a) | t432 tested pickup, cooking, eating, theft, sale, rest and reload at Halwick, Saltmarrow and a generated land. All three autosaves restored fatigue at 65 before the repair and 9 after. Locations and merchants were staged. t415 separately exercised physical stock. |
| 18.21 | [8616538](https://github.com/Lingsch/games/commit/86165388a44046842d943f8564aac7af7754567f) | t433 passed 24 checks on recruitment, the next evening’s reservation, travel, saved appearance, six occupations, food and departure. t367 and t370 also exercised earlier settlement and hunger events. |
| 18.22 | [b11dc20](https://github.com/Lingsch/games/commit/b11dc2011cf552f669f4d0bbf11886de58027fd7) | t434 passed 13 checks on truces, orders, duplicate aid, succession, seat relocation, petitions and collapse. t409 retains a legacy displaced-seat scenario. |
| 18.23 | [d6974f1](https://github.com/Lingsch/games/commit/d6974f190b9dd18522273d2fe7841cb6d014777c) | t435 passed five groups. A delayed indoor exit on day 14 protected the escape route and left three fronts for day 44. An isolated no-exit run crossed day 42 while sleeping and all four histories now start on day 42. Verified 45 survivor routes after reload. |
| 18.24 | [79ae765](https://github.com/Lingsch/games/commit/79ae765ba64f48539a7188cee22517d0e8113694) | t436 passed 22 checks on storage, identical deposits, broken chests, protected drops, renewal, return visits and one-time rewards. t368 also passed. Older nonempty generic containers stay protected until emptied. |
| 18.25 | [619cc0a](https://github.com/Lingsch/games/commit/619cc0a186d0df06aca36c97e62f737d81e9dce6) | t437 passed 21 checks including three and four fronts, alternative triggers, ending choices and New Game Plus. 90 carryover, size and pace combinations exercised separately. Pace changes realm expansion. Early story deadlines still use the original clock. |
| 18.26 | [253417a](https://github.com/Lingsch/games/commit/253417aa1dbc27b89006a9ba908557c0f73dabb6) | t438 passed 33 conditions on 14 alternate questions, incomplete quests, Thorne’s four distinct replies, witness recognition and trade. t417 retained the previous reunion and evacuation questions. Verified all 2,725 entries by script file hash and count on the Writing branch. No change in batch approvals. |
| 18.27 | [abce238](https://github.com/Lingsch/games/commit/abce238f08cd20afa2d834df47b3ab94155f8e98) | t420 completed all three regional outcomes. t439_food refused nine portions plus rot, then took two breads and eight purchased apples, leaving the rot. t439 targeted ordinary-damage encounters, indoor compass turns and a Wait save with staged experience. The full normal-speed campaign remains open. |
| 18.28 | [1af5c9c](https://github.com/Lingsch/games/commit/1af5c9c2014df9bc8d7c71c08ac7e74f833270a3) | t440_household and t440_wait passed 34 checks. Fourteen legacy fixtures passed. t440_world passed 90 scenarios including six contested orders. The four-region campaign checks, two signature options and t409 were rerun. The updated dialogue index contains 25,713 tagged entries. Hardware, all-object coverage and full play duration remain open. |

[Test notes and exact coverage](https://github.com/Lingsch/games/blob/0749adf0b7c929b68c37a3eac6260084d133c2df/wayfarer-dev/cycle-18.12-18.28.md) · [Release tree and updated script index](https://github.com/Lingsch/games/tree/0749adf0b7c929b68c37a3eac6260084d133c2df/wayfarer-dev/script). Both branches at 0749adf include the indexed dialogue after the gameplay commit. Verified 97 changed files against the release tree. [GitHub Pages deployed successfully](https://github.com/Lingsch/games/actions/runs/52080428135). The public Game Hub and title both showed 18.28. What’s new opened, Show earlier builds listed every release from 18.12 through 18.28 and Close returned to the title. The cloud browser was slow enough to time out twice on the first scene before responding. Test startup on a real PC.

A level 13 player on Fair spent 491 of 750 test coins on equipment and supplies, finished all eleven eastern quests and kept the title after reload. The test supplied experience, moved between objectives and skipped puzzle floors. A separate accelerated run covered those floors. A second win used all six healing draughts. Two repeat runs on the merged game also succeeded, one with gifted food and one with ten purchased portions. Defeat, recovery and the boss returning were checked separately. Normal earnings, play time and difficulty from a fresh creation remain open.

In 155 realm simulations, 154 reached a finale trigger by day 600 and one on day 657. A separate contested world, medium seed 982034, kept exchanging lands. With the south protected, the three fronts can hold at most 176 eligible lands. The 70 percent threshold requires 178. The seven-hall route remained available in all six tested orders using test funds and quest records. No automatic timeout was added.

The new index reflects existing answers. The Writing ledger still has four batches closed with gaps, four without reports and one awaiting retest. No pending writing was approved. The new tests use disposable profiles. The art checkout was partial, and software rendering does not establish PC performance.

**Open sign-off.** See 18.28.16 above for current results and unresolved checks. Reserve 19.0 for the completed audit.

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
