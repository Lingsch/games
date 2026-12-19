# Art 15 · Gilt Shield-Bearer

Integration baseline: main 50a55f074a19bbee6b58f6ed24e66728492db8ce (16.28). Tested with the Art 14 bindings applied. On a Gameplay test checkout, apply shield-bearer.patch from the repository root, then run `node /path/to/combat-15/verify.mjs .`.

The existing giltshield humanoid carries an iron sword and kite shield. mobSwing already supplies a slash, return cut, thrust and heavier overhead attack. The new layer raises the shield during the approach, keeps the existing walking legs, and adds a distinct upper-body anticipation before the attack. It yields to the original contact pose at the damage instant and blends back to guard through recovery. Disabled with the existing new-animation option. Only an engaged, equipped Gilt Shield-Bearer uses it. Reuses the existing rig, gear, materials and movement.

Test coverage: headless encounter simulation from the 16.28 mobSwing and active-attack updateAI code. Each of four attacks triggered one damage event at the existing hit threshold. Animation samples remained finite at 30/60 Hz; contact pose was preserved. Verified legacy option and excluded states, approach stance and heavy windup. The numbers describe simulation sampling, not measured device performance.

Gameplay review: use the existing Gilt Shield-Bearer (mob key giltshield) in a test encounter. At normal camera distance compare closing, light attacks and the overhead with new animations off and on. Check silhouette with kite shield, occlusion, interrupted attacks and motion on a physical handheld. This is a single-rig candidate pending Gameplay encounter confirmation and rendered sign-off. No public game release.

Bow status at 16.28: ordinary player release selects bow.quick even at full draw in combat.js; bow2.js returns perfect-release status but does not select a clip. Build 15 did not modify bow paths. Verify quick and full draw with the normal player controls before selecting further bow work.
