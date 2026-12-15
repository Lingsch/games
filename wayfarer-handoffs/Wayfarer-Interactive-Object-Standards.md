# Wayfarer interactive object standards

**Version 1 · December 15, 2026 · Art and Gameplay**  
[Gameplay Design Bible](Wayfarer-Gameplay-Design-Bible.md) · [Copyable example](odda.objects.json) · [JSON Schema](interactive-objects.schema.json) · [Art handoff](Wayfarer-02-Art.md) · [Gameplay handoff](Wayfarer-03-Gameplay.md)

**Use this for the next Blender batch.** If a player or NPC can move, use, empty, read, damage or change something, keep that object independently addressable in the editable source. Test by removing one item. Nothing else should disappear with it. No copy or permanent shadow should remain.

This is an authoring and handoff standard. Build 16.14 does not consume these manifests. A prepared model still needs Gameplay integration before it can respond in play. Continue the existing release process for working assets. Preserve current gameplay objects and never introduce a second pickup for the same physical item.

## 1. Start a room

1. On `wayfarer-art`, follow the [existing study layout](https://github.com/Lingsch/games/tree/2a3265b85aaa09311ed8085adc8b247bcdc82dde/wayfarer/art/studies/vale-homes-02). Keep the editable Blender file or reproducible generator. Add one `<cell>.objects.json` beside the source per room. Keep street placements in a separate `<building>.exterior.objects.json`. For generated sites, retain stable local IDs on each template.
2. Read [places.js](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/places.js), [homes.js](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/homes.js), [data.js](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/data.js) and the relevant quest code on current main. Inventory the existing doors, locks, beds, items, lights, containers and stations before dressing the scene. Record exact keys and any unresolved matches.
3. Separate permanent architecture, movable objects, hinged or sliding pieces, and optional upgrades. Collections may be named Shell, Objects, MovingParts, Variants and Proxies. The manifest identifies the parts even if collection names change.
4. Copy [odda.objects.json](odda.objects.json). Change `stage` to `draft`, replace all example measurements, and name the actual cell, anchor and placements. The example is hypothetical. Its coordinates and proposed bin are not surveyed Odda geometry.
5. Hand Gameplay a source revision, manifest path, existing bindings, unresolved items and test results. Set `ready` when the source and manifest agree, checks pass and no bindings remain pending. Ready means prepared for integration. Gameplay records tested and released status separately.

## 2. Which pieces stay separate?

| Example | Authoring rule | Removal or motion test |
|---|---|---|
| Floor, plaster, fixed trim | Batch permanent surfaces. Separate any section that changes with damage or restoration. | A ruined wall cannot leave its pristine trim floating. |
| Table, chair, shelf | One movable assembly per piece of furniture. Keep the actual support surface usable. | Lift the chair alone. Clear the table, then inspect its top and underside. |
| Bin of apples, books, plates | One placement per visible loose article, even within an open container. Share geometry for repeated items. | Remove the middle article. Verify adjacent objects remain complete. |
| Bottle, mug, candle | Separate the vessel from changeable fill, stopper, flame or wick where applicable. Supply fill limits or state notes. | Empty, refill or extinguish without replacing the whole shelf. |
| Door, drawer, chest, shutters | Keep frame, leaf, drawer, lid and removable contents distinct. Give moving parts real pivots and limits. | Open fully without moving the wall or hiding access to contents. |
| Bed, curtain, lamp, station | Preserve existing use locations. Separate curtains, light sources, removable tools and consumables. | Show both states. Remove a tool without removing the workstation. |
| Letter, map, marked cup | Preserve all inspectable sides. Keep clue-bearing detail legible at examination distance. | Rotate to reveal the clue. A duplicate copy cannot accidentally inherit it. |
| Trees, rock deposits, plants | Supply harvestable parts or full and depleted variants with the same placement identity. | Switching state leaves no trunk, shadow or collision from a missing part. |

Tiny fixed details may share their assembly. A handle that only follows a drawer can be part of it. A key sitting on the drawer needs its own placement. Use linked mesh data or instances to avoid rebuilding the same object. Do not make one Blender file or one network request per apple.

## 3. Geometry and coordinates

- Work in metres at real game scale. Preserve the current room origin, building transform, plot, doors, walkable floor and camera cutaway. Apply scale to geometry and retain the intended pivot. Avoid mirrored or nonuniform object scale in exports.
- Record **exported glTF coordinates** in the manifest. Y is up. For standard Blender Z-up export, Blender (x, y, z) becomes (x, z, −y). Convert once. Inspect the exported transform when a generator already converts axes. Local +Z points toward the street on existing Halwick facades.
- A room uses its interior origin. A facade uses its building origin before world translation and yaw. A free-standing exterior uses cell coordinates. All placement transforms are relative to the declared space, even when a parent is specified. Export closed or resting poses. A loader deriving child-local transforms must remove the parent transform once.
- Set a resting object’s origin at the base center. Hinges turn around their pins. Sliding parts start at the closed position. Mark the grip separately. Include motion axis, sign, limits in degrees or metres and clearance in notes for moving parts. Model the back, bottom and newly exposed surfaces of anything players can lift.
- Keep picking bounds tight. Outline the open bin’s base and walls separately for collision. A solid box across its opening would prevent access to fruit. Supply lightweight proxies when a box would block a handle, leg gap or opening. Exclude authoring helpers from visible exports.
- Avoid permanent baked silhouettes, dark stains, reflections or highlights from movable props. Preserve contact shadow atlas tile order. Lamps, flames, contact shadows, collision and use targets must follow the correct variant and disappear when it does.

## 4. Manifest contract

Use [the v1 schema](interactive-objects.schema.json). One manifest describes one placement space. Each object has one record. Store the source path, revision and deviations in the study README.

| Field | Meaning |
|---|---|
| `version`, `stage` | Integer 1. Use example, draft or ready. Never import an example as live placement data. |
| `cell`, `space`, `anchor` | Exact cell key, then room, building or cell, then building key or stable cell anchor. Preserve case in existing game keys. |
| `id`, `asset`, `node` | Permanent local placement ID, reusable type such as food.apple, and exact unique source object or assembly name. Use lowercase snake_case for new IDs. Never derive identity from position, export order or Blender’s automatic suffixes. |
| `kind`, `actions` | Physical category and intended interaction verbs. Use the same verbs across batches. These describe capabilities. Gameplay resolves permissions, context, prompts and available actions. |
| `position_m`, `rotation_xyzw` | Resting origin in the declared space and a normalized glTF quaternion in x, y, z, w order. Identity is [0,0,0,1]. |
| `pivot`, `grip_m` | Pivot role and optional grip point relative to the object origin. Supply a grip for carried items. |
| `bounds`, `collision` | Object-local center and full positive dimensions in metres. Use solid for fixed obstacles, dynamic for movable bodies, query for targeting only, existing for game-managed collision. |
| `binding` | existing requires a verified reference to a game object, new proposes a placement, pending marks an unresolved match. A reference to an item type alone does not identify a particular placed item. |
| `owner`, `material`, `item` | Initial ownership hint or existing owner key, physical material and optional exact catalog ID. Use inherit for parent or room ownership, pending when uncertain. Never infer legal access from a mesh or label. Gameplay owns price, weight, permissions and current ownership. |
| `support`, `parent` | Local ID of the surface or vessel holding a loose item, or the assembly holding an attached part. A cup can leave its support. A drawer stays attached to its cabinet. Omit both for standalone items. |
| `requires`, `clue`, `notes` | Optional required state keys, Writing’s clue reference and instructions for state variants, proxies or unresolved behavior. List only verified flags. Complex conditions belong in existing game logic. |

Use the tuple **cell, anchor, placement ID** to identify an authored slot. Its physical occupant can move, be sold or be replaced. Gameplay must retain the occupant’s identity independently of its current location. Two apples may share `food.apple` and `f_apple` but never a placement ID in the same scope. Do not recycle retired IDs. Include an old-to-new mapping with any unavoidable rename. Keep legacy save IDs and generated object order intact until Gameplay supplies migration.

## 5. Compatibility with current builds

The [current room loader](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/art.js) swaps room geometry with the drawn fallback. The [current interaction code](https://github.com/Lingsch/games/blob/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js/game.js) tracks existing objects independently. A joined production GLB may remain a temporary visual export. Retain a separable source and an export path for individual parts before joining. Leave an existing game pickup out of the permanent shell. Never strip new scenery out of a live model until its replacement is available.

Only one representation should be visible at any level of detail. Never include a removable object permanently in a distant mesh if the player can see its absence. Use a state-aware group or omit that detail at distance. Preserve the current shading, vertex colors, bevels, stylistic scale and original architecture. Report triangle counts, bytes and draw calls for comparison. No new fixed performance budget is implied.

## 6. Next Halwick batch

| Site | Verified baseline at [d22778c](https://github.com/Lingsch/games/commit/d22778c1c32406df7ced4189014af100775ffae9) | Art checks |
|---|---|---|
| Weaver House | Building `houseF`, room `in_houseF`, owner `tobin`, lock 1 | Preserve case and ownership. Separate any loose spools, cloth or tools added. Keep the door and bed accessible. |
| Wallside House | Building `wallside`, room `in_wallside`, lock 3, purchase flag `ownWallside` | Check unavailable, purchased and furnished layouts. Leave existing hearth, chairs, table, cup, candle and storage available. Never assume the initial owner value grants entry. |
| Wallside upgrades | `wallsideAlch`, `wallsideRune`, `wallsideBox`. The optional strongbox uses `home_wallside_box`. | Check all eight furnishing combinations after purchase. No extra permanent chest, rune bench, alchemy table, shadow or invisible obstacle in an unpurchased slot. |
| Odda’s first integration test | Room `in_store`, owner `odda`, catalog apple `f_apple` | Use two identical apples as a precision test. Audit actual stock and any baked fruit before adding a new placement. |

## 7. Acceptance checklist

**Art before handoff**

- [ ] Validate the JSON against the linked Draft 2020-12 schema. Confirm placement IDs and node names are unique, all local references resolve, no parent cycles exist and each quaternion has length one. The schema alone cannot check these relationships.
- [ ] Reimport into a clean scene. Hide one object, move its neighbor and operate each moving part. Check both camera angles, exposed faces and empty surfaces.
- [ ] Check thresholds, approach routes, sight lines, interaction points, seating and upgrade clearance. Report missing bindings explicitly. Preserve editable geometry for anything still awaiting code.
- [ ] Provide the exact art commit, study path, manifest, existing gameplay references and results. Mark any test that requires future integration as pending.

**Gameplay after integration**

- [ ] Aim at either apple, move one by hand or Far Hand, rotate and place it, then leave and reload. Confirm one copy, correct owner, no stale prompts and no duplicate inventory.
- [ ] Compare purchase, witnessed theft and return. Test the identity of a replaced item and independence of a discovered clue from the physical copy.
- [ ] Change distance and graphics settings, simulate missing models and return to the room. Verify visible geometry, collision, prompts, light and ownership agree, including old saves.

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
