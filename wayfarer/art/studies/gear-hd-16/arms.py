from parts import *
def dagger():
    m=Model('dagger')
    blade(m,.100,.480,lambda u:.0265-.004*u if u<.62 else .0240*(1-((u-.62)/.38)**1.5)+.0002,lambda u:lerp(.0085,.0060,u)*(1 if u<.75 else max(.04,1-((u-.75)/.25)**2*.95)),full=(.52,.44),st=[0,.04,.1,.2,.3,.4,.46,.52,.62,.7,.78,.85,.91,.96,1])
    guard(m,.066,.090,.016,.0110,.0125,lobe=.0065,n=16)
    for s in(1,-1):
        plate(m,[(-.0125*s,.10),(.0125*s,.10),(.0085*s,.120),(0,.140),(-.0085*s,.120)][::1],s*.0055,s*.0122,flat(1.1),zone=2,inset=.86,bevel=.001)
        stud(m,TR(0,.112,s*.0118)@RX(s*math.pi/2),.0050)
    band(m,.0735,.0190,.010);band(m,-.046,.0190,.010)
    grip(m,-.045,.072,.0155,6)
    m.lathe([(.012,-.052),(.0185,-.056),(.0265,-.068),(.0275,-.078),(.021,-.089),(.010,-.094),(.0085,-.099),(0,-.101)],8,zg(.84,1.16,-.095,-.055),zone=2,bevel=.0011,angle=30)
    for s in(1,-1):stud(m,TR(0,-.0735,s*.0245)@RX(s*math.pi/2),.0085)
    return m.finish(reach=.03)
def spear():
    m=Model('spear')
    shaft(m,-.505,1.16,lambda v:.0172-.0016*v,wob=.0014,n=14,seg=9)
    lf=lambda u:.017+.036*math.sin(math.pi*min(1,(u/.42)**.9*.5)) if u<.42 else .053*(1-((u-.42)/.58)**1.55)+.0002
    blade(m,1.185,1.495,lf,lambda u:lerp(.0125,.0085,u)*(1 if u<.7 else max(.04,1-((u-.7)/.3)**2*.95)),full=None,st=[0,.07,.15,.24,.33,.42,.52,.62,.72,.82,.9,.96,1])
    m.lathe([(.0175,1.085),(.0205,1.09),(.0205,1.10),(.0185,1.105),(.0195,1.15),(.0245,1.165),(.0245,1.178),(.018,1.19),(.0125,1.225),(.004,1.262)],12,zg(.72,1.02,1.09,1.2),zone=0,angle=35)
    for y in(1.115,1.135):band(m,y,.0205,.007,seg=12)
    for s in(1,-1):          # lugs under the head
        m.loft([[V3(s*x,y+h*q.x,d*q.y) for q in ringpts(0,1,1,8,3) for q in[Vector((q.x,q.z))]] for x,y,h,d in((.012,1.168,.010,.009),(.032,1.174,.008,.0075),(.046,1.187,.0065,.006),(.052,1.200,.0015,.0015))],zg(.85,1.15,.0,.05,1),zone=2,angle=35)
        stud(m,TR(0,1.128,s*.0190)@RX(s*math.pi/2),.0042)
    grip(m,-.115,.135,.0168,10,sw=.0012,deep=.0024,sub=4,seg=12,paint=None)
    for y in(-.121,.141):band(m,y,.0198,.010,seg=12)
    # red cord and tassel at the socket, the butt spike
    for y in(1.066,1.074,1.082):m.lathe([(.0185+.0034*math.cos(q),y+.0034*math.sin(q)) for q in[TAU*i/6 for i in range(7)]],12,hexc(0xb4382f),angle=80)
    for a,l in((.5,.085),(.72,.070),(.3,.066)):
        R=[]
        for i in range(6):
            u=i/5;w=.0030+.0055*u-(.004 if i==5 else 0);c=V3(math.sin(a)*(.0205+.012*math.sin(u*2)),1.066-l*u,math.cos(a)*(.0205+.012*math.sin(u*2)));R.append([c+V3(w*q.x,0,w*.6*q.z) for q in ringpts(0,1,1,6)])
        m.loft(R,grad(0x7a1d1d,0xd6503c,.98,1.06),angle=60)
    m.lathe([(.0165,-.475),(.0215,-.482),(.0215,-.500),(.0175,-.506),(.0155,-.525),(.0015,-.560)],10,zg(1.1,.75,-.56,-.48),zone=0,angle=35)
    return m.finish(reach=.04)
