# packrealm.py: realm/*.json into art/props/realm.bin (bn_), squeezed as packcity.py does
import json,glob,os,re
src=open('/home/claude/hd/packcity.py').read();src=src[src.index('for z in Z:'):]
import base64,struct,gzip,numpy as np
from surfcode import ways
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';A={}
for f in sorted(glob.glob('/home/claude/hd/realm/*.json')):A.update(json.load(open(f)))
json.dump(A,open('/home/claude/hd/city/_r.json','w'));Z=['_r'];S=0;exec(src);os.replace(out+'/city__r.bin',out+'/realm.bin')
