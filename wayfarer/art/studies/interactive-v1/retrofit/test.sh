set -eu
# Arguments are a game wayfarer directory, the v1 schema, and optionally the gameplay Odda subset.
python ../validate.py --schema "$2" *.objects.json ../../vale-odda/in_store.objects.json
if [ -n "${3:-}" ]; then python proxies.py "$3"; else python proxies.py; fi
node check.mjs "$1"
blender -b -t 3 --python-exit-code 1 -P verify.py
(cd ../../vale-odda && blender -b -t 3 --python-exit-code 1 -P verify.py)
