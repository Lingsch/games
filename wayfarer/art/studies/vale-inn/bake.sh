set -e
blender -b -t 3 -P runtime.py >shelllog
test -e shell.glb
echo '[["shell.glb","game/Wrong-Cat-Room.glb"]]' >shell.json
OPENBLAS_NUM_THREADS=1 python ../games/wayfarer-dev/artbake/saltmarrow/shade.py shell.json shellao
node ../games/wayfarer-dev/artbake/bake.mjs shellao/bake.json shellbake.json >shellbakeout
tail -1 shellbakeout
