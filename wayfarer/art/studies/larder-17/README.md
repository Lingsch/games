# Art 17 · The larder, hand tools and lights

Follows [Art 16](../gear-hd-16/README.md). Rod asked to keep going on December 21, 2026. Live in Build 16.32.

![Larder and tools](Larder.jpg)

46 models, 1.99 MB packed as `wayfarer/art/gear/larder.bin` (about 1.2 MB as sent): 38 foods and drinks named by item ID, a pear and an orange for Odda's crates, hoe, broom, torch, lantern, fishing rod, and the Wick-Lamp.

- `larder.py` and `pantry.py` build on the kit in `../gear-hd-16`: put them in that folder, then `python3 build.py larder l1.json NAME...`, `python3 build.py pantry l2.json NAME...` and `python3 packbin.py l1,l2 larder.bin`. `Larder-17.blend` holds every model as editable parts.
- `places.js itemMesh` uses a model whenever one is named after the item. New foods need only a model with the item's ID.
- The shop's old pears and oranges are baked into Odda.glb. `objects.js dressCrates` folds those triangles flat (the buffer keeps its length for the fixtures that share it) and stands the new fruit in the same 16 places. They remain display only.
- `chars.js holdLight` keeps lanterns hanging and torches upright however the arm is bent.

The same build put in the Art 14 axe, mace and hammer swings and the Art 15 Gilt Shield-Bearer.

Open: speed on a physical phone; a visual review of the swings and the shield-bearer in a real fight. A Proper Feast is the heaviest model, at 19,100 triangles.
