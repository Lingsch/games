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

## Test and publication log

December 27, 2026 CT. Published through Build 18.25 on main and gh-pages. Reproducible tests live in [wayfarer-dev](https://github.com/Lingsch/games/tree/619cc0a186d0df06aca36c97e62f737d81e9dce6/wayfarer-dev). Each result describes the tested portion of its row. Use isolated browser saves. Tests use targeted setup and time jumps unless stated. Browser logic checks often suppress idle drawing.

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

Pages succeeded for 18.14 and 18.18. Verified both branch heads and the changed file hashes through 18.25. The standard 155 simulations triggered 154 finales by day 600 and the remaining small map at day 657. Extra seed 982034 in a medium world with three active fronts is under investigation for a prolonged stalemate. No controller or full normal-speed campaign claim.

**Next work.** Continue with 18.26 dialogue checks, 18.27 ordinary campaign combat, and 18.28 regressions. Hold 18.29 and 19.0 until the open checks are resolved.

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
