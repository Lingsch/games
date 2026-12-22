from w_herb import *
# ---------- metals ----------
def ingot(m,M,col,k=1,stamp=None,L=.150,W_=.066,H=.036):
    A=C(col);a=[(-W_/2,0),(W_/2,0),(W_*.36,H),(-W_*.36,H)]
    m.loft([[V3(x*s,y,z*L/2) for x,y in a] for z,s in((-1,1),(1,1))],lambda co,n,t:A*(.72+.42*max(0,n.y)+.12*n.x)*(1+.05*noise(co,60)),bevel=.0045,segs=2,M=M,angle=35)
    m.loft([[V3(x*W_*.25,H+.0004,z*L*.36) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))],[V3(x*W_*.21,H-.0035,z*L*.32) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))]],lambda co,n,t:A*(.82 if n.y>.8 else .6),M=M,angle=20,caps=True,ao=.6)
    if stamp:stamp(M@TR(0,H-.003,0)@RX(-math.pi/2))
def stack(m,col,stamp=None): ingot(m,TR(-.037,0,.0)@RY(.06),col);ingot(m,TR(.038,0,.004)@RY(-.10),col);ingot(m,TR(.002,.037,-.002)@RY(.42),col,stamp=stamp)
def _st(pts,col): return lambda M:None
def g_iron(): m=Model('g_iron');stack(m,0x7d8590);return m.finish(reach=.05)
def g_steel(): m=Model('g_steel');stack(m,0xa6bacd,lambda M:plate(m,starpts(.013,4,.4),0,.003,hexc(0x8a9ab0),M=M,bevel=.0005));return m.finish(reach=.05)
def g_silver(): m=Model('g_silver');stack(m,0xf2f6ff,lambda M:plate(m,[(.012*math.sin(a),.012*math.cos(a)) for a in[TAU*i/16 for i in range(16)]],0,.003,hexc(0xb8c4e0),M=M,bevel=.0005));return m.finish(reach=.05)
def g_gold(): m=Model('g_gold');stack(m,0xffc93a,lambda M:plate(m,starpts(.014,8,.7),0,.003,hexc(0xfff0a0),M=M,bevel=.0005));return m.finish(reach=.05)
def g_copper(): m=Model('g_copper');stack(m,0xd87a48);return m.finish(reach=.05)
def g_kiln():
    m=Model('g_kiln');stack(m,0x4a3f4c)
    for M in(TR(-.037,.0362,0)@RY(.06),TR(.038,.0362,.004)@RY(-.10),TR(.002,.0732,-.002)@RY(.42)):
        for z in(-.045,0,.045):m.tube([M@V3(-.020,0,z),M@V3(-.004,.001,z+.007),M@V3(.006,.001,z-.006),M@V3(.020,0,z+.004)],.0021,5,hexc(0xff8a2a),ao=0,angle=60)
    return m.finish(reach=.05)
def rockpile(m,cols,veins,seed=1,cr=None):
    rnd=random.Random(seed)
    for x,z,r,h in((0,0,.052,.05),(-.056,.022,.036,.034),(.052,.024,.038,.036),(.008,-.046,.034,.032),(.016,.058,.026,.022),(.0,.004,.034,.088)):
        ob_n=rnd.random()*9;V=[];n=9
        R=[]
        for i in range(6):
            q=math.pi*i/5;rr=r*math.sin(q)+.0005;R.append([V3(rr*math.sin(TAU*j/n+ob_n)*(1+.22*noise(V3(j*1.7,i*1.3,ob_n),.9)),-math.cos(q)*r*.82*(1+.18*noise(V3(i*2.1,j,ob_n),.8)),rr*math.cos(TAU*j/n+ob_n)*(1+.22*noise(V3(j,i,ob_n),1.1))) for j in range(n)])
        m.loft(R,lambda co,nn,t:lerp(C(cols[0]),C(cols[1]),.45+.5*nn.y+.35*noise(co,30)),angle=18,M=TR(x,h*.72,z))
        for k in range(4):
            a=rnd.random()*TAU;e=.2+.9*rnd.random();d=V3(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e));P=V3(x,h*.72,z)+d*r*.90
            if cr:cr(m,P,d,r*.34,rnd)
            else:ball(m,r*.20,lambda co,nn,t:lerp(C(veins)*.7,C(veins),.5+.5*nn.y)+C(0xffffff)*.25*max(0,nn.y)**4,M=Matrix.Translation(P)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()@Matrix.Diagonal((1.4,.45,1,1)),seg=7,rows=4)
