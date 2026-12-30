# Wayfarer 18.28.15 | The Net on the Peg

December 29, 2026 CT. PC single-player gameplay. Existing version 2 slots stay in place.

## What to try

Ask Widow Harrow about the drowned chapel. Old Hobb sells a picture box. Rent Aldous’s boat and bring it to a stop above the bell. When the bell rings against the hull, turn southeast and look for the eye. If you miss it, you can still try at night.

Aldous takes passengers south at level 5. After the Vale falls, the boatmen can take you from the Dunmere ferry rack even if you are below level 5. A trip downriver costs 40 coin. Coming back is free. Allow eighteen hours each way.

Ask Kaya about Itzala. Hear both priestesses. Pick moonmoss at the Ape Ruins for Zeli, and approach the altar when ready for a fight. In the Drowned Steps, look for the Sisters’ supplies off the path to the tablet. The Moon Temple raid can begin from 8 pm until 4:30 am. Report the outcome before asking Tahla about the name on the stone.

After earning a title and delivering Ama’s letter, return to her trade-house in Itzala. Bring the net from Dunmere to the rack at the Landing. Choose the ferry crew for two fish a day or Zeli’s helpers for one moonmoss a day. The first share comes the following day. Missed days do not accumulate.

## From the creator to a working net

Rowan was a human Sellsword, seed 100042, on Fair. The simulation used real movement, menus, fighting, inventory, calendar and saves. It knew the destinations and timed defenses precisely. It used a test browser, accelerated fades, the Wait command and fresh processes that loaded the preceding slot. The picture test verifies camera framing and the saved subject tag. It does not check the JPEG. Most art was omitted.

| Day | What happened in the corrected run |
| --- | --- |
| 1 | Returned from the Toll-House. Got Haskett’s word for Little Wat and freed him. Warned four households, bought a picture box, rented a boat, raised the bell and photographed the creature. |
| 2 | Gave Harrow proof, hung the bell and arranged a flood watch. The seven-day countdown began. Bought ingredients and brewed potions, hired Brakka, defeated Sorrel and recovered his notes. Reached level 2 with 246 coin before buying a sword and maintenance supplies. |
| 9 and 10 | The Choir took the Vale. Aldous fled south. Rowan escaped downriver and arrived with 30 coin. The regional deadline was day 39. Registered both waystones, spoke to both temples, took Ama’s letter, gathered five moonmoss for Zeli and defeated Old Grey. Gave the seed to Tahla, read the tablet and defended the Moon Temple. |
| 11 | Cleared the Sunken Throne. At level 4, defeated Ixmel and the Green Father with a steel sword. Spent three healing potions across the two fights. Chose sleep, gave Aldous the letter at his camp and reported to Tahla. All twelve southern chapters closed. Moon-Sworn, the Moon-Spear, the Moon-Hide and 950 coin after the 800-coin payment survived reload. |
| 11 to 13 | Accepted The Net on the Peg, travelled both ways for free and chose the Green Cup. Collected one moonmoss on day 13. Reload preserved the choice, collection day and 950 coin. |

There were retries during development. A poorly supplied attempt failed at Sorrel’s camp. One earlier simulation could pick plants on an unbuilt property because its test browser omitted the housing rules. The corrected Thornwild run loaded housing and paid for the ingredients. No items, levels, destinations or quest completions were granted in that run. Recheck older campaign pilots with housing loaded before using their spare coin to tune prices.

## What changed in combat and travel

- The three stockade rounds, Old Grey’s group and the two waves at the Moon Temple remember defeated opponents. Attackers enter from separate positions. Once the raid starts, crossing dawn or leaving the area cannot switch the attacking side. A legacy slot already past the raid keeps its progress.
- The compass tracks the current fight, the tablet, the exit and the next report. The Warden’s orders and the Itzala board cover missing leaders. When Aldous moves, his letter can go to his camp. The crew can forward it or leave it with the net if he has died.
- In the last chamber, Ixmel recovered faster than the worn steel blade could hurt her. She can now use Restoration once per duel. The two bosses keep their wounds, spent calls and surviving helpers when the player leaves or reloads. The room has more space to circle, guarded supplies and a wheel that shows the outcome.
- On the first two-seed pass, 323 of 324 attempts cleared. A melee player defeated the Foreman on Deepcut 2 and then ran into the gap between a tank and a coil for 73 seconds while a surviving Listener fired. A sidestep around the props cleared the same encounter. The test pilot can now try this with DETOUR=1.
- Summoned Listeners could retreat continuously while other casters on the same floor got one short retreat per cast. They now follow the summoner’s floor rule. On the full retest with the original direct chase, the same Deepcut run used two healing potions and finished the fight. The extra steering option was off for the main comparison.

