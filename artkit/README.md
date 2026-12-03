# artkit: the art layer for the MMO and Stars Beneath

Everything visual that is not game rules lives here, so the games can keep changing without the art getting in the way.

## How it plugs in
- Each game has an `art/` folder: `art.js` (hands the game's engine modules to this kit), `theme.js` (the look: colour
  grade per land, what drifts in the air, the interface skin) and `icons.js` (one pictograph per ability name).
- Each game's `index.html` has one line after `main.js`: `await import("./art/art.js")`. **Keep that line when
  index.html is rebuilt.** As a safety net `sync.js` loads the layer too if that line goes missing.
- Nothing in a game's `js/` folder is changed. The kit wraps `renderer.render`, watches game state each frame, and
  restyles the page. Settings → Graphics → New art turns all of it off and back on.

## What is in it
- `light.js`: sun shadows that follow the camera, sky (sun, moon, stars, clouds, nebula in space), tone mapping, glow,
  colour grade. Quality follows Settings → Graphics and steps down by itself if the frame rate stays low.
- `fx.js`: hit sparks, swing arcs, casting sigils, death and level-up effects, the target ring, weather in the air.
- `ui.js` + `ui.css`: the interface skin (`fantasy` and `scifi`), and the swap from emoji to pictographs.
- `iconmap.js`: emoji → pictograph and colour. `icons/`: the pictograph files.

## Lamps
- The game's hand lamp and wayshrines are point lights tuned for its own renderer. Under this layer's glow pipeline they
  burned out (red ground, white figures), so `light.js` draws with every point light at a share of its strength: .35 by
  default, or a land's own `lamp` value in its grade (`lr14` uses .5).

## Working alongside game development
- A new ability with an emoji gets that emoji's pictograph automatically. To give it its own, add its name to the
  game's `art/icons.js` and copy the file into `artkit/icons/`.
- A new zone gets the default grade. To give it its own, add its zone key to the game's `art/theme.js`.
- New models, zones and effects need nothing: shadows and lighting pick them up as they are built.

The pictographs are our own. They are drawn in code: `draw/glyphs.mjs` holds the base shapes, `draw/specs.mjs` says which shapes and marks each name gets, and `node artkit/draw/build.mjs` writes `icons/`. Nothing in this folder comes from an icon library or asset pack.

## Models (art steps 3 and 4)

The Single-Player MMO's people and creatures are designed from scratch in the approved style ("chunky carved", simple
dark eyes). Nothing in the game's own model files changes. Every model is made in code here; nothing is borrowed.

- `models/people.js`: the sixteen classes (`CLASSES`, three themed looks each in `LOOKS`) and the townsfolk and
  human-shaped enemies (`FOLK`). `classes.js` puts them in the game by kind name.
- `models/beasts.js`: every wild creature and beast boss, keyed by its **name** in the game (`BEASTS`, 167 entries).
  One builder per body plan: `quad` (wolves, hounds, bears, boars, rats, stags), `bug` (wasps, moths, bats, sprites),
  `spider`, `grub`, `crab`, `shark`, `bird` (gulls, hawks, griffons), `serpent` (wyrms, dragons), `treant`, `scarecrow`,
  `golem`. Area versions and bosses add their own pieces. `beastFor(name, kind)` gives a creature that is not listed
  its family's ordinary model, so a creature added to the game later is not left on the old one.
  `beastkit.js` gives each listed creature a kind of its own (`art:<name>`).
- `models/far.js`: the level 36 to 50 lands (builds 14 to 16), 218 creatures. Adds to `BEASTS` by name and to `FALLBACK` by kind.
  New body plans: `choir` (many singers grown into one; the game has no `choir` model at all, so these bosses are only
  drawn while the new art is on), `unlit`, `angler`, `construct`, `automaton`, `diver`, `mothfolk`, `drone`, `remnant`,
  `eater`, `sleeper` (eye, tendril or hand), `antibody`, `machine` (antenna, hive, cradle, lens, coil, tank, mirror, gate,
  lamp), `lizard`, `eel`. Hounds, grubs, moths, hill-beasts and giants reuse `quad`, `grub`, `bug` and `folk`.
  `sized(fn, height)` fits each one to the height the game's own model has, because the game scales by that.
