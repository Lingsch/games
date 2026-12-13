# animbake (Build 16.3)

Turns the art chat's animation clips (branch wayfarer-art, commit 42b5f39, art/animations/) into game data.

- `bake.mjs` samples each attacker (Pip, the Goblin rig) clip frame by frame. For every one of the game's 15 bones it takes
  the art bone's rotation from its rest pose (the art rest pose is the game's: limbs straight down, facing +z), re-expressed
  in the game's parent chain. The art's L/R are the game's R/L. Also the pelvis rise (scaled to the game's hip height) and,
  for weapons, the prop's turn in the hand, as the game's wrist bone wR (prop +x = game weapon +y).
  Spin clips have the pelvis yaw taken out (the game spins the whole player). Writes `wayfarer/js/clips.js`.
- Window: from the first moving frame to where the pose settles after the last accent (spells: 10 frames after contact).
  In the game (chars.js `clipPose`), the clip's accent frames are placed on the game's hit moments (act.hk), so timing,
  reach and damage are the game's.
- Spell FX: `charbake.mjs` baked the FX GLBs into `wayfarer/art/fx/{blasting,touch,shaping,duel}`. `artfx.js` places the
  duel staging at the caster (caster's x offset per school), turned to their facing, scaled 1.6, release frame on the
  game's cast moment. Bolts stop 4 frames after release.
- Run: `node bake.mjs` with the clips extracted to /tmp/anim (git archive 42b5f39 wayfarer/art/animations).
