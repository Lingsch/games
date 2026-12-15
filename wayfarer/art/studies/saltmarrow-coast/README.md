# Saltmarrow • Upper town and fishing coast
Wayfarer art study, December 15, 2026

Open Saltmarrow-Atlas.html in Chrome or Edge. It works offline. Choose a location for a still render, select Explore 3D to rotate or zoom, or select Town view and choose a numbered pin. Toggle Street details to compare the existing architecture with the new props. Dusk changes the browser lighting. The Distance props control changes the selected display. The atlas uses the lighter buildings throughout and simplified lighting. Select Artwork to see the Blender renders.

## What changed

The new pass covers the chapel, three town houses and four shoreline homes. The existing buildings remain on their original plots. The Courier stands at each site for scale. Six mesh groups per site appear at two detail levels. All 16 new models were reopened in Blender and their triangle counts were checked against their GLB indices.

| Location | Plot | Blender frame | Close triangles | Distance triangles |
|---|---|---:|---:|---:|
| Chapel of the Tides | schapel | 1 | 26,748 | 5,146 |
| Harbour House | shome | 11 | 18,588 | 2,986 |
| The Quiet House | squiet | 21 | 19,840 | 4,210 |
| Rose’s House | srose | 31 | 33,356 | 5,677 |
| Netter House | shouseA | 51 | 45,438 | 5,618 |
| Gale House | shouseB | 61 | 17,017 | 2,378 |
| Salter House | shouseC | 71 | 14,200 | 3,676 |
| Rope House | shouseD | 81 | 24,426 | 3,910 |
| New totals | 8 locations | | 199,613 | 33,601 |

Distance props use 83.2% fewer triangles in total. These figures count only new meshes. The previous Chandlery batch had 14,380 close and 4,344 distance triangles.

## Details to inspect

- **Chapel of the Tides**. Two bells flank a pair of tide mosaics. Each has twelve glass panels echoing the circular window above the chapel door.
- **Harbour House**. A telescope looks past the porch rail. The two cups on the table belong to the best seats for watching the fleet come in.
- **The Quiet House**. A cedar reading alcove and a bamboo water garden share the shade beneath the silk valances.
- **Rose’s House**. A climbing rose arch spans the path. Look for a sealed letter tucked into the box and a little handcart loaded with flowers.
- **Netter House**. Weighted netting hangs between capped posts. Across the boardwalk, the willow pots are ready for the next tide.
- **Gale House**. A copper swallow perches above the striped wind sock. Cross-braced shutters and a stone wall shelter a bed of dune daisies.
- **Salter House**. The fill trough feeds shallow brine pans. Pale salt crystals collect in the finished trays below the guild banners.
- **Rope House**. A hand crank turns the winding drum. Dyed rope hangs on the drying frame above a row of colored bobbins.

## Editable scene

Saltmarrow-Full-Town.blend opens in Blender 4.3.2. Use the numbered timeline markers to switch between fourteen fixed cameras. The Courier moves to each matching mark. Each marker is a still composition. The sequence is intended for review, so stepping between markers produces cuts. Render the frame in Cycles for the authored materials and lighting.

The full and distance collections each hold thirteen displays, including the earlier Chandlery and Trades sets. The original Admiralty market is already part of the source scene. The full collection is visible by default. To inspect the reduced collection, disable the full collection in both the viewport and render and enable the distance collection in both. The scene and marker positions were checked after reopening the saved file.

## Asset placement

The new GLBs contain the six additions for each plot. Parent one variant to its corresponding building and keep the file's local transforms. The GLBs use Y up. Saltmarrow-Manifest.json gives the original Blender placement in metres, Z up, the camera frames and the glTF local bounds. Rows for the earlier sets are references to previous exports.

The Blender script Build-Coast.py regenerates this batch from the approved daytime Saltmarrow.blend. Use an empty output directory and a working copy. Example command from a writable directory

    blender -b /path/to/Saltmarrow.blend -P /path/to/Build-Coast.py

The script writes the GLBs and PNGs. Delivered JPEGs have additional noise reduction. The assembled scene contains all previous passes and can be edited independently. Lantern lighting in the browser is an approximation. Character collision, navigation, automatic detail transitions and performance in the live game are still untested. No game branch changes are included.

## Opening the repository copy

Download all five Studio.zip parts to one directory. Open Studio.zip.001 in 7-Zip and extract the two files together. The recombined archive SHA-256 is c2a5c9c6f4efd955e4aa956ed577b821cc35f5cb96ebb6170ac69574b59808fe. The separate GLB files can be loaded directly without extracting the studio archive.


The revised atlas fits all fourteen pins on a 412-pixel-wide simulated phone screen. Bells.jpg, Morning.jpg and Netting.jpg show three additional lighting studies in the assembled scene.
