# Combat art build 14 · axe, mace and hammer

Delivered for Gameplay review against main afdf3647307e7d7566b6afc45447f48f9c5b0bf1 (16.27), including the pending Art 13 weapon patch. Source is Batch 03 HD on art b9e6d255fddb713d976f883a8f0dd4f728c037f8, under wayfarer/art/animations/weapons/03-hd. The Clips.tar.xz Git blob is 04cd7d520c5d05a9aa66455693ff264be52d1d24. Use the HD takes and their Timing.csv. The actor and weapon rotations come from the existing GLBs.

## Integration

On a Gameplay test checkout, apply pending Art 10–13 in handoff order. Set DELIVERY to the absolute path of this directory on the art checkout. From the game repository root run:

```sh
git apply --check "$DELIVERY/bindings.patch" && git apply "$DELIVERY/bindings.patch"
cp "$DELIVERY/heavy-clips.js" wayfarer/js/heavy-clips.js
node "$DELIVERY/verify.mjs" "$PWD" "$DELIVERY"
```

Bind by move identity. Each family has its own DASHES object. The shared DASH lookup does not cover these. Two-handed axes routed through great retain that family's existing moves. Perk overrides, plunges, damage, endurance, knockback and gameplay timing keep their existing rules. The renderer reads this compact player pose module alongside the earlier clip bank. The HD GLBs contain both actors, camera-relative staging, props and effects. Only the Goblin attacker hierarchy, pelvis rise, and weapon orientation enter the player pose bank. Runtime movement supplies lunge travel. Kobold target motion stays available in the source for the encounter review.

## Grip and timing

Each weapon uses the game hand mount as its grip origin. Local +Y points from the handle toward the head in all three HD meshes. Tidebreaker's cutting edge projects toward +X with thickness across Z. The mace and hammer use the authored full prop quaternion for roll. Face +Z in actor space. The source handL on Goblin maps to game handR under the existing art-side naming convention. Compute wrist rotation relative to the retargeted hand in actor space. Disregard prop scale visibility keys, including zero-scale samples on mace and hammer. Applying the old +Y-to-+X correction would rotate these grips sideways.

All scene frames below are inclusive at 24 fps. Local frame = scene frame minus First. The first contact is Accent. Hold counts additional accent frames. Recovery is the first frame after the authored hold, and Last is the end of the authored take. For seconds, divide a local frame by 24. A take with N samples spans (N−1)/24 seconds. Keep the gameplay hit instant and use clipPose to map the local accent to act.hitU. Held frames are visual, with a single existing gameplay hit.

| GLB take (inside Clips/) | Runtime clip | Combat slot | First | Contact | Hold | Recovery | Last |
|---|---|---|---:|---:|---:|---:|---:|
| 01-Axe-Chop.glb | axe.chop | MOVES.axe[0] | 1 | 12 | 1 | 14 | 26 |
| 02-Axe-Wide-slash.glb | axe.wide-slash | MOVES.axe[1] | 27 | 39 | 1 | 41 | 55 |
| 03-Axe-Overhead-slam.glb | axe.overhead-slam | MOVES.axe[2] | 56 | 73 | 2 | 76 | 93 |
| 04-Axe-Charged-slam.glb | axe.charged-slam | CHARGED.axe | 94 | 119 | 2 | 122 | 140 |
| 05-Axe-Lunging-chop.glb | axe.lunging-chop | DASHES.axe | 141 | 154 | 1 | 156 | 169 |
| 06-Mace-Backhand.glb | mace.backhand | MOVES.mace[0] | 170 | 178 | 1 | 180 | 191 |
| 07-Mace-Chop.glb | mace.chop | MOVES.mace[1] | 192 | 202 | 1 | 204 | 215 |
| 08-Mace-Uppercut.glb | mace.uppercut | MOVES.mace[2] | 216 | 228 | 1 | 230 | 243 |
| 09-Mace-Charged-uppercut.glb | mace.charged-uppercut | CHARGED.mace | 244 | 265 | 2 | 268 | 283 |
| 10-Mace-Lunging-chop.glb | mace.lunging-chop | DASHES.mace | 284 | 296 | 1 | 298 | 310 |
| 11-Hammer-Wide-sweep.glb | hammer.wide-sweep | MOVES.hammer[0] | 311 | 328 | 2 | 331 | 348 |
| 12-Hammer-Ground-slam.glb | hammer.ground-slam | MOVES.hammer[1] | 349 | 369 | 3 | 373 | 391 |
| 13-Hammer-Charged-slam.glb | hammer.charged-slam | CHARGED.hammer | 392 | 422 | 3 | 426 | 445 |
| 14-Hammer-Lunging-slam.glb | hammer.lunging-slam | DASHES.hammer | 446 | 463 | 2 | 466 | 483 |

## Reproduction and checks

Extract Clips.tar.xz beside Timing.csv, then run `python bake.py /path/to/03-hd heavy-clips.js` with NumPy and SciPy. The baker checks take names and time spans, bone lookup under the attacker, finite frames, and reconstructed wrist orientation against the source. All 14 moves and 483 frames passed. Maximum observed cumulative rotation error after quantizing the arm and wrist was 1.36 degrees. verify.mjs exercises the actual clipOf and clipPose functions on the patched baseline at each authored sample, including contact and recovery. The generated module SHA-256 is 209a0ae628edf21d8a6c9404382c5f2eee2cbff4cd047f37c09067c3c1c70b4b.

## Encounter review

Gameplay owns integration and release. Equip a one-handed axe, a mace and a hammer in turn. Use each standing combo, charged attack and sprint opener against the same humanoid opponent. Check the opening silhouette, hand contact, hit response, foot slide and return to guard at the normal camera. Compare desktop and physical handheld frame times. Suggested encounter for agreement with Gameplay: an existing humanoid shield-bearer, testing both block and guard break. Opponent and rig await confirmation. This build has headless pose and timing coverage. In-game contact, physical performance and visual sign-off remain open.
