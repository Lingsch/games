from w_quest import *
PW=(0x6a6a78,0xc8ccd8)
def x_cup(): m=Model('x_cup');m.lathe([(0,.004),(.034,.0),(.042,.003),(.040,.010),(.036,.014),(.042,.070),(.050,.098),(.047,.100),(.039,.072),(.033,.018),(0,.016)],24,mt(PW),angle=40);m.tube(spline([(.040,.076,0),(.070,.080,0),(.076,.050,0),(.058,.026,0),(.038,.026,0)],6),.0052,8,mt(PW),angle=60);ringband(m,[(.0355,.014),(.0425,.070),(.050,.098)],.050,.006,0x8a8c9a);return m.finish(reach=.05)
def x_plate(): m=Model('x_plate');m.lathe([(0,.004),(.070,.0),(.080,.0),(.120,.013),(.128,.018),(.124,.020),(.082,.0085),(.074,.007),(0,.007)],36,mt(PW),angle=40);m.lathe([(.104,.0142),(.110,.0168),(.106,.0166)],36,hexc(0x7a7c8a),angle=60,caps=False);return m.finish(reach=.04)
def x_goblet():
    m=Model('x_goblet');m.lathe(fold([(0,.0),(.042,.0),(.044,.006),(.014,.018),(.009,.034),(.014,.044),(.008,.054),(.020,.066),(.046,.086),(.052,.118),(.050,.140)],3)+[(.046,.141),(.044,.112),(.030,.086),(0,.078)],26,mt(SV),angle=45)
    for i in range(6):a=TAU*i/6;stud(m,RY(a)@TR(0,.112,.0515)@RX(math.pi/2-.1),.0060,None,hexc([0xb8203a,0x2a6ad0][i%2]))
    m.lathe([(.0515,.126),(.0530,.128),(.0530,.134),(.0510,.136)],26,mt(GD),angle=40,caps=False);return m.finish(reach=.05)
def x_candle():
    m=Model('x_candle');m.lathe([(0,.0),(.058,.0),(.060,.005),(.048,.012),(.020,.018),(.013,.034),(.017,.044),(.010,.056),(.012,.086),(.030,.096),(.034,.104),(.026,.106),(.018,.100),(0,.100)],24,mt(SV),angle=40);m.lathe([(.015,.098),(.0145,.176),(.0125,.182),(.004,.180),(0,.180)],14,lambda co,n,t:lerp(C(0xe8d8b0),C(0xfffaec),sstep(.09,.18,co.y)),angle=60)
    for a,l in((.4,.040),(2.3,.026),(4.4,.050)):m.tube([V3(.0150*math.sin(a),.176,.0150*math.cos(a)),V3(.0160*math.sin(a),.176-l*.6,.0160*math.cos(a)),V3(.0162*math.sin(a),.176-l,.0162*math.cos(a))],lambda u:.0028+.0016*u,6,hexc(0xfffaec),angle=70)
    m.tube([(0,.178,0),(.001,.192,0)],.0012,5,hexc(0x2a2018));return m.finish(reach=.04)
def x_ledger(): m=Model('x_ledger');book(m,(.190,.044,.250),0x3a2018,0x7a4a30,corners=0xd8a848,clasp=0xd8a848,ribbon=0xb83a2a,emb=lambda M:(plate(m,[(-.045,-.026),(.045,-.026),(.045,.026),(-.045,.026)],0,.0012,hexc(0xf0e0b8),M=M@TR(0,.045,0),bevel=.0003),[boxm(m,(w,.0016,.0006),M@TR(-.034+w/2,y,.0014),0x5a3a28,0,ao=0) for w,y in((.066,.055),(.050,.046),(.060,.037))]));return m.finish(reach=.04)
def x_ledger2(): m=Model('x_ledger2');book(m,(.150,.034,.210),0x3a4a2a,0x7a8a52,strap=0x8a5a30,ribbon=0xe0b040,worn=1);return m.finish(reach=.04)
def x_inkwell(): m=Model('x_inkwell');m.lathe([(0,0),(.048,.0),(.050,.004),(.046,.010),(.044,.044),(.030,.052),(.018,.054),(.018,.060),(.013,.060),(.012,.050),(0,.048)],8,mt((0x2a2a38,0x7a7c94)),angle=20);m.lathe([(.0125,.054),(0,.0545)],12,hexc(0x14162c),angle=60);feather(m,TR(.010,.050,.004)@RY(.8)@RX(-1.05),.150,.018,0xf4f0e6,0xb8c4d0);return m.finish(reach=.03)
def x_quill(): m=Model('x_quill');feather(m,TR(-.01,.010,-.10)@RY(.12),.200,.024,0xf8f4ea,0xb0c0d0,0xe8d8a8);m.tube([(-.004,.010,-.144),(-.003,.008,-.156)],lambda u:.0016*(1-u*.8),6,hexc(0x2a2430));ball(m,.006,hexc(0x1c2040),M=TR(-.020,.001,-.160)@Matrix.Diagonal((1.4,.2,1,1)),seg=10,rows=4);return m.finish(reach=.02)
def x_sock():
    m=Model('x_sock');P=spline([(-.030,.020,-.095),(-.030,.020,-.030),(-.026,.021,.020),(.010,.022,.052),(.066,.018,.058)],7);cc=(0xd8483a,0xf4e6c8,0x3a7a8a)
    m.tube(P,lambda u:.027*(1 if u<.88 else math.sqrt(max(.05,1-((u-.88)/.13)**2))),16,lambda co,n,t:C(cc[int(min(range(len(P)),key=lambda i:(P[i]-co).length)/3.2)%3])*(.80+.30*max(0,n.y)),squash=.62,angle=60);m.tube([V3(-.030+.029*math.cos(q),.020+.019*math.sin(q),-.094) for q in[TAU*j/16 for j in range(17)]],.0058,7,hexc(0x3a7a8a),angle=60);boxm(m,(.018,.003,.016),TR(.052,.0355,.056)@RX(.1),0xf0c050,.001);return m.finish(reach=.03)