def shovel():
    m=Model('shovel')
    shaft(m,-.155,.80,.0180,wob=.002,n=11,seg=10)
    # D grip
    m.tube(spline([(0,-.150,0),(-.030,-.172,0),(-.043,-.200,0),(-.041,-.232,0)],4),.0105,8,woodz(),zone=1,angle=70)
    m.tube(spline([(0,-.150,0),(.030,-.172,0),(.043,-.200,0),(.041,-.232,0)],4),.0105,8,woodz(),zone=1,angle=70)
    m.lathe([(0,-.056),(.0125,-.056),(.0145,-.050),(.0135,0),(.0145,.050),(.0125,.056),(0,.056)],10,woodz(.85,1.25),zone=1,M=TR(0,-.230,0)@RZ(math.pi/2),angle=40)
    for x in(-.050,.050):band(m,0,.0148,.008,zone=0,M=TR(x,-.230,0)@RZ(math.pi/2),seg=10,paint=flat(.8))
    band(m,-.146,.0205,.016,zone=0,paint=flat(.8))
    # dished, pointed blade with rolled treads and a pressed rib
    O=[(.785,.030),(.800,.082),(.815,.089),(.86,.0905),(.91,.0885),(.96,.078),(1.00,.058),(1.028,.032),(1.045,.004)]
    def surf(x,y,w): u=(y-.785)/.26;q=x/max(w,.001);return -.004+.030*u*u+.016*q*q*(w/.09)+.0085*math.exp(-(x/.012)**2)*sstep(.98,.80,y)*-1
    cols=[-1,-.86,-.6,-.34,-.17,0,.17,.34,.6,.86,1];R=[]
    for y,w in O: R.append([V3(c*w,y,surf(c*w,y,w)+.0022) for c in cols]+[V3(c*w,y,surf(c*w,y,w)-.0022) for c in cols[::-1]])
    def st(co,n,t):
        e=1 if t<0 else (.92 if (t%21) in(4,5,14,15) else 1);k=lerp(.78,1.02,sstep(.80,.95,co.y));return e*(k*(1+.10*noise(co,28))+(.26*sstep(.985,1.02,co.y)))
    m.loft(R,st,zone=0,angle=40)
    for s in(1,-1):m.tube([(s*.022,.800,.003),(s*.05,.803,.006),(s*.082,.809,.012)],.0062,7,flat(.92),zone=0,angle=60)
    m.lathe([(.0195,.700),(.0225,.705),(.0225,.722),(.0205,.728),(.0215,.79),(.0185,.835),(.010,.882),(.002,.905)],10,zg(.68,.9,.7,.86),zone=0,angle=38)
    for y in(.713,.76):
        for s in(1,-1):stud(m,TR(0,y,s*.0215)@RX(s*math.pi/2),.0045,paint=flat(1.1))
    return m.finish(reach=.05)
def pick():
    m=Model('pick')
    shaft(m,-.105,.625,lambda v:.0215-.0045*math.sin(math.pi*min(1,v*1.15))+.004*v*v,wob=.0015,n=11,seg=10)
    R=[];n=24
    for i in range(n+1):
        u=i/(n/2)-1;a=abs(u);x=.225*u;y=.592-.105*a**1.9;slope=math.atan2(.105*1.9*a**.9*-math.copysign(1,u),.225)
        if u<0:h,d=lerp(.0265,.0040,a**1.15),lerp(.0185,.0040,a**1.1)       # spike
        else:h,d=lerp(.0265,.0048,a**1.0),lerp(.0185,.0275,sstep(.35,1,a)) # chisel
        R.append([V3(x-math.sin(slope)*q.x*h,y+math.cos(slope)*q.x*h,q.z*d) for q in ringpts(0,1,1,8,2.6)])
    m.loft(R,lambda co,nn,t:lerp(.82,1.0,sstep(0,.12,abs(co.x)))*(1+.09*noise(co,30))+.34*sstep(.175,.215,abs(co.x)),zone=0,angle=36)
    m.box((.060,.070,.052),zg(.78,1.02,.55,.62),zone=0,bevel=.0075,segs=2,M=TR(0,.588,0),angle=30)
    for s in(1,-1):
        m.box((.036,.046,.006),flat(.66),zone=0,bevel=.0015,M=TR(0,.588,s*.0265));stud(m,TR(0,.588,s*.0285)@RX(s*math.pi/2),.0085)
    m.box((.030,.016,.010),flat(1.25),zone=0,bevel=.002,M=TR(0,.628,0));m.box((.034,.012,.030),flat(1.12),zone=1,bevel=.003,M=TR(0,.627,0))
    for y in(.525,.505):band(m,y,.0212,.012,zone=0,paint=flat(.72),seg=12)
    grip(m,-.075,.075,.0190,7,sw=.0010,deep=.0022,sub=4,seg=12);m.lathe([(.020,-.085),(.0265,-.095),(.0270,-.106),(.021,-.115),(0,-.117)],12,woodz(),zone=1,angle=40)
    return m.finish(reach=.04)
