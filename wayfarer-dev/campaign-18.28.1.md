# Wayfarer Build 18.28.1

December 27, 2026 CT. Tested against released 18.28 with disposable Chromium profiles and a partial art checkout. The renderer was disabled during the logic scenarios. These are software tests with scripted controls and assisted targeting.

## Starting and continuing

Created Rowan through the title screen as a human Sellsword, using a small world and seed 100042. The ordinary starter purse was 30 coins, with an iron sword, round shield, two healing draughts and two portions of bread. Fair was the default difficulty.

On 18.28, closing the browser after Begin and clicking Continue lost the opening choice. The character stood outside with no tracked quest. The current build saves the pending choice. Continue reopens it, Wake up empties the purse and takes the starter arms as intended, and the first shove saves 80 stamina and a still-closed gate. After a reload, two more shoves open the gate. The pegs return the iron sword, round shield and 30 coins once, with an immediate save. A second reload showed one sword and an empty rack. A second character skipped the opening and immediately saved stage 20, pointing toward Warden Ilse. The first slot was unchanged.

## Dungeon fires

On 18.28, using a dungeon fire from 11:20 p.m. moved the clock to 12:20 a.m. and healed the character, but the meat stayed fresh in that save and hunger and thirst stayed at 5 and 3. The current build runs the shared time events. The same hour saved one spoiled item, hunger of about 7.08, thirst of about 6.33, and full health, stamina and magicka. A nearby threat still blocked the action. The test positioned the character next to the fire and prepared meat just before expiry.

## Early campaign on Fair

An exploratory run used the earned starter kit and normal damage. It cleared the turnkeys, opened all puzzle gates, fought the Gaoler, took the Daylight exit and reported to Ilse. Two draughts were needed after traps left the player at 1.5 HP. Ilse paid 40 coins, for 70 total. The character was still level 1. The tested route steered combat and dungeon walking with keyboard events, placed the character for the initial gate and moved to Ilse's scheduled location after the escape. An earlier attempt stopped when the test's movement search approached a rat on the far side of a wall. There was no money, gear or experience grant. The recorded run ends with the first Watch payment.

## Reproduction

- [Opening and two slots](t441_opening.json) covers the real creation menus and three browser reloads.
- [Dungeon fire](t441_fire.json) covers blocking, midnight, expiry, needs and the saved recovery.
- [Campaign continuity](t407_continuity.json), [older dungeon saves](t426_legacy.json) and [Wait](t440_wait.json) passed on the updated game.

The full campaign balance pass remains open. Continue from the early Watch payment through the Vale and a region without supplying gold or training. Keep the public performance and controller checks separate.