def x_tag():
    m=Model('x_tag');O=[(.036*math.sin(q)*(1),.024*math.cos(q)) for q in[TAU*i/22 for i in range(22)]];M=TR(0,.004,.010)@RX(-math.pi/2);plate(m,O,-.0018,.0018,mt((0x6a5a3a,0xc8b070)),M=M,bevel=.0008);[boxm(m,(w,.0005,.0026),TR(x,.0060,.010+z),0x4a3c22,0,ao=0) for w,x,z in((.040,0,-.008),(.030,-.003,-.001),(.036,.001,.006))]
    P=spline([(.0,.005,-.012),(-.026,.004,-.034),(-.050,.003,-.020),(-.056,.003,.016),(-.034,.003,.040)],5)
    for i,p in enumerate(P):ball(m,.0026,mt(IR),M=Matrix.Translation(p),seg=7,rows=5)
    return m.finish(reach=.02)
def x_plans():
    m=Model('x_plans');paper(m,.200,.150,TR(0,.001,.0),0x4a72b0,0,curl=.010);W_=0xe8f0fa;z=lambda x,y:.0105*0+.010*((2*x/.2)**2*.6+(2*y/.15)**2*.9)+.0022
    def ln(*P):m.tube([V3(x,z(x,y),y) for x,y in P],.0011,4,hexc(W_),ao=0,angle=180)
    ln((-.030,.050),(-.030,-.020),(-.018,-.030),(-.018,-.056),(0,-.066),(.018,-.056),(.018,-.030),(.030,-.020),(.030,.050),(-.030,.050));ln((-.030,-.020),(.030,-.020));ln((-.018,-.030),(.018,-.030));ln((-.008,.050),(-.008,.030),(.0,.022),(.008,.030),(.008,.050));ln((-.055,.050),(-.055,-.060));ln((-.059,.050),(-.051,.050));ln((-.059,-.060),(-.051,-.060));ln((.050,-.050),(.082,-.050));ln((.050,-.040),(.074,-.040));ln((.050,-.030),(.080,-.030));ln(*[(.066+.014*math.sin(q),.030+.014*math.cos(q)) for q in[TAU*i/14 for i in range(15)]]);ln((.066,.016),(.066,.044));ln((.052,.030),(.080,.030));return m.finish(reach=.02)
def x_writ(): m=Model('x_writ');paper(m,.120,.170,TR(0,.001,0),0xf8f0d8,7,seal=0x2a5ab8,head=1,curl=.007);boxm(m,(.018,.0014,.034),TR(.024,.006,.074)@RY(.1),0x2a5ab8,0);return m.finish(reach=.02)
def x_giltbill(): m=Model('x_giltbill');paper(m,.120,.150,TR(0,.001,0),0xf0dfb0,6,seal=0xd8a020,head=1,curl=.008,edge=1,seed=4);return m.finish(reach=.02)
def x_receipt(): m=Model('x_receipt');paper(m,.090,.160,TR(0,.001,0),0xd0ccc4,8,curl=.010,edge=1,seed=9,ink=0x4a4a5a);yarnball(m,TR(.066,.016,.050),.016,0x6a6e78,0xb8bcc8);return m.finish(reach=.02)
def x_alms():
    m=Model('x_alms');m.lathe([(0,.0),(.040,.0),(.042,.004),(.036,.010),(.064,.040),(.074,.064),(.070,.066),(.058,.042),(.030,.016),(0,.014)],28,mt(BR),angle=45);rnd=random.Random(3)
    for i in range(9):a=i*2.4;d=.036*math.sqrt(i/8);coin(m,TR(d*math.sin(a),.040+.006*(i%3),d*math.cos(a))@RX(rnd.uniform(-.35,.35))@RZ(rnd.uniform(-.3,.3)),.016,0xc07a12 if i%3 else 0x8a96a8,0xffe07a if i%3 else 0xf2f6fc,.003)
    plate(m,starpts(.013,4,.35),0,.003,hexc(0xfff2b0),M=TR(0,.044,.0665)@RX(-.75),bevel=.0006);return m.finish(reach=.04)
def x_purse(): m=Model('x_purse');pouch(m,Matrix(),.048,0x5a1f3a,0xb0486a,0xe8c050,1,.40);waxed(m,.066,.012,.010,0xb82a2a,3,M=TR(0,-.022,.046)@TR(0,.066,0)@RX(1.2)@TR(0,-.066,0));coin(m,TR(.060,.0,.030),.017,0xc07a12,0xffe07a,.0035);coin(m,TR(.076,.0,.012),.017,0xc07a12,0xffe07a,.0035);return m.finish(reach=.03)
def mapsheet(m,w,h,land,sea,marks,x,seed=1,col=0xe8cf98,frame=0x8a5a30):
    paper(m,w,h,TR(0,.001,0),col,0,curl=.009,edge=1);z=lambda X,Y:.009*((2*X/w)**2*.6+(2*Y/h)**2*.9)+.0018
    def patch(O,c,up=0):
        P=outline_full(O,3);V=[V3(X,z(X,Y)+up,Y) for X,Y in P];cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P);V.append(V3(cx,z(cx,cy)+up+.0004,cy));ob=m.mesh(V,[(i,(i+1)%len(P),len(P)) for i in range(len(P))],hexc(c),angle=180,ao=0)
        if ob.data.polygons[0].normal.y<0:ob.data.flip_normals()
    for O in sea:patch(O,0x7ab0c0)
    for O in land:patch(O,0xb8c07a,.0003)
    ln=lambda P,c,r=.0011:m.tube([V3(X,z(X,Y)+.0009,Y) for X,Y in P],r,4,hexc(c),ao=0,angle=180)
    ln([(-w*.45,-h*.45),(w*.45,-h*.45),(w*.45,h*.45),(-w*.45,h*.45),(-w*.45,-h*.45)],frame,.0010)
    for k,X,Y in marks:
        if k=='m':ln([(X-.010,Y+.006),(X,Y-.009),(X+.010,Y+.006)],0x6a4a34,.0014)
        if k=='t':ball(m,.0045,hexc(0x4a7a3a),M=TR(X,z(X,Y)+.001,Y)@Matrix.Diagonal((1,.4,1.2,1)),seg=7,rows=4,ao=0)
        if k=='h':ln([(X-.006,Y+.005),(X-.006,Y-.002),(X,Y-.008),(X+.006,Y-.002),(X+.006,Y+.005),(X-.006,Y+.005)],0x8a3a2a,.0012)
    if x:
        X,Y=x;ln([(X-.009,Y-.009),(X+.009,Y+.009)],0xd82a2a,.0022);ln([(X+.009,Y-.009),(X-.009,Y+.009)],0xd82a2a,.0022);P=spline([(-w*.36,h*.34),(-w*.1,h*.20),(w*.02,h*.02),(X-.012,Y+.012)],5)
        for i in range(0,len(P)-1,2):ln([(P[i].x,P[i].y),(P[i+1].x,P[i+1].y)],0x5a2a1a,.0014)
