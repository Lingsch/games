from a_robes import *
def cpt(m,top=1.10,hem=.16,a=1.95,r0=.030,r1=.105,wav=.030,fold=7):          # a place on the outside of a cape: j across (-1..1), u down (0..1)
    def P(j,u,o=0):
        u=max(0,u);t=pi+a*j;y=lerp(top,hem,u);d=r0+(r1-r0)*u**1.1;w=wav*u**.8*math.cos((j+1)/2*TAU*fold/2);rr=lk(RF['trunk'],t,(max(y,AT['spine'].y)-Y0)/(Y1-Y0))+d+w+o;return V3(math.sin(t)*rr*1.02,y,math.cos(t)*rr)
    return P
def strip(m,P,j,u,L,p,o=.011,roll=0,flip=1,k=3,H=1.0,W=.48,**kw):          # a flat figure laid on a cape: L = (x, bottom, top) stations, in metres
    R=[]
    for x,y0,y1 in L:R.append([P(j+flip*(x*math.cos(roll)-y*math.sin(roll))/W,u-(x*math.sin(roll)+y*math.cos(roll))/H,o) for y in[lerp(y0,y1,i/k) for i in range(k+1)]])
    m.loft(R,p,caps=False,closed=False,orient='T',angle=60,**kw)
def onC(P,j,u,o=.002,roll=0): p=P(j,u,o);n=(P(j+.02,u,o)-P(j-.02,u,o)).cross(P(j,min(1,u+.02),o)-P(j,max(0,u-.02),o));n=n if n.dot(V3(p.x,0,p.z))>0 else -n;return frame(p,n)@RZ(roll)
HCp=h_cape()
def CS(id_): m=Suit(id_);m.hide=CLK;m.hang=HCp;return m
def c_cloak_wool():
    m=CS('c_cloak_wool');p=cloth(0x6a5a48,.76,1.14,nz=.06);li=lining(0x4a3e34);cape(m,p,li);mantle(m,p,li,gap=.42);hooddown(m,p,li);clasp(m,0xb0a080,(0x7a4a24,0xd8a060));return m.finish()
def c_cloak_travel():
    m=CS('c_cloak_travel');p=cloth(0x7a7a5a,.76,1.14,nz=.07);li=lining(0x5a5040);q=dict(hem=.30,wav=.024,fold=5);cape(m,p,li,**q);P=cpt(m,**q);mantle(m,p,li,gap=.40);H=HCp;pt=[cloth(c) for c in(0x9a6a44,0x5a6a7a,0x8a8a4a)]
    for k,(j,u,s_,r) in enumerate(((.25,.62,.055,.15),(-.42,.80,.050,-.2),(-.10,.42,.042,.05))):M=onC(P,j,u,.002,r);slab(m,[(-s_,-s_),(s_,-s_*.9),(s_*.9,s_),(-s_*.95,s_*.9)],0,.003,pt[k],M=M,bevel=.0006);[m.tube([M@V3(x*.88,y*.88,.003),M@V3(x*1.12,y*1.12,.0025)],.0026,4,hexc(0xe8e0cc)) for a in range(4) for f in(-.6,0,.6) for x,y in[((s_,s_*f),(-s_,s_*f),(s_*f,s_),(s_*f,-s_))[a]]]
    for k,y in enumerate((.99,)):          # the blanket roll across the back
        A=[T_(pi+lerp(1.15,-1.15,i/8),y,.105) for i in range(9)];m.tube([V3(lerp(-.21,.21,i/6),1.005,-.285) for i in range(7)],.052,12,stripes((0xb84a34,0xb84a34,0xe0c890,0x4a5a6a),12),angle=60,hang=lambda co:(2,'spine','spine',0,0));[torus(m,.054,.0085,tone(0x5a3a22),M=TR(x,1.005,-.285)@RZ(pi/2),seg=14,s2=5,hang=lambda co:(2,'spine','spine',0,0)) for x in(-.12,.12)]
        [m.tube(spline([V3(x,1.06,-.285),V3(x*1.02,1.13,-.20),V3(x*.98,1.175,-.06),V3(x*.95,1.165,.06),V3(x*.92,1.08,.20)],3),.0085,5,tone(0x5a3a22),squash=.6,hang=lambda co:(2,'spine','spine',0,0)) for x in(-.12,.12)]
    clasp(m,0x9a8a6a,(0x5a5a5a,0xb0b0a0));return m.finish()
def c_cloak_frost():
    m=CS('c_cloak_frost');p=tone(0xe8e4dc,nz=.05);li=lining(0x4a6a9a);W=(0xffffff,0xe4e4e8,0xf4f0ea,0xd0d4dc);q=dict(hem=.20,wav=.016,fold=5,r1=.110);cape(m,p,li,**q);P=cpt(m,**q);r=random.Random(3)
    for i,u in enumerate((.98,.86,.74,.62,.50,.38,.26,.15)):n=17;furband(m,[(P(lerp(-.97,.97,(k+.5*(i%2))/n),u-.02,.001),V3(math.sin(pi+1.95*lerp(-.97,.97,(k+.5*(i%2))/n)),0,math.cos(pi+1.95*lerp(-.97,.97,(k+.5*(i%2))/n))),V3(0,-1,0)) for k in range(n)],.135,W,.22,i+3,hang=HCp,w=1.35)
    m.loft(mring(.40,ks=(0,.3,.6,.9),reach=.320,y0=1.04),p,caps=False,closed=False,hang=h_mantle,orient='T');[furband(m,[(q_,V3(q_.x,.02,q_.z).normalized(),V3(q_.x*1.2,-.75,q_.z*1.2).normalized()) for q_ in mring(.40,ks=(q,),reach=.325,y0=1.035,n=n)[0]],L,W,.55,sd,hang=h_mantle,w=1.3) for q,L,n,sd in((.82,.110,26,3),(.58,.100,24,5),(.34,.090,20,7),(.12,.075,16,9))]
    M=TR(0,1.045,.205);m.tube([M@V3(-.085,.01,-.012),M@V3(0,0,.006),M@V3(.085,.01,-.012)],.0115,7,bone,hang=lambda co:(2,'spine','spine',0,0));[ribbon(m,[M@V3(q*.05,.004,.004),M@V3(q*.056,-.05,.012),M@V3(q*.05,-.10,.010)],.007,0x5a3a24,t=.002,hang=lambda co:(2,'spine','spine',0,0)) for q in(1,-1)];return m.finish()
