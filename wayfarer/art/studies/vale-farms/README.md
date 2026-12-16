# Vale farms and Haskett’s Mill | Art delivery

This study covers four farmhouses, four non-enterable barns and one mill. It was tested in a disposable checkout of [Gameplay 34fb895](https://github.com/Lingsch/games/commit/34fb895edb988ef2b6926c432c2a58052f194a6f). Gameplay owns integration and release. Copy game/ into wayfarer/art/ on the integration branch. No edits to the public game are included.

| Site | Owner | Visual cues | Room / outside / barn placements |
|---|---|---|---|
| farmN, Hartley Farm | hartley | Turnip roundel, root sorting tables, lidded preserve jars | 25 / 19 / 3 |
| farmW, Shrine Road Farm | barrow | Single wheat ear, loft hood, grain measures and wheat fan | 15 / 10 / 3 |
| farmW2, Upper Farm | ysolde | Paired ears, twin loft vents, drying samples and a ridge quilt | 12 / 10 / 3 |
| farmS, South Pasture | colm | Bell crest, hanging bells, wool skeins and a flock panel | 17 / 10 / 3 |
| mill, Haskett’s Mill | haskett | Spare dressing stone, gear patterns, bread peels and a wheel crest | 9 / 7 / none |

## Integration checklist

Use layout.json for exact file names, building-relative transforms and collision rectangles. Each tile entry is the index and local Z center. Preserve case in the existing game IDs. No replacement of the existing home or mill building shells is required outdoors.

1. In places.js include the five keys in the roomBase split before generating furniture. Preserve the existing bed, hearth, chairs, four containers, three pickups and two breakables per farmhouse. Do not assign the Hollin-specific interaction switch to these rooms without Gameplay review. In art.js register the room arrays under the corresponding in_ keys. The houses are 8 by 7 m. The mill is 9 by 8 m and has its own cutaway thresholds.
2. In marketfronts.js give these five sites their own lookup. Use farms/near/<key>.glb, farms/far/<key>.glb and farms/fields.png. The 4 by 4 sheet uses tiles 0 through 4 on a 13 by 6 m plane. Wrap each lamp XYZ in a single-entry array at strength 0.47. Each fronts row gives left, right, back, front in metres. Use the parent’s yaw, light and collision toggles. Disable the whole display on fallback, burning or ruin. Keep existing sheets intact.
3. Each barn replaces the existing log barn at flat(key) + (-8, -0.1, 9), yaw +π/2. In farm() draw that original house in its own GB at local zero, move its mesh to this transform and keep it as fallback. Remove the old emission into cell.gb to prevent double drawing. Leave the original world-aligned obstacle at half-width 3.3 and half-depth 3.8. Register one two-distance art slot per barn using farms/near/<key>_barn.glb and farms/far/<key>_barn.glb. Use the actual barn position for distance. Only hide the fallback when a replacement is visible. The panels are independently authored for sliding later. They stay closed with no new portals.
4. Retain the mill’s existing wheelSlot, live axle, stone, five indoor sacks, bed, trapdoor and floor pickups in_mill_i6 and in_mill_i7. Keep the outdoor sacks and Haskett’s existing position. The yard stone is a spare. Never attach it to the axle. Preserve the millrace destination, loaf and wheel quests.
5. Keep existing field crops, hay, fences, scarecrows, containers, livestock and piglet on their own game records. The display roots and sheaves are proposed decorations. They do not add harvests or change quest counts. The 14 manifests are drafts pending final camera, motion clearance, ownership and interaction review. Use independent source exports and remove joined copies before enabling object actions.

## Rebuild and test

From this folder run bash build.sh with Blender 4.3.2, Python, NumPy and Pillow. Dependencies include ../vale-inn/room.py and forms.py. The generator writes work/ for independent near and room exports and game/ for game-ready single-primitive models. Dynamic objects are excluded from the fixed occlusion bake. Omit loose details at distance. The 14 manifests cover one per room plus one per building exterior including the barns. The exported coordinates are Y up, with +Z facing the street.

Validate *.objects.json with ../interactive-v1/validate.py and the canonical interactive-objects.schema.json on wayfarer-handoffs. Run test.mjs from wayfarer-dev/studies/check/ after registering the art in a disposable game checkout using Node 24. Test textures are stubbed and geometry is loaded from local files. The test limits model requests to this batch, the original building models and the wheel.

Passed clean Blender reimport, independently moved or hidden nodes, pivot isolation and measured bounds. Headless tests checked all rooms and doors, existing stock, five clear central approaches, both LODs with touch on and off, automatic fallback, barn alignment, trapdoor and wheel rotation. Rendered views, physical phones, actual harvesting, NPC schedules, old saves and full quest playthroughs remain for Gameplay. Each visible GLB uses one indexed primitive. Each active frontage also uses one contact plane. Draw timings have not been profiled.

| File | Triangles | Bytes |
|---|---:|---:|
| farms/far/farmN.glb | 400 | 16,820 |
| farms/far/farmN_barn.glb | 994 | 40,068 |
| farms/far/farmS.glb | 432 | 17,780 |
| farms/far/farmS_barn.glb | 990 | 39,116 |
| farms/far/farmW.glb | 400 | 16,820 |
| farms/far/farmW2.glb | 432 | 18,452 |
| farms/far/farmW2_barn.glb | 1,106 | 45,604 |
| farms/far/farmW_barn.glb | 1,042 | 42,180 |
| farms/far/mill.glb | 364 | 15,448 |
| farms/near/farmN.glb | 2,384 | 116,604 |
| farms/near/farmN_barn.glb | 4,974 | 192,980 |
| farms/near/farmS.glb | 2,720 | 120,476 |
| farms/near/farmS_barn.glb | 4,982 | 192,484 |
| farms/near/farmW.glb | 5,604 | 261,532 |
| farms/near/farmW2.glb | 5,636 | 263,228 |
| farms/near/farmW2_barn.glb | 5,086 | 197,748 |
| farms/near/farmW_barn.glb | 5,138 | 199,788 |
| farms/near/mill.glb | 1,768 | 77,420 |
| interiors/Hartley.glb | 15,248 | 574,376 |
| interiors/Haskett.glb | 12,880 | 478,504 |
| interiors/Pasture.glb | 17,600 | 684,104 |
| interiors/ShrineRoad.glb | 18,004 | 706,336 |
| interiors/Upper.glb | 18,560 | 738,216 |
| farms/fields.png | | 16,127 |
