# Saltmarrow • Four trades

The December 15 pass covers four plots in the approved Saltmarrow HD layout. Each storefront has six prop groups and two detail levels. All eight GLBs were reimported into Blender 4.3.2. Triangle counts cover the new displays only.

| Location | Plot | Close | Distance |
|---|---|---:|---:|
| Shipwrights’ Hall | swrights | 9,147 | 2,371 |
| Iron Company Hall | scompany | 24,048 | 2,984 |
| The Salt Cellar | ssaltcellar | 15,429 | 2,681 |
| Anchor Forge | sforge | 17,072 | 2,596 |
| Total | 4 plots | 65,696 | 10,632 |

## Art review

- Shipwrights’ Hall has a striped clinker hull, launch cradle, timber, signal flags, wheel and mooring line.
- Iron Company Hall has a freight wagon, wheel assemblies, cases, ingots, gantry and casks.
- The Salt Cellar has a stall, scalloped awning, salt bins, tied sacks, scales and evaporation trays.
- Anchor Forge has a brick hearth, chimney, glowing grate, anvil, horseshoe display and water vat with firewood.

Open Saltmarrow-Trades.blend to edit the four displays in a row. Each has a hidden Distance collection. Hide Close before showing Distance. The lineup uses horizontal offsets for review only.

For town placement, attach one GLB per plot at its original building transform with no extra offset. The files contain props only. The building, Courier, camera and light are in the preview scene. To regenerate the assets and stills, run Trades.py from a writable output directory using Blender with the approved Saltmarrow.blend open from the saltmarrow-courier study. Use a copy and leave the source unchanged. The script writes PNGs and GLBs and moves the camera and Courier for review. The JPEGs have additional noise reduction.

This batch matches four Chandlery passes by storefront, mesh group, export and render count. Account usage was not measured. Check path clearance, collision, material handling and frame rates in the game before deployment.
