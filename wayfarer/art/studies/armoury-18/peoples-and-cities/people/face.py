# face.py: everything on the head but the hair: skin, eyes, lids, lashes, brows, ears. Each part: (V, N, C, F, zone, joint)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from head import *
def up_lo(al,az):
    a0,a1,up,lo,tl,sk,p0,p1,p2=al[4:13];u=np.clip((az-a0)/(a1-a0),0,1);q=np.clip(np.sin(np.pi*u**p0),0,1);return up*q**p1+tl*(u-.5)+sk*(u-.45),-lo*q**p2+tl*(u-.5)
def onball(c,r,az,el): return np.stack([c[0]+r*np.cos(el)*np.sin(az),c[1]+r*np.sin(el),c[2]+r*np.cos(el)*np.cos(az)],-1)
def strip(rows):
    # rows: a list of lines of points, all of one length -> V, F
    n=len(rows[0]);V=np.concatenate(rows);F=[]
    for i in range(len(rows)-1):
        for j in range(n-1): a=i*n+j;F+=[(a,a+1,a+n+1),(a,a+n+1,a+n)]
    return V.astype(np.float32),np.array(F,np.int32)
def smooth(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V);[np.add.at(N,F[:,k],n) for k in range(3)];return N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
def face_out(V,F,toward):
    # turn the strip so that it looks away from the point `toward`
    N=smooth(V,F);return F if ((V-np.array(toward))*N).sum()>0 else F[:,::-1]
def front(S,x,y,z0=.62):
    # where the face is, straight ahead of the point (x, y)
    x=np.asarray(x,np.float32);y=np.asarray(y,np.float32);z=np.full(x.shape,z0,np.float32)
    for _ in range(40): D,_n=S.at(np.stack([x,y,z],-1),False);z-=np.clip(D,-.05,.05)*.8
    return np.stack([x,y,z],-1)
def paint(S,V,N,lips=(.84,.60,.60),blush=.5,socket=.45,stubble=0.,freckle=0.,line=.8):
    p=S.p;C=np.ones((len(V),3),np.float32);x,y,z=np.abs(V[:,0]),V[:,1],V[:,2];g=lambda c,r:np.exp(-(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2))
    def mix(m,c): m=np.clip(m,0,1)[:,None];C[:]=C*(1-m)+C*np.array(c,np.float32)*m
    ty,tz,nw=S.nose;ex,ey,ez,er=S.eye;mw,my,mz,lp=S.mouth;f=np.clip((N[:,2]+.2)/.9,0,1)
    mix(blush*g((.150,.350,.26),(.075,.055,.09)),(1.02,.80,.77));mix(blush*1.1*g((0,ty+.004,tz),(.045,.034,.05)),(1.02,.81,.78));mix(blush*.5*g((0,.09,.32),(.06,.04,.06)),(1.0,.86,.84))
    mix(socket*g((ex,ey+.050,ez+.07),(.088,.030,.08)),(.84,.72,.75));mix(socket*(.25+.75*p['age'])*g((ex-.03,ey-.055,ez+.07),(.055,.022,.06)),(.88,.76,.79));mix(socket*.9*g((.055,ey+.012,.30),(.025,.05,.06)),(.86,.74,.76))
    mix(.30*np.clip((.13-y)/.16,0,1)+.25*np.clip(-N[:,1]-.45,0,1),(.80,.70,.72));mix(.25*np.clip((y-.86)/.2,0,1),(.96,.94,.94));mix(.28*g((.205,.30,.10),(.05,.09,.10)),(.88,.80,.81))
    if stubble: mix(stubble*np.clip(g((.0,.12,.24),(.17,.11,.17))*1.5+.9*g((.15,.22,.10),(.09,.10,.12))+.7*g((0,.245,.35),(.07,.022,.05)),0,1)*(y<.285),(.70,.70,.76))
    cv=S.sm*np.clip(x/mw,0,1.2)**2;d=np.clip(1-(x/mw)**2,0,1);u=my+cv+.030*lp*d**.55-.0045*lp*np.exp(-(x/.013)**2);l=my+cv-.040*lp*d**.62;e=np.minimum(np.minimum((u-y),(y-l)),(mw-x)*.6);m=np.clip(e/.0075,0,1)**.8*(z>mz-.080);mix(m*p.get('lipk',.86),lips);mix(m*(y>my+cv)*.5,(.86,.80,.80));0
    mix(np.exp(-((y-(my-.0010+cv))/.0040)**2)*np.clip((mw*1.08-x)/.012,0,1)*(z>mz-.085)*line,(.42,.26,.28))
    if freckle:
        r=np.random.default_rng(3);q=np.stack([r.uniform(-.24,.24,46),r.uniform(.29,.42,46)],-1)
        for a,b in q: mix(freckle*np.exp(-(((V[:,0]-a)/.0062)**2+((y-b)/.0062)**2))*np.clip((N[:,2]-.45)*4,0,1),(.78,.62,.52))
    return C
