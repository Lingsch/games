from w_mace import *
def ch(m,a,b,g=None,mt=None,y1=.80,r0=.0205,wob=.001,g2=True):
    haft(m,a,b,y0=-.125,y1=y1,r=lambda v:r0+.0035*v,wob=wob)
    if g:
        grip(m,-.090,.110,r0+.0012,8,paint=srgb(g),sw=.0014,deep=.0026,sub=4)
        if g2:grip(m,.270,.440,r0+.0026,7,paint=srgb(g),sw=.0012,deep=.0026,sub=4)
        if mt:bands(m,(.117,-.097)+((.262,.448) if g2 else ()),r0+.0050,.012,met(mt))
    if mt:m.lathe([(.019,-.104),(.030,-.114),(.034,-.129),(.028,-.145),(.012,-.155),(0,-.156)],8,met(mt),angle=30)
sq=lambda x,h,d,n=16,p=5,y=.842:[V3(x,y+q.x*h,q.z*d) for q in ringpts(0,1,1,n,p)]
def w_hammer_rusty():
    m=Model('w_hammer_rusty');ch(m,0x5a4632,0x7a6048,wob=.004);ru=lambda co,n,t:lerp(srgb(0x857668),srgb(0x9c4f22),sstep(-.1,.3,noise(co,20)))
    m.loft([sq(x,h,d) for x,h,d in((-.168,.050,.052),(-.160,.070,.066),(-.120,.068,.068),(-.06,.062,.062),(.06,.062,.062),(.110,.072,.070),(.150,.076,.074),(.163,.060,.066))],ru,angle=28,M=TR(0,.842,0)@RZ(.07)@TR(0,-.842,0))
    slab(m,[(.10,.05),(.17,.07),(.17,.03),(.13,.02)],-.03,.03,hexc(0x4a3024),M=TR(.01,.85,.05),bevel=0,ao=.2) if 0 else None
    wrap(m,.755,.775,.0260,2,0xb09a78,.0062)
    for s in(1,-1):m.tube(spline([(-.055*s,.770,.040),(-.02*s,.820,.074),(.02*s,.870,.074),(.055*s,.915,.040)],4),.0062,6,hexc(0xb09a78));m.tube(spline([(-.055*s,.770,-.040),(-.02*s,.820,-.074),(.02*s,.870,-.074),(.055*s,.915,-.040)],4),.0062,6,hexc(0xb09a78))
    wrap(m,-.09,.11,.0215,13,0x8a7a5c,.0050);wrap(m,.28,.42,.0232,9,0x8a7a5c,.0050);return m.finish(reach=.05)
def w_hammer_steel():          # a beaked maul
    m=Model('w_hammer_steel');ch(m,0x5a3a26,0x8a6040,0x274a86,0xb9c4ce);st=met(0xcfd9e2);m.loft([sq(x,h,d,8,2.2) for x,h,d in((.0,.058,.058),(.06,.060,.060),(.085,.044,.044),(.110,.046,.046),(.125,.082,.082),(.172,.086,.086),(.184,.074,.074))],st,angle=25)
    m.loft([[V3(-x,.842-dy+q.x*h,q.z*d) for q in ringpts(0,1,1,8,2.2)] for x,h,d,dy in((0,.058,.058,0),(.06,.060,.056,0),(.110,.044,.040,.004),(.170,.024,.022,.018),(.215,.002,.002,.040))],st,angle=30)
    m.box((.070,.150,.130),met(0xa8b4be),bevel=.010,segs=2,M=TR(0,.842,0),angle=30);both(lambda M,s:(slab(m,poly(4,.050),.063,.072,met(0x2f62b0),M=M@TR(0,.842,0),bevel=.003),slab(m,poly(4,.026),.070,.078,met(0xe8eef2),M=M@TR(0,.842,0),bevel=.002)))
    for s in(1,-1):slab(m,[(-.010,.56),(.010,.56),(.012,.77),(-.012,.77)],-.003,.003,met(0xa8b4be),M=TR(0,0,s*.0262),bevel=.0012);[stud(m,Fz(y,s*.0290),.0056,zone=None,paint=met(0xe8eef2)) for y in(.585,.65,.715)]
    m.lathe([(.040,.915),(.034,.930),(.016,.950),(.010,.985),(0,1.01)],8,met(0xa8b4be),angle=25);return m.finish(reach=.05)
def w_hammer_silver():
    m=Model('w_hammer_silver');ch(m,0x4a5468,0x7a86a0,0xe8e6ee,0xd8dee8);sv=met(0xe6ecf4)
    for s in(1,-1):
        m.loft([[V3(s*x,.842+q.x*h,q.z*h) for q in ringpts(0,1,1,18,2)] for x,h in((.03,.046),(.075,.046),(.090,.064),(.150,.080),(.166,.080),(.176,.070))],sv,angle=30);m.loft([[V3(s*x,.842+q.x*h,q.z*h) for q in ringpts(0,1,1,18,2)] for x,h in((.1755,.058),(.1800,.052))],hexc(0x4c6ea8),angle=28,ao=.2);crescent=crv([(.0,.040),(.034,.022),(.040,-.012),(.018,-.040),(.024,-.012),(.016,.016)],3,True);slab(m,crescent,0,.0032,hexc(0xffffff),M=TR(s*.1800,.842,0)@RY(s*math.pi/2)@TR(-.012,0,0),bevel=0,ao=.2)
        for x in(.104,.128):torus(m,.0725+.004*(x>.11),.0032,met(0x9ab0d0),M=TR(s*x,.842,0)@RZ(math.pi/2),seg=20,s2=5)
    m.lathe([(.030,.760),(.044,.775),(.050,.800),(.050,.884),(.044,.910),(.028,.930),(.016,.960),(0,.975)],12,met(0xc0ccde),angle=35);both(lambda M,s:gem(m,M@Fz(.842,.049),.0230,0x3f62b8,0xcfe2ff));return m.finish(reach=.05)