## Dungeon results


The final direct runs cleared 324 of 324 floor attempts and all 204 stair bosses. Separately, all 81 secret routes opened a shortcut, followed the clue, revealed the concealed wall, reached the cache and cleared the floor. The test checked that the cache was available. It did not take the contents. No run restarted a later floor in isolation.

Each build began each dungeon with representative equipment and level, then carried damage and supplies between floors. The later reaction profile waited longer on contact, missed some defense windows and often fired the bow early. Aim still used the game’s target lock. These results measure repeatability on known paths. They cannot predict how often human players will find the secrets or survive.

| Play style | Build | Clears | Mean combat time per floor | Health potions | Mana potions | Rests | Lowest health |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Standard | Melee | 54/54 | 33.8 s | 13 | 0 | 19 | 35.1% at Under the Hollow Oak |
| Standard | Ranged | 54/54 | 25.3 s | 13 | 0 | 2 | 27.9% at The War Shaft |
| Standard | Magic | 54/54 | 18.4 s | 3 | 22 | 21 | 37.6% at The Heart of the Mountain 3 |
| Late reactions | Melee | 54/54 | 38.0 s | 29 | 0 | 11 | 24.8% at The War Shaft |
| Late reactions | Ranged | 54/54 | 29.0 s | 32 | 0 | 3 | 21.0% at The Undercity 1 |
| Late reactions | Magic | 54/54 | 20.3 s | 2 | 20 | 21 | 39.4% at Deepcut 2 |
| Secret route | Melee | 27/27 | 37.2 s | 9 | 0 | 8 | 34.6% at The Old Workings |
| Secret route | Ranged | 27/27 | 26.2 s | 5 | 0 | 1 | 39.8% at Deepcut 2 |
| Secret route | Magic | 27/27 | 19.3 s | 0 | 6 | 9 | 63.8% at The Heart of the Mountain 3 |

Health, mana and rest counts are totals for each row. Standard and late reaction rows each cover two seeds. Secret routes cover one. The player can also cast Mend. Magic finished fights fastest and regularly needed a rest or a mana potion. The archer and the swordsman both came close to dying with slower reactions. I kept the base weapon and spell damage unchanged.

### Where did health run lowest?

Each entry gives the lowest percentage of maximum health seen in four direct runs for that build on the floor, followed by the lowest percentage on its one secret route. Different approaches can engage different groups and carry different starting health from the previous floor.

| Floor | Melee, direct / secret | Ranged, direct / secret | Magic, direct / secret |
| --- | ---: | ---: | ---: |
| The Cells under the Old Toll-House | 66% / 69% | 36% / 80% | 92% / 100% |
| The Catacombs | 58% / 74% | 100% / 100% | 93% / 94% |
| The Old Workings | 40% / 35% | 76% / 91% | 69% / 76% |
| The Ossuary 1 | 64% / 67% | 94% / 94% | 74% / 81% |
| The Ossuary 2 | 45% / 54% | 59% / 91% | 84% / 93% |
| Under the Hollow Oak | 35% / 37% | 68% / 79% | 73% / 81% |
| The Gullwatch Stair | 55% / 77% | 100% / 100% | 100% / 100% |
| Fort Kell, Below | 40% / 55% | 21% / 96% | 66% / 92% |
| Fort Grimhold, Below | 57% / 68% | 86% / 88% | 76% / 72% |
| The Merrow Cave | 48% / 62% | 80% / 94% | 81% / 84% |
| The Keep of Mourne 1 | 92% / 97% | 97% / 95% | 82% / 97% |
| The Keep of Mourne 2 | 45% / 84% | 92% / 100% | 64% / 91% |
| The Keep of Mourne 3 | 37% / 56% | 78% / 49% | 65% / 73% |
| The War Shaft | 25% / 36% | 28% / 42% | 71% / 79% |
| The Undercity 1 | 40% / 53% | 21% / 93% | 75% / 76% |
| The Undercity 2 | 42% / 43% | 65% / 86% | 72% / 82% |
| Deepcut 1 | 62% / 65% | 71% / 67% | 68% / 87% |
| Deepcut 2 | 33% / 40% | 37% / 40% | 39% / 68% |
| The Drowned Steps | 79% / 88% | 85% / 93% | 89% / 89% |
| The Sunken Throne 1 | 79% / 91% | 86% / 86% | 71% / 79% |
| The Sunken Throne 2 | 65% / 86% | 89% / 95% | 79% / 93% |
| The Sunken Throne 3 | 70% / 79% | 42% / 95% | 79% / 93% |
| The Emberdeep 1 | 48% / 54% | 80% / 68% | 68% / 89% |
| The Emberdeep 2 | 34% / 41% | 77% / 67% | 53% / 75% |
| The Heart of the Mountain 1 | 44% / 62% | 83% / 86% | 58% / 68% |
| The Heart of the Mountain 2 | 59% / 63% | 88% / 95% | 63% / 72% |
| The Heart of the Mountain 3 | 41% / 44% | 36% / 77% | 38% / 64% |

