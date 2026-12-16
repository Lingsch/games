# Interactive artwork | Retrofit register

Surveyed December 15, 2026 against [Build 16.14](https://github.com/Lingsch/games/tree/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/js) and [editable studies](https://github.com/Lingsch/games/tree/2a3265b85aaa09311ed8085adc8b247bcdc82dde/wayfarer/art/studies). No v1 placement files were present in those studies. This is a source audit. Model reimport, removal tests and runtime verification remain open. Preserve working models and game objects until replacements pass.

## Retrofit progress | December 15

[Retrofit package](retrofit/README.md) delivers 43 separable source models and draft manifests. Odda’s street, all 14 other legacy Halwick interiors and their fronts, and all 14 Saltmarrow fronts are included. The previous [Odda room](../vale-odda/README.md) remains authoritative for the full editable interior. Keep Gameplay’s eight active apples. All 44 manifests passed validation. Runtime lighting, matching distant variants, physical motion and interaction review are open.

The tables below are the original triage list. Weaver and Wallside already shipped in Build 16.15.

## Original delivery targets

Follow [v1](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Interactive-Object-Standards.md). Include the following files beside the next generators. Measure exported geometry before recording placements.

| Site | Required files | Gameplay baseline to preserve |
|---|---|---|
| Weaver | `in_houseF.objects.json`, `houseF.exterior.objects.json` | `houseF`, owner `tobin`, lock 1. Keep door, bed, hearth, storage, breakables and seeded items. Give loose sewing tools and spools their own IDs if added. |
| Wallside | `in_wallside.objects.json`, `wallside.exterior.objects.json` | `d_wallside`, lock 3, `ownWallside`. Preserve hearth and cook target, bed, table, two chairs, `x_candle`, `x_cup`, `home_wallside` and `home_wallside_d`. |

Check Wallside before purchase and all eight combinations of `wallsideAlch`, `wallsideRune` and `wallsideBox` after purchase. The strongbox uses `home_wallside_box`. Compare mesh visibility, prompts, collisions, lights and empty floor against places.js homeRoom and syncUps, and ownership against homes.js. Verify individual item references separately from catalog IDs. Preserve generated order and save keys.

## Halwick | 15 interiors and their frontages

Each row needs a placement inventory and a check for joined pieces, permanent shadows and duplicate gameplay objects. Split only independently changeable parts. Keep fixed details with their assembly. Prioritize Odda’s, then rooms with evidence, storage or functioning stations.

| Interior | Study | Retrofit target and regression check |
|---|---|---|
| Odda’s | vale-odda/shop.py | Orchard counter groups three bins of eight fruit. Split fruit with attached leaves, preserve open bin access and check bottles. Reconcile the single table `f_apple` with shop stock before the two-apple test. Never generate 24 new pickups automatically. |
| Inn | vale-inn | Check mugs, dice and lights against the runtime exclusions. Preserve `bryndice`, rentals and existing pickups. |
| Coalhand’s | vale-coalhand | Check wheel work, order tags and lamps. Preserve anvil, chest and trader schedule. |
| Watch-House | vale-civic | Separate dispatch letters from fittings. Keep evidence chest accessible beside bunks. |
| Temple | vale-civic | Separate candles and flames. Keep trim with pews, blessing and alms box accessible. |
| Mott & Nephew | vale-civic | Check daybooks and sliding drawers against bank storage. |
| Registrar | vale-trades | Separate papers and wax from dispatch slots. Preserve desk access. |
| Tannery | vale-trades | Separate hides from rack. Retain corrected rack target and bed clearance. |
| Hobb’s | vale-trades | Check tickets, gears and spools. Preserve crafting access. Clock remains display-only. |
| Tallow | vale-homes-01 | Check candles, pots and plants. Avoid duplicating the cat. |
| Holloway | vale-homes-01 | Separate board pieces, cards and dice. Match existing `x_dice` and `f_ale` placements. |
| Marsh | vale-homes-01 | Check bottle, model boat, reeds and ledger individually. Keep table pickups clear. |
| Mott’s House | vale-homes-02 | Check counting frame and topiary. Keep strongbox beside barrel. Check entrance from left and record existing straight approach obstruction. |
| Wenlock | vale-homes-02 | Check lamp, light and books. Retain shelf offset and book access. |
| Dyer | vale-homes-02 | Check cloth, vat contents and pigment jars. Preserve storage and cooking access. |

For the nine public fronts (halwick/source/street.py) and six home fronts (vale-homes-01 and vale-homes-02), inventory street goods, shutters, signs, lamps and contact shadows separately from interiors. Preserve contact.png, homes.png and homes2.png tile order. Compare both distance models with marketfronts.js and the fallback. A removed object must stay absent through every swap.

## Wider review

The [Saltmarrow inspection](Saltmarrow.md) found 14 joined frontage pairs. The new source splits are linked above. Its site inventory lacks per-object placements. Triage the shared building and prop libraries by use as each site comes up. Check harvestable resources for depleted states. Count reused meshes once for source work and record each placement independently. Fixed architecture, characters and effects need no automatic rebuild.

## Batch checks

Run from the studies directory with Python and jsonschema 4.18+. Point SCHEMA at interactive-objects.schema.json from the current handoffs checkout. Replace STUDY with the batch directory.

```sh
python interactive-v1/validate.py --schema "$SCHEMA" --ready "$STUDY"/*.objects.json
```

Omit --ready while authoring drafts. The checker rejects sample data, schema errors, repeated scoped IDs, repeated nodes within a file, broken references, dependency cycles, non-unit rotations, missing take/carry grips, missing hinge/slide notes and pending ownership or bindings in ready files.

Manually compare the file list to the sites, resolve game references, check all carried grips, measure bounds and motion limits, and verify nodes against a clean reimport. Remove one object, move its neighbor and test both views, every variant and both distances. Record source revision, binding map, deviations, triangles, bytes, draw calls and test results in each study. Gameplay owns integration, save migration and release tests.
