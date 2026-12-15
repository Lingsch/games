# Halwick • The market streets

Nine proposals for the opening town. Source architecture and coordinates come from Wayfarer 16.4. Each business retains its own building. These are review assets on the art branch, separate from the playable Saltmarrow update.

![Nine Halwick shopfronts](Halwick-Market.jpg)

### Lamplight revision • 15 December 2026

Use this folder as a complete set, replacing the earlier preview in a fresh test checkout. The Wrong Cat and Odda’s now have hanging lanterns. Hobb’s has a shallower clock case, enamel details, a crescent pendulum and revised clearance. Its clock and orrery share a tight lane. The full clock is visible on the approach from the left. Standing directly at the threshold can crop the display. The 78-degree review camera at Hobb’s is for stills only. The usual 52-degree follow camera stays unchanged.

Eleven light anchors serve six sites. The bank, tannery and registrar retain existing lighting. Preview/halwick.patch connects the art and allows a per-lamp strength, with the original strength as default for Saltmarrow. The existing night fade, distance limit and three-light selection remain in use. The shared contact texture and the new tile coordinates must travel together.

### Blender views

Open Halwick.blend in Blender 4.3.2. Select a timeline marker and use camera view. The Courier moves to the new site at each marker. Frames between markers are for positioning. The nine businesses are shown on a neutral surface so the frontage can be assessed independently of the rest of the town. The camera does not represent a normal player view.

| Frame | Plot | Study |
|---:|---|---|
| 1 | inn | Two cats at The Wrong Cat, with a supper board, fresh rolls and mugs of cider |
| 13 | temple | Four jewel reliquaries, votive stands and limestone arches |
| 25 | bank | An assayer's balance, two strongboxes and a row of counting ledgers |
| 37 | store | Orchard bins, cloth bolts, brooms and glazed pitchers |
| 49 | smithy | Glowing coal bed, quenching tub and a pair of wagon wheels |
| 61 | watch | Patrol map, pigeon loft and message table |
| 73 | registrar | Five house seals, an open ledger and pigeonholes for deeds |
| 85 | tanner | Stretched hide, two dye vats and six pairs of boots |
| 97 | hobb | Clockwork, a cuckoo and a miniature orrery |

Each plot has six editable groups in each detail collection. Only the close groups render by default. The 18 GLBs include additions in the building's local coordinates. The base buildings and the Courier remain in the Blender study. The combined close sets have 133,702 triangles. Distance sets have 44,702. All exports were reimported and checked. Renders contains the full-size Blender views. The F numbers on the review sheet match the camera markers.

### Rebuild the study

Start in the source folder with Halwick-base.blend. Run Blender with render.py from that directory. The script reads street.py and tools.py. Use RENDER=0 to skip images, OUT to choose an output directory, and WIDTH and SAMPLES for render quality. It exports the models and saves a separate project. Run verify.py against the new project from its output directory to compare frame markers and reimport the models. The optional decode.mjs and base.py recover the architecture from the game and the Saltmarrow source if the base ever needs rebuilding.

### In-game preview

The Preview directory contains a small optional overlay for a disposable checkout of Build 16.5 at a1d1d7d. This overlay adds near and far models, a shared shadow texture and 24 collision boxes. Keep it separate from a live installation. From the root of that disposable game checkout, set P to the absolute path of this Preview folder and run the following commands with Python, Playwright and Chromium available.

```sh
git apply --check "$P/halwick.patch"
cp -R "$P/wayfarer/." wayfarer/
git apply "$P/halwick.patch"
python "$P/inspect_streets.py" "$PWD" /tmp/halwick-desktop
python "$P/inspect_streets.py" "$PWD" /tmp/halwick-touch phone
```

The check compares the original straight approach against the same route with displays active. It tries 41 approach angles at each shop, opens and exits the interiors in an isolated test save, and exercises both model levels. The eight broad streets allow a straight approach from five metres. At Hobb’s the opposite building intrudes between 4.25 and 5 metres with or without these displays. Approach from the left. The regular follow camera stays inside the lane. The review camera for this location uses a shorter distance and a wider field of view.

Before a public release, check crowds at market hours, evening lighting, saved games in town and frame times on a physical phone. The public game has not been changed by this preview.
