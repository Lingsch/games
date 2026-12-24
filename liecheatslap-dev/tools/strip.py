import sys,os
from PIL import Image
pre,names,out=sys.argv[1],sys.argv[2].split(','),sys.argv[3]; per=int(sys.argv[4]) if len(sys.argv)>4 else 3; W=int(sys.argv[5]) if len(sys.argv)>5 else 390
ims=[Image.open(f'{pre}-{i}.png').convert('RGB') for i in names if os.path.exists(f'{pre}-{i}.png')]
H=max(int(m.height*W/m.width) for m in ims); o=Image.new('RGB',((W+8)*per,(H+8)*((len(ims)+per-1)//per)),(40,40,40))
for i,m in enumerate(ims): o.paste(m.resize((W,int(m.height*W/m.width)),Image.LANCZOS),((i%per)*(W+8),(i//per)*(H+8)))
o.save(out)
