# Art 18: the armoury (Builds 16.33 and 16.34)

Blender sources for the weapons, shields, armour and clothing made on the night of 21 December 2026.
Everything is built by script with Blender's Python (`pip install bpy`), painted per corner and packed for the game.

- `kit.py`, `parts.py`, `named.py`, `sample.py`: the modelling kit from the earlier passes.
- `forge.py`: shared painted parts (blades, grips, crystals, leaves, feathers, gears, chain).
- `w_*.py`: 191 weapons and shields, one function each. The function's model name is the game's item ID.
- `runw.sh MODULE [names]` builds a module; `packx.py w_*.json` writes `wayfarer/art/gear/x` and `js/gearlist.js`.
- `sheets/`: a picture of every design.