def c_cloak_storm():
    m=CS('c_cloak_storm');p=lambda co,n,t:np.minimum(1,srgb(0x24425a)*lerp(.70,1.60,sstep(-.5,.95,n.y*.4+n.z*-.35+n.x*.35)));li=lining(0xc8a23a);tr=met(0xe0b850);cape(m,p,li,hem=.17,trim=cloth(0xd8a62a),trimw=.030,wav=.026);mantle(m,p,li,gap=.36,trim=cloth(0xd8a62a),reach=.345)
    m.loft([[V3(math.sin(t)*r,y+dy*(1-math.cos(t))*.5,math.cos(t)*r*.95) for t in[lerp(.55,TAU-.55,j/24) for j in range(25)]] for r,y,dy in((.128,1.120,.0),(.122,1.165,.02),(.165,1.235,.07),(.160,1.232,.07),(.115,1.165,.02),(.112,1.13,0))],p,caps=False,closed=False,hang=h_neck,angle=50);clasp(m,0xe0b850,(0x1a5a7a,0x9ae0f0));M=onC(cpt(m,hem=.17,wav=.026),0,.52,.004)          # an anchor, stencilled large
    w=hexc(0xf0e6c8);[m.tube([M@V3(*a),M@V3(*b)],.0085,5,w,squash=.4) for a,b in(((0,.075,0),(0,-.075,0)),((-.036,.045,0),(.036,.045,0)))];m.tube([M@V3(.066*math.sin(a),-.012-.066*math.cos(a),0) for a in[lerp(-1.25,1.25,i/10) for i in range(11)]],.0085,5,w,squash=.4);torus(m,.0155,.0055,w,M=M@TR(0,.090,0)@RX(pi/2)@Matrix.Diagonal((1,.4,1,1)),seg=12);[slab(m,[(0,.022),(.016,-.008),(-.016,-.008)],-.002,.003,w,M=M@TR(q*.064,-.030,0)@RZ(-q*.3),bevel=0) for q in(1,-1)];return m.finish()
def c_cloak_plains():
    m=CS('c_cloak_plains');p=cloth(0xb8883e,.76,1.14,nz=.07);rd=cloth(0xb0362a);bk=cloth(0x2e2a34);q=dict(hem=.22,wav=.020,fold=4,r1=.135,a=2.2);cape(m,p,lining(0x7a2a22),trim=rd,trimw=.045,**q);P=cpt(m,**q)
    for s in LR:          # a felt coat's square shoulders
        g=sg(s);A=AT['arm'+s];H=lambda co:(2,'spine','spine',0,0);R=[]
        for y,x0,x1,z in((1.150,.09,.16,.10),(1.172,.10,.335,.135),(1.150,.11,.365,.160),(1.06,.12,.372,.172),(.99,.13,.360,.170)):R.append([V3(g*lerp(x0,x1,max(0,math.cos(b))) if abs(b)<pi/2 else g*x0,y,z*math.sin(b)*(1 if abs(b)<=pi/2 else 1)) for b in[lerp(-pi/2,pi/2,j/12) for j in range(13)]])
        m.loft(R,p,caps=False,closed=False,hang=H,angle=35,orient='arm'+s);m.loft([[V3(q_.x*.985,q_.y-.004,q_.z*.97) for q_ in r_] for r_ in R[::-1]],lining(0x7a2a22),caps=False,closed=False,hang=H,angle=35);m.loft([[q_.lerp(R[-2][j],f)+V3(g*.007,0,0) for j,q_ in enumerate(R[-1])] for f in(.72,.36,.0)],rd,caps=False,closed=False,hang=H,orient='arm'+s);m.tube([(R[1][j]+V3(0,.003,0)) for j in range(13)],.0065,5,bk,hang=H)
    m.loft([neckring(m,1.12,.140),neckring(m,1.165,.118),neckring(m,1.205,.126),neckring(m,1.20,.106)],rd,caps=False,hang=h_neck,orient='T')
    for u,c in((.775,rd),(.745,bk),(.60,rd)):m.tube([P(j_,u,.003) for j_ in[lerp(-.97,.97,i/24) for i in range(25)]],.0050,5,c)
    Z=[P(lerp(-.96,.96,i/26),.675+.045*(1 if i%2 else -1),.003) for i in range(27)];m.tube(Z,.0062,5,bk,squash=.6);[slab(m,poly(4,.016,0),0,.003,rd,M=onC(P,lerp(-.96,.96,(i+.5)/13),.675,.003),bevel=.0005) for i in range(13)]
    clasp(m,0xe0b050,(0x1f7a78,0x8ae0d8),y=1.06,z=.200);return m.finish()
def c_cloak_sands():
    m=CS('c_cloak_sands');C=(0xf2e6c6,0xf2e6c6,0xb8642a,0xf2e6c6,0x2a5a9a,0xf2e6c6);q=dict(hem=.19,wav=.036,fold=8,n=30);cape(m,stripes(C,1),lining(0xc89a5a),trim=met(0xf0b83a),trimw=.014,**q);P=cpt(m,hem=.19,wav=.036,fold=8);[tassel(m,P(lerp(-.97,.97,k/12),1.0,.0),.052,(0xb8642a,0x2a5a9a)[k%2],r=.0085,hang=HCp) for k in range(13)]
    p=cloth(0xf2e6c6,.8,1.06);go=met(0xf0b83a);R=mring(ks=(0,.2,.45,.7,1),reach=.300,y0=1.055,front=.178,bump=.05,n=32);m.loft([[q_*(1)+V3(0,.006*math.sin(j*1.7+i*2.2),0) for j,q_ in enumerate(r_)] for i,r_ in enumerate(R)],p,caps=False,hang=h_mantle,angle=50,orient='T');m.loft([neckring(m,1.13,.150),neckring(m,1.165,.142),neckring(m,1.20,.124),neckring(m,1.195,.106)],p,caps=False,hang=h_neck,orient='T',angle=50);Q=R[-1];m.tube(Q+[Q[0]],.0052,5,go,caps=False,hang=h_mantle);clasp(m,0xf0b83a,(0x2a6ab0,0xa8e0ff),y=1.055,z=.225);return m.finish()
