# Interactive retrofit | Odda, Halwick and Saltmarrow

December 15, 2026. Art source delivery for Gameplay review. Use the revision containing this file. The input generators are from art 834255016f252cab431cda10502d0092a3413c21. The Admiralty input and loader are from main b73483a5cc1210e8ac1514c92c03c48b0c1536c0. The active stock comparison uses gameplay f735e43daa6666ab351000b65461d35044a62c8e.

## What to import

Each numbered ZIP is an independent set of unjoined Blender exports. The adjacent JSON files contain measured glTF placements in metres. Use inventory.json to find per-asset hashes, counts and sizes. Keep the 43 drafts in development source. Replacing live models directly will duplicate objects or lose lighting. Preserve the ready eight-apple Gameplay model and the existing fallback.

| Scope | Models | Placements | Triangles | Unbatched primitives | Source bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| rooms | 14 | 590 | 271,891 | 1,644 | 14,489,412 |
| halwick, including Odda’s street | 15 | 336 | 147,198 | 1,044 | 7,795,600 |
| saltmarrow | 14 | 398 | 304,502 | 819 | 17,258,816 |

Primitives approximate unbatched calls for one pass. These are authoring costs. Batch fixed architecture, share equivalent repeated stock, and profile any release build independently. Fixed architecture is outside placement counts. The previous [Odda interior](../../vale-odda/README.md) has 113 placements and remains a separate source.

### Odda’s stock

The room source and Gameplay subset agree on the eight apple records except for the actions Gameplay enables. Keep apple_01 through apple_08, in_store_i10 and all seeded objects in their existing scopes. No generated shop order, prices, buybacks or saves change here. The 60 street placements include street_apple_01 through 12 and street_pear_01 through 12. They have separate placement identities, without commerce or theft rights. The fruit now rests on open trays. Use bins.proxies.json for the bin floors and sides. The other placements include jugs, rolls, brooms, lamps and removable drawer faces. Check the outdoor pair street_apple_07 and street_apple_08 with bin_01.

### Halwick

Keep the existing Vale building transforms, threshold targets, room cutaways and procedural fixtures. Room keys are in_KEY. Existing exit bindings refer to the room exit trigger. No new doorway or lock is required. Owner keys are in rules.py. Check each room against the original generated object order before proposing additional actions.

* The Wrong Cat retains the original runtime exclusions for supper items, dice and the bar service. Preserve rentals, the resident cat and bryndice. Coalhand keeps the existing workstation and storage. The new parts include order tags, rims and the display wheel.
* Keep the Watch evidence chest, Temple blessing and alms, bank storage, Registrar desk, tannery rack and Hobb crafting targets. Dispatch letters, seals, daybooks, dye samples, gears and spools are independently addressable. Clocks remain displays.
* Tallow, Holloway, Marsh, Mott, Wenlock and Dyer keep existing homes, stock and lock behavior. Board pieces, loose cards, beads, pigment jars, dye, cloth and lamp glow can be isolated. Preserve Holloway’s existing dice and ale and Marsh’s ledger. Mott’s original approach still needs its left-hand access check.

### Saltmarrow

All fourteen original frontage anchors retain their building-local coordinates. Keep saltfronts.js tile order, ground footprint and light ownership. Highlights include the paired chapel bells and clappers, tea and cups, Rose’s letter, nets, shutters, salt trays, rope works, cases, planks, lamps and forge display. Salt Cellar fill comes out as one portion per bin. The three Admiralty rims use the fixed deck as their floor. The recovered near mesh contains 75 individually paired citrus and leaves, four lantern bodies and four glow inserts. Keep the tower clock with the existing building. The quay retains the shipped vertex colors and needs a fresh contact-lighting pass for movable stock. No permanent new contact maps were baked.

## Reproduce and check

Run in this directory with Blender 4.3.2, NumPy, jsonschema and Node 24. GAME points to a checkout’s wayfarer directory. SCHEMA is interactive-objects.schema.json on wayfarer-handoffs. STOCK is wayfarer/art/objects/in_store.objects.json on the Gameplay revision above.

1. Run `python unpack.py` to verify all archives and populate work/. For a fresh generation instead, run `bash build.sh "$GAME"`. Keep source line numbers pinned. The span selectors in rules.py identify parts within the original generators. Review selectors before changing those sources. Blender may vary binary metadata on rebuild.
2. Run `bash test.sh "$GAME" "$SCHEMA" "$STOCK"`. Schema and dependency checks cover 44 manifests. Clean Blender imports verified source positions, bounds and isolation for all 43 new models plus Odda’s previous interior. The Three.js check tested all 1,324 new placements, parent transforms and visibility on fresh loads. The stock check compared eight active records and tested support heights for 24 street fruits.
3. visibility.mjs is a reference adapter for the authoring scenes. A parent follows its assembly. Support describes a resting surface. Resolve support changes through Gameplay before moving a loaded table. Persist state by cell, anchor and ID. Never layer a source mesh over its joined original.

## Release gates

These are drafts. A drawer face requires a tray and cavity before real opening. Check bottle interiors, fill limits, hinge sweeps and clearance in play. Keep existing poses and query bounds until Gameplay reviews bindings. Distant models, contact sheets, collisions, lights and prompts remain owned by the original runtime. For stateful release, rebuild near and far from the same placements, exclude movable parts from fixed occlusion and disable linked lights and proxies on removal. Exercise fallback, damage, purchase, reload, live cameras and performance before enabling the replacements. Source tests do not cover those gameplay and rendering checks.