def crystal(m,P,d,s,rnd,col=0xff7a2a,tip=0xffe08a,n=5,k=2.4):
    M=Matrix.Translation(P)@V3(0,1,0).rotation_difference(d).to_matrix().to_4x4()@RY(rnd.random()*6);m.lathe([(s*.42,-s*.5),(s*.50,s*k*.62),(0,s*k)],n,lambda co,nn,t:lerp(C(col),C(tip),sstep(0,s*k,(M.inverted()@co).y))*(1.12 if t%2 else .86),M=M,angle=20)
def o_iron(): m=Model('o_iron');rockpile(m,(0x5a5460,0x8f8a94),0xc87a50,1);return m.finish(reach=.05)
def o_copper(): m=Model('o_copper');rockpile(m,(0x4f5a56,0x86968c),0xf08a4a,2);return m.finish(reach=.05)
def o_silver(): m=Model('o_silver');rockpile(m,(0x4a4e60,0x7f869c),0xf4f8ff,3);return m.finish(reach=.05)
def o_gold(): m=Model('o_gold');rockpile(m,(0x6a5a4c,0xa08c70),0xffd23a,4);return m.finish(reach=.05)
def o_ember(): m=Model('o_ember');rockpile(m,(0x2c2430,0x54444c),0,5,crystal);return m.finish(reach=.05)
def x_humore():
    m=Model('x_humore');rockpile(m,(0x3a3f62,0x6a74a4),0,6,lambda m,P,d,s,r:crystal(m,P,d,s,r,0x6a5af0,0xc8f0ff,6,2.0))
    for i in range(3):m.tube([V3((.060+.018*i)*math.sin(q),.100+.012*i+.004*math.sin(q*6),(.060+.018*i)*math.cos(q)) for q in[lerp(-.6,.9,k/14) for k in range(15)]],.0016,5,hexc(0xc8e8ff),ao=0,angle=60)
    return m.finish(reach=.05)
# ---------- skins and cloth ----------
def hideshape(k=1): 
    H=[(-.02,.115),(.012,.112),(.030,.090),(.075,.098),(.092,.080),(.072,.050),(.060,.010),(.066,-.030),(.098,-.064),(.086,-.088),(.046,-.078),(.018,-.100),(-.018,-.100),(-.046,-.078),(-.086,-.088),(-.098,-.064),(-.066,-.030),(-.060,.010),(-.072,.050),(-.092,.080),(-.075,.098),(-.036,.090)]
    return [(x*k,z*k) for x,z in H]