def c_cloak_canyon():
    m=CS('c_cloak_canyon');n=26;a=1.95;H=HCp;q=dict(hem=.26,wav=.022,fold=5);P=cpt(m,**q);C=[0x8a2e24,0x8a2e24,0xe8c878,0x2a2a34,0xd8602a,0xe8c878,0x2f7a78,0xe8c878,0xd8602a,0x2a2a34,0xe8c878,0x8a2e24];B=[0,.10,.30,.335,.40,.47,.505,.60,.635,.705,.775,.81,1.0]
    for i in range(12):
        c=srgb(C[i]);us=[lerp(B[i],B[i+1],k/2) for k in range(3)];m.loft([[P(lerp(-1,1,j/n),u) for j in range(n+1)] for u in us],lambda co,nn,t,c=c:np.minimum(1,c*lerp(.80,1.12,sstep(-.7,.8,nn.y*.35-nn.z*.4+nn.x*.2))*(1+.05*noise(co,40))),caps=False,closed=False,orient='T',angle=60)
    m.loft([[P(lerp(-1,1,j/n),u,-.008) for j in range(n+1)] for u in(1,.8,.6,.4,.2,.05,0)],lining(0x5a2420),caps=False,closed=False,angle=60);[m.tube([P(q_,u,-.004) for u in[k/9 for k in range(10)]],.0068,5,cloth(0x8a2e24)) for q_ in(-1,1)]
    w=hexc(0xf4ecd4);Z=[P(lerp(-.98,.98,j/40),.5525+.030*(1 if j%2 else -1),.003) for j in range(41)];m.tube(Z,.0058,5,w,squash=.5);[slab(m,poly(4,.024,0),0,.003,cloth(0x2f7a78),M=onC(P,lerp(-.8,.8,k/6),.20,.002),bevel=.0006) for k in range(7)];[ribbon(m,[P(j_,1.0),P(j_,1.0,.004)+V3(0,-.030,0),P(j_,1.0,.004)+V3(.004,-.058,0)],.0068,(0xe8c878,0x8a2e24)[k%2],t=.002) for k,j_ in enumerate([lerp(-.98,.98,i/28) for i in range(29)])]
    mantle(m,cloth(0x8a2e24),lining(0x5a2420),gap=.42,reach=.325,trim=cloth(0xe8c878));clasp(m,0xc8ccd0,(0x1a8a8a,0x7af0e0));return m.finish()
def c_cloak_jungle():
    m=CS('c_cloak_jungle');b=cloth(0xe0a040,.80,1.12);q=dict(hem=.20,wav=.018,fold=4,scallop=.03);cape(m,b,lining(0xb0702a),**q);P=cpt(m,hem=.20,wav=.018,fold=4);sp,mi=hexc(0x2e1e1a),hexc(0xb0702a);r=random.Random(4)
    for i in range(8):
        for k in range(7):j=lerp(-.85,.85,(k+.5*(i%2))/6.5)+r.uniform(-.03,.03);M=onC(P,j,.15+.105*i,.001,r.uniform(0,6));q_=.024*r.uniform(.8,1.2);slab(m,poly(6,q_*.5),0,.0015,mi,M=M,bevel=0);[slab(m,[(q_*u*math.sin(c),q_*u*.85*math.cos(c)) for u,c in((.62,z),(.62,z+.8),(.62,z+1.6),(1.05,z+1.5),(1.1,z+.8),(1.05,z+.1))],0,.0018,sp,M=M,bevel=0) for z in(0,2.1,4.2)]
    n=26
    for q_,L,cc in((.95,.150,(0x1f7a3a,0x3aa84a,0x8ad84a)),(.62,.125,(0x1a6a8a,0x2fa8b8,0x8ae8e0)),(.30,.095,(0xb8301f,0xe85a2a,0xf8b83a))):
        for p_ in mring(.40,ks=(q_,),reach=.310,y0=1.045,n=n)[0]:d=V3(p_.x,0,p_.z).normalized();feather(m,frame(p_+d*.004,V3(d.x,.55,d.z))@RZ(pi+r.uniform(-.12,.12))@RX(-.12),L*r.uniform(.9,1.1),.024,cc,t=.003,n=5,hang=h_mantle)
    m.loft(mring(.40,ks=(0,.3,.6,.95),reach=.305,y0=1.05),b,caps=False,closed=False,hang=h_mantle,orient='T');go=met(0xf0b83a)
    # its head, over the right shoulder
    A=AT['armR'];M=Matrix.Translation(A+V3(-.035,.070,.050))@RY(-.35)@RX(.30);Hs=lambda co:(2,'spine','spine',0,0);f=lambda co,n_,t:srgb(0xe0a040)*lerp(.78,1.15,sstep(-.6,.9,n_.y));ball(m,.066,f,M=M@Matrix.Diagonal((1.0,.82,1.05,1)),seg=11,rows=7,hang=Hs);ball(m,.036,hexc(0xf6e6c2),M=M@TR(0,-.016,.052)@Matrix.Diagonal((1.05,.75,.9,1)),seg=9,rows=6,hang=Hs);ball(m,.0125,hexc(0x3a2420),M=M@TR(0,-.002,.084)@Matrix.Diagonal((1.2,.8,.7,1)),seg=7,rows=4,hang=Hs)
    for g in(1,-1):ball(m,.021,f,M=M@TR(g*.045,.046,-.008)@Matrix.Diagonal((1,1,.5,1)),seg=7,rows=5,hang=Hs);gem(m,M@TR(g*.028,.018,.052),.0092,0x1a8a4a,0xa8ffb0,hang=Hs);[ball(m,.0055,sp,M=M@TR(g*x,y,z),seg=5,rows=3,hang=Hs) for x,y,z in((.050,.010,.030),(.030,.044,.034),(.052,-.012,.024))]
    clasp(m,0xf0b83a,(0x1a6a4a,0x8af0b8));return m.finish()
