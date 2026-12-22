from a_robe import *
CLK=[['cloak',0,0]]
def cape(m,p,lin,top=1.10,hem=.16,a=1.95,r0=.030,r1=.105,n=22,wav=.030,fold=7,trim=None,trimw=.035,ragged=0,scallop=0,seed=4):
    """hangs from the shoulders behind the back; a: how far round toward the front it comes"""
    r=random.Random(seed);A=[lerp(pi-a,pi+a,j/n) for j in range(n+1)];H=h_cape();cut=[(-.10*ragged*r.random() if ragged else 0)+(scallop*abs(math.sin((j/n)*pi*5)) if scallop else 0) for j in range(n+1)]
    Y=lambda y0,j,u:lerp(top,hem-cut[j],u)
    def pt(j,u,o=0):
        t=A[j];y=lerp(top,hem-cut[j],u);d=r0+(r1-r0)*u**1.1+.050*sstep(0,.18,u)*gau(y,.95,.30)*0;w=wav*u**.8*math.cos((j/n)*TAU*fold/2)*1.0;narrow=lerp(1,.86,u*0);rr=lk(RF['trunk'],t,(max(y,AT['spine'].y)-Y0)/(Y1-Y0))+d+w+o
        side=sstep(1.2,1.9,abs(wr(t-pi)))*0
        return V3(math.sin(t)*rr*1.02,y,math.cos(t)*rr)
    U=(0,.05,.10,.16,.22,.29,.36,.43,.50,.57,.64,.72,.80,.87,.94,1)
    m.loft([[pt(j,u) for j in range(n+1)] for u in U]+[[pt(j,1,-.007) for j in range(n+1)]],p,caps=False,closed=False,hang=H,angle=60,orient='T')
    m.loft([[pt(j,u,-.008) for j in range(n+1)] for u in U[::-1]],lin,caps=False,closed=False,hang=H,angle=60)
    for j in(0,n):m.tube([pt(j,u,-.004) for u in U],.0065,5,trim or p,hang=H,angle=60)
    if trim:m.loft([[pt(j,u,o) for j in range(n+1)] for u,o in((1-trimw/(top-hem),.001),(1-trimw/(top-hem)+.004,.005),(1.0,.005),(1.003,-.003))],trim,caps=False,closed=False,hang=H,angle=60)
    return pt
def h_mantle(co):
    q=abs(co.x);return (2,'spine','spine',0,0) if q<.165 else (2,'armL' if co.x>0 else 'armR','spine',.62,0)
def mring(gap=0,n=32,y0=1.035,reach=.335,ny=1.160,neck=.098,drop=0,scallop=0,front=.150,bump=.040,ks=(0,.2,.42,.64,.84,1),o=0,dy=0):
    a=(gap,TAU-gap) if gap else (0,TAU);N=n+1 if gap else n;A=[lerp(a[0],a[1],j/n) for j in range(N)];Q=[]
    for k in ks:
        R=[]
        for t in A:
            s_,c_=math.sin(t),math.cos(t);w=abs(s_)**1.6;yk=lerp(ny,y0-drop*max(0,-c_)+scallop*abs(math.sin(t*6)),k**lerp(1.1,2.6,w))+bump*w*math.sin(pi*min(1,k*1.05));q=k**.80;rx=lerp(neck,reach,q);rz=lerp(neck*.95,front+.045+.020*(c_<0),q);R.append(V3(s_*(rx+o),yk+dy,c_*(rz+o)))
        Q.append(R)
    return Q
def mantle(m,p,lin=None,gap=.0,trim=None,edge=.0055,n=32,**k):
    """a short collar-cape over both shoulders, clear of the tops of the arms"""
    R=mring(gap,n,**k);m.loft(R,p,caps=False,closed=not gap,hang=h_mantle,angle=50,orient='T')
    m.loft([R[-1],mring(gap,n,ks=(1,),o=-.006,dy=-.004,**k)[0],mring(gap,n,ks=(.7,),o=-.004,dy=-.012,**k)[0]],lin or p,caps=False,closed=not gap,hang=h_mantle,angle=50)
    if trim:P=mring(gap,n,ks=(1,),o=.002,**k)[0];m.tube(P+([P[0]] if not gap else []),edge,6,trim,caps=bool(gap),hang=h_mantle,angle=60)
    return R
def clasp(m,h=0xe0b050,g=(0x2a5cc0,0x9ccaff),y=1.075,x=.075,z=.20,ch=True):
    H=lambda co:(2,'spine','spine',0,0)
    for s in(1,-1):M=TR(s*x,y,z-.012)@RY(s*.35);m.lathe([(.0205,-.004),(.0205,.004),(.014,.009),(0,.010)],12,met(h),M=M@RX(pi/2),hang=H,angle=30);gem(m,M@TR(0,0,.008)@RX(pi/2),.0095,*g,hang=H)
    if ch:m.tube(spline([(-x+.01,y-.005,z),(0,y-.030,z+.008),(x-.01,y-.005,z)],5),.0042,5,met(h),hang=H)
def hooddown(m,p,lin,y=1.12):          # the hood lying on the shoulders
    H=lambda co:(2,'spine','spine',0,0);R=[]
    for k,(o,h,b) in enumerate(((0,0,0),(.022,.030,.03),(.030,.052,.075),(.012,.058,.10),(-.018,.040,.085),(-.030,.012,.05))):R.append([V3(math.sin(t)*(.105+o)*1.05,y+h*(.55+.45*max(0,-math.cos(t)))-.075*b/.1*max(0,-math.cos(t))**3*.6,math.cos(t)*(.105+o)-b*max(0,-math.cos(t))**1.5) for t in[lerp(.55,TAU-.55,j/20) for j in range(21)]])
    m.loft(R,lambda co,n,t:p(co,n,t),caps=False,closed=False,hang=H,angle=55)