def x_map_choir():
    m=Model('x_map_choir');mapsheet(m,.180,.150,[],[],[('h',-.05,-.03)],(.045,.028),col=0xd8d0c0,frame=0x4a4450)
    for X,Y in((-.05,.02),(-.02,-.04),(.01,-.03),(.04,-.04),(-.03,.045),(.0,.04)):m.tube([(X,.004,Y-.008),(X,.004,Y+.008)],.0011,4,hexc(0x3a3444),ao=0);m.tube([(X-.004,.004,Y-.003),(X+.004,.004,Y-.003)],.0011,4,hexc(0x3a3444),ao=0)
    return m.finish(reach=.02)
def b_humchart():
    m=Model('b_humchart');paper(m,.190,.140,TR(0,.001,0),0xe4ddf0,0,curl=.008)
    for k,(c,a) in enumerate(((0x5a3ab0,.018),(0x2a7ab0,.011),(0xb03a6a,.007))):m.tube([V3(X,.0035+.008*((2*X/.19)**2*.6),-.030+.032*k+a*math.sin(X*(60+40*k))*math.exp(-(X*9)**2*(.3*k))) for X in[lerp(-.080,.080,i/60) for i in range(61)]],.0012,4,hexc(c),ao=0,angle=180)
    m.tube([(-.082,.006,-.052),(-.082,.006,.054),(.082,.006,.054)],.0011,4,hexc(0x3a3444),ao=0,angle=180);return m.finish(reach=.02)
def letter(m,a,b,wax,mark=None,open_=False,cord_=None,w=.150,h=.100):
    if open_:paper(m,w*.86,h*1.25,TR(-.012,.007,-.012)@RY(-.12),0xfaf2de,6,curl=.007,seed=len(m.name))
    M=TR(0,.0,0) if not open_ else TR(.026,.0,.022)@RY(.16);m.box((w,.007,h),lambda co,n,t:lerp(C(a),C(b),.5+.5*n.y),.0018,M=M@TR(0,.0035,0));e=.0076
    for P in([(-w/2,-h/2),(0,h*.06),(w/2,-h/2)],[(-w/2,h/2),(-w*.09,-h*.02)],[(w/2,h/2),(w*.09,-h*.02)]):m.tube([M@V3(x*.985,e,z*.97) for x,z in P],.0011,4,hexc(lerp_hex(b,.70)),ao=0,angle=180)
    if wax is not None:
        m.lathe([(.0165,0),(.0175,.0022),(.0135,.0042),(.0115,.0030),(0,.0030)],16,lambda co,n,t:C(wax)*(.80+.34*n.y),M=M@TR(0,e-.0006,h*.06),deform=lambda v,q:v*(1+.07*math.sin(q*5)),angle=40)
        if mark:mark(M@TR(0,e+.0026,h*.06)@RX(-math.pi/2))
    if cord_:
        m.tube([M@V3(0,.0035+.0050*math.cos(q),(h/2+.001)*math.sin(q)) for q in[TAU*j/24 for j in range(25)]],.0018,5,hexc(cord_),angle=60);m.tube([M@V3((w/2+.001)*math.sin(q),.0035+.0050*math.cos(q),h*.06) for q in[TAU*j/24 for j in range(25)]],.0018,5,hexc(cord_),angle=60)
def x_amaletter(): m=Model('x_amaletter');letter(m,0xb8a884,0xf0e4c4,0x2f8a6a,open_=True);return m.finish(reach=.03)
def x_sagaletter(): m=Model('x_sagaletter');letter(m,0xa89ab0,0xe8dcf0,0x6a3ab0,lambda M:plate(m,starpts(.008,5,.45),0,.0012,hexc(0xb88af0),M=M,bevel=.0002),cord_=0x8a6ad0);return m.finish(reach=.03)
def x_spellbook():
    m=Model('x_spellbook');book(m,(.170,.050,.220),0x3a2a4a,0x7a5a9a,corners=0xc8a04a,clasp=0xc8a04a,emb=lambda M:(m.tube([M@V3(.040*math.sin(q),.040*math.cos(q),.0012) for q in[TAU*j/28 for j in range(29)]],.0024,5,hexc(0xe0b850),angle=60,ao=0),plate(m,starpts(.030,4,.30),0,.0022,hexc(0xa8f0e0),M=M,bevel=.0004)),worn=1);return m.finish(reach=.04)
def b_ellbook():
    m=Model('b_ellbook');book(m,(.120,.024,.160),0x8a4a5a,0xd89aa0,ribbon=0xf0d060,bands=0,emb=lambda M:(plate(m,heartpts(.022),0,.0016,hexc(0xfff0d8),M=M@TR(0,.012,0),bevel=.0003),[boxm(m,(w,.0022,.0006),M@TR(0,y,.0004),0xfff0d8,0,ao=0) for w,y in((.050,-.024),(.036,-.032))]));return m.finish(reach=.03)
def x_die():
    m=Model('x_die');m.lathe([(0,0),(.034,.0),(.036,.003),(.036,.050),(.030,.056),(.024,.060),(.024,.078),(.027,.084),(.0,.085)],20,mt(IR),angle=35);M=TR(.066,.034,.018)@RY(.45)@RX(1.15);m.lathe([(0,-.046),(.026,-.046),(.030,-.030),(.030,.0),(.028,.003),(.022,.003),(.021,.0015),(0,.0015)],18,mt(IR),M=M,angle=35);plate(m,starpts(.014,5,.5),0,.0022,hexc(0xe8b83a),M=M@TR(0,.0015,0)@RX(-math.pi/2),bevel=.0004);coin(m,TR(-.054,0,.030),.020,0xc07a12,0xffe07a,.004);coin(m,TR(-.042,.0,.056),.020,0xc07a12,0xffe07a,.004);return m.finish(reach=.04)
