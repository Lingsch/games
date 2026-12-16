#!/bin/sh
# Run from the study directory with Blender 4.3.2 and Python 3.11+.
set -eu
unset ONLY FILES
mkdir -p work
for script in tide street quay verify; do
  blender -b -t 3 --python-exit-code 1 -P "$script.py"
done
python3 pack.py interiors tideline harbour
if [ "$#" -gt 0 ]; then
  python3 ../interactive-v1/validate.py --schema "$1" *.objects.json
fi