def pelt(m,top,under,k=1.25,thick=.012,furry=0,wav=.010,extra=None):
    O=outline_full(hideshape(k),3);n=len(O);rn=lambda x,z:wav*(math.sin(x*28)*.6+math.cos(z*22)*.7)+wav*1.1;fz=lambda i:1+(.05*furry*(1 if i%2 else -1))
    R=[]
    for y,s in((0,.98),(thick*.35,1.02),(thick*.8,1.0),(thick,.93),(thick*1.15,.70),(thick*1.25,.40),(thick*1.28,.08)):
        R.append([V3(x*s*(fz(i) if .9<s else 1),max(.0004,y+rn(x*s,z*s)*(.3+.7*(1 if y>0 else .2))),z*s*(fz(i) if .9<s else 1)) for i,(x,z) in enumerate(O)])
    m.loft(R,lambda co,nn,t:(C(under)*(1+.2*nn.y) if t//1000<1 and t>=0 else top(co,nn)),angle=60 if not furry else 35,ringtag=True)
    if extra:extra(rn)
def m_hide(): m=Model('m_hide');pelt(m,lambda co,n:lerp(C(0xa8724a),C(0xd8a878),.5+.6*noise(co,20))*(.85+.2*n.y),0xe8c8a8,1.15);return m.finish(reach=.04)
def m_leather():
    m=Model('m_leather')
    for x,y,z,ry,c in((-.030,.026,0,.05,0x9a5c30),(.030,.026,.004,-.08,0x8a4e28),(.002,.074,.002,.02,0xb87440)):
        M=TR(x,y,z)@RY(ry);k=16;P=[];n=3.1
        for i in range(int(k*n)+1):q=i/k*TAU;r=.0055+.0205*(i/(k*n));P.append((r*math.sin(q),-r*math.cos(q)))
        A=[V3(p[0],p[1],-.085) for p in P];th=[V3(p[0]*1.12,p[1]*1.12,-.085) for p in P]
        m.loft([[V3(p[0]*e,p[1]*e,s) for e,s in((1,-.085),(1,.085),(1.11,.085),(1.11,-.085))] for p in P],lambda co,nn,t,c=c:C(c)*(.78+.34*max(0,nn.y)) if t in(0,2) else C(0xe0b48a),M=M,angle=50,ao=.8)
    for z in(-.045,.045):m.tube(spline([(-.062,.020,z),(-.056,.056,z),(-.022,.100,z),(.024,.101,z),(.058,.058,z),(.062,.020,z),(.0,.001,z),(-.062,.020,z)],5),.0038,6,hexc(0xe6d2a0),angle=60)
    return m.finish(reach=.05)
def m_wolfpelt(): m=Model('m_wolfpelt');pelt(m,lambda co,n:lerp(lerp(C(0x5a5e6a),C(0x9aa2ae),.5+.8*noise(co,30)),C(0x3a3c46),.8*sstep(.05,.0,abs(co.x)+.01*math.sin(co.z*90))),0xd8c0a4,1.3,.018,1,.012);return m.finish(reach=.04)
def m_boarhide(): m=Model('m_boarhide');pelt(m,lambda co,n:lerp(lerp(C(0x4a3326),C(0x7a5a42),.5+.9*noise(co,34)),C(0x2a1c16),.9*sstep(.020,.004,abs(co.x))),0xd0a888,1.2,.015,1.4);return m.finish(reach=.04)
def m_deerhide():
    m=Model('m_deerhide');sp=[(-.04,.05),(.03,.06),(-.055,.0),(.045,.01),(-.03,-.045),(.05,-.04),(.012,.02),(-.012,-.01),(.02,-.075),(-.05,-.085),(.065,.075)]
    pelt(m,lambda co,n:C(0xfff2dc) if min(math.hypot(co.x-x*1.2,co.z-z*1.2) for x,z in sp)<.0085 else lerp(C(0xa8622e),C(0xd8945a),.5+.5*noise(co,24)),0xf0d8b8,1.25,.012);return m.finish(reach=.04)
def m_bearpelt():
    m=Model('m_bearpelt');pelt(m,lambda co,n:lerp(C(0x3a2418),C(0x76502f),.5+.9*noise(co,36)),0xc89a78,1.45,.024,1.3,.012)
    return m.finish(reach=.04)
def m_jagpelt():
    m=Model('m_jagpelt');rnd=random.Random(5);S=[(rnd.uniform(-.11,.11),rnd.uniform(-.13,.15),rnd.random()*6) for _ in range(46)]
    def top(co,n):
        for x,z,a in S:
            d=math.hypot(co.x-x,co.z-z)
            if .0060<d<.0112 and math.sin(3*math.atan2(co.x-x,co.z-z)+a)>-.55:return C(0x2a1a14)
            if d<=.0060:return C(0xb8701e)
        return lerp(C(0xd88a24),C(0xf8c868),.5+.5*noise(co,18))
    O=1.3;pelt(m,top,0xf0dcc0,O,.013);
    for ob,*_ in m.parts[:1]:
        import bmesh as bmx;me=ob.data;bm=bmx.new();bm.from_mesh(me);[bmx.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.011],cuts=1) and bmx.ops.triangulate(bm,faces=bm.faces) for _ in range(3)];[setattr(f,'smooth',True) for f in bm.faces];bm.to_mesh(me);bm.free();me.set_sharp_from_angle(angle=1.0)
    return m.finish(reach=.03)