def c_cloak_river():
    m=CS('c_cloak_river');p=cloth(0x1f4a78,.74,1.22);go=met(0xe8c060);wh=hexc(0xe8f4f8);cape(m,p,lining(0xc8443a),trim=cloth(0xc8443a),trimw=.030,wav=.024,hem=.13);P=cpt(m,wav=.024,hem=.13)
    for i in range(3):          # rows of round waves up from the hem
        for k in range(11):
            j=lerp(-.92,.92,(k+.5*(i%2))/10.5);M=onC(P,min(.96,j),.90-.055*i,.002+.002*(i),0);[m.tube([M@V3(rr*math.cos(a),rr*math.sin(a)-.030,.001) for a in[lerp(.05,pi-.05,z/7) for z in range(8)]],.0036,4,wh if rr>.03 else hexc(0x7ac0d8)) for rr in(.046,.030,.015)]
    S=spline([onC(P,j,u,.004)@V3(0,0,0) for j,u in((-.62,.30),(-.30,.20),(.08,.30),(.22,.46),(-.05,.58),(-.38,.52),(-.42,.66),(-.05,.74),(.38,.66))],5);m.tube(S,lambda u:.021*(1-.80*u)+.003,8,go,squash=.55,angle=50);M=frame(S[0],V3(math.sin(pi-1.2),0,math.cos(pi-1.2)));ball(m,.031,go,M=Matrix.Translation(S[0])@Matrix.Diagonal((1.2,.95,.8,1)),seg=9,rows=6);r=random.Random(1)
    for i in range(3,len(S)-4,3):d=(S[i+1]-S[i-1]).normalized();n_=V3(S[i].x,0,S[i].z).normalized();s_=d.cross(n_);spike(m,frame(S[i],n_)@RZ(math.atan2(-(s_.dot(frame(S[i],n_).to_3x3().col[0])),s_.y+1e-6)),.0065,.026*(1-.6*i/len(S))+.008,met(0xc8443a),seg=5)
    [m.tube([S[0],S[0]+V3(a*.05,b*.05,-.012),S[0]+V3(a*.085,b*.075+.015,-.010)],lambda u:.0055*(1-.7*u),5,go) for a,b in((1,.8),(.5,1.2),(-.9,-.2))];ball(m,.016,met(0xf8f4ff),M=Matrix.Translation(onC(P,-.80,.36,.006)@V3(0,0,0)),seg=8,rows=6)
    mantle(m,p,lining(0xc8443a),gap=.36,trim=go,reach=.335);m.loft([[V3(math.sin(t)*rr,y,math.cos(t)*rr*.95) for t in[lerp(.45,TAU-.45,j/22) for j in range(23)]] for rr,y in((.126,1.12),(.116,1.165),(.122,1.205),(.117,1.202),(.106,1.16))],cloth(0xc8443a),caps=False,closed=False,hang=h_neck);clasp(m,0xe8c060,(0x2a8a5a,0xa8f0c0));return m.finish()
def c_cloak_peaks():
    m=CS('c_cloak_peaks');p=cloth(0x9a2e28,.76,1.16,nz=.06);PF=(0x2f6ac0,0xf4f0e4,0xc8382a,0x3a9a4a,0xf0c030);FB=(0x8a6a4c,0xa8866a,0x6e5038);cape(m,p,lining(0xd8902a),trim=cloth(0xe0a030),trimw=.040,wav=.022);P=cpt(m,wav=.022);rp=tone(0x6a4a30)
    for i,(u,sg_) in enumerate(((.26,.055),(.50,.060),(.74,.060))):          # strings of prayer flags, sewn on
        L=[P(j_,u+sg_*(1-j_*j_)*1.0,.004) for j_ in[lerp(-.94,.94,k/22) for k in range(23)]];m.tube(L,.0040,4,rp)
        for k in range(11):
            j_=lerp(-.86,.86,k/10);uu=u+sg_*(1-j_*j_);w=.060;A=[[P(j_+x,uu+v,.004+.004*v/.09) for x in(-w,0,w)] for v in(.004,.045,.088)];m.loft(A,cloth(PF[(k+i*2)%5],.86,1.06),caps=False,closed=False,orient='T',angle=60);M=onC(P,j_,uu+.046,.0095);[m.tube([M@V3(-.014,y,0),M@V3(.014,y,0)],.0018,3,hexc(0x3a2a2a)) for y in(.012,0,-.012)]
    R=mring(.40,ks=(0,.3,.6,.95),reach=.320,y0=1.04);m.loft(R,p,caps=False,closed=False,hang=h_mantle,orient='T');[furband(m,[(q_,V3(q_.x,.02,q_.z).normalized(),V3(q_.x*1.2,-.75,q_.z*1.2).normalized()) for q_ in mring(.40,ks=(q,),reach=.322,y0=1.038,n=n)[0]],L,FB,.5,sd,hang=h_mantle,w=1.25) for q,L,n,sd in((.86,.070,28,3),(.20,.080,18,5))];clasp(m,0xe0b048,(0x1a6ab0,0x9adcff));return m.finish()
