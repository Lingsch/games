set -eu
mkdir -p game
blender -b -t 3 --python-exit-code 1 -P trades.py
echo '[["Registrar.glb","game/Registrar.glb"],["Tannery.glb","game/Tannery.glb"],["Workshop.glb","game/Workshop.glb"]]' >jobs.json
OPENBLAS_NUM_THREADS=1 python "$GAME/wayfarer-dev/artbake/saltmarrow/shade.py" jobs.json ao
node "$GAME/wayfarer-dev/artbake/bake.mjs" ao/bake.json baked.json
