# packfx.py: every fx_ piece into one squeezed bundle, art/fx/pieces.bin (gzip round: length, names, then plain columns)
import json,base64,struct,gzip,os
d=json.load(open('/home/claude/hd/w_fx.json'));H={};B=b''
for k,m in d.items():
    if k=='fx_cross':continue
    b={q:base64.b64decode(m[q]) for q in 'pinzc'};nv=len(b['p'])//6;ni=len(b['i'])//2;blob=b['p']+b['i']+b['n']+b['c']+b['z'];blob+=b'\0'*(-len(blob)%4);H[k]=[m['lo'],m['sz'],nv,ni,len(B)];B+=blob
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4);z=gzip.compress(struct.pack('<I',len(h))+h+B,9,mtime=0)
open('/home/claude/games/wayfarer/art/fx/pieces.bin','wb').write(z);print(len(H),'pieces',len(z)//1024,'KB',sum(v[3] for v in H.values())//3,'tris')