def axehead(m,E,zone=0,shine=1,thick=.021,z_edge=.0012,back=.03):
    """E: rows of (y at eye, y at edge, x at edge); lofted eye -> edge with a ground bevel."""
    n=len(E);cs=[(0,1.0),(.25,.80),(.60,.52),(.80,.40),(1,None)]
    R=[]
    for f,k in cs:
        top=[];
        for y0,y1,x1 in E:
            x=lerp(back,x1,f);y=lerp(y0,y1,f**1.25);top.append((x,y,thick*k if k else z_edge))
        R.append([V3(x,y,z) for x,y,z in top]+[V3(x,y,-z) for x,y,z in top[::-1]])
    def hd(co,nn,t):
        e=max((co.x-lerp(back,min(q[2] for q in E),.0))/(max(q[2] for q in E)-back),0);return shine*(lerp(.80,1.0,sstep(0,.6,e))*(1+.08*noise(co,30)))
    tagx=lambda co,nn,t:hd(co,nn,t) if t//1000<3 else 1.30*shine
    m.loft(R,tagx,zone=zone,angle=16,ringtag=True)
def axe():
    m=Model('axe');shaft(m,-.105,.665,lambda v:.0195+.0035*math.cos(v*5)-.001*v,wob=.001,n=12,seg=10)
    E=[(.590,.735,.150),(.588,.722,.198),(.575,.660,.232),(.558,.590,.246),(.538,.520,.240),(.518,.452,.216),(.500,.385,.170),(.490,.350,.128)]
    axehead(m,E,back=.012,thick=.0225)
    m.box((.058,.132,.056),zg(.72,.98,.48,.62),zone=0,bevel=.009,segs=2,M=TR(-.004,.543,0),angle=30)
    plate(m,[(-.028,.500),(-.030,.590),(-.066,.575),(-.074,.545),(-.066,.512)],-.0155,.0155,flat(.86),zone=0,bevel=.004,segs=2)     # poll
    for s in(1,-1):
        for y in(.500,.586):stud(m,TR(-.004,y,s*.0275)@RX(s*math.pi/2),.0062,zone=2,paint=flat(1.1))
        plate(m,[(-.017,.543),(-.004,.563),(.009,.543),(-.004,.523)],s*.026,s*.0315,flat(1.05),zone=2,bevel=.0012)
        m.tube(spline([(.040,.572,s*.0185),(.090,.592,s*.0150),(.140,.616,s*.0122)],4),.0030,5,flat(1.05),zone=2,angle=60)      # inlaid lines
        m.tube(spline([(.040,.512,s*.0185),(.090,.490,s*.0150),(.134,.452,s*.0122)],4),.0030,5,flat(1.05),zone=2,angle=60)
    for y in(.462,.627):band(m,y,.0225,.016,seg=14)
    m.lathe([(.019,.63),(.0245,.640),(.0225,.662),(.010,.676),(0,.679)],10,flat(1.0),zone=2,angle=35)
    grip(m,-.070,.075,.0185,7,sw=.002,sub=4);band(m,.081,.0215,.010,seg=14);band(m,-.077,.0215,.010,seg=14)
    m.lathe([(.017,-.083),(.0255,-.090),(.0275,-.101),(.0215,-.113),(0,-.117)],10,flat(1.0),zone=2,angle=35)
    # wrist thong
    m.tube(spline([(0,-.100,.024),(.022,-.125,.028),(.018,-.160,.018),(-.004,-.168,.010),(-.018,-.140,.018),(0,-.100,.024)],4),.0028,5,flat(.8),zone=1,angle=70)
    return m.finish(reach=.035)
def mace():
    m=Model('mace');shaft(m,-.09,.44,lambda v:.0180+.003*v,wob=0,n=8,seg=10,paint=woodz())
    m.lathe([(.020,.405),(.0275,.412),(.0275,.424),(.0225,.430),(.0255,.442),(.044,.460),(.054,.490),(.056,.520),(.054,.550),(.044,.580),(.026,.600),(.020,.612),(.0245,.620),(.0205,.634),(.006,.650),(0,.652)],14,zg(.70,.95,.42,.6),zone=0,angle=35)
    for k in range(7):             # seven flanges, ground to a face
        M=RY(TAU*k/7);P=[(.040,.448),(.074,.470),(.100,.500),(.1065,.522),(.100,.544),(.074,.574),(.040,.594)]
        A=[V3(x,y,.0088*(1 if i in(0,6) else .9)) for i,(x,y) in enumerate(P)];C=V3(.060,.521,0)
        rings=[[V3(p.x,p.y,-.0085) for p in A],[V3(p.x,p.y,.0085) for p in A]]
        m.loft(rings,lambda co,nn,t:lerp(.88,1.0,sstep(.45,.58,co.y))+.32*sstep(.086,.100,math.hypot(co.x,co.z)),zone=0,bevel=.0042,segs=1,M=M,angle=25)
        stud(m,M@TR(.072,.521,.0085)@RX(math.pi/2),.0062,zone=2,paint=flat(1.1),seg=7);stud(m,M@TR(.072,.521,-.0085)@RX(-math.pi/2),.0062,zone=2,paint=flat(1.1),seg=7)
    for y in(.395,.375):band(m,y,.0230,.012,seg=14)
    grip(m,-.066,.075,.0178,7,sw=.002,sub=4);band(m,.082,.0212,.011,seg=14);band(m,-.073,.0212,.011,seg=14)
    m.lathe([(.016,-.079),(.0265,-.088),(.0295,-.100),(.0235,-.113),(.011,-.120),(0,-.121)],8,flat(1.05),zone=2,bevel=.001,angle=30)
    return m.finish(reach=.035)
