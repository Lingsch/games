from goods import *
# profiles (r,y); every vessel stands on the ground
def vessel(m,prof,paint,seg=28,**k): m.lathe(prof,seg,paint,angle=50,**k)
def p_heal():
    m=Model('p_heal');pr=fold([(0,.004),(.040,.002),(.078,.030),(.088,.072),(.066,.112),(.030,.136),(.022,.150),(.022,.172),(.030,.178),(.029,.186),(.018,.187)],3)
    vessel(m,pr,glass(0xd6263a,0xff8a7a,.105));cork(m,.180,.021);ringband(m,pr,.142,.012,0xe0b04a)
    plate(m,heartpts(.034),0,.003,hexc(0xf6d9a0),M=TR(0,.066,.0885)@RX(-.05),bevel=.001);plate(m,heartpts(.024),0,.0045,hexc(0xc4202e),M=TR(0,.066,.0885)@RX(-.05),bevel=.001);return m.finish(reach=.05)
def p_heal2():
    m=Model('p_heal2');pr=[(0,.0),(.052,.0),(.060,.006),(.098,.070),(.100,.092),(.070,.150),(.030,.170),(.026,.196),(.036,.204),(.034,.214),(.020,.215)]
    vessel(m,pr,glass(0xb8122c,0xff6a5e,.135,hi=(.5,.9)),seg=8);ball(m,.030,lambda co,n,t:lerp(C(0xc81e34),C(0xffb0a0),.5+.5*n.y),M=TR(0,.243,0),seg=6,rows=4)
    ringband(m,pr,.176,.014,0xe8b84a,seg=8);m.lathe([(.055,.0),(.072,.004),(.070,.014),(.060,.016)],8,hexc(0xe0aa40),angle=30)
    for j in range(8):
        a=TAU*j/8;P=[V3((rad_at(pr,y)+.002)*math.sin(a),y,(rad_at(pr,y)+.002)*math.cos(a)) for y in(.012,.040,.070,.092,.120,.150)];m.tube(P,.0032,6,lambda co,n,t:C(0xe8b84a)*(.8+.35*max(0,n.y+n.z*.4)),angle=60)
    plate(m,heartpts(.036),0,.005,hexc(0xffd98a),M=TR(0,.088,.0935),bevel=.0015);return m.finish(reach=.05)
def p_mana():
    m=Model('p_mana');pr=fold([(0,.003),(.034,.002),(.068,.022),(.074,.055),(.052,.104),(.028,.142),(.018,.170),(.018,.190),(.026,.196),(.024,.203),(.015,.204)],3)
    vessel(m,pr,glass(0x1f5fd6,0x7ad0ff,.120));ringband(m,pr,.150,.010,0xb8c8d8);plate(m,starpts(.028,5),-.004,.004,lambda co,n,t:lerp(C(0x9ad8ff),C(0xffffff),.5+.5*n.y),M=TR(0,.226,0),bevel=.0015)
    m.lathe([(.013,.196),(.013,.206),(.006,.210),(.005,.216),(0,.216)],10,hexc(0xb8c8d8),angle=40)
    for a,y,r in((.0,.050,.013),(-.9,.075,.008),(.35,.085,.006)):
        q=rad_at(pr,y)+.0005;plate(m,starpts(r,4,.35),0,.0022,hexc(0xeaf8ff),M=RY(a)@TR(0,y,q)@RX(-.1),bevel=.0004)
    return m.finish(reach=.05)
def p_stam():
    m=Model('p_stam');pr=fold([(0,.003),(.060,.002),(.080,.020),(.084,.060),(.070,.096),(.034,.116),(.026,.128),(.026,.144),(.034,.150),(.032,.158),(.020,.159)],3)
    vessel(m,pr,glass(0x2f9a3e,0xa8ee6a,.104));cork(m,.152,.024)
    for i in range(6): cord(m,pr,.012+i*.0068,0xe0c078 if i%2 else 0xc9a25a,.0036)
    m.tube(spline([(.074,.080,0),(.112,.086,0),(.110,.122,0),(.062,.140,0),(.030,.136,0)],6),.0065,8,lambda co,n,t:lerp(C(0x4aa04a),C(0xcdf2b0),.5+.5*n.y),angle=60)
    plate(m,[(-.004,.026),(.012,.026),(.003,.006),(.013,.006),(-.008,-.028),(-.001,-.004),(-.012,-.004)],0,.003,hexc(0xfff2a0),M=TR(0,.074,.082)@RX(-.18),bevel=.0006);return m.finish(reach=.05)
