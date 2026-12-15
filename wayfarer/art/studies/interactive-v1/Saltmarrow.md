# Saltmarrow | December 15, 2026

Inspected the 28 production GLBs in [Build 16.14](https://github.com/Lingsch/games/tree/d22778c1c32406df7ced4189014af100775ffae9/wayfarer/art/salt), saltfronts.js and the coast study site descriptions. Every file has one node, one mesh and one primitive. Each pair needs a separable export and exterior manifest for independent object changes. Verify the candidate parts against editable geometry before assigning actions.

Counts are near / far. Boxes and lights are building-level bindings. Preserve tile indices and the central door lane.

| Tile | Building | Triangles | Bytes | Boxes | Lights | Inspect for separation |
|---|---|---|---|---|---|---|
| 0 | schapel | 26748 / 5146 | 366068 / 86792 | 2 | 2 | Bells and clappers |
| 1 | shome | 18588 / 2986 | 260088 / 51552 | 2 | 2 | Telescope and two cups |
| 2 | squiet | 19840 / 4210 | 270372 / 71212 | 2 | 2 | Reading alcove and water garden |
| 3 | srose | 33356 / 5677 | 497024 / 108248 | 4 | 0 | Letter, box, cart and flowers |
| 4 | sforge | 17072 / 2596 | 251608 / 44832 | 2 | 1 | Horseshoes, vat and hearth |
| 5 | shouseA | 45438 / 5618 | 706056 / 104548 | 2 | 0 | Weighted net and pots |
| 6 | shouseB | 17017 / 2378 | 243192 / 43940 | 2 | 2 | Shutters and wind sock |
| 7 | shouseC | 14200 / 3676 | 208532 / 65940 | 3 | 0 | Brine pans and salt deposits |
| 8 | shouseD | 24426 / 3910 | 411716 / 72348 | 2 | 0 | Crank, drum and bobbins |
| 9 | sadmiralty | 24813 / 7645 | 340428 / 147668 | 6 | 4 | Market citrus and clock |
| 10 | schandler | 14380 / 4344 | 248948 / 71372 | 2 | 1 | Storm lamps, line and floats |
| 11 | swrights | 9147 / 2371 | 150088 / 43332 | 3 | 0 | Wheel, planks and signal flags |
| 12 | scompany | 24048 / 2984 | 327528 / 51724 | 2 | 0 | Sling, cases and ingots |
| 13 | ssaltcellar | 15429 / 2681 | 267552 / 51184 | 2 | 0 | Scale, bins, sacks and trays |

Start with the Admiralty citrus and Salt Cellar bins using the Odda stock check, then the Chandlery lamps. saltFront toggles whole sets of obstacles, lights and one contact tile at once. Split moving shadows from the tile and associate only affected collision and lights with the part. Keep static footprint blockers. Test near, far, missing model and reload before promoting any site. This inspection covers assets and source only.
