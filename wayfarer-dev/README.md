# Wayfarer: tools for working on the game

This folder is everything a new session needs beyond the game itself: the test runner, the static checks, the publish
script and all the test files. The game lives in `../wayfarer/` (`index.html`, `js/`). The to-do list and handoff are
in the Claude project doc `claude/wayfarer-handoff-2026-12-08.md`.

## Set up a fresh session (about two minutes)
1. Attach the repo with push access (lingsch/games) and clone it to `/home/claude/games`:
   `git clone https://github.com/lingsch/games /home/claude/games`
2. Put the tools where the scripts expect them:
   `mkdir -p /home/claude/wftest/out /home/claude/wftest/stage && cp -r /home/claude/games/wayfarer-dev/* /home/claude/wftest/`
3. Check the browser test needs: `pip show playwright` and `which google-chrome`. If missing:
   `pip install --break-system-packages playwright && python3 -m playwright install --with-deps chrome`
4. Prove it works: `cd /home/claude/wftest && ./syntax.sh && node check.mjs /home/claude/games/wayfarer/js | tail -1 && node imports.mjs /home/claude/games/wayfarer/js | tail -1`
   should print `syntax OK`, `6 PROBLEMS` (that count is normal) and `imports OK`. Then run one test:
   `timeout 560 python3 -I run.py t1_boot.json --port 9001 > out/t1_boot.log; grep -n "READY\|console errors\|failed expects" out/t1_boot.log`

## Files
| File | What it does |
|---|---|
| `run.py` | Test runner. Serves `/home/claude/games`, opens `wayfarer/index.html` in headless Chrome, runs the steps in a test file, prints console errors, failed expects and each step's result. Usage: `python3 -I run.py tNNN.json --port 9001`. Screenshots and logs go to `out/`. |
| `syntax.sh` | Checks every game file parses as a module. |
| `check.mjs` | Checks every item, spell, mob and NPC id the code refers to exists. "6 PROBLEMS" is the known baseline. |
| `imports.mjs` | Checks every import names a real export. |
| `fightcalc.mjs` | Damage numbers for weapons and armour, for balancing. |
| `ctx.py` | `ctx.py PATTERN WIDTH FILE...` prints each match with context; the game files have very long lines. |
| `tools/publish.sh` | `publish.sh "message"`: checks, commits `wayfarer/` and `games.js`, rebases, pushes to main and gh-pages. |
| `tools/since.sh` | Minutes since the last push (Rod wants a push about every 30 minutes). |
| `tools/icon.py` | Draws the home-screen icon in code. |
| `t*.json` | Tests. Newest: t140_new (prison breakout, objective line, first task), t141_break (breakables, fire, talk, old saves). Copy t141_break.json to start a new one. |

## Working rules
- Publish: bump the version in two places, then run the script:
  `cd /home/claude/games && sed -i "15s/Build 7.6/Build 7.7/" wayfarer/js/screens.js && sed -i '12s/Build 7.6/Build 7.7/' games.js && /home/claude/wftest/tools/publish.sh "Wayfarer Build 7.7: ..."`
- Edit the commit attribution lines in `tools/publish.sh` to whatever the new session gives.
- Run tests two at a time at most (ports 9001 and 9002). Rod wants test runs handed to Sonnet subagents while the main
  session keeps building. Don't edit game files while a test is running.
- Older tests set `wf.S.opts.noDelve = true` so doors skip the dungeon floors.
- Never touch branch `oath3d-web`, `artkit/`, `mmo/art/`, `stars/art/`, or `sync.js`.
