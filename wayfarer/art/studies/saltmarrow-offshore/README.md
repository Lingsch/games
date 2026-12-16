# Saltmarrow coastal landmarks and vessels

Art branch delivery for [Build 16.18](https://github.com/Lingsch/games/commit/46f55cfaf6d69dee093e195b4803c428a67bb7fd). Gameplay owns integration and deployment. The study contains 39 static sites with 78 indexed, vertex-coloured GLBs. Each has a near and distant mesh with the same placement IDs.

| Area | Sites | Scope |
| --- | ---: | --- |
| Kell and Grimhold | 10 | Both keeps, banners, stair surrounds, eight individual tower crowns fitted to the original seeded heights |
| Ships and wrecks | 7 | Three Saltmarrow vessels, Blackwater's moored ship, the Shoals wreck and two coastal wrecks |
| Offshore | 7 | Mourne gate, keep, crown and landing, Blackwater landing, Gull Isle and Shellhome Grotto |
| Saltmarrow waterfront | 9 | Three market stalls, Admiralty board, fountain and four cargo stacks |
| Gullsend | 6 | Jetty, three fishing boat outfits and two net racks |

## Development install

Run from this directory with GAME pointing at a disposable copy of wayfarer/ with its sibling vendor/ directory. To combine both Saltmarrow deliveries, run the earlier saltmarrow-tide installer first. The coast installer also works alone.

```sh
python3 integrate.py "$GAME"
node parts.mjs "$GAME"
node check.mjs "$GAME"
```

The installer checks source anchors and archive hashes, writes art/coast and modifies js/art.js, js/harbour.js and js/saltplaces.js in the target. Inspect the diff before merging. For extraction only use `python3 unpack.py`. bundles/coast.json records paths, ZIP membership, SHA-256, triangle counts, byte counts and placement counts. Ship the unpacked GLBs. Total uncompressed size is 12,259,240 bytes. Near and distant versions each use a single indexed primitive per site. The separate coast budget allows up to four close sets on desktop and two on touch at default quality. Profile the combined scene on hardware.

15 original meshes are isolated and hidden only when a replacement loads. The other 24 sets add detail to existing architecture. The original wreck code applied roll after world translation, rotating the wrecks around the map origin. The development installer moves the roll to each vessel's own origin, including fallback. The two coastal colliders retain their original yaw and position. Check waterline and boat clearance visually. The player's ship and scripted fleets remain under saltfleet.js.

## Object standards and open work

coast.json records original terrain samples, anchors, yaw, roll, nearby gameplay objects, platforms and boat exclusions. The yaw and roll are baked into geometry. Only translate the GLB holder by origin. Every KEY.exterior.objects.json uses Vale cell coordinates. The 175 placements comprise 64 loose articles and 111 fixtures. They remain draft. The object ranges on each node live in extras.parts. Apply saved state again after distance changes. The installer renders artwork only.

* Existing fortkelldoor, fortgrimdoor, mournekeep and grotto triggers retain their original locations and conditions. Gull Isle's gullchest retains lock 2. Preserve the original fountain well and Admiralty Notices board triggers. The new sheets contain no authored quest text.
* Assign market ownership and catalog IDs before enabling trade or theft. The 27 display articles sit in nine open trays. Model tray floors and rims separately for collision. Bind only after confirming there is no duplicate stock. Keep the twelve sealed cases separate from the admiral's seven existing containers. Replace stack collision if the cases become movable.
* Remaining retrofit risks include the old masonry and stair surfaces, fixed pier planks, small boat hulls, rack cloth, fountain water, landscaping and the separate playable and scripted fleet models. Match existing destruction, harvesting, lighting and storage states before making those parts movable. This study leaves those systems intact. Seal Rock has no base ruin in the surveyed game.
* The Blender checks cover clean imports, object transforms and isolation. Three.js verified every index range, reversible removal, and near placement bounds within 0.3 mm. Headless integration checked 37 nearby objects, approaches, platforms, boat exclusions, desktop and touch swaps, market detail limits, Gullsend fire state, graphics toggles and simulated file failure. The coast checks passed on clean 16.18 and again after the previous Tide installer. These checks isolate coast slots. Combined frame rate, visual review, save persistence, weather, quest progression and handheld play remain open.

## Rebuilding

Keep sibling studies saltmarrow-tide, vale-inn and interactive-v1. Use Blender 4.3.2, Python with jsonschema and Node 24. Run `sh build.sh /path/to/interactive-objects.schema.json`. The generators retain editable single-object sources in work/ and prepare runtime meshes under game/. Both folders are generated locally. To refresh coast.json on an unmodified checkout run `node sites.mjs "$GAME" capture`. Review each terrain and geometry change before rebuilding.
