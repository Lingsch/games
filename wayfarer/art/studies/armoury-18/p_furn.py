# Furniture (Build 16.38).
from p_kit import *
def M_(n):return Model(n)
def barrel():
    m=M_('barrel');n=14;prof=[(0,.10),(.255,.10),(.262,0),(.300,0),(.345,.20),(.366,.45),(.345,.70),(.300,.90),(.262,.90),(.255,.83),(0,.83)];tn=[RND.uniform(.86,1.12) for _ in range(n)];A=C(OAK)
    def P(co,nn,t):a=(math.atan2(co.x,co.z)/TAU)%1;i=int(a*n)%n;f=(a*n)%1;return A*tn[i]*(lerp(.70,1.14,sstep(.0,.9,co.y))*(.62 if min(f,1-f)<.06 else 1)*(1.12 if nn.y>.7 else 1))
    def dfm(v,a):q=(a/TAU*n)%1;r=math.hypot(v.x,v.z);k=1-(.022 if (q<.02 or q>.98) else 0)*(r>.2);return V3(v.x*k,v.y,v.z*k)
    m.lathe(prof,n*2,P,deform=dfm,angle=32)
    for y,r in((.075,.322),(.235,.356),(.665,.356),(.825,.322)):m.lathe([(r-.012,y-.027),(r+.008,y-.025),(r+.008,y+.025),(r-.012,y+.027)],n*2,irn(),angle=40,caps=False);nail(m,(r*math.sin(.4)+.004,y,r*math.cos(.4)+.006),RY(.4))
    for i in range(3):bx(m,(.155,.012,.40 if i==1 else .30),(-.155+.155*i,.836,0),vr(OAK),bev=.004)
    cy(m,.030,.030,.03,(0,.45,.352),DK,8,R=RX(math.pi/2));return m
def crate():
    m=M_('crate');s=.8
    for a in range(4):
        R=RY(a*math.pi/2)
        for i in range(4):m.box((.170,s-.10,.030),wd(vr(LTW,.14)),bevel=0,M=R@TR(-.264+.176*i,s/2,s/2-.040))
        for y in(.055,s-.055):m.box((s,.110,.042),wd(vr(OAK)),bevel=.008,segs=1,M=R@TR(0,y,s/2-.021))
        for x in(-1,1):m.box((.085,s-.222,.040),wd(vr(OAK)),bevel=0,M=R@TR(x*(s/2-.0445),s/2,s/2-.021))
        m.box((.080,.80,.030),wd(vr(OAK)),bevel=0,M=R@TR(0,s/2,s/2-.024)@RZ(.83))
    for i in range(5):bx(m,(.148,.030,s-.09),(-.302+.151*i,s-.030,0),vr(LTW,.14),bev=0)
    for z in(-1,1):bx(m,(s-.10,.032,.085),(0,s-.010,z*.27),vr(OAK),bev=.007)
    return m
def sack():
    m=M_('sack');J=0xc8a874
    def d(v,a):k=1+.055*math.sin(a*3+1)*sstep(.0,.25,v.y)+.035*math.sin(a*7)*sstep(.30,.50,v.y);sg=.05*math.sin(a+.6)*sstep(.1,.4,v.y);return V3(v.x*k+sg*.4,v.y,v.z*k*.86+sg)
    A,B=C(J),C(hx(J,.60));m.lathe([(0,0),(.22,0),(.30,.05),(.325,.18),(.295,.34),(.205,.46),(.095,.525),(.075,.555),(.105,.60),(.140,.655),(.110,.660),(.045,.60),(0,.60)],18,lambda co,n,t:lerp(B,A,sstep(-.7,.8,n.y*.7+n.z*.4+.2))*(1+.10*noise(V3(co.x,co.y,co.z),14)),deform=d,angle=50)
    m.tube([V3(.090*math.sin(a),.548+.006*math.sin(a*2),.080*math.cos(a)) for a in [TAU*i/12 for i in range(13)]],.014,6,wd(0x8a5a30),angle=60);tb(m,[(.05,.545,.075),(.075,.50,.115),(.06,.44,.16)],.009,0x8a5a30,5,3)
    return m
