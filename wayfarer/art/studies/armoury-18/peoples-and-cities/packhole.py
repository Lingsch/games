# packhole.py: hole/*.json into art/props/holes.bin (en_, the ways in) and art/props/deep2.bin (the rooms and the last chamber), squeezed as packcity.py does
import json,glob,os,base64,struct,gzip,numpy as np
from surfcode import ways
src=open('/home/claude/hd/packcity.py').read();src=src[src.index('for z in Z:'):]
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);out='/home/claude/games/wayfarer/art/props';A={}
for f in sorted(glob.glob('/home/claude/hd/hole/*.json')):A.update(json.load(open(f)))
json.dump({k:v for k,v in A.items() if k.startswith('en_')},open('/home/claude/hd/city/_e.json','w'));json.dump({k:v for k,v in A.items() if not k.startswith('en_')},open('/home/claude/hd/city/_r.json','w'))
Z=['_e','_r'];S=0;exec(src);os.replace(out+'/city__e.bin',out+'/holes.bin');os.replace(out+'/city__r.bin',out+'/deep2.bin')
