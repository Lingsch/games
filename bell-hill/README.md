# Bell Hill Brawl 0.2

[Play Bell Hill Brawl](https://lingsch.github.io/games/bell-hill/) · [All games](https://lingsch.github.io/games/)

Pick Mags Brier or Bruno, shove a crowd of angry envelopes into one another and scoop up the gold stamps. Your hero attacks automatically. You choose where to run, when to launch the front row and how to spend each level.

- **Brawl** gives you six minutes. Hunt for four keepsakes around the market, dodge charging Staplers and diving Kites, and take a passive ability at the one- and three-minute marks. Level Thumbtacks for piercing shots or Silver Wreath for orbiting blades. When the clock shows 1:00, the Rubber Stamp arrives. Defeat it before the clock runs out. Watch for a second strike below half health.
- **Quick** is the original 90-second survival challenge. Stay alive until zero.

## On a phone

Open the game in Safari on iPhone. Use Share, then Add to Home Screen. Launch the icon while online and wait for **Ready offline** on the title screen. The game can reopen without a connection while the browser keeps the cached files. Close all open copies and reopen online to pick up an update.

Both orientations work. Landscape gives you the widest view. Hold the left side to run and use your right thumb to jump, then tap **Slam** while airborne. Drag on the right to aim the camera. Pause to toggle camera follow or check your current upgrades. Changing apps pauses an active run.

## Controls

| Action | Keyboard and mouse | Touch | Standard controller |
| --- | --- | --- | --- |
| Move | WASD | Drag on the left | Left stick |
| Look | Drag or arrow keys | Drag on the right | Right stick |
| Jump | Space | Jump | A |
| Slide on ground or slam in air | Shift or C | Slide or Slam | B |
| Choose upgrade | 1, 2 or 3 | Tap an upgrade | D-pad and A |
| Pause | Escape or P | Pause button | Start |

Mags leaves flowers where enemies fall. Give them a moment to open, then slide or slam through them. Bruno swings a mallet and has a wider landing shockwave. Jump from the upper lanes to increase the force of a slam. **Retry layout** keeps the seed. **Play again** changes it.

The browser saves your sound and camera preferences and your best knockout count per hero and mode. If you have already enabled shelf sync, the hosted game also uses it for these records. Closing the game ends the current run.

## Build and tests

For local play, run `python3 -m http.server 8123` at the root of the games repository and open [the local game](http://127.0.0.1:8123/bell-hill/). The parent directory supplies the optional shared sync helper.

For development, use Node.js 22 or later. No dependency installation is needed. Run these from the bell-hill folder.

- `npm test` runs the simulation, movement, collision, timing and character checks.
- `node tests/routes.mjs` (Quick) and `node tests/brawl-routes.mjs` (Brawl) replay the three scripted routes on three seeds for both characters. All routes take the first upgrade option. These probes check behavior and cannot predict player win rates.
- `npm run pack` generates the offline HTML in this folder. The small bundler expects one static import per line and named exports. Keep new imports local.
- Open the entry page with `?test` for manual stepping. Use `hill.frame(1/60)` in the developer console. The normal page has no test interface.

## Code layout

- `engine/core.js` owns fixed steps, spatial indexing, random sequences and records.
- `engine/motion.js` owns the hero and the ground shared with the enemies and camera.
- `engine/input.js` translates device input into actions.
- `engine/render.js` renders the scene, effects and camera.
- `game/run.js` owns both run modes, crowds, weapons, impacts, rewards and the boss.
- `art/actors.js` builds animated hero models and an instanced crowd.
- `art/combat.js` draws special enemies, weapons, warning zones and pickups.
- `art/town.js` builds the market geometry and generates textures locally.
- `index.html` and `main.js` provide menus, controls, feedback and sound effects.

The architecture follows [San Antonio](https://github.com/Lingsch/San-Antonio-/blob/main/engine/README.md) and [Wayfarer](https://github.com/Lingsch/games/blob/main/wayfarer/js/core.js). This project has its own simulation and gameplay code. The local rendering dependency is the [Three.js r160 module from the games repository](https://github.com/Lingsch/games/blob/main/vendor/three.module.min.js), included under the MIT license. See vendor/THREE-LICENSE.txt.

- Update the cache version and file list in `sw.js` when shipping changes. Its scope is limited to this game.

## Limits

The 60 Hz fixed simulation does not guarantee 60 frames per second. Test on real devices. Phones are easiest to play in landscape. Check the camera close to the terrace side walls. Secret areas, long-term unlocks and additional arenas are future work.
