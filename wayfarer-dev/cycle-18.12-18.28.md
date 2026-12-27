# Wayfarer • Feature completion test notes, 18.12 onward

December 27, 2026 CT • Gameplay. [Roadmap and acceptance checks](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-18-Feature-Completion.md) · [Previous campaign run](campaign-18.3.md). Contains campaign spoilers.

## Reproducing the checks

Run the JSON scenarios individually with the browser runner in this folder. Use a fresh browser context, a disposable save and the game's normal art folders. The runner expects local paths for Chrome, the games checkout and the output directory. Use a separate port for each concurrent run. Require READY, zero failed steps, no page errors and the intended scene in the returned data. The realm simulation runs separately with Node.

```sh
python3 -I run.py t424_pc.json --port 8840
node t409_endings.mjs
node saycheck.mjs "$PWD/../wayfarer/js"
```

The recorded results use isolated Chromium profiles and a partial art checkout with the people, ground textures, three market stalls, Salter House and Odda’s shop. Optional missing artwork generated HTTP errors. Most logic scenarios suppressed idle drawing or stepped the game explicitly. Drawing checks used software WebGL. Time jumps, directed movement, selected quest states and test equipment shorten scenarios. Full-art PC, controller, long-session memory and ordinary campaign duration remain separate checks.

## Evidence by build

| Build | Scenario | Result |
| --- | --- | --- |
| 18.12 | [t424](t424_pc.json) | t424 measured 20 renderer passes before and zero after across ten refreshes in each of two paused menus. Five keyboard tabs, blur, resize, picture setting and resume passed. Partial art and software rendering. Full hardware and controller checks remain. |
| 18.13 | [t425](t425_groups.json) | t425 passed four starter-kit group fights and 17 focused checks including thin walls and target order. A mixed group defeated the unhealed starter in an exploratory run. The passing route used two draughts. t410 also passed. |
| 18.14 | [t426](t426_legacy.json) | t426 passed four groups covering legacy puzzle maps, saved chamber, shortcut, Far Lands reload and the original exit. Version 1 remains unsupported. Some missing fields were simulated. |
| 18.15 | [t427](t427_hands.json) | t427 passed 13 checks on fourfold light reach, load, skill, cover, expiration, physical actions and pickup. t415 passed the three stalls, Salter House and Odda’s shop. Coverage of all buildings remains open. |
| 18.16 | [t428](t428_ownership.json) | t428 passed 22 checks with identical goods from two owners, legacy stacks, fine, storage, fence, buyback, confiscation and recovery. New stolen units carry identity. Unmarked old stacks stay anonymous. |
| 18.17 | [t429](t429_trade.json) | t429 passed 18 checks on replacement needs, purse limits, delivery delays, closures, shortages and earnings. Deliveries use timed routes. Visible travelling suppliers remain open. |
| 18.18 | [t430](t430_orders.json) | t430 passed six groups with supplied materials, travel, manual hammer work, spare copies, deadlines and partial returns. A stale action formerly paid twice. Verified a single 385-coin payment. Elevated smithing and simulated dates. |
| 18.19 | [t431](t431_witness.json) | t431 passed 13 checks. Two identical thefts on the same day had different witnesses. Sleep, departure, recognition of magic, a false story, conversation, trust and return survived reload. Controlled witness positions. Full daily schedules remain open. |
| 18.20 | [t432](t432_towns.json) | t432 tested pickup, cooking, eating, theft, sale, rest and reload at Halwick, Saltmarrow and a generated land. All three autosaves restored fatigue at 65 before the repair and 9 after. Locations and merchants were staged. t415 separately exercised physical stock. |
| 18.21 | [t433](t433_recruits.json) | t433 passed 24 checks on recruitment, the next evening’s reservation, travel, saved appearance, six occupations, food and departure. t367 and t370 also exercised earlier settlement and hunger events. |
| 18.22 | [t434](t434_govern.json) | t434 passed 13 checks on truces, orders, duplicate aid, succession, seat relocation, petitions and collapse. t409 retains a legacy displaced-seat scenario. |
| 18.23 | [t435](t435_fronts.json) | t435 passed five groups. A delayed indoor exit on day 14 protected the escape route and left three fronts for day 44. An isolated no-exit run crossed day 42 while sleeping and all four histories now start on day 42. Verified 45 survivor routes after reload. |
| 18.24 | [t436](t436_restore.json) | t436 passed 22 checks on storage, identical deposits, broken chests, protected drops, renewal, return visits and one-time rewards. t368 also passed. Older nonempty generic containers stay protected until emptied. |
| 18.25 | [t437](t437_replay.json) | t437 passed 21 checks including three and four fronts, alternative triggers, ending choices and New Game Plus. 90 carryover, size and pace combinations exercised separately. Pace changes realm expansion. Early story deadlines still use the original clock. |
| 18.26 | [t438](t438_words.json) | t438 passed 33 conditions on 14 alternate questions, incomplete quests, Thorne’s four distinct replies, witness recognition and trade. t417 retained the previous reunion and evacuation questions. Verified all 2,725 entries by script file hash and count on the Writing branch. No change in batch approvals. |
| 18.27 | [t439](t439_balance.json) | t420 completed all three regional outcomes. t439_food refused nine portions plus rot, then took two breads and eight purchased apples, leaving the rot. t439 targeted ordinary-damage encounters, indoor compass turns and a Wait save with staged experience. The full normal-speed campaign remains open. |
| 18.28 | [t440](t440_household.json) | t440_household and t440_wait passed 34 checks. Fourteen legacy fixtures passed. t440_world passed 90 scenarios including six contested orders. The four-region campaign checks, two signature options and t409 were rerun. The updated dialogue index contains 25,713 tagged entries. Hardware, all-object coverage and full play duration remain open. |

