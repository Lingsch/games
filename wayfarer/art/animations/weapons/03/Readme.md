# Wayfarer | Weapon animation studies 03

**Axe, mace, and hammer: 14 staged fantasy combat animations.** The existing Pip and Aster art rigs are used as the performers. No game runtime, hitboxes, physics, saves, or weapon rules are changed.

| Set | Clips | Visual language |
| --- | --- | --- |
| Tidebreaker axe | Chop, wide slash, overhead slam, charged slam, lunging chop | Sea-glass edge, long turquoise strokes and a low finish |
| Lanternhead mace | Backhand, chop, uppercut, charged uppercut, lunging chop | Compact violet flash and a rising recoil; Lanternhead is an art working name |
| The Humming Hammer | Wide sweep, ground slam, charged slam, lunging slam | Brass-and-iron silhouette, longer anticipation, amber ground accent on slams |

The move names come from the Build 16.2 inventory supplied by Rod. The colored accents, impact timing and recovery staging are visual studies, not proposals to change game timing or reach. The kobold's recoil is part of the staged scene, not embedded enemy behavior. Do not use the weapon head or ground accents as a hitbox. The attack art studies cover eight of the ten move families across batches 01–03; staff and fists remain.

## Files and build

- `Models/`: standalone original weapon designs, centered at the main grip. The head points along local +Y in the GLB coordinate convention (Blender +Z).
- `Clips.tar.xz`: all 14 self-contained preview GLBs in one archive (extract with `tar -xf Clips.tar.xz`); the actor geometry is shared by the compression rather than stored 14 times in Git.
- `Timing.csv`: 24 fps; inclusive starting, impact, and ending frames. Map an accent to seconds with `(frame - 1) / 24`.
- `Motion.json.gz`: one compact JSON array of the 14 motion-study records, in order. It contains the authored Blender channels, not runtime tracks or a drop-in animation state machine. Angles are radians. Blender uses clamped Bézier easing on the authored keys; `build.py` is the reference for exact interpolation and effects geometry.
- `build.py`: regenerates self-contained GLB studies with geometry, rigs, reactions and effect meshes. It uses the prior Batch 02 `10-Two-handed-Wide-slash.glb` as the existing actor and material source, discards the old animation and prop, then stages these new moves. No modifications to the reference are needed.
- `make_preview.py`: creates review captions, contact sheet and synchronized stylized audio. The audio is generated for the preview, not wired to the game.

From a checkout of the art branch with Blender 4.3+:

```bash
here=wayfarer/art/animations/weapons
export WAYFARER_REFERENCE="$(pwd)/$here/02/Clips/10-Two-handed-Wide-slash.glb"
mkdir -p "$here/03/Clips" "$here/03/Models"
blender -b -t 2 -P "$here/03/build.py"
```

Use `WAYFARER_CLIPS=3,8,12` to build only the axe slam, mace uppercut and hammer slam. Use the same list in `WAYFARER_RENDER` to save editable showcase scenes and review frames. GLBs hold one named scene animation each. These are source studies; rig retargeting, transitions in the game loop, collision and actual phone performance have not been verified.

[Contact sheet](Wayfarer-Weapons-03-Contact-Sheet.jpg) · [Short motion preview](Wayfarer-Weapons-03-Short.mp4)
