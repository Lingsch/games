set -eu
mkdir -p work
node extract.mjs "${1:?Pass the gameplay wayfarer directory}"
blender -b -t 3 --python-exit-code 1 -P capture.py
python proxies.py
python package.py
