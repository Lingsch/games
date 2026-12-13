# Wayfarer | Touch magic 02

The full reel runs 44 seconds at 24 fps. Each shot occupies 48 frames in the order of the Build 16.2 spell list. In the Touch-22 Blender scene, jump between named markers to review a spell. The audio is packed in the scene. Each numbered collection holds the corresponding editable effect meshes. The Actors file isolates the six motion pairs. The movie adds titles, glow and slight camera movement. The FLAC contains the standalone soundtrack.

## Motion pairs

| Clip | Gather frame | Contact frame | Movement |
| --- | ---: | ---: | --- |
| Flick | 4 | 11 | Quick transfer and flinch |
| Clasp | 6 | 15 | Sustained hand glow and restrained recoil |
| Siphon | 7 | 17 | Energy draws out of the target |
| Quake | 8 | 18 | Strong recoil with a brief backward hop |
| Heart | 5 | 22 | Light gathers at the chest before traveling to the hand |
| Seal | 8 | 20 | High preparation and a held pose |

Use the Timing CSV to select one Pip.Cast clip, the matching Aster.React clip and the named FX GLB. Local frames 0–47 are visible. Frame 48 returns to the rest of the cycle. The 15-joint JSON includes XYZ Euler angles in degrees relative to Blender rest axes, plus local offsets for the pelvis and left shoulder. The GLBs carry the additional face, ear, pack and tail motion.

## Placement and integration

The demonstration uses Blender Z up, with Pip at (-0.452, 0, 0) and Aster at (0.452, 0, 0). Rotate them about Z by +1.445 and -1.445 radians respectively. Leave the effect at the origin. glTF uses Y up. The effects follow this particular choreography. Adapt the palm, chest and floor anchors for different rigs or actor sizes. Preserve the game's existing reach, contact timing, damage and status durations. Shortened status effects and recoil distances in the reel are visual proposals. The three Quake spells share a preview hop. Apply actual displacement only where the game calls for it.

Reimport checks covered both actor GLBs, all 12 character clips and all 22 FX GLBs. At each contact marker the corresponding effect collection was active. The heaviest effect has 143 animated nodes. Check mobile performance before integration. No runtime or repository changes.

Blasting and Touch now have visual studies for 49 spells, including the special Blasting study The Hum. The original Spell Duel also includes Ward from Lamplight, bringing the total to 50 unique spell studies. Shaping is next in the source inventory.
