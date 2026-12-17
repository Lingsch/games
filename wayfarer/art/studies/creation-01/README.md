# Character creation 09 · Calamity-warped inheritance

![Pip seen from three angles through all five calamities](Calamity-09.jpg)

Use the cumulative installer below. Bring creation.js, adorn.js and heritage.js into an already integrated Build 8. The native ears, fins, wings and other supported appendages warp around their own joints. Added hair and traits follow regional bends. The Dead Fleet drains the skin to a mottled grey and weighs down the ears. The Brood flares the ears and burns the flesh red with hotter seams. Combine, Overgrowth and Wizard use gold, leaf green and violet. Saved choices and Far Lands seed rolls retain the resident's identity.

Heritage shafts fit their rings across the cheek. Raised heritage details use their triangle normals for lighting. Tested one model per people in six states at both detail settings (192 mesh builds), plus 6,000 Far Lands identity comparisons. The sheet uses a software rest-pose render of Pip. Gameplay should check movement, extreme expressions, equipment and crowd performance in the integrated build.

# Character creation 08 · Heritage

![Heritage options on all 16 peoples](Heritage-08.jpg)

[Compare Varr coats, Deepforge braids, Kobold and Shellhome scales](Patterns-08.jpg)

Choose Sculpt and open Heritage. Each people has three facial details and four surface patterns. The Varr can wear a whisker fan over a striped coat. Deepforge dwarves can add bound beards or twin braids to their existing hair. The six shared markings include a spiral for either cheek. Pick a natural color or one of eight pigments. Strength affects the pattern and marking. To return to the base model, choose Original for both race options and None for the marking. The new geometry sits over the authored model and leaves its baked features in place.

The numeric fields growth, mantlePattern, mark, markPigment and markStrength default to zero on earlier saves. Their order follows heritage.js. These rolls follow the Build 7 identity draws. All five calamities preserve the selections and tint the details. The changes affect sculpted models and Far Lands residents. They do not change gameplay background, collision or equipment.

The heritage.js module adds 9,882 uncompressed bytes. It fits details at model creation, using the existing head joint and draw with no new textures. Species widths and mouth drops are in millimetres. Surface sampling uses the current shaped mesh. The largest combination measured in heritage.mjs added 1,956 triangles. The suite covers 1,898 individual detail, pattern and marking cases plus pigment, strength, save defaults and 1,200 generated identities. The clearance suite includes the new details in the eye depth test. Original eye placements and rig measurements remain unchanged. No new room objects, fixtures or placement retrofits.

Before deployment check speech and expression extremes with the longest beards, headwear and overlapping tattoos. Check crowd performance on target devices. Run the cumulative installer once on the clean checkout described below.

## Build 7 · Complexion and face fitting

![Age, texture, scar, facial hair and eye combinations](Features-07.jpg)

[Angled views of Troll kin, Varr, Kobold and Grael](Profile-07.jpg)

Choose Sculpt, then Complexion. All 16 peoples have four ages, five scars, four freckle patterns and four texture treatments alongside their original settings. Original keeps baked markings. Human facial hair can follow the original kit, clear the beard or add stubble, moustache, goatee, forked beard, full beard or sideburns. Dye also controls the new haircuts. Authored nonhuman facial hair stays on the source model.

The version 1 save fields years, scar, specks, finish and whiskers default to zero. Generation draws them after the older identity choices. The same resident retains them across calamities. Both detail levels share the existing character draw. The largest sampled complexion added 1,226 triangles. The two new runtime modules total 7,460 bytes before compression. No new textures, room objects or pickups.

The Varr mouth uses a continuous 32-segment strip fitted to the sculpted muzzle. Troll kin and Kobold eyes sit higher and slightly narrower. Both eyes now use a depth correction derived from the finished head at each lid column. The clearance test covers 584 mixed cases with 66,576 depth comparisons across the eye openings including the ends, and 96 Varr seam checks. These sample rest poses. Check speech, blinks, extreme sliders, hats and crowds on device before release.

## Build 6 · Face details

![Four starting looks with the same eyes and hair](Features-06.jpg)

[Compare all 16 peoples](Faces-06.jpg)

Choose Sculpt and open Face details. Original restores the authored details. Soft, Angular and Asymmetric set four independent controls. Each control offers the original and five variations. Quetzal upper and lower beak, Clockwork faceplate and voice grille, and other anatomy labels indicate which geometry changes. The nose projection slider on Face remains available. Mouth curves interact with the resting expression.

