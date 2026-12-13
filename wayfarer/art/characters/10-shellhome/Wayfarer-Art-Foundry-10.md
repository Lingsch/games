# Shellhome • Merfolk 10

Siv’s design uses a pearl circlet, dark teal hair and green fins. Cove is a new character study with a coral crest and amber eyes. Each character has separate land and sea models on the same 25-joint skeleton. The face, outfit and upper body stay consistent. No racial height adjustments were applied.

## Using the assets

Choose one complete GLB per character and form. The top level contains HD assets. Lite contains reduced geometry with matching names and motions. Each JSON file lists the exported parts and animation lengths. Land and sea are discrete appearances. The preview cuts between them. No transformation animation or game logic is included.

The Blender source opens on Siv on land. Use the Outliner eye and camera icons to enable one character collection and hide the other. Keep pelvis, spine, mantle, head, eyes, hair, ear fins, arms, forearms and hands visible. For land enable both legs, shins and feet and hide tail and fluke. For sea reverse those choices. For a sea preview lower the studio plane to Z = −1.65 and recenter the camera on the swimmer. Four blended tail joints carry the wave into a fifth joint controlling the fluke.

## Motion

Use the Action Editor at 24 fps. Start on frame zero and end at the indicated frame. The first and last poses match. Movement is in place, with a vertical dip and return during Dive.

| Land action | End frame | Sea action | End frame |
| --- | ---: | --- | ---: |
| Idle | 72 | Hover | 60 |
| Walk | 28 | Swim | 36 |
| Run | 18 | Dive | 48 |
| Wave | 48 | | |

## Checks

| Model | HD triangles | Lite triangles |
| --- | ---: | ---: |
| Siv on land | 14,768 | 6,704 |
| Siv at sea | 23,160 | 10,156 |
| Cove on land | 13,644 | 6,330 |
| Cove at sea | 22,036 | 9,782 |

All eight exports reopened in Blender with the expected meshes, painted colors, animation sets and matching endpoint poses. Across the three HD sea actions, neither character’s forearms or hands intersected the tail mesh at sampled frames. In-game performance, waterline alignment and switching between forms remain unchecked.

Ten of 16 peoples have initial studies. Next are Goblin folk, followed by Kobold, Bee, Mushroom, Moth and Clockwork folk. Defer the unified height and proportion pass until all 16 are modeled. Retain the Deepforge height study and stature table for that pass.
