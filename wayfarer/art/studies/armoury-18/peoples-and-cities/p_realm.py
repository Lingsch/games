# The colours of a realm (Build 17.4): a banner for a house front, a tall one on a pole for squares and gates, and a painted shield for over a door,
# each with one of twelve signs on it (emb.py), and the post where a realm's orders are nailed up. Zone 0 is the cloth, zone 1 what is sewn on it.
# buildr.py bakes them into realm/NAME.json; packrealm.py writes art/props/realm.bin (bn_).
from p_city import *
from p_held import CL,TM,GOLDP,box_
from p_civic import orient,finial
from p_city import _wd,_irn
import emb
F0=lambda k=1:(lambda co,n,t:lerp(.66,1.12,sstep(-.7,.9,n.y*.45+abs(n.z)*.62+.05))*k*(1+.05*noise(V3(co.x*7,co.y*7,co.z*7),2)))
def tagc(f):f.stuff=4;return f                                   # woven
def area(P):return sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
def sign(m,k,cx,cy,s,z,M=None,back=False,flat=False,zf=None):    # the sign, cut out and sewn on: a little proud of the cloth
    E=emb.EM[k];f=-1 if back else 1
    for on,Z,dz in((E['on'],1,.012),(E['off'],0,.018)):
        for P in on:
            Q=[(cx+x*s,cy+y*s) for x,y in P]
            if area(Q)<0:Q=Q[::-1]
            # one face, turned to whoever looks at it
            V=[V3(f*x,y,(zf(f*x,y) if zf else z)+f*dz) for x,y in Q];m.mesh(V,[tuple(range(len(V)))],tagc(F0(1.04)),zone=Z,ao=.25);orient(m.parts[-1][0],V3(0,0,f))
def sheet(m,xs,ys,zf,zone,k=1,cut=None,sides=(1,-1)):             # a piece of cloth over a grid, seen from both sides
    G=[[V3(x,(cut(x,y) if cut else y),zf(x,(cut(x,y) if cut else y))) for y in ys] for x in xs]
    for q in sides:m.loft([list(r) for r in G],tagc(F0(k if q>0 else k*.94)),closed=False,caps=False,angle=60,zone=zone,ao=.5);orient(m.parts[-1][0],V3(0,0,q))
def lin(a,b,n):return [a+(b-a)*i/n for i in range(n+1)]
def flag(m,w,h,z0,tail,s,cy,k,both=False,edge=.13):               # w wide, h long, hanging from y=0, swallow-tailed; the sign in the middle hangs flat
    A=lambda x,y:sstep(.50,.98,abs(x)/(w/2))*.045+sstep(.66,1.0,-y/h)*.085
    zf=lambda x,y:z0+A(x,y)*math.sin(x*6.2+y*3.1+1.2)
    cut=lambda x,y:y-(tail*abs(x)/(w/2) if y<-h+.001 else tail*abs(x)/(w/2)*max(0,(-y/h-.6)/.4))
    ys=lin(0,-h+edge*1.15,9);bs=lin(-h+edge*1.15,-h,1);S=(1,-1)
    sheet(m,lin(-w/2+edge,w/2-edge,8),ys,zf,0,1,cut,S);sheet(m,lin(-w/2,-w/2+edge,1),ys,zf,1,1,cut,S);sheet(m,lin(w/2-edge,w/2,1),ys,zf,1,1,cut,S);sheet(m,lin(-w/2,w/2,8),bs,zf,1,.96,cut,S)
    sheet(m,lin(-w/2+edge,w/2-edge,8),lin(-.16,-.16-edge*.55,1),lambda x,y:zf(x,y)+.012,1,1,None,(1,));sign(m,k,0,cy,s,z0)
    if both:sheet(m,lin(-w/2+edge,w/2-edge,8),lin(-.16,-.16-edge*.55,1),lambda x,y:zf(x,y)-.012,1,1,None,(-1,));sign(m,k,0,cy,s,z0,back=True)
def house(k):         # over a front or beside a door. Its rod is at nought, against the wall
    m=M_('bn_house_'+k);tb(m,[(-.78,0,.15),(.78,0,.15)],.036,0x5a3c26,9,1,TM(0x5a3c26));[ball(m,.075,GOLDP(),M=TR(s*.82,0,.15),seg=10,rows=7) for s in(-1,1)]
    for s in(-1,1):tb(m,[(s*.52,.0,.02),(s*.52,.015,.15)],.022,0x3a3842,6,1,irn(0x3a3842));tb(m,[(s*.52,0,.0),(s*.52,0,.03)],.06,0x3a3842,8,1,irn(0x3a3842))
    [bx(m,(.10,.075,.085),(x,-.005,.15),0,paint=tagc(F0(.96)),bev=.012,zone=1) for x in(-.60,-.30,0,.30,.60)]
    m.parts[-1];T=len(m.parts);flag(m,1.36,2.25,.155,-.34,.50,-1.02,k);return m