def chest():
    m=M_('chest');P=zp(.60,1.14,.10)
    for a,w,x,z in((0,.90,0,.262),(math.pi,.90,0,.262),(math.pi/2,.55,0,.437),(-math.pi/2,.55,0,.437)):
        for i in range(3):m.box((w-.02,.140,.030),(lambda co,n,t,k=RND.uniform(.9,1.1):P(co,n,t)*k),bevel=.006,segs=1,zone=0,M=RY(a)@TR(x,.085+.143*i,z-.012))
    n=6
    for i in range(n):
        a0,a1=math.pi*(i/n-.5),math.pi*((i+1)/n-.5);r=.275;k=RND.uniform(.9,1.1);R=[]
        for x in(-.448,.448):R.append([V3(x,.45+q*math.cos(a)*.86,q*math.sin(a)) for q,a in((r,a0+.012),(r,(a0+a1)/2),(r,a1-.012),(r-.035,a1-.012),(r-.035,a0+.012))])
        m.loft(R,lambda co,nn,t,k=k:P(co,nn,t)*k,zone=0,angle=40)
    for x in(-1,1):plate(m,[(z,.45) for z in(-.245,.245)]+[(.245*math.sin(a),.45+.245*.86*math.cos(a)) for a in(1.2,.6,0,-.6,-1.2)],-.012,.012,P,zone=0,M=TR(x*.434,0,0)@RY(math.pi/2),bevel=0)
    for x in(-.37,0,.37):
        bx(m,(.066,.465,.012),(x,.225,.272),IR,paint=irn());bx(m,(.066,.465,.012),(x,.225,-.272),IR,paint=irn());m.loft([[V3(x+s*.034,.45+q*.86*math.cos(a),q*math.sin(a)) for s,q in((-1,.276),(-1,.289),(1,.289),(1,.276))] for a in [math.pi*(i/10-.5) for i in range(11)]],irn(),angle=45)
        for y in(.06,.38):nail(m,(x,y,.279))
    for z in(-1,1):bx(m,(.93,.050,.014),(0,.445,z*.272),IR,paint=irn())
    for x in(-1,1):bx(m,(.014,.050,.55),(x*.452,.445,0),IR,paint=irn());m.tube([V3(x*(.455+.045*math.sin(math.pi*i/8)),.30-.05*math.sin(math.pi*i/8),.10*math.cos(math.pi*i/8)) for i in range(9)],.012,6,irn(),angle=60)
    plate(m,[(-.062,.055),(.062,.055),(.062,-.035),(0,-.085),(-.062,-.035)],.272,.292,brs(),M=TR(0,.42,0),bevel=.005);cy(m,.014,.014,.006,(0,.410,.291),0x1a1210,8,R=RX(math.pi/2),paint=flat3(0x1a1210));bx(m,(.012,.040,.006),(0,.392,.293),0x1a1210,paint=flat3(0x1a1210),bev=.001);return m
flat3=lambda h:(lambda co,n,t:C(h))
def table():
    m=M_('table');w,d=1.6,.9
    for i in range(5):bx(m,(w-.16,.055,d/5-.006),(0,.795,-d/2+d/10+i*d/5),vr(OAK,.12),bev=.007)
    for x in(-1,1):bx(m,(.095,.062,d+.012),(x*(w/2-.045),.795,0),vr(OAK),bev=.010)
    for z in(-1,1):bx(m,(w-.24,.105,.030),(0,.715,z*(d/2-.10)),DK)
    for x in(-1,1):bx(m,(.030,.105,d-.24),(x*(w/2-.13),.715,0),DK)
    for x in(-1,1):
        for z in(-1,1):turned(m,(x*(w/2-.13),0,z*(d/2-.115)),.768,.042,DK);nail(m,(x*(w/2-.045),.827,z*.30),RX(-math.pi/2),.010,DK)
        bx(m,(.036,.050,d-.24),(x*(w/2-.13),.150,0),DK)
    bx(m,(w-.26,.046,.040),(0,.150,0),DK);return m
