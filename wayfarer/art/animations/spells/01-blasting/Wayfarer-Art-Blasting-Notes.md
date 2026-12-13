# Wayfarer | Blasting 01

The 54-second reel follows the order in the Build 16.2 spell list. Each two-second shot occupies 48 frames at 24 fps. The Hum is a special study. The supplied inventory says it does not appear in play.

## Art files

Open Wayfarer-Art-Blasting-27.blend for the entire sequence. Use the timeline markers to jump to a spell. Each effect has its own numbered collection. The separate Actors scene contains the five motion pairs in order. The FLAC supplies the reel soundtrack from frame zero. The preview adds glow, title labels, a little camera movement and sound. The GLBs contain meshes, materials and animation. Enable bloom in the viewer to bring out the bright cores.

## Motion and timing

Use the Timing CSV to pair a file in FX with the matching character clips. For example, Fireball uses Pip.Cast.Gather, Aster.React.Gather and the Fireball effect. Each actor GLB includes five actions. The JSON samples the shared 15 joints from the Blender rest pose. It omits extra bones such as ears, tails and packs. The character GLBs retain those movements. Remap axes and joints before using the samples with the game’s procedural pose system.

| Pair | Release | Contact | Rhythm |
| --- | ---: | ---: | --- |
| Snap | 10 | 13 | Quick discharge |
| Sweep | 14 | 22 | Rising hand and light recoil |
| Gather | 18 | 26 | Held charge and push |
| Heave | 15 | 27 | High arc with a heavy impact |
| Crown | 22 | 28 | Both arms rise before release |

Clip frame numbers start at zero. Frame 48 is the return key. For a single shot sample frames 0 through 47. Match live release and contact events before adapting the visual tails. All timings are art proposals.

## Placement and limits

The FX tracks are staged in duel space. In Blender place Pip at (-1.13, 0, 0) and Aster at (1.13, 0, 0), with Z rotations of +1.32 and -1.32 radians respectively. The effects use the world origin. glTF has Y up. The index number in the CSV gives the shot start time in seconds as twice the index minus two.

Anchor gathering motes to the casting hand, stretch travel to the live target and place floor effects on the terrain. Chain Lightning uses illustrative branch endpoints because the scene has only one opponent. Spell distance, area, duration, damage and secondary targets remain game decisions. The files have 17 to 108 animated nodes per spell. Consider batching or pooling effects before running crowded mobile encounters.

Blender import and preview checks covered 27 FX files, ten body actions and the assembled scene. No game files, runtime timings or branches were changed.