- `models/elements.js`: the 40 elementals, by name, each built to its name. Builders: `slag`, `flame`, `furnace`, `caldera`,
  `wisp`, `jar`, `lens`, `redlight`, `hoard` (a heap of lamps; `melt` for the Lampmelt), `star`, `prism`, `gullet`, `glut`,
  `heat`; `wave`, `frost`, `glacier`, `whirl`, `ooze` (`lake` for the Silverblood Lake), `well`, `shellm`; `cloud`,
  `windcage`, `cyclone`, `twins`. A light is always held by something. Storms hang off the ground (fitted to 1.8, the rest to 2.3).
- `models/foes.js`: the 471 human-shaped enemies, by name. A named one (boss, rare, raid or world boss) is one line:
  `P(options, scale, pieces)` builds a person with `folk` and adds pieces from `X`, a library of about ninety things a
  person can wear or carry (crown, cage, keys, kegs, anchor, mitre, gate, fist, noose, organ pipes). An ordinary kind is
  `G(role, faction, scale, pieces)` = `[v => model, 'person', 8]`: eight variants of a role (`melee`, `shot`, `guard`,
  `robe`, `brute`, `ghoul`, `bones`, `pirate`, `drowned`, `shaman`, `troll`, `abom`, `walks`) in a faction's colours, with
  the mark every member wears. `WISP`, `RIVAL` and `MER` give eight wraiths, class heroes and merfolk; `GROUP` and `WGROUP`
  stand several figures together as one enemy; `SPIRIT(class)` is a class hero drawn as a spirit. Built to their names
  rather than person-shaped: `drownedBell`, `marrowEngine`, `handBeast`, `hungryDark`, `groundMouth`, and `choir` from
  `far.js`. `beastkit.js` picks variant `id % 8` for each creature and registers `art:<name>#<v>`. Two enemies that share
  a name (The Bellows, The Turnkey, The Bell-Ringer) share a model.