def hammer():
    m=Model('hammer');shaft(m,-.125,.80,lambda v:.0215+.003*v,wob=.001,n=12,seg=10)
    m.box((.196,.128,.128),zg(.72,.96,.78,.9),zone=0,bevel=.014,segs=2,M=TR(0,.842,0),angle=30)
    for s in(1,-1):
        P=[[V3(s*x,.842+q.x*h,q.z*d) for q in ringpts(0,1,1,16,5)] for x,h,d in((.090,.060,.060),(.104,.056,.056),(.112,.074,.074),(.160,.081,.081),(.172,.078,.078),(.181,.066,.066))]
        m.loft(P,lambda co,nn,t:lerp(.86,1.06,sstep(.79,.9,co.y))*(1.18 if abs(co.x)>.165 else 1),zone=0,angle=28)
        m.loft([[V3(s*x,.842+q.x*h,q.z*h) for q in ringpts(0,1,1,16,5)] for x,h in((.097,.066),(.100,.071),(.108,.071),(.111,.066))],flat(1.05),zone=2,angle=30)
        m.loft([[V3(s*x,.842+q.x*h,q.z*h) for q in ringpts(0,1,1,16,5)] for x,h in((.176,.044),(.1865,.040))],flat(.82),zone=0,angle=28)
        # shield plates on the flat sides, with a rivet at each corner
        plate(m,[(-.058,-.034),(.058,-.034),(.058,.034),(-.058,.034)],0,.0075,flat(.72),zone=0,bevel=.003,M=TR(0,.842,s*.062) if s>0 else TR(0,.842,-.062)@RY(math.pi))
        M=TR(0,.842,s*.070)@(Matrix() if s>0 else RY(math.pi))
        plate(m,[(0,-.027),(.027,0),(0,.027),(-.027,0)],0,.0065,flat(1.08),zone=2,bevel=.0022,M=M)
        plate(m,[(0,-.0135),(.0135,0),(0,.0135),(-.0135,0)],.004,.0110,flat(1.2),zone=0,bevel=.0022,M=M)
        for x in(-.046,.046):
            for y in(-.023,.023):stud(m,M@TR(x,y,-.002)@RX(math.pi/2),.0052,zone=2)
    m.lathe([(.026,.690),(.034,.698),(.034,.712),(.028,.720),(.030,.748),(.040,.765),(.046,.785)],14,zg(.72,.92,.69,.78),zone=0,angle=35)
    for y in(.733,):band(m,y,.031,.012,seg=14)
    m.lathe([(.034,.900),(.036,.912),(.028,.922),(.020,.926),(.014,.938),(0,.941)],12,flat(1.04),zone=2,angle=35)
    grip(m,-.090,.110,.0205,8,sw=.0018,deep=.0026,sub=4);grip(m,.270,.440,.0205,7,sw=.0012,deep=.0026,sub=4)
    for y in(.117,-.097,.262,.448):band(m,y,.0240,.012,seg=14)
    m.lathe([(.019,-.104),(.030,-.114),(.034,-.129),(.028,-.145),(.012,-.155),(0,-.156)],8,flat(1.0),zone=2,bevel=.0012,angle=30)
    return m.finish(reach=.05)
