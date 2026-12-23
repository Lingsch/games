# Luckluster workshop

Not part of the game. The scripts that baked its art out of Wayfarer, and the ones that test it. They were written in a cloud workspace and expect these places:

- this repo at `/home/claude/games`
- `bake/` and `test/play.py`, `pw.py`, `bot.py` together in `/home/claude/llbake`, the other tests in `/tmp`
- a web server: `cd /home/claude && python3 -m http.server 8790 --bind 127.0.0.1`
- headless Chrome, Playwright for Python and Pillow

## The game
- `luckluster/js/render.js` was put together from parts for 6.0. The parts are gone: edit `render.js` itself.
- `js/net.js` joins two machines, `js/coop.js` says what they share, `HK` in `game.js` is where co-op hooks in.
- Art packs are in `luckluster/art/`. If one changes after it has been published, raise `VER` in `render.js`. If `lands.webp` changes, raise the `?v=` in `themes.css`.

## Art (`bake/`)
Chrome runs Wayfarer's own modules, poses the models, and writes them down as small packs.
- `rg1`-`rg3.js`, `rgo.js` (Old Lands): creatures, then `packs.py r1 ...`
- `st1.js`, `st2.js`: scenery, then `stills2.py s1 ...`
- `hero.js`, `heroes.py`: wizards. `ppl.js`, `pplpack.py`: townspeople and partners. `tw1.js`, `twpack.py`: the street. `fam.js`: familiars. `fx1.js`: effects.
- `portraits.py` makes `faces.webp`, `lands.py` the map pictures, `mkitems.py` the gear pictures.

## Tests (`test/`)
- `bot.py region[,..] runs tier level horde partner minutes m reflex` plays whole expeditions. `LLPATH=/other/copy/` picks a copy.
- `seal.py` proves that sealed rooms open and nobody is stuck in a wall. `fin_old.py path land` finishes a land for real.
- `phone.py`, `land.py`, `sizes.py`, `smoke.py`: the screens at phone sizes.
- Two players: `co.py` is the base, `co3`, `co4` play, `again`, `never`, `gate`, `hi`, `retry`, `let2`, `link` try to break the pairing. `meeting.cjs` is a local meeting service (`npm i peer express` beside it, port 9111; `gate`, `retry` and `link` start their own copy, `srv2.cjs`, on 9112).
- `co3.py` still prints FAIL for "host goes on alone": it expects the pair to part, and since 6.2 they stay in touch.