The save keys browShape, noseShape, mouthShape and cheekShape default to zero. Far Lands rolls these after the Build 5 traits and keeps the choices when a calamity changes. The installer includes all previous passes. Use a clean 16.19 test checkout. Existing hand-authored characters on the classic path keep their existing faces.

features.js contains the reference measurements by race in millimetres relative to the eye line. These are changes to the original head and brow meshes. There are no new world objects or room placements. Check individual designs with facial hair, very large noses, exaggerated expressions and strong profile angles. Some snouts and tusks partially cover the corners of the eyes. The Varr smile is divided around the center of the muzzle. The finer changes are easiest to see in portrait view.

features.mjs checks independent control response, expression recovery, generated identities and the front view of the eye centers with mixed details. The checks sample combinations. They do not establish clearance for every possible setting.

## Build 5 · Eyes

![Default eye designs for the 16 peoples](Eyes-05.jpg)

[All 64 shapes in the same order as the creator](Eye-Choices-05.jpg)

Choose Sculpt, then Eyes. Each race has four exclusive lid contours. Changing the starting face preserves the chosen shape, iris color and pupil. Reset shape returns the first design. The iris sits behind the upper lid and the original eye joints handle expressions. Blinking and sleeping temporarily hide the highlights.

The visual save field look.creation.cutEye stores the local index from zero through three. Older sculpted records use the first shape. Far Lands generation selects it after the existing identity and trade rolls so a resident keeps their appearance through a calamity. Classic characters and authored NPCs outside this sculpting path retain their original art. Earlier review sheets below predate this eye pass.

## Build 4 · Far Lands trades

![The 24 occupations rendered from generated models](Trades-04.png)

All 24 entries in farwords.js TRADES have a distinct combination of clothing, shoulder piece, belt, brooch and bearing. Rulers and envoys have their own looks. Colors vary by resident. The generator draws these new choices after the original traits to keep Build 2 identities stable. The image shows rest poses in studio lighting. Existing beards and scarves can obscure smaller accessories. Some models already have wings and can gain a second pair.

Build offers Relaxed, Alert, Heavy and Formal upper-body postures alongside Original. They affect casual standing and walking. Movement speed, foot timing and action clips remain unchanged. Use Randomize to vary clothing too. The previous version of the installer is not needed. Apply this package once to a clean test copy.

## Build 3 · Clothing and wearable accessories

![Clothing on sixteen rigs](Wardrobe-03.png)

Clothing adds six overgarments, ten fabric colors and six trims. Accessories adds four shoulder pieces, five belt designs and five brooches. Each slot can be cleared. The original outfit remains underneath. These are cosmetic spine attachments with no inventory, armor or collision effects. The placement survey in wardrobe.placements.json records the default rigs at both detail levels. Runtime fitting uses the current model. No new room objects or pickups. Check baked scarves, large shoulders, seated poses, belt intersections and equipment before release.

This art package extends the 16.19 character creator. It uses the game's original skinned characters and generates the new face geometry at runtime. It reuses existing models. A new settlement can request several different models on arrival. The model list includes the modular Human kit and 72 nonhuman variants across 15 other peoples. The source of truth for their relative size is the game's height study in charlist.js.

![Rest pose study from game meshes](Character-Study-02.png)

The first row shows one Kobold before and after each calamity. The next two rows show human hair and horn options. The last row samples other rigs. These are local rest poses with studio lighting. The folder retains its original name so the same integration path works.

## New options

Ten additional face presets bring the total to 16. Humans gain shaved hair and ten styled cuts with eight dyes. Use Original for the old kit choices. Hats take precedence. Other peoples retain sculpted hair. Every rig supports four horns, three gill shapes, three antennae, three crests, four wings, six tattoos and eight accent colors. Selecting None removes only the added layer. Wings stay attached to the spine and confer no flight.

The Far Lands installer uses the world seed, coordinates and local slot to select the ruler, residents, campers and envoy appearances. Zone weighting is an art proposal and does not change dialogue, politics or gameplay ancestry. Existing residents disappear on ruin as before. The surviving envoy takes the active regional style. For a returning character, preserve the same land and slot in farLook(land, slot, key), or change only creation.ruin and rebuild the model. Index zero restores the original. No timing, mortality, faction or quest changes.

