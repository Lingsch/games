# Art bake (art handoff 13)
`bake.mjs list.json log.json` turns Rod's GLBs into the files in `wayfarer/art/`: material colours folded into vertex
colours as sRGB (the game draws colours as written), emissive parts marked in vertex alpha (lit at night), one
material, joined to one draw, welded, meshopt-compressed. Needs npm `@gltf-transform/core,extensions,functions@4`
and `meshoptimizer`. `wayfarer/js/artlist.js` is generated from Placement.csv and Inventory.csv (bounds via `sizes.mjs`).
Shipped: Buildings (HD, `art/b`) and Distance (`art/d`) for all 151; Lite for courtyard and Far Lands trades; Lite loose
pieces for the 06 yards and the Assembly files for the 07 yards; the six market goods (`art/p`).