def p_night():
    m=Model('p_night');pr=fold([(0,.003),(.036,.002),(.070,.030),(.076,.066),(.060,.104),(.026,.124),(.018,.134),(.018,.152),(.026,.157),(.024,.164),(.014,.165)],3)
    def sk(co,n,t):
        x=co.x;y=co.y-.066;a=math.atan2(co.x,co.z);c=lerp(C(0x15121c),C(0x3a3450),sstep(0,.15,co.y))
        if co.z>0:
            e=(x/.046)**2+(y/.031)**2
            if e<1.0:
                c=lerp(C(0xffd23a),C(0xc8e03a),sstep(-.02,.03,y))
                if (x/.0095)**2+(y/.030)**2<1:c=C(0x0c0a10)
                if e>.80:c=C(0x6a5a18)
            if (x-.016)**2+(y-.014)**2<.000042:c=C(0xffffff)
        return c
    m.lathe(spline_y(pr,2),72,sk,angle=60);cork(m,.158,.017,col=(0x3a2a20,0x8a6a4a));ringband(m,pr,.128,.010,0x8a7ab0);return m.finish(reach=.05)
def spline_y(pr,k):
    out=[]
    for a,b in zip(pr,pr[1:]):
        n=max(1,int(abs(b[1]-a[1])/.0045)) if abs(b[1]-a[1])>.004 else 1
        out+=[(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)) for i in range(n)]
    return out+[pr[-1]]
def p_unseen():
    m=Model('p_unseen');pr=fold([(0,.003),(.046,.002),(.056,.012),(.056,.110),(.040,.136),(.020,.148),(.018,.168),(.026,.174),(.024,.182),(.014,.183)],3);A,B_=C(0xdfe9ee),C(0xaebfca)
    def sk(co,n,t):
        a=math.atan2(co.x,co.z);w=math.sin(a*2+co.y*46)+.5*math.sin(a*3-co.y*70);c=lerp(B_,A,sstep(-.9,1.0,w))
        if .5<a<.85:c=C(0xffffff)
        return lerp(c,C(0x8fa4b8),.35*sstep(.03,.0,co.y))
    m.lathe(spline_y(pr,1),36,sk,angle=60);ball(m,.021,lambda co,n,t:lerp(C(0x9ab0c0),C(0xffffff),.5+.5*n.y),M=TR(0,.200,0));cord(m,pr,.142,0xd8e2ea,.0026,2,knot=.03)
    for i in range(3):m.tube([V3((rad_at(pr,y)+.002)*math.sin(q),y,(rad_at(pr,y)+.002)*math.cos(q)) for q,y in[(TAU*i/3+k*.28,.012+k*.0072) for k in range(14)]],.0016,5,hexc(0xf4f8fa),angle=60,ao=.4)
    return m.finish(reach=.05)
def feather(m,M,L=.12,W_=.018,a=0xf4f6f8,b=0xc4d2dc,sp=0xe6d8a8,bars=None):
    n=16;R=[]
    for i in range(n+1):
        u=i/n;w=W_*(sstep(0,.22,u)*(1-sstep(.72,1.04,u))+.02);bend=.10*L*math.sin(u*1.6);w*=1-.12*(i%3==1);R.append([V3(-w+bend,.0018+.25*w,L*u),V3(bend,.0,L*u),V3(w*.8+bend,.0018+.25*w,L*u),V3(bend,-.0016,L*u)])
    m.loft(R,lambda co,nn,t:lerp(C(b),C(a),sstep(.0,L*.8,(M.inverted()@co).z))*((1.05 if t in(0,) else .92) if not bars or int((M.inverted()@co).z/L*9)%2 else .55),M=M,angle=40,ao=.5)
    m.tube([M@V3(.10*L*math.sin(u*1.6),.0022,L*u) for u in[lerp(-.22,.93,i/9) for i in range(10)]],lambda u:.0020*(1.2-u),5,hexc(sp),angle=60,ao=.4)
def p_feather():
    m=Model('p_feather');pr=fold([(0,.003),(.026,.002),(.034,.012),(.036,.120),(.030,.150),(.018,.164),(.017,.182),(.024,.187),(.022,.194),(.013,.195)],3)
    vessel(m,pr,glass(0x9fc6ea,0xffffff,.130));cork(m,.188,.016);cord(m,pr,.158,0xd8b46a,.0028,2,knot=.024)
    feather(m,TR(.022,.150,.026)@RY(.35)@RX(1.36),.125,.022);feather(m,TR(-.012,.152,.030)@RY(-.35)@RX(1.42),.090,.016,0xffffff,0xb8cede);return m.finish(reach=.05)