def c_cloak_sky():
    m=CS('c_cloak_sky');q=dict(hem=.20,wav=.012,fold=4);cape(m,cloth(0xdce8f4),lining(0x4a8ad0),**q);P=cpt(m,**q);r=random.Random(6);FC=((0xf8fafd,0xdce8f4,0x6aa8e0),(0xf8fafd,0xc8e0f4,0x3a7ac0),(0xffffff,0xeaf2fa,0x9ac4ec))
    for i,(u,L,n) in enumerate(((.80,.28,15),(.62,.25,15),(.45,.23,15),(.29,.21,14),(.15,.18,13))):
        for k in range(n):j_=lerp(-.94,.94,(k+.5*(i%2))/(n-.5));feather(m,onC(P,min(.96,j_),u,.003+.0015*(k%2))@RZ(pi+r.uniform(-.06,.06))@RX(-.05),L*r.uniform(.94,1.06),.037,FC[(i+k)%3],t=.003,n=5)
    m.loft(mring(.40,ks=(0,.3,.6,.95),reach=.310,y0=1.045),cloth(0xeaf2fa),caps=False,closed=False,hang=h_mantle,orient='T')
    for q_,L,n in((.95,.125,28),(.62,.105,24),(.30,.085,18)):
        for k,p_ in enumerate(mring(.40,ks=(q_,),reach=.315,y0=1.042,n=n)[0]):d=V3(p_.x,0,p_.z).normalized();feather(m,frame(p_+d*.004,V3(d.x,.55,d.z))@RZ(pi+r.uniform(-.1,.1))@RX(-.12),L,.024,FC[k%3],t=.003,n=5,hang=h_mantle)
    clasp(m,0xe8c060,(0x1a5ac8,0x9adcff));return m.finish()
def c_cloak_elder():
    m=CS('c_cloak_elder');q=dict(hem=.20,wav=.012,fold=4);cape(m,cloth(0x3e5a2a),lining(0x6a5230),**q);P=cpt(m,**q);r=random.Random(8);LC=((0x3e6a28,0x8ab848),(0x4a7a2c,0x9ac850),(0x8a6a1e,0xe0b040),(0x9a4a1e,0xe88a3a))
    for i,(u,L,n) in enumerate(((.86,.21,13),(.73,.20,13),(.60,.19,13),(.47,.18,13),(.34,.17,12),(.22,.16,11),(.11,.14,10))):
        for k in range(n):j_=lerp(-.94,.94,(k+.5*(i%2))/(n-.5));c=LC[(k*3+i*2)%4 if i<3 else (k+i)%2 if i>4 else (k*2+i)%3];leaf(m,onC(P,min(.96,j_),u,.003+.0015*(k%2))@RZ(pi+r.uniform(-.14,.14))@RX(-.06),L*r.uniform(.9,1.08),.048,*c,t=.004,n=5)
    m.loft(mring(.40,ks=(0,.3,.6,.95),reach=.310,y0=1.045),cloth(0x3e5a2a),caps=False,closed=False,hang=h_mantle,orient='T')
    for q_,L,n in((.95,.120,22),(.60,.100,18),(.26,.085,14)):
        for k,p_ in enumerate(mring(.40,ks=(q_,),reach=.315,y0=1.042,n=n)[0]):d=V3(p_.x,0,p_.z).normalized();leaf(m,frame(p_+d*.004,V3(d.x,.50,d.z))@RZ(pi+r.uniform(-.15,.15))@RX(-.14),L,.034,*LC[k%2],t=.004,n=5,hang=h_mantle)
    clasp(m,0x8a6a3a,(0xa8481e,0xffb070));return m.finish()
def c_cloak_dead():
    m=CS('c_cloak_dead');p=cloth(0x4a4a58,.70,1.35,nz=.07);q=dict(hem=.10,wav=.034,fold=8,n=34);cape(m,p,lining(0x1e2a2a),ragged=2.6,seed=9,**q);P=cpt(m,hem=.10,wav=.034,fold=8);r=random.Random(2)
    for k in range(9):j_=lerp(-.85,.85,k/8);w=.075;cut=.02*r.random();A=[[P(j_+x*(1-.5*v),lerp(.66,.98-cut,v),.006) for x in(-w,0,w)] for v in(0,.35,.7,1)];m.loft(A,cloth((0x5a5a6a,0x3e4450)[k%2],.7,1.3),caps=False,closed=False,orient='T',angle=60)
    R=mring(.36,ks=(0,.2,.45,.7,1),reach=.330,y0=1.02,n=34,drop=.05);cut=[-.05*r.random()*(j%2) for j in range(35)];m.loft([[q_+V3(0,cut[j]*(i/4)**2,0) for j,q_ in enumerate(r_)] for i,r_ in enumerate(R)],p,caps=False,closed=False,hang=h_mantle,angle=50,orient='T');m.loft([[q_*.992+V3(0,cut[j]*(i/4)**2-.006,0) for j,q_ in enumerate(r_)] for i,r_ in list(enumerate(R))[::-1]],lining(0x1e2a2a),caps=False,closed=False,hang=h_mantle);hooddown(m,p,lining(0x1e2a2a),y=1.13)
    H=lambda co:(2,'spine','spine',0,0);[skull(m,TR(q_*.080,1.070,.208)@RY(q_*.35),.024,0xe0d8c0,0x5af0c0,hang=H) for q_ in(1,-1)];chain(m,[V3(x,1.056-.040*(1-(x/.066)**2),.222) for x in[lerp(-.066,.066,i/9) for i in range(10)]],r=.0070,w=.0017,h=0x8a9098,hang=H);return m.finish()
