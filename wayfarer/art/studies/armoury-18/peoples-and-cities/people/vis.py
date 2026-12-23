# vis.py: leave out the triangles nobody can ever see (inside a head of hair, under the next lock)
import numpy as np,ctypes,os
L=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'libvis.so'));fp=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float));ip=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_int))
def dirs(n=90,down=-.75):
    i=np.arange(n)+.5;y=1-(1-down)*i/n;a=i*2.399963;r=np.sqrt(np.maximum(0,1-y*y));return np.stack([np.cos(a)*r,y,np.sin(a)*r],-1).astype(np.float32)
def seen(V,F,block=(),n=90,R=420,least=3):
    # block: other meshes (V, F) that stand in the way
    Vs=[V]+[v for v,_ in block];o=np.cumsum([0]+[len(v) for v in Vs]);Fs=[F]+[f+o[i+1] for i,(_,f) in enumerate(block)];A=np.ascontiguousarray(np.concatenate(Vs),np.float32);B=np.ascontiguousarray(np.concatenate(Fs),np.int32);D=dirs(n);out=np.zeros(len(B),np.int32);lo,hi=V.min(0),V.max(0);c=((lo+hi)/2).astype(np.float32);s=float(np.linalg.norm(hi-lo))*1.02;L.seen(fp(A),len(A),ip(B),len(B),fp(D),len(D),R,ctypes.c_float(s),fp(c),ip(out));return out[:len(F)]>=least
def shed(parts,block=(),**k):
    # parts: [(V, N, C, F, ...rest)] -> the same with hidden triangles and unused corners gone
    o=0;Fs=[]
    for p in parts: Fs.append(np.asarray(p[3])+o);o+=len(p[0])
    ok=seen(np.concatenate([p[0] for p in parts]),np.concatenate(Fs),block,**k);out=[];a=0
    for p in parts:
        f=np.asarray(p[3]);m=ok[a:a+len(f)];a+=len(f);f=f[m]
        if not len(f): continue
        u=np.unique(f);ix=np.full(len(p[0]),-1);ix[u]=np.arange(len(u));out.append((p[0][u],p[1][u],p[2][u],ix[f].astype(np.int32))+tuple(p[4:]))
    return out