def p_fire():
    m=Model('p_fire');pr=fold([(0,.003),(.044,.002),(.072,.026),(.074,.080),(.052,.116),(.026,.134),(.024,.156),(.034,.162),(.032,.172),(.018,.173)],3);A,B_=C(0x8a3a22),C(0xd8703a)
    def sk(co,n,t):
        a=math.atan2(co.x,co.z);f=.052+.020*math.sin(a*5)+.012*math.sin(a*11+1);c=lerp(A,B_,sstep(0,.15,co.y))
        if co.y<f+.022:c=C(0xffb03a) if co.y<f+.004 else C(0xf0602a)
        if co.y<f-.018:c=C(0xffe27a)
        return c
    m.lathe(spline_y(pr,1),60,sk,angle=60);waxed(m,.164,.030,.026,0xd8341e);cord(m,pr,.126,0x4a2a1c,.0036,2,knot=.03);return m.finish(reach=.05)
def p_poison():
    m=Model('p_poison');pr=[(0,.0),(.050,.0),(.054,.006),(.036,.090),(.020,.106),(.018,.128),(.026,.133),(.024,.141),(.014,.142)]
    vessel(m,pr,glass(0x5a9a1e,0xd8f05a,.078,hi=(.4,1.0)),seg=6);cork(m,.134,.017,col=(0x3a3020,0x8a7444));sk=C(0xf4eedd);tag(m,(.020,.106,.022),.45,.040,.052,0xe8d6a4)
    M=TR(.020,.106,.022)@RY(.45)@RX(-.25)@TR(0,-.030,.0016);ball(m,.011,lambda co,n,t:sk*(.85+.2*n.y),M=M@TR(0,.004,0)@Matrix.Diagonal((1,1,.4,1)),seg=12,rows=7);boxm(m,(.012,.008,.006),M@TR(0,-.007,.001),0xeee6d0,.001)
    for s in(-1,1):ball(m,.0032,hexc(0x2a2a1c),M=M@TR(.0045*s,.003,.0044),seg=8,rows=5)
    cord(m,pr,.108,0x7a6a3a,.0026,2);return m.finish(reach=.04)
def p_charm():
    m=Model('p_charm');P=C(0xd86a9a);D_=C(0x9a3a6a)
    pr=fold([(0,.0),(.046,.002),(.066,.028),(.062,.062),(.034,.088),(.020,.096)],3);m.lathe(pr,30,lambda co,n,t:lerp(D_,P,.5+.5*math.sin(math.atan2(co.x,co.z)*9))*(1 if (int(co.y*110)+int(math.atan2(co.x,co.z)*5))%5 else 1.35),deform=lambda v,a:v*(1+.035*math.sin(a*9)*sstep(.0,.09,v.y)),angle=70)
    m.lathe([(.020,.094),(.030,.112),(.046,.126),(.044,.129),(.024,.113),(.010,.100)],30,lambda co,n,t:lerp(P,C(0xffc8e0),.5+.5*math.sin(t*1.9)),deform=lambda v,a:v+V3(0,.006*math.sin(a*8),0)*sstep(.10,.128,v.y),angle=70)
    m.tube([V3(.0225*math.sin(q),.097+.001*q/TAU,.0225*math.cos(q)) for q in[i*TAU/20 for i in range(41)]],.0036,6,hexc(0xffd86a),angle=60)
    for s in(-1,1):m.tube(spline([(0,.097,.024),(.022*s,.108,.034),(.030*s,.094,.036),(.004*s,.096,.028)],6),.0030,6,hexc(0xffd86a),angle=60);m.tube(spline([(0,.097,.025),(.012*s,.078,.050),(.016*s,.058,.066)],5),.0028,6,hexc(0xf0c050),angle=60)
    for a,l in((.4,.055),(2.4,.045),(4.2,.05)):stem(m,[(0,.10,0),(.018*math.sin(a),.13,.018*math.cos(a)),(.03*math.sin(a),.13+l*.7,.03*math.cos(a))],.0022);leafy2(m,TR(.03*math.sin(a),.128+l*.7,.03*math.cos(a))@RY(a)@RX(-.9),.030,.008,0x4f8a3a,0xa4d85a)
    plate(m,heartpts(.020),0,.003,hexc(0xfff0d0),M=TR(0,.044,.066)@RX(.1),bevel=.0008);return m.finish(reach=.05)
