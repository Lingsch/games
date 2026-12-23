# packwear.py [i n] : every suit, tied to the new people, into art/people/wear/ID.bin
import sys,base64;from finish import *
OUT='/home/claude/games/wayfarer/art/people/wear';os.makedirs(OUT,exist_ok=True)
D=lambda x:np.diff(x.astype(np.int32),axis=0,prepend=0)
def wide(a): q=D(a).astype('<i4')&65535;q=q.astype('<u2').T.copy().view('u1').reshape(a.shape[1],-1,2);return q[:,:,0].tobytes()+q[:,:,1].tobytes()
def thin(a): return (D(a)&255).astype('u1').T.tobytes()
bits=lambda m:base64.b64encode(np.packbits(m,bitorder='little').tobytes()).decode()
def pack(d):
    P=d['P'];lo=P.min(0);sz=np.maximum(P.max(0)-lo,1e-4);q=np.round((P-lo)/sz*4095).astype(np.int32);N=np.clip(np.round(np.clip(d['N'],-1,1)*31.5)*4,-127,127).astype(np.int32);C=np.minimum(np.round(np.clip(d['C'],0,1)*255/4)*4,255).astype(np.int32);F=d['F'].copy()
    # corners in the order the triangles use them, so that neighbours lie close together
    o=np.full(len(P),-1);u,first=np.unique(F.ravel(),return_index=True);o[u[np.argsort(first)]]=np.arange(len(u));inv=np.empty(len(u),int);inv[o[u]]=u;F=o[F]
    W=np.round(d['W']*255/17).astype(int)*17;W[:,0]+=255-W.sum(1);jw=np.round(d['jw']*255/17).astype(int)*17;g=np.stack([d['T'],d['J'][:,0],np.where(jw>0,d['J'][:,1],d['J'][:,0]),jw,np.round(np.clip(d['cw'],0,1)*255).astype(int)],1);assert len(u)<65536
    I=np.where(W>0,d['I'],d['I'][:,:1]);h=dict(v=1,nv=len(u),ni=F.size,nl=int(d['nl'])*3,lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz],cb=bits(d['cb']),ch=bits(d['ch']) if d['ch'].any() else None,glove=d['glove'],tinted=1 if (d['z']<255).any() else 0);old=d['old']
    for k in ('sl','tr','dye'):
        if old.get(k): h[k]=old[k]
    js=json.dumps({k:v for k,v in h.items() if v is not None},separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    raw=struct.pack('<I',len(js))+js+wide(q[inv])+wide(F.reshape(-1,1))+thin(N[inv])+thin(C[inv])+d['z'][inv].tobytes()+thin(g[inv])+wide(I[inv])+thin(W[inv]);return gzip.compress(raw,9,mtime=0)
if __name__=='__main__':
    ids=[f[:-4] for f in sorted(os.listdir('/home/claude/games/wayfarer/art/armor')) if f.endswith('.bin')];a=sys.argv[1:]
    if len(a)==2 and a[0].isdigit(): ids=ids[int(a[0])::int(a[1])]
    elif a: ids=a
    tot=0;t=time.time()
    for i in ids:
        try: d=make_suit(i);b=pack(d);open(f'{OUT}/{i}.bin','wb').write(b);tot+=len(b)
        except Exception as e:
            import traceback;print('FAILED',i,traceback.format_exc()[-500:],flush=True)
    print(len(ids),'suits',tot//1024,'KB',round(time.time()-t),'s',flush=True)