def bow():
    m=Model('bow');R0=.62;pt=lambda b:(R0-math.cos(b)*R0,math.sin(b)*R0)
    n=36;R=[]
    for i in range(n+1):          # recurved, laminated limbs: tips and nocks stay where the string is drawn
        u=i/(n/2)-1;a=abs(u);b=.75*u;y,z=pt(b);y+=-.020*math.sin(math.pi*a)**2*1.0;w=lerp(.0225,.0095,a**.9) if a>.2 else lerp(.0150,.0212,a/.2);h=lerp(.0155,.0070,a) if a>.2 else lerp(.0190,.0142,a/.2)
        s=math.atan2(math.sin(b),math.cos(b));R.append([V3(w*q.x,y+math.cos(s)*h*q.z,z-math.sin(s)*h*q.z*1.0) for q in ringpts(0,1,1,10,2.8)])
    m.loft(R,lambda co,nn,t:lerp(.80,1.22,.5+.5*math.sin(co.x*420))*lerp(1.0,.86,sstep(.1,.4,abs(co.z))) if nn.y<.3 else 1.28,zone=1,angle=45)
    for s in(1,-1):
        y,z=pt(.75*s)                       # curled metal tips with a nock
        m.tube(spline([(0,y-.026,z-s*.030),(0,y-.004,z-s*.004),(0,y+.006,z+s*.016),(0,y-.004,z+s*.034),(0,y-.018,z+s*.036)],4),lambda u:lerp(.0118,.0036,u**1.2),8,zg(.86,1.18,0,.2),zone=0,angle=60)
        for q in(.24,.54,.83):              # bindings
            b=.75*q*s;yy,zz=pt(b);yy-=.020*math.sin(math.pi*q)**2;w=lerp(.0225,.0095,q**.9)+.0026;h=lerp(.0155,.0070,q)+.0026;hw=.011 if q<.3 else .008
            R=[]
            for d,k in((-hw,.86),(-hw*.7,1),(hw*.7,1),(hw,.86)):
                bb=b+d/R0;yyy,zzz=pt(bb);yyy-=.020*math.sin(math.pi*abs(bb)/.75)**2;R.append([V3(w*k*v.x,yyy+math.cos(bb)*h*k*v.z,zzz-math.sin(bb)*h*k*v.z) for v in ringpts(0,1,1,10,2.8)])
            m.loft(R,flat(1.06),zone=2,angle=35)
        # swept metal strips along the back
        P=[pt(.75*s*q) for q in(.27,.36,.45,.51)];m.tube([(0,p[0]-.020*math.sin(math.pi*q)**2-lerp(.0155,.0070,q)-.001,p[1]) for p,q in zip(P,(.27,.36,.45,.51))],lambda u:.0058*(1-.65*u),6,flat(1.0),zone=0,angle=60)
    grip(m,-.052,.052,.0150,7,sw=.0045,deep=.0022,sub=4,zone=1)
    ob,pa,zn,ao=m.parts[-1];ob.data.transform(RX(math.pi/2));m.parts[-1]=(ob,lambda co,nn,t:pa(V3(co.x,co.z,-co.y),nn,t)*.72,zn,ao)
    y,z=pt(.75);m.tube([(0,y+.001,-z),(0,y+.001,0),(0,y+.001,z)],.0016,5,hexc(0xf2efe6),angle=80,ao=0)
    m.tube([(0,y+.001,-.020),(0,y+.001,.020)],.0030,6,hexc(0xb4382f),angle=80,ao=0)
    return m.finish(reach=.04)
def staff():
    m=Model('staff');ax=lambda y:V3(.0055*math.sin(y*6.2),y,.0045*math.cos(y*5.1))
    R=[];n=30;seg=10
    for i in range(n+1):
        v=i/n;y=lerp(-.40,1.14,v);r=.0205+.0050*v**3+.0016*math.sin(y*31);c=ax(y);R.append([c+V3(r*math.cos(a)*(1+.07*math.cos(3*a+y*14)),0,r*math.sin(a)*(1+.07*math.cos(3*a+y*14))) for a in(TAU*j/seg for j in range(seg))])
    m.loft(R,woodz(.72,1.2),zone=1,angle=70)
    for k in range(3):          # three roots grown up round the stone
        a=TAU*k/3+.4;P=[]
        for i in range(8):
            u=i/7;rr=.018+.066*math.sin(math.pi*u**.85)**.9*(1 if u<.99 else .8);th=a+1.25*u;P.append(ax(1.12)+V3(math.cos(th)*rr,.02+.255*u-.02*u*u,math.sin(th)*rr))
        P=[p-V3(0,1.12-1.10,0) for p in P];m.tube(spline(P,3),lambda u:.0145-.0095*u,7,lambda co,nn,t:lerp(.78,1.25,sstep(1.1,1.36,co.y)),zone=1,angle=70)
    c=ax(1.12);oc=V3(c.x,1.250,c.z)
    # cut stone, with a light table
    m.lathe([(0,-.056),(.030,-.034),(.0455,-.006),(.0455,.010),(.032,.036),(.016,.052),(0,.056)],7,lambda co,nn,t:lerp(.72,1.35,sstep(-.6,.9,nn.y*.6+nn.z*.4+nn.x*.35)),zone=3,M=TR(*oc)@RZ(.12),angle=12,ao=.4)
    band(m,0,.0268,.018,M=TR(*ax(1.085)));band(m,0,.0252,.010,M=TR(*ax(1.055)))
    for y in(.21,-.10):band(m,0,.0235,.011,M=TR(*ax(y)))
    grip(m,-.092,.202,.0195,10,sw=.001,deep=.0024,sub=4,seg=12,axis=ax)
    m.lathe([(.019,-.375),(.0265,-.380),(.0265,-.398),(.021,-.406),(.017,-.425),(0,-.436)],10,zg(.75,1.05,-.43,-.38),zone=2,angle=35,M=TR(ax(-.4).x,0,ax(-.4).z))
    # charm on a cord
    p=ax(1.06)+V3(.026,0,.006);m.tube(spline([p,p+V3(.014,-.030,.004),p+V3(.012,-.070,.006)],4),.0022,5,flat(.7),zone=1)
    plate(m,[(0,-.024),(.010,-.004),(.0065,.012),(-.0065,.012),(-.010,-.004)],-.0035,.0035,flat(1.1),zone=2,bevel=.0014,M=TR(*(p+V3(.012,-.080,.006))))
    return m.finish(reach=.05)