def w_hammer_bark():
    m=Model('w_hammer_bark');ch(m,0x5a3a20,0x8a6038,wob=.005);A,B,E_=srgb(0x5a3820),srgb(0x8a6038),srgb(0xe8c080)          # a log, squared off at neither end
    m.loft([[V3(x,.842+r*math.sin(a)*(1+.05*math.sin(5*a+x*20)),r*math.cos(a)*(1+.05*math.sin(5*a+x*20))) for a in[TAU*j/18 for j in range(18)]] for x,r in((-.180,.074),(-.172,.080),(-.09,.078),(0,.080),(.09,.078),(.172,.080),(.180,.074))],lambda co,n,t:lerp(E_,A,.5+.5*math.sin(math.hypot(co.y-.842,co.z)*340)) if abs(n.x)>.7 else lerp(A,B,.5+.5*math.sin(math.atan2(co.y-.842,co.z)*14+2*noise(co,12))),angle=45)
    for x in(-.112,.112):torus(m,.0810,.0078,met(0x4a3a2c),M=TR(x,.842,0)@RZ(math.pi/2),seg=20,s2=6)
    for (x,y,z,a,b,L) in((.03,.918,.0,-.5,.1,.074),(-.01,.92,.0,.5,-.2,.082),(-.04,.915,.02,.9,.5,.060),(.140,.915,.0,-.3,.3,.052)):leaf(m,TR(x,y,z)@RZ(a)@RX(b),L,.021,0x3f8a3f,0x9ada6a,t=.003)
    m.tube([V3(-.15+.30*u,.842+.084*math.cos(u*9),.084*math.sin(u*9)) for u in[i/40 for i in range(41)]],lambda u:.0062*(1-.4*u),6,hexc(0x4f9a4a),angle=70);wrap(m,-.09,.11,.0215,13,0x5f9a48,.0046);wrap(m,.28,.42,.0232,9,0x5f9a48,.0046);ball(m,.0300,grain(0x7a5230,0xb98a54),M=TR(0,-.134,0));return m.finish(reach=.05)
def w_hammer_kiln():          # a furnace on a pole
    m=Model('w_hammer_kiln');ch(m,0x4a2a20,0x6a4434,0x7a2f1c,0x5c5a6a);dk=tone(0x4c4a5c,.74,.95,.85,1.2,.08);m.box((.250,.176,.160),dk,bevel=.014,segs=2,M=TR(0,.842,0),angle=30)
    for s in(1,-1):m.loft([[V3(s*x,.842+q.x*h,q.z*d) for q in ringpts(0,1,1,16,6)] for x,h,d in((.118,.074,.068),(.128,.094,.086),(.186,.096,.088),(.196,.082,.076))],met(0x6a6878),angle=25);[stud(m,TR(s*.196,.842+y,z)@RZ(-s*math.pi/2),.0095,zone=None,paint=met(0x9a98a8)) for y in(-.052,.052) for z in(-.046,.046)]
    both(lambda M,s:(slab(m,[(-.058,.784),(.058,.784),(.058,.880),(.036,.902),(-.036,.902),(-.058,.880)],.078,.086,met(0x35333f),M=M,bevel=.003),slab(m,[(-.044,.796),(.044,.796),(.044,.872),(.028,.888),(-.028,.888),(-.044,.872)],.0850,.0872,two(0xffe08a,0xff5a14,.80,.89),M=M,bevel=0,ao=.1),[m.box((.0075,.100,.006),met(0x5c5a6a),bevel=.001,M=M@TR(x,.840,.0890)) for x in(-.026,0,.026)]))
    m.lathe([(.030,.926),(.030,.960),(.038,.966),(.038,.980),(.030,.982),(.028,.950),(0,.945)],10,met(0x5c5a6a),M=TR(.060,0,0),angle=30);m.lathe([(0,.970),(.026,.970)],8,hexc(0xff8a2a),M=TR(.060,0,0),ao=0);m.lathe([(.030,.715),(.044,.730),(.044,.752),(.036,.760)],8,met(0x5c5a6a),angle=25);return m.finish(reach=.05)
def w_hammer_isles():          # half a canoe paddle and half a mountain
    m=Model('w_hammer_isles');P=symm(crv([(0,1.02),(.060,1.00),(.098,.92),(.100,.82),(.066,.70),(.030,.60),(.022,.50)],4));edged(m,P,.0260,.014,grain(0x7a4a2c,0xb87a48,120),hexc(0x5a3420),mid=(.5,.8));haft(m,0x7a4a2c,0xb87a48,y0=-.125,y1=.56,r=lambda v:.0205+.0025*v)
    def face(M,s):          # carved: brows, a big mouth, a tongue
        w=hexc(0xf4ecd8);m.tube(spline([(-.066,.900,.0270),(-.034,.930,.0275),(0,.905,.0280),(.034,.930,.0275),(.066,.900,.0270)],4),.0070,6,hexc(0xc8402c),M=M,ao=.2)
        for x in(-.034,.034):m.lathe([(.022,0),(.020,.0045),(.0,.0050)],14,w,M=M@Fz(.882,.0255,x),ao=.2);m.lathe([(.0095,.004),(.0085,.0075),(0,.0078)],10,hexc(0x1c1620),M=M@Fz(.882,.0255,x),ao=.1)
        slab(m,crv([(-.056,.820),(0,.838),(.056,.820),(.044,.782),(0,.768),(-.044,.782)],3,True),.0255,.0285,hexc(0x3a1a18),M=M,bevel=0,ao=.1);[slab(m,[(x-.0075,.829-.1*abs(x)),(x+.0075,.829-.1*abs(x)),(x,.812-.1*abs(x))],.0280,.0320,w,M=M,bevel=0) for x in(-.034,-.017,0,.017,.034)];slab(m,symm([(.013,.790),(.015,.752),(0,.736)]),.0280,.0325,hexc(0xc8402c),M=M,bevel=.001)
    both(face);wrap(m,.52,.62,.0270,7,0x3a8a96,.0062);wrap(m,-.09,.11,.0215,13,0x3a8a96,.0050);wrap(m,.28,.42,.0230,9,0x3a8a96,.0050)
    for k,(a,c) in enumerate(((.4,0xf4ecd8),(-.1,0xc8402c),(-.6,0xf4ecd8))):feather(m,TR(-.026,.555,.012)@RZ(math.pi+a),.115,.0135,(c,c,0x3a2c28))
    ball(m,.0290,grain(0x7a4a2c,0xb87a48),M=TR(0,-.134,0));return m.finish(reach=.05)
