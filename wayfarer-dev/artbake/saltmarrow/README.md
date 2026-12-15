# Saltmarrow in Build 16.5

The original 14 buildings remain the source of every wall, plot transform, door, business hour and lock. The new displays share their building's transform. Their 36 small collision boxes and lanterns switch off with the visible mesh. The nearest lamps share the scene's existing lighting budget. Each display uses one compressed mesh and one ground shadow, with a single contact sheet shared by the town.

The close range is at most 30 metres on desktop and 19 on touch devices. Up to four desktop displays or two touch displays use the close model at once. Low sharpness uses the distance sets. The parent building must be visible and in high detail for a close display to load.

The Quay Courier appears under Human in the character gallery. In System, a human player using modelled people can switch the appearance on or off. Only the individual save's look gains the optional quayCourier flag. The existing outfit, equipment and attributes stay in the save. The gallery plays the exported animations. The playable figure uses Wayfarer's own posing system and keeps the original colour palette.

## Rebuild

Use a separate checkout of wayfarer-art at 1e257ec and the main game checkout. Set ART to the absolute path of the art checkout's wayfarer/art/studies directory. Start in the root of the game checkout. Use a fresh temporary working directory for the generated files.

Dependencies are Blender 4.3.2, the Node packages in the parent artbake README, Python with numpy, scipy, Pillow and embreex, and Playwright for verification.

```sh
D=wayfarer-dev/artbake/saltmarrow
W=$(mktemp -d)
mkdir -p "$W"/Models/{Close,Distance} "$W"/human
cp "$ART"/saltmarrow-coast/Saltmarrow-Manifest.json "$W"/
for v in Close Distance; do
  cp "$ART"/saltmarrow-{coast,courier,trades}/*-"$v".glb "$W"/Models/"$v"/
done
blender -b "$ART"/saltmarrow-courier/Saltmarrow-Dusk.blend -P "$D"/quay.py -- "$W"
python "$D"/jobs.py "$W" wayfarer/art/salt >"$W"/jobs.json
python "$D"/shade.py "$W"/jobs.json "$W"/shaded
node wayfarer-dev/artbake/bake.mjs "$W"/shaded/bake.json "$W"/log.json
cp "$W"/shaded/contact.png wayfarer/art/salt/
cp "$ART"/saltmarrow-courier/Courier-Quay.glb "$W"/human/
node wayfarer-dev/charbake/charbake.mjs "$W"/human "$W"/compressed
cp "$W"/compressed/Courier-Quay.glb wayfarer/art/chars/01-courier/
```

The shade pass uses static Blender exports. It records ambient occlusion in vertex colours, leaving light sources intact. If the model geometry or manifest order changes, compare the printed tile centres against saltfronts.js. The contact sheet and the models must ship together.

## Checks

Run these commands in the game checkout. Set CHROMIUM to the path of an installed Chromium executable if needed.

```sh
python wayfarer-dev/artbake/saltmarrow/verify.py /tmp/salt-desktop
python wayfarer-dev/artbake/saltmarrow/verify.py /tmp/salt-touch phone
```

Each run uses isolated browser storage. It captures the game renderer at all fourteen sites by day and night, checks door focus and a clear approach, opens locked doors in the temporary test save, and returns through the interior exit. It also exercises the drawn setting, low sharpness, art colour, model release on travel and two save reloads. Touch emulation does not establish hardware performance. Use a physical device for frame timing before making performance claims.
