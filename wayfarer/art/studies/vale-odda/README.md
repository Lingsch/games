# Odda’s General Goods | Halwick

## December 15 | Interior retrofit, draft

This folder contains the generator, measured in_store.objects.json, open bin shapes in bins.proxies.json and a Blender 4.3.2 authoring export in shell.glb. Use the same revision of ../vale-inn for the shared forms. Based on [original art](https://github.com/Lingsch/games/tree/f7e2813b2f87ff00bd02b390c85593ded559fe03/wayfarer/art/studies/vale-odda) and [Build 16.14](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/places.js#L504-L512). Scope is the room only. Street art is unchanged.

Keep the production Odda.glb in place. The export here is a source for integration. Loading both would duplicate the room. No new commerce, theft, opening or inventory permissions are implied.

| Model | Triangles | Bytes | Primitives |
|---|---:|---:|---:|
| Existing game model | 17,388 | 291,360 | 1 |
| Original unbaked source | 17,388 | 937,604 | 127 |
| Separable unbaked source | 17,548 | 1,033,076 | 361 |

Primitives estimate draw calls for a single unbatched pass. Runtime calls for the draft have not been profiled. Bake fixed surfaces separately, share or instance repeated stock and verify HD shading against the current one-draw production model. Exclude loose objects from permanent contact shadows.

## Placement review

The 10 by 8 m room retains the original architecture, materials, cutaway orientation and 1.098 m counter. The 113 records cover 92 loose pieces, nine containers, eight fixtures and four furniture assemblies. Seven fixed architectural nodes remain outside the manifest. Changes include separate potted plants, drawer fronts with pulls, lamps, cloth, herb bundles, scales, parcels, and bottle necks with recessed openings under removable corks. Each fruit keeps its own leaf. Bin spacing and fruit positions changed slightly to clear adjacent rims and avoid intersecting stacks. Each bin has a base and four side proxies in local glTF metres. Never use the targeting bounds as a solid lid.

Use apple_07 and apple_08 as the first targeting pair. They share the f_apple catalog hint. Neither is the existing game apple. All 24 display fruits are proposed art placements pending stock policy. No pickup, price or clue is assigned to them by this study. The current game creates nine shelf items followed by four counter items. Replayed the placement functions with graphics stubbed and checked the 13 IDs and Odda ownership.

| Existing IDs | Catalog IDs in order |
|---|---|
| in_store_i0 through i2 | p_heal, p_mana, p_stam |
| in_store_i3 through i5 | torch, lockpick, f_cheese |
| in_store_i6 through i8 | x_candle, b_bestiary, p_night |
| in_store_i9 through i12 | f_bread, f_apple, lantern, sb_speech |

Keep in_store_i10 at (-0.17, 1.1, -1). The game supplies all 13 pickups, the bed, lockbox, three stock containers and sack. Keep them out of the shell. Counter and shelf references describe existing collision sites in places.js. The exit refers to c.exit. Gameplay must resolve those code references before enabling motion or replacing any collision.

## Reproduce and verify

Run from this folder with SCHEMA pointing to interactive-objects.schema.json on wayfarer-handoffs.

```sh
blender -b --python-exit-code 1 -P shop.py
python ../interactive-v1/validate.py --schema "$SCHEMA" in_store.objects.json
blender -b --python-exit-code 1 -P verify.py
```

Passed schema and relationship checks, clean reimport, 113 node transforms and bounds, fruit and rim intersection tests, open proxy access, individual loose-object isolation, six drawer translations, door rotation and simultaneous hide/move of the apple pair. These tests check geometric independence. Parent and support relationships are manifest data for integration.

Pending before ready status are both gameplay camera views, motion clearance and the door wall opening, final bake and shadow checks, dynamic support behavior, targeting, ownership, inventory, fallback and old-save tests. Verify the wall behind the closed leaf before enabling an actual swing. Keep the current exit trigger active.