def p_vigor():
    m=Model('p_vigor');n=24;L=C(0x7a4426);L2=C(0xb0703c)
    O=lambda k,y:[V3(.070*k*(abs(math.sin(q))**.7*math.copysign(1,math.sin(q))),y,.030*k*(abs(math.cos(q))**.8*math.copysign(1,math.cos(q)))) for q in[TAU*j/n for j in range(n)]]
    m.loft([O(.90,.002),O(1,.010),O(1,.110),O(.92,.128),O(.55,.140)],lambda co,nn,t:lerp(L,L2,sstep(0,.14,co.y))*(1+.1*noise(co,60)),angle=50)
    for y in(.018,.100):m.loft([O(1.03,y),O(1.05,y+.003),O(1.05,y+.011),O(1.03,y+.014)],hexc(0xc9a24a),angle=30,caps=False)
    m.lathe([(.020,.136),(.020,.158),(.026,.160),(.026,.180),(.020,.184),(0,.185)],14,lambda co,nn,t:C(0xd8b45a)*(.8+.3*(t%2)),angle=35);m.lathe([(.030,-.0015),(.030,.003),(.024,.0045),(0,.004)],24,lambda co,nn,t:C(0xd8b45a)*(.85+.25*nn.z),M=TR(0,.060,.031)@RX(math.pi/2),angle=35)
    plate(m,[(-.004,.018),(.009,.018),(.003,.004),(.010,.004),(-.006,-.020),(0,-.003),(-.009,-.003)],0,.0025,hexc(0x7a2a1a),M=TR(0,.060,.0355),bevel=.0005);return m.finish(reach=.05)
def p_mind():
    m=Model('p_mind');pr=fold([(0,.002),(.066,.001),(.074,.008),(.070,.020),(.030,.108),(.020,.126),(.020,.156),(.028,.161),(.026,.168),(.016,.169)],2)
    vessel(m,pr,glass(0xe6f2f6,0xffffff,.070,0xb8dcea));cork(m,.160,.018);cord(m,pr,.134,0x5a7ab0,.0026,2,knot=.03);
    def mk(M):
        m.tube([M@V3(.010*math.sin(q)*(1-q/TAU*.12),.010*math.cos(q)*(1-q/TAU*.12),0) for q in[i*TAU/14 for i in range(13)]],.0013,5,hexc(0x3a5a9a),ao=0);ball(m,.0032,hexc(0x3a5a9a),M=M,seg=8,rows=5)
    tag(m,(.012,.128,.026),.3,.034,.046,0xf4ead0,mk);return m.finish(reach=.05)
def p_wind():
    m=Model('p_wind');pr=fold([(0,.003),(.030,.002),(.058,.030),(.050,.070),(.034,.098),(.040,.118),(.028,.140),(.016,.152),(.016,.172),(.023,.177),(.021,.184),(.012,.185)],3);A,B_,W_=C(0x3fb8c8),C(0xa8f0ea),C(0xffffff)
    def sk(co,n,t):
        w=math.sin(math.atan2(co.x,co.z)*2+co.y*64);c=lerp(A,B_,sstep(-.4,.4,w));return lerp(c,W_,.9*sstep(.86,.95,w))
    m.lathe(spline_y(pr,1),44,sk,deform=lambda v,a:v*(1+.05*math.sin(2*a+v.y*64)) if v.y<.145 else v,angle=70);cork(m,.178,.015);ringband(m,pr,.150,.009,0xe8eef0);return m.finish(reach=.05)
def p_tusk():
    m=Model('p_tusk');P=spline([(-.085,.012,0),(-.060,.020,0),(-.015,.045,0),(.035,.085,0),(.062,.135,0)],8);m.tube(P,lambda u:lerp(.010,.036,sstep(0,.9,u)),18,lambda co,n,t:lerp(C(0xb89a66),C(0xf6ecd0),sstep(-.08,.04,co.x))*(1+.10*math.sin(co.x*300+co.y*180)),angle=60)
    d=(P[-1]-P[-3]).normalized();q=V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();M=Matrix.Translation(P[-1])@q
    m.lathe([(.036,-.012),(.041,-.010),(.041,.004),(.034,.006),(0,.006)],18,hexc(0xc89a3a),M=M,angle=35);cork(m,.004,.024,.024,M=M);m.lathe([(.030,-.052),(.034,-.050),(.034,-.042),(.031,-.040)],18,hexc(0xc89a3a),M=M@TR(-.002,0,0),angle=35)
    m.tube(spline([P[-1]+V3(.03,-.01,.02),(.08,.05,.05),(.01,.004,.07),(-.06,.004,.045),(-.075,.016,.008)],7),.0036,6,hexc(0x6a4226),angle=60)
    for s in(-1,1):m.tube(spline([(-.02,.004,.05*s),(0,.010,.03*s),(.015,.03,.012*s)],4),.006,6,hexc(0x8a6a42),angle=60)
    return m.finish(reach=.05)
