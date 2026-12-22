from parts import *
def bread(name='bread',long=1.62,cuts=(-.095,-.034,.030,.092)):
    m=Model(name);R=[];n=64;seg=28;L=.111*long
    crust,gold,dark,flour=srgb(0xb8691f),srgb(0xe9a94e),srgb(0x7d3f14),srgb(0xf8e3b0)
    slash=lambda p,c:(p.x-c)-.42*p.z
    for i in range(n+1):
        v=-math.cos(math.pi*i/n);x=v*L;r=max(.0004,(1-abs(v)**2.6)**.5);ring=[]
        for j in range(seg):
            a=TAU*j/seg;z=math.sin(a)*.098*r;y=math.cos(a);y=.050+(y*.076*r**.8 if y>0 else y*.049*r**.35);p=V3(x,max(.0015*(1+abs(v)),y),z)
            if y>.06:
                for c in cuts:
                    d=slash(p,c);w=sstep(.075,.05,abs(z))*r;p.y+=w*(-.0120*math.exp(-(d/.0065)**2)+.0085*math.exp(-((d-.018)/.011)**2))
            ring.append(p)
        R.append(ring)
    def cr(co,nn,t):
        c=lerp(dark,crust,sstep(.0,.045,co.y));c=lerp(c,gold,sstep(.05,.115,co.y)*(.62+.3*noise(co,26)))
        if co.y>.06:
            for k in cuts:
                w=sstep(.080,.055,abs(co.z))*math.exp(-(slash(co,k)/.0085)**2);c=lerp(c,flour,min(1,1.15*w))
        return c
    m.loft(R,cr,angle=80,ao=.7);return m.finish(reach=.03)
def bun():
    m=Model('bun');crust,gold,dark=srgb(0xc3742a),srgb(0xf0b458),srgb(0x7f4016)
    prof=[(0,.001),(.05,.001),(.083,.004),(.103,.018),(.1125,.041),(.110,.067),(.096,.093),(.071,.114),(.040,.1255),(0,.129)]
    pr=[(max(0,p.x),p.y) for p in spline(prof,3)]
    def cross(v,a):
        hi=sstep(.055,.1,v.y);d=min(abs(v.x),abs(v.z));return v+V3(0,-.007*hi*math.exp(-(d/.009)**2)+.003*hi*math.exp(-((d-.02)/.01)**2),0)
    def cr(co,n,t):
        c=lerp(dark,crust,sstep(0,.04,co.y));c=lerp(c,gold,sstep(.045,.12,co.y)*.85);d=min(abs(co.x),abs(co.z))
        return lerp(c,srgb(0xfff0c8),.95*sstep(.05,.075,co.y)*math.exp(-(d/.0085)**2))
    m.lathe(pr,48,cr,cross,angle=80,ao=.7);r=random.Random(3)
    for i in range(22):     # seeds pressed into the glaze
        a=r.random()*TAU;q=.030+.055*r.random();x,z=q*math.sin(a),q*math.cos(a)
        if min(abs(x),abs(z))<.014: continue
        k=min(range(18,len(pr)),key=lambda k:abs(pr[k][0]-q));y=pr[k][1]+.0015;tilt=sstep(.02,.1,q)*.75
        ball(m,.0043,hexc(0xfbe9bd),M=TR(x,y,z)@RY(a)@RX(tilt)@Matrix.Diagonal((.62,.5,1.15,1)),seg=6,rows=4,ao=.4)
    return m.finish(reach=.03)
