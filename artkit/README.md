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

## Scenery (art step 7, sample so far)
The game asks `window.__G.SCENERY[name](zone, ...args)` for a geometry before it builds its own house, wall, tower, tree or rock (Build 18j).
- `scenekit.js` puts the art layer's builders there while the art is on (and Graphics is not Low), and calls `__G.rebuildScenery()` when
  that changes. Geometry comes from `bake()` with every point set to part 0, because scenery does not move.
- `models/scenery.js`: `house(style, n, o)` (eight shapes that must not look alike: cottage, jettied gable-front, round tower house, L
  with a cross wing, catslide, great roof on knee walls, shop with a bay, twin gables; built from `body` (leaning walls), `roofAt`
  (sagging, flared, prowed or hull-shaped roofs from `roofGeo`), `turret`, `win`, `door`, `chimney`; `o` is what the game asked for:
  footprint `w` and `d`, `h`, `floors`, `stone`, `sign`), `wall`, `tower`, and `treeOf(style, which)` for the game's three tree lists (needle, broad-leaved, bare). `HM` is how each area
  builds its houses, `MIX` its three trees. Trees are drawn in their thousands: keep each under about 500 points.
- Four more shapes after the eight (`oddHouse`, 9 to 12): a home dug under a mound with a round door, a tower of rooms each bigger
  than the one below, a house in a great tree, and two narrow houses joined by a room over an archway. A town cycles through all twelve.
- `models/homes.js`: the far lands' homes, which get stranger the nearer the moon. The game builds its later towns from `geo:tent`
  (small, about 4 x 4), `geo:hut` (middle, 6 x 5) and `geo:hall` (big, 9 x 5, long side to the street); `home(style, size, n)` gives a
  land's own. `HOMES` lists them by area; an area not in it keeps the game's shapes. So far: the Wound (`void`: a home hung from a
  hooked thorn, a rib tent, a hollow fang, a house held in five claws, a rib hall, a hall with a broken floating spire) and the moon
  lands (`moon`: pavilion, tusk-mast tent, crescent tower, bulb dome, twin-spire hall with a bridge, moon-boat hall on arches).
  Shapes for these come from `tube` (a bent tapering tube through points), `bow` (a tube bowed through three points) and `crescent`.
- Hooked so far: `townhouse`, `wall` and `tower` (human towns), `pine`, `oak`, `dead`, and `geo:tent`, `geo:hut`, `geo:hall` where the land has homes of its own. Still the game's own: keeps, gates, citadels, the
  class buildings, rocks, palms, huts, docks, chapel, mill, and everything in kit9's `GEO` table (`geo:<key>`).