def w_hammer_fen():          # bog oak: four thousand years in the wet
    m=Model('w_hammer_fen');ch(m,0x2c2a24,0x5a5444,wob=.006);bk=lambda co,n,t:lerp(srgb(0x24221e),srgb(0x5a5444),.5+.5*math.sin(co.x*30+co.y*70+4*noise(co,10)))
    m.loft([[V3(x,.842+dy+r*math.sin(a)*(1+.09*math.sin(3*a+x*14)),r*.92*math.cos(a)*(1+.09*math.sin(3*a+x*14))) for a in[TAU*j/12 for j in range(12)]] for x,r,dy in((-.190,.050,.004),(-.176,.080,.004),(-.12,.086,.0),(-.04,.070,-.004),(.04,.072,-.002),(.12,.088,.004),(.178,.080,.010),(.192,.046,.012))],bk,angle=50)
    for (a,b,c) in(((-.13,.90,.02),(-.16,.965,.03),(-.145,1.00,.045)),((.10,.91,-.02),(.13,.97,-.03),(.175,.985,-.03))):m.tube(spline([a,b,c],4),lambda u:.0165*(1-.7*u),7,bk,angle=60)
    mo=hexc(0x6a9a3a);r=random.Random(4)
    for i in range(16):x=r.uniform(-.17,.17);ball(m,r.uniform(.013,.024),lambda co,n,t,k=r.uniform(.85,1.2):srgb(0x6a9a3a)*k*(1.1 if n.y>.3 else .8),M=TR(x,.842+.080*math.cos(x*2),r.uniform(-.045,.045))@Matrix.Diagonal((1.3,.55,1.1,1)),seg=8,rows=5)
    for x in(-.10,-.04,.06,.12):m.tube(spline([(x,.775,.05),(x+.006,.73,.056),(x-.004,.68-.03*(x>0),.052)],3),lambda u:.0055*(1-.6*u),5,mo)
    m.tube(spline([(.175,.985,-.03),(.186,.955,-.026),(.186,.935,-.024)],3),.0022,4,hexc(0x8a8050));m.lathe([(.006,.012),(.020,.006),(.020,-.026),(.012,-.034),(0,-.034)],6,lambda co,n,t:hexc(0xffd870)(co,n,t) if -.024<co.y-.918<.004 else srgb(0x5a5444),M=TR(.186,.918,-.024),angle=20,ao=.1)          # a marsh light
    wrap(m,-.09,.11,.0215,13,0xa8a05a,.0048);wrap(m,.28,.42,.0232,9,0xa8a05a,.0048);wrap(m,.735,.775,.0262,3,0xa8a05a,.0058);return m.finish(reach=.05)
def w_hammer_fire():
    m=Model('w_hammer_fire');ch(m,0x3a2420,0x5a3a32,0x8a2f1c,0x4a4450);r=random.Random(11);ro=lambda co,n,t:srgb(0x46404e)*(.78+.45*((t*7)%6)/6)
    P=[]          # a boulder that has not finished cooling
    for i,(x,q) in enumerate(((-.190,.034),(-.165,.078),(-.10,.098),(-.03,.090),(.04,.096),(.11,.102),(.170,.080),(.196,.038))):P.append([V3(x+r.uniform(-.008,.008),.846+q*math.sin(a)*(1+r.uniform(-.09,.09)),q*math.cos(a)*(1+r.uniform(-.09,.09))) for a in[TAU*(j+.5*(i%2))/8 for j in range(8)]])
    m.loft(P,ro,angle=5)
    for s in(1,-1):
        for q in([(-.16,.86),(-.10,.88),(-.05,.845),(.01,.87),(.07,.84),(.13,.865),(.17,.845)],[(-.05,.845),(-.06,.79),(-.10,.765)],[(.07,.84),(.09,.785),(.13,.775)],[(.01,.87),(.03,.92),(.07,.935)]):m.tube([V3(x,y,s*(.1015-3.0*(y-.846)**2*1.6-.5*max(0,abs(x)-.09)**1.5*6)) for x,y in q],lambda u:.0100*(1-.45*u),5,lambda co,n,t:lerp(srgb(0xffe08a),srgb(0xff6a18),sstep(.0,.16,abs(co.x))),angle=30,ao=0)
    for a in(0,2.1,4.2):m.tube(spline([(.022*math.sin(a),.68,.022*math.cos(a)),(.040*math.sin(a+.3),.73,.040*math.cos(a+.3)),(.080*math.sin(a+.5),.775,.070*math.cos(a+.5)),(.094*math.sin(a+.6),.83,.090*math.cos(a+.6))],4),lambda u:.0120*(1-.4*u),6,met(0x5c5666),angle=50)
    m.lathe([(.026,.655),(.034,.665),(.034,.690),(.026,.70)],8,met(0x5c5666),angle=25);return m.finish(reach=.05)
def w_hammer_elder():          # the stump, roots and all
    m=Model('w_hammer_elder');ch(m,0x5a4028,0x8a6a44,wob=.006);A,B,E_=srgb(0x4a3420),srgb(0x8a6a44),srgb(0xe0c08a);bk=lambda co,n,t:lerp(A,B,.5+.5*math.sin(math.atan2(co.y-.842,co.z)*16+3*noise(co,10)))
    m.loft([[V3(x,.842+r*math.sin(a)*(1+.07*math.sin(5*a)),r*math.cos(a)*(1+.07*math.sin(5*a))) for a in[TAU*j/20 for j in range(20)]] for x,r in((.176,.084),(.168,.092),(.10,.086),(.0,.080),(-.06,.074),(-.10,.060))],lambda co,n,t:lerp(E_,B,.5+.5*math.sin(math.hypot(co.y-.842,co.z)*320)) if n.x>.7 else bk(co,n,t),angle=45)
    for k in range(7):a=TAU*k/7;d=V3(0,math.sin(a),math.cos(a));m.tube(spline([V3(-.05,.842,0)+d*.050,V3(-.110,.842,0)+d*.066,V3(-.160,.842,0)+d*(.080+.012*(k%2)),V3(-.196-.02*(k%3),.842,0)+d*(.066+.030*(k%2))],4),lambda u:.0240*(1-.80*u),7,bk,angle=60)
    for (x,z,a,b,L) in((.05,0,-.3,.2,.080),(.02,.01,.4,-.1,.090),(.08,-.02,-.8,.3,.066),(-.02,0,.9,.1,.062)):leaf(m,TR(x,.920,z)@RZ(a)@RX(b),L,.024,0x3a8a48,0xa8e070,t=.003)
    for (x,z,r) in((.10,.070,.019),(.125,.050,.014),(.085,.088,.012)):m.lathe([(.35*r,-.6*r),(.3*r,0),(r,.05*r),(.9*r,.5*r),(.5*r,.85*r),(0,.95*r)],10,lambda co,n,t:srgb(0xd84a30)*(1.1 if n.y>.3 else .85) if n.y>-.2 else srgb(0xf4e8d0),M=TR(x,.905-.0*z,z),angle=45)
    wrap(m,-.09,.11,.0215,13,0x6a8a4a,.0046);wrap(m,.28,.42,.0232,9,0x6a8a4a,.0046);ball(m,.0310,grain(0x5a4028,0x8a6a44),M=TR(0,-.134,0));return m.finish(reach=.05)