def eyes(S,look=(0,0),iris=.62,pupil=.30):
    ex,ey,ez,er=S.eye;v,f,z=eyeball(er,iris,pupil,24);out=[]
    for sd in (1,-1): out.append((v+np.array([sd*ex,ey,ez],np.float32),v/er,z,f,'eye','eyeL' if sd>0 else 'eyeR'))
    # a spark of light, high on the side of the sun, on both
    for sd in (1,-1):
        c=np.array([sd*ex,ey,ez]);az,el=.19,.22;P=[onball(c,er*1.012,np.array([az]),np.array([el]))[0]]+[onball(c,er*1.010,np.array([az+.135*math.sin(t)]),np.array([el+.155*math.cos(t)]))[0] for t in np.linspace(0,2*math.pi,9)[:-1]];V=np.array(P,np.float32);out.append((V,np.tile([[0,.3,.95]],(9,1)).astype(np.float32),np.full(9,5),np.array([(0,1+(j+1)%8,1+j) for j in range(8)],np.int32)[:,::1],'eye','eyeL' if sd>0 else 'eyeR'))
        c=np.array([sd*ex,ey,ez]);az,el=-.17,-.23;P=[onball(c,er*1.012,np.array([az]),np.array([el]))[0]]+[onball(c,er*1.010,np.array([az+.055*math.sin(t)]),np.array([el+.060*math.cos(t)]))[0] for t in np.linspace(0,2*math.pi,9)[:-1]];out.append((np.array(P,np.float32),np.tile([[0,.3,.95]],(9,1)).astype(np.float32),np.full(9,5),np.array([(0,1+(j+1)%8,1+j) for j in range(8)],np.int32),'eye','eyeL' if sd>0 else 'eyeR'))
    return out
def lids(S,lash=1.,low=.5):
    ex,ey,ez,er=S.eye;al=S.al;out=[];n=17;az=np.linspace(al[4]+.015,al[5]-.01,n);u,l=up_lo(al,az);t=np.linspace(0,1,n)
    for sd in (1,-1):
        c=np.array([ex,ey,ez]);M=np.array([sd,1,1],np.float32);jn='L' if sd>0 else 'R'
        # the dark line of the upper lashes, thickest at the outer corner, and a wing for those who have one
        th=(.030+.050*t**1.3)*(.55+.45*lash)*np.clip(np.sin(np.pi*np.clip(t*.93+.05,0,1))**.35,0,1);R0=er+.0085;wing=np.where(t>.86,(t-.86)/.14,0)*lash
        a=onball(c,R0,az,u-.022);b=onball(c,er+.0150+.004*lash,az+wing*.05,u+th*.25+wing*.05);d=onball(c,er+.0136,az+wing*.09,u+th+wing*.10)
        V,F=strip([a,b,d]);F=face_out(V,F,c);V=V*M;out.append((V,smooth(V,F if sd>0 else F[:,::-1]),np.full((len(V),3),[.16,.11,.12],np.float32),F if sd>0 else F[:,::-1],'dark','head'))
        if low:
            a=onball(c,er+.0085,az,l+.012);b=onball(c,er+.0140,az,l-.016-.012*t);V,F=strip([a,b]);F=face_out(V,F,c);V=V*M;out.append((V,smooth(V,F if sd>0 else F[:,::-1]),np.full((len(V),3),np.array([.58,.36,.36])*(1.5-low),np.float32),F if sd>0 else F[:,::-1],'skin','head'))
        # the lid that comes down when the eye shuts: it waits inside the upper one
        m=11;az2=np.linspace(-1.05,1.10,m);rows=[onball(c,er+.0052,az2,np.full(m,e)) for e in (.42,.60,.85,1.15,1.45)];V,F=strip(rows);F=face_out(V,F,c);rowc=np.repeat(np.array([.40,.92,.95,.95,.95]),m)[:,None]*np.array([[1,.86,.86]]);V=V*M;out.append((V,smooth(V,F if sd>0 else F[:,::-1]),rowc.astype(np.float32),F if sd>0 else F[:,::-1],'skin','lid'+jn))
    return out