def chair():
    m=M_('chair')
    for i in range(3):bx(m,(.150,.036,.45),(-.150+.150*i,.462,0),vr(OAK),bev=.008)
    for x in(-1,1):
        turned(m,(x*.185,0,.185),.448,.027,DK,8);tb(m,[(x*.185,0,-.185),(x*.185,.46,-.190),(x*.180,.80,-.225),(x*.176,1.06,-.275)],.026,DK,8,4);ball(m,.036,wd(DK),M=TR(x*.176,1.075,-.278),seg=8,rows=5)
        bx(m,(.024,.030,.36),(x*.185,.17,0),DK,bev=.005)
    for y,h,z in((.95,.105,-.254),(.79,.070,-.226),(.64,.060,-.208)):
        m.loft([[V3(x,y+h/2*(1 if s<2 else -1)*(1-.25*(x/.17)**2*(1 if y>.9 else 0)),z-.030*(1-(x/.17)**2)+(.010 if s in(0,3) else -.010)) for s in range(4)] for x in [-.172+.344*i/6 for i in range(7)]],wd(vr(OAK)),angle=40)
    for z in(-1,1):bx(m,(.35,.028,.022),(0,.22,z*.185),DK,bev=.005)
    return m
def stool():
    m=M_('stool');ro(m,[(0,.425),(.17,.425),(.205,.437),(.212,.455),(.200,.474),(.10,.468),(0,.462)],(0,0,0),OAK,16)
    for i in range(3):
        a=i*2.1+.4;p=lambda y,r:(math.cos(a)*r,y,math.sin(a)*r);tb(m,[p(.44,.105),p(.24,.150),p(0,.200)],lambda u:.026-.006*abs(u-.4),DK,8,3)
    m.tube([V3(math.cos(a)*.158,.19,math.sin(a)*.158) for a in [TAU*i/12 for i in range(13)]],.012,6,wd(DK),angle=60);return m
def bed():
    m=M_('bed')
    for x in(-1,1):
        bx(m,(.070,.200,1.98),(x*.505,.31,0),OAK,bev=.012)
        for z,H in((-1.03,1.10),(1.03,.72)):turned(m,(x*.505,0,z),H,.045,DK,10);ball(m,.052,wd(DK),M=TR(x*.505,H+.030,z),seg=10,rows=6);
    for z,H,h0 in((-1.03,.98,.30),(1.03,.62,.24)):
        pts=[(-.47,h0),(.47,h0),(.47,H-.10)]+[(x,H-.10+.13*math.cos(x/.47*math.pi/2)) for x in(.35,.2,0,-.2,-.35)]+[(-.47,H-.10)];plate(m,pts,-.022,.022,wd(OAK),M=TR(0,0,z),bevel=.008)
        plate(m,[(q[0]*.80,h0+.05+(q[1]-h0)*.78) for q in pts],-.031,.031,wd(hx(OAK,1.12)),M=TR(0,0,z),bevel=.006)
        for x in(-1,1):plate(m,[(x*.12,h0+.20),(x*.05,h0+.32),(x*.12,h0+.44),(x*.19,h0+.32)] if z<0 else [(x*.12,h0+.10),(x*.06,h0+.17),(x*.12,h0+.24),(x*.18,h0+.17)],-.040,.040,wd(DK),M=TR(0,0,z),bevel=.005)
    sh=lambda w,h,l,y,z,paint,zone=None,puff=.05,nx=8,nz=6:m.loft([[V3(w/2*math.copysign(min(1,abs(math.cos(a))**.35),math.cos(a))*(1-.02*(abs(v)>.98)),y+h/2*math.copysign(abs(math.sin(a))**.6,math.sin(a))*(1-.35*max(0,abs(v)-.86)/.14)+(puff*.22*noise(V3(math.cos(a)*2,v*4,1),1.5) if math.sin(a)>.3 else 0),z+l/2*v) for a in [TAU*(i+.5)/12 for i in range(12)]] for v in [-1+2*j/nz for j in range(nz+1)]],paint,zone=zone,angle=60)
    sh(.94,.19,1.94,.47,0,lambda co,n,t:C(0xf0e8d6)*lerp(.72,1.06,sstep(-.7,.8,n.y)))
    sh(1.02,.23,1.30,.485,.33,zp(.60,1.14,.05),zone=0)
    m.loft([[V3(x,y+.012*math.sin(z*30),z) for y,z in((.590,-.335),(.612,-.30),(.614,-.18),(.598,-.12),(.592,-.12),(.592,-.335))] for x in [-.495+.99*i/10 for i in range(11)]],lambda co,n,t:C(0xfbf6ea)*lerp(.74,1.05,sstep(-.6,.8,n.y)),angle=50)
    for i in(-1,1):m.loft([[V3(i*.02+x,.592+.006*abs(math.sin(z*9)),z) for x in(-.012+.25*i,.012+.25*i)]+[V3(i*.02+.25*i,.609+.004*math.sin(z*12),z)] for z in [-.10+.10*j for j in range(11)]],zp(.8,1.32,0),zone=0,angle=60)
    def pil(v,a):e=abs(math.sin(a))**.7;return V3(v.x*1.62*(1+.10*(abs(math.sin(a*2))**2)),v.y*.62,v.z*.95*(1+.10*(abs(math.sin(a*2))**2)))
    m.lathe([(0,-.13),(.15,-.115),(.215,-.02),(.215,.02),(.17,.10),(.07,.135),(0,.128)],18,lambda co,n,t:C(0xfdfaf0)*lerp(.70,1.06,sstep(-.6,.85,n.y)),deform=pil,M=TR(0,.640,-.70)@RX(.10),angle=60);return m