def folded(m,L,W_,H,layers,col,col2,pat=None,M=None):
    h=H/layers
    for i in range(layers):
        y=i*h;s=1-.02*(i%2);R=[]
        for z in(-1,-.97,.97,1):R.append([V3(x*L/2*s+ (.002 if i%2 else 0),y+yy,z*W_/2*s) for x,yy in((-1,h*.15),(-.96,.0),(.96,.0),(1,h*.2),(1.008,h*.5),(1,h*.82),(.96,h*.97),(-.96,h*.97),(-1,h*.8))])
        m.loft(R,lambda co,n,t:(pat(co,n) if pat else lerp(C(col),C(col2),.5+.5*n.y)*(1+.06*noise(co,50))),M=M,angle=40)
def m_cloth(): 
    m=Model('m_cloth');folded(m,.170,.120,.066,4,0xc8b88e,0xf6ecd0)
    m.tube([V3(.0885*math.sin(q)*(1 if abs(math.sin(q))<.99 else 1),.034+.036*math.cos(q),.0) for q in[]] or [V3(-.088,.0,0),V3(-.090,.034,0),V3(-.086,.068,0),V3(0,.070,0),V3(.086,.068,0),V3(.091,.034,0),V3(.088,.0,0)],.0034,6,hexc(0x4a7ab0),angle=60);return m.finish(reach=.05)
def m_silk():
    m=Model('m_silk');folded(m,.160,.110,.044,3,0,0,lambda co,n:lerp(C(0x9a6ad8),C(0xf0dcff),.5+.5*math.sin(co.x*46+co.z*22+n.y*2)))
    P=[];m.loft([[V3(-.03+u*.02+q*.045,.046-.004*math.sin(q*3)+(.0 if u<.35 else 0),.050+.0) if u==0 else V3(-.03+q*.050+.012*u,max(.0008+.003*(1+math.sin(q*9)),.046*(1-sstep(.10,.75,u))),.050+.080*u) for q in[j/10*2-1 for j in range(11)]] for u in[i/9 for i in range(10)]],lambda co,n,t:lerp(C(0x8a5ac8),C(0xe8d0ff),.5+.5*math.sin(t*2.2)),caps=False,closed=False,angle=70);return m.finish(reach=.04)
def fluff(m,M,r,a,b,seed=0,sq=.8,seg=18,rows=10,am=.18,f=26): m.lathe([(r*math.sin(math.pi*i/rows),-r*sq*math.cos(math.pi*i/rows)) for i in range(rows+1)],seg,lambda co,n,t:lerp(C(a),C(b),sstep(-.35,.45,noise(co,f*2.4,seed)+.4*n.y)),deform=lambda v,q:v*(1+am*noise(v,f,seed)),M=M,angle=80)
def m_wool():
    m=Model('m_wool')
    for i,(x,y,z,r) in enumerate(((0,.046,0,.056),(-.052,.034,.014,.040),(.050,.036,.010,.042),(.004,.030,.050,.036),(-.006,.032,-.048,.036),(.018,.084,.006,.034))):fluff(m,TR(x,y,z),r,0xd8cbb4,0xfffcf4,i)
    return m.finish(reach=.05)
def yarnball(m,M,r,a,b,tail=True):
    ball(m,r*.97,hexc(a),M=M,seg=16,rows=10)
    for k,(ax,n) in enumerate(((V3(1,.2,.1),7),(V3(.1,1,.3),7),(V3(.2,.3,1),7))):
        ax.normalize();u=ax.orthogonal().normalized();w=ax.cross(u)
        for i in range(n):
            t=(i-(n-1)/2)*.19;rr=r*1.0*math.sqrt(max(0,1-t*t));lim=1.0+.012*k;m.tube([M@((ax*t*r+(u*math.cos(q)+w*math.sin(q))*rr)*lim) for q in[TAU*j/20*(1 if k==2 else .5)+(0 if k==2 else k*1.6) for j in range(21)]],r*.085,5,lambda co,nn,tt:lerp(C(a),C(b),.5+.5*nn.y),angle=70,ao=.7)
