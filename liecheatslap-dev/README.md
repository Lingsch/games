# Lie, Cheat and Slap handoff

30 December 2026, version 3.6.6. This release includes the 3.6.5 Lie and Slap changes.

## 3.6.6 Cheat opening hands and heat

New regular Cheat runs store cheatVersion 366 and the two opening ranks. Existing saves and restarts retain the old rules. A spell-made 21 earns Twenty-One on a win. The dealer draws normally and a genuine dealer Natural beats it. Turning a ten into a Jack preserves a dealt Natural. Making a pair during play cannot award Twin Spurs.

After a bust, a sleeve swap must stay below the inspection limit. Folding uses normal cooling. An in-limit rescue and deliberately sacrificing a live hand are both still available. The hint shows the heat after folding. Card counting, shoe reshuffles, wager curves, shop odds, Lie and Slap are unchanged from the 3.6.5 private build.

Run npm test and build with node tools/build.mjs --qa for browser checks. The new test files are test/cheat-opening366.test.js and test/cheat-heat366.test.js. Use node tools/check-cheat366.mjs with Playwright to exercise heat, spell handling, save and resume on a touch screen. Set CHROME to a local Chromium executable as needed. Do not deploy QA pages.

## 3.6.5 Limits for the final two difficulties

New regular Lie runs allow six wrong calls per table on Bull and five on Stallion. The next wrong call ends the run. Correct challenges, caught bluffs and rival actions do not count. Existing turn penalties stay in place.

New regular Slap runs allow 12 burns per gate on Gold and 10 on Devourer. The next burn ends the run. A player's wrong slap counts once when at least one card is burned. Protected misses, an empty stack, tolls, unrelated card effects and rivals do not count. Burns carry through skips and clear at the next gate. The 25-slap rule still applies to each table.

The live counter shows what remains. At zero, the next qualifying mistake ends the run. The rule appears in deck selection, the gate, market preview, pause screen, guide and results. Slap now describes the last chance to steal an unanswered pile. Reloading a hidden Lie claim restores a single card back until the reveal.

Only new runs on the current curve acquire a limit. Existing saves and restarts keep their original rules. Scoring, opponent timing, unlocks, Cheat, difficulties one through six, Classic, trials and custom rules stay unchanged.

Run npm test, node tools/build.mjs --qa and node tools/check-limits365.mjs. Set CHROME to a local Chromium executable for browser checks. The test build is for local QA only.

## 3.6.4 Slap title tile

The Slap selector and the empty Slap journal now show the Eye of Horus in front of a pair of sevens. The cards demonstrate a Double. Both views use modeArt in src/art/hall.js. The in-game slap animation and three-game launcher artwork are unchanged.

## 3.6.3 Boss rules, market stock and item use

Tin Can eats excess cards when dealt a hand, drawing or taking cards from a pile or another seat. His portrait shows the cards he kept. Resuming a table also enforces the limit. Hopscotch advances two ranks even on Leapfrog.

After the first market's starter offers, each regular stock slot rolls 45% ordinary recruits, 20% spells, 20% move upgrades, 10% curses and 5% Legendary recruits. If a category has no legal offer the other categories share its weight. Services and gifts are separate. Keep the first recruitment service.

Tap a held item to use it at the gate, in the market or during play. Arm a spell that needs a future event and tap it again to disarm it. Opening a picker stops the table clock. Card changes apply to eligible live targets. Adding or removing cards affects future deals without redealing a live hand.

The installed site uses apple-touch-icon.png and caches it for offline use. The previous 180px file stays available. On iPhone, back up progress before making a new Home Screen shortcut if the old one still has the hand icon.

