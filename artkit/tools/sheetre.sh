#!/bin/bash
# usage: sheetre.sh "regex on sample names" per outname [norm] [yaw] [from] [to]   -> /home/claude/shots/<outname>.png
q=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$1")
rm -f /home/claude/shots/beasts_*.png
node takeshot2.mjs "re=$q&per=${2:-6}&tall=1&norm=${4:-3.2}&yaw=${5:--0.6}&from=${6:-0}&to=${7:-999}" 2>&1 | grep -v "^ok"
python3 - "$3" <<'PY'
import sys,glob
from PIL import Image
fs=sorted(glob.glob('/home/claude/shots/beasts_*.png'), key=lambda f:int(f.split('_')[-1][:-4]))
if not fs: print('NO PICTURES'); sys.exit()
ims=[Image.open(f) for f in fs]; W=ims[0].width; H=sum(i.height for i in ims)
c=Image.new('RGB',(W,H)); y=0
for i in ims: c.paste(i,(0,y)); y+=i.height
c.save('/home/claude/shots/'+sys.argv[1]+'.png'); print(sys.argv[1], c.size)
PY
