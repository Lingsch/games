# Wayfarer 18.28.16 | Four Roads from the Vale

December 30, 2026 CT. Single-player PC build. Existing version 2 saves keep their format.

## Where to try it

| Start in the Vale | What to check |
| --- | --- |
| Ask Wick Tallow about the singing at the graveyard. | Count the spades when Old Tom falls. Watch how far the casters retreat in the Ossuary. |
| Ask Aurelian Gharro about his tower and talk to Osric Plumb. | Track the job at the Watch, Hobb’s shop and the cellars under the Wrong Cat. Tap Set again as the last lock pin turns. |
| Take Sister Maren’s jar to Harron. | Return his notes and track the ward-book while standing in the tower. The marker should stay in the room. |
| Ask Widow Harrow about the chapel and Haskett about the wheel. | Follow the trapdoor, speak to Little Wat and watch the marker change as the conversation develops. Check the school, then take the bell to the temple. |

If you meet a familiar face away from home, ask where they went and what has happened since. The two questions cover different memories.

## Automated run record

Each row started in a separate in-memory profile at character creation. Rowan had human appearance and upbringing, the Sellsword calling, Fair difficulty and seed 100042. The opening included the Toll-House and Maren’s errand. Each run earned all four quest completions in its own line. The tests used actual movement, target selection, combat, shops, brewing, inventory and Wait. They supplied no quest states, levels, money, equipment or destinations.

| Story | Finish day | Actual fall | Regional deadline | Dead / moved at the fall | Next objective after local contact | Survivor interviewed |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Choir | 4 | 11 | 41 | 11 / 50 | Salt Coast, salt3 | Warden Ilse |
| Folly | 3 | 10 | 40 | 7 / 54 | Red Reach, west4 | Osric Plumb |
| Harron | 1 | 8 | 38 | 5 / 56 | Cinderlands, east3 | Nan Dyer |
| Dunmere | 2 | 9 | 39 | 9 / 52 | Thornwild, south3 | Netmender Aldous |

The day before each fall, the runner reloaded the earned slot in a fresh process. It checked the actual disaster separately from the earned exit, compared the fall autosave with the live record and reloaded after travel. It checked coin, equipment, pack, followers, casualties, refugee destinations and the tracked objective. It then approached a survivor, asked both questions, reloaded and checked that the memory was marked as heard.

- Rose gave Rowan the next Salt Coast lead. Ilse also recalled their business with the die.
- The western trip crossed the War Shaft and Undercity, restored the lift and reached Deputy Pask. Plumb remembered working with Odd.
- Harron’s trial had already taken Rowan east. News of the fall left Rowan there with the Ash Circle objective. Gorrum marked the mine.
- Kaya gave the next lead at the Landing. Rowan walked to the southern camp and found Aldous.

Each character used Wait through the regional deadline. The test checks for one wave, a protected escape region, the original deadline and the same record of the fall. The separate 37-case calendar suite stages late quest states. It covers days 5/12/42 and 34/41/71, indoor deferral, two completed stories in either order, a second protected region and travel on the deadline. The separate no-completion replay reached days 37 and 67, including a reload with escape pending.

## Losses, retries and changes

- One development run lost Rowan in the Ossuary after Brakka fell. The Bonewright still had about 166 of 330 health. The room’s casters could retreat continuously between spells. They now use the same short retreat limit as the coastal chambers. Damage and health are unchanged. The retry also brought a second fighter, repair supplies and more medicine, so the result cannot isolate the effect of the movement change. Rowan survived. Both companions died before the fall and are outside the casualty count above.
- An early attempt at the Registrar’s desk incurred an 11-coin bounty. The clean retry used stealth and stopped moving at the desk. Two earlier lock replays misread the edge of the drawing as a pin. Other development stops involved shopping before setting aside hiring money, two approaches to the Ossuary plinth and compass assertions. The corrected path approaches the seal from its reachable edge.
- The previous test setup exposed a flat 20-coin conversation option. The four-route run loads housing, companions and persuasion. Rowan paid the displayed 114 coins for persuasion on the Choir and Harron routes. No harvest came from an unbuilt garden. Older campaign tests remain unsuitable for price tuning.
- A repeated tap in the 220 ms after the final pin raised an exception. The lock now ignores further attempts during that interval. The Folly test repeats the tap before collecting the ledger.
- The loot table and an equipment roll could both award Ned’s Good Spade. Eight of twenty seeded deaths produced duplicates before the repair. All twenty now yield one spade. Twenty more checks with the robbery flag set verified that death cannot reroll it.
- Local markers now distinguish a person in the room from an exterior map destination. The mill route checks both sides of the trapdoor and the sluice. The cellar marker reads the existing hoard without generating contents. No quest dialogue changed.

## Reproduce

Use Node 24, ImageMagick, the repository’s Three module, character assets and prop packs. Run from the repository root. For one run, append choir, folly, harron or river to the first command.

```sh
node wayfarer-dev/t478_vale.mjs
node wayfarer-dev/t464_valechoices.mjs
node wayfarer-dev/t458_fall.mjs
node wayfarer-dev/t473_thornwild.mjs
node wayfarer-dev/t449_saves.mjs
node wayfarer-dev/t454_goods.mjs
node wayfarer-dev/t457_catalog.mjs
node wayfarer-dev/t448_groups.mjs
node wayfarer-dev/t450_delves.mjs
```

Regression coverage includes the previous Thornwild route through the net reward, three synthetic saves, 17 ownership and loot cases, group combat, 650 layouts across 27 floors, a mixed dungeon save and 8,664 registry references. The script index gained five entries for the new title and release notes.

The pilots know destinations and use simulated rendering, faster fades and accelerated outdoor movement updates. They cannot measure unaided discovery, a first visit’s length, human win rates or PC frame times. No personal save slots were used.

## Rollback and next builds

The last Wayfarer release was [18.28.15](https://github.com/Lingsch/games/commit/170808e673dc397584e0594777d195a126139367). Back up slots and revert only the 18.28.16 change on main and gh-pages. Preserve other games and later changes. There is no save migration or removal of items already in old inventories.

Gameplay takes the remaining Makers fights in 18.28.17. The 18.29 audit still needs alternate factions, fresh ranged and magic campaigns, player-supplied older saves, human discovery, PC timing, controller checks and Writing review. Reserve 19.0 for Director approval.