def cheese():
    m=Model('cheese');rind,rl,paste,pd=srgb(0xd08a2c),srgb(0xf2bd4c),srgb(0xffe596),srgb(0xe9b64f)
    a0,a1=.18,1.02;n=40;prof=[(.108,0),(.120,.004),(.1255,.014),(.1275,.046),(.1255,.080),(.120,.0905),(.108,.0945)]
    R=[]
    for i in range(n+1):    # the wheel, less one wedge
        a=lerp(a1,a0+TAU,i/n);R.append([V3(0,.0945,0),V3(0,0,0)]+[V3(r*math.sin(a),y,r*math.cos(a)) for r,y in prof])
    def pt(co,nn,t):
        r=math.hypot(co.x,co.z)
        if t<0:return lerp(pd,paste,sstep(.0,.03,r)*sstep(.127,.112,r))
        c=lerp(rind,rl,sstep(.0,.08,co.y))
        if nn.y>.7:c=lerp(c,srgb(0xffd66e),.6*sstep(.112,.06,r)+.25*(.5+.5*math.sin(r*330)))
        return c
    m.loft(R,pt,caps=True,angle=35)
    for a,s in((a1,1),(a0,-1)):      # holes on the cut faces
        nrm=V3(math.cos(a),0,-math.sin(a))*(-s);
        for q,y,r in((.035,.030,.0085),(.062,.062,.0115),(.092,.034,.0095),(.088,.075,.0055),(.054,.018,.005)):
            q2=q if s>0 else .127-q*.9;c=V3(q2*math.sin(a),y,q2*math.cos(a))
            Q=Vector((0,1,0)).rotation_difference(nrm).to_matrix().to_4x4()
            m.lathe([(r*1.18,.0002),(r*1.05,.0013),(r*.92,.0005),(0,.0004)],14,lambda co,nn,t,c=c,r=r:lerp(srgb(0xb9771f),srgb(0xfff2bd),sstep(r*.85,r*1.05,(co-c).length)),M=TR(*c)@Q,angle=60,ao=.2)
    for y in(.0235,.0705):           # cloth-press rings
        R=[]
        for i in range(n+1):
            a=lerp(a1+.01,a0+TAU-.01,i/n);R.append([V3(r*math.sin(a),y+h,r*math.cos(a)) for r,h in((.125,-.004),(.1302,-.0025),(.1302,.0025),(.125,.004))])
        m.loft(R,hexc(0xb9702a),angle=40)
    # the maker's stamp, a small sun
    m.lathe([(.024,.0945),(.024,.0962),(.0205,.0962),(.0195,.0948)],24,hexc(0xb4691f),M=TR(-.045,0,-.035),angle=40)
    for i in range(8):m.box((.003,.0022,.010),hexc(0xb4691f),bevel=.0007,segs=1,M=TR(-.045,.0952,-.035)@RY(TAU*i/8)@TR(0,0,.0115))
    # and the wedge, pulled out a little
    c=(a0+a1)/2;n2=8;R=[]
    for i in range(n2+1):
        a=lerp(a0+.05,a1-.05,i/n2);R.append([V3(0,.0945,0),V3(0,0,0)]+[V3(r*math.sin(a),y,r*math.cos(a)) for r,y in prof])
    off=V3(.030*math.sin(c),0,.030*math.cos(c))
    m.loft(R,lambda co,nn,t:pt(co-off,nn,t),caps=True,angle=35,M=TR(*off))
    for y in(.0235,.0705):
        m.loft([[V3(r*math.sin(a),y+h,r*math.cos(a)) for r,h in((.125,-.004),(.1302,-.0025),(.1302,.0025),(.125,.004))] for a in[lerp(a0+.06,a1-.06,i/8) for i in range(9)]],hexc(0xb9702a),angle=40,M=TR(*off))
    return m.finish(reach=.05)
