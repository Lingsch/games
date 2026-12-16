# Little Hollin | The village green

First three sites of six in the original buildHollin list. This art package targets [16.15](https://github.com/Lingsch/games/commit/b73483a5cc1210e8ac1514c92c03c48b0c1536c0). Gameplay owns integration and release. No game code or new inventory is included.

Pell’s six-house relief echoes the well and cottages. A meeting bench faces the noticeboard across the entrance. The Old Schoolhouse pairs a counting frame with a compass rose. Moon phases and fraction tiles sit away from the existing chalkboard. Dried herbs and woven skeps mark Reed Cottage. Keep the green, well, waystone and the existing cottage plots intact.

## Integration map

Copy the contents of game/ under wayfarer/art/ on the integration branch. Use layout.json for the exact room and frontage parameters. The layouts are relative to each building before translation and yaw. Street +Z faces out. Read the actual townplans.js transform for cotA.

| Site | Interior | Room placements | Front placements | Owner | Lock |
|---|---|---:|---:|---|---:|
| mayor | Pell.glb | 21 | 6 | pell | 0 |
| school | School.glb | 12 | 35 | gubbins | 0 |
| cotA | Reed.glb | 19 | 9 | tam | 1 |

1. Register the three keys in the roomBase split in places.js before adding the furniture. In art.js use the layout room arrays keyed by in_mayor, in_school and in_cotA. The school spans 9 × 7 metres. The other rooms span 8 × 7.
2. For these keys only, point marketfronts.js to hollin/near/<key>.glb and hollin/far/<key>.glb and the texture to hollin/green.png. Change all three paths together. Preserve Halwick paths and sheet indices. Tile entries give index and local Z for the existing 13 × 6 plane. The first three tiles occupy the first row of a 4 × 4 atlas.
3. Each fronts row is [left, right, back, front]. Use the existing low obstacle and light toggles. Wrap each lamp XYZ in a single-entry array. Test strength 0.48. Hide both footprints, light and contact sheet when the underlying facade is hidden.
4. Keep all existing pickups, two breakables, four containers, chairs, bed, hearth and exit in each room. Pickup IDs use in_<key>_i4 through i6 for bread, cup and plate. Containers use in_<key>_c1 through c4. Preserve the four desks, board and in_school_i11 (b_peoples). Do not duplicate l_pell, create readable clues from the notice strokes or change the charm, loaf or cottage quests.

## Source and v1 checks

Run bash build.sh with Blender 4.3.2, Python, Pillow and NumPy. Use the adjacent vale-inn forms and room library at this revision. The generator writes individually addressable source exports into work/ and joined models into game/. Run blender -b --python-exit-code 1 -P verify.py after generation. Run ../interactive-v1/validate.py with --schema pointing to interactive-objects.schema.json on wayfarer-handoffs and pass all six *.objects.json files.

The six drafts follow the in_<key>.objects.json and <key>.exterior.objects.json naming conventions. All 102 placements passed schema and relationship checks, clean source reimport, local bounds, positions and independent movement or hiding. Fixed assemblies cast ambient shading. Loose details are excluded from permanent shadows and omitted at distance. Gameplay must replace joined representations before enabling individual actions. The 32 beads have individual slide origins and limits. Constrain their travel by neighbor positions. Bench seating, board text and harvesting are unbound. The current exit trigger stays active.

A disposable 16.15 checkout with the layout above passed node test.mjs from wayfarer-dev/studies/check/ under Node 24. The test loads files locally and stubs texture decoding. Three room loads, fallback switches, near and far swaps, desktop and touch settings, stock and clear central approaches passed. Test the final cameras, lighting, purchase and save behavior in the integrated game. The first check used Halwick paths and failed. Both Hollin model paths were corrected for the passing run.

| Runtime model | Triangles | Bytes |
|---|---:|---:|
| interiors/Pell.glb | 14,716 | 544,464 |
| interiors/School.glb | 14,848 | 544,296 |
| interiors/Reed.glb | 15,976 | 603,320 |
| hollin/near/mayor.glb | 1,084 | 41,088 |
| hollin/far/mayor.glb | 688 | 27,192 |
| hollin/near/school.glb | 2,884 | 127,764 |
| hollin/far/school.glb | 1,092 | 40,048 |
| hollin/near/cotA.glb | 5,040 | 207,616 |
| hollin/far/cotA.glb | 416 | 17,396 |

Each model uses one indexed primitive. Budget one draw per model plus a contact plane per visible frontage. The shared contact sheet is 9,874 bytes. No device frame times were measured.
