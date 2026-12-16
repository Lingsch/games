# Saltmarrow and the coast

This study adds 101 game GLBs to the existing coastal art. Use the three inventories in `bundles/` to locate each file, verify SHA-256 and see its triangle count. The 16 zip archives contain 46,826,392 bytes of GLBs before compression. Each file uses one indexed primitive. Budget near and distant meshes separately.

| Set | Scope | Game GLBs | Draft placements |
| --- | --- | ---: | ---: |
| interiors | 14 town rooms and 13 surrounding rooms | 27 | 863 |
| tideline | Roof and rear details at all 27 sites, paired work bays at the 13 outlying sites | 54 | 410 |
| harbour | Three split piers, two hoists, one compass and the lighthouse | 20 | 72 |

## Gameplay handoff

Use a **disposable development checkout** of Lingsch/games at 29e8a255f7086faf4266eed4897d58ac2d21aba0 (16.17). Keep vendor, b, d and salt assets. Run these commands from this study directory, with GAME pointing at the checkout's wayfarer folder.

```sh
python3 integrate.py "$GAME"
node parts.mjs "$GAME"
node check.mjs "$GAME"
```

The installer extracts into local game/, copies the indexed GLBs under the target art/ folder and edits only js/art.js and js/places.js. Review the diff before porting. For extraction alone run `python3 unpack.py`. Never remove the base buildings, original 14 salt fronts, runtime furniture, stock, quest lamp, pier platforms or fallback shell. The house controls both of its detail layers. Town fronts retain their original colliders. Only the peripheral village work bays gain low colliders, disabled when hidden. Public decorations share the underlying scenery. The lighthouse holder sits 11 metres above its base.

The headless tests compare the room inventory to the pre-overlay survey, load rooms, toggle fallback and optional room upgrades, sample 25 points along each entrance, switch near and far under desktop and touch settings, and check burned Gullsend, fishing positions, boat exclusions and lighthouse state. The exterior tests isolate each site. Test dense streaming, shadows, actual camera views, damage, quest playthroughs and frame time on hardware before release.

## Object review and retrofit flags

Every room has an in_KEY.objects.json file. Each other layer has a KEY.exterior.objects.json file. Use the manifest anchor and cell with the ID. Building-local placements share the existing rotated holder. Public placements are in Vale cell coordinates, while their packed meshes are local to public.json. All 64 manifests remain draft. The 674 loose objects and 671 fixtures include artwork for existing exits. No new item, theft, quest, save or shop rules are enabled.

The GLB node extras.parts table records first index and index count for each object. visibility.mjs demonstrates reversible removal without editing shared vertex data. It follows parent links, leaving support relationships to gameplay physics. Apply persisted visibility again after every distance switch. For independent transforms rebuild the individual nodes below or extract ranges with their measured pivots. Bind one existing exit per room. Assign canonical IDs and test save, pickup, affected supports and collision before promoting new rows. Dynamic lighting should follow separate glow pieces. The sample installer only renders the art.

* The 14 original salt fronts already have draft separated source in ../interactive-v1/retrofit. Keep those records separate from the new roof and rear sets. The originals still require gameplay state binding.
* The original pier decks, hoist loads, tower body, boats, market stalls and legacy room furniture remain in the game. Separate those base meshes before making their fixed parts movable. Existing pickups, rental chests and stations stay under game control.
* This batch covers the surveyed enterable buildings and selected public landmarks. Forts, offshore ruins and ships have no new shells in this batch.

## Editable source

Use Blender 4.3.2 with the sibling vale-inn study present. From this directory run `sh build.sh /path/to/interactive-objects.schema.json` with Python jsonschema installed. The three generators write split, editable source GLBs under work/ and packed GLBs under game/. The clean Blender reimport test measures each placement, moves or pivots it and checks neighboring transforms. Packaging replaces archive inventories. Keep the generated work and game directories out of Git.

inventory.json and roofs.json are frozen inputs. To resurvey, run `node survey.mjs "$GAME" survey` then `node roof-survey.mjs "$GAME"` on an unmodified game checkout and review differences first. Review the measured public positions and bay depths manually if the terrain or building models change. The original inventory was captured on 16.16 and checked against 16.17.