def c_cloak_empire():
    m=CS('c_cloak_empire');p=cloth(0xb0281f,.74,1.18);go=met(0xe8b440);q=dict(hem=.12,wav=.030,fold=7);cape(m,p,lining(0x6a1a18),trim=go,trimw=.012,**q);P=cpt(m,**q);[m.tube([P(j_,u,.004) for j_ in[lerp(-.97,.97,k/24) for k in range(25)]],.0048,5,go) for u in(.915,.875)]
    for k in range(13):          # a key pattern between the two gold lines
        M=onC(P,lerp(-.92,.92,k/12),.945,.003);s_=.014;m.tube([M@V3(x*s_,y*s_,0) for x,y in((-1.3,-1),(-1.3,1),(1,1),(1,-.5),(-.3,-.5),(-.3,.3))],.0030,4,go)
    M=onC(P,0,.40,.004);w=met(0xf0c860)          # laurel and eagle
    for q_ in(1,-1):
        S=[M@V3(q_*.085*math.sin(a),-.085*math.cos(a),0) for a in[lerp(.15,2.6,i/12) for i in range(13)]];m.tube(S,.0040,5,w);[leaf(m,M@TR(q_*.085*math.sin(a),-.085*math.cos(a),.002)@RZ(q_*(a-pi/2)+(0 if q_>0 else 0)+s_*.6+(pi if q_<0 else 0)*0)@RX(.1),.034,.010,0xc89030,0xffe08a) for a in[lerp(.3,2.5,i/7) for i in range(8)] for s_ in(1,-1)]
        slab(m,[(q_*x,y) for x,y in((0,.028),(.014,.018),(.050,.040),(.048,.020),(.044,.006),(.034,-.004),(.022,-.010),(.010,-.010),(0,-.034))],0,.006,w,M=M,bevel=.001)
    ball(m,.011,w,M=M@TR(0,.038,.003),seg=7,rows=5);H=lambda co:(2,'spine','spine',0,0)
    for s in LR:g=sg(s);MM=Matrix.Translation(AT['arm'+s]+V3(-g*.045,.070,.085))@RX(.25)@RY(g*.25);m.lathe([(.044,-.004),(.045,.006),(.034,.012),(.030,.010),(0,.014)],16,go,M=MM@RX(pi/2),hang=H,angle=30);slab(m,star(8,.026,.6),.010,.016,met(0xb0281f),M=MM,bevel=.001,hang=H)
    R=mring(.55,ks=(0,.25,.55,.85),reach=.260,y0=1.065,front=.150);m.loft([[q_+V3(0,.007*math.sin(i*2.4+j*.5),0) for j,q_ in enumerate(r_)] for i,r_ in enumerate(R)],p,caps=False,closed=False,hang=h_mantle,orient='T',angle=50);return m.finish()
def c_cloak_bright():
    m=CS('c_cloak_bright');p=cloth(0xf6f2e6,.82,1.05);bl=cloth(0x2f7ac0);go=met(0xe8c060);q=dict(hem=.14,wav=.034,fold=8);cape(m,p,lining(0x6ab0d8),trim=bl,trimw=.055,**q);P=cpt(m,**q);w=hexc(0xf8fbff)
    for k in range(13):M=onC(P,lerp(-.92,.92,k/12),.970,.005);m.tube([M@V3(x*.030,y*.022,0) for x,y in((-1.1,-.6),(-.5,-.3),(0,.35),(.45,.85),(.85,.70),(.80,.20),(.40,.15))],lambda u:.0046*(1-.4*u),5,w)
    m.tube([P(j_,.900,.004) for j_ in[lerp(-.97,.97,i/24) for i in range(25)]],.0042,5,go)
    D_=((-.98,-.10,-.07),(-.80,-.20,.08),(-.55,-.10,.22),(-.30,-.03,.31),(-.05,.01,.36),(.20,-.02,.32),(.45,-.08,.21),(.65,-.13,.09),(.85,-.17,.0),(1.05,-.12,-.09));s_=.095
    for g in(1,-1):          # two dolphins, nose to nose
        J=-.27*g;kw=dict(flip=g,roll=.22);strip(m,P,J,.46,[(x*s_,a_*s_,b_*s_) for x,a_,b_ in D_],bl,**kw);strip(m,P,J,.46,[(-.26*s_,.28*s_,.62*s_),(-.10*s_,.30*s_,.50*s_),(.10*s_,.30*s_,.36*s_)],bl,**kw);strip(m,P,J,.46,[(-1.28*s_,-.46*s_,.16*s_),(-1.10*s_,-.26*s_,.02*s_),(-.94*s_,-.14*s_,-.06*s_)],bl,**kw);M=onC(P,J+g*.62*s_/.48,.46-.24*s_,.013);ball(m,.0050,w,M=M,seg=6,rows=4)
    m.tube([P(.055*math.cos(q_)/.48,.63+.055*math.sin(q_),.004) for q_ in[TAU*i/18 for i in range(19)]],.0050,5,go);m.tube([P(.030*math.cos(q_)/.48,.63+.030*math.sin(q_),.004) for q_ in[TAU*i/14 for i in range(15)]],.0040,5,go)
    mantle(m,p,lining(0x6ab0d8),gap=.36,trim=bl,edge=.0068);clasp(m,0xe8c060,(0x1a5aa8,0x8ad8ff));return m.finish()
def c_cloak_dream():
    m=CS('c_cloak_dream');p=lambda co,n,t:np.minimum(1,lerp(srgb(0x6a4aa8),srgb(0x141a42),sstep(.12,.70,co.y))*lerp(.78,1.25,sstep(-.7,.8,n.y*.35-n.z*.35+n.x*.25)));go=met(0xf6e6b0);q=dict(hem=.11,wav=.036,fold=8,r1=.120);cape(m,p,lining(0x8a7ad8),trim=go,trimw=.010,**q);P=cpt(m,**q);r=random.Random(21);slab(m,crescent(.082,.40),0,.005,go,M=onC(P,0,.34,.003,-.45),bevel=.0012)
    for k in range(46):j_,u=r.uniform(-.92,.92),r.uniform(.12,.95);M=onC(P,j_,u,.003,r.uniform(0,2));z=r.uniform(.006,.016);starp(m,M,z,hexc(0xfff6d0) if k%3 else hexc(0xa8d8ff),n=(4,5)[k%2],q=(.28,.45)[k%2],ao=0) if abs(j_)>.2 or abs(u-.34)>.12 else None
    m.tube([P(lerp(-.62,.5,i/14),.80-.24*math.sin(pi*i/14)+.10*i/14,.004) for i in range(15)],lambda u:.0008+.0050*u,5,hexc(0xeaf4ff),ao=0);starp(m,onC(P,.52,.90,.004,.3),.026,hexc(0xffffff),q=.40,ao=0)
    mantle(m,p,lining(0x8a7ad8),gap=.36,trim=go);m.loft([[V3(math.sin(t)*rr,y+dy*(1-math.cos(t))*.5,math.cos(t)*rr*.95) for t in[lerp(.75,TAU-.75,j/24) for j in range(25)]] for rr,y,dy in((.124,1.125,.0),(.122,1.17,.03),(.172,1.22,.10),(.167,1.217,.10),(.115,1.17,.03))],p,caps=False,closed=False,hang=h_neck,angle=50);H=lambda co:(2,'spine','spine',0,0);slab(m,crescent(.030,.40),0,.008,go,M=TR(0,1.065,.214),bevel=.0018,hang=H);[m.tube([V3(q_*.026,1.072,.214),V3(q_*.090,1.090,.196)],.0042,5,go,hang=H) for q_ in(1,-1)];return m.finish()