def w_hammer_machine():          # a steam piston
    m=Model('w_hammer_machine');ch(m,0x4a5058,0x6a727a,wob=0);cy=lambda P,p,n=20:m.loft([[V3(x,.842+q.x*r,q.z*r) for q in ringpts(0,1,1,n,2)] for x,r in P],p,angle=28)
    cy([(-.115,.050),(-.105,.080),(-.02,.080),(.045,.080),(.055,.066)],met(0xb87a30));cy([(.050,.034),(.110,.034)],met(0xd0d8dc));cy([(.108,.060),(.114,.088),(.176,.090),(.186,.076)],met(0x7a828a),6);cy([(-.200,.052),(-.190,.074),(-.140,.074),(-.114,.058)],met(0x7a828a),6)
    for x in(-.092,.034):cy([(x-.008,.080),(x-.006,.088),(x+.006,.088),(x+.008,.080)],met(0x5a5f66));[stud(m,TR(x,.842+.088*math.cos(a),.088*math.sin(a))@RX(a),.0066,zone=None,paint=met(0xd9a441)) for a in[TAU*i/8 for i in range(8)]]
    both(lambda M,s:(m.lathe([(.034,0),(.034,.012),(.028,.015),(.026,.012)],16,met(0x5a5f66),M=M@Fz(.842,.076,s*-.030)),m.lathe([(0,.0125),(.027,.0125)],16,hexc(0xf4ecd8),M=M@Fz(.842,.076,s*-.030),ao=.1),m.box((.003,.022,.002),hexc(0xc8281c),bevel=0,M=M@TR(s*-.030+.004,.850,.0898)@RZ(-.6),ao=0)))
    m.tube(spline([(-.060,.920,0),(-.062,.960,0),(-.030,.985,0),(.020,.985,0),(.040,.955,0),(.040,.920,0)],4),.0095,8,met(0xc88a38),angle=70);m.tube(spline([(.0,.985,0),(.0,1.01,0)],3),.011,8,met(0x5a5f66));m.lathe([(.026,0),(.028,.006),(.006,.012),(0,.012)],8,met(0xc83a2c),M=TR(0,1.012,0))
    m.lathe([(.030,.700),(.040,.712),(.040,.735),(.046,.760),(.046,.780)],6,met(0x5a5f66),angle=20)
    for a,b in((-.09,.11),(.28,.44)):m.tube([V3(0,y,0) for y in[lerp(a,b,i/28) for i in range(29)]],lambda u:.0225+.0022*math.cos(u*TAU*13),12,tone(0x2c3038,nz=.1),angle=40)
    bands(m,(.118,-.098,.272,.448,.60),.0252,.014,met(0xb87a30));m.lathe([(.020,-.104),(.032,-.110),(.032,-.142),(0,-.148)],6,met(0x7a828a),angle=20);return m.finish(reach=.05)
def w_hammer_under():          # a mushroom. it is heavier than it looks
    m=Model('w_hammer_under');haft(m,0xe0d4c0,0xf8f0e0,y0=-.125,y1=.80,r=lambda v:.0215+.012*sstep(.55,1,v),wob=.006);A,B=srgb(0x3a3ac0),srgb(0x8a5ae8)
    m.lathe([(.030,.770),(.090,.782),(.150,.790),(.176,.806),(.180,.830),(.164,.880),(.124,.925),(.070,.952),(0,.962)],22,lambda co,n,t:lerp(B,A,sstep(.80,.95,co.y))*(1 if n.y>-.3 else .7),angle=50);m.lathe([(.032,.776),(.150,.7885)],44,lambda co,n,t:srgb(0xe8c0ff)*(1.05 if t%2 else .72),angle=5,ao=.3)
    r=random.Random(5)
    for i in range(17):a=i*2.4;u=(i+.7)/17.5;q=.176*math.sqrt(u);y=.962-.12*u**1.6-.03*u;nrm=V3(math.sin(a)*u*1.1,1.1-u*.6,math.cos(a)*u*1.1).normalized();M=Matrix.Translation(V3(q*math.sin(a),y-.002,q*math.cos(a)))@nrm.to_track_quat('Y','X').to_matrix().to_4x4();s_=r.uniform(.010,.021);m.lathe([(s_,-.004),(s_*.92,.003),(s_*.5,.0062),(0,.0070)],10,hexc(0x8afcf0 if i%3 else 0xf4fff4),M=M,angle=50,ao=.1)
    m.lathe([(.040,.655),(.058,.640),(.066,.622),(.060,.630),(.040,.650)],16,hexc(0xf4e8d8),deform=lambda v,a:v+V3(0,.008*math.sin(a*6),0),angle=70);wrap(m,-.09,.11,.0225,13,0x5a4a8a,.0048);wrap(m,.28,.42,.0250,9,0x5a4a8a,.0048);ball(m,.0330,hexc(0xe0d4c0),M=TR(0,-.136,0))
    for (x,y,q) in((-.034,.55,.014),(.032,.50,.011)):m.lathe([(.35*q,-1.4*q),(.3*q,0),(q,.05*q),(.8*q,.6*q),(0,q)],10,hexc(0x6a4ad0),M=TR(x,y,.012));m.tube([(x*.4,y-.03,.01),(x,y-.010,.012)],.0045,5,hexc(0xf4e8d8))
    return m.finish(reach=.05)
