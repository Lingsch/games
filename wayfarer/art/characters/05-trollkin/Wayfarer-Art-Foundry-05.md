# Wayfarer • Troll kin 05

Bram wears hill wool with a leather pouch. Luma wears river beads and a woven collar. Both looks are proposals. In each two-name GLB the first name identifies the wearer and the second selects the outfit. Each file is a complete alternative.

## Art source

Open the Blender file, which starts on Bram. In the Outliner enable the eye and camera icons for the desired meshes and disable both for the other look. Keep one mesh per joint. Exchange collar, pelvis, spine, legs, shins and feet for a full outfit swap. Keep the head, eyes, jaw, ears and arms with the wearer. The JSON maps presets to mesh names. Colors are painted into the mesh.

The 20-joint armature retains the courier’s 15 body joint names. It adds the eyes, jaw, collar and two ears. The rest positions and bone lengths differ from the Grael. Fit equipment to this rig separately. Parts use rigid weights. The two characters share the same five actions.

| Action | Frame range at 24 fps | Detail |
| --- | --- | --- |
| Idle | 0–72 | Breathing, blink and ear drift |
| Walk | 0–36 | Delayed arm swing and low hip sway |
| Run | 0–24 | Long reach, tucked elbows |
| Wave | 0–48 | Wrist turn and raised palm |
| Listen | 0–48 | Forward dip, head tilt, ear flick and jaw motion |

Choose an action in Blender's Action Editor and adjust the playback range accordingly. Endpoints repeat the starting pose. Travel is in place. The stride film uses the previous Flint model at the same scale. The Grael cycle takes 32 frames and the Troll kin cycle takes 36.

## Geometry and checks

| Look | HD triangles | Lite triangles |
| --- | ---: | ---: |
| Bram | 21,168 | 10,184 |
| Luma | 21,596 | 10,384 |
| Bram in river beads | 20,700 | 9,968 |
| Luma in hill wool | 22,064 | 10,600 |

The Lite folder holds reduced geometry with the same clip set. All eight GLBs reopened with vertex colors, 20 joints, five actions and matching first and last poses. Both HD hand meshes cleared a flat ground plane at all sampled frames. The lowest clearance was 0.014 scene units in Listen. Review sloping terrain, attachment clearance and phone performance in game. No integration or repository changes.

Five of 16 planned peoples now have initial studies. Next up are Treant folk. Test branch clearance, bark pattern variation and a change of foliage on the same body.
