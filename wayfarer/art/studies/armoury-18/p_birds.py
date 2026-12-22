# The birds that come down in flocks (js/birds.js): a body facing +z standing on nought, and the left wing with its hinge at nought.
from p_dun import *
def body(m,prof,c,x=1.0,y0=.0,tilt=.0,seg=11):       # an egg along z: prof = (z, radius up, radius side, middle height)
    m.loft([[V3(sx*math.sin(a),h+ry*math.cos(a),z) for a in [TAU*i/seg for i in range(seg)] for sx in(rs,)] for z,ry,rs,h in prof],c,angle=60)
def feet(m,x,h,c,web=0):
    for s in(-1,1):
        tb(m,[(s*x,h,.0),(s*x*1.05,.0,.015)],.008,c,5,1);[tb(m,[(s*x*1.05,.006,.015),(s*x*1.05+.035*math.sin(a),.004,.015+.05*math.cos(a))],.006,c,4,1) for a in(-.6,0,.6,3.14)] if not web else plate(m,[(-.035,.0),(.035,0),(.05,.075),(-.05,.075)],-.004,.004,flat3(c),M=TR(s*x*1.05,.006,.0)@RX(math.pi/2),bevel=0)
def eye(m,x,y,z,r=.017,c=0x14141a,ring=None):
    for s in(-1,1):
        if ring:ball(m,r*1.35,flat3(ring),M=TR(s*(x-.006),y,z),seg=8,rows=5)
        ball(m,r,flat3(c),M=TR(s*x,y,z+.003),seg=8,rows=5);ball(m,r*.35,flat3(0xffffff),M=TR(s*(x+r*.8),y+r*.4,z+r*.4),seg=5,rows=3)
def b_crow():
    m=Model('b_crow');G=lambda co,n,t:lerp(C(0x16161e),C(0x5a5a74),sstep(-.3,1,n.y*.8+n.z*.2))*(1+.2*noise(co,14))+C(0x101830)*.5*sstep(.5,.95,n.y);body(m,[(-.20,.03,.035,.235),(-.14,.085,.085,.215),(-.04,.125,.120,.200),(.07,.120,.112,.215),(.14,.085,.080,.250),(.19,.06,.055,.275)],G);body(m,[(.10,.05,.05,.275),(.15,.085,.078,.305),(.205,.090,.082,.315),(.255,.062,.058,.310),(.275,.03,.03,.303)],G)
    m.loft([[V3(x*w,.300+y*h-dy,z) for x,y in((-1,-.6),(0,-1),(1,-.6),(1,.5),(0,1),(-1,.5))] for z,w,h,dy in((.255,.026,.030,.0),(.31,.020,.026,.004),(.355,.010,.014,.014),(.385,.002,.003,.026))],lambda co,n,t:lerp(C(0x22222a),C(0x6a6670),sstep(-.4,.9,n.y)),angle=40);eye(m,.074,.335,.225,.017,0x0c0c10,0x5a5a6a)
    for i,a in enumerate((-.20,-.10,0,.10,.20)):m.loft([[V3(math.sin(a)*(z0)+x*w,.232-.018*abs(i-2)*.4-.05*(z0/.24),-.16-math.cos(a)*z0) for x in(-1,1)]+[V3(math.sin(a)*z0,.244-.05*(z0/.24),-.16-math.cos(a)*z0)] for z0,w in((0,.018),(.12,.030),(.19,.028),(.225,.010))],G,angle=40)
    for s in(-1,1):tb(m,[(s*.05,.12,.0),(s*.052,.07,.0)],.022,0,6,1,G)
    feet(m,.05,.08,0x2a2a30);return m
