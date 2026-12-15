# Halwick | Guild Registrar, Bram’s Tannery and Hobb’s Workshop

All three rooms use a local origin and metre units. Blender +Y maps to game −Z. Each GLB is a single draw. The game retains the furniture, stations, eight containers and twelve loose items across the three locations. The original art remains available while loading or with Buildings set to drawn.

| File | Room | Triangles | Bytes | Features |
|---|---|---:|---:|---|
| Registrar.glb | 10 × 8 m | 16,832 | 266,244 | Five guild seals, dispatch slots, sealed letters, two desks |
| Tannery.glb | 9 × 8 m | 16,152 | 249,560 | Belt samples, leather rolls, buckles, dye swatches |
| Workshop.glb | 9 × 8 m | 16,788 | 264,608 | Clock with a repair ticket, brass gears, spools and rulers |

Bram’s tanning rack and its interaction point both shift 0.45 m toward the center to clear the bed. Bram works outdoors during daylight. The clock is a static display, consistent with the customer repair in the writing handoff. No dialogue changes are required.

## Rebuild

Set GAME to the absolute path of a game checkout with artbake dependencies installed. Run `bash bake.sh` here with Blender 4.3.2. The generator uses the shared forms and materials in the adjacent vale-inn directory. Copy only the three optimized outputs from game/ to wayfarer/art/interiors/.
