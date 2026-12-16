#!/bin/sh
set -eu
unset ONLY FILES
mkdir -p work
blender -b -t 4 --python-exit-code 1 -P coast.py
python3 ../saltmarrow-tide/pack.py coast
python3 ../interactive-v1/validate.py --schema "$1" *.objects.json
blender -b -t 4 --python-exit-code 1 -P ../saltmarrow-tide/verify.py
