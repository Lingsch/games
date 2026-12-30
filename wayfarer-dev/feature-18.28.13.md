# Wayfarer 18.28.13 | Saltmarrow to Mourne

December 29, 2026 CT. Gameplay integration. PC single player. This pass covers a Salt-Warden campaign, two naval opposition levels, the four Vale decisions and save recovery. Feature sign-off remains open.

## Campaign evidence

Rowan started in the creator as a human Sellsword on Fair. The day 37 collapse interrupted play. Reloading the undecided escape restored the choice. Rowan took the north pass and met Rose on day 38. Brina's lead took him to Gullsend at night. After defending the beach he reported to Tolly, joined the Admiral, lit Gullwatch, brought the captain's log to Redd and returned the Pearl to Shellhome.

He paid the ferry fares and bought a silver sword at the forge. He sold loot, waited for the shipwright's delivery and paid 300 coin plus 30 firewood, 10 linen and 10 iron ingots. He named the ship The Lantern on day 47 with 47 coin left. He evacuated Gullsend and left its houses standing. The Free Captains, Shellhome, warship and navy gave him the leverage to keep the Admiral on side. The Iron Company remained optional.

| Saved milestone | Second campaign result |
| --- | --- |
| Siege on day 49 | Three waves cleared. Terrothy died and Rowan received one sea gate key. |
| Sea battle on day 50 | Boarded from the middle pier, sank four ships and disembarked at Mourne. Lowest health at sea was 119. |
| Keep on day 50 | Reached the throne level without healing potions. Cleared the east and west approaches and defeated Orvane. |
| Epilogue on day 51 | Took the Kestrel back to the quay. The Admiral paid 800. Reload retained 997 coin, the Salt-Warden title, harbor house, Tidebreaker and Bone Crown. Level 6 and 97 recorded kills. |

Two development runs reached the same ending. The earlier one ended at level 5 with 833 coin and 102 recorded kills. Both used the same character seed. They included retries from earned saves while the game and pilot were adjusted. These are completion checks. They do not estimate human win rates or play time.

## What changed during play

- A trail could end at a completed quest. The diary and compass now follow the next open lead, including an outstanding ship order, the actual berth, island landing and the correct survivor. Changing rooms retires the old compass beacon.
- An iron blade could never hurt the first ghost at Grimhold. Gorm stocks a silver sword, Tamsin sells silver arrows and the diary explains when to bring them. The crew can answer the east quay flag if the captain dies. The voice's invitation now permits return passage before the Admiral's bargain.
- Guard groups converged on entrants. Gullwatch, the Merrow Cave and Mourne retain their guard counts and save keys, with staggered sight lines and room to approach the throne. The Mother could cast Mend indefinitely against a ruined sword. She now has two heals. She and Orvane step back briefly after casts and call reinforcements at distinct health thresholds. Both retain their base damage and health.
- A vanished attacker could count as a kill. The active slot now owns siege progress. Returning restores missing opponents and honors Terrothy's surrender or death. The fleet tracks individual ships, preserves earned sink credit and recovers the player's vessel after temple revival. Older saves without a wave roster cannot reconstruct undocumented early kills.
- A throne challenge could award a victory before the fight. Pending and victorious states are distinct. Retrying does not spend another sword. The story award and corpse no longer produce two crowns.
- The Vale collapse could award unfinished stories or start a new one. Closed stories now stay closed. Existing arrival progress, regional enemies, smoke, monuments and collision follow the active save.
- The older regional pilot stood idle outside the Hydra's reach even while taking damage. Removing its special wait restored the runner's normal combat and healing logic. Its original failure also reproduced against the parent build.
- Placing the new flag before the road opened changed unrelated random rolls. The east quay flag now waits for access. Sorrel sometimes drops armor instead of a sword. The campaign pilot now trades that armor at Hetta’s forge if necessary. The alternate slot reached Thrain, bought the fire ward and retained a healing potion. No drop rates changed.

## Reproduce

Use Node 24 from the repository root. Run full scene checks sequentially on a modest machine. The headless fixture replaces display, storage and network art. Missing optional art messages in the fixture say nothing about rendering on the published site.

```sh
node wayfarer-dev/t463_coast.mjs
node wayfarer-dev/t464_valechoices.mjs
node wayfarer-dev/t465_fleet.mjs
node wayfarer-dev/t466_coast_guide.mjs
node wayfarer-dev/t467_siege.mjs
node wayfarer-dev/t458_fall.mjs
node wayfarer-dev/t447_regional.mjs
node wayfarer-dev/t453_campaign.mjs --all
node wayfarer-dev/t449_saves.mjs
node wayfarer-dev/t450_delves.mjs
node wayfarer-dev/t455_persistence.mjs
node wayfarer-dev/t457_catalog.mjs
node wayfarer-dev/t459_rivals.mjs
node wayfarer-dev/t462_orders.mjs
node wayfarer-dev/t440_world.mjs --long
```

The coast runner calls the creator and fall runner, then passes only the saved game between processes. The development runs invoked these same stages separately. The pilot knows destinations and telegraphs, uses accelerated waiting and skips the screen fade. It uses movement, combat, the ferry, real prices and stock, equip and level choices, the helm and dialogue. No inventory grants, quest edits or direct location jumps were used to clear the coast. The four Vale triggers and alternative endings use separate staged tests.

| Check | Observed coverage |
| --- | --- |
| Vale decisions | 37 passed. The parent passed 18. Includes all four stories, early and late triggers, competing choices, old clocks, prior travel and slot changes. These tests stage prerequisites and use simplified arrivals. |
| Fleet | The staged allied voyage sank three ships with a reload. The opposing Admiral voyage sank five including the flagship. Death, revival, old berth and different saves passed. |
| Quest guidance and balance | 13 passed, including both dark outcomes, a retry, older quest data, east quay access, ten round trips between cells and the finite reinforcement schedules. |
| Siege | Four staged tests passed with real saving, quest state and rewards. Simulated actors exercise missing enemies, three waves, changing slots, recovery, surrender and death. |
| Campaign and saves | The fallback reached the regional deadline on day 67. The regional pilot and the creator campaign reached all three Cinderlands outcomes. Three synthetic save slots preserved the old shortcut and Far Lands exit. |
| Dungeons | 27 named floors and 650 generated layouts checked. This is structural coverage with selected interactions. The combat replay in this build uses melee on the coast. |
| World and assignments | 90 scenarios including the 36,000-day contested case, 16 rival tests, eight persistence tests, 176 destinations and 32 assignment repairs passed. |
| Integration | 332 game modules parsed. Preload covers 324 scripts. The live registry checked 8,654 references with zero invalid. The older text scanners produced byte-identical reports to the parent, including existing warnings. Regenerated the script index and northern text. |

## Next work and rollback

Follow the Red Reach and Thornwild from earned saves. Complete each Vale story through ordinary play and test the remaining Makers combat routes. Revisit the coast with ranged and magic builds, original player saves and a physical controller. Review full-art PC performance and the revised conditional text with Art, Writing and Director. Reserve 18.29 and 19.0 for the remaining audit.

The previous Wayfarer release is [18.28.12](https://github.com/Lingsch/games/commit/9a6e25fa3cd09be5ebd9f9dd0fedbaa0d4cbc84c). For a rollback, preserve player saves first. Revert only this release's changes on top of the latest shared branches. Keep unrelated games and the sync client intact. Recheck the title, game shelf, three saves and the coast quest state. An older build cannot interpret new partial wave progress.