def p_hide():
    m=Model('p_hide');pr=fold([(0,.003),(.048,.002),(.062,.014),(.060,.090),(.044,.118),(.024,.132),(.022,.152),(.030,.157),(.028,.165),(.017,.166)],3)
    def sk(co,n,t):
        a=math.atan2(co.x,co.z);k=noise(V3(math.sin(a)*2.0,co.y*7,math.cos(a)*2.0),2.2);c=lerp(C(0x4a3220),C(0x9a7446),sstep(-.35,.35,k+.3*math.sin(a*13)));return lerp(c,C(0x6a9a3a),.8*sstep(.22,.34,noise(co,26))) if co.y<.12 else lerp(C(0x8a7a52),C(0xd8c890),.6)
    m.lathe(spline_y(pr,1),40,sk,deform=lambda v,a:v*(1+(.05*math.sin(a*13)+.03*math.sin(a*7+2)) *(1 if v.y<.12 else 0)),angle=30);cork(m,.158,.021)
    for y in(.030,.082):cord(m,[(r+.004,q) for r,q in pr],y,0xd8b878,.0034,2)
    leafy(m,TR(.030,.124,.030)@RY(.9),.052,.014);leafy(m,TR(-.024,.124,.034)@RY(-.5),.044,.012);return m.finish(reach=.05)
def p_swift():
    m=Model('p_swift');P=spline([(-.02,.010,0),(-.050,.036,0),(-.034,.078,0),(.010,.104,0),(.046,.132,0),(.070,.164,0)],8);rr=lambda u:lerp(.030,.050,sstep(0,.25,u))*lerp(1,.34,sstep(.42,.86,u))
    G_=glass(0xe8b020,0xfff29a,.112);m.tube(P,rr,24,lambda co,n,t:G_(V3(co.x+.02,co.y,co.z),n,t),angle=60);d=(P[-1]-P[-3]).normalized();M=Matrix.Translation(P[-1])@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4();cork(m,-.002,.017,.024,M=M)
    m.lathe([(.017,-.004),(.024,-.001),(.022,.006),(.016,.007)],16,hexc(0xf2e6b8),M=M,angle=40);m.lathe([(.052,-.004),(.060,.002),(.052,.010),(.030,.014),(0,.012)],20,lambda co,n,t:lerp(C(0x7a5230),C(0xb8864a),.5+.5*math.sin(t*2)),M=TR(-.022,.002,0),angle=40)
    for s in(-1,1):m.loft([[V3(.014+.010*u+w*math.cos(q),.004+.074*u+.0,.012*s+.010*s*u+w*.3*math.sin(q)) for q in[TAU*j/8 for j in range(8)]] for u,w in((0,.004),(.3,.009),(.7,.009),(1,.002))],lambda co,n,t:lerp(C(0xc8a070),C(0xf6e6d0),.5+.5*n.z),M=TR(.060,.150,0)@RZ(-.9)@TR(-.012,-.004,0),angle=60)
    return m.finish(reach=.05)
def p_mere():
    m=Model('p_mere');n=28;A=C(0x1f7a80);B_=C(0x6adcc8);R=[]
    for y,k in((.004,.25),(.010,.55),(.030,.86),(.066,1),(.100,.86),(.122,.50),(.130,.30),(.150,.28),(.156,.36),(.164,.34)):R.append([V3(.076*k*math.sin(q),y,(.040 if y<.125 else .066)*k*math.cos(q)) for q in[TAU*j/n for j in range(n)]])
    m.loft(R,glass(0x1f7a80,0x8af0dc,.108),angle=60);cork(m,.158,.019)
    for s in(-1,1):
        for i in range(5):P=[];[P.append(V3(.076*.985*math.sin(q)*math.cos(q*0),.066+.060*math.cos(q),0)) for q in()]
    for i in range(-3,4):
        for g in(-1,1):
            P=[]
            for k in range(13):
                u=k/12*2-1;x=.074*u;y=.066+g*u*.030+i*.020
                e=1-(x/.077)**2-((y-.066)/.060)**2
                if e>0.01:P.append(V3(x,y,.041*math.sqrt(e)+.0016))
            if len(P)>2:m.tube(P,.0014,4,hexc(0xe8dcb4),angle=60,ao=.3)
    m.loft([[V3(.018*k*math.cos(q),.018*k*math.sin(q)*(1 if math.sin(q)>0 else .5),z*(1+.25*(j%2))) for j,q in enumerate([TAU*j/18 for j in range(18)])] for z,k in((0,1.0),(.005,.8),(.007,.3))],lambda co,nn,t:lerp(C(0xf0a890),C(0xfff0e0),(t%2)*.8),M=TR(.0,.136,.030),angle=30);cord(m,[(.022,.13),(.022,.15)],.138,0xe8dcb4,.0028,2);return m.finish(reach=.05)
