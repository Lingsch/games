# Wayfarer • Quetzal folk 03

Kiri wears the Itzala sun collar. Vesper wears the Moon Temple crescent mantle. These are proposed costume designs. Both characters can wear either outfit. In a two-name GLB the first name supplies the character and the second supplies the outfit.

## Editing the models

The Blender file opens on Kiri. Switch both viewport and render visibility between the Kiri and Vesper collections. They use one armature. For a mixed preset, enable both collections and keep one object per joint. Take the pelvis, spine, mantle, upper arms, legs, shins and feet from the outfit. Keep the remaining parts with the wearer. The JSON maps joint names to the corresponding GLB mesh nodes for each preset.

The 15 core joints retain the Courier naming convention. Eyes, crest and three tail joints bring the count to 21. Leave space behind the hips for both streamers and above the brow for the raised crest. Colors use painted vertices. The Itzala outfit yields 10,604 triangles and the Moon Temple outfit 11,136. The four files are standalone alternatives.

## Motion

In the Blender Action Editor, start at frame 0 and set the end to the number below. The last frame matches the first. Motion is in place at 24 fps.

| Action | End frame | Review |
| --- | ---: | --- |
| Idle | 72 | Blink and crest drift |
| CrestFan | 36 | Alert turn and crest lift |
| Walk | 24 | Forward head bob and delayed tail sweep |
| Run | 16 | Lifted streamers and high steps |
| Wave | 48 | Raised feathered forearm |

The video shows CrestFan, Walk, Run and Wave. All four exports reopened with matching joint names and order, five actions and matching endpoint poses. In-game clearance, mobile performance and customization integration remain unverified. No game or repository changes.

Next study • Grael of Cragholm. Compare a broad stone body against the human courier at equal camera scale before adapting the proportions for Troll kin.
