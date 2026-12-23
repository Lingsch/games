# stylesheet.py OUT names... : heads of hair on the plain head
import sys;sys.path.insert(0,'/home/claude/hd/people')
from kinview import *
import hair2
from PIL import ImageDraw
from hair2 import *
Hair.CAP=False
names=sys.argv[2].split(',');ims=[]
for n in names:
    f=getattr(hair2,n);S0_,o=kinhead('human',1 if n in('long_parted','waves','short_parted','ponytail','twinplaits','crownplait','twinbuns','pixie','halfup','lowbun','ringlets','sideshave','bun','longhair','bob','braided') else 0,styles=[(f,{})],sub=1);tr=sum(len(p[3]) for p in f(S0_));
    q=[shot(o,y,.06,250,290,ctr=(0,.42,-.05),size=1.55,eye=4.5) for y in (.45,1.6,2.9)];ImageDraw.Draw(q[0]).text((5,4),f'{n} {tr}',fill=(0,0,0));ims+=q
print(sheet(ims,6,sys.argv[1]))
