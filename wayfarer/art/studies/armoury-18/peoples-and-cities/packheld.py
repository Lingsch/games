# packheld.py: held/*.json into art/props/square.bin (u_) and art/props/held.bin (the rest), squeezed as packcity.py does
import json,glob,os,re
src=open('/home/claude/hd/packcity.py').read();src=src[src.index('for z in Z:'):]
import base64,struct,gzip,numpy as np
from surfcode import ways
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';A={}
for f in sorted(glob.glob('/home/claude/hd/held/*.json')):A.update(json.load(open(f)))
json.dump({k:v for k,v in A.items() if k.startswith('u_')},open('/home/claude/hd/city/_u.json','w'));json.dump({k:v for k,v in A.items() if not k.startswith('u_')},open('/home/claude/hd/city/_h.json','w'))
Z=['_u','_h'];S=0;exec(src);os.replace(out+'/city__u.bin',out+'/square.bin');os.replace(out+'/city__h.bin',out+'/held.bin')
