# Wayfarer | Spell Duel 01

Open the MP4 for the eight-second review with original sound. In Blender, play frames 0 through 191 at 24 fps. The scene contains Pip and Aster, separate character actions on NLA tracks, mesh effects, lights and a preview arena. Sound is packed in the Blender scene and supplied as a separate WAV starting at frame 0. Titles and finishing glow appear in the movie. The separate GLBs contain motion and painted or emissive materials. They omit the arena, sound, camera and point lights.

| Spell | Scene frames | Local release | Local contact | Visual cue |
| --- | --- | --- | --- | --- |
| Spark | 0–47 | 10 | 13 | Two quick forks and a sharp flinch |
| Frost Shard | 48–95 | 17 | 26 | Rising crystal, short recoil and a slowing shimmer around the feet |
| Fireball | 96–143 | 21 | 29 | Longer windup, expanding burst and falling embers |
| Ward | 144–191 | 15 | 29 | Both hands rise and a seal catches Aster’s incoming bolt, released on frame 23 |

These are review timings. Preserve the live game's cast, hit, duration and recovery rules. Match anticipation and follow-through to its events. The frost and burn tails are shortened for the reel. Ward absorbs the example hit. The seal is visual shorthand for protection, without a reflection or a new directional rule.

## Handoff

Use the two actor GLBs together. For each shot play the matching Pip.Cast, Aster.React and FX clips at local frame zero. Aster casts in the Ward shot despite the React track name. The actors have a matching endpoint at 48. Each FX file holds one 48-sample clip at frames 0–47. The separate effects use the preview scene's spacing. In Blender Z-up coordinates place Pip at (-1.13, 0, 0) and Aster at (1.13, 0, 0), rotated about Z by +1.32 and -1.32 radians respectively. Keep the effects at the origin. In glTF the up axis is Y. For other distances, place the release at the casting hand and the contact at the target, adjusting the travel portion separately.

The JSON gives local XYZ Euler deltas in degrees for the shared 15 joints plus pelvis vertical offset. Each row follows jointOrder and uses the Blender rest axes. Adapt the joint names and coordinate convention to the live pose system. Additional ear, pack, tail and face motion is present in the actor GLBs. The new clips are separate from the original Gallery actions.

The coverage sheet uses the supplied Build 16.2 inventory. It assigns proposed starting points by delivery kind, school and elemental effect. Only the four rows marked Animated study have been built. No live combat changes, engine performance checks, or weapon animation replacements are included.