def brows(S,thick=1.,arch=0.,length=1.,drop=0.,rough=0.,bush=0.,inner=.046):
    out=[];n=13;t=np.linspace(0,1,n);x=inner+(S.p['w']*.196*length)*t;y0=S.browy+.006+drop;cy=y0+.026*np.sin(np.pi*np.clip(t*1.02,0,1)*.92)*(1+arch)-.020*t**2.2-.012*(1-t)**3
    w=.0185*thick*(np.clip(t/.10,0,1)**.6)*(1-.72*t**1.7);r=np.random.default_rng(5);jag=rough*r.uniform(-1,1,n)*.006
    if thick<.05: cy=cy*1.; hid=-.03
    else: hid=0.
    L=[(cy-w,.0005),(cy-w*.45,.0075+.006*bush),(cy+w*.40+jag,.0085+.010*bush),(cy+w+jag*1.4,.0012)];rows=[]
    for yy,o in L:
        P=front(S,x,yy);_,N=S.at(P);N/=np.linalg.norm(N,axis=1)[:,None];rows.append(P+N*(o+hid))
    V,F=strip(rows);F=face_out(V,F,(.1,.5,0))
    for sd in (1,-1): W=V*np.array([sd,1,1],np.float32);G=F if sd>0 else F[:,::-1];k=np.tile(np.concatenate([np.full(n,v) for v in (.78,.92,1.05,1.10)])[:,None],(1,3));out.append((W,smooth(W,G),k.astype(np.float32),G,'brow','browL' if sd>0 else 'browR'))
    return out
def ears(S,size=1.,point=0.,x=None):
    E=ear(1,point);v,f=E.mesh((-.05,-.14,-.08),(.07,.20+.06*point,.08),.0055);n=E.normals(v);out=[]
    a=.40;c,s=math.cos(a),math.sin(a);R=np.array([[c,0,-s],[0,1,0],[s,0,c]],np.float32);sx=S.p['w']
    w=np.array([[x or .262*sx,.452,-.050]],np.float32);d,_=S.at(w);
    for _ in range(12): d,N=S.at(w);w[:,0]-=(d-(-.004))*.9
    V=(v*size)@R.T+w;N=n@R.T;C=np.ones((len(V),3),np.float32)*np.array([1.0,.90,.88],np.float32);C*=(1-.22*np.clip((.012-v[:,0])/.02,0,1)*(np.abs(v[:,1])<.06))[:,None]
    for sd in (1,-1): M=np.array([sd,1,1],np.float32);out.append((V*M,N*M,C,f if sd>0 else f[:,::-1],'skin','head'))
    return out
def skin(S,h=.0062,**k):
    V,F=S.mesh((-.44,-.32,-.56),(.44,1.06,.52),h);ex,ey,ez,er=S.eye;x=np.abs(V[:,0])-ex;r=np.sqrt(x*x+(V[:,1]-ey)**2+(V[:,2]-ez)**2);hid=r<er-.0005;F=F[~hid[F].any(1)];use=np.zeros(len(V),bool);use[F]=True;ix=np.cumsum(use)-1;V=V[use];F=ix[F].astype(np.int32);N=S.normals(V);C=paint(S,V,N,**k)
    # the inside of the lids is wet and pink
    x=np.abs(V[:,0])-ex;r=np.sqrt(x*x+(V[:,1]-ey)**2+(V[:,2]-ez)**2);m=np.clip((er+.0085-r)/.004,0,1)[:,None];C=C*(1-m)+C*np.array([.92,.66,.66],np.float32)*m
    return [(V,N,C.astype(np.float32),F,'skin','head')]
def colour(parts,skin=(.93,.72,.58),hair=(.45,.20,.10),iris=(.24,.46,.62)):
    sk,ha,ir=[np.array(c,np.float32) for c in (skin,hair,iris)];PAL=np.array([(.97,.95,.93),ir*.28,ir,np.minimum(1,ir*1.55+.10),(.05,.04,.06),(1.25,1.25,1.25)],np.float32);out=[]
    for V,N,C,F,z,j in parts:
        if z=='eye': c=PAL[C]
        elif z=='skin': c=C*sk
        elif z in('hair','brow'): c=C*ha*(.78 if z=='brow' else 1)
        else: c=C
        out.append((V,N,c.astype(np.float32),F))
    return out
