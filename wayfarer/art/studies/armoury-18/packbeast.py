# packbeast.py [names]: each soft body into art/beasts/NAME.bin, squeezed the same way as the armour (js/packed.js opens both)
import json,base64,struct,gzip,sys,glob,os,numpy as np
D='/home/claude/games/wayfarer/art/beasts/';os.makedirs(D,exist_ok=True);N=sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob('/home/claude/hd/beasts/*.json'))];T=0;out=[]
d1=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0)
for k in N:
    m=json.load(open(f'/home/claude/hd/beasts/{k}.json'));b={q:np.frombuffer(base64.b64decode(m[q]),t) for q,t in dict(p='<u2',i='<u2',n='i1',c='u1',z='u1',a='u1',b='u1',w='u1',l='u1').items()};nv=len(b['p'])//3;ix=b['i'].astype(int)
    seen=np.full(nv,-1);o=[];                                          # in the order they are first drawn, so that neighbours sit together
    for v in ix:
        if seen[v]<0:seen[v]=len(o);o.append(v)
    o=np.array(o);ix=seen[ix];nv=len(o);p=(np.round(b['p'].reshape(-1,3)[o]/16.)*16).clip(0,65535).astype(int);n=(np.round(b['n'].reshape(-1,3)[o]/2.)*2).clip(-127,127).astype(int);c=(np.round(b['c'].reshape(-1,3)[o]/2.)*2).clip(0,255).astype(int);g=np.stack([b['a'][o],b['b'][o],b['w'][o],b['l'][o],np.zeros(nv,int)],1).astype(int);z=b['z'][o]
    hi=[i for i,q in enumerate(m['bones']) if q[0]=='head'];me=dict(m.get('meta',{}))
    if hi:
        P=np.array(m['lo'])+p/65535*np.array(m['sz']);h=P[g[:,0]==hi[0]];f=h[h[:,2].argmax()];me['nose']=[round(float(f[1]),4),round(float(f[2]),4)]
    if k in('b_horse','b_pony','b_thursday'):
        P=np.array(m['lo'])+p/65535*np.array(m['sz']);nm=[q[0] for q in m['bones']];t=np.isin(g[:,0],[nm.index(q) for q in('body','chest','hip')])&(np.abs(P[:,0])<.07)&(np.abs(P[:,2]+.02)<.05);me['seat']=round(float(P[t][:,1].max()-m['bones'][0][3]),4)
    h=json.dumps(dict(lo=m['lo'],sz=m['sz'],nv=nv,ni=len(ix),bones=m['bones'],**me),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    Pp=d1(p).astype('<i2').T.copy().view('u1').reshape(3,-1,2);I=d1(ix.reshape(-1,1)).astype('<i2').copy().view('u1').reshape(-1,2)
    r=gzip.compress(b''.join([struct.pack('<I',len(h))+h,Pp[:,:,0].tobytes(),Pp[:,:,1].tobytes(),I[:,0].tobytes(),I[:,1].tobytes(),d1(n).astype('u1').T.tobytes(),d1(c).astype('u1').T.tobytes(),z.tobytes(),d1(g).astype('u1').T.tobytes()]),9,mtime=0)
    open(D+k[2:]+'.bin','wb').write(r);T+=len(r);out.append(f'{k[2:]} {len(ix)//3} {len(r)//1024}KB')
print(' | '.join(out));print(len(N),'in all',T//1024,'KB')