- `models/pets.js`: companions, by the game's **kind** because a pet has no creature name (`PETS`). The Binder's fire, water
  and storm pets are `flame`, `wave` and `cloud` with the binding (`band: RUNE`): a glowing band round each wrist and the
  chest and a sigil over the heart, one colour for all. `guardian` (kind `golempet`) and `sapling` (kind `treant`, the
  Druid's, with a charm instead of the binding) are their own designs. Every wild creature of these kinds has a model by
  name, so the kind itself only ever draws a pet. The Slagback mount also uses kind `golempet`, so it shows the guardian.
- `models/steeds.js`: mounts, by the game's kind (`MOUNTS`, 19 kinds; several mounts in the game share a kind). `steed(options)`
  builds any four-legged one: nine horses that differ in build, mane and tail, markings and tack, and the unicorn, ram, yak,
  wax fox, antelope, ember lizard and elk (`head`, `body`, `foot`, `tail`, `maneStyle`, and `extra` pieces). `wader`,
  `capwalker` and `lampwalker` are the bird, the mushroom and the lantern. **The game lifts every rider by the same amount**,
  so every mount carries its saddle at `SEAT` (2.13): `steed` works the leg length out from the bulk, and a heavier body
  gets shorter legs.
- The other three peoples (`<class><0-2>_varr`, `_grael`, `_sallow`): the same class models with that people's skin
  and build, plus horns, pointed ears and a tail (Varr); a stone brow, shoulder rocks and embers (Grael); lit eyes (Sallow).
- Area versions of people (`<kind>~ashen`, `~spectral`, `~gilded`, `~verdant`): `rig.js` rebuilds them from the plain
  kind in the area's colours, and `classes.js` adds a halo and gold caps, wisps, embers, or moss and flowers.
- Sample pages: `samples/style-takes/` (people) and `samples/beasts/` (every beast, six to a row; `?from=N&to=M`,
  `&tall=1` for the big ones).
- Still on the older pass (`rig.js` `person`, `creatures.js` `quad` and `soft`, which round off the game's own models):
  the fire, water and storm elementals, the Binder's and Druid's pets, horses, and all of Stars Beneath.
- Buildings, walls, trees and rocks are merged into one mesh per zone by the game and cannot be replaced from here yet (see "Props" below).

## Props (art step 6)
Every area has its own style of thing. A prop is any entity that is not a creature and whose kind is in `PROPS`: gathering nodes, crafting
stations, furniture, festival pieces, quest objects, graves, wagons, waystones, mailboxes.
- `models/propkit.js`: the 19 area **styles** (`STYLES`: wood, stone, metal, cloth, accent, glow, leaf, a *dress* and a *motif*), `styleOf(zone)`
  (every land, dungeon and raid is listed by area in `LANDS`; `x_` and `h_` versions follow their base zone), `dress()` (what the land does to
  a thing left in it: snow, moss, barnacles, ember cracks, bones, glow-caps...), `motif()` (the land's mark: rune, rope and anchor, crown,
  star, moon...) and the shared parts (barrel, crate, book, candle, flame, lantern, wheel).
- `models/props.js`: ore veins, herbs, fish, the eight stations, waystones, wrecks, wagons, dungeon doors, bells, ward stones, and the register:
  `PROPS[kind] = [(style, variant, o) => model, variants, fit, entity => what it is, amp]`.
  - `variants` is a number, or `{ what: n }` when only some looks of a kind vary. A thing keeps the variant its id gives it.
  - `fit`: `'h'` scales the model to the game model's height (default), `'w'` to its width (flat and wide things), `0` leaves it as built.
  - The fourth entry names **what the thing is**, because the game uses one kind for many things. An `oresilver` node is drawn by its
    material (`prop.node.mat`: silver, crowngold, voidiron, moonsilver...), and the stand-in kinds by a word in the entity's name.
  - `ORE` has a look for every ore in the game and three more (`gold`, `platinum`, `mythril`) for when the game has them: give a node that
    material id and it is drawn. `HERB` is the same for herbs.
- `models/furniture.js`: 22 pieces x 4 peoples (the hero's race) x plain or rich (rich in a guild hall or on a private plot) x the area of
  the house's town. `kit()` holds each people's way of building. `tree(style, variant, size)` is the tree of each area, ready for scenery.
- `models/propsfar.js`: festival pieces (8 of each), the level 36 to 50 objects (lit and unlit pairs share a shape), quest objects,
  battleground pieces, mailboxes, and the giants who stand about as people.
- `models/things.js`: about ninety things drawn by name for the stand-in kinds `cache14`, `altar14`, `carving14`, `lampwreck14`, `console14`,
  `salvage14`, `opengrave`, `lorebook`. To give a new quest thing its own look, add a builder to the kind's table and a word to its `_OF` list.
- The switch is in `beastkit.js`: the kind becomes `art:<kind>@<style>[:<people><R|P>][~<what>]#<variant>`. When the game changes a thing's
  kind (a shrine lit, an egg broken) the art layer follows; switched off, it hands back the game's current kind.
- Not yet possible: houses, keeps, walls, gates, trees and rocks. They are plain geometry functions merged per zone by `mergeBuilt` in
  `world.js`. The hook they need from game development is written out in the project doc `claude/art-props-plan.md`.
- Graphics: Low, or New art switched off, shows the game's own models.

## Scenery (art step 7)
The game asks `window.__G.SCENERY[name](zone, ...args)` for a geometry before it builds its own house, wall, tower, tree, rock or
landmark (Build 18j). `scenekit.js` puts the art layer's builders there while the art is on (and Graphics is not Low) and calls
`__G.rebuildScenery()` when that changes. Geometry comes from `bake()` with every point set to part 0 (scenery does not move), and
`soften()` turns down the glow of big lit faces (a lantern's pane, a pearl), which would bloom into a white blob in a dark land.
- `models/scenery.js`: houses, town walls and towers, trees, and the shared shapes.
  - `house(style, n, o)`: twelve shapes that must not look alike. Eight plain (cottage, jettied gable-front, round tower house, L
    with a cross wing, catslide, great roof on knee walls, shop with a bay, twin gables) and four strange (`oddHouse`: a home under a
    mound with a round door, a tower of rooms each bigger than the one below, a house in a great tree, two houses joined by a room
    over an archway). Built from `body` (leaning walls), `roofAt` (sagging, flared, prowed or hull roofs from `roofGeo`), `turret`,
    `win`, `door`, `chimney`. `o` is what the game asked for: footprint `w` and `d`, `h`, `floors`, `stone`, `sign`.
  - `HM`: how each area builds (`manner(S)`; an area not in it builds the Vale's way in its own colours). `wall`, `tower`.
  - `treeOf(style, which)` for the game's three tree lists; `SP` the kinds of tree, `MIX` each area's three. The game draws every tree
    of a list with one shape, thousands of times: keep a tree under about 900 points.
  - Shapes: `frust` (leaning block), `roofGeo`, `strut`, `tube` (a bent tapering tube: fangs, ribs, boughs), `bow` (a tube bowed
    through three points), `crescent`, `gable`, `wedge`.
- `models/homes.js` and `models/homesfar.js`: the far lands' homes, stranger the nearer the moon. The game builds its later towns from
  `geo:tent` (small, about 4 x 4), `geo:hut` (middle, 6 x 5), `geo:hall` (big, 9 x 5, long side to the street), `geo:cavehouse`,
  `geo:icehut`, `geo:giantyurt` and `geo:stall`. `HOMES[area][size]` lists each land's own; `homeFor(style, size, n)` gives the next
  one, or for a land without strange homes a house in its own way of building, or a plain tent. To add a home: write
  `(S, v) => group` with the door facing +z and put it in `HOMES`.
- `models/landmarks.js`: `keep` (and the hordes' war lodge), `gate`, `gateDoor`, `citadel` (three hosts, the game's footprint),
  `BUILDING` (the five class buildings), `chapel`, `mill`, `hermitTower`, `dock`, `palm`, `cactus`, `rock`, `palisade` and `watch`
  (walls and towers of those who are not townsfolk, coloured for each host), and `PIECE` (kit9's small pieces: shroom, crystal,
  icerock, stalag, birch, hedge, fence, bones, totem, the three lamps, statue, banner, stonecircle, pylon, techtree).
- Not hooked (the game's own shapes): kit9's `nave`, `cells`, `winding`, and the town's temple, bank, fences and benches, which have no hook.

## Gear you can see (art step 8)
- `models/gear.js`: `dressed({ area, gear: { head, chest, legs, feet, neck, ring, weapon, off }, weapon, off, skin, hair, face })`
  builds a figure slot by slot; an empty slot shows plain underclothes. A piece is a set with a rarity (`piece(set, rar)`).
- `SETS[area][wear][context]` is a list of two sets: wear is the game's `armorType` (plate, leather, cloth); context is `story`,
  `dungeon` or `craft`. 19 areas, 342 sets. A set has a `kind` (plate, mail, leather, hide, robe, silk), three colours, and picks
  its own `hat`, `sh` (shoulders), `bd` (over the chest), `ws` (waist) and `back`, so no two in a land share an outline. The Vale's
  are written by hand; the others are put together from `LIB`, each land turning the lists its own way and colouring them from six
  strong colours of its own (its cloth, accent, leaf and light, and two from `WHEEL`). To hand-make a land's sets, write them into
  `SETS` above the generator, which skips a land that is already there.
- Rarity 0 to 4 adds trim, gems, bigger shoulders and a cape, then glow. `held()` draws the game's nine weapon and thirteen off-hand types.
- Which look an item gets: `setOf(item, wear)`. The land comes from the item's level (`BANDS`; levels 20 to 25 and 45 are shared by
  several lands, so the name decides), the context from `item.set` (dungeon), `item.crafted` (crafted) or neither (story).
  `lookOf(item)` is the look's id (also `window.__ART_lookOf`), for a wardrobe that collects looks.
- `gearkit.js`: in the MMO, pushes a function onto the game's `X.tick` list (so it runs after the game has set each kind) that gives
  the hero (`S.gear[S.heroCls]`) and each companion with a chest piece (`S.ext.cgear[name]`) a kind `gear:<class>:<hash>[_people]`,
  keeping the game's `^dye.skin.height` suffix. The class's own face and hair are read from its figure (`learn.face`). A shape
  change (a kind that is not the class's own) is left alone. Art off or Graphics: Low hands the class outfits back.

## Ability icons: one pictograph each, coloured by type (2026-12-03)
- Every MMO ability has a pictograph of its own: `mmo/art/icons.js` names one for each ability that used to fall back to its
  emoji's and so shared it (the `ab-...` names, drawn from `artkit/draw/specs.mjs`). `node artkit/draw/build.mjs` reports
  "same drawing" if two names come out identical; keep that at none.
- Twelve types, each its own colour (`TYPE` in `iconmap.js`, worked out by `typeOf` in `ui.js`): small hit, big hit, damage over
  time, heal, buff, weaken, defence, taunt, stun or control, slow or root, utility, ultimate. A hit is big if it is a finisher,
  has a cooldown of twelve seconds or more, or a cast of two seconds or more.
- A new ability with no entry in `icons.js` still gets its emoji's pictograph, and may then share: give it a line there.


## The last pieces (2026-12-03, art version 25)
After the dev chat's Builds 18k and 18l the art layer answers every scenery hook the game has.
- **Town, ruin and dungeon pieces** (`models/townbits.js`): `town:lamp|barrel|crate|bench|flowers|fence|cart|tree|cells|temple|bank`,
  `ruinwall` (also `dungeon:wall`), `pillar`, `dungeon:keephall|cryptdoor|minehead|hut|support|lantern`. Each is built to the
  size of the game's own piece and in the land's colours; ruin walls carry moss, snow or a little light by land.
- **Ground** (`scenekit.js`, `HOOKS.ground`): each land gets a ground picture by kind (grass, sand, snow, marsh, dust, rock; dungeons
  get flagstones) and patchy colour over the game's own colours. The game lays a ground picture once over the whole land unless the
  picture says otherwise, so the hook reads the land's size from the points it is asked to colour and sets `map.repeat` itself.
  Known gap: with the art switched off inside a dungeon the floor keeps the art's picture until the dungeon is entered again.
- **Trees**: the second of each kind is an old tree (roots, the stub of a lost limb), the third has a sapling and a stone at its foot.
- **Weapons by land** (`models/gear.js`, `FAM`, `guard`, `topper`, `landHeld`): 13 families of smithing (knight, wild, bog, bone, frost,
  fire, gear, sea, crystal, lamp, void, moon, sky) each with its own blade, guard, mace/staff/wand head, bow tips and shield. A set
  knows its land (`set.land`). Legendary weapons carry a vein of light and three motes; a boss's own piece (`item.named`) carries a
  sash and teeth on the chest and a ribbon on the weapon.
- **Other players** (`gearkit.js`, `fakeGear`): every fake player is dressed for their level in one set of the land that level
  belongs to, with a weapon of their trade. One new look is built per tick, so a crowd arrives a few at a time.
