# Halwick homes | Tallow, Holloway and Marsh

The first three home upgrades retain the architecture, entries and original room furniture. Each home has an 8 by 7 metre interior and two levels of street detail. The blue garden boxes at Tallow House frame a cat and candles. Holloway’s Rooms has a games table and a matching score board. Marsh House has a model boat, river reeds and shelves for ledgers. Room ownership, locks and existing pickups are supplied by the game.

## Production files

Each model is a single draw. Street geometry attaches to the existing building transform. Local +Z faces the street in game coordinates. The home contact sheet uses its first three tiles in Tallow, Holloway, Marsh order with local Z centers of 5.27, 3.89 and 4.07 metres. Preserve that order in jobs.json. Place the contents of game/ under wayfarer/art/.

| Asset | Triangles | Bytes |
|---|---:|---:|
| halwick/far/houseB.glb | 1,092 | 19,944 |
| halwick/far/houseB2.glb | 1,044 | 18,596 |
| halwick/far/houseC.glb | 794 | 15,752 |
| halwick/near/houseB.glb | 2,958 | 53,188 |
| halwick/near/houseB2.glb | 2,104 | 35,496 |
| halwick/near/houseC.glb | 1,450 | 26,328 |
| interiors/Holloway.glb | 15,332 | 245,216 |
| interiors/Marsh.glb | 14,814 | 238,236 |
| interiors/Tallow.glb | 15,341 | 244,368 |

## Rebuild

Set GAME to an absolute path to a main checkout with the artbake dependencies. From this folder run `bash bake.sh` with Blender 4.3.2. The generator uses shared materials and geometry from the adjacent vale-inn folder. Keep the generated full-size intermediate files out of the game release.
