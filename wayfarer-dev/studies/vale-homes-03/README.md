# Halwick | Weaver and Wallside | Build 16.15

The source and the six runtime models share this commit on main. Run `bash build.sh` here with Blender 4.3.2, Python, NumPy and Pillow. Shared forms come from ../vale-inn. The build writes separate editable nodes to work/, regenerates four placement files here and bakes the contents of game/ for wayfarer/art/. Run `blender -b --python-exit-code 1 -P verify.py` for the clean import and `node test.mjs` for game logic and asset loading under Node 24. Validate all four JSON files with the interactive-v1 validator from wayfarer-art and the schema on wayfarer-handoffs.

## Runtime

The Blender bake uses fixed geometry for ambient occlusion, game color space and an emissive alpha channel. Each GLB uses one indexed primitive with quantized positions and normals. The optional street contact plane adds one draw per visible frontage. homes3.png uses tiles 0 and 1 at local Z 4.41 m. Removable detail is omitted at distance. The existing game supplies all furniture upgrades and their collision. The source placements remain drafts pending camera and Gameplay review. Production models are joined for display. Do not layer the separated copies over them.

| File | Triangles | Bytes |
|---|---:|---:|
| interiors/Weaver.glb | 20,252 | 775,344 |
| interiors/Wallside.glb | 14,704 | 542,664 |
| halwick/near/houseF.glb | 4,392 | 177,872 |
| halwick/far/houseF.glb | 612 | 24,236 |
| halwick/near/wallside.glb | 6,148 | 290,652 |
| halwick/far/wallside.glb | 796 | 30,144 |

## Placements and checks

- in_houseF.objects.json and houseF.exterior.objects.json cover 19 room and 9 street placements. Preserve tobin, lock 1, two breakables, in_houseF_c1 through c4 and in_houseF_i4 through i6 (cheese, cup and apple).
- in_wallside.objects.json and wallside.exterior.objects.json cover 10 room and 6 street placements. Ownership follows the house. Retain lock 3, ownWallside, d_wallside, home_wallside, home_wallside_d, in_wallside_i4 and in_wallside_i5. Keep wallsideAlch, wallsideRune and wallsideBox with home_wallside_box in homeRoom. The garden seat is scenery until Gameplay supplies a seat target.
- Both doors use the existing exit. Hearth, bed, chairs, table, storage and pickups remain game-owned. No additional loot, stations or permissions. Keep bracket lamps together with their glass. The front light and shadows toggle with the display.
- Passed Blender transform, bounds, hide/move and hinge isolation. Node loaded the actual Vale and rooms, checked both distance models with touch on and off, unobstructed central approaches, fallback switching, locked property metadata, unowned baseline and all eight furnishing combinations including visibility, target and collision flags. Network and texture loading are stubbed for local files. Rendered camera checks, full purchase and old save walkthroughs remain pending.
