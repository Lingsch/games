# The Wrong Cat | Halwick in the Vale

Player.jpg shows the local game. Entry, Counter, Hearth and Plan are Blender renders. In Wrong-Cat.blend use the timeline cameras at frames 1, 13, 25 and 37. Hide the ceiling collection 06 if it obscures the overhead viewport. The studio ZIP also includes the detailed GLB and a standalone browser tour with fixed tabletop props.

## Gameplay preview

Use a disposable checkout of Build 16.5 at a1d1d7d5187851f67230ac14ebff874afa4b3923. Set STUDY to this folder’s absolute path. Run from the checkout root.

```sh
git apply --check "$STUDY/Preview/preview.patch"
git apply "$STUDY/Preview/preview.patch"
mkdir -p wayfarer/art/inn
cp "$STUDY/Preview/wayfarer/art/inn/Wrong-Cat-Room.glb" wayfarer/art/inn/
python "$STUDY/Preview/testroom.py" "$PWD" /tmp/inn-desktop
python "$STUDY/Preview/testroom.py" "$PWD" /tmp/inn-phone phone
```

Use Python Playwright with Chromium. Set CHROMIUM for a custom executable. This overlay was tested independently of the exterior overlay. Merge their art.js edits deliberately before testing them together.

The local room is 14 by 11 metres, cell in_inn at the origin, default rotation and unit scale. The room replaces the static scenery under the Buildings setting. The player camera cuts away the near wall. The fourth table moves from (3, -3) to (0.69, -3.12) to clear a bed, including stools and loose items in both modes. No beds or exterior doors moved. The game supplies pickups. The cat is decorative.

The detailed export has 307,630 triangles and reimported into Blender as 25 meshes. The single indoor game model has 47,444 triangles, one draw and 731,788 bytes. No outdoor distance variant is needed inside the cell. Desktop and touch emulation checked model loading, fallback, interaction data, indoor save and reload, and the exit. Still check physical phones, older saves, busy NPC paths, every pickup and the cutaway at unusual angles before release.

## Rebuild in a scratch copy

Copy this folder beside a games checkout with the artbake dependencies installed. Use Blender 4.3.2, Node, Python, NumPy and SciPy. Run inside the copy. The first command after setup regenerates the Blender scene and overwrites the local source. The JPEGs were denoised separately.

```sh
mkdir -p game ../morning
W=1440 N=36 SAVE=1 VIEWS=0,1,2,3 blender -b -P room.py
bash bake.sh
blender -b Wrong-Cat.blend -P lite.py
python ../games/wayfarer-dev/artbake/saltmarrow/shade.py jobs.json ao
python packscene.py
python web.py
```

The standalone walkthrough writes to ../morning/Wrong-Cat-Walkthrough.html. See Vale-Art-Plan.md for the remaining work.