def turnip():
    m=Model('turnip');cream,pur,dk=srgb(0xf6ecd3),srgb(0xa2407f),srgb(0x6e2660)
    prof=[(0,-.004),(.0035,.006),(.007,.016),(.016,.026),(.036,.036),(.060,.053),(.0755,.078),(.0745,.101),(.060,.119),(.036,.128),(.016,.127),(0,.125)]
    pr=[(max(0,p.x),p.y) for p in spline(prof,3)]
    def sk(co,n,t):
        a=math.atan2(co.x,co.z);k=sstep(.062,.092,co.y+.010*math.sin(a*7+1)+.007*math.sin(a*13));c=lerp(cream,pur,k);c=lerp(c,dk,.55*sstep(.105,.128,co.y))
        ring=math.exp(-(((co.y*1000+2*math.sin(a*2))%17-8)/1.4)**2)*sstep(.07,.04,co.y);return lerp(c,srgb(0xc9ad85),.55*ring)
    m.lathe(pr,36,sk,lambda v,a:V3(v.x*(1+.02*math.cos(3*a))+.004*sstep(.03,-.004,v.y),v.y,v.z*(1+.02*math.cos(3*a))+.008*sstep(.03,-.004,v.y)),angle=80,ao=.7)
    for k in range(6):          # leaves on stout ribs
        a=TAU*k/6+.3*(k%2);ln=.105+.02*(k%3);out=.45+.2*(k%2);P=[]
        n=9;R=[]
        for i in range(n):
            u=i/(n-1);r=.010+out*ln*u**1.4;y=.122+ln*(u-.34*u**3);w=.003+.024*math.sin(math.pi*max(0,(u-.22)/.78)**.8)**.9*(1+.22*(-1)**i) if u>.22 else .0034
            if i==n-1:w=.0006
            R.append([V3(r-.25*w,y+.1*w,-w),V3(r+.0035,y,-w*.3),V3(r+.0035,y,w*.3),V3(r-.25*w,y+.1*w,w),V3(r-.003,y+.001,w*.3),V3(r-.003,y+.001,-w*.3)])
        G,H,rib=srgb(0x3f7a2c),srgb(0x8fbf45),srgb(0xdfe6a2)
        m.loft(R,lambda co,nn,t:lerp(G,H,sstep(.13,.23,co.y)) if t in(0,2,3,5) else lerp(rib,H,sstep(.15,.23,co.y)),M=RY(a),angle=50,ao=.7)
    ob=m.finish(reach=.05);return ob
