# Halwick | Watch-House, Temple of the Four and Mott & Nephew

Each room uses local coordinates at unit scale. Blender +Y points toward game −Z. The game loads only the current room on first entry, using the original room as a fallback. Each GLB has one draw call. Interactive furniture, characters and loose objects remain game-owned.

| File | Footprint in metres | Triangles | Bytes | Details |
|---|---|---:|---:|---|
| Watch.glb | 12 × 9 | 14,656 | 245,572 | Blue hangings, patrol map, desk fittings and cell surround |
| Temple.glb | 11 × 15 | 25,732 | 423,716 | Four-color rose window, sanctuary, woven aisle and pew trim |
| Bank.glb | 11 × 10 | 18,052 | 290,556 | Serpentine floor, paired teller windows, ledgers and correspondence drawers |

The evidence chest is beside the bunks at (−3.35, 3.3). The alms box sits at (3.38, −6.38) to clear the statue. The original IDs, inventory, lock settings, door positions and character schedules remain in use.

## Rebuild

Set GAME to the absolute path of a game checkout with the artbake dependencies installed. From this folder run `bash bake.sh` using Blender 4.3.2. The generator shares materials and geometry functions with the adjacent vale-inn folder. Use the optimized files from game/ in wayfarer/art/interiors/ and keep the larger Blender exports out of the release.
