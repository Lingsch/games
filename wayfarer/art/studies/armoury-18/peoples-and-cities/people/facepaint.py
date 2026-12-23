# facepaint.py: eight grey pictures of what is painted on a face, laid out round the head (u: which way round, v: how high), on the plain head.
# Because every head has the same corners, they fit all of them.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as GF,map_coordinates as MC
AZ=2.45;Y0,Y1=-.13,1.02;ZC=-.02;R=512
def uvraw(V): a=np.arctan2(V[:,0],V[:,2]-ZC);return np.stack([.5+a/(2*AZ),(V[:,1]-Y0)/(Y1-Y0)],-1)
_uv=None
def uvof(V=None):
    # the shared corners on the picture: round the head and up it; where the nose stands out the map would fold over itself, so there the corners are spread evenly
    global _uv
    if _uv is None:
        q=uvraw(BV);M,n=nbr(len(BV));ty=S0.nose[0];inn=(np.hypot(BV[:,0],BV[:,1]-ty-.010)<.085)&(BV[:,2]>.2);mid=BV[:,0]<1e-6
        for _ in range(900):
            m=(M@q)/n[:,None];q[inn]=m[inn];q[mid&inn,0]=.5
        _uv=q
    return _uv
def surface(S):
    # the skin behind every point of the picture (right half), and how it faces
    u=(np.arange(R//2)+.5)/R+.5;v=1-(np.arange(R)+.5)/R;a=(u-.5)*2*AZ;y=Y0+v*(Y1-Y0);A,Y=np.meshgrid(a,y);A=A.ravel();Y=Y.ravel();d=np.stack([np.sin(A),np.zeros_like(A),np.cos(A)],-1).astype(np.float32);o=np.stack([np.zeros_like(A),Y,np.full_like(A,ZC)],-1).astype(np.float32);t=np.full(len(A),.60,np.float32)
    for _ in range(26): D,_n=S.at(o+d*t[:,None],False);t-=np.clip(D,-.03,.09)*.92;t=np.maximum(t,.004)
    P=o+d*t[:,None];return P,S.normals(P),A.reshape(R,R//2),Y.reshape(R,R//2)
def noise(seed,s,shape=(R,R)): r=np.random.default_rng(seed).normal(size=shape);g=GF(r,s,mode='wrap');return g/g.std()
def bake(S=S0):
    P,N,A,Y=surface(S);x,y,z=np.abs(P[:,0]),P[:,1],P[:,2];g=lambda c,r:np.exp(-(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));H=lambda m:np.clip(m,0,1).reshape(R,R//2);full=lambda m:np.concatenate([m[:,::-1],m],1)
    ty,tz,nw=S.nose;ex,ey,ez,er=S.eye;mw,my,mz,lp=S.mouth;out=[]
    # how shut in each spot is: the hollows are darker
    ao=np.zeros(len(P))
    for h,k in ((.02,.30),(.05,.34),(.11,.36)): D,_=S.at((P+N*h).astype(np.float32),False);ao+=k*np.clip(1-D/h,0,1)
    dn=np.clip(-N[:,1]-.25,0,1)
    # 0 lips
    cv=S.sm*np.clip(x/mw,0,1.2)**2;d=np.clip(1-(x/mw)**2,0,1);up=my+cv+.031*lp*d**.55-.0050*lp*np.exp(-(x/.013)**2);lo=my+cv-.041*lp*d**.62;e=np.minimum(np.minimum(up-y,y-lo),(mw*1.02-x)*.6);m=ss(-.0015,.0075,e)*(z>mz-.09);L=lipline(S,x);hi=np.exp(-(((y-(L-.021*lp))/.0075)**2+(x/(mw*.55))**2));lips=m*np.where(y>L,1.,.86)*(1-.50*hi);out.append(full(H(lips)))
    # 1 warmth: cheeks, nose, chin, round the eyes
    b=1.0*g((.150,.350,.26),(.080,.060,.10))+1.0*g((0,ty+.004,tz),(.048,.036,.055))+.45*g((0,.085,.32),(.06,.045,.06))+.40*g((ex,ey-.045,ez+.08),(.07,.035,.07))+.25*g((ex,ey+.075,ez+.08),(.08,.03,.08))+.35*g((mw*1.1,my,mz-.06),(.03,.03,.05))+.35*g((.27,.45,-.05),(.05,.10,.08))
    bl=full(H(b*.92));bl=np.clip(bl*(1+.10*noise(5,9)),0,1);out.append(bl)
    # 2 shade: hollows, sockets, under the brow, the nose, the lip, the jaw
    ball=np.exp(-(((x-ex)/(er*1.02))**2+((y-ey)/(er*1.02))**2)**4)*(z>.1);s=.42*ao*(1-ball)+.40*g((ex,ey+.060,ez+.06),(.088,.026,.08))*(1-.6*ball)+.26*g((ex-.056,ey+.030,.30),(.022,.045,.05))+.26*g((0,my-.056,mz-.01),(.050,.012,.04))+.26*g((.045,ty-.004,tz-.055),(.012,.024,.03))+.22*dn+.26*np.clip((.10-y)/.14,0,1);sh=full(H(s*.85));sh=GF(sh,2.2);out.append(sh)
    # 3 lines: between the lips, the fold of the upper lid, the nostrils
    ln=np.exp(-((y-L)/.0036)**2)*ss(1.12*mw,.98*mw,x)*(z>mz-.10);ln=np.maximum(ln,.8*np.exp(-(((x-mw*1.03)/.009)**2+((y-L)/.007)**2))*(z>mz-.10))
    q=P.copy();q[:,0]=x;q=q-np.array([ex,ey,ez]);r=np.linalg.norm(q,axis=1);az=np.arctan2(q[:,0],q[:,2]);el=np.arctan2(q[:,1],np.hypot(q[:,0],q[:,2]));al=S.al;u,l=up_lo(al,np.clip(az,al[4],al[5]));t=np.clip((az-al[4])/(al[5]-al[4]),0,1);
    ln=np.maximum(ln,.95*np.clip(1-np.sqrt(((x-.0185*nw)/.0105)**2+((y-(ty-.030))/.0085)**2),0,1)**.5*(z>tz-.075));out.append(full(H(ln)))
    # 4 the shadow of a beard, in short strokes
    be=np.clip(1.5*g((0,.115,.24),(.17,.115,.18))+1.0*g((.17,.21,.09),(.09,.11,.13))+.95*g((0,.247,.35),(.078,.024,.06)),0,1)*ss(.300,.262,y-.30*np.clip(.12-z,0,.2))*(1-.85*m)*ss(-.10,.0,y);st=noise(11,(1.7,.75));st=ss(-1.1,1.2,st);out.append(np.clip(full(H(be))*(.42+.62*st),0,1))
    # 5 freckles
    fr=np.zeros((R,R));rr=np.random.default_rng(21);yy,xx=np.mgrid[0:R,0:R];px=lambda a:(.5+a/(2*AZ))*R;py=lambda v:(1-(v-Y0)/(Y1-Y0))*R
    for i in range(170):
        a=rr.normal(0,.52);v=rr.normal(.375,.042)-.05*abs(a)
        if abs(a)>1.15 or v>.445 and abs(a)>.16: continue
        c=(px(a),py(v));rad=rr.uniform(.9,2.0);k=rr.uniform(.45,1.);w=np.exp(-(((xx-c[0])/(rad*1.15))**2+((yy-c[1])/rad)**2)**1.4);fr=np.maximum(fr,k*w)
    out.append(np.clip(fr,0,1))
    # 6 the lines of age: brow, eyes, from the nose to the mouth, round the mouth
    wr=np.zeros(len(P));seg=lambda pts,w,k:lineof(P,x,pts,w,k)
    for i in range(3): yb=.660+i*.047;wr=np.maximum(wr,.75*np.exp(-((y-yb-.010*np.cos(x*22+i))/.0050)**2)*ss(.17-.02*i,.09,x)*(z>.1))
    for a0,a1,s0,s1 in ((.215,.262,.500,.522),(.217,.268,.486,.489),(.214,.262,.471,.456)): wr=np.maximum(wr,seg([(a0,s0),(a1,s1)],.0042,.8)*ss(.075,.125,z))
    wr=np.maximum(wr,seg([(.052,ty+.006),(.080,.292),(.103,.245),(.112,.205)],.0062,.95));wr=np.maximum(wr,seg([(mw*1.10,my-.012),(mw*1.16,.135),(mw*1.05,.100)],.0050,.6));wr=np.maximum(wr,seg([(ex-.056,ey-.046),(ex-.046,ey-.060),(ex-.030,ey-.074),(ex-.008,ey-.083),(ex+.016,ey-.083),(ex+.038,ey-.074),(ex+.056,ey-.058)],.0052,.75));wr=np.maximum(wr,seg([(.020,.560),(.017,.610)],.0040,.7));wr=np.maximum(wr,.55*g((ex,ey-.072,ez+.07),(.055,.016,.05)));
    out.append(full(H(wr)))
    # 7 the roots of the hair
    from hair import hairline,C0 as c0
    q=P-c0;a=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]));el=np.degrees(np.arcsin(np.clip(q[:,1]/np.linalg.norm(q,axis=1),-1,1)));hl=hairline(31.5,27,-6,7,-33);ln=np.array([hl(v) for v in np.linspace(0,180,181)]);d=el-np.interp(a,np.arange(181),ln);dd=full(d.reshape(R,R//2));st=noise(14,(3.2,.8));sc=ss(-2.2,3.2,dd+1.8*st)*(.86+.10*np.clip(st,-1,1));out.append(np.clip(sc,0,1));return out
def lineof(P,x,pts,w,k):
    d=np.full(len(P),9.);q=np.stack([x,P[:,1]],-1);n=0
    for a,b in zip(pts[:-1],pts[1:]):
        a,b=np.array(a),np.array(b);h=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.minimum(d,np.linalg.norm(q-a-h[:,None]*(b-a),axis=1))
    return k*np.exp(-(d/w)**2)*(P[:,2]>.02)
if __name__=='__main__':
    import time;t=time.time();M=bake();print(round(time.time()-t,1));np.save(WD+'/paint.npy',np.array(M,np.float32));o=Image.new('L',(R*4,R*2))
    for i,m in enumerate(M): o.paste(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)),((i%4)*R,(i//4)*R))
    o.save(WD+'/paint.png');o.save(WD+'/folk-paint.webp',quality=82,method=6);print(os.path.getsize(WD+'/folk-paint.webp')//1024,'KB')