def jam():
    m=Model('jam');a,b=srgb(0x6d1431),srgb(0xc9304a)
    prof=[(0,0),(.050,0),(.063,.003),(.0705,.012),(.0725,.026),(.0725,.092),(.0705,.106),(.062,.118),(.0585,.124),(.0585,.132)]
    def gl(co,n,t):
        an=math.atan2(co.x,co.z);c=lerp(a,b,sstep(.0,.11,co.y)*.8);c=lerp(c,srgb(0xe8566a),.35*sstep(.1,.4,noise(co,34)));c=lerp(c,srgb(0x4a0c22),.6*sstep(-.15,-.38,noise(co,34)))
        return lerp(c,srgb(0xf3a3a0),.8*sstep(.104,.112,co.y))
    m.lathe(prof,36,gl,angle=50,ao=.5)
    for a0,w,y0,y1 in((.95,.13,.022,.098),(1.22,.035,.034,.086)):     # window light on the glass
        P=[];n=10
        for i in range(n+1):
            v=i/n;k=w*math.sin(math.pi*min(1,max(.06,v if v>.5 else v)))**.35;y=lerp(y0,y1,v);P.append([V3(.0731*math.sin(a0+s*k),y,.0731*math.cos(a0+s*k)) for s in(-1,-.3,.3,1)])
        m.loft(P,hexc(0xffd9d2),caps=False,closed=False,angle=180,ao=0)
    # paper label
    P=[[V3(.0733*math.sin(q),y,.0733*math.cos(q)) for y in(.030,.034,.082,.086)] for q in[lerp(-.62,.42,i/12) for i in range(13)]]
    m.loft(P,lambda co,n,t:srgb(0xc8a05a) if t in(0,2) else srgb(0xfbf0d2),caps=False,closed=False,angle=20,ao=.3)
    for x,y,r in((-.17,.056,.0115),(.03,.0535,.0115)):
        ball(m,r,hexc(0xc22a44),M=TR(.0735*math.sin(x),y,.0735*math.cos(x))@RY(x)@Matrix.Diagonal((1,1,.16,1)),seg=12,rows=6,ao=.2)
    for x,dx in((-.17,.09),(.03,-.09)):
        m.tube([V3(.0745*math.sin(lerp(x,-.07,u)),lerp(.066,.0775,u**.6),.0745*math.cos(lerp(x,-.07,u))) for u in(0,.3,.6,1)],.0011,5,hexc(0x4f7a2c),ao=.2)
    # gingham cloth, gathered under twine
    n=48
    def cl(v,a):
        k=sstep(.128,.112,v.y);f=math.cos(a*12)*k;r=math.hypot(v.x,v.z)or 1;q=1+.085*f;return V3(v.x*q,v.y+.0035*k*math.cos(a*12+1.2)+(.003*math.cos(a*4)*k),v.z*q)
    def gh(co,nn,t):
        i,j=divmod(max(0,t),1000);s=(i%2)+((j//(4 if i<3 else 2))%2)
        return [srgb(0xfaf0da),srgb(0xe79a96),srgb(0xc43a45)][int(s)]
    pr=[(0,.1475),(.0125,.1475),(.025,.1472),(.0375,.1465),(.05,.145),(.059,.141),(.0625,.135),(.0615,.129),(.066,.121),(.0745,.111),(.082,.101),(.0805,.1005),(.073,.110),(.062,.122)]
    m.lathe(pr,n,gh,cl,angle=60,ao=.8,ringtag=True)
    m.lathe([(.0605+.0032*math.cos(q),.1285+.0032*math.sin(q)) for q in[TAU*i/6 for i in range(7)]],30,hexc(0xb98d4e),angle=80)
    for s in(1,-1):
        m.tube(spline([(0,.1285,.0645),(s*.011,.137,.069),(s*.021,.133,.071),(s*.013,.1255,.070),(0,.1285,.0655)],3),.0019,6,hexc(0xc99c5a),angle=80)
        m.tube(spline([(0,.1285,.0655),(s*.006,.118,.074),(s*.010,.104,.079)],3),.0017,5,hexc(0xc99c5a),angle=80)
    return m.finish(reach=.04)
def chowder():
    m=Model('chowder');bowl(m,srgb(0xe9cd94),srgb(0xfff3d2));top=.087;r=random.Random(5)
    for x,z,ry,s in((-.050,.020,.4,1.05),(.046,.040,2.6,.95),(.012,-.058,4.2,1)):       # clams, open
        for hn,tilt in((1,-.10),(-1,.42)):
            R=[];n=8
            for i in range(n):
                u=i/(n-1);R.append([V3(.0265*u*math.sin(a)*(1+.03*math.cos(a*9)),.0095*(1-(u)**2.2)*(1 if hn<0 else -1)+.0,.0245*u*math.cos(a)+.0245) for a in[lerp(-1.9,1.9,j/16) for j in range(17)]])
            def sh(co,nn,t,c=V3(x,top,z)):
                d=(co-c).length;return lerp(srgb(0x8d6f86),srgb(0xf7ead8),.5+.5*math.sin((t%16)*math.pi/2+.8))*lerp(1.05,.82,sstep(.02,.05,d))
            m.loft(R,sh,caps=False,closed=False,M=at(x,top+.0125,z,0,ry,0,s*1.2)@RX(-tilt),angle=80,ao=.7)
        ball(m,.011,grad(0xe39a55,0xffd39a,.085,.1),M=at(x,top+.0120,z,0,ry,0,s*1.2)@TR(0,0,.025)@Matrix.Diagonal((1.1,.55,.9,1)),seg=10,rows=6)
    for x,z,ry,s in((-.012,.050,.5,.9),(-.040,-.040,1.2,1),(.066,-.012,2.1,.9),(.012,.004,.1,.86)):
        m.box((.030,.021,.026),grad(0xe6c069,0xfff0b8,.083,.1),bevel=.0052,segs=2,M=at(x,top+.0035,z,r.uniform(-.3,.3),ry,r.uniform(-.3,.3),s),angle=60)
    for x,z,ry in((-.075,-.012,.3),(.034,-.028,1.4),(.030,.070,2.5),(-.022,-.074,.7)):   # crisp bacon, curled
        P=[[V3(lerp(-.017,.017,i/7),.0035*math.sin(i*1.7)+.001*q,w) for w,q in((-.0075,0),(-.0025,0),(.0025,0),(.0075,0),(.0075,1.4),(.0025,1.4),(-.0025,1.4),(-.0075,1.4))] for i in range(8)]
        m.loft(P,lambda co,nn,t:srgb(0xf0b48a) if t in(1,5) else srgb(0xa63a28),M=at(x,top+.0055,z,.1,ry,.1),angle=60)
    for i in range(16):
        a=r.random()*TAU;q=.02+.075*r.random();m.lathe([(.0034,-.001),(.0036,.001),(.0021,.001),(.0019,-.001)],8,hexc(r.choice((0x5f9a38,0x8cc152))),M=at(q*math.sin(a),top+.0022,q*math.cos(a),r.uniform(-.4,.4),0,r.uniform(-.4,.4)),angle=40,ao=.3)
    return m.finish(reach=.05,strength=.6)
def beans():
    m=Model('beans');bowl(m,srgb(0x6f2c18),srgb(0xa84c26));top=.0865;r=random.Random(11);pts=[]
    for i in range(400):
        a=r.random()*TAU;q=.098*math.sqrt(r.random());x,z=q*math.sin(a),q*math.cos(a)
        if all((x-X)**2+(z-Z)**2>.0225**2 for X,Z in pts) and len(pts)<34:pts.append((x,z))
    for i,(x,z) in enumerate(pts):
        A,B=[(0x5e1a16,0xb04a34),(0x7a2a18,0xcf6a3e),(0xc9a27a,0xf6e0bb)][0 if i%5<2 else 1 if i%5<4 else 2];R=[];n=8
        for k in range(n+1):
            v=k/n;th=lerp(-1.15,1.15,v);rr=.0068*max(.02,math.sin(math.pi*lerp(.03,.97,v)))**.55;c=V3(.0125*math.sin(th),0,.0125*math.cos(th)-.009);d=V3(math.sin(th),0,math.cos(th))
            R.append([c+d*rr*math.cos(q)+V3(0,rr*.9*math.sin(q),0) for q in[TAU*j/8 for j in range(8)]])
        m.loft(R,grad(A,B,.082,.0945),M=at(x,top+.0022+.003*r.random(),z,r.uniform(-.25,.25),r.random()*TAU,r.uniform(-.25,.25)),angle=80)
    for x,z,ry in((.030,.030,.3),(-.045,-.025,1.7)):      # a rasher end of pork
        m.box((.036,.016,.022),lambda co,nn,t:srgb(0xf6d2b0) if .0915<co.y<.0965 else srgb(0xb5533a),bevel=.004,segs=2,M=at(x,top+.006,z,.12,ry,-.1),angle=60)
    for x,z,ry,s in((.004,-.004,.6,1.1),(.0,-.012,2.6,1),(-.012,.0,4.4,.9)):herb(m,x,z,ry,s,.0985)
    # heel of bread stood in the rim
    P=[(-.036,-.030),(.036,-.030),(.040,.004),(.030,.024),(.010,.031),(-.014,.030),(-.032,.021),(-.040,.002)]
    M=at(.062,.112,-.074,-.28,-.7,.12)
    plate(m,P,-.007,.007,lambda co,nn,t:srgb(0xa85f22) if t>=0 else srgb(0xf7dda2),bevel=.0022,segs=1,M=M)
    return m.finish(reach=.05,strength=.6)
