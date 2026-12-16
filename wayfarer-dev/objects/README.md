# Wayfarer 16.19 · PC object interactions

## Vale and north coast coverage

In supported HD interiors hold Z to aim. Press E for the normal action or I for a read-only inspection. Drag the model, use the zoom controls and press Escape to return. The game identifies each placed object separately. A reverse inscription on the original cottage tag adds one journal note at 1.2× or greater with the back toward the camera. Generic copies and loot stacks do not teach it. Picking up the tag first skips this optional observation. Existing quest requirements still apply.

Use Z and left drag for supported dining items, shop apples or the purchased cottage dining set. Hold Z and press R on a moved small item to put it back. Both positions must be in reach and the original location must be clear. Owners who see a move can ask for the item back. After 15 in-game minutes an awake idle owner can tidy a visible item if both locations are within 1.8 metres. Moving alone carries no bounty. The existing crime checks decide who witnesses a theft. A lawful owner who witnessed one remembers the last item through the current game day.

The 59 modelled interiors include 692 targets, including 126 movable objects. Saltmarrow adds nine outdoor apples at the fruit stall northeast of the square. Buy with Z and E when Dunstan is at work or sneak to steal. These apples are tied to the stall until transferred. Hinged chests count once each. Visible stacks come from each chest’s existing inventory and are additional temporary targets. The Wrong Cat uses loose pickups in this pass. Its furniture remains part of the authored room. The home purchase rule for moving furniture still applies.

Cupboards, drawers and chests share the same inventory as ordinary E. Use Z and E to open them, select visible contents, browse at the frame or close with the panel. At the Registrar’s Office, inspect both ledger undersides before taking them. Use Z and E at the locked desk with both notes to enter the combination. Using the key or picking the lock still works. Witness and quest rules still apply.

Idle owners can approach displaced goods from up to six metres if they see them and can get within reach of both spots. The six-second attempt ends if interrupted. Blocked attempts have a cooldown.

## Regression checks

Use an isolated local save. Run the Node checks in `reach.mjs` and `vale.mjs`, then the Playwright scripts `test.py`, `hollin.py`, `vale.py`, `coast.py` and `viewer.py` in this directory. Set CHROMIUM to an executable path if needed. The HD audit aims from scripted viewpoints with the player in range. It measures target binding and visibility, not navigation. The viewer renders on demand in a reusable canvas. The resource test checks geometry, program and texture counts after repeated opens.

## Little Hollin chests

With modelled interiors enabled, hold Z and press E over an unlocked chest in any of the six rooms. Point at a stack and press E to take from it, at the body to browse, or at the lid to close. The first six stacks appear inside. The regular interaction opens the complete inventory. Locks and ownership still apply. Closing the lid or leaving the room preserves inventory changes.

## Try it