def w_hammer_giant():          # a tooth. it was a gift, she says
    m=Model('w_hammer_giant');ch(m,0x6a4a34,0x9a7250,0x8a3a2c,0xc89038);iv=lambda co,n,t:lerp(srgb(0xe0c48a),srgb(0xfffdf2),sstep(.76,.88,co.y))*(1+.04*noise(co,14))
    m.loft([[V3(a*q.x*(1+.10*math.cos(4*th)*c),y+(.020*math.cos(4*th)*c if c else 0),b*q.z*(1+.10*math.cos(4*th)*c)) for q in[V3(math.sin(th),0,math.cos(th))]][0] if 0 else [V3(a*math.sin(th)*(1+.08*c*math.cos(4*th+math.pi)),y+.018*c*math.cos(4*th+math.pi),b*math.cos(th)*(1+.08*c*math.cos(4*th+math.pi))) for th in[TAU*j/24 for j in range(24)]] for y,a,b,c in((.770,.100,.084,0),(.800,.128,.106,.2),(.850,.150,.124,.4),(.900,.150,.124,.8),(.936,.128,.104,1.2),(.940,.080,.064,1.0),(.918,.020,.016,.2))],iv,angle=50)
    for a in(.8,2.35,3.95,5.5):m.loft([[V3((.066+.030*u)*math.sin(a)+q.x*w,lerp(.790,.640,u),(.056+.026*u)*math.cos(a)+q.z*w) for q in ringpts(0,1,1,9)] for u,w in((0,.044),(.3,.036),(.65,.024),(.9,.012),(1,.002))],lambda co,n,t:lerp(srgb(0xc89a5a),srgb(0xf0d8a4),sstep(.64,.78,co.y)),angle=60)
    m.lathe([(.098,.770),(.106,.780),(.112,.800),(.104,.812)],20,met(0xc89038),M=Matrix.Diagonal((1.24,1,1.04,1)),angle=30);m.tube(spline([(.06,.925,.03),(.02,.905,.02),(-.02,.918,.0),(-.07,.926,-.02)],4),.0045,5,hexc(0x9a7a4a),ao=0);m.lathe([(.027,.700),(.040,.715),(.034,.755)],10,met(0xc89038),angle=30)
    m.lathe([(.024,0),(.024,.005),(0,.0055)],12,met(0xd8dee2),M=TR(.10,.915,.060)@RX(.9)@RZ(-.8),angle=30) if 0 else None;return m.finish(reach=.05)
def w_hammer_frost():          # one mammoth, retired
    m=Model('w_hammer_frost');ch(m,0x7a6a5a,0xa89884,0x5a7a9a,0x8a98a4);iv=lambda co,n,t:lerp(srgb(0xf4e8cc),srgb(0xb89868),.5+.5*math.sin(co.x*220) if abs(co.x)<.05 else sstep(.17,.05,abs(co.x))*.5)
    m.loft([[V3(x,.842+q.x*h,q.z*d) for q in ringpts(0,1,1,18,3.2)] for x,h,d in((-.170,.050,.044),(-.162,.074,.060),(-.10,.082,.068),(0,.080,.070),(.10,.082,.068),(.162,.074,.060),(.170,.050,.044))],iv,angle=40)
    for s in(1,-1):
        for k in range(7):y=.842+(k-3)*.021;slab(m,[(-.030+.01*(k%2),-.006),(.030-.01*(k%2),-.006),(.030,.006),(-.030,.006)],.0,.009,hexc(0xd8c090),M=TR(s*.166,y,0)@RY(s*math.pi/2),bevel=.002)
        crystal(m,TR(s*.130,.895,.0)@RZ(-s*.35),.022,.090,0x5ab0e0,0xeafaff,6,.7);crystal(m,TR(s*.095,.905,.022)@RZ(-s*.1),.015,.060,0x5ab0e0,0xeafaff,6,.7);crystal(m,TR(s*.150,.80,.02)@RZ(-s*2.5),.013,.055,0x5ab0e0,0xeafaff,6,.7)
    m.loft([[V3(q.x*.036+0,y,q.z*.078) for q in ringpts(0,1,1,12,4)] for y in(.756,.764,.918,.926)],met(0x8a98a4),angle=30);both(lambda M,s:[stud(m,M@Fz(y,.078),.0085,zone=None,paint=met(0xc8d4dc)) for y in(.79,.842,.894)]);fur(m,.752,.034,.070,(0xe8eef2,0xb8c4cc,0x8a98a4),15,3,out=.4);return m.finish(reach=.05)
def w_hammer_storm():          # an anchor, with the ship removed
    m=Model('w_hammer_storm');ch(m,0x4a5a6a,0x6a7e90);ir=lambda co,n,t:lerp(srgb(0x4a5660),srgb(0x8a9aa4),sstep(-.6,.9,n.y*.5+n.z*.3+n.x*.3))*(1+.08*noise(co,30))
    m.loft([[V3(q.x*w,y,q.z*w) for q in ringpts(0,1,1,10,3)] for y,w in((.50,.030),(.52,.034),(.80,.030),(.92,.036),(.95,.040))],ir,angle=35);A_=[]
    for i in range(17):a=lerp(-1.25,1.25,i/16);A_.append(V3(.185*math.sin(a),.755+.185*math.cos(a),0))
    m.tube(A_,lambda u:.0245-.010*abs(u*2-1)**2,9,ir,angle=50)
    for s in(1,-1):M=TR(s*.180,.800,0)@Matrix.Diagonal((s,1,1,1))@RZ(-1.22+math.pi/2+1.7);edged(m,[(-.045,-.030),(.0,.052),(.045,-.030),(0,-.012)],.0120,.008,ir,hexc(0xb8c8d0),M=TR(s*.176,.788,0)@RZ(s*-.30+math.pi))
    m.loft([[V3(x,.585+q.x*w,q.z*w) for q in ringpts(0,1,1,9,2.4)] for x,w in((-.115,.006),(-.108,.018),(-.05,.015),(0,.018),(.05,.015),(.108,.018),(.115,.006))],grain(0x7a4526,0xb0703c),angle=45);wrap(m,.605,.680,.0345,5,0xe0d2a8,.0072)
    m.tube(spline([(.030,.640,.02),(.066,.60,.036),(.050,.52,.036),(.072,.45,.03),(.048,.38,.026)],4),.0070,7,hexc(0xe0d2a8),angle=70);wrap(m,-.09,.11,.0215,13,0xe0d2a8,.0052);wrap(m,.28,.42,.0232,9,0xe0d2a8,.0052);torus(m,.024,.0075,ir,M=TR(0,-.146,0)@RX(math.pi/2),seg=16)
    for (x,y,z) in((.020,.700,.034),(-.012,.86,.036),(.10,.915,.022),(.012,.725,.034)):m.lathe([(.0115,-.004),(.0090,.006),(.0045,.010),(.004,.006),(0,.005)],7,hexc(0xf0ece0),M=Fz(y,z,x),angle=30)
    return m.finish(reach=.05)