def x_heartseed():
    m=Model('x_heartseed');pr=fold([(0,.0),(.020,.004),(.042,.034),(.040,.066),(.022,.092),(0,.104)],4);m.lathe(pr,28,lambda co,n,t:C(0xffd23a) if abs(math.sin(math.atan2(co.x,co.z)*2.5+co.y*26))<.13 else lerp(C(0x5a3418),C(0xb0743a),.45+.45*n.y+.3*noise(co,40)),deform=lambda v,a:v*(1+.05*math.sin(a*5+v.y*52)),angle=60)
    m.tube(spline([(0,.100,0),(.006,.122,0),(-.004,.144,.006)],5),.0040,7,hexc(0x6ab04a),angle=60);leafy(m,TR(-.004,.140,.006)@RY(1.0)@RX(-.5),.044,.014);leafy(m,TR(-.004,.140,.006)@RY(-1.9)@RX(-.4),.038,.013)
    for a in(.4,2.4,4.5):m.tube(spline([(.012*math.sin(a),.010,.012*math.cos(a)),(.034*math.sin(a),.004,.034*math.cos(a)),(.058*math.sin(a+.3),.003,.058*math.cos(a+.3))],4),lambda u:.0040*(1-u*.8),6,hexc(0xd8b07a),angle=60)
    return m.finish(reach=.04)
def x_livingember():
    m=Model('x_livingember');rnd=random.Random(4);pr=[(0,.0),(.044,.0),(.054,.010),(.052,.022),(.040,.026),(.030,.020),(0,.018)];m.lathe(pr,9,lambda co,n,t:lerp(C(0x2a2228),C(0x6a5a5c),.5+.5*n.y),deform=lambda v,a:v*(1+.08*math.sin(a*4)),angle=20)
    def fl(h,r,a0,cols,ph):
        R=[]
        for i in range(11):
            u=i/10;q=r*(math.sin(math.pi*min(1,.16+u*.84))**.8);sw=.012*math.sin(u*5+ph)*u;R.append([V3(sw+q*math.sin(TAU*j/9)*(1+.16*math.sin(j*2+u*6)),.016+h*u,q*math.cos(TAU*j/9)+.006*math.cos(u*4+ph)*u) for j in range(9)])
        m.loft(R,lambda co,n,t:lerp(C(cols[0]),C(cols[1]),sstep(.0,h,co.y)),angle=50,ao=0)
    fl(.135,.036,0,(0xffb82a,0xe8401a),0)
    for x,z,h,p in((.026,.018,.080,1),(-.026,.014,.074,3),(.004,-.030,.090,5)):
        R=[]
        for i in range(9):u=i/8;q=.016*(math.sin(math.pi*min(1,.18+u*.82))**.8);R.append([V3(x*(1-.3*u)+.008*math.sin(u*5+p)*u+q*math.sin(TAU*j/8),.018+h*u,z*(1-.3*u)+q*math.cos(TAU*j/8)) for j in range(8)])
        m.loft(R,lambda co,n,t,h=h:lerp(C(0xffd84a),C(0xf0601e),sstep(.02,h,co.y)),angle=50,ao=0)
    for a,y in((.6,.16),(2.6,.14),(4.8,.17)):ball(m,.0038,hexc(0xffd040),M=TR(.026*math.sin(a),y,.026*math.cos(a)),seg=7,rows=4,ao=0)
    return m.finish(reach=.03,strength=.35)
def x_hydrachain():
    m=Model('x_hydrachain')
    for i in range(12):
        q=TAU*i/12;x,z=.066*math.sin(q),.056*math.cos(q);M=TR(x,.011,z)@RY(q+math.pi/2)@(RX(math.pi/2) if i%2 else Matrix());m.tube([M@V3(.0072*math.sin(a),0,.0135*math.cos(a)) for a in[TAU*j/14 for j in range(15)]],.0044,7,mt((0x2a4a4a,0x8ab8b0)),angle=60)
    for a in(-.6,0,.6):curved(m,[(.066*math.sin(a)*.6,.012,.060),(.062*math.sin(a),.020,.082),(.072*math.sin(a),.026,.102)],lambda u:.0088-.002*u,0x2f6a4a,0x7ac07a,6);ball(m,.0112,lambda co,n,t:lerp(C(0x2f6a4a),C(0x9ad88a),.5+.5*n.y),M=TR(.074*math.sin(a),.029,.108)@Matrix.Diagonal((.9,.8,1.4,1)),seg=10,rows=6);[ball(m,.0022,hexc(0xffd23a),M=TR(.074*math.sin(a)+.006*s,.036,.112),seg=6,rows=4) for s in(-1,1)]
    return m.finish(reach=.03)
# ---------- tools you carry ----------
def x_glider():
    m=Model('x_glider');W_=.52;sp=[0xd84a3a,0xf4e6c4]
    R=[]
    for i in range(17):u=i/16*2-1;x=W_*u;R.append([V3(x,.240-.10*abs(u)**1.6+(.030*math.sin(math.pi*v)*(1-abs(u)**2)),lerp(-.150+.13*abs(u)**1.4,.170-.06*abs(u)+.020*math.cos(u*12),v)) for v in(0,.25,.5,.75,1)]+[V3(x,.234-.10*abs(u)**1.6+(.030*math.sin(math.pi*v)*(1-abs(u)**2)),lerp(-.150+.13*abs(u)**1.4,.170-.06*abs(u)+.020*math.cos(u*12),v)) for v in(1,.75,.5,.25,0)])
    m.loft(R,lambda co,n,t:C(sp[int((co.x+W_)/(W_*2)*8.0001)%2])*(.80+.26*max(0,n.y)),angle=50)
    m.tube([V3(W_*u,.243-.10*abs(u)**1.6,-.150+.13*abs(u)**1.4) for u in[i/12*2-1 for i in range(13)]],.0095,8,mt(WDc),angle=60);m.tube([(0,.262,-.16),(0,.270,0),(0,.244,.20)],.0085,8,mt(WDc),angle=60)
    for s in(-1,1):m.tube([(s*.16,.236,-.06),(s*.10,.012,.02)],.0070,7,mt(WDc),angle=60);m.tube([(s*.30,.200,.01),(s*.10,.012,.02)],.0022,5,hexc(0xe0c890))
    m.tube([(-.13,.012,.02),(.13,.012,.02)],.0100,9,lambda co,n,t:lerp(C(0x5a3420),C(0x9a6440),.5+.5*n.y+.2*math.sin(co.x*220)),angle=60);return m.finish(reach=.06)
