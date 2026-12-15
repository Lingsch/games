# Odda’s General Goods | Halwick

The 10 by 8 metre shell uses the local origin of in_store. The counter surface is 1.098 metres high. Nine shelf pickups and four counter pickups are supplied by the game. The hanging herbs, scales, fabric, pottery and fruit bins are scenery. The bed, stock containers and lockbox remain visible in both Buildings settings. Two stock containers moved along the west wall to clear the bed. The file is 291,360 bytes, 17,388 triangles and one draw call.

From this folder run the following with Blender 4.3.2 and the artbake tools from a separate game checkout. Set GAME to its absolute path. The generator uses the adjacent vale-inn folder for shared forms and materials. The generated GLB belongs at wayfarer/art/interiors/Odda.glb in the game.

```sh
blender -b -P shop.py
echo '[["shell.glb","game/Odda.glb"]]' >shell.json
python "$GAME/wayfarer-dev/artbake/saltmarrow/shade.py" shell.json shellao
mkdir -p game
node "$GAME/wayfarer-dev/artbake/bake.mjs" shellao/bake.json shellbake.json
```