## The eastern campaign on Fair difficulty

The test character gained enough experience to take twelve level-ups, used seven perks, started with 750 test coins and skipped the opening. Scripted travel and target selection shortened the route. The underground puzzle floors were turned off for t439. The separate t420 regression exercised all five eastern floors. Neither invulnerability nor a damage multiplier was enabled in the balance test.

With starter equipment, level 6 and 10 runs fell to the Ember Lord. A level 13 run got through that fight and fell to the Titan King. For a second level 13 run, the character bought a steel sword and kite shield for 263 coins, then four draughts and two stamina tonics for 228. The player rested in Cragholm and in the tower. Reloading after Wait restored the health seen on screen.

| Encounter | Damaging attacks | Health at finish, out of 292 |
| --- | --- | --- |
| Harron | 7 | 200.8 |
| Rock-Mouth, five crawlers | 10 | 153.5 |
| Ember Lord | 14 | 71.0 |
| Titan King | 48 | 185.3 |

Two tonics and a loaf of bread were used. Six healing draughts remained. The player received the 800-coin reward, bought nine apples from Fenna for 18 coins and handed them in with the remaining bread. All eleven eastern quests and the Hydra-Speaker title survived reload. Variation in attacks and damage is expected across runs. The test does not establish whether an unassisted player will earn 491 spare coins by this point.

A second equipped run ended the Titan fight with 90.7 health, zero stamina and no bread, healing draughts or tonics. Fenna sold three apples, three turnips, two portions of cheese and two eggs for 24 coins. The quest accepted exactly ten portions and left the spoiled food behind. A gift from a grateful NPC changed how many portions the player needed to buy on another attempt. The repeat test now counts edible gifts. A separate defeat test confirmed the temple recovery, a save and reload, and the return of exactly one Titan with 700 health. In t439, check the title and provisions for a win. A recovery result tests the retry path only.

Run [the food check](t439_food.json) and [the Wait check](t440_wait.json) separately. [World checks](t440_world.mjs) accept the `--long` option. For the west and east scripts, load the deep artwork before immediately using a stair. The western fixture first failed with a missing local prop bundle. Rerunning with the assets in place cleared all thirteen quests. The southern run exercised the altar and second boss phase. The northern run checked evacuation, travel and the signed conclusion. The broader legacy pass included t344, t350, t354, t360, t362, t363, t367, t368, t370, t374, t426, t428, t433 and t436.

## Places and actions

| Place | Actual interaction | Setup limits |
| --- | --- | --- |
| Odda’s counter in Halwick | Pick the shopkeeper behind stock. Pay for a single apple. Reload the shop and take a different apple while sneaking. | t415 uses the room models and test positioning. |
| Saltmarrow | Buy an apple, fish and spices at different stalls. Confirm a purchase on the Nearby panel. Open a Salter House shutter, look inside and harvest both plants. | t415 sets time and moves to the stalls. |
| A generated land, Saltmarrow and Halwick | Pick up fish, cook and eat it, take a marked apple, sell a clean one, rest and reload. Compare the player’s funds, property marks, room, clock and needs. | t432 calls the crafting and merchant routines directly. The merchants are fixtures. This does not establish a physical supplier visit or an available stove at each coordinate. |
| The east | Follow tracked objectives inside Rock-Mouth and test the player’s remaining supplies. | See the balance result above. The full ordinary campaign remains open. |

## Time and competition

The story clock starts from completion of the first eligible line. One test completed on day 5, crossed the day 12 deadline inside and emerged on day 14. The player’s north road stayed open when the other three fronts appeared on day 44. A second setup left no protected road and crossed day 42 in one long rest. All four threats dated their arrival to day 42, including realm history. The pace setting affects realm expansion. It does not change the seven-day and thirty-day story intervals in these tests.

The standard 155 realm simulations produced 154 triggers by day 600. Small seed 100013 with no fronts triggered by alliance on day 657. In a separate 72-world run, 71 reached the threshold by day 2400. In medium seed 982034, the protected southern sector has 78 of 254 eligible lands. The other three sectors have 176 combined. A 70 percent share requires 178. Ownership kept changing even in the extended run. The alternate guild route remained available. Do not force an ending merely because time passes.

## Writing review

Compared all eleven original script files against their indexed Git hashes and row counts on [the Writing branch](https://github.com/Lingsch/games/tree/b3b29099c277088a99b82e0636a1b6ed2ff23254/wayfarer-script). The recorded review ledger has four cleared batches, four closed with gaps, four without reports and one awaiting retest. Keep the Choir and Folly submissions in review. The alternate inputs in 18.26 call existing answers, with the quest, decision and person checked first. The matching test for Far Lands conversation evaluated 37,800 typed prompts with no empty or unresolved answers. This automated check cannot judge the writing voice.

## Rollback

Retain a copy of the save before opening it in an older version. Restore game revisions newest first on both release branches, preserving unrelated changes in the Game Hub. Rolling back the game cannot recreate property or events that were already missing from an older save.
