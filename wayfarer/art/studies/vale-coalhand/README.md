# Coalhand’s Smithy | Halwick

The model uses the origin of in_smithy and a 9 by 8 metre room. The wheel and order tags refer to Hetta’s wheel work. The game supplies the fire, anvil, rack, bed, three containers and six loose items. The lockbox moves to (3.7, -1.65) on the east wall so it no longer shares space with the bed. Hetta works in the yard during daytime. The room uses a single draw call, 20,560 triangles and 337,692 bytes.

The editable Blender generator uses the adjacent vale-inn folder for shared forms and materials. Run these commands from this folder with Blender 4.3.2 and the artbake dependencies. Set GAME to the absolute path of the main game checkout. The game reads wayfarer/art/interiors/Coalhand.glb.

```sh
blender -b -P smith.py
echo '[["shell.glb","game/Coalhand.glb"]]' >shell.json
python "$GAME/wayfarer-dev/artbake/saltmarrow/shade.py" shell.json shellao
mkdir -p game
node "$GAME/wayfarer-dev/artbake/bake.mjs" shellao/bake.json shellbake.json
```
