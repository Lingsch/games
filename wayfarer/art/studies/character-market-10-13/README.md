# Wayfarer art builds 10–13

Gameplay integration base is public 16.27 at afdf3647307e7d7566b6afc45447f48f9c5b0bf1. The patches apply at the root of Lingsch/games. Keep the target game's newer changes when porting.

| Apply in order | Runtime changes |
|---|---|
| retire-apple.patch | Standalone removal of the HARRY inscription, special shop stock, inspection reward, Odda’s prompts and old clue notes. All eight placements retain their IDs. Existing special fruit remains usable as an ordinary apple. Harry introduces the separate basket investigation directly. |
| 10-calamities.patch | Regional bends reach body-mounted wings, fins and tails, and multi-joint features inherit displacement at their roots. Treant sprays and canopy inherit the regional pigment. Eyelids are fitted to the decorated face. Lip paint and chin details follow speech. |
| 11-workwear.patch | Two selectable coats with fitted forearm cuffs. Far Lands clerks get the frock coat, shepherds and carters get the smock. Tally and Pim have clerk clothing, including a folio. Tam, Ada and Jory have work aprons and pockets. Chest equipment takes precedence. |
| 12-market.patch | Shaped, vertex-painted produce, bread, buns, cheese, jam, and bowls of Tuskwood stew, quay chowder and beans. The eight apples in Odda’s shop retain their nodes, pivots, owners and selection bounds. The bread stall uses the same art as carried items. |
| 13-weapons.patch | Ridged spear, sword and dagger blades; bound grips; shovel blade and socket. The spear uses the actual shoulder, elbow and hand lengths, slides the support hand on the shaft and corrects the wrist when an authored motion exceeds reach. Sword cut and backhand use opposite edge angles. |

The Blender file and GLB contain the food and weapon meshes with editable geometry. The pick is included for scale comparison. The GLB reimported in Blender 4.3.2 with 14 meshes and 6,005 triangles. Source code for the runtime geometry is in the patches.

## Verification

All five patches were applied to a clean 16.27 runtime in the order above. Run the following checks against the combined game from an environment with Node 24 and the game’s vendor folder and character assets:

```sh
node races.mjs /path/to/games/wayfarer
node runtime.mjs /path/to/games/wayfarer
```

- 16 ancestries, one model per ancestry, ordinary appearance and five calamities, both detail levels, both height/frame/head/jaw extremes: 384 configurations. Seven expression transitions per configuration. Sampled pupil vertices stayed clear of the underlying facial surface within the 0.4 mm test tolerance.
- Tally, Pim, Tam, Ada and Jory loaded with workwear and exercised seated and standing talk. Both weapons ran slash, return cut, thrust, sweep or triple thrust as applicable at 21 samples per clip, across 16 ancestries and both height extremes. Maximum support-hand distance from the spear axis was under 0.001 m in these tests.
- All eight shop apples loaded with ordinary item IDs and the original bounds. Tested old fruit, old clue flags and journal cleanup, unchanged gold and purchase state, the direct basket start, and the unrelated registrar and Tobias inscriptions.
- The two race sheets show the same source character across a row. They are rest-pose art comparisons. The frame and assembly tests ran headlessly. Gameplay owns the browser playtest, hardware frame-time check and public release.
