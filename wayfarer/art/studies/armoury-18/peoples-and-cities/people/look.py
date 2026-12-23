# look.py: pictures of a model from several sides
import numpy as np,ctypes,math,os
from PIL import Image
L=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'libprev.so'));f=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t))
def rot(yaw,pitch):
    c,s=math.cos(yaw),math.sin(yaw);a,b=math.cos(pitch),math.sin(pitch);return np.array([[c,0,-s],[-b*s,a,-b*c],[a*s,b,a*c]],np.float32)
def shot(parts,yaw=0,pitch=0,W=360,H=440,ctr=(0,.5,0),size=1.3,eye=6,bg=(206,222,232),ss=2,light=(.5,.64,.58),shade=(.76,.65,.71)):
    # parts: list of (V, N, C, I); size: how many units fit the height
    R=rot(yaw,pitch);w,h=W*ss,H*ss;rgb=np.ones((h,w,3),np.float32)*np.array(bg,np.float32)/255;rgb*=np.linspace(1.04,.93,h,dtype=np.float32)[:,None,None];Z=np.full((h,w),-1e9,np.float32);c=R@np.array(ctr,np.float32);ld=np.array(light,np.float32);ld/=np.linalg.norm(ld);sh=np.array(shade,np.float32)
    for V,N,C,I in parts:
        A=np.zeros((len(V),9),np.float32);A[:,:3]=np.asarray(V,np.float32)@R.T;A[:,:3]-=np.array([0,0,c[2]],np.float32);A[:,3:6]=np.asarray(N,np.float32)@R.T;A[:,6:]=C;A=np.ascontiguousarray(A);J=np.ascontiguousarray(np.asarray(I),np.int32)
        L.draw(f(A,ctypes.c_float),f(J,ctypes.c_int),len(J),ctypes.c_float(h/size),ctypes.c_float(c[0]),ctypes.c_float(c[1]),ctypes.c_float(eye*size/1.3 if eye else 0),w,h,f(rgb,ctypes.c_float),f(Z,ctypes.c_float),f(ld,ctypes.c_float),f(sh,ctypes.c_float))
    im=Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8));return im.resize((W,H),Image.LANCZOS) if ss>1 else im
def sheet(ims,cols,path,pad=4):
    W,H=ims[0].size;r=(len(ims)+cols-1)//cols;o=Image.new('RGB',(cols*(W+pad)-pad,r*(H+pad)-pad),(250,248,242))
    for i,m in enumerate(ims): o.paste(m,((i%cols)*(W+pad),(i//cols)*(H+pad)))
    o.save(path);return o.size
