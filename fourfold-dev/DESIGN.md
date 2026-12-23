# Fourfold: design and working notes

Rod's dream tower defense. Four towers (Fighter, Rogue, Mage, Healer); all the variety is in levelling them.
Asked and answered in 48 questions on 2026-12-22. His answers, as given:

## What he chose
- **Tree** (changed on 2026-12-22, build 1.4): "20 random starter skills per class including elements and debuffs for all 4", and the four
  slots each have a role: "Top left class speciality, top right damage, bottom left survival/heal, bottom right debuff/slow", and
  "7 levels instead of 5". Every level-up offers 4 skills, one for each role, and each pick opens its own 4. 7 picks per tower.
  20 x 4^6 = 81,920 finished towers a class, 327,680 in all.
- Levels cost gold. You see the next 4 only; a codex keeps what you have found. Towers cast by themselves.
- **Every build has its own class name.** You can pay to undo the last pick. 8 to 12 towers on the field, each one matters.
- **Road**: a mix. Mostly you build beside it, and at choke points a tower can stand on the road and block.
- Every enemy attacks towers. A fallen tower is down until the wave ends (healers can revive). Full MMO threat and taunts.
- One resource per class: rage, combo points, mana, faith. Lots of effect combos to discover. Towers move free between waves.
- Eight damage kinds with resistances: physical, fire, frost, storm, poison, holy, shadow, arcane.
- (Builds 1.0 to 1.3 had four starters a class and five levels: Guardian, Berserker, Warlord, Weaponmaster and so on. Their skills live on in
  the pools below.)
- Summons in every class. Real downsides in every branch. Party bonus for one of each class in range. A class may drift anywhere by the last level.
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
field. Every skill's picture is a coat of arms that grows with the build: the starter divides the field (by its slot) and brings a second
color (by its kind of damage), level 2 lays a band across it, level 3 puts its ability's sign in the middle and a lozenge below, level 4
draws a line around it, levels 5 and 6 add a round mark each, level 7 a gold rim and a crest. Lozenge, marks and crest wear the color of
the role that was picked, so no two builds look alike (`iconsheet2.mjs`). The four roles have one color and sign each, everywhere:
specialty gold with the class's own sign, damage red, survival green, debuff violet (`ROLEC`, `roleTag`). Headings use Fourfold Hand (penfont.py); text uses the
device's own Optima or Candara.

## How it is put together (`fourfold/js`)
- `engine.js` the battle, no drawing, fixed steps of 1/30 s, seeded. `build.js` turns picks into what the battle runs, `dsl.js` reads the
  one-line skill language and writes every card's words from it, so words and effects cannot disagree. `tree/*.js` the skills
  of each class, `tree.js` deals them, `caps.js` what the last skills do, `balance.js` one number a skill from the test fights.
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

## The tree
- 436,880 cards cannot be written one by one, so each class has pools (`tree/fighter.js` ...): `* 1` the twenty starters, five for each slot in
  the order S, D, H, X (specialty, damage, survival, debuff); `* 2`, `* 6` skills that need no ability; `* 3` abilities, dealt at levels 3
  and 5 (`second()` makes the second one cheaper); `* 4` general upgrades of the main ability, `>` upgrades that belong to the ability
  above them; `* 7` last skills, mostly `@name` from `caps.js`; `* names` sixteen class names a starter, by the roles of levels 2 and 3.
- A starter's line: slot, name, sign, kind of damage + form + what differs from the form, look (branch of the baked art, then the
  look for level 2 roles S/D and H/X), code.
- `kids(cls, path)` deals the four cards of a road. The same road always gets the same cards. `suits()` keeps out what could never do anything
  there (a bonus against burning enemies where nothing burns: `traits()` works out what a line brings and needs) and prefers what builds
  on the road so far: its kind of damage, its afflictions, its summons. Levels 2 to 4 are dealt like a pack, so that every skill turns up.
- **Changing a pool changes roads**, and saved builds and finished towers are kept as roads (`fk201312`: class, starter as a letter, six
  picks). Changing numbers is safe. Adding, removing or renaming skills, or changing what a line needs, deals some roads anew.
- Placing deals one starter from each slot (`deal()` in game.js), each slot's five like a pack of cards. Dealing again costs 10 gold.

## Gold, waves and how hard it is
- A finished tower costs 770 gold in seven steps (`COST`). After that it can buy mastery without end: 10% power and 8% health each, 190 gold and 15%
  more every time. Auto beside the button lets finished towers buy it by themselves; it is off at the start of every map.
- `GROW` in `waves.js` holds the curves, one set an act. They were set with `safety.mjs`, which says for every wave how much stronger it could be
  before the keep of a plain player suffers. Before build 1.4 the boss of wave 5 was the only danger on a map and the second half was a walk.
  Now ordinary waves go from about 2 at the start to 1.2 at the end, and every boss is near 1.
- The plain player (`pace.mjs`) places at random, learns at random and has no plan. It wins a little under half its runs on Normal, about a third on Hard,
  none on Very hard, and nearly all on Easy. 13 minutes a map in act one of Normal, 23 in act three.
- An enemy that has been on the road for more than a minute heals less and less (`foeMend`): a vampiric elite and a good healer could
  otherwise stand against each other forever.

- A level adds power, and `balance.js` gives or takes some for the skill that was picked, so that every skill is worth the same in the end. The card
  says what is left (`powerUp`): "+35% power" on a plain skill, "−28% power" on a very strong one. Never hide that number again.

## Words on the screen
- American spelling. One name for one thing: the pick of level 3 is the **main ability** (`sig` in the code), what a tower pays with is its
  rage, combo points, mana or faith ("resource" only where the class is not known), enemies suffer **troubles**, two troubles make a
  **combo**. Costs first, then gains, each its own sentence.
- Lists take the comma before "and". Whoever was just named is "it" or "them" the second time (`again()` in `dsl.js`). A trigger is always
  "On a kill: ...", "When Fireball hits: ...", "After Fireball: ..."; numbers in brackets say what a word does: "mark (20% more damage taken)".
- No name is used twice within the skills and class names; `check-tree` looks. The slots are called Specialty, Damage, Survival (Healing for
  the healer) and Debuff. The last level is "the last skill"; "mastery" is what a finished tower goes on buying, in runs and in Endless. `fitGloss()` drops small print, then tightens the type, so that the longest card
  fits its quarter on every phone from 320 pixels up.
- `WORDS` in `words.js` explains every odd word with the numbers `engine.js` uses. Change one, change the other. The same list feeds the
  small print on cards (`gloss`, dropped from the end where a card has no room), the codex page and the Details of a tower. `COMP` there says
  in one sentence what each companion does; its numbers are in `summons.js`.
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
- `check-tree`, `check-use`, `check-items`, `check-run`, `check-potions`, `check-names`, `iconsheet2`, `never`
  (conditions that never come true in play; the few it lists should all depend on where a player stands a tower).
- `sample.mjs out part count` fights with random teams of finished towers; `rate.mjs a.tsv b.tsv --write` works out from them what every
  single skill is worth and evens it up in balance.js (10,000 teams, about 20 minutes on two cores). Skills whose worth the bench cannot
  see (gold, bosses, late waves) are never made up for with power. Something far off should be changed in its line, not by its number.
  `gain.mjs` measures what power is worth to each class. After big changes to skills or the engine: sample, rate, write, then pace.
- `safety.mjs diff runs` how much stronger every wave could be before it would hurt (4 runs take about 4 minutes).
- `pace.mjs diff,diff runs` whole runs by the plain player, with random builds. `where.mjs` says what broke through. `endbot.mjs` Endless.
