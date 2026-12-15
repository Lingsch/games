# Halwick • The market streets

Nine proposals for the opening town. Source architecture and coordinates come from Wayfarer 16.4. Each business retains its own building. These are review assets on the art branch, separate from the playable Saltmarrow update.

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

Each plot has six editable groups in each detail collection. Only the close groups render by default. The 18 GLBs include additions in the building's local coordinates. The base buildings and the Courier remain in the Blender study. The combined close sets have 123,984 triangles. Distance sets have 41,626. All exports were reimported and checked. Before any release, check them in play against existing market stalls, paths, door targets and people.

### Rebuild the study

Start in the source folder with Halwick-base.blend. Run Blender with render.py from that directory. The script reads street.py and tools.py. Use RENDER=0 to skip images, OUT to choose an output directory, and WIDTH and SAMPLES for render quality. It exports the models and saves a separate project. Run verify.py against the new project from its output directory to compare frame markers and reimport the models. The optional decode.mjs and base.py recover the architecture from the game and the Saltmarrow source if the base ever needs rebuilding.