def c_cloak_hive():
    m=CS('c_cloak_hive');am=lambda co,n,t:np.minimum(1,lerp(srgb(0xd88a1e),srgb(0xffe6a0),sstep(.95,.15,co.y))*lerp(.84,1.12,sstep(-.6,.8,-n.z*.5+n.x*.4)));vn=met(0x5a3418);H=HCp;fz=(0xf4d8a0,0xe8b860,0xfaeac8)
    for q_ in(1,-1):          # four long wings, veined like a bee's
        for (a0,a1,h,L0,o) in((.06,.98,.12,.0,.0),(.18,1.55,.40,.0,.012)):
            def W(u,v,z=0): s_=math.sin(pi*min(1,u*.97+.03))**.55*(.30+.70*u**.55)*(1-.35*max(0,u-.8)/.2);c=lerp(a0*.4,(a0+a1)/2,u**.8);t=pi+q_*(c+(v-.5)*(a1-a0)*s_);y=lerp(1.075,h,u);d=.034+.085*u+o+z;rr=lk(RF['trunk'],t,(max(y,AT['spine'].y)-Y0)/(Y1-Y0))+d;return V3(math.sin(t)*rr*1.02,y,math.cos(t)*rr)
            us=[0,.08,.2,.35,.5,.65,.8,.9,.97,1];vs=[k/8 for k in range(9)];m.loft([[W(u,v) for v in vs] for u in us],am,caps=False,closed=False,orient='T',angle=60);m.loft([[W(u,v,-.004) for v in vs] for u in us[::-1]],am,caps=False,closed=False,angle=60)
            [m.tube([W(u,v,.002) for u in us],lambda u:.0055*(1-.6*u)+.001,5,vn) for v in(0,.36,.66,1)];[m.tube([W(u,v0,.002),W(u+.07,v1,.002)],.0024,4,vn) for u,v0,v1 in((.30,.36,.66),(.42,0,.36),(.50,.66,1),(.58,.36,.66),(.68,0,.36),(.74,.66,1),(.80,.36,.66))];m.tube([W(1,v,.002) for v in vs],.0036,4,vn)
    dk=cloth(0x4a2e1c,.8,1.25);m.loft(mring(.40,ks=(0,.3,.6,.9),reach=.285,y0=1.055),dk,caps=False,closed=False,hang=h_mantle,orient='T');[furband(m,[(p_,V3(p_.x,.02,p_.z).normalized(),V3(p_.x*1.2,-.75,p_.z*1.2).normalized()) for p_ in mring(.40,ks=(q,),reach=.290,y0=1.05,n=n)[0]],L,c,.6,sd,hang=h_mantle,w=1.3) for q,L,n,sd,c in((.86,.085,26,3,fz),(.56,.080,22,5,(0x4a2e1c,0x5e3a22)),(.26,.075,16,7,fz))];clasp(m,0xffd060,(0xb85a08,0xffe080));return m.finish()
def c_cloak_market():
    m=CS('c_cloak_market');C=(0xb8283a,0xe08a2a,0x2f7a4a,0x2a4a9a,0x7a2f8a,0xe8c050,0x1f8f96);go=met(0xf0b83a);H=HCp;P=cpt(m,hem=.44,wav=.026,fold=6,r1=.085);nj,nu=9,6;r=random.Random(5)
    for i in range(nu):          # half a cloak, of silk samples
        for k in range(nj):
            j0,j1=lerp(-1,1,k/nj),lerp(-1,1,(k+1)/nj);u0,u1=i/nu,(i+1)/nu;c=cloth(C[(k*3+i*5+r.randrange(2))%7],.78,1.16);m.loft([[P(lerp(j0,j1,x),lerp(u0,u1,y)) for x in(0,.5,1)] for y in(0,.5,1)],c,caps=False,closed=False,orient='T',angle=60)
    m.loft([[P(lerp(-1,1,j/20),u,-.007) for j in range(21)] for u in(1,.75,.5,.25,0)],lining(0x5a1a2a),caps=False,closed=False,angle=60);[m.tube([P(lerp(-1,1,j/24),i/nu,.002) for j in range(25)],.0030,4,go) for i in range(1,nu)];[m.tube([P(lerp(-1,1,k/nj),u,.002) for u in[z/10 for z in range(11)]],.0030,4,go) for k in range(1,nj)];[m.tube([P(q_,u,-.003) for u in[z/9 for z in range(10)]],.0068,5,go) for q_ in(-1,1)];m.tube([P(lerp(-1,1,j/24),1,.0) for j in range(25)],.0068,5,go);[m.lathe([(.0125,-.002),(.0130,.002),(.009,.003),(0,.0025)],9,go,M=onC(P,lerp(-.94,.94,k/14),1.0,.004)@TR(0,-.020,0)@RX(pi/2),angle=30) for k in range(15)]
    mantle(m,cloth(0xb8283a),lining(0x5a1a2a),gap=.42,trim=go,reach=.330);clasp(m,0xf0b83a,(0x1a8a5a,0xa8ffd0));return m.finish()