def bookrow(m,x0,x1,y,z,H,seed,d=.21):
    rn=random.Random(seed);x=x0;cols=(0xa8322e,0x2f5f8a,0x3f7a4a,0xc89a3a,0x6a3f7a,0x8a4a2a,0x2a6a6a,0xd8c8a0,0x4a3a5a,0x9a5a3a)
    while x<x1-.03:
        w=rn.uniform(.032,.062);h=H*rn.uniform(.70,.95);c=rn.choice(cols)
        if x+w>x1:break
        if rn.random()<.10:x+=.05;continue
        tl=0 if rn.random()>.12 else rn.uniform(.10,.18);M=TR(x+w/2,y+h/2,z+rn.uniform(-.015,.015))@RZ(-tl)
        m.box((w*.95,h,d),wd(c,.66,1.12,.03),bevel=0,M=M)
        for yy in(.26,-.28):m.mesh([V3(a*w*.475,h*yy+b*h*.028,d/2+.003) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3)],(lambda co,n,t:C(0xe8c060)),M=M,ao=0)
        x+=w+(.03 if tl else .003)
def caseframe(m,w,n):
    for x in(-1,1):bx(m,(.055,1.94,.38),(x*(w/2-.0275),1.0,0),DK,bev=.008)
    bx(m,(w-.08,1.90,.022),(0,1.0,-.172),hx(DK,.72),bev=.002);bx(m,(w+.06,.075,.44),(0,1.985,0),DK,bev=.014);bx(m,(w+.02,.050,.41),(0,1.93,0),OAK,bev=.010);bx(m,(w,.10,.39),(0,.05,.004),DK,bev=.010)
    for i in range(n):bx(m,(w-.10,.034,.345),(0,.12+i*(1.78/n),.008),OAK,bev=.006)
def shelf():
    m=M_('shelf');caseframe(m,1.4,4)
    for i in range(4):bookrow(m,-.635,.635,.138+i*.445,.045,.36,11+i)
    return m