# ---- shields: zones 0 face, 1 rim metal, 2 straps and back
def rnd(m,r,planks,dome,boss,name=None):
    def zz(x,y): return dome*(1-min(1,(x*x+y*y)/(r*r)))
    xs=[-r*.985+2*r*.985*i/planks for i in range(planks+1)]
    for i in range(planks):       # separate planks, each with its own height and grain
        a,b=xs[i]+.0014,xs[i+1]-.0014;n=8;F=[];jit=.0016*((i*7)%3-1);sh=[.92,1.06,.98,1.1,.88,1.02,.95][i%7]
        for k in range(n+1):
            v=k/n*2-1;row=[]
            for x in(a,(a+b)/2,b):
                h=math.sqrt(max(0,(r*.985)**2-x*x));row.append((x,h*v))
            F.append([V3(x,y,zz(x,y)+jit+.012) for x,y in row]+[V3(x,y,zz(x,y)-.010) for x,y in row[::-1]])
        m.loft(F,lambda co,nn,t,sh=sh:(sh*(.93+.12*math.sin(co.y*36+3*noise(co,12)+i)) if nn.z>-.3 else .62),zone=0,bevel=0,angle=30)
    R=[];n=40;sec=((.955,.0165),(.975,.0215),(1.02,.0195),(1.045,.008),(1.035,-.008),(.985,-.013),(.955,-.010))
    for i in range(n): 
        a=TAU*i/n;R.append([V3(r*q*math.sin(a),r*q*math.cos(a),z) for q,z in sec])
    m.loft(R+[R[0]],lambda co,nn,t:1.05 if t in(1,2) else .82,zone=1,caps=False,angle=35)
    for i in range(12):
        a=TAU*(i+.5)/12;stud(m,TR(r*.998*math.sin(a),r*.998*math.cos(a),.0185)@RX(math.pi/2),.0075,zone=1,paint=flat(1.25),seg=8)
    m.lathe([(boss*1.55,.0),(boss*1.52,.006),(boss*1.18,.0085),(boss*1.06,.016),(boss*.98,.034),(boss*.76,.052),(boss*.40,.064),(boss*.16,.068),(0,.069)],20,lambda co,nn,t:lerp(.80,1.12,sstep(.01,.06,co.z-dome)),zone=1,M=TR(0,0,dome+.010)@RX(math.pi/2),angle=35)
    for i in range(6):a=TAU*i/6;stud(m,TR(boss*1.36*math.sin(a),boss*1.36*math.cos(a),dome+.018)@RX(math.pi/2),.0068,zone=1,paint=flat(1.2),seg=8)
def straps(m,w):
    for y in(-.075,.075):
        m.tube(spline([(-w,y,-.010),(-w*.55,y,-.030),(0,y,-.040),(w*.55,y,-.030),(w,y,-.010)],3),.0075,6,hexc(0x5a3520),squash=1.9,angle=60)
def sh_round():
    m=Model('sh_round');rnd(m,.285,7,.030,.066);straps(m,.09)
    for s in(1,-1):               # forged braces across the planks
        P=[]
        for i in range(9):
            u=i/8;x=s*lerp(.098,.262,u);P.append([V3(x,h,.030*(1-(x/.285)**2)+z) for h,z in((-.0135*(1-.35*u),.012),(-.0115*(1-.35*u),.0185),(.0115*(1-.35*u),.0185),(.0135*(1-.35*u),.012))])
        m.loft(P,flat(.92),zone=1,angle=30)
        for x in(.135,.185,.235):stud(m,TR(s*x,0,.030*(1-(x/.285)**2)+.018)@RX(math.pi/2),.0062,zone=1,paint=flat(1.25),seg=8)
    return m.finish(reach=.06)