def x_crowseed():
    m=Model('x_crowseed');pouch(m,TR(-.014,0,0),.044,0x3a3a4a,0x7a7a92,0xe8c050,1,.46,lace=False);rnd=random.Random(6)
    for i in range(18):a=rnd.random()*1.9-.3;d=.054+.05*rnd.random();ball(m,.0046,lambda co,n,t:lerp(C(0x2a2018),C(0xc89a4a),.5+.5*n.y),M=TR(d*math.sin(a+.6)-.01,.003,d*math.cos(a+.6))@RY(i)@Matrix.Diagonal((1.6,.7,.8,1)),seg=7,rows=4)
    m.lathe([(.022,.062),(.012,.070),(0,.073)],14,hexc(0x9a7a3a),M=TR(-.014,0,0),angle=60);feather(m,TR(-.034,.064,.014)@RY(-.5)@RX(-.8),.075,.012,0x2a2a3a,0x4a4a62,0x8a8a94);return m.finish(reach=.03)
def x_pocketstone():
    m=Model('x_pocketstone');m.lathe([(0,0),(.040,.0),(.044,.006),(.038,.012),(.030,.016)],8,mt((0x4a5060,0x9aa2b8)),angle=20);m.lathe([(.024,.012),(.030,.030),(.022,.088),(.012,.102),(0,.106)],6,mt((0x5a6072,0xb0b8cc)),angle=18)
    m.tube([V3(.0135*math.sin(q),.056+.0135*math.cos(q),.0262) for q in[TAU*j/16 for j in range(17)]],.0022,5,hexc(0x6af0c8),ao=0,angle=60);m.tube([(0,.030,.0275),(0,.040,.0275)],.0022,5,hexc(0x6af0c8),ao=0);m.tube([(0,.072,.0225),(0,.082,.0200)],.0022,5,hexc(0x6af0c8),ao=0)
    ball(m,.0125,lambda co,n,t:lerp(C(0x3ad0a0),C(0xe8fff4),.5+.5*n.y),M=TR(0,.122,0),seg=8,rows=5,ao=0);return m.finish(reach=.04)
def x_stones():
    m=Model('x_stones')
    for i,(x,z,r,c) in enumerate(((-.026,.0,.022,0x8a8e9a),(.018,-.016,.024,0x9a8f82),(.014,.026,.019,0x74788a),(-.012,.034,.015,0xa8a094),(.044,.016,.016,0x868a98),(-.004,.004,.017,0xb0aaa0))):m.lathe([(r*math.sin(math.pi*k/7),-r*.74*math.cos(math.pi*k/7)) for k in range(8)],9,lambda co,n,t,c=c:C(c)*(.68+.42*max(0,n.y)+.10*n.x),deform=lambda v,q,i=i:v*(1+.20*noise(v+V3(i,i*2,0),44)),M=TR(x,r*.74+(.026 if i==5 else 0),z),angle=24)
    return m.finish(reach=.03)
def x_fiddle():
    m=Model('x_fiddle');O=outline_full([(0,-.112),(.046,-.104),(.062,-.076),(.052,-.046),(.034,-.030),(.034,-.012),(.046,.006),(.048,.032),(.030,.054),(0,.060),(-.030,.054),(-.048,.032),(-.046,.006),(-.034,-.012),(-.034,-.030),(-.052,-.046),(-.062,-.076),(-.046,-.104)],3);Wd_=lambda co,n,t:lerp(C(0x8a3a16),C(0xe88a3a),.42+.45*n.y+.14*math.sin(co.x*330))
    m.loft([[V3(x*s,y,-z*s) for x,z in O] for y,s in((.006,.92),(.010,.985),(.028,.985),(.030,1.02),(.034,1.01),(.038,.80),(.0405,.35),(.041,.05))],Wd_,angle=40)
    for s in(-1,1):m.tube(spline([(s*.020,.0405,.018),(s*.024,.0402,.034),(s*.020,.0400,.050)],4),.0017,5,hexc(0x2a1410),ao=0,angle=60)
    m.loft([[V3(x*w,y,z) for x,y in((-1,.036),(1,.036),(.9,.044),(-.9,.044))] for z,w in((.012,.0125),(-.150,.0085))],hexc(0x2a1c1a),angle=30);m.loft([[V3(x,y,z) for x,y in((-.009,.022),(.009,.022),(.008,.040),(-.008,.040))] for z in(-.052,-.156)],Wd_,angle=35);ball(m,.0115,Wd_,M=TR(0,.034,-.186),seg=12,rows=7);m.box((.013,.020,.034),Wd_,.003,M=TR(0,.034,-.168))
    for s,z in((-1,-.160),(1,-.164),(-1,-.174),(1,-.178)):m.tube([(s*.004,.034,z),(s*.022,.035,z)],.0024,6,hexc(0x2a1c1a));ball(m,.0052,hexc(0x2a1c1a),M=TR(s*.024,.035,z)@Matrix.Diagonal((.6,1.2,1,1)),seg=8,rows=5)
    m.box((.030,.012,.0032),hexc(0xe8c88a),.0008,M=TR(0,.046,.026));m.box((.014,.004,.034),hexc(0x2a1c1a),.0012,M=TR(0,.043,.074))
    for i in range(4):x=-.0066+i*.0044;m.tube([(x*.6,.044,-.156),(x,.0525,.026),(x*.8,.0455,.062)],.00055,4,hexc(0xf4f0e4),ao=0)
    M=TR(.088,.006,-.010)@RY(.10);m.tube([M@V3(0,.006+.006*math.sin(math.pi*u),lerp(-.16,.15,u)) for u in[i/8 for i in range(9)]],.0030,6,mt(WDc),angle=60);m.tube([M@V3(0,.001,-.156),M@V3(0,.001,.142)],.0015,5,hexc(0xf4eedc),ao=0);m.box((.007,.010,.020),hexc(0x2a1c1a),.0014,M=M@TR(0,.004,.140));return m.finish(reach=.04)
