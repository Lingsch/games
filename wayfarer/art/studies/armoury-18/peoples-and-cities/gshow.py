# gshow.py OUT NAME... : each tile four times over (2 by 2), its colour lit from the upper left with its own normals, as the game's shader does it
import sys,numpy as np
from PIL import Image
out,*N=sys.argv[1:];W=[]
for n in N:
    d=np.load(f'/home/claude/hd/ground/{n}.npz');a,nn,h=[d[k].astype(np.float32) for k in 'anh'];nv=nn*2-1;nv/=np.linalg.norm(nv,axis=2,keepdims=True)+1e-6;L=np.array([-.45,.38,.81]);L/=np.linalg.norm(L);l=(nv@L);l=np.clip((l-.35)/.55,0,1)[...,None];c=a*(np.array([.60,.63,.82])*(1-l)+np.array([1.07,1.03,.95])*l)*1.0
    c=np.tile(c,(2,2,1));im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).resize((760,760),Image.LANCZOS);W.append(im)
o=Image.new('RGB',(760*len(W),760))
for i,m in enumerate(W):o.paste(m,(i*760,0))
o.save(out)
