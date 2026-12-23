import numpy as np,math
from PIL import Image,ImageDraw
def wire(V,F,yaw=0,W=560,H=640,ctr=(0,.45,0),size=1.45,col=(40,60,90),N=None):
    c,s=math.cos(yaw),math.sin(yaw);R=np.array([[c,0,-s],[0,1,0],[s,0,c]]);P=(V-np.array(ctr))@R.T;k=H/size*2;X=W+P[:,0]*k;Y=H-P[:,1]*k;im=Image.new('RGB',(W*2,H*2),(245,243,238));d=ImageDraw.Draw(im)
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None];o=np.argsort(P[F][:,:,2].mean(1))
    for i in o:
        if n[i,2]<=0: continue
        a,b,c_=F[i];l=.55+.45*max(0,n[i]@np.array([.5,.6,.62]));d.polygon([(X[a],Y[a]),(X[b],Y[b]),(X[c_],Y[c_])],fill=(int(235*l),int(200*l),int(175*l)),outline=col)
    return im.resize((W,H),Image.LANCZOS)