def c_cloak_ermine():
    m=CS('c_cloak_ermine');p=cloth(0x7a1f4a,.72,1.25);go=met(0xf0c050);W=(0xffffff,0xf0eee8,0xf8f6f2);q=dict(hem=.06,wav=.024,fold=6,r1=.150,a=2.05);cape(m,p,lining(0xe8c878),trim=go,trimw=.012,**q);P=cpt(m,**q);bk=hexc(0x1c1820)
    furband(m,[(P(lerp(-.99,.99,k/30),.955,.0),V3(math.sin(pi+2.05*lerp(-.99,.99,k/30)),0,math.cos(pi+2.05*lerp(-.99,.99,k/30))),V3(0,-1,0)) for k in range(31)],.050,W,.6,4,hang=HCp,w=1.3);[furband(m,[(P(q_*.985,u,.0),V3(math.sin(pi+2.05*q_),0,math.cos(pi+2.05*q_)),V3(0,-1,0)) for u in[z/16 for z in range(17)]],.060,W,.6,6+q_,hang=HCp,w=.8) for q_ in(1,-1)]
    for i in range(5):
        for k in range(6):M=onC(P,lerp(-.76,.76,(k+.5*(i%2))/5.5),.28+.135*i,.003);slab(m,[(.006*x,.006*y) for x,y in((0,3.2),(1,1),(3,1.4),(1.4,-.4),(1.8,-2.8),(0,-1.4),(-1.8,-2.8),(-1.4,-.4),(-3,1.4),(-1,1))],0,.003,go,M=M,bevel=.0005)
    R=mring(.34,ks=(0,.25,.5,.75,1),reach=.350,y0=1.00,front=.180,bump=.050);m.loft(R,hexc(0xf4f2ec),caps=False,closed=False,hang=h_mantle,orient='T',angle=60);[furband(m,[(p_,V3(p_.x,.02,p_.z).normalized(),V3(p_.x*1.2,-.75,p_.z*1.2).normalized()) for p_ in mring(.34,ks=(q_,),reach=.355,y0=.995,front=.182,bump=.050,n=n)[0]],L,W,.45,sd,hang=h_mantle,w=1.35) for q_,L,n,sd in((.86,.085,30,3),(.62,.085,28,5),(.38,.080,22,7),(.14,.075,16,9))]
    r=random.Random(3);[slab(m,[(-.0045,.012),(.0045,.012),(.002,-.016),(-.002,-.016)],0,.004,bk,M=frame(p_+V3(p_.x,0,p_.z).normalized()*.030+V3(0,-.030,0),V3(p_.x,.45,p_.z))@RZ(r.uniform(-.2,.2)),bevel=0,hang=h_mantle) for q_,n in((.80,15),(.46,11)) for p_ in mring(.45,ks=(q_,),reach=.355,y0=.995,front=.182,bump=.050,n=n)[0]];clasp(m,0xf0c050,(0xa81a2a,0xffa0a8),y=1.05,x=.082,z=.232);return m.finish()
def c_cloak_godbones():
    m=CS('c_cloak_godbones');q=dict(hem=.18,wav=.010,fold=4,r1=.110);b=lambda co,n,t:np.minimum(1,lerp(srgb(0x2f5a5a),srgb(0x8ab8a0),sstep(-.3,.9,-n.z*.5+n.y*.5+n.x*.3)));cape(m,cloth(0x3a4a48),lining(0x8a5a3a),**q);P=cpt(m,**q)
    for i in range(9):          # the shed hide of something very large
        n=10;u=.93-.108*i
        for k in range(n):
            j_=lerp(-.95,.95,(k+.5*(i%2))/(n-.5));
            if j_>.97:continue
            w=.115;A=[[P(j_+x*w*s_,u-.11+.175*v,.004+.012*math.sin(pi*(x+1)/2)*(1-.4*v)+.006*v) for x in(-1,-.5,0,.5,1)] for v,s_ in((0,1),(.45,1.02),(.80,.72),(1,.12))];m.loft(A,b,caps=False,closed=False,orient='T',angle=30)
    for i in range(7):M=onC(P,0,.05+.125*i,.018);spike(m,M@RX(pi/2+.5),.019*(1-.07*i),.085*(1-.08*i),bone,seg=7)
    mantle(m,b,lining(0x8a5a3a),gap=.40,reach=.330);[spike(m,Matrix.Translation(onA(s,x,.082-.30*x*x*4,z))@RZ(-sg(s)*(.4+x*4)),.0135,.062,bone,seg=6,hang=h_mantle) for s in LR for x,z in((.02,-.03),(.055,.03),(.085,-.02))];clasp(m,0xe6dcc0,(0xb87a4a,0xf8e0b0));return m.finish()
def c_cloak_shire():
    m=CS('c_cloak_shire');p=cloth(0x4a7a3a,.76,1.16);wt=met(0xe8c860,.8,1.12);q=dict(hem=.24,wav=.028,fold=6);cape(m,p,lining(0xd8b060),trim=cloth(0xe8d49a),trimw=.022,**q);P=cpt(m,**q)
    for k in range(7):          # ears of wheat, standing up from the hem
        M=onC(P,lerp(-.80,.80,k/6),.86,.003,(-1)**k*.08);h=.17+.03*(k%2);m.tube([M@V3(0,-.02,0),M@V3(0,h*.62,0)],.0034,4,wt);[ball(m,.0098,wt,M=M@TR(q_*.0110,h*(.42+.11*z),.002)@RZ(-q_*.45)@Matrix.Diagonal((.55,1.3,.45,1)),seg=6,rows=4) for z in range(5) for q_ in(1,-1)];ball(m,.0095,wt,M=M@TR(0,h*.99,.002)@Matrix.Diagonal((.55,1.4,.45,1)),seg=6,rows=4);[m.tube([M@V3(q_*.008,h*.9,.002),M@V3(q_*.022,h*1.22,.004)],.0016,3,wt) for q_ in(1,0,-1)]
    mantle(m,p,lining(0xd8b060),gap=.40,trim=cloth(0xe8d49a));hooddown(m,p,lining(0xd8b060));H=lambda co:(2,'spine','spine',0,0);ribbon(m,[V3(-.085,1.080,.196),V3(0,1.060,.215),V3(.085,1.080,.196)],.013,0xe8d49a,t=.003,hang=H);[ribbon(m,[V3(0,1.060,.217),V3(q_*.045,1.085,.222),V3(q_*.070,1.055,.220),V3(0,1.058,.218)],.012,0xe8d49a,t=.003,hang=H) for q_ in(1,-1)];[ribbon(m,[V3(0,1.058,.217),V3(q_*.022,1.01,.222),V3(q_*.030,.955,.218)],.012,0xe8d49a,t=.003,hang=H) for q_ in(1,-1)];return m.finish()
