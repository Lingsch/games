# Testing notes for "Lie, Cheat and Slap"

One HTML file with two card games in it. Slap is Egyptian Ratscrew, Lie is the bluffing game Bullshit. Both are built like Balatro: 8 gates (antes) of 3 tables, a bet to reach, gold, a market, jokers.
Rules of the design: DECISIONS.md. Rules of Lie: LIE.md. Engine interface: CONTRACT.md.

## You only test. You never change anything in the project
Write your own scripts and pictures in your own folder (given to you). Do not edit src, tools, test or dist. Do not run git. Do not message anybody but the one who sent you.

## Opening the game
    cd /home/claude/games/liecheatslap-dev
    DIST=<path to the index.html you were given> node tools/play.mjs "<query>" <W>x<H>@<scale> <picture prefix> <script.js> 2>&1 | grep -v -i -E "proxy|google|allow|domain|README"

`script.js` is the body of an async function with `p` (the Playwright page), `shot(name)` (saves `<prefix>-<name>.png`), `wait(ms)`, `w`, `h`, `process`. Anything you `console.log` in the page or script is printed. Page errors are printed as PAGE ERROR.

Start straight at a table: `?table&game=slap&deck=standard&heart=1&gate=1&round=0&seed=ABC&jokers=id,id&keeper=id`
(round 0 first table, 1 second, 2 gatekeeper. heart 1 to 8 is the difficulty.) Without a query you get the title screen.

Buttons listen for pointerdown then pointerup, not click. ALWAYS use real taps, so that a button covered by something else is caught: `await p.touchscreen.tap(x, y)` or `await p.mouse.click(x, y)`, or `await p.locator('.btn', { hasText: 'Play' }).last().click()`.

`node tools/flows.mjs [slap|lie]` is a ready-made walkthrough with real taps and passes on this build. Read it for working examples of getting around, and do not repeat what it covers.

In the page, `window.game` is the app: `game.run` (the run, see CONTRACT.md), `game.run.s` (its state), `game.screen` (what is on screen), `game.screen.t` (the table), `game.screen.t.view()` (everything a player may see), `game.run.cheat({ gold: 50, joker: 'id', spell: 'id', gate: 3, round: 2, gatekeeper: 'id' })`, `game.route()` (show the right screen after a cheat), `game.screen.scale = 6` (run the table six times as fast).
Settings are in localStorage under `lcs.settings`, for instance `{"tips":false,"sound":0,"music":0,"speed":4}` (speed 4 counts scores instantly). Set them, then reload.

`tools/autoplay.js` can be added to the page (`await p.addScriptTag({ path: 'tools/autoplay.js' })`) and plays by itself: `auto.start(1)` plays one whole run from the title, `auto.errors` collects errors, `auto.press(element)` presses something.

The machine has two cores and is shared, so run one browser at a time.

## Reporting
Plain list, worst first. For each problem: what you did (query, size, seed, steps), what happened, what should have happened, and the picture's path if there is one. Say plainly what you did NOT get to. Only report what you saw happen yourself, and check it a second time before you report it. No praise, no summary of what works beyond one line.

## Safari's engine and text that doesn't fit

- `node tools/wk.mjs "<query>" 390x844 shots/x script.js` is play.mjs in WebKit (`tools/webkit.mjs` drives WebKitWebDriver; needs `apt-get install webkit2gtk-driver xvfb`). There is no graphics chip here, so it draws 10 to 15 frames a second: give animations time, and don't judge speed by it.
- `WK=1 SIZE=390x700 node tools/flows.mjs slap` walks every screen with real clicks in WebKit. Without WK it uses Chrome. A clean run is 134 checks per game.
- `G=lie BIG=1 node tools/play.mjs "" 390x844@1 shots/fit tools/fit.js` looks at every screen, deck, joker, gatekeeper and omen (over 600 looks) for text that pokes out of its box, is cut short or runs off the screen. BIG=1 turns on the Bigger text setting. It skips floating labels. Known and harmless: the score's little bounce at the top edge.
- `tools/setup.sh` gets a fresh workspace ready. `tools/setup.sh webkit` adds WebKit.

## Other scripts

- `every.js` sits down with every joker, gatekeeper and deck and plays fast. `wholeruns.js` plays runs from the title to the end. Both print new errors only.
- `screens.js` photographs every screen, in Chrome or WebKit, and `pair.py` puts the two next to each other. `tips.js` photographs a new player's first minutes. `strip.py` joins any pictures.
- `paint.mjs` measures repainting (a still table should repaint nothing) and `mem.js` the memory held by drawn pictures (115 MB at most so far).
- `sim.mjs` and `liesim.mjs` play thousands of runs without a screen, for balance. The first line of each lists what it can do.
- `test-site.mjs <url>` checks offline play and save sync against a pretend GitHub. It needs the site folder served over http, with `sync.js` one level up.
