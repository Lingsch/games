# Vale landmarks | Six sites

Art source and integration notes for the last six sites on the Vale checklist. Use the commit containing this study as the source revision. Based on art 1105dcd, main b73483a and gameplay 34fb895. Keep Gameplay in charge of release.

## Integration

Copy the contents of game/ under wayfarer/art/. The four interiors replace only roomBase. All six outdoor assets are additive detail at two distances. Keep the current b/ and d/ shells and procedural outdoor landmarks.

* Use layout.json buildings entries for the interiors map in art.js (prefix each key with in_). In places.js include these keys in the roomBase split alongside the other modeled homes. Leave hollin false for all four. Retain the rest of the interior builder and all runtime furniture.
* In marketfronts.js use the tile, fronts and lamp arrays, sheet landmarks/wayside.png and folder landmarks/. Use strength 0.47 for the three pairs of lights. The tower orreries use emissive cores only. Follow the parent building for LOD, visibility, damage, contact sheet and collision. Register the two low pier boxes per front only while visible.
* In setupVale add one independent art slot per layout.flats key. Use flat(key) at x,y,z with zero yaw, landmarks/near/KEY.glb and landmarks/far/KEY.glb, skip during ruin, no base hiding and no new collision. Each game mesh is local to its flat. The corresponding v1 records use absolute Vale cell coordinates. Do not apply flat translation twice.
* See test.mjs for the expected slot names. Test in a disposable checkout under wayfarer-dev/studies/check/ after registration with Node 24. Run node wayfarer-dev/studies/check/test.mjs from the game root. It reads local GLBs and stubs texture uploads.

## Gameplay inventory

| Site | Keep |
| --- | --- |
| granny | Owner granny, d_granny unlocked. Preserve bed, cooking, alchemy, five containers including Herb Cupboard, two pots and seats, in_granny_i4 through i6 plus i13 sb_alchemy and i14 p_charm. Flowers are dried decorations. |
| wickhut | Owner wick, d_wickhut lock 1. Keep bed, cooking, four containers, two pots, seats and in_wickhut_i4 through i6. Carved panels are samples. |
| fisher | Owner aldous, d_fisher lock 1. Same house inventory pattern with in_fisher_i4 through i6. Preserve the outdoor barrel and dock. |
| tower | Owner corwin, d_tower unlocked. Preserve four shelves, hearth, bed, alchemy and rune stations, Sock Drawer, lock 4 chest and in_tower_i4 through i7 including both socks. |
| graveyard | Footings under grave0 through grave19 and a surround at the Old Crypt. Keep d_crypt lock 2, k_crypt, catacombs, wicklamp1 through 3, yew, yewdig, gyb0 through 8 and all quest spawns. The two crypt lanterns are uncounted. |
| shrine | Retain altar, four statues, lamp and shrine use point at flat z + 0.9. New inlay and standards are decorative. |

## Interactive Object Standards v1

Run bash build.sh here with Blender 4.3.2, Python, NumPy, Pillow and the adjacent vale-inn library. work/ regenerates independent source nodes. The 10 draft manifests describe 56 placements, including the four existing exits. Run python ../interactive-v1/validate.py --schema PATH_TO_SCHEMA *.objects.json with the handoff schema. verify.py reimports the source, checks bounds and pivots, and isolates each placement. Fixed geometry alone casts baked occlusion. The game files are joined visual models. Before enabling new interactions, split the corresponding nodes out of the visual batch and bind the source once. Confirm public ownership for exterior fixtures, door bindings and state changes with Gameplay.

Headless checks cover room loading and fallback, stock, owner and lock checks, outdoor near and far transitions, building approaches with touch mode on and off, the crypt lock, grave count and dig point. Samples 4.25 and 4.375 m from the tower center are inside the existing collision margin with art both off and on. Test rendered camera clearance, lighting, damage, saves, shrine use and the full grave quest in play before release. Legacy Halwick and Saltmarrow interactive retrofits remain separate.