def x_squibs():
    m=Model('x_squibs')
    for i,(x,z,ry,c) in enumerate(((-.028,.0,.0,0xd83a2a),(0,.004,.06,0x2a6ad0),(.028,.0,-.05,0xe8a820))):
        M=TR(x,.0135,z)@RY(ry);m.lathe([(0,-.056),(.0125,-.056),(.0132,-.052),(.0132,.030),(.0110,.034),(.0,.062)],12,lambda co,n,t,c=c,M=M:(lambda q:C(0xf6ead0) if -.030<q.y<-.018 or q.y>.0335 and t%2 else C(c)*(.72+.40*max(0,n.y)))(M.inverted()@co),M=M@RX(-math.pi/2),angle=35);m.tube([M@V3(*p) for p in spline([(0,0,.056),(.006,.004,.070),(-.004,.002,.084)],4)],.0016,5,hexc(0xe6d2a0),angle=60);m.tube([M@V3(0,-.010,z) for z in(-.10,.05)][::1],.0021,5,mt(WDc),angle=60)
    m.tube([V3(.046*math.cos(q),.0135+.0165*math.sin(q),.022) for q in[TAU*j/20 for j in range(21)]],.0024,6,hexc(0xd8b878),angle=60);return m.finish(reach=.03)
def x_spyglass():
    m=Model('x_spyglass');M=TR(0,.024,-.01)@RY(.25)@RX(-math.pi/2+.0);B_=mt(BR);m.lathe([(0,-.120),(.0225,-.120),(.0240,-.116),(.0240,-.106),(.0215,-.104),(.0205,-.030),(.0220,-.028),(.0220,-.020),(.0175,-.018),(.0165,.040),(.0180,.042),(.0180,.050),(.0140,.052),(.0132,.100),(.0165,.104),(.0165,.114),(.0100,.116),(0,.114)],20,lambda co,n,t:(lambda q:lerp(C(0x4a2418),C(0x9a5a3a),.45+.5*n.y) if -.103<q.y<-.031 else (C(0x9ad0e8) if q.y<-.1195 and math.hypot(q.x,q.z)<.0215 else B_(co,n,t)))(M.inverted()@co),M=M,angle=30);return m.finish(reach=.03)
def x_windreed():
    m=Model('x_windreed')
    for i in range(5):l=.150-.020*i;x=-.030+.015*i;m.lathe([(.0045,-.075),(.0070,-.075),(.0072,-.074),(.0072,-.075+l),(.0055,-.075+l+.002),(0,-.075+l+.002)],10,lambda co,n,t:lerp(C(0x7a8a3a),C(0xd8dc8a),.45+.5*n.y),M=TR(x,.0085,0)@RX(math.pi/2),angle=35);m.lathe([(.0044,-.0752),(0,-.0745)],10,hexc(0x2a2a18),M=TR(x,.0085,0)@RX(math.pi/2),angle=35)
    for z in(-.045,-.010):
        for y in(.0010,.0165):m.box((.078,.0026,.010),hexc(0xb8503a),.0008,M=TR(0,y,z)@RY(.0))
    feather(m,TR(.036,.010,-.008)@RY(.7),.075,.011,0x8ad8d0,0x3a8a92,0xf0e8c8);return m.finish(reach=.03)
def x_throwstick():
    m=Model('x_throwstick');P=spline([(-.24,.014,.10),(-.10,.014,-.02),(.0,.014,-.060),(.11,.014,-.020),(.22,.014,.10)],7)
    m.tube(P,lambda u:.028*(1-.35*abs(2*u-1)**3),12,lambda co,n,t:lerp(C(0x7a4622),C(0xd89a58),.42+.5*n.y+.10*math.sin(co.x*150+co.z*90)),squash=.42,angle=50)
    for u,c in((.13,0xc83a2a),(.18,0xf4e6c4),(.23,0xc83a2a),(.77,0xc83a2a),(.82,0xf4e6c4),(.87,0xc83a2a)):
        i=int(u*(len(P)-1));p=P[i];d=(P[i+1]-P[i-1]).normalized();s=V3(-d.z,0,d.x);m.loft([[p+d*e+(s*math.cos(q)*.0290*(1-.35*abs(2*u-1)**3)*1.0+V3(0,1,0)*math.sin(q)*.0128) for q in[TAU*j/14 for j in range(14)]] for e in(-.0055,.0055)],hexc(c),angle=60)
    return m.finish(reach=.04)
def x_flint():
    m=Model('x_flint');m.lathe([(.030*math.sin(math.pi*k/6),-.020*math.cos(math.pi*k/6)) for k in range(7)],8,lambda co,n,t:lerp(C(0x2a2e3a),C(0x9098a8),.45+.6*n.y+.2*n.x),deform=lambda v,q:v*(1+.28*noise(v,36)),M=TR(-.030,.019,.006),angle=14);P=[V3(.012+.032*math.sin(q)*.6+.020,.008,.034*math.cos(q)) for q in[lerp(-2.6,2.6,j/18) for j in range(19)]];m.tube(P,lambda u:.0058-.002*abs(2*u-1),8,mt(IR),angle=50)
    for p,r in(((-.004,.034,.020),.012),((.012,.046,.006),.008),((-.016,.050,.004),.007),((.002,.060,.020),.006)):plate(m,starpts(r,4,.28),-.0008,.0008,hexc(0xffc83a),M=TR(*p)@RX(-.4),bevel=.0002,ao=0)
    return m.finish(reach=.03)