## Additional checks

- With the southern final rooms enabled, three seeds per build cleared the tablet room 9/9 and the Throne 9/9 on standard reactions. Slower reactions cleared the Throne 9/9 on another pass using those same seeds. Each attempt carried the character in from the preceding floors. These additional rooms are separate from the 27-floor total. One archer spent ten healing potions in the last room.
- All 37 focused southern checks passed. They include both allegiances, a change of heart before the raid, all five final choices, missing or displaced characters, interrupted fights, duplicate clicks, both net rewards and reloads. Only the Moon defense and sleep outcome was played from creation. The other branches used staged conditions.
- All 37 Vale checks passed. The fallback run reached the day 37 calamity, escaped and reached the day 67 regional deadline. Three staged eastern endings, three synthetic save slots, the fleet, the siege, the well, Deepcut, persisting consequences, rivals, envoy assignments, projectile and group combat and the long world simulation passed.
- The generation check covered 27 named floors, 650 layouts and 226 enemy placements. The loaded registry verified 8,664 references with zero invalid. The older scans matched the previous output, including existing warnings. The skill scanner now distinguishes a call to sk from the end of southTask. Tagged text changes are in the script index, the Vale and Thornwild.

## Reproduce

Use Node 24 from the repository root with the prop packs present. The campaign stages can also be run separately using the preceding exported slot as standard input. Keep the dungeon order fixed for direct comparisons.

```sh
node wayfarer-dev/t473_thornwild.mjs
node wayfarer-dev/t451_play.mjs melee,ranged,magic 1,2
UNSTEADY=1 node wayfarer-dev/t451_play.mjs melee,ranged,magic 1,2
EXPLORE=1 node wayfarer-dev/t451_play.mjs melee,ranged,magic 1
DETOUR=1 UNSTEADY=1 node wayfarer-dev/t451_play.mjs melee 1
SOUTH_HEARTS=1 node wayfarer-dev/t451_play.mjs melee,ranged,magic 1,2,3 steps,thronedeep
UNSTEADY=1 SOUTH_HEARTS=1 node wayfarer-dev/t451_play.mjs melee,ranged,magic 1,2,3 thronedeep
node --test --test-concurrency=1 wayfarer-dev/t474_temples.mjs wayfarer-dev/t475_throne.mjs wayfarer-dev/t476_southguide.mjs wayfarer-dev/t477_ferry.mjs
node wayfarer-dev/t448_groups.mjs
node wayfarer-dev/t450_delves.mjs
node wayfarer-dev/t457_catalog.mjs
```

## Rollback and next work

The previous Wayfarer release was [18.28.14](https://github.com/Lingsch/games/commit/aaa431c967cfa123d304b232c7fe076ab62d3166). Back up slots first. Revert only this release on both branches and preserve unrelated game updates. Earlier code cannot resume the new battle records or the net job.

18.28.16 covers the four Vale leads from their first steps. 18.28.17 covers the remaining Makers fights. Keep alternate faction routes, fresh ranged and magic campaigns, player-supplied saves, rendered PC performance, controller play, discovery without a guide, Writing review and Director sign-off open. Reserve 18.29 for the audit and 19.0 for release review.
