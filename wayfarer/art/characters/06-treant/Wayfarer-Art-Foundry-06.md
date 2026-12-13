# Wayfarer • Treant folk 06

Rowan has ridged dark bark and a root beard. Birch has pale bark and horizontal markings. Spring adds pink blossoms and fresh leaves. Autumn brings berries, red mushrooms and amber leaves. The green waist leaves stay on both characters year round.

## Editing the models

The Blender file opens on Rowan in spring. In the Outliner, toggle both the eye and camera icons for individual meshes. Keep one mesh per joint. The Rowan and Birch collections share one armature. Switch the four meshes named mantle, canopy, sprayL and sprayR to change seasons. Leave boughL and boughR with the wearer so the branches match the trunk. Use the JSON to look up the mesh names for each preset. The GLBs are complete alternatives with painted vertex colors.

## Motion

Use the Action Editor to pick a clip. Set playback from frame zero to the last frame below at 24 fps. The first and last poses match. Movement stays in place.

| Clip | Last frame | Detail |
| --- | ---: | --- |
| Idle | 72 | Blink and shifting leaves |
| Walk | 40 | High root lift and delayed branch sway |
| Run | 24 | Forward lean and shorter arm recovery |
| Wave | 48 | Wrist turn beside the crown |
| Sunreach | 72 | Arms open, eyes close and the crown spreads |

## Model checks

| Character and season | HD triangles | Lite triangles |
| --- | ---: | ---: |
| Rowan spring | 14,784 | 6,694 |
| Rowan autumn | 14,336 | 6,614 |
| Birch spring | 15,312 | 6,862 |
| Birch autumn | 14,864 | 6,782 |

All eight GLBs reopened with 22 joints, five clips, matching endpoint poses, expected mesh names and vertex colors. In the HD source, the hands and forearms cleared the branches and crown at every keyed frame. The elevated comparison uses imported models in a studio scene. Review lighting, terrain contact, headgear clearance and mobile performance in the game before integration. No game files changed.

Six of 16 planned peoples now have initial studies. Next is Varr. Start with contrasting horn profiles and check ear movement and helmet clearance.
