import sys
# One binary: u32 header length, JSON header, then per model p(u16x3) i(u16) n(i8x3) c(u8x3) z(u8)
import json,base64,struct
D={}
fs,outn=sys.argv[1].split(','),sys.argv[2]
for f in fs:D.update(json.load(open(f+'.json')))
blob=bytearray();H={}
for k,d in D.items():
    b={q:base64.b64decode(d[q]) for q in 'pinzc'};H[k]=[d['lo'],d['sz'],len(b['p'])//6,len(b['i'])//2,len(blob)]
    blob+=b['p']+b['i']+b['n']+b['c']+b['z']; blob+=b'\0'*(-len(blob)%4)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(outn,'wb').write(struct.pack('<I',len(h))+h+blob);print(len(D),'models',len(blob)+len(h),'bytes',sum(v[3]//3 for v in H.values()),'tris')
