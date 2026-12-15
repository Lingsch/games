# Halwick homes | Mott, Wenlock and Dyer

These updates retain the original architecture, door positions, owners and lock settings. Each house uses two street detail levels and a separate 8 by 7 metre interior. Mott’s clipped shrubs and counting frame, Wenlock’s lantern stands and lamp route chart, and Dyer’s drying cloth and pigment jars reflect their occupants. The map and lamps are decorative.

Mott’s strongbox moved from (−3.2, 2.5) to (−2, 2.5) beside the barrel. The inventory and lock remain unchanged. Wenlock’s shelf moved from (−0.1, −3.28) to (1.9, −3.28) to clear the hearth. The two original lamp books keep their pickup locations.

## Production files

Each model uses a single draw call. Street details attach to building transforms with local +Z facing the street. The homes2.png contact shadow sheet uses the first three tiles with local Z centers of 4, 4.17 and 4.96 metres respectively. Preserve the tile order in jobs.json. The game loads the files under wayfarer/art/.

| Asset | Triangles | Bytes |
|---|---:|---:|
| halwick/far/houseD.glb | 1,008 | 19,476 |
| halwick/far/houseE.glb | 1,260 | 22,772 |
| halwick/far/wenlock.glb | 1,444 | 25,720 |
| halwick/near/houseD.glb | 2,768 | 51,108 |
| halwick/near/houseE.glb | 2,144 | 37,892 |
| halwick/near/wenlock.glb | 1,896 | 32,964 |
| interiors/Dyer.glb | 17,684 | 283,372 |
| interiors/Mott.glb | 16,792 | 273,816 |
| interiors/Wenlock.glb | 15,712 | 251,112 |

## Rebuild

Set GAME to an absolute path to the game checkout with the artbake dependencies. Run `bash bake.sh` here with Blender 4.3.2. The adjacent vale-inn folder provides shared materials and shapes. Copy the contents of game/ into wayfarer/art/.
