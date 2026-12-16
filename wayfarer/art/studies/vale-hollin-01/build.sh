set -eu
mkdir -p work
blender -b -t 3 --python-exit-code 1 -P homes.py
python - <<'PY'
import numpy as np
from PIL import Image,ImageFilter
atlas=Image.new('L',(1024,512))
for i,k in enumerate(['mayor','school','cotA']):
 atlas.paste(Image.fromarray(np.load('work/'+k+'.npy')).filter(ImageFilter.GaussianBlur(1.5)),(256*i,0))
atlas.save('game/hollin/green.png')
PY
