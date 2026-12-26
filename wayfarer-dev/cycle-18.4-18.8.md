# Wayfarer 18.4 to 18.8

Gameplay, December 25, 2026 CT. These five changes finish the six builds that began with [18.3](campaign-18.3.md). They use the same save slots. None of the tests used a player’s own save.

## 18.4 | Combat

Watch an opponent’s feet. The ring shrinks, flashes white at the defensive window and turns green during an opening. A heavy attacker has to commit. You can sidestep and strike during recovery. Walls block melee in both directions. Archers and casters retreat once per update. A successful parry keeps out poison. Dodging a boar can avoid its stun. Holding a swing credits the stamina spent on the initial windup.

The Gaoler has 140 health in the introductory delve. Other bosses keep their multiplier. His stairs open on defeat or surrender. The old fight could leave a player beside a surrendered prisoner with no way forward.

- t410_fighting checks the fourteen heavy weapon clips, attack timing, costs, cues, parries, obstructions and both stair outcomes. Legacy t380 also completed without a failed step.
- Matched training lane with Rowan, level one Sellsword. Sword, axe, mace and hammer, each with taps, holds and defensive timing. Normal damage, prepared equipment, other enemies removed and keyboard input stepped at 60 Hz. Before, 11 of 12 bouts ended in defeat or surrender for the Gaoler. After, all 12 did. Two ended in defeat, ten in surrender. The lane is a timing check. It excludes exploration and other enemies.

## 18.5 | Interactions

Use N or tap Nearby at Odda’s apples to reach her behind the counter. E on goods uses the posted action. Sneaking shows theft. Selection checks the actual item and price again before it takes money. Try Dunstan at the orchard from 8 to noon, fish from noon to 3 and spices from 3 to 6. At Salter House use either plant, the shutters and Look in.

The 21 desktop checks in t415_nearby covered seller changes, stacked stock, ordinary and stolen inventory, the window and a reload. A separate 390 × 844 touch emulation passed 13 checks. Only a subset of art was present locally, including the tested props.

## 18.6 | Survivors

Ask the keeper of the list who needs word. People can refuse to join the return if you lied about a friend. Put it right with the person who heard the lie. The journal distinguishes the correction. Later losses appear on the memorial.

t416_survivors passed. Separate accelerated replays from the Salt Coast reached rebuilt Halwick. The report about Ysolde was still named in the ending when left uncorrected. The correction test checked trust and prevented a second penalty on reload. A replay with money earned in play completed the four waves, rite and rebuilding by day 19. The test candidates included small iterations to the text. The final regression includes a reload.

## 18.7 | What people remember

There are fourteen new questions in lines.js. They require a completed quest, a recorded choice, the fall of the Vale and a living speaker. The disaster itself does not determine the answer. The reunion does not award the original reward again.

| Quest | Who can answer |
| --- | --- |
| Coin die | Ilse, Maren or Gharro |
| Shoring Halwick | Ilse, Odd and Osric, or Gharro |
| Ward-book | Edda, Harron on either of his two outcomes, or Gharro |
| Flood watch | Maren, Aldous or Gharro |

The Talk menu and typed questions were checked in t417_reunions, with negative cases for the wrong recipient, incomplete quest, early encounter and a dead speaker. Two 18.3 saves from the same river disaster led to different answers from Ilse and Maren. Existing saves recover a person’s original destination from the evacuation record. The direct question about their road survives the loss of older entries from the short memory list. No draft batch was marked approved.

## 18.8 | Drawing the world and opening the menu

Water has separate visible patches. Grass outside the camera view keeps its planting data. The title waits for its previous draw to finish. What’s New opens on the current build, with Show earlier builds for the archive. Opening it from System holds the clock and returns to System.

- t418_render counted all 100,150 water triangles and compared 96 views for grass coverage. No missing visible instances. The local title sample at 920 × 610 went from 920,133 submitted triangles to 789,961. This describes rendering work in one software renderer with partial artwork. It does not predict a frame rate on a player’s PC.
- t418_ui checked the current release, archive, return to title, frozen clock, resize and return to System. t418_quality exercises the three quality settings, shadows and frame limit.
- Static scans were compared to the 18.3 logs. Existing scanner findings remain. Run the JSON fixtures individually with wayfarer-dev/run.py in a full checkout. Use separate local slots and the same art when comparing builds.

The four regions and the final council have additional routes outside this six-build plan. Regional repairs have their own tests. A full-art PC playthrough at normal speed, controller use and hardware frame times still need review.
