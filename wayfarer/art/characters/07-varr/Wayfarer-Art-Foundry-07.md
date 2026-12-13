# Varr • Character art 07

Sorrel has a rust coat, a pale blaze and a green tunic. Rime has a slate coat, striped cheeks and a teal scarf. Both use the existing stag, ram, goat, bull, crown and broken horn choices.

## Choosing assets

The top level contains 12 complete HD presets. Lite contains the same presets with fewer triangles. Each JSON file maps character and horn names to mesh nodes. Pick one model per character.

Parts contains a smaller alternative for customization. Choose either animated base and attach one horn pair to the joint named horns. Keep the local transform at identity. The accessory vertices use that joint’s local axes, so they look rotated if opened as a standalone model. Each pair was checked against the assembled HD Sorrel in the bind pose. All six matched to within 0.000001 scene units. For Blender editing, open the master file. Toggle eye and camera visibility for one character and one horn mesh at a time in the Outliner.

## Motion

The shared 22-joint rig has rigidly weighted painted meshes. Select an action in the Action Editor, start at zero and use the last frame below. Playback is 24 fps. The endpoints match and travel is in place.

| Action | Last frame | Motion |
| --- | ---: | --- |
| Idle | 72 | Blink, breath and tail sway |
| Walk | 24 | Alternating steps with delayed tail tip |
| Run | 16 | Short bounding stride |
| Wave | 48 | Raised right hand and wrist turn |
| Alert | 48 | Ear swivel, glance and raised tail |

HD models range from 13,128 to 17,108 triangles. Lite models range from 5,522 to 6,090. All 24 complete exports reopened with five actions, vertex colors and matching mesh lists. The HD ear meshes and right hand and forearm cleared each horn style at the sampled frames. The two bases and six accessories also reopened. Helmet fit, gameplay integration and device performance remain unchecked. No game files changed.

Seven of 16 planned peoples now have initial studies. Next up is Sallow. Preserve the existing pale skin tones and luminous iris colors, then explore fabric motion and a quieter gait.