def w_hammer_shire():          # a boundary stone, mounted
    m=Model('w_hammer_shire');ch(m,0x9a6a3c,0xd0a060,0x9a5a2c,0x8a949a);stn=lambda co,n,t:lerp(srgb(0xa8a08c),srgb(0x8a9a68),sstep(.05,.4,noise(co,8)+.7*max(0,n.y)-.25))*(1+.08*noise(co,30))*lerp(.84,1.06,sstep(-.6,.9,n.y*.5+n.z*.4))
    m.loft([[V3(x,.842+q.x*h,q.z*d) for q in ringpts(0,1,1,18,6)] for x,h,d in((-.170,.060,.054),(-.160,.074,.068),(.105,.078,.072),(.145,.070,.064),(.168,.050,.046),(.176,.024,.022))],stn,angle=35)
    def carve(M,s):          # a sheaf of wheat, cut deep
        for k in range(5):a=(k-2)*.26;m.tube([M@V3(s*-.055,.842,.0715),M@V3(s*(-.055+.085*math.cos(a)),.842+.085*math.sin(a)*.62,.0720)],.0036,5,hexc(0x5a5444),ao=.1);[leaf(m,M@TR(s*(-.055+(.085+.012*j)*math.cos(a)),.842+(.085+.012*j)*math.sin(a)*.62,.0715)@RZ(-s*math.pi/2+s*a*.62+q*.5),.020,.0046,0x5a5444,0x7a7258,curl=0,t=.0016) for j in range(3) for q in(1,-1)]
        m.box((.010,.034,.004),hexc(0x5a5444),bevel=.001,M=M@TR(s*-.040,.842,.0720),ao=.1)
    both(carve);m.loft([[V3(q.x*.036,y,q.z*.080) for q in ringpts(0,1,1,12,5)] for y in(.748,.756,.928,.936)],met(0x7a848a),angle=30,M=TR(-.105,0,0)) if 0 else None
    for x in(-.128,.092):m.loft([sq(x+q,.0785*k,.0725*k,18,6) for q,k in((-.014,1.0),(-.012,1.07),(.012,1.07),(.014,1.0))],met(0x7a848a),angle=30)
    m.lathe([(.028,.700),(.042,.712),(.038,.745),(.044,.765)],12,met(0x7a848a),angle=30);m.box((.040,.012,.050),met(0x7a848a),bevel=.003,M=TR(0,.924,0));return m.finish(reach=.05)
def w_hammer_godbones():
    m=Model('w_hammer_godbones');ch(m,0x9a7a54,0xc8a878,wob=.004);bo=lambda co,n,t:lerp(srgb(0xb8925c),srgb(0xf4e8cc),sstep(-.35,.4,noise(co,14)+.4*n.z+.2*n.y))
    m.loft([[V3(x,.842+q.x*h,q.z*d) for q in ringpts(0,1,1,18,2.2)] for x,h,d in((-.10,.066,.060),(-.04,.050,.046),(.04,.050,.046),(.10,.066,.060))],bo,angle=60)          # a knuckle, one of twenty-eight
    for s in(1,-1):
        for z in(.040,-.040):ball(m,.070,bo,M=TR(s*.130,.846,z)@Matrix.Diagonal((.86,1.08,.80,1)),seg=16,rows=10)
        ball(m,.046,bo,M=TR(s*.105,.905,0),seg=12,rows=7)
    both(lambda M,s:[m.tube([V3(s*(.0+.004*k)+(.004+.028*u)*math.cos(u*TAU*2+k),.842+(.004+.028*u)*math.sin(u*TAU*2+k),.0480) for u in[i/24 for i in range(25)]],lambda u:.0022+.0036*u,5,hexc(0x8a6438),M=M,ao=.1) for k in(0,)])
    for a in(.7,-.7):
        for z in(1,-1):m.tube(spline([(0,.73,z*.026),(.05*a/.7,.79,z*.056),(.0,.842,z*.0),(0,.842,0)][:2]+[(.075*a/.7,.85,z*.060),(.05*a/.7,.915,z*.030),(0,.905,0)],4),.0066,6,hexc(0x8a4a34),angle=70)
    wrap(m,.690,.755,.0262,5,0x8a4a34,.0062);wrap(m,-.09,.11,.0215,13,0x8a4a34,.0050);wrap(m,.28,.42,.0232,9,0x8a4a34,.0050);ball(m,.0330,bo,M=TR(0,-.136,0),seg=12,rows=7);return m.finish(reach=.05)
def w_hammer_empire():          # a drum of a fallen column
    m=Model('w_hammer_empire');ch(m,0x7a4a2c,0xa87242,0x9a2030,0xc8963c);mb=lambda co,n,t:srgb(0xf0ebe0)*(1+.07*noise(co,12))*lerp(.82,1.04,sstep(-.6,.8,n.y*.6+n.z*.4))
    n=20;R=[]
    for x,r,f in((-.176,.080,0),(-.170,.088,0),(-.146,.088,0),(-.140,.078,.0),(-.130,.078,1),(.130,.078,1),(.140,.078,0),(.146,.088,0),(.170,.088,0),(.176,.080,0)):R.append([V3(x,.842+q*math.sin(a),q*math.cos(a)) for j in range(n*2) for a in[TAU*j/(n*2)] for q in[r*(1-.10*f*(j%2))]])
    m.loft(R,mb,angle=28)
    for s in(1,-1):          # a chip out of the end, and gilt that stayed
        torus(m,.0885,.0052,met(0xc8963c),M=TR(s*.158,.842,0)@RZ(math.pi/2),seg=24,s2=6);m.loft([[V3(s*x,.842+q.x*h,q.z*h) for q in ringpts(0,1,1,16,2)] for x,h in((.1750,.050),(.1790,.044))],met(0xc8963c),angle=30)
    m.loft([[V3(q.x*.034,y,q.z*.092) for q in ringpts(0,1,1,12,4)] for y in(.744,.752,.930,.938)],met(0xc8963c),angle=30);both(lambda M,s:[leaf(m,M@TR(q*.0+q*.024*math.sin(a),.842-.040*math.cos(a),.0935)@RZ(-q*(math.pi-a)*.95),.026,.0078,0x8a2030,0xc84050,curl=.02,t=.0018) for q in(1,-1) for a in(.3,.95,1.6,2.2)])
    m.tube(spline([(.05,.90,.0735),(.075,.86,.079),(.066,.82,.078),(.088,.79,.066)],4),.0022,4,hexc(0x9a9488),ao=0);return m.finish(reach=.05)
