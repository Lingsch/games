# Art 18: weapons, armour, goods, spells, creatures, places and the country (Builds 16.33 to 16.40)

Blender sources for everything made on the night of 21 December 2026. All of it is built by script with Blender's Python
(`pip install bpy`), painted per corner (no textures) and squeezed for the game. Nothing comes from outside.

The scripts expect to live in `/home/claude/hd` with the game in `/home/claude/games`; change those two paths at the top of the
scripts if they live elsewhere.

## The kit
- `kit.py` (meshes, lofts, lathes, tubes, bevels, paint, baked shade), `parts.py`, `named.py`, `sample.py`: from the earlier passes.
- `forge.py`: painted parts for weapons. `suit.py`, `suitx.py`, `arms.py`, `asm.py`: parts for clothing and bodies.
- `soft.py`: smooth animal bodies (distance field, marching cubes, marks cut cleanly, two-bone weights).
- `p_kit.py`, `p_dun.py`: parts for furniture, stone and dungeon pieces.
- Paint zones: 0 and 1 take the game's tints, 252 painted and stirs in the wind, 253 always shines in its own colour,
  254 shines by night, 255 painted.

## What makes what
| Sources | Build | Pack | In the game |
|---|---|---|---|
| `w_sword dagger axe mace hammer spear staff bow shield` | `runw.sh MODULE` | `packx.py` | `art/gear/x`, `js/gearlist.js` |
| `a_*` (robes, cloaks, light, medium, heavy, helms, hats, limbs) | `runw.sh MODULE` | `packs.py` | `art/armor`, `js/suitlist.js` |
| `w_potion herb mat quest tool book jewel` | `runi.sh MODULE` | `packg.py` | `art/gear/g`, `js/goodslist.js` |
| `w_fx` | `runw.sh w_fx` | `packfx.py` | `art/fx/pieces.bin` |
| `b_quads b_others b_far` | `beasts.sh MODULE` | `packbeast.py` | `art/beasts/NAME.bin` |
| `f_foe` (the dead, machines, straw man) | `build.py f_foe` | `packfoe.py` | `art/beasts/foes.bin` |
| `p_furn p_out p_street p_birds`, the field pieces of `p_wild` | `buildp.py MODULE` | `packprops.py` | `art/props/props.bin` |
| `p_dun p_delve` (underground) | same | same | `art/props/deep.bin` |
| `p_far2 p_far3` (Far Lands plants, finds, ravages, Makers' Ground) | same | same | `art/props/far.bin` |
| `p_far` houses, `p_civic` landmarks | same | same | `art/props/land_ZONE.bin` |
| `p_town` landmarks of the home towns | same | same | `art/props/town_KEY.bin` |
| `p_wild` (trees, rocks, plants, plants to pick, ore) | same | same | `art/props/wild.bin` |

`buildp.py MODULE [names]` with names rebuilds only those. `psheet2.py OUT.png W H COLS '{"p":0.1,"a":0.5}' module:name …` draws a sheet.

- `motion/`: the added swings, reactions and bow release (`motion.py` is the kit).
- `bench/`: pages and scripts that load the game's own modules to look at outfits, spells, gaits and item pictures
  (`lab.py SCRIPT.js OUT.png`; `mkicons.py` draws the item pictures; `measure.mjs` measures the sixteen peoples' bodies).
- `sheets/`: pictures of all of it.
