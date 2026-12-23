# gpack.py SIZE [names]: the baked squares made ready for the game: NAME.webp, its colour against its own average (so the land's colour can be laid over it),
# and NAME_n.webp, three grey panels side by side: how it leans east, how it leans north, how high it stands. art/ground/SIZE/
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
sz=int(sys.argv[1]);N=sys.argv[2:] or [f[:-4] for f in sorted(os.listdir('/home/claude/hd/ground')) if f.endswith('.npz')]
out=f'/home/claude/games/wayfarer/art/ground/{sz}';os.makedirs(out,exist_ok=True)
# even: how much of its large, slow changes of light and dark are taken out, so that it can repeat without being caught at it
EVEN={'grass':.85,'dirt':.75,'litter':.7,'sand':.7,'redearth':.6,'ash':.7,'rock':.35}
def shrink(a,s): return np.stack([np.asarray(Image.fromarray(a[...,i].astype(np.float32),'F').resize((s,s),Image.LANCZOS)) for i in range(a.shape[2])],-1)
tot=0
for n in N:
    d=np.load(f'/home/claude/hd/ground/{n}.npz');a,nn,h=[d[k].astype(np.float32) for k in 'anh'];r=a.shape[0];k=EVEN.get(n,.25);L=a.mean(2);lo=gaussian_filter(L,r*.07,mode='wrap');a=a/(lo/lo.mean())[...,None]**k;m=a.reshape(-1,3).mean(0);q=np.clip(a/m*.5,0,1)
    nv=nn*2-1;nv/=np.linalg.norm(nv,axis=2,keepdims=True)+1e-6;hh=h[...,:1];p0,p1=np.percentile(hh,(.5,99.5));hh=np.clip((hh-p0)/(p1-p0),0,1)
    if r!=sz:q=np.clip(shrink(q,sz),0,1);nv=shrink(nv,sz);hh=np.clip(shrink(hh,sz),0,1)
    Image.fromarray((q*255+.5).astype(np.uint8)).save(f'{out}/{n}.webp',quality=84,method=6);G=np.concatenate([nv[...,0]*.5+.5,nv[...,1]*.5+.5,hh[...,0]],1);Image.fromarray((np.clip(G,0,1)*255+.5).astype(np.uint8)).convert('RGB').save(f'{out}/{n}_n.webp',quality=86,method=6)
    s=[os.path.getsize(f'{out}/{n}{x}.webp')//1024 for x in('','_n')];tot+=sum(s);print(n,'mean',[round(float(x),3) for x in m],'KB',s,flush=True)
print('all',tot,'KB')