From the repository root run `python -m http.server 8123 --bind 127.0.0.1` and open [Wayfarer](http://127.0.0.1:8123/wayfarer/). With modelled buildings enabled, visit Odda in Halwick while she is available. Approach the red apples on the left of the counter.

- Hold **Z** and move the mouse onto an apple. When the pointer is locked, the mouse moves the selection ring while Z is held. Release Z for normal camera and interaction controls.
- While holding **Z**, hold the left mouse button over an apple. Walk with WASD while holding both. Aim at clear wood in the center of the counter or at the shop floor and rug in front of it. Keep the apple close and clear of feet, other stock and the doorway. Green means the apple fits. Red returns it to its previous spot. Roll the wheel to turn it in 30-degree steps. Release the mouse to place, or release Z first to cancel. Move closer if the bin or destination is out of reach.
- Pressing **E** at the exit while carrying unpaid stock returns the apple to its last spot and keeps you inside. Release Z to resume ordinary door controls. Odda keeps ownership. Arranging her stock costs nothing. Saved positions and rotations live in `world.displayPositions` under the original placement ID. Only a completed drop changes the save. Taking an apple clears its placement.
- Read the owner, weight, base worth and current price. Press **E** while holding Z to buy one. In sneak mode the red prompt changes to **Steal** and the existing witness and theft rules apply.
- **B** switches camera mode. Far Hand extends reach from 1.5 to 6 metres. The counter row in Trade draws from the same eight placements. The original loose apple in the middle of the counter remains a separate pickup.

Eight red apples are separately purchasable display stock. Each has a persistent key in world.taken. A taken placement stays empty. Inventory uses the existing stack and stolen count. Selling an apple back uses the normal barter stock. Physical resupply, identity after stacking, carrying through doors, throwing, placement on other surfaces, examination, other produce and other rooms remain future work. Drawn or missing models retain the original interactions. No new physical counter offers appear in drawn mode.

## Build and test

The runtime subset is derived from [Art’s measured source](https://github.com/Lingsch/games/tree/7f2889cf2e15194747a6cebae916922d0451fc7d/wayfarer/art/studies/vale-odda). Keep the original HD file in interiors for fallback. The optional third value in an art bake job is the runtime manifest path. Named placements stay separate, other geometry joins and removable apples do not cast permanent baked shadows.

Use the existing artbake Python dependencies (numpy, scipy, embreex, Pillow), Node with @gltf-transform/core, extensions and functions 4.5.1 plus meshoptimizer, and Python Playwright with Chromium. From the repository root run

```sh
python wayfarer-dev/objects/build.py /path/to/wayfarer-art/wayfarer/art/studies/vale-odda
CHROMIUM=/path/to/chromium python wayfarer-dev/objects/test.py
```

The test advances game frames explicitly. It targets projected fruit positions with actual mouse events, uses keyboard interaction and tests walking with an apple, rotating it, rejected drops, counter and rug persistence, the exit warning, barter, reach, old pickup keys, save/reload, drawn mode and rejection of a draft manifest. The legacy fixture simulates the older taken-key layout. Set SCREENSHOT to a local PNG path for a view of the target.

## Little Hollin

The two [Art deliveries](https://github.com/Lingsch/games/tree/3095d2d3ebd10cc25535129e9b8cf7f4e052a7fc/wayfarer/art/studies) are vale-hollin-01 and vale-hollin-02. Only their game folders supply runtime assets. Layout values register the frontages, contact sheets, lamps and room cutaways. Keep the Widow’s Cottage unlit by new lamps.

With modelled art enabled, try Z and left drag on the three original table pickups in each of the six buildings. Aim at empty table space or the clear floor between the table and hearth. Release Z to cancel. Ordinary pickup rules apply to E. A red Steal prompt means the item belongs to someone else. Arranging it leaves the original owner and ID intact. Quest items, books and the remaining draft placements stay outside this movement pass.

The table uses its existing furniture mesh as the support, with a 15 cm inset. The floor uses the actual room surface height. Saved placements are validated against their own room. Tables use world.displayPositions under the original pickup key. Taking the item clears that entry and sets the existing world.taken key.

Run the shop regression above and then run this from the repository root.

```sh
CHROMIUM=/path/to/chromium python wayfarer-dev/objects/hollin.py
```

Set VIEWS to an existing directory for both camera views of each room. The test sets the Lamps quest to complete to exercise Pell’s purchase callbacks directly. It uses an isolated browser profile.

## Precision controls for furniture and containers

Hold **Z** in a modelled Little Hollin interior and point at a cupboard, chest, barrel, set of drawers, bed, chair or hearth. Press **E** for the usual game action. Both chairs can be targeted independently. Locks, inventory, ownership, sleep restrictions and seat occupancy still use the original actions. Far Hand extends container reach. It does not extend seating, sleep or cooking range.

In third person, holding Z temporarily hides the local player model while aiming in supported interiors. Release Z to restore the normal view. The camera stays in place. Other furniture, including school desks, still blocks the cursor. Change angle if the pointer cannot reach the target.

Except for the cottage chair below, these are fixed targets. Each range of triangles in the existing furniture mesh maps back to one action. If the geometry builder changes vertex order or starts indexing, update the range mapping and repeat the 48-target test in hollin.py. Opening storage uses the existing inventory interface. Doors and lids do not animate in this pass.

Run `node wayfarer-dev/objects/reach.mjs` to check physical reach and Far Hand separately from camera occlusion.

## Widow’s Cottage chair pilot

After purchasing the cottage, face the table from the entrance and aim at the left chair. Hold Z, then hold the left mouse button to lift it. Walk with WASD and turn the chair with the wheel in 30-degree steps. Aim at clear floor within 1.55 m. Green permits placement. Release the mouse to place the chair or release Z first to cancel. E still sits in the chair. Walk to stand.

The chair stays in this room. Leave the doorway and workshop spaces clear. An occupied chair cannot be moved. Only a settled pose is saved under `world.displayPositions['in_cotD/chair_left']`. The separate chair mesh replaces the original triangles, and the same seat and collider follow it. Drawn mode retains the moved chair. Older saves start at the original position.

Run hollin.py for the purchase, input, collision, save and seating tests. reach.mjs checks repeated collision grid moves and invalid save fallback.

## Pass 7 | Moving the dining set

Both chairs and the dining table can now move in the purchased Widow’s Cottage. Furniture elsewhere remains fixed. Hold Z and drag an exposed part of the tabletop. The wheel turns the table in 90-degree steps. Chairs still turn in 30-degree steps. Release the mouse over green floor space to place, or release Z first to cancel. Move a chair away first if it blocks the new footprint.

The original table frame stores the placement of each item on the tabletop. A turn or move transforms the view and pickup locations together. This includes the existing book and tag. Their original IDs and pickup rules remain intact. The necklace stays on the drawers. Items on the floor remain in room coordinates. A removed item stays removed.

The browser regression covers a rotated table, cancellation, both chair positions, a taken cup, targeting the apple after reload, and quest item locations. The reach test cycles through 100 table poses and checks bounds, collision, local coordinates, and floor independence.