def p_frost():
    m=Model('p_frost');pr=[(0,.0),(.034,.0),(.058,.034),(.058,.082),(.040,.118),(.022,.130),(.020,.152),(.030,.158),(.028,.166),(.016,.167)]
    m.lathe(pr,7,lambda co,n,t:lerp(C(0x5aa8d8),C(0xe8fbff),sstep(0,.13,co.y))*(1.12 if t%2 else .9),angle=20)
    for a,y,l in((.3,.012,.05),(1.5,.02,.04),(2.6,.01,.045),(3.9,.02,.05),(5.1,.012,.04),(5.8,.03,.035)):
        r=rad_at(pr,y);m.lathe([(.010,-.006),(.012,l*.4),(0,l)],5,lambda co,n,t:C(0xc8f0ff)*(1.05 if t%2 else .82),M=RY(a)@TR(0,y,r*.88)@RX(.45),angle=20)
    m.lathe([(.024,.126),(.040,.130),(.042,.142),(.030,.150),(.022,.150)],22,lambda co,n,t:lerp(C(0xc8c0b8),C(0xffffff),.5+.5*math.sin(t*2.7+co.y*300)),deform=lambda v,a:v*(1+.10*math.sin(a*11)),angle=70);waxed(m,.160,.024,.022,0x3a7ab8);return m.finish(reach=.05)
def p_regen():
    m=Model('p_regen');pr=fold([(0,.002),(.052,.001),(.058,.008),(.058,.128),(.050,.140),(.042,.146),(.046,.154),(.044,.160),(.030,.161)],2)
    vessel(m,pr,glass(0xb8dc8a,0xf0ffc8,.116,0xdcecd8,hi=(.95,1.2)));m.lathe([(.046,.158),(.050,.162),(.048,.172),(.026,.178),(.010,.190),(.013,.200),(0,.206)],20,lambda co,n,t:lerp(C(0x8ab0a0),C(0xe6f4ea),.5+.5*n.y),angle=45)
    for a,y in((-.45,.020),(.15,.034),(.55,.018),(-.1,.070),(.42,.076),(-.55,.066)):
        r=.0588;M=RY(a)@TR(0,y,r)@RX(-math.pi/2);leafy2(m,M,.040,.011,0x2f7a34,0x7cc04a,.06)
    label(m,pr,2.3,1.5,.040,.100,lambda u,v:C(0xf4ead0) if abs(u)<.86 and abs(v)<.8 else C(0x7a9a4a));return m.finish(reach=.05)
def p_wither():
    m=Model('p_wither');pr=fold([(0,.003),(.030,.002),(.052,.028),(.034,.066),(.044,.096),(.024,.126),(.016,.140),(.016,.158),(.023,.163),(.021,.170),(.012,.171)],3)
    m.lathe(spline_y(pr,1),30,lambda co,n,t:lerp(C(0x2a1636),C(0x9a4ac0),sstep(-.6,.9,math.sin(math.atan2(co.x,co.z)*3-co.y*52))),deform=lambda v,a:v*(1+.10*math.sin(3*a-v.y*52)) if v.y<.13 else v,angle=60)
    m.tube(spline([(0,.166,0),(.004,.186,.002),(-.004,.206,0),(.010,.226,-.004)],5),lambda u:.013*(1-u*.8),7,lambda co,n,t:C(0x3a2a22)*(1+.3*n.y),angle=50)
    for a,y in((.4,.180),(2.6,.196),(4.6,.186),(1.6,.21)):m.lathe([(.004,0),(0,.020)],5,hexc(0x5a4436),M=TR(0,y,0)@RY(a)@RX(1.1)@TR(0,.006,0),angle=30)
    for i in range(3):m.tube([V3((rad_at(pr,y)*1.05+.002)*math.sin(q),y,(rad_at(pr,y)*1.05+.002)*math.cos(q)) for q,y in[(TAU*i/3+k*.36,.006+k*.0088) for k in range(14)]],.0026,5,hexc(0x4a3a30),angle=50)
    return m.finish(reach=.05)
