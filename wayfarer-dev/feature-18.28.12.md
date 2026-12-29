# Wayfarer 18.28.12 | From the Vale to a second life

December 29, 2026 CT. PC gameplay and regression work. Feature freeze remains open. The previous Wayfarer release was [3e761fc](https://github.com/Lingsch/games/commit/3e761fcc906cf7d40f1d8e862e37909957cb83cc). To roll back, revert this release commit on both publication branches. Keep later changes to the games shelf and other games.

## What to try

* Save at the escape decision and reload. The same people should be alive and the same exit offered. Enter Saltmarrow, track Rose and follow her lead to Brina.
* On the Titan's Stair compare the throne and the opening. Return after binding the Hydra and check the weight of your pack.
* Finish a journey and start another in a free slot. Select equipment, spells, skills and a friend. Try a town under occupation. Follow the compass to the envoy, accept work, return and report. Reopen the save to check the payment and rank.
* Load an older completed game after finishing a second one. Your latest winner should still supply the next journey. If browser storage lost the separate carryover record, open the completed journey to rebuild it.

## Campaign results with spoilers

One Fair Sellsword went through the creator, the toll-house, Halwick, the ward, Harron, the Cinderlands and both floors of Emberdeep. The three runs below share the same unmodified save before choosing a side. Rowan was level two with five coins at the decision. The navigator knew the routes and recipes. It gathered supplies, hired help and used normal damage, equipment, spells and healing. No clock, quest, health or inventory grants were used on this leg.

| Ending | Last opponent | Total kills | Coins on reload |
| --- | --- | ---: | ---: |
| Hydra-Speaker | Titan King | 46 | 805 |
| Titan-Friend | Lava Hydra | 48 | 805 |
| Breaker of Chains | War-Engine | 70 | 805 |

All three finished the eleven eastern quests. The neutral route cleared all three floors of Titanheart. Fixed guidance at the Stair and stale alliance choices. A spent chain now leaves the pack after a successful binding, freeing 12 weight. It stays for retries. The older successful save case also passed. No combat coefficients changed. The earned route reached the ash circle with 14 HP and needed careful resource management. This is a single build and seed, with no general win-rate claim.

The Hydra-Speaker slot continued into a medium world on seed 100042. The Vale fell on day 8. A sovereign bloc first qualified on day **433** with 178 of 254 counted lands. This opened the Makers story. The test used the Clerk, the First Hand, the table and the personal signature choice. No other signatories remained at the decision. Day **436** ended the story and unlocked The Undersigned. A second run from the saved regional victory repeated both dates. The clock advanced through the game time routine in quiet 24-hour steps, skipping daily scene repopulation. Meetings used the available dialogue actions and skipped walking between seats. The region, the finale and the next life exchange serialized saves between processes. This is accelerated testing, without continuous survival play or a human playtime measurement.

Cairn used a new seed and the unlocked calling at each of ten starts. All ten preserved Rowan's slot and carried three items, three skills, three spells and Brakka's relationship. A fourth spell stayed behind. The friend selection grants recognition and the recruitment route. The test did not recruit Brakka again. Four occupied starts followed their envoy markers and took work. In the Gold town, Cairn bought the well for 250 and reported twice. One payment of 150 and one promotion persisted. The navigation fixture skipped the walk between these towns. A Titan birth reloaded the first save taken during the travel fade and arrived in the right town with the same territory.

A separate run started in the creator and left every Vale line unfinished. Harron came on day **37**. There were 25 deaths, 36 displaced residents and 18 sent north. The escape and arrival saves were both reloaded. Rose handed tracking to Brina on day 38. The three unresolved regions fell on day **67**. Pace controls opened and the results survived day 68. The test used the Wait control with accelerated transitions. Previously committed timers are preserved. Old saves without a pending decision flag cannot reliably distinguish an interrupted escape from a completed one.

## How to repeat

Use the repository root, Node 24, ImageMagick identify and convert, and the repository's local art and vendor files. The headless scene fixture replaces the renderer and browser storage. Unserved optional prop and creature packs can log 404s. The creator loads the local people assets. Keep test saves disposable. Check the exit status of each command.

```sh
node wayfarer-dev/t453_campaign.mjs --all --export-hydra > campaign.log
node wayfarer-dev/t460_replay.mjs --export < campaign.log > victory.log
node wayfarer-dev/t461_second.mjs < victory.log
node wayfarer-dev/t458_fall.mjs
node wayfarer-dev/t447_regional.mjs
node wayfarer-dev/t409_endings.mjs
node wayfarer-dev/t440_world.mjs --long
node wayfarer-dev/t455_persistence.mjs
node wayfarer-dev/t459_rivals.mjs
node wayfarer-dev/t462_orders.mjs
node wayfarer-dev/t449_saves.mjs
node wayfarer-dev/t450_delves.mjs
node wayfarer-dev/t457_catalog.mjs
CHROMIUM=/path/to/chromium python wayfarer-dev/t456_controls.py
```

| Verification | Result |
| --- | --- |
| Regional fixtures | All four staged exits, three eastern outcomes, slot isolation and chain recovery passed. |
| Final story fixtures | Five staged outcomes, defeat and retry, spell transfer, repeat finish, restoring a missing profile and reopening older winners passed. 152 of 155 realm scenarios triggered, with zero blocked meetings at those triggers. |
| World and rivals | 90 scenarios passed. 71 of 72 normal cases and 12 of 12 alternate pace cases reached dominance. A 36,000-day contest correctly stayed open. 16 rival and 8 persistence checks passed. |
| Envoy orders | 176 destination checks and 32 legacy repairs passed across all four sizes. Invalid jobs sent to the four lands or Tally Ground receive a valid town. Work already completed does not move. |
| Saves and dungeons | Three slots, version 2 upgrade, unsupported version 1 rejection and Far Lands return passed with test records. Structural checks covered 27 named floors and 650 generated samples. |
| Static and runtime | 332 modules parsed. Existing static reports were unchanged. The runtime registry check found zero invalid references among 8,652 checks. Three of 33 script files changed. |
| Controls | 58 Chromium checks passed with simulated input and software rendering. |

A defeated invasion now either ends or submits. The victor keeps the army if another independent calamity is stronger or the defeated lord has subjects. A job-critical town or a served lord's last foothold can force a truce. Legacy restoration needs a recorded rival defeat and the same rival still holding the unprotected town. No existing liberation, guild or protected site is reversed. No change to the 70% threshold.

## Still open

The remaining work includes earned outcomes outside the east, the full Vale decision matrix, combat routes through the world finale, real player save samples, full-art PC performance and physical gamepad checks, and Writing review. The personal signature route is the only world conclusion earned in this pass. The other final outcomes used staged fixtures. These results do not authorize a feature freeze or a 19.0 release.