def x_barrel():
    m=Model('x_barrel');pr=[(.190,.0),(.200,.004),(.232,.160),(.244,.300),(.232,.440),(.200,.596),(.190,.600),(.184,.580),(.0,.578)];n=32;m.lathe([(0,.0)]+pr,n,lambda co,nn,t:(lerp(C(0x7a4a28),C(0xc08a52),.42+.42*nn.y+.10*math.sin((t//2)*2.3))*(1 if t%2==0 or t%4>1 else .86)) if math.hypot(co.x,co.z)>.182 else lerp(C(0x8a5a32),C(0xc89560),.5+.5*math.sin(co.x*70)),angle=50)
    for y in(.040,.150,.450,.545):r=rad_at(pr,y);m.lathe([(r,y-.004),(rad_at(pr,y)+.007,y-.003),(rad_at(pr,y+.034)+.007,y+.033),(rad_at(pr,y+.034),y+.036)],n,mt(IR),angle=40,caps=False)
    m.lathe([(0,0),(.022,.0),(.020,.010),(0,.011)],12,mt(WDc),M=TR(0,.300,.243)@RX(math.pi/2),angle=40);return m.finish(reach=.10)
def x_stick(): m=Model('x_stick');curved(m,[(-.29,.018,.02),(-.12,.020,-.012),(.06,.018,.010),(.27,.022,-.014)],lambda u:.0155-.006*u+.0018*math.sin(u*30),0x5a3a22,0xa8784a,7);curved(m,[(.04,.020,.008),(.09,.030,.050),(.13,.034,.085)],lambda u:.0080*(1-.5*u),0x6a4628,0xb08452);leafy(m,TR(.125,.034,.082)@RY(.6),.05,.014);ball(m,.0130,hexc(0xe0b880),M=TR(-.292,.018,.02)@Matrix.Diagonal((.35,1,1,1)),seg=12,rows=6);return m.finish(reach=.04)
def x_picto():
    m=Model('x_picto');m.box((.150,.104,.084),lambda co,n,t:lerp(C(0x6a3f22),C(0xb87a46),.45+.42*n.y+.12*math.sin(co.y*260)),.004,M=TR(0,.054,0));B_=mt(BR)
    for x in(-.072,.072):
        for y in(.006,.102):m.box((.014,.014,.090),B_,.0016,M=TR(x,y,0))
    M=TR(-.010,.056,.042)@RX(math.pi/2);m.lathe([(.036,-.002),(.038,.004),(.034,.010),(.033,.026),(.036,.030),(.034,.034),(.026,.034),(.024,.020),(0,.018)],24,lambda co,n,t:C(0x1f3a5a) if (M.inverted()@co).y<.0195 and math.hypot((M.inverted()@co).x,(M.inverted()@co).z)<.0245 and (M.inverted()@co).y>.017 else B_(co,n,t),M=M,angle=30);ball(m,.0055,hexc(0xffffff),M=TR(-.018,.064,.061)@Matrix.Diagonal((1.2,.8,.2,1)),seg=8,rows=5,ao=0)
    m.box((.034,.020,.034),B_,.002,M=TR(.044,.118,0));m.box((.022,.010,.002),hexc(0xbfe8f4),0,M=TR(.044,.118,.0182));m.lathe([(0,0),(.009,0),(.009,.010),(0,.011)],12,hexc(0xb83a2a),M=TR(-.044,.106,0),angle=35);m.tube(spline([(-.076,.090,0),(-.100,.120,0),(-.05,.170,0),(.05,.172,0),(.100,.122,0),(.076,.090,0)],6),.0036,7,hexc(0x5a3420),angle=60);return m.finish(reach=.05)
def x_whistle():
    m=Model('x_whistle');B_=mt(SV);m.lathe([(.0,-.014),(.020,-.014),(.022,-.011),(.022,.011),(.020,.014),(0,.014)],20,B_,M=TR(-.010,.024,0)@RX(math.pi/2),angle=35);m.box((.056,.014,.024),B_,.002,M=TR(.024,.038,0));m.box((.010,.0040,.018),hexc(0x2a2e38),0,M=TR(.004,.0450,0));m.tube([V3(-.036+.0075*math.sin(q),.030+.0075*math.cos(q),0) for q in[TAU*j/12 for j in range(13)]],.0020,6,B_,angle=60);m.tube(spline([(-.040,.026,0),(-.058,.008,.020),(-.040,.003,.050),(.010,.003,.058),(.052,.003,.040)],6),.0030,6,hexc(0xb83a2a),angle=60);return m.finish(reach=.03)
def x_vinehook():
    m=Model('x_vinehook');V_=lambda co,n,t:lerp(C(0x3f6a2c),C(0x9ac05a),.45+.5*n.y+.12*math.sin(co.x*160+co.z*120))
    for i in range(4):m.tube([V3((.072+.004*(i%2))*math.sin(q)-.02,.010+.013*(i//2)+.003*math.sin(q*3+i),(.060+.004*(i%2))*math.cos(q)) for q in[TAU*j/26 for j in range(27)]],.0072,7,V_,angle=60)
    m.tube(spline([(.030,.030,.040),(.070,.034,.050),(.110,.026,.020)],6),.0066,7,V_,angle=60);M=TR(.118,.026,.012)@RY(.55)
    for a in(-1,0,1):m.tube([M@p for p in spline([(0,0,0),(.026,.0,.0),(.052,.0,.020*a),(.056,.0,.046*a+(.0 if a else 0)),(.034,.004,.060*a if a else .0)],5)] if a else [M@V3(0,0,0),M@V3(.03,0,0),M@V3(.062,.010,0),M@V3(.060,.034,0),M@V3(.040,.046,0)],lambda u:.0072*(1-.72*u),7,mt(IR),angle=60)
    m.lathe([(.009,-.010),(.0125,-.008),(.0125,.010),(.009,.012)],12,mt(BR),M=M@RZ(-math.pi/2),angle=35);leafy(m,TR(-.08,.030,.02)@RY(-.9),.046,.013);leafy(m,TR(.02,.034,-.052)@RY(2.4),.042,.012);return m.finish(reach=.04)
def bedroll():
    m=Model('bedroll');k=20;L=.44;P=[]
    for i in range(int(k*2.6)+1):q=i/k*TAU;r=.030+.058*(i/(k*2.6));P.append((r*math.sin(q),.092-r*math.cos(q)))
    m.loft([[V3(z,y+(p-.092)*0+((p-.092)*e+.092-p if 0 else 0),0) for z,y,p in()] or [V3(s*L/2,.092+(p[1]-.092)*e,p[0]*e) for e,s in((1,-1),(1,1),(1.16,1),(1.16,-1))] for p in P],lambda co,n,t:(C(0x9a3a2e) if int((co.x+.22)/.044)%3==0 else C(0xd8b47a))*(.72+.36*max(0,n.y)) if t in(0,2) else C(0xf0dcb0)*(.8+.2*n.y),angle=50,ao=.8)
    for x in(-.12,.12):m.tube([V3(x,.092+.102*math.cos(q),.102*math.sin(q)) for q in[TAU*j/26 for j in range(27)]],.0092,7,hexc(0x5a3420),squash=2.0,angle=60);boxm(m,(.030,.028,.010),TR(x,.120,.098)@RX(-.3),0xd8a848,.003)
    m.tube(spline([(-.12,.192,.0),(-.06,.236,.01),(.06,.236,.01),(.12,.192,.0)],6),.0090,8,hexc(0x6a4226),angle=60);return m.finish(reach=.08)
def f_waterskin():
    m=Model('f_waterskin');n=20;R=[]
    for y,w,d in((.004,.026,.014),(.014,.060,.030),(.046,.078,.040),(.086,.070,.036),(.118,.044,.026),(.136,.022,.018),(.146,.017,.016)):R.append([V3(w*math.sin(TAU*j/n)+.10*max(0,y-.10),y,d*math.cos(TAU*j/n)) for j in range(n)])
    m.loft(R,lambda co,nn,t:lerp(C(0x7a4a28),C(0xc88a50),.42+.42*nn.y+.22*nn.z+.12*noise(co,30)),angle=60);M=TR(.0046,.140,0)@RZ(-.10);m.lathe([(.017,.0),(.021,.002),(.021,.010),(.016,.012),(.014,.022),(.017,.026),(0,.027)],14,mt(BR),M=M,angle=35)
    m.tube([V3(.0795*math.sin(q),.046+.044*math.cos(q),.0) if 0 else V3(.079*math.sin(q)*(1 if abs(math.sin(q))>.0 else 1),.050+.050*math.cos(q),.0) for q in[lerp(1.1,5.2,j/20) for j in range(21)]],.0042,6,hexc(0xe0c08a),angle=60);m.tube(spline([(.022,.138,0),(.070,.170,.012),(.104,.110,.030),(.088,.040,.030),(.066,.022,.012)],6),.0052,7,hexc(0x5a3420),angle=60)
    plate(m,[(0,.022),(.013,.0),(.0,-.013),(-.013,.0)],0,.002,hexc(0x4a9ad8),M=TR(0,.056,.0395)@RX(-.12),bevel=.0005);return m.finish(reach=.04)
def lampbody(name,k):
    m=Model(name);I=mt((0x3a3c48,0x8a8e9e)) if k<3 else mt((0x6a5a2a,0xf0cc6a));m.lathe([(0,0),(.052,.0),(.056,.005),(.050,.013),(.030,.020),(.024,.030),(.034,.044),(.044,.050),(.044,.056),(0,.056)],20,I,angle=35);G_={0:(0x5a6a74,0xaab8c0),1:(0xd8902a,0xffe08a),2:(0xf0a82a,0xfff2a8),3:(0xffc83a,0xffffe0)}[k]
    m.lathe(fold([(.034,.056),(.043,.080),(.040,.110),(.028,.128)],4),18,lambda co,n,t:lerp(C(G_[0]),C(G_[1]),sstep(.045,.0,abs(co.y-.086))*.9+.15*n.y) if not .5<math.atan2(co.x,co.z)<.85 else lerp(C(G_[1]),C(0xffffff),.7),angle=60,caps=False)
    m.lathe([(.030,.126),(.046,.128),(.040,.142),(.018,.156),(.010,.166),(0,.168)],18,I,angle=35)
    for i in range(4 if k<2 else 6):a=TAU*i/(4 if k<2 else 6)+.4;m.tube([V3(q*math.sin(a),y,q*math.cos(a)) for q,y in((.045,.054),(.0475,.084),(.045,.110),(.044,.130))],.0030,6,I,angle=60)
    m.tube([V3(.052*math.sin(q),.118+.074*math.cos(q),0) for q in[lerp(-1.75,1.75,j/16) for j in range(17)]],.0036,7,I,angle=60);m.tube([(-.016,.192,0),(.016,.192,0)],.0072,9,mt(WDc),angle=60)
    if k==3:
        for a in(-.7,0,.7):plate(m,starpts(.012,4,.3),-.001,.001,hexc(0xfff6c0),M=TR(.070*math.sin(a*1.6),.150+.02*math.cos(a*3),.045),bevel=.0002,ao=0)
    return m.finish(reach=.04,strength=.5)
def wicklamp(): return lampbody('wicklamp',0)
def wicklamp_lit(): return lampbody('wicklamp_lit',1)
def wicklamp_lit2(): return lampbody('wicklamp_lit2',2)
def wicklamp_lit3(): return lampbody('wicklamp_lit3',3)
# ---------- arrows ----------
def arrows(name,head,fl,sh=(0xb88a50,0xf0d09a),n=5,L=.62):
    m=Model(name)
    for i in range(n):
        a=(i-(n-1)/2)*.055;x=(i-(n-1)/2)*.020;M=TR(x,.012+.013*(i%2),0)@RY(a);z0,z1=-L/2,L/2;m.tube([M@V3(0,0,z0),M@V3(0,0,z1-.03)],.0050,7,lambda co,nn,t:lerp(C(sh[0]),C(sh[1]),.45+.5*nn.y),angle=60);m.loft([[M@V3(p,q,z) for p,q in((w,0),(0,h),(-w,0),(0,-h))] for w,h,z in((.0055,.0045,z1-.040),(.0170,.0040,z1-.034),(.0100,.0050,z1-.010),(.0004,.0004,z1+.018))],mt(head,.5),angle=15)
        for r in(0,TAU/3,-TAU/3):m.loft([[M@RZ(r)@V3(s*.0008,h_,z) for s,h_ in((-1,.004),(-1,.004+w),(1,.004+w),(1,.004))] for z,w in((z0+.012,.010),(z0+.020,.0155),(z0+.080,.0125),(z0+.104,.0004))],lambda co,nn,t:C(fl[0] if (co.z+L)%.030>.010 or len(fl)<2 else fl[1])*(1.0 if t in(0,2) else .8),angle=30,ao=.4)
        m.tube([M@V3(0,0,z0-.004),M@V3(0,0,z0+.010)],.0064,7,hexc(fl[-1]),angle=60)
    for z in(-.05,.10):m.tube([V3((.046+(.0 if z<0 else .012))*math.cos(q),.018+.020*math.sin(q),z) for q in[TAU*j/20 for j in range(21)]],.0030,6,hexc(0x9a4a30),angle=60) if n>3 else None
    return m.finish(reach=.03)
def arrow_iron(): return arrows('arrow_iron',IR,(0xe8e0d0,0xb8a890))
def arrow_steel(): return arrows('arrow_steel',(0x7a8a9e,0xdce8f4),(0x3a6ab8,0xe8f0fa))
def arrow_silver(): return arrows('arrow_silver',(0xa8b4cc,0xffffff),(0xf4f6ff,0x9ab0e0),(0xc8c0b0,0xf4f0e6))
def arrow_crow(): return arrows('arrow_crow',IR,(0x2a2a3a,0x5a5a76),(0x5a4030,0xa87e58))
def arrow_kiln(): return arrows('arrow_kiln',(0x3a2430,0xff8a3a),(0xd8501e,0xffc04a),(0x4a3230,0x9a6a58))