def shelf2():
    m=M_('shelf2');caseframe(m,1.4,4);y=lambda i:.138+i*.445
    def jar(x,i,c,r=.075,h=.17):ro(m,[(0,0),(r*.8,0),(r,.03),(r,h*.7),(r*.70,h*.9),(r*.78,h),(0,h)],(x,y(i),.04),c,12);ro(m,[(r*.82,h),(r*.82,h+.022),(0,h+.030)],(x,y(i),.04),CRM,12)
    jar(-.50,2,0x8a5a3a);jar(-.30,2,0x4f7f6f,.065,.20);jar(-.12,2,0xb88a4a,.080,.15);jar(.45,1,0x6a7a9a,.090,.22);jar(.22,1,0xc8b48a,.085,.18)
    for k,(w,h,c) in enumerate(((.36,.075,0xa8443a),(.34,.070,0x3f6a8a),(.35,.070,0xd8c490))):bx(m,(w,h,.24),(.32,y(2)+.036+k*.075,.03),c,bev=.026,segs=2)
    bx(m,(.42,.24,.26),(-.36,y(1)+.12,.03),LTW,bev=.008);bx(m,(.44,.030,.28),(-.36,y(1)+.252,.03),OAK,bev=.006);bx(m,(.10,.05,.012),(-.36,y(1)+.13,.166),CRM,bev=.002)
    for x in(-.46,-.20,.06):ro(m,[(0,0),(.09,0),(.115,.06),(.105,.075),(0,.075)],(x,y(3),.04),0xa8623a,12);
    bx(m,(.44,.26,.28),(.38,y(0)+.13,.02),DK,bev=.010);nail(m,(.38,y(0)+.13,.162),r=.022,h=BR);m2=[(-.42,.0),(-.18,.0)]
    for x,_ in m2:ro(m,[(0,0),(.10,.0),(.125,.10),(.11,.22),(.055,.29),(.065,.32),(.045,.325),(0,.31)],(x,y(0),.03),0xc08a5a,12)
    tb(m,[(.16,y(3)+.03,.03),(.30,y(3)+.05,.06),(.44,y(3)+.03,.02)],.030,0xe8dcc0,8,4);ro(m,[(0,0),(.05,0),(.05,.16),(.030,.20),(.035,.24),(0,.24)],(.56,y(3),.04),0x3f7a5a,10);return m
def cupboard():
    m=M_('cupboard');bx(m,(1.06,1.52,.44),(0,.88,-.02),OAK,bev=.010);bx(m,(1.20,.085,.56),(0,1.695,0),DK,bev=.020);bx(m,(1.12,.050,.52),(0,1.64,0),OAK,bev=.012);bx(m,(1.12,.090,.50),(0,.105,0),DK,bev=.012)
    for x in(-1,1):
        for z in(-.18,.18):ro(m,[(0,0),(.045,0),(.052,.03),(.036,.07),(0,.07)],(x*.48,0,z),DK,8)
        bx(m,(.050,1.46,.06),(x*.525,.88,.195),DK,bev=.010);bx(m,(.475,1.40,.028),(x*.245,.88,.208),hx(OAK,1.05),bev=.006)
        for yy,hh in((1.24,.54),(.56,.62)):
            bx(m,(.34,hh,.020),(x*.245,yy,.222),hx(LTW,.92),bev=.010);bx(m,(.24,hh-.12,.020),(x*.245,yy,.231),LTW,bev=.012)
            for yh in(yy+hh*.36,):bx(m,(.15,.028,.010),(x*.40,yh,.226),IR,paint=irn(),bev=.003)
        ball(m,.024,brs(),M=TR(x*.040,.92,.248),seg=9,rows=6);bx(m,(.030,.080,.008),(x*.040,.92,.226),BR,paint=brs(),bev=.003)
    return m
def drawers():
    m=M_('drawers');bx(m,(.91,.76,.45),(0,.44,-.005),OAK,bev=.010);bx(m,(.99,.050,.52),(0,.838,0),DK,bev=.014);bx(m,(.95,.070,.48),(0,.075,0),DK,bev=.010)
    for x in(-1,1):
        for z in(-.18,.18):ro(m,[(0,0),(.034,0),(.044,.025),(.030,.05),(0,.05)],(x*.42,0,z),DK,8)
    for i in range(3):
        y=.225+i*.235;bx(m,(.82,.205,.026),(0,y,.228),vr(LTW,.06),bev=.010);bx(m,(.72,.125,.014),(0,y,.243),hx(LTW,1.06),bev=.007)
        for x in(-.22,.22):bx(m,(.075,.042,.008),(x,y,.251),BR,paint=brs(),bev=.003);m.tube([V3(x+.032*math.sin(a),y-.026*math.cos(a)*(1 if math.cos(a)>0 else .4),.258+.010*(math.cos(a)>0)) for a in [TAU*k/10 for k in range(11)]],.0055,5,brs(),angle=60)
    return m