def p_numb():
    m=Model('p_numb');pr=fold([(0,.002),(.030,.001),(.036,.010),(.036,.078),(.026,.094),(.013,.104),(.012,.120),(.018,.124),(.016,.130),(.010,.131)],3)
    vessel(m,pr,glass(0x8a9ab4,0xe6ecf6,.074));waxed(m,.124,.014,.018,0x3c4a6a);label(m,pr,0,1.5,.022,.062,lambda u,v:C(0xf0e8d4) if abs(u)<.88 and abs(v)<.82 and not(abs(v)<.16 and abs(u)<.6) else C(0x3c4a6a));cord(m,pr,.100,0x5a6a8a,.0022,2);return m.finish(reach=.04)
def p_manabane():
    m=Model('p_manabane');pr=[(0,.0),(.050,.0),(.052,.004),(.052,.100),(.040,.116),(.022,.124),(.020,.142),(.028,.148),(.026,.156),(.015,.157)]
    m.lathe(pr,4,lambda co,n,t:lerp(C(0x1c1650),C(0x5a4ad0),sstep(0,.10,co.y)) if co.y<.1 else C(0x8a86c8),angle=25,M=RY(math.pi/4));I=lambda co,n,t:C(0x3c3e46)*(1.2+.5*n.y)
    w=.0385
    for y in(.012,.056,.100):
        for r in range(4):m.box((w*2+.008,.007,.005),I,.001,M=RY(r*math.pi/2)@TR(0,y,w))
    for r in range(4):
        for x in(-.024,0,.024):m.box((.005,.092,.005),I,.001,M=RY(r*math.pi/2)@TR(x,.056,w+.001))
    waxed(m,.150,.022,.020,0x2a2a34);m.lathe([(.0145,-.002),(.0145,.002),(0,.0026)],14,I,M=TR(0,.056,w+.0045)@RX(math.pi/2),angle=30);return m.finish(reach=.04)
def p_exhaust():
    m=Model('p_exhaust');pr=fold([(0,.002),(.062,.001),(.076,.014),(.070,.034),(.044,.058),(.034,.086),(.020,.112),(.017,.132),(.024,.138),(.022,.145),(.013,.146)],3);sag=lambda v,a:v+V3(.030*sstep(.04,.15,v.y)*sstep(.04,.15,v.y),-.10*sstep(.06,.15,v.y)*max(0,v.x)*1.2,0)
    vessel(m,pr,glass(0x9a8a2e,0xe2d678,.052,0xd8d4b0),deform=sag);M=TR(.030,-.004,0)@TR(0,.140,0)@RZ(-.30)@TR(0,-.140,0);cork(m,.140,.016,M=M);cord(m,[(r+.001,y) for r,y in pr],.060,0x6a5a2a,.0030,2,knot=.03);return m.finish(reach=.05)
def p_deathcap():
    m=Model('p_deathcap');pr=fold([(0,.002),(.036,.001),(.044,.014),(.034,.040),(.026,.070),(.024,.094),(.028,.100)],3)
    m.lathe(pr,24,lambda co,n,t:lerp(C(0xcfd8b0),C(0xf6f6e0),sstep(0,.08,co.y))*(1+.05*math.sin(t*2.1)),angle=60);m.lathe([(.027,.074),(.044,.066),(.046,.069),(.030,.082)],24,hexc(0xf0eed4),deform=lambda v,a:v+V3(0,.004*math.sin(a*6),0),angle=60)
    cp=fold([(.024,.100),(.060,.096),(.072,.106),(.066,.132),(.040,.154),(0,.162)],3);m.lathe(cp,30,lambda co,n,t:lerp(C(0x7a9a3a),C(0xc8d86a),sstep(.10,.16,co.y)) if n.y>-.3 else C(0xf0ecc8),angle=60)
    for a,y,r in((.2,.140,.011),(1.2,.120,.009),(2.4,.145,.010),(3.3,.118,.010),(4.4,.138,.009),(5.4,.122,.011),(0,.160,.012)):
        q=rad_at(cp,y);ball(m,r,hexc(0xfaf6e4),M=RY(a)@TR(0,y,q if y<.158 else 0)@Matrix.Diagonal((1,.5,1,1)),seg=9,rows=5)
    return m.finish(reach=.05)
def k_whet():
    m=Model('k_whet');boxm(m,(.150,.034,.056),TR(0,.021,0),0x8f98a4,.004);boxm(m,(.152,.012,.058),TR(0,.009,0),0x6a5236,.003);m.box((.126,.0012,.036),lambda co,n,t:lerp(C(0xc2cad4),C(0xe6ecf2),.5+.5*math.sin(co.x*160)),0,M=TR(0,.0386,0));m.tube([V3(.052+.002*math.sin(q),.021+.024*math.cos(q),.034*math.sin(q)) for q in[i*TAU/16 for i in range(17)]],.0036,6,hexc(0x8a5a30),angle=60)
    ball(m,.007,hexc(0x9ad0e8),M=TR(-.03,.040,.008)@Matrix.Diagonal((1.3,.35,1,1)),seg=10,rows=5);return m.finish(reach=.04)