def m_yarn(): m=Model('m_yarn');yarnball(m,TR(0,.052,0),.052,0xb8a484,0xfff6e2);m.tube(spline([(.030,.010,.040),(.060,.003,.052),(.090,.003,.020),(.070,.003,-.020),(.100,.003,-.050)],6),.0044,6,hexc(0xf0e4ca),angle=60);return m.finish(reach=.04)
def g_wool():
    m=Model('g_wool');k=26
    for i in range(7):m.tube([V3(.066*math.sin(q)*(1+.05*(i%3)),.014+.010*(i//2)+.004*math.sin(q*2+i),(.036+.005*(i%3))*math.cos(q)) for q in[TAU*j/k for j in range(k+1)]],.0105,8,lambda co,n,t:lerp(C(0xa83a3a),C(0xf08a6a),.5+.5*n.y+.15*math.sin(t*2+co.x*300)),angle=70)
    m.tube([V3(.0+.017*math.sin(q)*.6,.030+.030*math.cos(q),.038+.020*math.sin(q)) for q in[TAU*j/16 for j in range(17)]],.0055,7,hexc(0xf4e4c0),angle=60);boxm(m,(.030,.002,.040),TR(.0,.004,.074)@RY(.3),0xf4ead0,.0005);return m.finish(reach=.05)
def m_dye():
    m=Model('m_dye')
    for x,z,c,c2,h in((-.044,.004,0xc8283a,0xff8a7a,.050),(.040,-.012,0x2a5ac8,0x8ac0ff,.056),(.006,.046,0xe8a81e,0xfff09a,.044)):
        pr=[(0,.0),(.026,.0),(.032,.012),(.032,h*.66),(.025,h*.85),(.029,h),(.025,h),(.022,h*.86)];M=TR(x,0,z);m.lathe(pr,20,lambda co,n,t,c=c,h=h:C(c) if (co.y>h*.55 and math.sin(t*1.7)+ (co.y-h*.7)*90>.2) else lerp(C(0xb89a74),C(0xf0dcb8),sstep(0,h,co.y)),M=M,angle=45);m.lathe([(.0235,h*.90),(.012,h*.93),(0,h*.935)],18,lambda co,n,t,c=c,c2=c2:lerp(C(c),C(c2),.5+.5*math.sin(t*.9)),M=M,angle=60)
        m.lathe([(.007,.0),(.006,.0022),(0,.003)],9,hexc(c),M=TR(x*1.5,0,z*1.5+.018),angle=60)
    return m.finish(reach=.05)
def amberlump(m,M,s,bug=False):
    ball(m,1,lambda co,n,t:lerp(C(0xa85210),C(0xffc04a),.45+.5*max(0,n.y))+C(0xffffff)*(.8*sstep(.90,.97,n.dot(V3(.45,.8,.4).normalized()))),M=M@Matrix.Diagonal((.050*s,.030*s,.038*s,1)),seg=16,rows=9)
def m_resin(): m=Model('m_resin');amberlump(m,TR(0,.026,0),1);amberlump(m,TR(.052,.016,.030),.55);amberlump(m,TR(-.050,.017,.026)@RY(.8),.6);leafy(m,TR(-.02,.004,-.03)@RY(-2.2),.05,.013);return m.finish(reach=.04)
# ---------- wood ----------
WD=lambda a,b,f=1:(lambda co,n,t:lerp(C(a),C(b),.5+.5*math.sin(co.x*330*f+2.4*noise(V3(co.x*2,co.y,co.z*.35),26))))
def m_plank():
    m=Model('m_plank')
    for x,y,z,ry,c in((-.036,.0,.0,.04,(0x9a6a38,0xd8a468)),(.038,.0,.006,-.05,(0x8a5c30,0xc8925a)),(.0,.020,-.004,.22,(0xa87440,0xe4b478))):m.box((.066,.018,.300),WD(*c),.003,M=TR(x,y+.009,z)@RY(ry))
    return m.finish(reach=.05)
def log(m,M,r,L,bark=(0x4a3222,0x86603c)):
    k=14;fz=lambda j,z:1+.07*math.sin(j*2.4+z*9)+.05*math.sin(j*5.1);m.loft([[V3(r*s*math.sin(TAU*j/k)*fz(j,z),r*s*math.cos(TAU*j/k)*fz(j,z),z*L/2) for j in range(k)] for z,s in((-1,.90),(-.97,1),(-.3,1.02),(.3,.98),(.97,1),(1,.90))],lambda co,n,t:(lambda q:lerp(C(0xd8a868),C(0xf6dca4),.5+.5*math.sin(math.hypot(q.x,q.y)/r*20)) if abs(q.z)>L*.487 and abs(n.dot((M.to_3x3()@V3(0,0,1))))>.6 else lerp(C(bark[0]),C(bark[1]),.5+.5*math.sin(t*2.9+q.z*18)))(M.inverted()@co),M=M,angle=38)
def m_wood():
    m=Model('m_wood')
    for x,y,ry,r in((-.036,.032,.03,.032),(.036,.030,-.05,.030),(.001,.086,.12,.031)):log(m,TR(x,y,0)@RY(ry),r,.230)
    for z in(-.06,.06):m.tube(spline([(-.070,.026,z),(-.050,.074,z),(-.018,.118,z),(.022,.117,z),(.054,.072,z),(.070,.026,z),(.036,-.001,z),(-.036,-.001,z),(-.070,.026,z)],4),.0040,6,hexc(0xd8b878),angle=60)
    return m.finish(reach=.05)
def m_shaft():
    m=Model('m_shaft')
    for i in range(12):a=i*2.4;d=.021*math.sqrt(i/11);m.tube([(d*math.sin(a),.026+d*math.cos(a),-.150+.006*(i%3)),(d*math.sin(a),.026+d*math.cos(a),.150+.006*(i%4))],.0050,7,lambda co,n,t:lerp(C(0xc08a50),C(0xf6d8a0),.5+.5*n.y),angle=60)
    for z in(-.08,.08):m.tube([V3(.0275*math.sin(q),.026+.0275*math.cos(q),z+.003*q/TAU) for q in[TAU*j/14 for j in range(29)]],.0032,6,hexc(0x9a4a30),angle=60)
    return m.finish(reach=.05)
def m_nails():
    m=Model('m_nails');rnd=random.Random(8);m.lathe([(0,.001),(.060,.002),(.070,.010),(.067,.0115),(.056,.006),(0,.005)],9,lambda co,n,t:C(0xb08a5c)*(1.1 if t%2 else .9),deform=lambda v,a:v*(1+.06*math.sin(a*4)),angle=25)
    for i in range(15):
        a=rnd.random()*TAU;d=.040*rnd.random()**.7;M=TR(d*math.sin(a),.012+.004*(i%5),d*math.cos(a))@RY(rnd.random()*TAU)@RX(math.pi/2+rnd.uniform(-.25,.12));I=lambda co,n,t:lerp(C(0x5a626e),C(0xc8d2dc),.5+.5*n.y);m.lathe([(0,-.030),(.0022,-.022),(.0026,.026),(.0062,.027),(.0066,.0300),(0,.0315)],6,I,M=M,angle=30)
    return m.finish(reach=.03)
def m_bowstring():
    m=Model('m_bowstring')
    for i in range(6):m.tube([V3((.046+.0032*(i%3))*math.sin(q),.0040+.0040*(i//2)+.0012*math.sin(q*3+i),(.046+.0032*(i%3))*math.cos(q)*.86) for q in[TAU*j/28 for j in range(29)]],.0020,5,lambda co,n,t:lerp(C(0xa89a78),C(0xfaf2dc),.5+.5*n.y),angle=60)
    m.tube([V3(.012*math.sin(q),.010+.012*math.cos(q),.040) for q in[TAU*j/14 for j in range(43)]],.0024,6,hexc(0x9a3a2e),angle=60);m.tube(spline([(.0,.006,.044),(.026,.003,.066),(.052,.003,.074),(.066,.003,.062),(.056,.003,.052),(.048,.003,.062)],5),.0020,5,hexc(0xf0e6cc),angle=60);return m.finish(reach=.03)
# ---------- stones ----------
def cutgem(m,M,r,n,a,b,h=.62,table=.55,girdle=.12,glint=True):
    pr=[(0,-r*h*1.05),(r*.98,-r*girdle*.5),(r,r*girdle*.5),(r*.78,r*.34),(r*table,r*.46),(0,r*.47)]
    m.lathe(pr,n,lambda co,nn,t:lerp(C(a),C(b),.28+.32*nn.y+.30*math.sin(t*2.63+nn.y*3)+.2*nn.x),M=M,angle=8,ao=.4)
    if glint:plate(m,starpts(r*.24,4,.22),0,.0006,hexc(0xffffff),M=M@TR(r*.36,r*.485,r*.10)@RX(-math.pi/2),bevel=0,ao=0)
G0=lambda r:TR(0,r*.60,0)@RX(.42)@RY(.2)
def _gem(name,n,a,b,r=.044,**k): m=Model(name);cutgem(m,G0(r),r,n,a,b,**k);return m.finish(reach=.03)
def gem_garnet(): return _gem('gem_garnet',8,0x3f0416,0xc23a5a)
def gem_ruby(): return _gem('gem_ruby',6,0xb0061c,0xff6a5e,.048,table=.62)
def gem_sapphire(): return _gem('gem_sapphire',10,0x0f2a9a,0x7ac0ff,.046)
def gem_diamond(): return _gem('gem_diamond',12,0x9ac8e8,0xffffff,.046,table=.5,h=.85)
def gem_jade():
    m=Model('gem_jade');ball(m,1,lambda co,n,t:lerp(C(0x1f7a4a),C(0x9af0b4),.35+.55*max(0,n.y)+.25*noise(co,40))+C(0xffffff)*(.75*sstep(.90,.97,n.dot(V3(.4,.85,.35).normalized()))),M=TR(0,.022,0)@Matrix.Diagonal((.046,.024,.034,1)),seg=22,rows=11);return m.finish(reach=.03)
def gem_pearl():
    m=Model('gem_pearl');ball(m,.030,lambda co,n,t:lerp(lerp(C(0xc8a8c8),C(0xe8f0f8),.5+.5*n.y),C(0xffe8f0),.5+.5*n.x)+C(0xffffff)*(.5*sstep(.86,.97,n.dot(V3(.4,.85,.35).normalized()))),M=TR(0,.036,0),seg=22,rows=14)
    for s in(1,):
        R=[]
        for k,h in((1,0),(.98,.006),(.70,.006),(.30,-.001)):R.append([V3(.062*k*math.sin(q)*(1+.05*(j%2)),.012*k*k+h*.4,.056*k*math.cos(q)*(1+.05*(j%2))-.006) for j,q in enumerate([TAU*i/26 for i in range(26)])])
        m.loft(R,lambda co,n,t:lerp(C(0x8a7a90),C(0xf4e4f0),(t%2)*.5+.3) if t<0 or t//1000<1 else lerp(C(0xf0c8d8),C(0xfff4fa),.5+.5*n.y),angle=30,ringtag=True)
    return m.finish(reach=.03)
def gem_star():
    m=Model('gem_star');rnd=random.Random(2);crystal(m,V3(0,.016,0),V3(.15,1,.05).normalized(),.034,rnd,0xf0c030,0xffffff,6,2.6);crystal(m,V3(.018,.012,.010),V3(.8,.8,.3).normalized(),.020,rnd,0xf0c030,0xfffbe0,6,2.4);crystal(m,V3(-.016,.012,.012),V3(-.8,.7,.4).normalized(),.022,rnd,0xf0c030,0xfffbe0,6,2.3)
    for x,y,z,r in((.05,.080,.02,.012),(-.045,.066,.03,.009),(.01,.108,.02,.008)):plate(m,starpts(r,4,.25),-.0008,.0008,hexc(0xfffbe8),M=TR(x,y,z)@RX(-.2),bevel=.0002,ao=0)
    return m.finish(reach=.03)
def gem_amber():
    m=Model('gem_amber');amberlump(m,TR(0,.030,0),1.05);
    P=lambda x,z:.030+.0315*math.sqrt(max(0,1-(x/.0525)**2-(z/.040)**2))+.0006
    ball(m,.0055,hexc(0x3a1a08),M=TR(-.004,P(-.004,.012),.012)@Matrix.Diagonal((1.7,.25,1,1)),seg=8,rows=5);ball(m,.0034,hexc(0x3a1a08),M=TR(.007,P(.007,.012),.012)@Matrix.Diagonal((1.1,.3,1,1)),seg=8,rows=5)
    for s in(-1,1):
        for k in(-.006,0,.005):m.tube([(-.003+k,P(-.003+k,.012),.012),(-.003+k*1.8,P(-.003+k*1.8,.012+s*.0105),.012+s*.0105)],.0007,4,hexc(0x3a1a08),ao=0)
    return m.finish(reach=.03)
GL=dict(r_flame=(0xff7a2a,[[(-.022,-.030),(-.020,.0),(-.004,.034),(.002,.006),(.014,.022),(.022,-.006),(.012,-.030),(-.022,-.030)]]),r_wind=(0x8af0e0,[[(-.028,.014),(.006,.016),(.020,.028),(.006,.034),(.0,.024)],[(-.028,.0),(.028,.0)],[(-.028,-.014),(.010,-.014),(.022,-.026),(.008,-.032)]]),
 r_stone=(0xe8d8a0,[[(0,.032),(.026,0),(0,-.032),(-.026,0),(0,.032)],[(-.013,.0),(.013,.0)]]),r_blood=(0xff4a5a,[[(0,.034),(.018,.002),(.018,-.016),(0,-.030),(-.018,-.016),(-.018,.002),(0,.034)],[(0,-.004),(0,-.018)]]),r_star=(0xfff08a,[[(0,.034),(0,-.034)],[(-.030,.017),(.030,-.017)],[(.030,.017),(-.030,-.017)]]))
def _rune(name):
    col,Ls=GL[name];m=Model(name);O=outline_full([(-.050,-.058),(.0,-.070),(.048,-.060),(.058,-.010),(.046,.052),(.006,.072),(-.044,.058),(-.058,.004)],3)
    m.loft([[V3(x*s,y,z*s) for x,z in O] for y,s in((0,.90),(.006,1),(.022,1.0),(.029,.92),(.031,.55),(.0315,.08))],lambda co,n,t:lerp(C(0x5a6072),C(0xa4acbc),.45+.5*n.y+.35*noise(co,50)),angle=35)
    for P in Ls:m.tube([V3(x,.0318,-z) for x,z in P],.0038,6,lambda co,n,t:C(col)*(1.0+.25*n.y),angle=60,ao=0)
    lay(m,TR(0,.004,0)@RX(.12));return m.finish(reach=.03)
def r_flame(): return _rune('r_flame')
def r_wind(): return _rune('r_wind')
def r_stone(): return _rune('r_stone')
def r_blood(): return _rune('r_blood')
def r_star(): return _rune('r_star')
# ---------- coin ----------
def coin(m,M,r,a,b,h=.0040,hole=False):
    m.lathe([(0,0),(r*.94,0),(r,.0008),(r,h-.0008),(r*.94,h),(r*.80,h),(r*.76,h-.0010),(0,h-.0010)],18,lambda co,n,t:lerp(C(a),C(b),.5+.5*n.y),M=M,angle=30);plate(m,starpts(r*.5,5,.5) if not hole else [(r*.3*math.sin(TAU*i/4),r*.3*math.cos(TAU*i/4)) for i in range(4)],0,.0012,hexc(a if hole else b),M=M@TR(0,h-.0012,0)@RX(-math.pi/2),bevel=.0003)
def coins(m,a,b,hole=False,seed=1):
    rnd=random.Random(seed)
    for i in range(6):coin(m,TR(-.024+rnd.uniform(-.002,.002),i*.0046,.004+rnd.uniform(-.002,.002))@RY(rnd.random()*6),.024,a,b,hole=hole)
    for i in range(3):coin(m,TR(.030+rnd.uniform(-.002,.002),i*.0046,-.012)@RY(rnd.random()*6),.024,a,b,hole=hole)
    coin(m,TR(.022,.012,.032)@RX(-.95)@RY(.4),.024,a,b,hole=hole);coin(m,TR(.056,.001,.026)@RY(1),.024,a,b,hole=hole);coin(m,TR(-.052,.001,.036)@RY(2),.024,a,b,hole=hole)
def gold(): m=Model('gold');coins(m,0xd8941a,0xffe27a);return m.finish(reach=.03)
def bonecoin(): m=Model('bonecoin');coins(m,0xa8946c,0xfaf0d4,True,4);return m.finish(reach=.03)
def x_tuppence():
    m=Model('x_tuppence');coin(m,TR(-.014,0,0),.026,0x9a5a30,0xe8a878);coin(m,TR(.020,.0042,.010)@RZ(-.10),.026,0x9a5a30,0xe8a878);return m.finish(reach=.03)