Build with --qa and run node tools/check-rivals.mjs and node tools/check-items.mjs for the mobile scenarios. Run node --test test/*.test.js for rules, including test/bosses363.test.js, test/market363.test.js and test/anytime.test.js. After the site build, pass the previous hosted folder to node tools/check-offline.mjs to test upgrading a cached install.

## 3.6.2 Deck selection and app icon

Swipe between decks as before, or tap All decks to jump to a deck. Search by name, rule or deck number and filter by access. Rules shows the starting changes, tradeoffs and unlock requirements for comparison. Choosing a locked deck only previews it. The usual setup controls still choose the difficulty and start the run.

Each of the 120 decks now describes the rule directly. For Crooked 21, the difficulty preview includes deck changes to deals, swap costs and the heat limit. All changes are presentation only.

The app icon combines a farm cow, the Eye of Horus and a cowboy hat. The square master lives in src/icon-512.png. Run node tools/icon.js with ImageMagick 7 after changing the master. Build as usual. The artwork revision changes the launch icon URLs while keeping the installed app ID, scope and save keys stable.

After building --qa, run node tools/check-decks.mjs to test the index and carousel. After --portable and --site, run node tools/check-offline.mjs to check offline navigation and icon decoding.

## 3.6.1 Base and Boost

The score for a play is Base × Boost in Slap, Lie and Crooked 21. A bonus of +2 Boost adds two to Boost. A bonus of ×2 Boost doubles the current value. The guide also recognizes the previous search terms. Character cards, upgrades, level previews, animated scoring, receipts and journal entries use the new names.

This is a wording update. Keep the save keys, effect hooks, statistics and scoring curve at their existing values. Compare identical seeds across versions with the opening and deck checks below.

## 3.6.0 Opening scores and practice

Fresh regular runs use scoring curve 360. A continued or restarted run uses the rules it began with. Classic, trial and custom rules are unchanged.

- Slap halves the starting multiplier of each combo, rounded up. Simultaneous combos add both Base and Boost. Two fives score 70 before timing or upgrades. Timing windows and grade rewards are unchanged.
- Lie starts with smaller move values. Extra reads add their values to the main play. The preview, score receipt and practice example use the same math. Heat, nerve, quick calls and the reward for going out are unchanged.
- In Crooked 21 a win with an unsuited ten and queen against 17 can be worth just 35. Straight Arrow and Crooked Hand start as Base bonuses. A level adds Boost. Naturals, rescues and special wins still pay more.
- At Gate 1 each move or combo earns up to 1 practice XP per table. The limit rises by one each gate. Repeated uses still pay in full and count toward stats. Purchased levels and bonus XP bypass this limit. Open Moves or Combos to see progress.
- Card ranks, materials, character effects, purchased level increments and finishing bonuses keep their values. Targets are set by the mode, gate, deck, difficulty and encounter. They do not respond to the player's purchases or performance.

### Checks for 3.6

With 40 matched seeds per deck, the average points per scoring play on table one went from 239 to 108 for Slap, 258.4 to 115.5 for Lie and 444.7 to 139.4 for Cheat. In Cheat the share of opening tables cleared by a single scoring win fell from 68.6% to 10.1%. There may have been ties or losses before that win.

In the separate matched full-run sample, regular bots won 739 of 1,440 on 3.5.1 and 595 of 1,440 on 3.6. Expert bots won 903 and 799 respectively. All use the full unlocked recruit pool. The independent 19,200-run check gives the following regular bot win percentages, with 20 seeds per deck per difficulty. Treat them as comparisons, not player predictions or proof that any specific deck is unwinnable.

| Mode | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lie | 41.9 | 30.2 | 22.2 | 19.0 | 14.0 | 10.1 | 7.1 | 3.5 |
| Cheat | 43.4 | 34.5 | 27.0 | 25.8 | 19.4 | 13.1 | 10.2 | 5.5 |
| Slap | 43.8 | 40.9 | 27.4 | 22.5 | 14.8 | 11.8 | 6.2 | 4.0 |
| All | 43.0 | 35.2 | 25.5 | 22.4 | 16.0 | 11.7 | 7.9 | 4.3 |

Run the candidate checks below and the scoring checks here. Compare against 3.5.1 with the same seeds. To reproduce the opening check on 3.5.1, use this version's diagnostic and export regularDeal in tools/advanced.mjs.

```sh
node tools/check-opening.mjs 40 --json
PER_DECK=1 node tools/deck-scan.mjs matched.jsonl 12 6 1 regular,expert all CLEAN36/
PER_DECK=1 node tools/deck-scan.mjs matrix.jsonl 20 6 1,2,3,4,5,6,7,8 regular all MATRIX36/
node tools/build.mjs --qa
node tools/check-score.mjs
```

## 3.5.1 Market and card upgrades

- The first market visited includes Recruit for the current mode, even after skips. Pay the usual 4 gold and choose one of two. Refreshing stock keeps the service. Previously generated shops stay intact.
- Recruit offers now check actual deck composition and rules in all three modes. For example, No Faces excludes challenge specialists when a challenge is impossible. Adding a usable Jack gives them a small chance to appear again.
- Use Keep for match when choosing a mark or card bonus from a service. This takes one Items slot. At the table open the item, tap Use, select cards and confirm. Cancel keeps the item. Lie shows your visible hand, Crooked 21 shows your active hand and sleeve, and Slap shows your eligible deck sorted by suit, without the draw order. The table pauses during selection. Changes affect the match and carry through the run.
- Run the build and check commands below. The upgrades check uses touch input, cancels and applies upgrades, reloads and continues runs in all modes. The market tests cover all 960 deck and difficulty pairs. The release candidate comparisons below describe 3.5.0. New offers can change seeded outcomes in 3.5.1.

## 3.5.0 Release candidate

The release candidate keeps curve 340, all three themed casts, the in-game lineup controls and the animated score and victory sequences. It adds no dialogue or introductions.

### What players can check

- From the title, choose Settings and Save backups. Save a copy downloads one JSON file. Choose a backup shows the date, version, wins and save counts before replacing progress in all three modes. Undo last restore is available before starting or resuming a run or reloading. Restoring replaces the profile, nine run slots, seen tips and trial results. Preferences, device settings, credentials and other games stay out of the file. Regular site sync still applies to restored progress. Classic is unsaved.
- A restore stages both sides locally before it touches a slot. A failed write rolls back. On launch the game attempts to recover interrupted transfers before starting sync. Preview and undo check for concurrent changes. SHA-256 catches accidental edits. Only import your own files.
- A standalone file reload that sees unexpectedly empty storage retries once before opening. It retains only a presence flag for that tab. An unsuccessful retry gives a warning. Keep an exported backup before moving the file or clearing browser data.
- On a phone, open the installed game once online. Check Settings for Ready offline. The worker verifies the installed page, keeps the last complete install after a broken update, and limits cache cleanup to this scope. Updated code starts on the next launch. The optional sync helper can time out without blocking play.
- Active tables pause during page hide, visibility loss and freeze. Closing a pause menu returns to play without charging the time away. Idle menus and paused tables stop game frame work. Muting music or suspending audio stops its scheduling timer. A connected controller can still require input polling.
- The guide adds searchable curses, omens and finishes, playable card examples and detailed item inspections. Wild cards show their actual chip values. Copy and trade-in previews explain what changes. Gold earned from selling counts toward a record even when spent immediately. Retired IDs no longer earn new unlocks. Existing rewards stay open.

### Reproduce the candidate

Run from this directory with the project's dependencies and Playwright available. Use CHROME to specify a local Chromium executable if necessary. Use developer builds only for local checks.

```sh
node tools/build.mjs --qa
node tools/build.mjs --site
node tools/build.mjs --portable
node tools/build.mjs
npm test
node tools/check-resume.mjs
for check in access cast file-reload journal performance pins polish practice recovery reference reorder results table-order transfer upgrades
do
  node "tools/check-$check.mjs" || exit 1
done
node tools/check-offline.mjs
python3 tools/release.py
```

For an upgrade test, pass the previous dist/site directory to check-offline.mjs. For migration testing, pass one or more older developer folders as arguments to check-migration.mjs. The candidate test used 2.8.0 and 3.0.0 through 3.4.0. Each supplied 960 synthetic active saves covering every deck and difficulty. All 5,760 passed the checkpoint checks. These tests do not use real player data.

For a balance regression, run the following on each engine with a fresh output file. Compare sorted lines. Both engines produced the same 1,920 rows. This checks for changes to outcomes and recorded run data. It does not measure human win rates.

```sh
PER_DECK=1 node tools/deck-scan.mjs candidate.jsonl 2 4 1,2,3,4,5,6,7,8 regular all RC35/
```

Use dist/site on Jon’s Games. Keep the existing shared sync helper at its current path. The independently hosted version in dist/portable has the same installable layout with local saves and no helper request. Use a separate origin for independent installations because browser storage is shared between paths on a single origin. The offline HTML and ZIP under dist/release are verified copies from the player builds. The ZIP contains only the standalone game, the six installable files, instructions and checksums. Keep scripts and QA output off player paths.

### Asset record and remaining checks

The project’s tools/font/make.py draws Lintel and Lintel Heavy. The shipped web fonts match all 85 glyph outlines and metrics per weight in the corresponding project TrueType files. The installation artwork has a drawing source in tools/icon.js. Game illustrations use the drawing code in src/art and src/ui. Audio is synthesized in src/audio. The player uses the two bundled web fonts and system fallbacks. The packaging check excludes external asset links, developer controls and sync dependencies from independent copies. This is a source inventory. Formal commercial clearance is separate.

Before storefront distribution, check a real iPhone through an incoming call, lock, long session, offline cold launch and a transfer using Files. Listen on speakers and headphones. Check two authorized devices with the same private sync account, test a physical controller and have new players try each mode. Automated checks cover simulated input, motion preferences, audio state transitions and synthetic storage failures. They cannot measure physical power draw or player enjoyment.

## 3.4.0 Balance and table controls

Drag a Critter, Cowboy or Pharaoh to move it, or open the portrait and choose Move left or Move right. Hold a portrait with a tap power to inspect it. The new order affects future scoring. The table clock keeps running during a drag. A flip, claim, deal or score in progress can cancel a move. Live changes reuse the painted portraits and save the lineup. Keyboard Enter or gamepad A on a character opens its details. Settings includes High contrast and a Keyboard and controller reference.

The two recruitment services now show a calf, cowboy or pharaoh. The wheel gives the next market two free refreshes, then normal prices resume. The market shows how many remain. Copied effects no longer transfer an earned activation to another power. Fifth-pile and growth effects update once per owner. Gold limits apply per physical card.

New regular runs use curve 340. Resuming or restarting an older run retains its original curve. Timing thresholds, Slap’s triple sweep and Lie’s double going-out bonus are unchanged. Higher Slap levels allow more flips, especially for all-Jack challenges, with some relief from crowded tables. Short decks that sweep easily face higher bets. Lie’s middle and upper levels generally ask for more points. Cheat charges more for later gates, including additional adjustments for Scout and High Stakes. Endless gate growth starts at 2.28 times the previous gate’s base, then 2.4, 2.55 and 2.7 from Gate 12 on. All modes keep the existing victory and scoring animations.

### Balance checks

Run the commands below from the developer folder with new output filenames. Use this version’s deck-scan tool with its dependencies from commit a5829879cffab4de327c8556ddb6533c6b840f9b for the first line. Run the others with 3.4. Seeds are matched across difficulties within each deck. After tuning, affected rows were replayed on their original seeds. Check the 12 paired seeds separately from the expanded sample.

```sh
PER_DECK=1 node tools/deck-scan.mjs baseline.jsonl 12 7 1,2,3,4,5,6,7,8 regular all FINAL34/
PER_DECK=1 node tools/deck-scan.mjs current.jsonl 24 7 1,2,3,4,5,6,7,8 regular all FINAL34/
node tools/deck-scan.mjs starters.jsonl 100 6 1 fresh,regular,expert start START34/
PER_DECK=1 node tools/deck-scan.mjs gifts.jsonl 48 6 1 control,rare,legend,pair start BOONS34/
PER_DECK=1 node tools/deck-scan.mjs jacks.jsonl 100 6 1,2,4,6,8 regular slap:jacks JACKS34/
PER_DECK=1 node tools/deck-scan.mjs jacks2.jsonl 200 6 1,2 regular slap:jacks JACKS34/ 100
PER_DECK=1 node tools/deck-scan.mjs first6.jsonl 6 6 1 regular all FINAL34/
node tools/check-endless.mjs first6.jsonl > endless.jsonl
node tools/joker-audit.mjs characters.jsonl 32 32 6 '' BUILD34/ 32
```

The main sample covers 960 combinations and 23,040 runs. Across all decks the simulated win percentages from difficulty 1 to 8 were 51.3, 42.1, 32.4, 27.0, 21.0, 16.3, 9.7 and 6.3. This is an automated comparison. A single deck’s 24 seeds can diverge considerably from larger samples. Use separate player sessions before drawing conclusions about human difficulty. The character audit was used in development to test combinations. Its original values predate the final adjustments.

Run `npm test` and `node tools/check-resume.mjs`. Run `node tools/build.mjs --qa` before the browser tests. New checks include `node tools/check-table-order.mjs` and `node tools/check-access.mjs`. The latter simulates a standard controller. Physical controllers, mobile Safari and independent first-time players still need hands-on testing. For a new player session, ask the player to start each mode, find its main scoring action, inspect and move a character, then explain a lost table from Run review without prompting.

## 3.3.0 Animated scores and results

Lie, Cheat and Slap each have a victory and defeat animation. Tap to finish the scene immediately. Review and navigation work throughout. Newly earned achievement pins appear alongside the results. Large final multipliers get a themed flourish and combinations of contributing rare characters briefly highlight their cards. Fast shortens the effects. Less motion and Instant show a static result. None of these effects extend a reaction window or block input. Settings includes optional Credits.

Character panels show their abilities and relevant run values. There are no character quotations, dialogue screens or introductions. Tapping a Legendary in the guide opens the same details. A trial or a Legendary reward goes directly to play. The title controls are active as soon as the menu appears.

Run `npm test` and `node tools/check-resume.mjs`. Build with `node tools/build.mjs --qa` and run `node tools/check-results.mjs`, `node tools/check-pins.mjs` and `node tools/check-cast.mjs` with Playwright, along with the 3.2 checks below. To compare recorded outcomes, run `node tools/deck-scan.mjs results.jsonl 1 5 1,2,3,4,5,6,7,8 regular all LCS33/` in 3.2 and 3.3 and compare sorted rows. One shared seed for each of 960 setups checks for regressions. It cannot estimate win rates.

## 3.2.0 Run Journal and result recovery

Open Journal on the title screen or Collection → Record → Run journal. Each game keeps the 20 most recent completed regular runs. Filter by result or open Personal records. A run review shows the score, the target, a breakdown by character including former members, and the played tables. Set up this seed fills in deck selection. Starting uses current rules and unlocks and respects the existing save prompt. Previous builds did not retain the choice of separate decks for completed Slap runs, so those older journal links use the normal shared deck setting.

Open Pause → This run for the current snapshot. The results screen also offers Run review. Classic, trials and custom games stay out of the regular history. A win followed by endless play stays a win. The table list covers up to 24 played tables. Existing history keeps the data it recorded. Active 3.1 saves get a partial journal when resumed. Zero-time queued slaps do not set reaction records. A bluff is measured by the number of cards in an accepted false claim.

Direct chip, mult, gold and card replay effects are tracked by ownership key. Repeated factors are listed with their activation counts. Bonus totals are independent of final points and do not estimate indirect benefits. Resolved actions update the run, and only settled regular tables update the profile. These views are read-only.

The market names the action above its price. Tapping a name inspects the offer, while Buy and Order still pay immediately. Practice includes optional untimed examples of Khepri’s turnover, the final Lie bet and counting through a sleeve swap and dealer reveal.

A pending result in the normal run slot protects against interruptions while saving the profile and trial wins. A receipt prevents duplicate credit. Use Retry save or Continue on a saved pending result. When storage blocks every write, retry before closing the game. The prior checkpoint remains available if it was already saved. A changed checkpoint in another tab blocks stale writes. No browser storage change can survive deletion of all its data.

For regression checks, run npm test and node tools/check-resume.mjs. Build with node tools/build.mjs --qa, then use Playwright with tools/check-journal.mjs, tools/check-recovery.mjs, tools/check-practice.mjs, tools/check-polish.mjs, tools/check-reorder.mjs and tools/check-cast.mjs. To compare 3.1 and 3.2 gameplay, run node tools/deck-scan.mjs results.jsonl 1 7 1,2,3,4,5,6,7,8 regular all LCS32/ under each version and compare sorted rows. One seed per setup checks for a behavior change. Measuring win rates takes a larger sample.

## 3.1.0 character books, reactions and responsive dragging

Each mode has its own illustrated album under Collection. Find discovered characters by their former name, current name or effect. Tap a locked slot for its goal. The guide and the Legendary book open ability details without changing progress.

Every character has a blink and an ability pose. Alternate frames warm between interactions under the same bounded image cache as the original faces. The portrait effects honor Less motion. The table clock and all scoring, shop rolls, save IDs, deck definitions and unlock conditions are unchanged.

Dragging a card or using Move left and Move right now moves the existing element. A move keeps the rest of the market and all portraits in place. Updated effects still drive deal limits, borrowing and refresh prices. Save after a short batch of moves, or flush immediately when leaving.

For regression testing, run npm test, build the QA version and run tools/check-reorder.mjs and tools/check-cast.mjs with Playwright. The first checks live node identity, copy effects, touch and mouse movement, cancellation, both detail actions and saved order. The second covers old names, inspection, Legendary rewards, trial loans, reactions and Less motion.

## 3.0.0 character portraits

Lie recruits Critters into The Barnyard. Cheat recruits Cowboys into The Posse. Slap recruits Pharaohs into The Court. Each cast has 120 illustrated characters, including ten Farmyard Legends, Outlaws or Egyptian Gods. God cards in Slap remain single-use combo upgrades. The Wild deck still has four playable Jokers.

The 2.8.0 source and live game are preserved at branch `LCS-old`, commit `cc72bc94a7b5c16358501a069de9d16d52ccede3`. The unlisted `lcs-old/` page is the standalone 2.8.0 document with a new page title and a separate local save prefix, `lcsOld.`. It has no cloud synchronization. Keep it separate from the main game's `lcs.` keys and service worker. To roll back the main game, restore just this game's paths from that commit, keeping other games' work intact.

Character presentation is in `src/core/cast.js`, the three name lists in `src/content` and their matching portrait renderers in `src/art`. The old internal kinds, IDs, prices, rarity, achievements, unlock conditions and run curve are preserved. `legacyName` maps previous names to the new roster. Keep new names and casts keyed by the current IDs. Effects and player saves use the same keys.

At release, 682 tests passed. One seeded simulation for each of the 960 deck and difficulty combinations matched the archived build's complete result row. The resume suite checked 1,438 continuations. An offline update test reopened a saved market with the same inventory, payout and sale value.

## 2.8.0 difficulty and progression

New regular runs use curve 280. Active runs and same-seed restarts keep their original curve, including 261 from 2.7. Classic, trials and custom keep their own rules. The market forecast shows possible Gate 8 prices from the current deck without selecting the final opponent on the live run. On the first difficulty the normal final bets are 166,300 for Lie, 61,500 for Cheat and 250,500 for Slap. The Henhouse and Dolly Knox cost more.

* Slap on Feather gives Jacks 130 flips at Gate 8, up from 95, with a 295,600 final bet. Standard goes from 180 to 143. Low and Kings face higher targets. Restricted slap patterns get more cards to slap back in and fewer rivals on crowded levels. At high difficulties active rivals slow one another down a little more. Player reaction thresholds stay the same.
* Lie gives 15 laps from Gate 5 on Chick. The first race is slower on decks where rivals emptied their hands too quickly. County Fair, Barn Dance, Double and silent or blind decks get individual adjustments. Free choice and singles cost more.
* Cheat keeps deck and boss deal limits. High Stakes and Six Shooter get relief. Penny Ante has higher targets. The regular simulation policy accounts for the lack of high cards in three low shoes.
* Each mode locks 36 of 120 jokers. One Legendary per mode is immediately eligible for a special draw. The 26 new goals have minimum numbers of tables won. Existing ownership, marks, earned goals and active run pools are preserved.

### Reproduce the balance ledger

Use Node 22 or newer and a new output path per command. Run the same commands on both engines using the 2.8 tools directory with each version's own src folder. The full collection comparison uses the regular bot on all 960 combinations, with 60 seeds at difficulty one and 12 elsewhere. Repeat the first three lines for both versions. Expert checks cover three levels. Fresh starts use the seven playable starter decks. The extra Jacks batch has a distinct prefix. The two bonus combinations run on 2.8 only.

```sh
node tools/deck-scan.mjs matrix.jsonl 12 7
node tools/deck-scan.mjs first.jsonl 18 7 1 regular all PASS28/ 12
node tools/deck-scan.mjs check.jsonl 30 7 1 regular all HOLD28/
node tools/deck-scan.mjs expert.jsonl 12 7 1,4,8 expert
node tools/deck-scan.mjs starters.jsonl 100 7 1 fresh,freshExpert start PASS28/
node tools/deck-scan.mjs starters-more.jsonl 100 7 1 fresh,freshExpert start FARM28/
node tools/deck-scan.mjs jacks.jsonl 150 7 1 regular,fresh,freshExpert slap:jacks TUNE28/
node tools/deck-scan.mjs gifts.jsonl 100 7 1 control,rare,legend,pair,bestRare,bestLegend start PASS28/
node tools/deck-scan.mjs gifts-more.jsonl 100 7 1 control,rare,legend,pair,bestRare,bestLegend start PRIZE28/
```

Join rows by game, deck, difficulty, policy and seed. Assert unique keys in each comparison. For averages across decks exclude TUNE28 or weight each deck equally. Bonus tests start with a free joker or two, assuming an open collection. Strong picks use a shortlist from the prior carry test. Ordinary shops do not give free starting jokers. The Slap expert reacts faster and the Lie bots can access more information than people can see on some decks. Treat the rates as comparisons between builds, especially with only 12 seeds at higher difficulties.

## 2.7.0 joker balance

All 360 jokers keep their IDs, prices and unlock requirements. 13 promotions, 19 increases and 11 reductions. No changes to global target curves or reaction windows. Existing copies use the new effects. On an old Cheat save in the middle of a table, the new counters for Stray Dog and Pay Dirt start at zero. Markets already rolled keep their offers.

* Lie has 20 balance changes. Night Watch, Nervous Nellie and Barnyard Brawl move to Uncommon. Gold Tooth and Hungry Goat move to Rare. Farm Stand pays for up to three truthful plays, including Baits. Last Load pays 3, 5 or 8 based on cards left. Seed Catalog and Mixed Flock check the current play limit, including Extra Farmhand.
* Cheat has 9 balance changes. Handbill pays +1 per extra move. Calamity Grace pays x3 at 20 or 21. Maverick Miles now covers wins up to 19. Sundial pays x3. Stray Dog and Pay Dirt each pay twice at most per table. The Bluff covers normal tables as well as gatekeepers.
* Slap has 14 balance changes. Rope Maker, Date Cluster, Ripe Fig and Tax Scribe move to Uncommon. Rower's Drum, Gold Weigher, Grave Digger and Rising Nile move to Rare. Palace Gossip, Wedding Cup and Empty Chairs use pairing and opponent checks when the market chooses offers.
* The two pairs of chance bonuses now average +6 mult per scoring event. Cheap Wine and Skunk Spray roll from 0 to 12. Knucklebones and Horseshoes have a one in three chance of +18.

### Replay the joker tests

Run `node tools/joker-audit.mjs audit.jsonl 500 100 7 '' CATCH 100` and `node tools/joker-runs.mjs runs.jsonl 20 6` with fresh output paths. Each command includes a control for each mode. For the 2.6.2 comparison use the same test runners and exported simulate entry point against that version's engine, content and bot settings. The audit forces the joker into each slot even if locked or normally unavailable. Some support and information effects require separate playtests. Whole runs start with the joker free, use the full market, and may sell it. Use the twenty runs to check for extremes. Individual win rates have high uncertainty. The test runners are excluded from both player builds.

## 2.6.2 Egg Money

Egg Money now appears in the Rare joker pool in Lie. It still gives 1 gold per catch, costs 5 gold and sells for 2 before modifiers. Existing copies keep their effects. Loaded markets keep the offers they already rolled.

## 2.6.1 Aces and Cursed Suits

New regular games use curve 261. Games started on 2.6.0 keep curve 26, including restarts. Special Slap decks keep their opening bets. From Gate 4, Aces has higher bets and Cursed Suits has lower bets. With a shared deck, Cursed Suits also allows 16% more base flips because it has a single slap pattern, which the cursed rank can spoil.

To compare these two decks on Feather, run `node tools/advanced.mjs 100 current aces,cursedsuits slap 1 FRESH26/`. Use `26` in place of `current` for the first pass. Aces went from 95 to 78 wins per 100. Cursed Suits went from 18 to 31. With 100 separate `VALID261/` seeds, they won 79 and 28. These are automated tests, and both are unlockable decks.

## 2.6.0 difficulty and planning

Regular runs begun in 2.6.0 use curve 26. Runs already in progress keep their previous targets and allowances, including later gates and a same-seed restart. Choose a new run to try the new settings. Classic games, custom tables and trials retain their rules. No adjustment uses the player's history, streak, current score or purchases. The scoring formulas, finish multipliers, shop economy and reaction windows stay the same.

* Lie starts at 18 laps on Chick, then 16 at Gate 2, 15 at Gates 3 and 4, and 14 from Gate 5. Higher ribbons start at 17. The standard two-rival Gate 8 target before any gatekeeper modifiers rises from 108,000 to 151,200.
* Slap on Feather with a shared Standard deck and one rival starts at 180 flips and ends at 115. The usual final bet goes from 165,000 to 227,700. Jacks has a shorter window in the late gates because its one-chance challenges resolve quickly. No Faces gets higher late bets. With a shared deck, Reed and Clay no longer grant extra flips for another rival. From Granite on, an extra rival allows five more flips.
* Cheat on Riverboat keeps nine deals on Greenhorn, plus one against most bosses. The ordinary final target rises from 33,600 to 50,400. Shorter tables at higher badge levels temper the target increase. Six Shooter and Hard Country give three fewer deals in regular runs because low cards make hitting and recovering with the sleeve much safer. Deal extensions and explicit overrides still work.

Tap the next bet beneath the market sign to see the next table, its scoring budget and the gatekeeper's rule. The game forecasts the next table using a copy of the run. The offer, cards, gold, progress and randomness stay untouched. The gate shows the allowance before sitting. Tapping the score during play shows the remaining gap and flips, laps or deals alongside the recent scoring plays.

### Reproducing the checks

Run `npm test`, `node tools/check-resume.mjs`, then `node tools/build.mjs --qa` followed by `node tools/check-practice.mjs` and `node tools/check-polish.mjs`. Checks cover 960 market-to-gatekeeper previews, saved runs and live budgets.

Run `node tools/advanced.mjs 70 25 > old.jsonl` and `node tools/advanced.mjs 70 current > new.jsonl` to replay the same 70 seeds with the same bot on each of the seven initially available decks. Each attempt starts with fresh unlocks. The strategy saves gold, values scaling effects, uses trades and rerolls and considers the sleeve as insurance in Cheat.

| Starter deck | Previous wins | New wins |
| --- | ---: | ---: |
| Lie, Farmstead | 62 | 42 |
| Lie, Egg Basket | 67 | 46 |
| Lie, Two by Two | 49 | 47 |
| Cheat, Riverboat | 59 | 51 |
| Slap, Standard | 65 | 43 |
| Slap, Jacks | 65 | 42 |
| Slap, No Faces | 67 | 52 |

The full pool uses different starting conditions. Run `node tools/advanced.mjs 16 current all lie,cheat,slap 1 NEWSTART26/` for all 120 decks on the opening difficulty. Compare with `25` in place of `current`. The standard sweep uses `node tools/sweep.mjs tiers 3 5 lie,cheat,slap 0,1 GATE25` with an unused output prefix. This covers all eight levels and two simpler strategies. At Outlaw those bots went 0 for 240. The shopper using sleeve rescues won 89 of 480 on a separate sample across all 40 decks with `node tools/advanced.mjs 12 current all cheat 8 CHECK26/`. These are simulated outcomes. They do not predict individual players' win rates, and small deck samples cannot establish that a deck is unwinnable. Physical iPhone testing is still open.

## 2.5.0 practice and table feedback

Choose a game and tap Play, then Practice on the deck screen. Practice also opens from Pause. The examples use their own cards and never touch the run, its random stream or unlocks. Slap covers a double and a queen challenge. Lie shows how to bluff and how to prove a rival is lying. Cheat walks through a bust, a sleeve swap and a stand. Each example has a replay button.

Slap shows reaction time and the margin on a close win. Lie marks the revealed cards that match or miss the claim and distinguishes a protected bluff. Cheat shows the new total and heat cost before a swap. Only a revealed dealer card can turn face up. Instant counts keep the score breakdown without animating a whole pile at once. First-visit tips on the gate and market pages have their own space and a close button.

Reduced motion follows the device preference on first use. The audio mix keeps effects and music separate, including their echoes. Repeated effects are limited during busy counts. After an interruption the next gesture can resume audio. Game rules, the guide, difficulty, scoring and reaction windows are unchanged.

### Checking 2.5.0

Run `npm test` and `node tools/check-resume.mjs`. The latter compares live and restored tables for every deck at every difficulty, including additional wrong slaps and sleeve swaps. The 2.5.0 comparison covered 960 setups and 478 additional mid-play saves. Run `node tools/build.mjs --qa` followed by `node tools/check-practice.mjs` and `node tools/check-polish.mjs` with Playwright installed. Set `CHROME` if the browser is installed separately. The practice check uses touch, including wrong answers, replay, closing a nested lesson and returning to the same paused run.

The 5,760 simulated runs cover 120 decks, eight levels, two bot styles per game and three seeds per style. At level eight Lie won 40 of 240, Slap 10 of 240 and Cheat 7 of 240. The bots use different strategies and the results vary with the seed. Use these totals to plan more playtests. Six attempts per deck and level are too few to judge individual decks. Physical iPhone testing remains open.

## 2.4.0 playtest polish

All three title cards stay bright. The gold check identifies the selected game. Tapping the score pauses the table and opens the last three scoring plays from this session. This history is local to the open run and never enters game saves. It shows the scoring steps in order, including the individual joker effects. The results screen shows any finish multiplier separately because it applies to the entire table.

After an ordinary loss, Play again keeps the game, deck, difficulty and shared deck setting and draws a new seed. Restart from gate 1 in Pause still repeats the original seed. Classic, trials and custom tables retain their own replay options.

An unreadable save stays in place until the player explicitly replaces it. Leaving after a failed save offers a retry. The market confirms sales by default and guards unused service picks. Settings can disable the sale prompt. This build also fixes a results crash when jokers were still equipped and a missing game reference while drawing the Slap joker example.

### Verifying this build

Run `npm test` for the engine, progress, storage and scoring tests. Use `node tools/build.mjs --qa` and then `node tools/check-polish.mjs` with Playwright installed. Set `CHROME` to a custom browser path if needed. The browser checks cover a one-card burn and an eleven-card burn on the last slap, the joker row on the results screen, replay and the last three Crooked 21 deals.

The QA build goes to `dist/qa/index.html`. The normal offline and site builds exclude the test menu, window.game and the table shortcut. The build rejects combining site output with developer options. Use `node tools/build.mjs` for the offline file and `node tools/build.mjs --site` for the website. Verify long sessions, screen locking, audio interruptions and offline relaunch on an actual iPhone as a separate pass.

## Card inspection

Tap a material spell to see its effect and an example card. In a run, expand Preview on your cards to compare the current card with a preview. It reports material replacement, retained marks and other bonuses. This is read-only. Choose the actual target when using the spell.

Move and combo upgrades show the scoring condition and the level change. Random finishes and seals list their possible effects. These details use each game's own definitions. No changes to the guide, rules, timing, prices, odds or saves.

## Merchant shops and achievement pins

Mabel’s Farm Stand serves Lie, The Brass Spur serves Cheat and The Ibis Quill serves Slap. On a phone, scroll down the ledger for stock, services, the gate amulet and your belongings. Wide screens open the ledger across two pages. Tap an entry for details. The gold button buys immediately. Refresh changes the stock and leaves services and the amulet in place. A service shows the number of available picks and choices before purchase.

Open Collection → Achievements to see 12 pins per game and four shared pins. Existing progress counts. Tap an earned pin to wear it on the title screen and in Progress. Each game remembers one pin locally. Grandmaster requires the other 39. All rewards are cosmetic.

The 2.2.0 balance sweep covered 288,000 runs. Both simulated players went winless in 10 Lie and two Slap deck and difficulty combinations on the tested seeds. All 12 decks introduced in 2.2.0 recorded wins on each difficulty with at least one strategy. Version 2.3.0 preserves scoring, odds, inventory, prices, progression rules and saved run data. A direct comparison of all 960 deck and difficulty combinations matched the previous build through refresh, buying, choosing, reloading and dealing again.


## Rosters and progression

Each game has 40 decks with eight independent difficulty wins each, 120 jokers including ten Legendaries, 30 rivals or dealers, 17 gatekeepers, 16 card marks, 15 move upgrades, 30 spells, 25 amulets, 12 curses and 15 trials. Slap has four more named ways of scoring that share upgrade levels.

## Starting over and tracking completion

Pause and choose Restart from gate 1 to replay the same seed, deck and difficulty. Custom runs retain their custom rules. Trials restore their original starting kit. A restart replaces only that run slot after confirmation. Any already recorded progress stays. Classic has Restart deal.

On the title screen choose Settings and Reset from beginning, choose the current game or all three, then confirm. Reset clears the selected saves, deck checks, trial wins, unlocks, collection, history, tips seen and custom presets. Device preferences stay. A reset syncs like a normal save when sync is enabled.

Collection → Progress tracks 960 possible difficulty wins, 45 trials and separate collections across the three games. Tap a row to open its screen. Casting a spell during a table counts toward the collection even after resuming a saved table. The Legendary tab lists ten slots per game. Ordinary curses now respect unlock goals. Legendaries found on older versions remain eligible.

## New in 2.2

* Lie adds Apple Orchard, Barbed Wire, Farm Auction and Lantern Walk. Catch a rival bluffing on their last cards to score Gate Crash. Gate Hauler upgrades it.
* Cheat adds Crossroads, Silver Line, Faro and Red Rock. Lose a deal, then win the next one without swapping for Turnabout.
* Slap adds Floodplain, Twin Crowns, Obelisk and Sun Bark. Learn Pyramid at the market or start with it on Floodplain. Slap when the two outer ranks add up to the middle one. The Ptah God card levels it up.

Each game adds five Legendary jokers, four spells and five amulets. Every new trial starts with a loaned Legendary, even on a fresh profile. Trials mark their own victories and never unlock regular rewards. The guide lists spell and amulet effects.

Unlocks are earned in their own mode. Some achievements also require a total number of table wins. The two requirements accumulate together. Skips and repeated loads do not count. Earned decks, checks and looks still belong to the player. On a fresh Riverboat profile, the first card back needs eight table wins and Bootleg needs 18. Winning a run also earns a table and opens the next difficulty for that deck.

## Measuring balance

Run `node tools/sweep.mjs report 150 4` on a fresh output prefix. This uses the normal run engine with the full shop pool available, the DUST0 through DUST149 seeds, 4 workers and two fixed players per game. It records each result in report.jsonl with the mode, deck, difficulty, strategy, seed, win flag, gate, zero-based table and finish reason. The metadata goes in report.json. Use a different prefix after changing code or strategies. For an interrupted job, use the same prefix to resume. The runner keeps just the bot events. Set FULL_EVENTS=1 for the full animation event stream.

Use the same bot, deck and difficulty to compare different builds. The stronger Slap bot acts in about 420 ms and the average one in 560 ms. The two Lie bots differ in timing, tells and estimates of suspicion. The two Cheat bots differ in when they stand and how they shop. The bots do not model a human player's memory, reaction variability or ability to build around every special rule. A zero in 150 runs is a signal to investigate and does not prove that a deck is impossible.


## Cheat · Crooked 21

Choose Cheat at the title. Riverboat on Greenhorn uses a shared 52-card shoe and a nine-deal limit, usually ten for a gatekeeper. Dealing a natural and winning a 21 made from a swap score different moves. A sleeve swap is allowed once per deal, even after busting. Your outgoing card stays in your sleeve for the next deal. Hitting the inspection limit forfeits the deal before the swap and resets heat. Clean deals usually cool one heat. Tap the dealer, count, heat and result for their rules and breakdowns.

Use seed ACE104 on the starting deck. Hit the opening 16. Select the eight, swap it with the five up your sleeve and stand on 21. The first win earns 637 points. The count includes the first sleeve card and all other revealed cards exactly once. The Pocket Ledger shows unseen rank totals, including the hidden dealer card. It never identifies that card.

The Brass Spur sells Wanted Posters and other upgrades. Its 40 decks have eight independent difficulty badges each. Cheat has 120 jokers including ten Legendaries, 16 frontier marks, 8 materials, 4 brands, 15 moves, 17 gatekeepers, 30 other dealers and 15 trials. The collection, guide, records and ongoing runs are separate for all three games. Classic is one honest blackjack hand with ties replayed. Trials and custom runs award no progress.

Run the suite with npm test. The simulation in tools/cheatbot.mjs uses only public information. Browser checks use simulated mobile screens. Test physical iPhones separately.

## 1.6.0 balance changes

## Finishing a table

Regular runs still pay immediately at the bet. A Slap sweep triples the whole score. Going out in Lie doubles it. The total must cover the bet or the run ends. The current gate and table show the minimum before the multiplier. Earlier saved tables retain the rules in force when dealt. Classic, custom and trials retain their win conditions.

Royal Census counts live aces and court cards in Slap. Bean Counter compares a visible Lie hand with the original deck. Each is an Uncommon joker with a bonus capped at 6 mult. A repeated wrong slap on one landing costs cards without another burn bonus. Lie rivals start remembering the size of caught bluffs at gate 4.

On difficulty 3 and up from gate 2, markets sometimes offer an optional three-table rental. It sells for zero. The main permanent joker offer remains. Skips do not consume a use. The market after the first played table includes a broadly useful joker. Selling bought jokers before playing the next table can no longer generate immediate profit.

## Burn fixes, rare jokers and Tractor Cards

Slap releases the player's deck animation when the table closes. Only three overlapping burned backs keep pictures. Every card stays in the engine, including its place, owner and bonuses. A player burn saves the current run before animation. Classic and test tables retain their existing save rules.

A burn during a landing now waits for the new challenge to resolve before deciding who plays next. A pending play is rescheduled if a burn or theft empties that seat's stack. Older saves with an empty play in flight or in the pile can resume.

Ember Bowl and Burnt Offering are Rare. Their effects and prices are unchanged. Each game has ten Legendary jokers. Choose Take a curse for a chance at Curse of the Open Mouth in Slap or Wolf at the Door in Lie. If the cheapest joker takes no slot and the row is full, the replacement keeps that feature.

Lie's 15 Tractor Cards raise its 15 moves. Slap uses God Cards. Internal IDs stay the same so cards, unlocks and saves carry over. In the guide, The run lists Tractor Cards and Legendary jokers.

## Farm tables, deck records and the materials guide

Lie takes place on a farm. The 40 decks have farm rules and unlocks. Egg Basket, Scarecrow, Fox in the Coop and Stampede replace the four single-rank face decks. Old runs on the four retired decks cannot resume. The first table seats you with two rivals. Every deal, including Classic, Custom, Trials and boss tables, has at least two independent opposing hands. The Henhouse no longer continues in a two-player rotation.

Collection → Record tracks each of eight difficulties on each deck. Tap a deck to play the next unbeaten difficulty. A win on one deck never unlocks a difficulty on another. There are 288 Slap hearts and 272 Lie ribbons. Old profiles keep wins documented by a deck's highest difficulty and recent history. Unrecorded wins are left blank.

Guide → Materials and Deck → Materials explain all eight materials in each game. Tap a card with a material and choose Material guide to jump to its example and spell. The guide also covers cartouches and card ribbons.

On iPhone, open the live game in Safari. Tap Share, Add to Home Screen, then Add. Leave Open as Web App on if shown. Launch the icon once online and check Settings for Ready offline. The standalone HTML is a separate local build.

## Markets and offline play in 1.4.0

New runs share one deck by default. Slap lets you turn this off in setup or Custom. Lie and Classic always share. Standard starts plain and special decks keep their own rules. Classic has no market.

| Market area | How it works |
|---|---|
| Today’s stock | Starts with two offers, including a joker. Ankh upgrades expand the row. Refresh replaces the main offers and keeps unclaimed omen gifts. |
| Services | Two different categories per visit. Check category, price and number of picks before paying. You see the choices after you pay. Unused picks are lost when you leave. |
| Amulet | One offer stays for the gate. Buying it takes it off sale for the rest of that gate. |
| Thief in Slap | Keep one free card from the cards you won from rivals. |

Every pair of regular markets offers a God Card or Tractor Card and a spell. One regular market sells a playing card selection, the other a choice of marks if your deck still has room. The order is cards then marks in the first gate. Later gates vary the order. Gatekeeper markets have two random categories. The basic card selection offers two different marked cards and a plain one. Each mark pick applies one symbol to a card you already have. To thin your deck find the Spell for Being Forgotten, the Curse of the Hungry Grave or Slap’s Grave Digger. Each must leave at least 14 cards.

Open the site online and check Settings for Ready offline. On a phone launch from the installed home screen icon while connected once before going offline. The service worker stores the complete game even if icons or the optional sync helper fail. The one-file build from `node tools/build.mjs` runs without a server, uses local saves and has no remote dependencies. Run `node tools/build.mjs --site` for the installed version.

Cards enter the next deal and can go to any seat at a shared table. In Lie they can also start in the well. Deck shows a filtered list of your marked cards with larger pictures and the bonuses they grant. Tap any card to enlarge it. The marks on ordinary faces now span 42% of card width. Crowded Lie hands use a 34% or 36% mark and keep it near the exposed corner.

## Guide and controls in 1.2.1

Open Guide on the title or Game guide from Pause. Search the selected game, or browse Basics, Combos or Moves, The run, Materials and Bosses. Tap a gatekeeper’s rule at a gate, Rule explained on their portrait, or a combo or move in its list to see its entry. The guide uses the same examples in every location. Switching games inside it leaves the run alone.

X closes the current menu. At the gate or market it saves and leaves. Closing an unfinished order with X asks before discarding unclaimed picks. In Settings, Rival card speed adjusts future rival play delays from 0.5× to 3× in steps of 0.25×. Default is 1×. This preference stays on the device. It leaves valid slap windows, planned hand actions, grace periods, player timers and calls alone. Counting speed is separate.

## Where it stands

Play all three games at https://lingsch.github.io/games/liecheatslap/. The eight gates now have steeper bets and shorter windows to score. Each market has at least one joker and two services. When the row fills, select Swap to see your trade credit and confirm the net cost. The replacement takes the same position.

| | Slap | Lie |
|---|---|---|
| Card game underneath | Egyptian Ratscrew | Bullshit |
| Jokers | 115 | 113 |
| Playing card marks | 16 hieroglyphs | 16 emoji |
| Decks | 36 | 34 |
| Gatekeepers (bosses) | 17 | 17 |
| Trials (ready-made hard runs) | 12 | 12 |

Both games have eight levels of difficulty. Each has its own tables, card backs, unlock goals and records.

Still untested: a real phone, the sound by ear, save sync with Rod's own key, and the difficulty with real people. The win rates were tuned with simulated players.

## Picking it up

This folder, `liecheatslap-dev` in https://github.com/Lingsch/games, is the whole source. The page players open is in `../liecheatslap`. It is built from here and never edited by hand.

1. Get push access to the repo and clone it.
2. Run the setup script, which takes about a minute. It installs what is missing, builds the game to `dist/index.html` and runs the engine tests.
3. Read `DECISIONS.md` first. Read `LIE.md` before changing Lie, and `CONTRACT.md` before touching the engine.

```
git clone https://github.com/Lingsch/games
cd games/liecheatslap-dev
bash tools/setup.sh          # "bash tools/setup.sh webkit" adds Safari's engine for testing
```

It needs Node 22 or newer. The browser checks use Google Chrome at `/usr/bin/google-chrome`, and publishing uses Python 3. Claude's workspace has all three.

## The game in short

You are dead, and eight gates of card players stand between you and the western horizon. Each gate has three tables: two gamblers, then a gatekeeper with a power of its own. Every table sets a bet. Reach it and you get paid and visit the market. Miss it and the run is over.

The market sells jokers, spells, combos, services and amulets. Buy God Cards in Slap or Tractor Cards in Lie. Services can also bring new playing cards, marks and curses.

Slap: everyone feeds one pile, and the first hand down on a double, a sandwich, a run or another combo takes it. You score the combo's chips plus every card in the pile, times the mult. Face cards start a challenge, and winning one scores the pile without a slap. A wrong slap burns your cards.

Lie: everyone is dealt from your deck, and the rank to claim goes up by one each turn. You put one to four cards face down and say how many there are. A caught liar takes the pile. A wrong caller takes it and misses a turn. You score when your play passes, when you catch a liar, and when somebody calls you and it was true.

Each difficulty level keeps everything above it in this table:

| Level | Slap adds | Lie adds |
|---|---|---|
| 1 Feather | One slow rival, you flip your own cards, slap back in without limit | One trusting rival, no clock |
| 2 Reed | A flip timer, up to two rivals | Four seconds to call, up to two rivals |
| 3 Clay | Each wrong slap burns one card more than the last, two slap-backs a round | Get caught and you draw a card too, one more each time |
| 4 Granite | Rivals race you to the bet, up to three rivals | Rivals race you to the bet, up to three rivals |
| 5 Bronze | Cards deal on the beat, one slap-back a round, up to four rivals | Ten seconds to play, up to four rivals |
| 6 Lead | Faster every 40 cards, every rival fakes slaps, up to five rivals | Suspicion never fades, the call clock shrinks, up to five rivals |
| 7 Gold | 25 slaps a round, everyone pays a card every 40 cards | Five lies a round, everyone draws a card each lap |
| 8 Devourer | Ends after 50 piles, no slapping back in, up to six rivals | Tells can be faked, you lose when a rival runs out, up to six rivals |

Beside the main run there is Classic (plain rules, no market), Trials, Custom (any deck and rules, no unlocks), and a test panel.

## What Rod decided

These answers are the spec. `DECISIONS.md` has them in full, with every deck and combo.

Both games

- The run works like Balatro's, and jokers do the same jobs.
- Two games, switched on the title screen. Each keeps its own tables and card backs.
- One to six rivals in Slap and two to six in Lie. They never hold jokers, but each gatekeeper has its own advantage.
- Eight levels carry the pressure, and the harder ones earn decks, jokers, marks, backs and tables.
- About 30 decks: one-face decks, 26-card decks, trick decks, rule decks and a few with two rules. Rule decks are harder and give no bonus for it.
- Custom runs are open from the start. A test panel can change rules, hand out any joker or card, jump to any gate, and slow or pause time.
- How rivals are shown stays a switch (named regulars, only gatekeepers, strangers) until he has tried each.

Slap

- A slap scores the combo plus the whole pile. Two combos at once multiply, and faster slaps pay a little more.
- Whoever wins a face-card challenge scores the pile.
- Won piles keep their order, so memory pays.
- Combos level up by use and with Egyptian god cards.
- Out of cards means out, unless the level or a joker lets you slap back in.
- Rival stacks grow with each gate. The top rivals are too fast to beat by hand, and jokers that freeze or slow them are the answer.
- Rivals bluff with a tell you can learn.
- Knocking a rival out pays gold. The Thief deck can keep a captured card.

## Calls made while building

Rod went to sleep with "just use what I've answered and vibes the rest". Claude made these calls that night, and Rod can change any of them.

Both games

- Slap takes place in an Egyptian hall and awards hearts. Lie takes place on a farm and awards ribbons.
- 24 trials, a reward (an omen) for skipping a table, and a look at your nearest unlocks after each run.
- Using the test panel in a normal run stops that run from earning unlocks. It still saves.
- Progress and runs follow the player between devices. Settings stay on each device.
- The word you shout is a setting: Bullshit, Cheat or Liar.

Slap

- Taking every card at the table also wins the round.
- Runs count from three cards. Rod's answer said four.
- In a normal run the first rival allows 180 cards on Feather or 165 on higher hearts. With one shared deck on Feather, subtract eight per gate after the first, down to 124. Allow 40 more for each additional rival before applying the deck’s pacing adjustment. Classic retains its 600-card limit.
- 25 slaps a round on Gold, and 50 piles on Devourer.

Lie

- Everyone draws from your edited deck. Rivals know how many of each rank are possible when deciding whether to call.
- Emptying your hand wins the round. If a rival does it first you get one last turn, except on Stallion.
- An eye on each rival shows how much they suspect you, and tells show on their faces.
- A big pile pays more. Tuning added three more bonuses: for a small hand, for false cards that get past, and for a crowded table.
- A wrong caller misses a turn.
- Dawn comes after 18 laps on Chick or 17 on the higher ribbons.

## Changes in 1.2

A card can have a mark, a material and a cartouche or card ribbon at the same time. Open Deck and choose All 16 marks for a guide. Card selections always include at least two marks. See the 1.4.0 section for the current dealing and market rules.

| Gate | Standard Feather Slap boss | Farmstead Chick boss with two rivals |
|---|---:|---:|
| 1 | 2,800 | 1,620 |
| 2 | 6,800 | 5,100 |
| 3 | 12,800 | 10,300 |
| 4 | 24,000 | 17,000 |
| 5 | 44,000 | 27,000 |
| 6 | 84,000 | 43,200 |
| 7 | 160,000 | 68,900 |
| 8 | 300,000 | 108,000 |

Geb and the Weigher add 25% to their own bets. The Henhouse has a crowd adjustment. Winning both regular tables in a gate guarantees both a god card and a spell across the two original stalls. The last five offered jokers are avoided when another suitable joker is available in the same rarity. The rare weight rises from 5% to 12% over the eight gates.

## How the code is laid out

The engine in `src/core` knows nothing about the screen. Every frame the screen calls `tick`, asks `drain` what happened, and draws what `view` returns. The engine is seeded, so the same seed and the same moves always give the same game.

`slap/` and `lie/` in this table mean the two folders inside `src/core`.

| To change | Go to |
|---|---|
| A joker's name, text, price or rarity | `src/content/slap.js`, `src/content/lie.js`. God Cards and Tractor Cards, gatekeepers, and each game’s spells and amulets are worded there too |
| Card bonuses, badges and services | `src/core/marks.js`, `src/art/marks.js`, `src/art/market.js`, `src/core/run.js`, `src/ui/market.js` |
| What a joker does | `jokers.js` in `slap/` and `lie/`. How effects are built: `src/core/effects.js` |
| Shared item effects and game-specific names | `src/content/shared.js`, `src/content/farm.js` and `src/content/lie.js` |
| What spells, curses, amulets and omens do | `src/core/items.js`, then `spells.js` and `amulets.js` in both folders |
| Decks | `slap/decks.js`. For Lie, names in `src/content/lie.js` and cards in `lie/decks.js` |
| Difficulty levels | `levels.js` in both folders. Lie's wording is in `src/content/lie.js` |
| The bet at each gate | `bets` in `game.js`, in `slap/` and `lie/` |
| What scores, and how much | `slap/combos.js`, `lie/reads.js` |
| Gatekeepers' powers, how rivals play | `gatekeepers.js` and `rivals.js` in both folders |
| What unlocks what | Jokers: `unlocks.js` in both folders. Decks: where the decks are. Tables and backs: `src/core/profile.js` |
| Trials | `src/content/trials.js` |
| Gates, market, prices, saving a run | `src/core/run.js` |
| The table on screen | `src/ui/table.js` for both games, then `src/ui/slap.js` and `src/ui/lie.js` |
| Guide and examples | `src/ui/guide.js`, `src/ui/guide-slap.js`, `src/ui/guide-lie.js` |
| Menus, gates, settings | `src/ui/menus.js`, `src/ui/sheets.js` |
| The market and payouts on screen | `src/ui/market.js`, `src/ui/market.css`, `src/art/keepers.js` |
| Achievement pins | `src/core/honors.js`, `src/ui/honors.js`, `src/ui/honors.css` |
| Pictures, all drawn in code | `src/art/` |
| Sound and music, all made in code | `src/audio/audio.js` |

In any text, words inside curly braces are highlighted on screen, as in `{+4 mult}`.

## Historical testing and publishing notes

Build with `node tools/build.mjs --dev` before any browser check. `tools/TESTING.md` explains the tools in more detail. Rod wants test runs handed to a Sonnet helper while the main chat keeps working.

| Check | Command | Clean result |
|---|---|---|
| Engine rules | `npm test` | 398 pass |
| Every screen, with real taps | `node tools/flows.mjs` | 268 fine, 0 failed |
| The same in Safari's engine | `WK=1 node tools/flows.mjs slap`, then `lie` | 134 fine each |
| Text that is cut off or off the screen | `G=slap node tools/play.mjs "" 390x844@1 shots/fit tools/fit.js`, then `G=lie` | 0 kinds of trouble |
| Every joker, gatekeeper and deck at a table | `G=slap SECS=600 node tools/play.mjs "" 390x700@1 shots/ev tools/every.js`, then `G=lie` | 0 with trouble |
| Balance, Slap | `node tools/sim.mjs runs 1 standard average 200` | Compare with the results below |
| Balance, Lie | `node tools/liesim.mjs hearts standard good 100` | Compare hearts on the same seeds |
| Burns and recovery | `node tools/play.mjs "" 393x852@3 shots/burn tools/burn.js` | 25 burns, Rare tags, saved pile, Continue and the next deal |
| Guide and menus | `node tools/play.mjs "" 390x760@1 shots/guide tools/guide.js` | Search, illustrations, nested exits, speed and saves |
| Shared deck market | `G=slap node tools/play.mjs "" 390x760@1 shots/buy tools/card-market.js`, then Lie with Bigger text | Refresh, order, add, reload, cancel, mark, inspect marks and deal |
| Marks and swaps | `G=lie node tools/play.mjs "" 375x548@2 shots/lie tools/marks.js`, then Slap at 844x390 | 16 guide rows, 2 successful trades, return to the table |

In 1.4.0 the average Slap bot won 22 of 50 Standard Feather runs and the good Lie bot won 26 of 50. Both can now spend mark picks. The installed build and the standalone file passed cold offline launch and resume checks in Chromium with the server stopped.

In 1.3.0, 36 paired seeds on shared Standard Feather showed how easily sweeps bypassed the late bets. Reducing the late deal limit brought the sharp bot from 18 victories without shopping to 2. With ordinary shopping, the average bot won 15 of 36 and the sharp bot won 24. These bots do not use the new playing card offers or pay for removals. Treat these as regression checks. Human results will vary.

In 1.2 on Standard Feather, the average Slap bot won 105 of 200 runs with the full joker pool. With a new profile and 100 seeds, the average Slap bot won 52 and the good Lie bot won 56. Neither won a run when skipping the market entirely. The good Lie bot won 33 of the same 100 seeds when allowed to shop but forbidden to sell jokers. Bots do not routinely use the scribe. Check with human players before retuning. Gold and Devourer remain particularly difficult in Slap. In Lie, Reed and Clay tested similarly and the six-judge finale was easier for the good bot.

Historical baseline for 1.1.1 only. These percentages came from 200 runs per Slap cell and 100 per Lie cell.

| Level | Slap, average | Slap, sharp | Lie, beginner (`plain`) | Lie, good | Lie, sharp |
|---|---|---|---|---|---|
| 1 Feather | 97% | 100% | 85% | 99% | 97% |
| 2 Reed | 95% | 100% | 36% | 86% | 93% |
| 3 Clay | 83% | 99% | 31% | 87% | 91% |
| 4 Granite | 31% | 87% | 15% | 66% | 81% |
| 5 Bronze | 14% | 75% | 5% | 65% | 77% |
| 6 Lead | 3% | 56% | 2% | 31% | 68% |
| 7 Gold | 0% | 12% | 0% | 15% | 50% |
| 8 Devourer | 0% | 2% | 0% | 9% | 27% |

The simulated players shop and play by simple rules. Use these numbers to see what a change did, not to predict how real people will do.

To publish: raise `version` in `package.json`, then run `tools/publish.sh "what changed"`. It pulls the newest site, puts the new page in `liecheatslap`, updates this game's version in `games.js`, and pushes both together with this source to `main` and `gh-pages`. The page is live about two minutes later. `DRY=1 tools/publish.sh "test"` shows what would change without pushing.

## Traps that already cost time once

- Never rename an id. Saved runs, unlocks, pictures and save sync look everything up by id. Names and wording can change freely.
- Test with real taps. A see-through layer once made every button in the big card view dead, and scripted presses did not notice.
- Class names are global. All styles are in `src/ui/style.css`. Reusing `.words`, and later `.two`, broke a screen each time.
- Look at the extremes after any layout change: a small phone (375x548), a phone held sideways (844x390), six rivals, a full row of jokers, and Bigger text.
- The games site is shared. Other chats push to it several times a day. Touch only `liecheatslap`, `liecheatslap-dev` and this game's entry in `games.js`, and never `sync.js`.
- iPhones first. The build targets Safari 15, so newer browser features need a fallback. Sound only starts after a touch.
- WebKit is slow in Claude's workspace. It draws 10 to 15 frames a second there, so give a sheet time to finish sliding before tapping it, and don't judge speed by it.
- The words are our own. Balatro's joker names, wording, pictures and sounds are never used. The game says gates, gatekeepers, gold and the market. What scores in Lie is called Moves on screen and `reads` in the code.

## Open points

For Rod

- Play one table of each game on a phone. Does a slap feel fast enough, and do the bets feel fair?
- Listen to the sounds and the music.
- Turn on save sync on two devices and check that a run follows you.
- Pick how rivals are shown. The switch is under Settings, Rivals.
- Read "Calls made while building" and say what to change.

For the next session

- Even out the top levels, if Rod agrees. Slap's Gold and Devourer are far harder than Lie's. The dials are `bets` in `game.js` and each level's numbers in `levels.js`.
- An idea, not built: two people slapping on the same phone.