def w_hammer_sands():          # a sandstone block with an eye on it
    m=Model('w_hammer_sands');ch(m,0x8a5a34,0xc08a50,0xf0ead8,0xe0a838);ss=lambda co,n,t:lerp(srgb(0xd8b070),srgb(0xf4d898),.5+.5*math.sin(co.y*130+3*noise(co,10)))
    m.loft([sq(x,h,d,16,7) for x,h,d in((-.176,.066,.062),(-.166,.078,.074),(.166,.078,.074),(.176,.066,.062))],ss,angle=30)
    for x in(-.128,.128):m.loft([sq(x+q,.078*k,.074*k,16,7) for q,k in((-.018,1.0),(-.015,1.08),(.015,1.08),(.018,1.0))],met(0xe0a838),angle=30)
    def eye(M,s):
        O=crv([(-.066,.842),(-.030,.874),(.016,.878),(.066,.842),(.020,.818),(-.030,.816)],4,True);slab(m,O,.073,.0775,hexc(0xfff8e4),M=M,bevel=0,ao=.1);m.tube([V3(x,y,.0785) for x,y in O+O[:1]],.0042,5,hexc(0x1a2a6a),M=M,ao=.1);m.lathe([(.0205,0),(.019,.004),(0,.0045)],14,hexc(0x12868e),M=M@Fz(.846,.0765,0),ao=.1);m.lathe([(.0095,.004),(.0085,.0060),(0,.0062)],10,hexc(0x101830),M=M@Fz(.846,.0765,0),ao=0)
        m.tube(spline([(.0,.812,.0775),(-.006,.790,.0775),(-.030,.782,.0775),(-.044,.794,.0775)],4),lambda u:.0042*(1-.5*u),5,hexc(0x1a2a6a),M=M,ao=.1);m.tube(spline([(-.060,.892,.0775),(0,.908,.0775),(.060,.890,.0775)],4),.0045,5,hexc(0x1a2a6a),M=M,ao=.1)
    both(eye);m.lathe([(.030,.720),(.044,.735),(.040,.764)],12,met(0xe0a838),angle=30);m.lathe([(.040,.920),(.034,.934),(0,.940)],12,met(0xe0a838),angle=30);return m.finish(reach=.05)
def w_hammer_peaks():          # a prayer drum
    m=Model('w_hammer_peaks');ch(m,0x7a2a20,0xa84a34,0x3a3a42,0xd0a040);red=hexc(0xb8281c)
    m.loft([[V3(x,.842+q.x*r,q.z*r) for q in ringpts(0,1,1,24,2)] for x,r in((-.150,.074),(-.10,.092),(0,.100),(.10,.092),(.150,.074))],lambda co,n,t:srgb(0xb8281c)*lerp(.85,1.08,sstep(-.5,.8,n.y*.6+n.z*.4)),angle=45)
    for s in(1,-1):
        m.loft([[V3(s*x,.842+q.x*r,q.z*r) for q in ringpts(0,1,1,24,2)] for x,r in((.136,.080),(.140,.090),(.158,.090),(.166,.082))],met(0xd0a040),angle=30);m.loft([[V3(s*x,.842+q.x*r,q.z*r) for q in ringpts(0,1,1,20,2)] for x,r in((.160,.078),(.168,.070))],hexc(0xf4ead0),angle=30,ao=.2)
        slab(m,[(.052*math.cos(t)*(1 if i%2 else .62),.052*math.sin(t)*(1 if i%2 else .62)) for i in range(16) for t in[TAU*i/16]],0,.0030,hexc(0xb8281c),M=TR(s*.1675,.842,0)@RY(s*math.pi/2),bevel=0,ao=.1)
        for k in range(12):a=TAU*k/12;stud(m,TR(s*.149,.842+.090*math.sin(a),.090*math.cos(a))@RX(math.pi/2-a),.0066,zone=None,paint=met(0xffd878))
    for k in range(5):a=TAU*k/5+.4;m.tube([V3(x,.842+(.100-.9*x*x)*math.sin(a+.10*math.sin(x*60))*1.015,(.100-.9*x*x)*math.cos(a+.10*math.sin(x*60))*1.015) for x in[lerp(-.085,.085,i/14) for i in range(15)]],.0040,5,met(0xf0c860),ao=.1)
    m.lathe([(.028,.690),(.042,.704),(.036,.730),(.044,.752)],12,met(0xd0a040),angle=30);m.lathe([(.022,.936),(.030,.946),(.014,.964),(.016,.980),(0,1.0)],10,met(0xd0a040),angle=35)
    for i,c in enumerate((0x3f7be0,0xf4f0e4,0xd83a2a,0x3f9a4a,0xf0c040)):slab(m,[(.030+.024*i,.700-.006*i),(.050+.024*i,.695-.006*i),(.052+.024*i,.655-.006*i),(.032+.024*i,.657-.006*i)],.020,.0215,hexc(c),bevel=0)
    m.tube(spline([(.020,.705,.020),(.08,.688,.022),(.155,.668,.022)],4),.0022,4,hexc(0xe8dcb8));return m.finish(reach=.05)
def w_hammer_hive():          # still occupied
    m=Model('w_hammer_hive');ch(m,0xa8743c,0xd8a860,0x2a1c14,0xe8a020);P=[(0,.740)]
    for i in range(8):y=.748+.030*i;r=.128*math.sin(math.pi*(i+1.6)/9.6)**.62;P+=[(r*.94,y),(r,y+.008),(r,y+.020),(r*.94,y+.028)]
    P+=[(.030,.996),(0,1.0)];m.lathe(P,22,lambda co,n,t:lerp(srgb(0xb8842c),srgb(0xf0c868),sstep(-.5,.7,n.y*.7+n.z*.4))*(1+.10*math.sin(math.atan2(co.x,co.z)*26+co.y*200)),angle=50)
    both(lambda M,s:(m.lathe([(.034,0),(.032,.012),(.024,.016),(.022,.010)],14,grain(0x7a4a24,0xa8703c),M=M@Fz(.800,.112),angle=40),m.lathe([(0,.010),(.024,.010)],14,hexc(0x1c120c),M=M@Fz(.800,.112),ao=0)))
    def bee(M,k=1):
        ball(m,.0135*k,lambda co,n,t,I=M.inverted():srgb(0x2a1c14) if math.sin((I@co).x*330/k+1)>.1 else srgb(0xf8c030),M=M@Matrix.Diagonal((1.5,1,1,1)),seg=9,rows=8);ball(m,.0088*k,hexc(0x2a1c14),M=M@TR(.0215*k,.001,0),seg=8,rows=5)
        for s in(1,-1):leaf(m,M@TR(0,.010*k,s*.004*k)@RX(s*.9)@RZ(.5),.030*k,.0095*k,0xd8ecf8,0xffffff,t=.0014)
    bee(TR(.115,.915,.075)@RY(-.5)@RZ(.3),1.3);bee(TR(-.120,.870,.080)@RY(2.4)@RZ(.2),1.15);bee(TR(-.04,.80,.135)@RY(.3)@RZ(.4),1.1);bee(TR(.05,1.02,.02)@RY(1.0)@RZ(.5),1.2)
    hn=lambda co,n,t:lerp(srgb(0xe88a10),srgb(0xffd860),sstep(-.4,.9,n.y*.6+n.z*.4));m.tube([(.018,.790,.128),(.020,.760,.122),(.020,.725,.108)],lambda u:.0085+.004*u,8,hn,ao=.2);m.lathe([(.027,.690),(.042,.702),(.046,.730),(.060,.744)],12,met(0xe8a020),angle=30);return m.finish(reach=.05)
