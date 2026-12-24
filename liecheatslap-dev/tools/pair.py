# python3 tools/pair.py title,table,market out.png [per row]  : puts shots/cmp/c-NAME.png and w-NAME.png next to each other (from tools/screens.js)
import sys
from PIL import Image
names=sys.argv[1].split(','); W=300; ims=[]
for n in names:
    for k in 'cw':
        m=Image.open(f'shots/cmp/{k}-{n}.png').convert('RGB'); ims.append(m.resize((W,int(m.height*W/m.width)),Image.LANCZOS))
H=max(m.height for m in ims); per=int(sys.argv[3]) if len(sys.argv)>3 else 6; rows=(len(ims)+per-1)//per
o=Image.new('RGB',((W+6)*per,(H+8)*rows),(60,60,60))
for i,m in enumerate(ims): o.paste(m,((i%per)*(W+6),(i//per)*(H+8)))
o.save(sys.argv[2])
