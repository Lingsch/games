# Character creation 01 · Faces and proportions

This art package extends the 16.19 character creator. It uses the game's original skinned characters and generates the new face geometry at runtime. It adds no character downloads beyond the existing models. The model list includes the modular Human kit and 72 nonhuman variants across 15 other peoples. The source of truth for their relative size is the game's height study in charlist.js.

## Gameplay handoff

Start with a disposable [Build 16.19 checkout](https://github.com/Lingsch/games/commit/0f1dbd6e88b7f9c7aedbfe796aa898eacf52b43c) including wayfarer/index.html, wayfarer/js, wayfarer/art/chars and vendor. Run from this study with GAME set to the checkout's wayfarer directory.

```sh
python3 integrate.py "$GAME"
node check.mjs "$GAME"
node fit.mjs "$GAME"
python3 browser_test.py "$GAME"
```

The installer copies creation.js and studio.js and patches charmodels.js, chars.js, screens.js and game.js. It checks source anchors before writing. Review the diff before release. The last test requires Playwright with Chromium on PATH or CHROMIUM set to the executable. It uses an isolated browser and suppresses remote sync. The verified path used a local copy with character assets, no live accounts or cloud saves.

## Player flow

1. Select a visual race and one of four existing gameplay backgrounds. Selecting a race with its own rules initially matches it to that background. Any other model keeps the current background. The background controls the existing story checks, perks, power and skills.
2. Choose Sculpt or Classic. The Features tab includes authored variants, six starting shapes and a control specific to each race. The other tabs cover head and jaw, projection, muzzle or nose, resting expression, iris, pupil, eye spacing, size, tilt, height and build. The tabs retain per-race choices during creation. Randomize changes shape and eyes without changing gameplay choices.
3. Use the portrait and full-body views, with front, back and both side angles. Finish the usual calling, name and world screens. The visual record is saved under look.creation. Existing saves without that field retain their original rendering path. The Quay Courier override takes precedence. The game's new people option must be enabled to see the new models.

| Race | Distinct control | Race | Distinct control |
| --- | --- | --- | --- |
| Human | Cheekbones | Deepforge dwarf | Braid volume |
| Axolotl | Gill fans | Shellhome merfolk | Fin span |
| Quetzal | Crown feathers | Goblin | Ear span |
| Grael | Brow ridge | Kobold | Crest height |
| Troll kin | Lower jaw | Bee | Feelers |
| Treant | Canopy | Mushroom | Cap width |
| Varr | Horn spread | Moth | Feelers |
| Sallow | Veil flare | Clockwork | Crown width |

## Art and verification

The sculpt deforms the existing geometry and rest joints together, preserves the 15 main joints and fitted attachments, and leaves gameplay height and collision on their original settings. Eyes use 40 segments at full detail and 20 on the lighter path. Curved surfaces, limbal rings, shaded iris streaks, shaped pupils and two catchlights share the character draw. The old eye triangles are removed. Blink, sleep, talk, happy, hurt and angry events affect the new geometry. Mouth motion is a localized surface deformation, not speech synchronization.

creation.placements.json records both fitted eye positions and radii for each reference variant in metres, before the character scale. Coordinates are rest-space measurements, with Z at the original front surface. The human variant key resolves to the existing modular body. The attachment manifest is separate from the room schema because no new cell fixtures, pickups or independent world objects are created. No existing artwork needs a placement retrofit for this change. Run check.mjs with --write only when intentionally resurveying changed assets.

The automated checks cover 73 choices at each detail setting, finite geometry, rig transforms, extreme settings, expression reset and camera math. fit.mjs checks the control response and central pupil visibility on the 16 default forms. Some peripheral rays meet the existing brows or snout first, especially on Troll kin and Kobolds. Inspect profiles at extreme values, near-camera clipping, and equipment on tall and short characters. Chromium tested a new Kobold, customization, narrow layout, save and reload. This does not establish a handheld performance or visual quality rating.

**Pending decisions.** Twelve races still need gameplay definitions if they are to have unique rules. Variants currently retain their authored clothing and accessories. Art for new hair, clothing, equipment and NPC-wide adoption is outside this build. Test device frame rates, texture and mesh loading, mounted and seated poses, and dialogue framing on representative devices before deployment.
