# Fourfold: design and working notes

Rod's dream tower defense. Four towers (Fighter, Rogue, Mage, Healer); all the variety is in levelling them.
Asked and answered in 48 questions on 2026-12-22. His answers, as given:

## What he chose
- **Tree**: a true branching tree. Every level-up offers 4 skills, and each pick opens its own 4. 5 picks per tower (the first
  when it is placed). 4+16+64+256+1024 = 1,364 skills a class, 5,456 in the game; 1,024 builds a class, 4,096 in all.
- Levels cost gold. You see the next 4 only; a codex keeps what you have found. Towers cast by themselves.
- **Every build has its own class name.** You can pay to undo the last pick. 8 to 12 towers on the field, each one matters.
- **Road**: a mix. Mostly you build beside it, and at choke points a tower can stand on the road and block.
- Every enemy attacks towers. A fallen tower is down until the wave ends (healers can revive). Full MMO threat and taunts.
- One resource per class: rage, combo points, mana, faith. Lots of effect combos to discover. Towers move free between waves.
- Eight damage kinds with resistances: physical, fire, frost, storm, poison, holy, shadow, arcane.
- Fighter: Guardian, Berserker, Warlord, Weaponmaster. Rogue: Assassin, Ranger, Venomancer, Trickster. Mage: Pyromancer,
  Cryomancer, Stormcaller, Arcanist. Healer: Priest, Druid, Bard, Occultist.
- Summons in every class. Real downsides in every branch. Party bonus for one of each class in range. A class may drift anywhere by level 5.
- **Modes**: Endless and a roguelite run. No campaign. "You are building till complete."
- 10 to 30 minutes a map depending on difficulty; waves depend on difficulty, "the more the better". Boss every 5 waves.
- All skills open from the start. Relics, consumables and other items carry over, Slay the Spire style. Normal needs a plan.
- Run: 3 acts, start at 10 battle maps ("will have to be tested"). The keep's health carries from map to map and ends the run.
  Shops, camps, events with choices, treasure and elite maps. Party relics, potions and scrolls, gear for one class, cursed items.
- **Ancients**: each act opens with one of 4 ancients for that act (12 in all), offering upgraded relics found no other way.
- **No captains.** He said no to them; do not bring them back.
- Unlocks across runs: new relics and items, and harder levels after each win.
- Endless: start with a relic set of your choice. No setting or story: "just good maps".
- **Look**: straight down. Just the hero on the ground (no stone base). A random hero every time. Phone sideways and upright both.
- Saved builds place in one tap and level themselves (can be switched off). Name: Fourfold. Goes straight onto the games site.
- Show pictures, keep building.

## Rules that carry over from his other games
All art in-house (Wayfarer models are fine; the lettering is drawn here too, see penfont.py). Real pictographs, never emoji, every
skill icon distinct and coloured by type. Write straight, no jokes. Tutorial text can be switched off under Accessibility.
Test runs go to Sonnet helpers. Links to the games site in every reply about his games.

## The look
Everything comes in fours, so screens are quartered like a shield: four fields of colour with ink between them. The title, the four
choices at every level, the four class buttons, who gets a piece of gear. Red fighter, green rogue, blue mage, gold healer, on an azure
field. Every skill's picture is a coat of arms that grows with the build: first pick divides the field, second lays a band across it,
third puts its sign in the middle and a gold lozenge below, fourth adds a small mark and an inner line, fifth a second mark, a gold rim
and a cadency mark at the top. `iconsheet2.mjs` checks that all 5,456 differ. Headings use Fourfold Hand (penfont.py); text uses the
device's own Optima or Candara.

## How it is put together (`fourfold/js`)
- `engine.js` the battle, no drawing, fixed steps of 1/30 s, seeded. `build.js` turns picks into what the battle runs, `dsl.js` reads the
  one-line skill language and writes every card's words from it, so words and effects cannot disagree. `tree/*.js` the 16 branches,
  `caps.js` shared endings, `balance.js` one number a build from the test fights.