def wingm(m,L,fing,G,G2,arm=.055,n=8,wid=.17):          # along +x: shoulder, arm, and long feathers fanning back
    m.tube(spline([V3(0,.005,.03),V3(L*.32,.018,.075),V3(L*.62,.012,.055),V3(L*.82,.0,.02)],4),lambda u:arm*.42*(1-.62*u),6,G,angle=60)
    for i in range(n):
        u=i/(n-1);x0=lerp(.02,L*.74,u);z0=.045+.04*math.sin(math.pi*min(1,u*1.2));a=lerp(.02,1.12,u**1.7);D=V3(math.sin(a),-.02,-math.cos(a));Lf=lerp(wid,fing,sstep(.35,1,u));S=V3(math.cos(a),0,math.sin(a));w=lerp(.036,.024,u);y=.006-.0022*i
        P=[V3(x0,y,z0)+S*w*x+D*Lf*v+V3(0,.004*(x==0)-.012*v*v,0) for v in(0,.55,.86,1.0) for x in((-1,0,1) if v<.9 else (-.35,0,.35))];F=[]
        for r in range(3):
            for k in range(2):F.append((r*3+k,r*3+k+1,(r+1)*3+k+1,(r+1)*3+k))
        for f in(1,-1):ob=m.mesh([p+V3(0,.0015*f,0) for p in P],F,lambda co,nn,t,u=u,z0=z0:G2(co,nn,u,min(1,(V3(co.x,0,co.z)-V3(x0,0,z0)).length/Lf)),angle=60,ao=0);(sum(p.normal.y*p.area for p in ob.data.polygons)*f<0) and ob.data.flip_normals()
    for i in range(5):                                          # the short ones over their roots
        u=i/4;x0=lerp(.03,L*.60,u);a=lerp(0,.8,u*u);D=V3(math.sin(a),0,-math.cos(a));S=V3(math.cos(a),0,math.sin(a));P=[V3(x0,.017,.06)+S*.034*x+D*wid*.52*v+V3(0,-.006*v,0) for v in(0,.7,1) for x in((-1,1) if v<.9 else (-.4,.4))];ob=m.mesh(P,[(0,1,3,2),(2,3,5,4)],lambda co,nn,t:G(co,V3(0,1,0),t)*1.06,angle=60,ao=0);(sum(p.normal.y for p in ob.data.polygons)<0) and ob.data.flip_normals()
def b_crow_w():
    m=Model('b_crow_w');G=lambda co,n,t:lerp(C(0x16161e),C(0x5a5a74),sstep(-.3,1,n.y*.8+n.z*.2));wingm(m,.46,.25,G,lambda co,n,u,v:lerp(C(0x44445a),C(0x14141c),sstep(.2,1,v))*(1.0 if n.y>0 else .8));return m
def b_sparrow():
    m=Model('b_sparrow');BK=lambda co,n,t:lerp(lerp(C(0xf0e2c4),C(0xb08a62),sstep(.13,.24,co.y+.02*noise(co,20))),C(0x7a5234),sstep(.5,.95,n.y)*sstep(.18,.27,co.y))*lerp(.70,1.08,sstep(-.7,.9,n.y))*(1-.22*(math.sin(co.x*90+co.z*8)>.55)*(co.y>.22)*(co.z<.08));body(m,[(-.17,.035,.035,.225),(-.12,.085,.088,.205),(-.02,.130,.132,.195),(.08,.118,.118,.215),(.14,.08,.08,.255)],BK)
    HD=lambda co,n,t:(C(0x6a3f28) if co.y>.345 else C(0x2a201c) if (co.y<.292 and co.z>.17) else C(0xf4ecd8) if co.y<.318 else C(0xa87850))*lerp(.74,1.08,sstep(-.6,.9,n.y));m.lathe([(.098*math.sin(math.pi*i/11),-.098*math.cos(math.pi*i/11)) for i in range(12)],14,HD,M=TR(0,.315,.145),angle=60);m.loft([[V3(x*w,.305+y*h,z) for x,y in((-1,-.7),(0,-1),(1,-.7),(1,.6),(0,1),(-1,.6))] for z,w,h in((.225,.026,.026),(.262,.016,.018),(.292,.002,.002))],lambda co,n,t:lerp(C(0x4a4038),C(0xa09080),sstep(-.4,.9,n.y)),angle=40);eye(m,.078,.330,.200,.016)
    for i,a in enumerate((-.14,-.05,.05,.14)):m.loft([[V3(math.sin(a)*z0+x*w,.235+.06*(z0/.2),-.13-math.cos(a)*z0) for x in(-1,1)]+[V3(math.sin(a)*z0,.243+.06*(z0/.2),-.13-math.cos(a)*z0)] for z0,w in((0,.018),(.12,.026),(.175,.020))],lambda co,n,t:lerp(C(0x8a6242),C(0x5a3c28),sstep(-.18,-.30,co.z)),angle=40)
    feet(m,.045,.09,0xc08a6a);return m
