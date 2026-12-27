# Wayfarer 18.28.5

December 27, 2026 CT. Fenna's stall is the first route with a visible carrier. When the shop schedules a new shipment, it records the apples and turnips due from Little Hollin. Linnet Ford follows the Shrine Road with a crate. A player watching from Halwick can see the crate arrive before the stock refreshes. Away from the area, the shipment completes by the clock. A displaced or unavailable carrier falls back to the older delivery timing. Prior story schedules take precedence.

This build keeps existing generic supply routes. It adds one visible route and a saved consignment, with normal stock limits and prices. It leaves merchant purse rules and marked property handling in place. The crate is scenery carried by the supplier. The stock can be bought from Fenna.

## Reproduce

- `node wayfarer-dev/t445_supply.mjs` checks the dispatch record, shortage and the arrival at the named stall. It tests a save and reload during transit, an old delivery with no manifest, a closure, an unavailable carrier and an offscreen delivery. The same 12 apples and four turnips arrive once. An earlier marked unit remains distinguishable.
- `node wayfarer-dev/t445_road.mjs` runs the actual Vale geometry, NPC path following and collision code in Node. It follows Linnet from x −214 to the stall near x −5.6 and checks that her crate leaves the scene at handover. It skips WebGL and network artwork and positions the observer to keep the NPC active.
- On first visiting Fenna, the ordinary initial stock is available. Check Trade for the next delivery date, then look for Linnet on the Shrine Road between 7 and 9 a.m. on that day.

The shipment state and scene objects were exercised in isolation. Full-art rendering, gameplay on a physical PC, and routes to other shops and regions remain open.
