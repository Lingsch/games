# Art 16 · HD food, weapons and shields

Rod's request, December 21, 2026: raise the quality of the recent models (Art 12–13), give the named weapons their own designs, and upgrade the axe, mace, hammer, bow, staff and shields. He approved a sample of three (apple, stew, sword) before the set was built. Live in Build 16.31.

![Foods](Foods.jpg)
![Weapons and shields](Weapons-and-shields.jpg)
![Named gear](Named-gear.jpg)

**41 models, 154,784 triangles, 2.57 MB** in one packed file, `wayfarer/art/gear/gear.bin` (about 1.5 MB as sent by GitHub Pages).

- 9 foods: apple, bread, bun, cheese, turnip, jam, stew, chowder, beans.
- 10 weapons and tools: sword, dagger, spear, shovel, pick, axe, mace, hammer, bow, staff.
- 5 shields: round, buckler, kite, Watch, tower.
- 17 named pieces, chosen by `look.art` in data.js. Tidebreaker and the Humming Hammer are the approved Batch 03 HD props.

## Files
- `Gear-HD-16.blend`: every model as an editable group of parts, painted in the `Color` attribute. Metal zones are shown in each item's own colours.
- `kit.py` (modelling kit), `parts.py`, `sample.py`, `foods.py`, `arms.py`, `named.py`: the Blender 5.3.1 Python that builds the models. `python3 build.py MODULE OUT.json NAME...` builds, `packbin.py` packs `foods.json`, `arms.json` and `named.json` into `gear.bin`, `make_blend.py` writes the .blend. `named.py` reads the 03-hd GLBs from an art-branch checkout at `/home/claude/art`.

## How the game uses them
- `js/gearart.js` fetches the file at start-up. Until it arrives, or if it fails, the earlier simple shapes are used.
- Every vertex has a zone: 0 metal (or shield face), 1 grip (or shield rim), 2 trim, 3 stone. These take the item's `col`, `col2`, `trim` and `orb`. 255 keeps its painted colour. Rusty gear gets patches of rust.
- Origins, grip and length follow the earlier shapes: grip at the origin, head along +Y, axe edge toward +X, bow limbs along Z with the string at y = .166.
- Shelf apples keep their nodes, IDs, owners and pivots. They are scaled evenly to stay inside the old bounds.

## Open
- Frame rate on a physical phone has not been measured. Weapons are about 1,400 to 5,900 triangles each.
- The other produce in Odda's crates, hoe, broom, torch, lantern and fishing rod still use the older shapes.
