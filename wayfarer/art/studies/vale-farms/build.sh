set -eu
mkdir -p work
for file in barns.py homes.py; do
 blender -b -t 3 --python-exit-code 1 -P "$file"
done
python sheet.py
blender -b -t 3 --python-exit-code 1 -P verify.py