- `foes.js`, `summons.js`, `waves.js` (difficulties, themes, growth), `maps.js` (24 maps).
- `run.js` a run as plain data; `relics.js`, `ancients.js`, `events.js` what is found on it.
- `gfx.js`, `fxgl.js`, `scene.js`, `field.js` the picture (WebGL2). Sprites are Wayfarer's models photographed from above
  (`art/`: colour sheet plus a facing sheet, so one light falls on everything whichever way it turns).
- `game.js` the battle screen, `screens.js` all the others, `cards.js`, `ui.js`, `icons.js`, `marks.js`, `names.js` (class names),
  `words.js`, `save.js`, `audio.js` (effects made here, music is Wayfarer's), `demo.js` the plain player behind the title and in the tests.

## Skill language in one breath
`act8 c25: nova2 r2, stun1; on kill 30%: reset; aura3: +dmg10; sig +dmg45; flag undying`. Every 8 s, for 25 of the resource, ...
Percentages are of the tower's own power. `sig` changes the third pick, the main ability. `fit()` in dsl.js turns a change that
would do nothing to a kind of ability into the nearest that does.

## Words on the screen
- American spelling. One name for one thing: the third pick is the **main ability** (`sig` in the code), what a tower pays with is its
  rage, combo points, mana or faith ("resource" only where the class is not known), enemies suffer **troubles**, two troubles make a
  **combo**. Costs first, then gains, each its own sentence.
- Lists take the comma before "and". Whoever was just named is "it" or "them" the second time (`again()` in `dsl.js`). A trigger is always
  "On a kill: ...", "When Fireball hits: ...", "After Fireball: ..."; numbers in brackets say what a word does: "mark (20% more damage taken)".
- No name is used twice, not even for a skill and a relic. `fitGloss()` drops small print, then tightens the type, so that the longest card
  fits its quarter on every phone from 320 pixels up.
- `WORDS` in `words.js` explains every odd word with the numbers `engine.js` uses. Change one, change the other. The same list feeds the
  small print on cards (`gloss`, dropped from the end where a card has no room), the codex page and the Details of a tower.
- A relic's card says whose it is in the line under its name (`whoseIs`), so its text never starts with "All towers:".
- Tips say "Tap" or "Click" by what the device has (`TAP` in `ui.js`).
- Vanish: no enemy can strike it until its next attack, and that attack is a critical hit. Smoke Bomb lasts its whole time (`h.smoke`).

## What real devices taught
- The canvas is resized only inside `frame()`, right before drawing: resizing wipes it, and a wiped canvas is a black flash.
- A phone saving power shows 30 pictures a second whatever is drawn. The game tries a smaller picture for three seconds and goes back
  if that did not help.
- With Reduce Motion on, an animation that ends invisible must be switched off, not shortened (`#banner`, `#made`).
- A phone being turned gives its old size for a moment: `layout()` looks again a few times.
- `hint(box)` puts an arrow at the foot of anything that scrolls. On a sideways phone nobody guesses that a page goes on.

## Publishing
Raise `BUILD` in `save.js` and the version in `games.js`, run `node stamp.mjs` (writes the build number into every script address, so an
update never runs beside old files), commit, push to `main` and `gh-pages`. If items were renamed, add the old spelling to `RENAMED` in
`run.js`: `tidy()` repairs runs saved by older builds.

## Tools here
- `serve.mjs dir port` a small server. `bview.html`, `view.html` look at a battle or a map.
- `bakefoes.py`, `bakeheroes.py`, `bakelands.py`, `bakeanc.py` make the art; `penfont.py out.woff2` the lettering.
- `check-tree`, `check-use`, `check-items`, `check-run`, `check-potions`, `check-names`, `iconsheet2`, `dead` (skills that change nothing), `never`
  (conditions that never come true in play; the few it lists should all depend on where a player stands a tower).
- `sweep.mjs` fights every build; `rate.mjs a.tsv b.tsv --write` evens them up into balance.js; `tune.py rate.txt least` moves the
  main abilities themselves. After any change to skills or the engine: sweep, rate, write.
- `pace.mjs diff,diff runs` whole runs by the plain player, with random builds. `where.mjs` says what broke through. `endbot.mjs` Endless.
