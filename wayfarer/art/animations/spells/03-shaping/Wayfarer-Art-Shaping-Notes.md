# Wayfarer | Shaping 03

Open Wayfarer-Art-Shaping-26.blend to inspect the full sequence with packed audio. There is a numbered collection for each spell and a timeline marker at its first frame. The separate Actors file isolates the motion pairs. Each shot starts at (index minus one) times 48 on a 24 fps timeline. The full reel is 52 seconds. The mobile cuts cover spells 1–9, 10–18 and 19–26.

## Assembly

Use the Timing CSV to pair each FX file with Pip.Cast and Aster.React actions of the listed name. Local frames 0–47 are visible, with the return key at frame 48. Release is the end of gathering. Accent marks the visual response or the start of a protective effect. The short screen time compresses persistent spells. The JSON samples the 15 shared joints, including pelvis offsets in local Blender coordinates. The character GLBs retain secondary animation.

| Actor pair | Example | Visual idea |
| --- | --- | --- |
| Douse | Douse | Single-hand water throw with a descending splash |
| Mantle | Stoneskin | Bring the arms inward, then open them as the layers settle |
| Gust | Gust | Short push from both hands |
| Gale | Gale | Larger wind-up with a longer recoil |
| Pulse | Frost Nova | Lower the body, then spread both arms |
| Stamp | Earthquake | Raise one foot and send the ground wave outward on planting |
| Lift | Whirlwind | Sweep upward while the target rises and drops |
| Tempest | Firestorm | Gather overhead and release in several waves |

## Scene and scope

Pip stands at (-0.766, 0, 0) with a Z rotation of 1.28 radians. Aster stands at (0.766, 0, 0) with the opposite rotation. Place the effects at the origin in Blender Z-up space. glTF is Y-up. The review movie composites the mesh effects with rendered actor plates, glow, labels and subtle impact movement. The editable scene has true 3D occlusion. The effects use the specific spacing of this demonstration.

For integration, attach hand and armor effects to each wearer, align ground effects to terrain and match releases to the live events. Keep existing ranges, resistances, displacements, durations and environmental rules. The demo assumes open ground, a wet target for Still Water and dry weather for Wall of Flame. No conditions, damage or gameplay are implemented here. The motion pairs are reusable visual studies. For example, Wall of Flame shares the Gust pose and the target's motion is illustrative. Review node counts in the timing sheet before rendering multiple simultaneous effects on mobile.

The coverage sheet tracks 76 distinct spell studies across Blasting, Touch, Shaping and the earlier Ward demonstration. Alteration is next in the supplied inventory.