def counter():
    m=M_('counter');w=3.0;bx(m,(w-.06,.90,.62),(0,.53,-.02),DK,bev=.010);bx(m,(w-.02,.10,.68),(0,.05,0),hx(DK,.8),bev=.010)
    for i in range(3):bx(m,((w+.16),.072,.285),(0,1.045,-.285+.285*i),vr(OAK,.08),bev=.012)
    bx(m,(w+.10,.040,.80),(0,.99,0),DK,bev=.010);n=5
    for i in range(n):
        x=-w/2+.06+(w-.12)*(i+.5)/n;pw=(w-.12)/n-.09;bx(m,(pw,.70,.026),(x,.54,.292),OAK,bev=.012);bx(m,(pw-.12,.56,.022),(x,.54,.306),LTW,bev=.016);plate(m,[(0,-.13),(.10,0),(0,.13),(-.10,0)],0,.014,wd(DK),M=TR(x,.54,.314),bevel=.005)
    for i in range(n+1):bx(m,(.062,.82,.045),(-w/2+.06+(w-.12)*i/n,.54,.300),DK,bev=.010)
    return m
def desk():
    m=M_('desk')
    for i in range(4):bx(m,(1.42,.045,.19),(0,.795,-.30+.20*i),vr(OAK,.08),bev=.008)
    for x in(-1,1):bx(m,(.075,.052,.84),(x*.725,.795,0),DK,bev=.010)
    bx(m,(.46,.70,.68),(-.47,.40,0),OAK,bev=.010)
    for i in range(3):bx(m,(.39,.185,.022),(-.47,.185+i*.215,.346),vr(LTW,.06),bev=.010);ball(m,.022,brs(),M=TR(-.47,.185+i*.215,.372),seg=8,rows=5)
    for z in(-1,1):turned(m,(.68,0,z*.32),.77,.036,DK)
    bx(m,(.030,.050,.60),(.68,.15,0),DK);bx(m,(1.0,.080,.026),(.16,.73,.36),DK);bx(m,(1.0,.36,.022),(.16,.58,-.34),DK)
    leafpaper(m,.24,.32,TR(.20,.822,.03)@RY(.20),7);leafpaper(m,.22,.28,TR(.44,.8205,-.10)@RY(-.30),5)
    ro(m,[(0,0),(.040,0),(.046,.03),(.026,.052),(.028,.062),(0,.055)],(.02,.818,-.20),0x2a3a5a,10);tb(m,[(.02,.86,-.20),(.05,.98,-.23),(.12,1.10,-.28)],lambda u:.004+.020*math.sin(math.pi*min(1,u*1.05))**2*(u>.3),0xf6f0e0,5,5,squash=.25)
    ro(m,[(0,0),(.065,0),(.070,.012),(.024,.018),(.020,.03),(0,.03)],(-.52,.818,-.18),BR,12,brs());cy(m,.021,.019,.12,(-.52,.845,-.18),CRM,9,flat3(0xf6eccc));flame(m,(-.52,.966,-.18),.24,1,3)
    for k,c in enumerate((0x8a2f2a,0x2f5a7a,0x4a6a3a)):bx(m,(.22,.042,.29),(-.56+.012*k,.840+.043*k,.16),c,RY(.12*(k-1)),bev=.006)
    return m
def pew():
    m=M_('pew')
    for i in range(2):bx(m,(2.10,.045,.225),(0,.452,-.10+.23*i),vr(OAK,.06),bev=.010)
    for i in range(2):bx(m,(2.10,.205,.032),(0,.655+.215*i,-.245-.018*i),vr(OAK,.06),RX(-.10),bev=.010)
    bx(m,(2.16,.055,.075),(0,1.010,-.275),DK,bev=.016);bx(m,(2.02,.12,.030),(0,.38,.16),DK,bev=.008)
    for x in(-1,1):
        pts=[(-.24,0),(.27,0),(.25,.10),(.22,.36),(.27,.50),(.24,.60),(.10,.64),(-.10,.72),(-.18,.96),(-.24,1.06),(-.34,1.05),(-.34,.80),(-.27,.40)];plate(m,[(q[0],q[1]) for q in pts],-.032,.032,wd(DK),M=TR(x*1.07,0,0)@RY(-math.pi/2),bevel=.010);ball(m,.045,wd(DK),M=TR(x*1.07,1.07,-.29),seg=9,rows=6)
        ro(m,[(.075,-.004),(.075,.008),(.050,.014),(.020,.010),(0,.018)],(x*1.105,.34,-.02),OAK,12,None,RZ(-x*math.pi/2))
    return m
