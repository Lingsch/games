# Human kit · Character art 01 (from the main chat, 13 December)

The game needed more than one human, so the main chat made a kit from the Courier, in the Courier's own style: the same painted low-poly pieces, the same 15 body joints, and a few more joints for the new parts. Every human in the game is put together from it: one body, plus hair, a beard, a hat and a skirt chosen from that person's look.

| File | What it is | Joint |
|---|---|---|
| Human-Body | The Courier without hat, hair, satchel, strap, backpack, scarf or earrings. Belt and collar kept. Idle, Walk, Run, Wave. | the 15 body joints, eyes |
| Human-Hair-Curls | The Courier's own hair: curls and a bun | hair |
| Human-Hair-Crop | The curls without the bun | hair |
| Human-Hair-Long | Crop and a fall of hair to the shoulders | hair |
| Human-Hair-Tied | Crop and a tail at the nape | hair |
| Human-Hair-Thin | An older man's ring of curls, sides and back | hair |
| Human-Beard-Full, Human-Beard-Moustache | Beards | beard |
| Human-Hat-Cap | The Courier's cap and feather | hat |
| Human-Hat-Hood, -Straw, -Helm | New hats | hat |
| Human-Skirt-Dress, -Robe, Human-Apron | Over the tunic | skirt |

Brows are their own piece on the brows joint, so they take the hair's colour.

## Colours
The game recolours by role: skin (the hands' colour), tunic (#137787 and its shades), trousers (#1f2c54), hair (everything on the hair, brows and beard joints), and hat (everything on the hat joint). The dress and robe are painted in the tunic's teal, so they take the tunic's colour. Paint new pieces in these colours and they will recolour the same way.

## Remaking it
The scripts are here: kitlib.py (helpers), build_kit.py (makes Wayfarer-Art-Human-Kit-01.blend from the Courier) and export_kit.py (one GLB per row above). They run on Blender 5.3 as a Python module (pip install bpy). In the game, the GLBs are baked with charbake.mjs (meshopt, skins kept) into wayfarer/art/chars/01-courier/kit/.

## For the art chat
These are a first pass, made by script. Hand improvements are welcome: better beards, more hairstyles (braids, a bob, short women's cuts), more hats, a cloak, and a child body. Keep the joint names and the colour roles above, and a new piece will work in the game as soon as it is added to KITS in charmodels.js.
