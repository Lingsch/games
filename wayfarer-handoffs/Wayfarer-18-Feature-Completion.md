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

Starting point is 18.11. Its accelerated campaign runs and world simulations are documented in the gameplay handoff. Full-art hardware timing, controller testing and normal-speed campaign balance remain open.

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