def k_armorkit():
    m=Model('k_armorkit');n=22;P=[]
    m.loft([[V3(x,.030+.028*math.cos(q)*(1),.034*math.sin(q)) for q in[TAU*j/n for j in range(n)]] for x in(-.090,-.086,.086,.090)],lambda co,nn,t:lerp(C(0x7a4a28),C(0xb87a44),.5+.5*nn.y),angle=40)
    for x in(-.050,.050):m.tube([V3(x,.030+.0305*math.cos(q),.0365*math.sin(q)) for q in[i*TAU/20 for i in range(21)]],.0046,7,hexc(0x4a2a18),angle=60);boxm(m,(.016,.014,.006),TR(x,.030,.040),0xd8a848,.002)
    for x,h,c in((-.022,.055,0xc9d2da),(-.004,.070,0xc9d2da),(.016,.060,0xc9d2da)):boxm(m,(.006,h*.55,.003),TR(x,.058+h*.28,.004),c,.001);m.lathe([(0,0),(.007,.002),(.0075,.022),(.005,.030),(0,.031)],8,hexc(0x9a6438),M=TR(x,.050+h*.52,.004),angle=45)
    m.lathe([(.016,-.005),(.018,-.004),(.018,.004),(.016,.005)],16,hexc(0xf0e4c0),M=TR(.086,.030,0)@RZ(math.pi/2),angle=40)
    for i in range(5):stud(m,TR(-.036+i*.018,.012,.035)@RX(1.9),.0035,None,hexc(0xe0b45a))
    return m.finish(reach=.05)
def k_bandage():
    m=Model('k_bandage');A,B_=C(0xf6efe0),C(0xd8c8aa)
    for x,y,z,ry in((-.034,.030,0,.2),(.038,.030,.006,-.3),(.002,.080,.002,.05)):
        M=TR(x,y,z)@RY(ry)@RX(math.pi/2);m.lathe([(.006,-.030),(.030,-.030),(.031,-.026),(.031,.026),(.030,.030),(.006,.030)],24,lambda co,n,t,M=M:(lambda q:lerp(B_,A,.5+.5*math.sin(math.hypot(q.x,q.z)*900)) if abs((M.inverted()@co).y)>.0285 else A*(1+.04*math.sin(q.y*600)))(M.inverted()@co),M=M,angle=40);m.lathe([(0,-.029),(.0065,-.029),(.0065,.029),(0,.029)],10,hexc(0xb8a888),M=M,angle=40)
    m.loft([[V3(.069+u*.040,.030-.029*sstep(0,.6,u)+.0008,z) for z in(-.022,.034)]+[V3(.069+u*.040,.030-.029*sstep(0,.6,u)-.0008,z) for z in(.034,-.022)] for u in[i/6 for i in range(7)]],lambda co,n,t:A,angle=40);return m.finish(reach=.05)
def p_cure():
    m=Model('p_cure');pr=[(0,0),(.040,.0),(.044,.004),(.044,.078),(.040,.092),(.018,.106),(.016,.124),(.023,.128),(.022,.137),(.013,.138)]
    m.lathe(pr,8,glass(0x3a5a1c,0xa8b83a,.080,hi=(.4,1.0)),M=RY(math.pi/8),angle=22);cork(m,.130,.0155,.024)
    M=TR(0,.041,.0412);m.box((.030,.050,.0020),hexc(0xf0e6c8),.0008,M=M)
    m.tube([M@V3(0,-.018,.0022),M@V3(.001,.0,.0024),M@V3(0,.019,.0022)],.0014,5,hexc(0x3f7a2a),ao=0)
    for y,s in((-.010,1),(-.004,-1),(.003,1),(.009,-1)):leafy2(m,M@TR(0,y,.0024)@RZ(-1.0*s)@RX(-math.pi/2)@RY(0)@RX(0),.013,.0050,0x3f7a2a,0x6cae44,cup=.05,n=5)
    for i in range(3):a=[.5,2.5,4.6][i];stem(m,[(0,.108,0),(.026*math.sin(a),.112,.026*math.cos(a)),(.046*math.sin(a),.092,.046*math.cos(a))],.0020);leafy2(m,TR(.040*math.sin(a),.100,.040*math.cos(a))@RY(a)@RX(.9),.030,.010,0x3c6e34,0x8abf62)
    cord(m,pr,.110,0xd8c49a,.0026,2);return m.finish(reach=.04)