| Index | Key | Visual treatment |
|---|---|---|
| 1 | lich | Bone collar and cold eyes |
| 2 | gold | Gold crystal pauldrons |
| 3 | green | Flowering branches |
| 4 | titan | Volcanic spines |
| 5 | wizard | Ring of violet shards, proposed for the wizard event |

The creator offers these cosmetic forms independently of story progress. The wizard has no regional event hook yet. Multiple simultaneous effects and persistent transformed townsfolk need Gameplay decisions. The test in variety.mjs checks reproducibility across 1,200 records and exercises all 73 choices under all five effects at both detail levels. Distinct records can still look similar.

## Gameplay handoff

Start with a disposable [Build 16.19 checkout](https://github.com/Lingsch/games/commit/0f1dbd6e88b7f9c7aedbfe796aa898eacf52b43c) including wayfarer/index.html, wayfarer/js, wayfarer/art/chars and vendor. Run from this study with GAME set to the checkout's wayfarer directory.

```sh
python3 integrate.py "$GAME"
node check.mjs "$GAME"
node features.mjs "$GAME"
node clearance.mjs "$GAME"
node heritage.mjs "$GAME"
node eyes.mjs "$GAME"
node trades.mjs "$GAME"
node wardrobe.mjs "$GAME"
node fittings.mjs "$GAME"
node variety.mjs "$GAME"
node fit.mjs "$GAME"
python3 browser_test.py "$GAME"
```

The installer copies creation.js and studio.js plus adorn.js, wardrobe.js, trades.js, eyelids.js, features.js, faceSurface.js, complexion.js, heritage.js and lineage.js and patches charmodels.js, chars.js, screens.js, game.js, farland.js and farrav.js. It checks source anchors before writing. Review the diff before release. The last test requires Playwright with Chromium on PATH or CHROMIUM set to the executable. It uses an isolated browser and suppresses remote sync. The verified path used a local copy with character assets, no live accounts or cloud saves.

## Player flow

1. Select a visual race and one of four existing gameplay backgrounds. Selecting a race with its own rules initially matches it to that background. Any other model keeps the current background. The background controls the existing story checks, perks, power and skills.
2. Choose Sculpt or Classic. The Features tab includes authored variants, 16 starting shapes and a control specific to each race. The other tabs cover head and jaw, projection, muzzle or nose, resting expression, iris, pupil, eye spacing, size, tilt, height and build. The tabs retain per-race choices during creation. Randomize changes shape and eyes without changing gameplay choices.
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

The sculpt deforms the existing geometry and rest joints together, preserves the 15 main joints and fitted attachments, and leaves gameplay height and collision on their original settings. Eyes use 24 columns at full detail and 12 on the lighter path. The lid curves clip the iris, pupil and catchlight. The initial depth estimate is corrected against the sculpted surface along each column. The old eye triangles are removed. Blink, sleep, talk, happy, hurt and angry events affect the new geometry. Mouth motion is a localized surface deformation, not speech synchronization.

creation.placements.json records both fitted eye positions and radii for each reference variant in metres, before the character scale. Coordinates are rest-space measurements, with Z at the original front surface. The human variant key resolves to the existing modular body. The attachment manifest is separate from the room schema because no new cell fixtures, pickups or independent world objects are created. No existing artwork needs a placement retrofit for this change. Run check.mjs with --write only when intentionally resurveying changed assets.

eyes.mjs compares the projected contours after normalizing for width and position. It checks the center of each eye from the front on all four options for both detail levels. The automated checks cover 73 choices at each detail setting, finite geometry, rig transforms, extreme settings, expression reset and camera math. fit.mjs checks the control response and central pupil visibility on the 16 default forms. The rectangular ray grid extends beyond several lid contours. See clearance.mjs for samples inside the actual lids. Inspect profiles at extreme values, near-camera clipping, and equipment on tall and short characters. Chromium tested a new Kobold, customization, narrow layout, save and reload. This does not establish a handheld performance or visual quality rating.

**Pending decisions.** Twelve races still need gameplay definitions if they are to have unique rules. Variants currently retain their authored clothing and accessories. Handwritten NPCs retain their authored designs. Check overlapping accessories, especially caps, horns, wings and large crests. Test device frame rates, texture and mesh loading, mounted and seated poses, and dialogue framing on representative devices before deployment.