def sh_buckler():
    m=Model('sh_buckler');rnd(m,.205,5,.018,.070);straps(m,.07)
    return m.finish(reach=.06)
KO=[(0,.315),(.090,.300),(.170,.272),(.228,.236),(.247,.150),(.243,.040),(.216,-.090),(.166,-.215),(.094,-.330),(0,-.425)]
def outline(O,n=3):
    r=spline([(x,y,0) for x,y in O],n);return [(p.x,p.y) for p in r]+[(-p.x,p.y) for p in r[-2:0:-1]]
def kite_body(m,O,dome=.052,face=None,rimw=.026):
    B=outline(O);n=len(B);f=[1.0,.90,.70,.45,.2]
    z=lambda k,x:dome*(1-(abs(x)/.25)**1.8)
    def ring(k,dz=0): return [V3(x*k,(y+.03)*k-.03,z(k,x*k)+dz) for x,y in B]
    m.loft([ring(k,.008) for k in f],face or (lambda co,nn,t:lerp(.74,1.08,sstep(-.4,.25,co.y))),zone=0,caps=True,angle=40)
    m.loft([ring(k,-.008) for k in(1.0,.55,.2)],hexc(0x6a4a30),caps=True,angle=50)
    R=[]                            # rolled rim
    for x,y in B:
        c=V3(x,y,z(1,x));nr=V3(x*1.1,(y+.03),0).normalized();R.append([c-nr*rimw*.86+V3(0,0,.0095),c-nr*rimw*.72+V3(0,0,.0175),c+nr*.003+V3(0,0,.0170),c+nr*.0095+V3(0,0,.002),c+nr*.004+V3(0,0,-.012),c-nr*.016+V3(0,0,-.012)])
    m.loft(R+[R[0]],lambda co,nn,t:1.05 if t in(1,2) else .80,zone=1,caps=False,angle=35)
    return B,z
def rivets(m,B,z,every=5,rim=.012,**k):
    for i in range(0,len(B),every):
        x,y=B[i];nr=V3(x*1.1,y+.03,0).normalized();c=V3(x,y,z(1,x))-nr*rim;stud(m,TR(c.x,c.y,c.z+.0165)@RX(math.pi/2),.0068,zone=1,paint=flat(1.25),seg=8)
def sh_kite():
    m=Model('sh_kite')
    def fc(co,nn,t): return lerp(.72,1.06,sstep(-.4,.25,co.y))*(1.0 if co.x*co.y>0 else 1.0)
    B,z=kite_body(m,KO,face=fc);rivets(m,B,z)
    bar=lambda P:m.loft(P,flat(.98),zone=1,angle=30)
    bar([[V3(a,y,z(1,0)+h) for a,h in((-w,.004),(-w*.45,.0155),(w*.45,.0155),(w,.004))] for y,w in((.292,.020),(.16,.022),(.10,.034),(.04,.022),(-.12,.020),(-.28,.016),(-.392,.010))])
    bar([[V3(x,.10+a,z(1,x)+h) for a,h in((-w,.004),(-w*.45,.0150),(w*.45,.0150),(w,.004))][::-1] for x,w in[(-.226,.015),(-.15,.019),(-.075,.021),(0,.030),(.075,.021),(.15,.019),(.226,.015)]])
    m.lathe([(.060,0),(.060,.007),(.046,.0105),(.041,.022),(.030,.034),(.014,.041),(0,.042)],16,lambda co,nn,t:1.08,zone=1,M=TR(0,.10,.058)@RX(math.pi/2),angle=35)
    for s in(1,-1):               # pale chevrons on the lower field
        P=[[V3(s*x,y+a,z(1,x)+.0105) for a in(.020,-.020)] for x,y in((.026,-.135),(.080,-.085),(.140,-.030),(.200,.025))]
        m.loft(P,hexc(0xf0e6c8),caps=False,closed=False,angle=60,ao=.3)
    straps(m,.09);return m.finish(reach=.06)
