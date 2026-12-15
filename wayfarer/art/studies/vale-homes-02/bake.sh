set -eu
mkdir -p game
blender -b -t 3 --python-exit-code 1 -P homes.py
OPENBLAS_NUM_THREADS=1 python "$GAME/wayfarer-dev/artbake/saltmarrow/shade.py" jobs.json ao
node "$GAME/wayfarer-dev/artbake/bake.mjs" ao/bake.json baked.json
cp ao/contact.png game/halwick/homes2.png
