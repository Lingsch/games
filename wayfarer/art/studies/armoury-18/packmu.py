# packmu.py: mu/*.json into art/props/music.bin, squeezed as packcity.py does
import json,glob,os
src=open('/home/claude/hd/packcity.py').read();src=src[src.index('for z in Z:'):]
import base64,struct,gzip,numpy as np
from surfcode import ways
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';A={}
for f in sorted(glob.glob('/home/claude/hd/mu/*.json')):A.update(json.load(open(f)))
json.dump(A,open('/home/claude/hd/city/_m.json','w'));Z=['_m'];S=0;exec(src);os.replace(out+'/city__m.bin',out+'/music.bin')