def w_hammer_market():          # a strongbox, contents unknown
    m=Model('w_hammer_market');ch(m,0x6a2a4a,0x9a4a6a,0x3a7a58,0xd9a441);m.box((.300,.170,.176),lambda co,n,t:lerp(srgb(0x4a5a6a),srgb(0x6e8296),sstep(-.6,.8,n.y*.6+n.z*.4))*(1+.05*noise(co,16)),bevel=.010,segs=2,M=TR(0,.842,0),angle=30)
    for x in(-.128,.128):m.loft([[V3(x+q,.842+v.x*.085*k,v.z*.088*k) for v in ringpts(0,1,1,16,9)] for q,k in((-.018,1.0),(-.015,1.07),(.015,1.07),(.018,1.0))],met(0xd9a441),angle=30)
    both(lambda M,s:(m.lathe([(.050,0),(.050,.008),(.042,.013),(.036,.010),(0,.010)],20,met(0xd9a441),M=M@Fz(.842,.087),angle=30),[m.box((.0040,.012,.002),hexc(0x4a2a10),bevel=0,M=M@TR(.040*math.sin(a),.842+.040*math.cos(a),.0995)@RZ(-a),ao=0) for a in[TAU*i/12 for i in range(12)]],m.lathe([(.020,.010),(.019,.022),(.012,.026),(0,.026)],12,met(0x8a929a),M=M@Fz(.842,.087),angle=30),[rod(m,M@V3(.0,.842,.107),M@V3(.034*math.sin(a),.842+.034*math.cos(a),.107),.0036,met(0x8a929a),6) for a in(.3,.3+TAU/3,.3+2*TAU/3)]))
    for x in(-.142,.142):
        for y in(-.072,.072):
            for z in(-.076,.076):ball(m,.0165,met(0xe8b850),M=TR(x,.842+y,z),seg=8,rows=5)
    m.lathe([(.028,.695),(.044,.708),(.040,.735),(.052,.760)],10,met(0xd9a441),angle=30);return m.finish(reach=.05)
def w_hammer_dream():          # the moon, borrowed
    m=Model('w_hammer_dream');ch(m,0x3a2f78,0x6a58b8,0xf0a8c8,0xe8d48a);cr=[(V3(.4,.5,.76),.32),(V3(-.5,.1,.86),.26),(V3(.1,-.55,.83),.30),(V3(.75,-.2,.6),.22),(V3(-.3,.75,.58),.20),(V3(-.45,.4,-.8),.33),(V3(.5,-.3,-.8),.28),(V3(.2,.6,-.77),.22),(V3(-.8,-.45,.3),.26),(V3(.9,.35,-.2),.24)]
    cr=[(d.normalized(),r) for d,r in cr];R=[]
    for i in range(21):
        th=math.pi*i/20;row=[]
        for j in range(30):
            a=TAU*j/30;d=V3(math.sin(th)*math.sin(a),-math.cos(th),math.sin(th)*math.cos(a));q=.128
            for c,r in cr:
                x=d.angle(c)/r
                if x<1.25:q-=.010*(1-min(1,x)**2)-.0045*math.exp(-((x-1.02)/.14)**2)
            row.append(V3(0,.862,0)+d*q)
        R.append(row)
    m.loft(R[0:1]+R[1:-1]+R[-1:],lambda co,n,t:lerp(srgb(0xd8c890),srgb(0xfffbe8),sstep(.118,.1295,(co-V3(0,.862,0)).length)),caps=False,angle=60)
    m.lathe([(.030,.690),(.052,.708),(.070,.734),(.066,.750),(.040,.748)],14,met(0xe8d48a),angle=30)
    for s in(1,-1):edged(m,star(5,.036,.45),.0075,.0055,hexc(0xffe07a),hexc(0xfffbe0),M=TR(s*.105,.735,.05)@RZ(s*.3))
    for i,(x,y,z,q) in enumerate(((-.10,.79,.07,.034),(-.065,.775,.10,.030),(-.13,.775,.04,.027),(.11,.95,-.04,.030),(.135,.935,-.01,.025),(.085,.965,-.07,.024))):ball(m,q,hexc(0xe0d0fa if i%2 else 0xf8f0ff),M=TR(x,y,z)@Matrix.Diagonal((1.15,.85,1,1)),seg=11,rows=7,ao=.5)
    return m.finish(reach=.05)
def w_hammer_canyon():          # a powder keg. empty, he swears
    m=Model('w_hammer_canyon');ch(m,0xa8683c,0xd09860,0x7a4a2c,0x7a8488);n=14;R=[]
    for x,r in((-.150,.072),(-.10,.088),(0,.098),(.10,.088),(.150,.072)):R.append([V3(x,.842+r*math.sin(TAU*j/n),r*math.cos(TAU*j/n)) for j in range(n)])
    m.loft(R,lambda co,nn,t:srgb(0xb8743c)*[1,.88,1.1,.94,1.05][max(0,t)%5]*(1+.08*math.sin(co.x*60+t)) if t>=0 else srgb(0x9a5c2c),angle=20)
    for x,r in((-.128,.082),(-.060,.0960),(.060,.0960),(.128,.082)):m.loft([[V3(x+q,.842+v.x*r*k,v.z*r*k) for v in ringpts(0,1,1,22,2)] for q,k in((-.011,1.0),(-.009,1.045),(.009,1.045),(.011,1.0))],met(0x6a7478),angle=30)
    both(lambda M,s:(slab(m,poly(4,.050),.0940,.0975,hexc(0xe8c040),M=M@TR(0,.842,0),bevel=0,ao=.1),slab(m,poly(4,.043),.0970,.0985,hexc(0x2a1c18),M=M@TR(0,.842,0),bevel=0,ao=0),flame(m,M@TR(0,.820,.0985)@Matrix.Diagonal((1,1,.16,1)),.017,.050,(0xffe08a,0xffa030,0xf05a20))))
    m.lathe([(.012,.930),(.014,.940),(.010,.946),(0,.946)],8,grain(0x7a4a24,0xa8703c),M=TR(.02,0,0));m.lathe([(.027,.690),(.042,.702),(.038,.735),(.040,.752)],10,met(0x7a8488),angle=30);return m.finish(reach=.05)