def sh_watch():
    m=Model('sh_watch');B,z=kite_body(m,KO);rivets(m,B,z,4)
    Z=z(1,0)+.007;g=lambda P,z0=0,z1=.010,zn=1,p=flat(1.05),**k:plate(m,P,Z+z0,Z+z1,p,zone=zn,bevel=.0025,**k)
    # pale inner field, and the Watch's lantern in gilt
    F=[(x*.70,(y+.03)*.70-.03) for x,y in outline(KO,2)];n=len(F)
    m.loft([[V3(x*k,(y+.03)*k-.03,z(1,x*k)+.0095+h) for x,y in F] for k,h in((1.0,0),(.90,.0))],hexc(0xf0e2ba),caps=False,angle=60,ao=.4)
    g([(-.058,-.135),(.058,-.135),(.050,-.108),(-.050,-.108)]);g([(-.050,.070),(.050,.070),(.026,.104),(-.026,.104)]);g([(-.020,.102),(.020,.102),(.014,.120),(-.014,.120)])
    for x in(-.046,.046):g([(x-.0075,-.110),(x+.0075,-.110),(x+.0075,.072),(x-.0075,.072)])
    g([(-.040,-.106),(.040,-.106),(.040,.070),(-.040,.070)],-.002,.004,None,hexc(0xffd968))
    P=outline([(0,.052),(.012,.022),(.024,-.010),(.027,-.040),(.018,-.068),(0,-.080)],2);g(P,.002,.0095,None,hexc(0xf08a2c));g([(x*.52,(y+.045)*.55-.050) for x,y in P],.008,.0125,None,hexc(0xfff6cf))
    m.tube([V3(.030*math.sin(a),.128+.030*math.cos(a),Z+.006) for a in[lerp(-2.4,2.4,i/14) for i in range(15)]],.0055,7,flat(1.05),zone=1,angle=70)
    for i in range(7):            # rays
        a=lerp(-1.95,1.95,i/6);c,s_=math.cos(a),math.sin(a);p=V3(s_*.090,c*.105-.018,z(1,s_*.09)+.012);m.box((.0085,.040,.005),flat(1.05),zone=1,bevel=.0015,segs=1,M=TR(*p)@RZ(-a)) if abs(a)>.7 else None
    straps(m,.09);return m.finish(reach=.06)
def sh_tower():
    m=Model('sh_tower');W,T,Bm=.232,.360,-.440;zz=lambda x:.060*(1-(x/W)**2);n=6
    for i in range(n):
        a,b=lerp(-W,W,i/n)+.0016,lerp(-W,W,(i+1)/n)-.0016;sh=[1.0,.88,1.08,.94,1.05,.9][i];R=[]
        for k in range(9):
            v=k/8;row=[]
            for x in(a,(a+b)/2,b):
                t=T-.055*(abs(x)/W)**2.2;bo=Bm+.050*(abs(x)/W)**2.2;row.append(V3(x,lerp(bo,t,v),zz(x)+.010))
            R.append(row+[p-V3(0,0,.022) for p in row[::-1]])
        m.loft(R,lambda co,nn,t,sh=sh,i=i:(sh*(.92+.13*math.sin(co.y*30+i*2+3*noise(co,10)))) if nn.z>-.3 else .6,zone=0,angle=30)
    def hoop(y,w,x0=W+.006):
        m.loft([[V3(x,y+a,zz(x)+h) for a,h in((-w,.008),(-w*.8,.0175),(w*.8,.0175),(w,.008))][::-1] for x in[lerp(-x0,x0,i/14) for i in range(15)]],flat(.92),zone=1,angle=30)
        for i in range(6):x=lerp(-W,W,(i+.5)/6);stud(m,TR(x,y,zz(x)+.017)@RX(math.pi/2),.0078,zone=1,paint=flat(1.25),seg=8)
    hoop(.225,.022);hoop(-.300,.022);hoop(-.035,.026)
    for s in(1,-1):              # corner irons
        e=[(T-.055*(abs(x)/W)**2.2) for x in(0,)]
        for top in(1,0):
            P=[]
            for i in range(17):
                x=lerp(-W-.004,W+.004,i/16);q=min(1,abs(x)/W);y=T-.055*q**2.2 if top else Bm+.050*q**2.2;P.append([V3(x,y+(-.016 if top else .016),zz(x*.99)+.017),V3(x,y+(.007 if top else -.007),zz(x*.99)+.015),V3(x,y+(.007 if top else -.007),zz(x*.99)-.015),V3(x,y+(-.010 if top else .010),zz(x*.99)-.015)])
            if s>0:m.loft(P,flat(1.0),zone=1,angle=30)
        m.loft([[V3(s*(W-.012),y,.020),V3(s*(W+.009),y,.012),V3(s*(W+.009),y,-.014),V3(s*(W-.008),y,-.016)] for y in(-.385,-.2,0,.15,.300)],flat(.95),zone=1,angle=30)
    m.lathe([(.088,.0),(.086,.007),(.062,.011),(.055,.026),(.040,.044),(.018,.054),(0,.055)],18,lambda co,nn,t:1.05,zone=1,M=TR(0,-.035,.066)@RX(math.pi/2),angle=35)
    for i in range(6):a=TAU*i/6;stud(m,TR(.074*math.sin(a),-.035+.074*math.cos(a),.076)@RX(math.pi/2),.0070,zone=1,paint=flat(1.2),seg=8)
    straps(m,.09);return m.finish(reach=.06)
