# Odda’s shop · Carrying and placement

Experimental PC branch based on [16.15](https://github.com/Lingsch/games/commit/b73483a5cc1210e8ac1514c92c03c48b0c1536c0). The title still shows the base version. Use a fresh local origin for testing so a production save stays separate.

## Try it

From the repository root run `python -m http.server 8123 --bind 127.0.0.1` and open [Wayfarer](http://127.0.0.1:8123/wayfarer/). With modelled buildings enabled, visit Odda in Halwick while she is available. Approach the red apples on the left of the counter.

- Hold **Z** and move the mouse onto an apple. When the pointer is locked, the mouse moves the selection ring while Z is held. Release Z for normal camera and interaction controls.
- While holding **Z**, hold the left mouse button over an apple. Walk with WASD while holding both. Aim at clear wood in the center of the counter or at the shop floor and rug in front of it. Keep the apple close and clear of feet, other stock and the doorway. Green means the apple fits. Red returns it to its previous spot. Roll the wheel to turn it in 30-degree steps. Release the mouse to place, or release Z first to cancel. Move closer if the bin or destination is out of reach.
- Pressing **E** at the exit while carrying unpaid stock returns the apple to its last spot and keeps you inside. Release Z to resume ordinary door controls. Odda keeps ownership. Arranging her stock costs nothing. Saved positions and rotations live in `world.displayPositions` under the original placement ID. Only a completed drop changes the save. Taking an apple clears its placement.
- Read the owner, weight, base worth and current price. Press **E** while holding Z to buy one. In sneak mode the red prompt changes to **Steal** and the existing witness and theft rules apply.
- **B** switches camera mode. Far Hand extends reach from 1.5 to 6 metres. The counter row in Trade draws from the same eight placements. The original loose apple in the middle of the counter remains a separate pickup.

Only the eight red apples are active. Each has a persistent key in world.taken. A taken placement stays empty. Inventory uses the existing stack and stolen count. Selling an apple back uses the normal barter stock. Physical resupply, identity after stacking, carrying through doors, throwing, placement on other surfaces, examination, other produce and other rooms remain future work. Drawn or missing models retain the original interactions. No new physical counter offers appear in drawn mode.

## Build and test

The runtime subset is derived from [Art’s measured source](https://github.com/Lingsch/games/tree/7f2889cf2e15194747a6cebae916922d0451fc7d/wayfarer/art/studies/vale-odda). Keep the original HD file in interiors for fallback. The optional third value in an art bake job is the runtime manifest path. Named placements stay separate, other geometry joins and removable apples do not cast permanent baked shadows.

Use the existing artbake Python dependencies (numpy, scipy, embreex, Pillow), Node with @gltf-transform/core, extensions and functions 4.5.1 plus meshoptimizer, and Python Playwright with Chromium. From the repository root run

```sh
python wayfarer-dev/objects/build.py /path/to/wayfarer-art/wayfarer/art/studies/vale-odda
CHROMIUM=/path/to/chromium python wayfarer-dev/objects/test.py
```

The test advances game frames explicitly. It targets projected fruit positions with actual mouse events, uses keyboard interaction and tests walking with an apple, rotating it, rejected drops, counter and rug persistence, the exit warning, barter, reach, old pickup keys, save/reload, drawn mode and rejection of a draft manifest. The legacy fixture simulates the older taken-key layout. Set SCREENSHOT to a local PNG path for a view of the target.
