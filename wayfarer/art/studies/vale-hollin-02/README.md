# Little Hollin 02 | Fenner, Lowe and the Widow’s Cottage

Art delivery for Gameplay. This revision contains both Little Hollin batches. The [first batch](../vale-hollin-01/README.md) covers the Mayor’s House, school and Reed Cottage. The two game/ folders can be overlaid on wayfarer/art/ without replacing each other's files. Leave the Halwick sheets intact.

Fenner’s sunflowers repeat on the pressed flower panel and mantel. The lids lift off the six jars. Lowe’s wheel and timber stand match the wheel inlay and sample racks inside. At the Widow’s Cottage the same two birds appear on the gate stones and over the hearth. The shutter repair, muted glass and absence of a new lamp preserve the empty-house appearance. No new quest clues, dialogue or duplicate pickups.

## Integration

Test baseline uses [16.15](https://github.com/Lingsch/games/commit/b73483a5cc1210e8ac1514c92c03c48b0c1536c0) with art.js and objects.js from [Gameplay 3b92e84](https://github.com/Lingsch/games/commit/3b92e841ff80d867d9c62679f47d3d9a7e486230). Port only the exports and registrations into the latest game. The source and tests stay in this study.

| Key | Owner | Lock | Room | Street | Details to preserve |
|---|---|---:|---:|---:|---|
| cotB | ada | 1 | 21 | 9 | Bread, cup, plate |
| cotC | jory | 1 | 21 | 8 | Cheese, cup, apple |
| cotD | nobody initially | 2 | 5 | 8 | Cheese, cup, apple and the three original quest-room items |

1. Register the keys in the places.js roomBase split before furniture. Prefix each key with in_ in art.js and use the corresponding room array in layout.json. The three interiors occupy 8 by 7 metres. Keep loadRoom, syncDisplay and the drawn fallback. Do not register the draft manifests as live pickup sources.
2. Register fronts and lamps in marketfronts.js using the building transforms and layout.json. Each rectangle is [left, right, back, front]. Lamp entries are XYZ in metres. Wrap each non-null lamp in a single-element array, with strength 0.48. Omit cotD from the lamp table. No new lamp or flame should compete with the quest lantern.
3. Load hollin/near/<key>.glb and hollin/far/<key>.glb. Use hollin/cottages.png for these three keys. Keep hollin/green.png for the first three. Tile numbers and local Z centers in layout.json follow the existing 13 by 6 metre plane. Activate the footprints, light and contact plane with the parent and remove them on fallback.
4. Keep the two breakables, four containers, bed, hearth, chairs and exit per room. Keep in_<key>_i4 through i6 and in_<key>_c1 through c4. The necklace, book and tag use in_cotD_i11, in_cotD_i12 and in_cotD_i13 respectively. Preserve ownCottage, d_cotD, cotAlch and cotRune. Game code supplies the upgrade geometry. Neither workbench is baked into the art.

## Checks and rebuild

Run bash build.sh with Blender 4.3.2, Python, NumPy and Pillow. The generator uses ../vale-inn/room.py and forms.py. work/ receives the editable separate exports. game/ receives the joined display models. From this directory run blender -b --python-exit-code 1 -P verify.py and run ../interactive-v1/validate.py with --schema pointing to the handoff interactive-objects.schema.json and all six *.objects.json files. The room files use in_<key>.objects.json and street files use <key>.exterior.objects.json.

Passed schema, reference checks, clean reimport, measured bounds, isolated movement and door pivot checks. Run test.mjs under Node 24 from wayfarer-dev/studies/check in a disposable checkout after the registrations above. It stubs texture decoding and loads local files. All three rooms, touch and desktop distance switches, collision approaches, lamp states, fallback, stock and exit checks passed. Fresh room construction passed the unowned baseline and all four owned furnishing combinations including repeat synchronization. The test sets flags directly. It does not exercise the purchase conversation, long-running saves or rendered cameras.

Keep all six manifests in draft pending final binding, camera and lighting checks. Use the separate nodes for future interactions. Remove joined copies before exposing dynamic versions. Loose items are excluded from static occlusion and far displays. Each model has one indexed primitive, plus a separate contact plane per active street display. The shared sheet is 9,220 bytes.

| Asset | Triangles | Bytes |
|---|---:|---:|
| interiors/Fenner.glb | 19,348 | 712,512 |
| interiors/Lowe.glb | 14,848 | 547,336 |
| interiors/Widow.glb | 13,568 | 503,016 |
| hollin/near/cotB.glb | 4,252 | 144,196 |
| hollin/far/cotB.glb | 436 | 18,188 |
| hollin/near/cotC.glb | 776 | 33,480 |
| hollin/far/cotC.glb | 440 | 19,236 |
| hollin/near/cotD.glb | 584 | 25,992 |
| hollin/far/cotD.glb | 488 | 20,804 |