def pole(k):          # stands by itself; two sides alike
    m=M_('bn_pole_'+k);H=6.9;ro(m,[(.62,0),(.62,.10),(.50,.16),(.50,.30),(.30,.40),(.20,.44)],(0,0,0),0x8d8a86,8,stn(0x8d8a86),angle=30);tb(m,[(0,.2,0),(0,H,0)],lambda u:.105-.045*u,0x6a4a2e,11,3,TM(0x6a4a2e));finial(m,(0,H,0),.42)
    for y in(1.15,2.3):m.lathe([(.098,y),(.125,y+.02),(.125,y+.09),(.095,y+.11)],11,irn(0x3a3842),caps=False,angle=40)
    tb(m,[(-.92,6.30,.15),(.92,6.30,.15)],.045,0x5a3c26,9,1,TM(0x5a3c26));[ball(m,.09,GOLDP(),M=TR(s*.96,6.30,.15),seg=10,rows=7) for s in(-1,1)];[tb(m,[(s*.80,6.33,.15),(0,6.80,.02)],.014,0xd8c8a0,5,1,CL(0xd8c8a0)) for s in(-1,1)];m.lathe([(.075,6.22),(.10,6.24),(.10,6.36),(.07,6.38)],11,irn(0x3a3842),caps=False,angle=40)
    tb(m,[(0,6.30,-.02),(0,6.30,.17)],.05,0x3a3842,8,1,irn(0x3a3842));n0=len(m.parts);flag(m,1.62,3.55,.155,-.45,.62,-1.42,k,both=True,edge=.15)
    for p in m.parts[n0:]:
        for v in p[0].data.vertices:v.co.y+=6.26
    return m
def shield(k):        # over a gate or a door: painted boards, an iron rim. The wall is at nought
    m=M_('bn_shield_'+k);O=[(-.50,.56),(0,.60),(.50,.56),(.50,.02),(.42,-.28),(.24,-.52),(0,-.70),(-.24,-.52),(-.42,-.28),(-.50,.02)][::-1]
    dome=lambda x,y:.115+.06*(1-min(1,(x*x/.27+(y*y)/.5)))
    from parts import plate
    plate(m,[(x*1.07,y*1.07) for x,y in O],.02,.10,irn(0x4a4852),bevel=.014)
    def pan(q0,q1,zone,dz=0):
        R=[[V3(x*q,y*q,dome(x*q,y*q)+dz) for x,y in O] for q in((1.0,.80) if q1 else (.80,.40,.02))]
        m.loft(R if not q1 else R,tag(lambda co,n,t:lerp(.72,1.14,sstep(-.5,.95,n.y*.45+n.z*.6))*(1+.06*noise(V3(co.x*5,co.y*5,1),2)),0),caps=False,zone=zone,angle=50,ao=.4);orient(m.parts[-1][0],V3(0,0,1))
    pan(1,1,1,.0);pan(0,0,0,.0);sign(m,k,0,.03,.30,0,zf=lambda x,y:dome(x,y)+.008)
    for x,y in O[::2]:ball(m,.034,irn(0x8a8890),M=TR(x*1.02,y*1.02,.112),seg=7,rows=4,ao=0)
    return m
for _k in emb.NAMES:
    for _n,_f in(('house',house),('pole',pole),('shield',shield)):exec(f"def bn_{_n}_{_k}():return {_n}('{_k}')")
def bn_board():       # where the orders are nailed up
    m=M_('bn_board')
    for s in(-1,1):tb(m,[(s*.86,-.1,0),(s*.86,2.35,0)],.075,0x5a4028,9,2,TM(0x5a4028));ball(m,.09,TM(0x5a4028),M=TR(s*.86,2.38,0),seg=8,rows=6)
    for i in range(6):box_(m,(1.66,.205,.05),(0,.92+.212*i,0),vr(0x8a6844,.12),bev=.012)
    for s in(-1,1):
        P=[V3(-1.08,2.40,.40*s),V3(1.08,2.40,.40*s),V3(1.08,2.74,0),V3(-1.08,2.74,0)];m.mesh(P,[(0,1,2,3)],TM(0x6a4a30),ao=.6);orient(m.parts[-1][0],V3(0,1,.6*s));m.mesh([p-V3(0,.05,0) for p in P],[(0,1,2,3)],TM(0x4a3422),ao=.6);orient(m.parts[-1][0],V3(0,-1,-.6*s))
    box_(m,(2.18,.07,.07),(0,2.76,0),0x5a4028,bev=.012);[box_(m,(2.16,.055,.05),(0,2.385,.40*s),0x5a4028,bev=.01) for s in(-1,1)]
    PAPER=lambda c:tagc(lambda co,n,t:C(c)*(.96+.07*noise(V3(co.x*9,co.y*9,0),2)))
    for x,y,w,h,a,c in((-.42,1.56,.62,.82,.02,0xf3e8cc),(.36,1.70,.50,.62,-.03,0xeadfc0),(.30,1.16,.44,.36,.04,0xf0e6cc),(-.52,1.02,.34,.24,-.05,0xe8dcba)):
        M=TR(x,y,.034)@RZ(a);N=6;m.loft([[M@V3(-w/2+w*i/N,q*h/2,.006+.018*(q<0)*abs(i/N-.5)*2) for q in(1,.2,-.6,-1)] for i in range(N+1)],PAPER(c),closed=False,caps=False,angle=60,ao=.3);orient(m.parts[-1][0],V3(0,0,1))
        for i in range(int(h/.085)-1):
            L=w*(.78 if i%4!=3 else .45);m.box((L,.016,.002),lambda co,n,t:C(0x4a4038),bevel=0,M=M@TR(-(w*.78-L)/2,h/2-.10-.085*i,.012+.018*max(0,(i*.085-h*.6)/h)),ao=0)
        m.lathe([(0,.012),(.040,.010),(.052,0)],9,tagc(F0(1)),M=M@TR(w*.26,-h/2+.07,.022)@RX(math.pi/2),caps=False,zone=1,ao=0);orient(m.parts[-1][0],V3(0,0,1));ball(m,.018,irn(0x4a4852),M=M@TR(0,h/2-.04,.02),seg=6,rows=4,ao=0)
    n0=len(m.parts);xs=(-.30,.30);sheet(m,lin(-.30,.30,4),lin(2.30,1.96,3),lambda x,y:.052+.02*math.sin(x*9+y*4)*(2.3-y)/.34,0,1,None,(1,-1)) if 0 else None;return m
