# packfoe.py: every joint piece of the dead and the machines into one file, art/beasts/foes.bin. Each piece is squeezed as the armour is
# (js/packed.js opens them one at a time); in front of them a list of names, places and lengths; gzip round the lot.
import json,base64,struct,gzip,numpy as np
d1=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0);J=json.load(open('/home/claude/hd/f_foe.json'));H={};B=b'';tri=0
for k,m in J.items():
    b={q:np.frombuffer(base64.b64decode(m[q]),t) for q,t in dict(p='<u2',i='<u2',n='i1',c='u1',z='u1').items()};ix=b['i'].astype(int);nv=len(b['p'])//3;seen=np.full(nv,-1);o=[]
    for v in ix:
        if seen[v]<0:seen[v]=len(o);o.append(v)
    o=np.array(o);ix=seen[ix];nv=len(o);p=(np.round(b['p'].reshape(-1,3)[o]/16.)*16).clip(0,65535).astype(int);n=(np.round(b['n'].reshape(-1,3)[o]/2.)*2).clip(-127,127).astype(int);c=(np.round(b['c'].reshape(-1,3)[o]/2.)*2).clip(0,255).astype(int);z=b['z'][o]
    h=json.dumps(dict(lo=m['lo'],sz=m['sz'],nv=nv,ni=len(ix)),separators=(',',':')).encode();h+=b' '*(-len(h)%4);Pp=d1(p).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=d1(ix.reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2)
    q=b''.join([struct.pack('<I',len(h))+h,Pp[:,:,0].tobytes(),Pp[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),d1(n).astype('u1').T.tobytes(),d1(c).astype('u1').T.tobytes(),z.tobytes()]);H[k]=[len(B),len(q)];B+=q;tri+=len(ix)//3
h=json.dumps(H,separators=(',',':')).encode();z=gzip.compress(struct.pack('<I',len(h))+h+B,9,mtime=0);open('/home/claude/games/wayfarer/art/beasts/foes.bin','wb').write(z);print(len(H),'pieces',tri,'tris',len(z)//1024,'KB')