def b_sparrow_w():
    m=Model('b_sparrow_w');G=lambda co,n,t:(C(0xf4ead0) if .175<co.x<.215 else lerp(C(0x7a5234),C(0xb88a5a),sstep(-.3,1,n.y)));wingm(m,.40,.17,G,lambda co,n,u,v:(lerp(C(0x9a6e48),C(0x4a3220),sstep(.1,.9,v)) if abs(((co.x*40)%1)-.5)>.14 else C(0xd8b890))*(1.0 if n.y>0 else .85),.05,7,.145);return m
def b_duck():
    m=Model('b_duck');BD=lambda co,n,t:(C(0x7a4630) if co.z>.09 else lerp(C(0xc8c0b0),C(0x8a7c68),sstep(.10,.22,co.y)) if co.z>-.17 else C(0x2a2a2e))*lerp(.70,1.10,sstep(-.6,.9,n.y))*(1+.10*math.sin(co.z*70+co.x*20)*(co.z<.08)*(co.y>.1));body(m,[(-.27,.02,.03,.205),(-.21,.055,.08,.185),(-.10,.100,.140,.140),(.03,.112,.152,.130),(.14,.098,.120,.150),(.21,.065,.075,.185)],BD)
    NK=lambda co,n,t:(C(0xf6f2e6) if .262<co.y<.292 else C(0x7a4630) if co.y<.262 else lerp(C(0x145a3a),C(0x4ac07a),sstep(-.2,.9,n.y*.6+n.z*.3+.2*n.x)))*lerp(.8,1.06,sstep(-.6,.9,n.y));m.tube(spline([V3(0,.18,.14),V3(0,.26,.195),V3(0,.32,.205)],5),lambda u:.062-.008*u,11,NK,angle=60);m.lathe([(.078*math.sin(math.pi*i/11),-.078*math.cos(math.pi*i/11)) for i in range(12)],13,NK,M=TR(0,.355,.225)@Matrix.Diagonal((.95,1,1.14,1)),angle=60)
    m.loft([[V3(x*w,.345+dy+y*h,z) for x,y in((-1,-.6),(0,-1),(1,-.6),(1,.4),(0,1),(-1,.4))] for z,w,h,dy in((.285,.030,.030,.0),(.33,.030,.018,-.010),(.375,.040,.010,-.014),(.395,.024,.006,-.014))],lambda co,n,t:lerp(C(0xb07a1a),C(0xf4c850),sstep(-.4,.9,n.y)),angle=40);eye(m,.066,.378,.262,.014)
    for i,a in enumerate((-.22,-.08,.08,.22)):m.loft([[V3(math.sin(a)*z0+x*w,.200+.035*(z0/.16),-.22-math.cos(a)*z0) for x in(-1,1)]+[V3(math.sin(a)*z0,.208+.035*(z0/.16),-.22-math.cos(a)*z0)] for z0,w in((0,.018),(.09,.024),(.13,.008))],lambda co,n,t:C(0xf0ece0)*lerp(.8,1.05,sstep(-.6,.9,n.y)),angle=40)
    for s in(-1,1):tb(m,[(s*.012,.205,-.225),(s*.014,.228,-.262),(s*.016,.243,-.258),(s*.017,.243,-.236)],.007,0x2a2a2e,5,3)
    return m
def b_duck_w():
    m=Model('b_duck_w');G=lambda co,n,t:lerp(C(0x7a6a54),C(0xb8a688),sstep(-.3,1,n.y));wingm(m,.44,.20,G,lambda co,n,u,v:((C(0x2f62c8) if .18<v<.62 else C(0xf4f0e4)) if .10<co.x<.215 and v>.12 else lerp(C(0x9a8a70),C(0x5a4e40),sstep(.1,.9,v)))*(1.0 if n.y>0 else .9),.055,8,.16);return m
