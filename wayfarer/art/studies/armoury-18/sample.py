import sys; sys.path.insert(0,'/home/claude/hd')
from kit import *
def noise(v,f=1,s=0): 
    from mathutils import noise as N; return N.noise(Vector(v)*f+Vector((s,s*.7,-s)))
bpy.ops.wm.read_factory_settings(use_empty=True)
M=[]
# ---------------- apple
def apple(name='apple'):
    m=Model(name)
    prof=[(0,.0135),(.010,.0125),(.021,.006),(.031,.0012),(.042,.0035),(.0585,.013),(.0705,.031),(.0768,.054),(.0765,.077),(.0745,.099),(.067,.117),(.0545,.1285),(.041,.1315),(.028,.127),(.0165,.1165),(.008,.107),(0,.104)]
    pr=[(max(0,p.x),p.y) for p in spline(prof,2)]
    def lobes(v,a):
        lo=sstep(.055,.0,v.y); hi=sstep(.075,.13,v.y); r=math.hypot(v.x,v.z)
        k=1+(.018*lo+.010*hi)*math.cos(5*a+.4)+.014*math.cos(a-1)
        y=v.y+((.0030)*lo*-math.cos(5*a+.4)+0.0016*hi*math.cos(5*a+.4))*sstep(.01,.04,r)*sstep(.078,.05,r)
        y+=.004*hi*math.cos(a-1.2)
        return Vector((v.x*k,y,v.z*k))
    red,deep,gold,green=srgb(0xd63327),srgb(0x8e1a24),srgb(0xf0b440),srgb(0xa9b046)
    def skin(co,n,t):
        a=math.atan2(co.x,co.z); y=co.y; r=math.hypot(co.x,co.z)
        c=lerp(deep,red,sstep(.0,.085,y))
        sun=sstep(.2,1,math.cos(a-.75)*.5+.5)*sstep(.03,.09,y)
        c=lerp(c,srgb(0xe8552f),.55*sun)
        streak=.5+.5*math.sin(a*17+3*noise((math.sin(a)*2,0,math.cos(a)*2),1.3))
        if y>.1: c=lerp(c,gold,.85*sstep(.047-.022*(1-streak),.018,r)); c=lerp(c,green,.9*sstep(.026,.010,r))
        c=lerp(c,gold,.13*streak*sstep(.05,.12,y))
        if y<.03: c=lerp(c,srgb(0xc99a3c),.6*sstep(.03,.012,r))
        return c
    m.lathe(pr,40,skin,lobes,angle=70)
    # stalk, thick at the break
    st=spline([(0,.1,0),(.001,.118,0),(.005,.137,.001),(.013,.154,.001)],4)
    bark=lambda co,n,t: lerp(srgb(0x4a2c1c),srgb(0x8a5b34),sstep(.11,.155,co.y))*(1.35 if t==-2 else 1)
    m.tube(st,lambda u:.0036-.0009*math.sin(u*3)+.0032*u**5,9,bark,angle=45)
    # leaf with folded midrib and a curled tip
    n=13; rings=[]; wv=9
    for i in range(n):
        u=i/(n-1); w=.0205*math.sin(math.pi*min(1,u**.72))**.85+.0006
        c=Vector((.006+.062*u,.135+.026*math.sin(u*2.5)-.012*u*u,.003+.010*math.sin(u*2)))
        top=[];bot=[]
        for j in range(wv):
            q=2*j/(wv-1)-1; saw=1+.07*(i%2)*(abs(q)>.9)
            p=c+Vector((-.004*abs(q)*w/.02,.36*abs(q)*w-.0010*math.cos(abs(q)*9)*(1-u),q*w*saw))
            top.append(p+Vector((0,.0008,0))); bot.append(p-Vector((0,.0008,0)))
        rings.append(top+bot[::-1])
    def leaf(co,nn,t):
        j=t%(2*wv); q=abs((j+.5)/(wv-1)*2-1) if j<wv-1 else .5
        c=lerp(srgb(0x4f7d2c),srgb(0x9cc04a),sstep(.0,.065,co.x))
        if j in(3,4): c=lerp(c,srgb(0xd5dd83),.55)
        return c*(1 if nn.y>0 else .72)
    m.loft(rings,leaf,angle=60,ao=.5)
    # painted window highlight, laid on the skin
    def on(a,y):
        ys=[p[1] for p in pr]; i=max(k for k in range(len(pr)-1) if pr[k][1]<=y and pr[k][0]>.05 and k<len(pr)-10); u=(y-ys[i])/(ys[i+1]-ys[i]); r=lerp(pr[i][0],pr[i+1][0],u)+.0007
        return lobes(Vector((r*math.sin(a),y,r*math.cos(a))),a)
    for a0,y0,da,h in((.70,.0985,.17,.0085),(1.0,.086,.055,.0045)):
        V=[on(a0,y0)];F=[];k=18
        for j in range(k):
            t=TAU*j/k; V.append(on(a0+da*math.cos(t)+.12*math.sin(t)*da/.2,y0+h*math.sin(t)))
        F=[(0,1+j,1+(j+1)%k) for j in range(k)]
        ob=m.mesh(V,F,lambda co,n,t:srgb(0xffd9bd),angle=180,ao=0)
        # face outward
        p=ob.data.polygons[0]
        if p.normal.dot(Vector((math.sin(a0),0,math.cos(a0))))<0: ob.data.flip_normals()
    return m.finish(reach=.05)
# ---------------- stew
def wood(co,n,t,a=0x8f5a34,b=0xc98d55):
    ang=math.atan2(co.x,co.z); g=.5+.5*math.sin(co.y*420+2.2*math.sin(ang*2)+5*noise(co,18)); return lerp(srgb(a),srgb(b),.35+.4*sstep(.0,.1,co.y)+.22*g)
def bowl(m,broth,swirl):
    out=[(0,.006),(.040,.006),(.043,0),(.054,0),(.057,.006),(.056,.013),(.064,.018),(.086,.027),(.106,.043),(.119,.061),(.1235,.0665),(.1255,.0715),(.1235,.0765),(.1275,.083),(.1335,.091),(.1345,.0975),(.131,.1025),(.1255,.1025),(.121,.0985),(.117,.090),(.111,.076),(.10,.062)]
    def turn(v,a): 
        k=1+.006*math.cos(2*a+.5); return Vector((v.x*k,v.y+.0012*math.sin(3*a),v.z*k))
    def pw(co,n,t):
        c=wood(co,n,t); r=math.hypot(co.x,co.z)
        if .0655<co.y<.0775 and r>.12: c=lerp(c,srgb(0x3f7f80),.85)       # painted band in the turned groove
        if co.y>.098: c=c*1.22
        return c
    m.lathe(out,44,pw,turn,angle=38)
    def bc(co,n,t):
        r=math.hypot(co.x,co.z);a=math.atan2(co.x,co.z)
        s=.5+.5*math.sin(a*3+r*95+2*noise(co,22)); c=lerp(broth,swirl,.55*sstep(.45,.95,s)); return lerp(c,swirl*1.15,.7*sstep(.106,.115,r))
    R=[(0,.0845),(.018,.0848),(.036,.0845),(.054,.0848),(.072,.0845),(.088,.0848),(.101,.0846),(.110,.0852),(.1155,.0885)]
    m.lathe([(r,y) for r,y in R][::-1],44,bc,lambda v,a:v+Vector((0,.0012*math.sin(a*3+v.length*70),0)),angle=80,ao=1)
def at(x,y,z,rx=0,ry=0,rz=0,s=1): return Matrix.Translation((x,y,z))@Euler((rx,ry,rz),'YXZ').to_matrix().to_4x4()@Matrix.Scale(s,4)
def herb(m,x,z,ry,s,y=.0885):
    L=[]
    n=7;R=[]
    for i in range(n):
        u=i/(n-1); w=.0062*math.sin(math.pi*min(1,u**.7))+.0002
        c=(.024*u,.004*math.sin(u*3)); R.append([Vector((c[0],c[1]+.3*w,-w)),Vector((c[0],c[1],0)),Vector((c[0],c[1]+.3*w,w)),Vector((c[0],c[1]-.0008,0))])
    m.loft(R,lambda co,nn,t:lerp(srgb(0x4c8a34),srgb(0xa6cf57),sstep(0,.024,(co-Vector((x,y,z))).length))*(1 if nn.y>0 else .7),M=at(x,y,z,.1,ry,.15,s),angle=50,ao=.6)
def stew():
    m=Model('stew'); bowl(m,srgb(0x9c4a22),srgb(0xc87532)); top=.087
    r=random.Random(7)
    # carrot coins with a paler core and notched rim
    for x,z,rx,rz in((-.052,.034,.35,.25),(-.066,-.012,-.22,.42),(.018,.066,.42,-.12),(.030,-.062,-.3,.2),(-.018,-.078,-.35,.1)):
        c0=Vector((x,top+.004,z))
        def cp(co,n,t,c0=c0): return lerp(srgb(0xf7b14a),srgb(0xe06a1c),sstep(.0075,.0125,(co-c0).length))
        P=[(0,-.0042),(.0175,-.0042),(.0190,-.0028),(.0192,.0022),(.0176,.0042),(.0125,.0046),(.0085,.0040),(0,.0042)]
        m.lathe(P,20,cp,lambda v,a:Vector((v.x*(1+.05*math.cos(a*6)),v.y,v.z*(1+.05*math.cos(a*6)))),M=at(x,top+.0035,z,rx,r.random()*6,rz),angle=42)
    # potato: knife-cut blocks, softened
    for x,z,ry,s in((.052,.022,.5,1),(.003,.018,1.2,.92),(-.028,-.036,2.1,.95),(.066,-.030,.2,.86)):
        ob=m.box((.032,.022,.027),lambda co,n,t:lerp(srgb(0xe0b25a),srgb(0xfbe6a4),sstep(.083,.1,co.y)),bevel=.0052,segs=3,M=at(x,top+.0045,z,r.uniform(-.3,.3),ry,r.uniform(-.35,.35),s),angle=60)
    # braised beef: torn lumps
    for x,z,ry,s in((.022,-.018,.4,1.05),(-.040,.004,1.9,.9),(.040,.054,2.6,.85),(-.008,.052,.9,.8)):
        R=[]
        for i in range(9):
            v=i/8*math.pi; R.append([Vector((.0185*math.sin(v)**.7*math.cos(a)*(1+.16*math.sin(a*3+i)),-.0115*math.cos(v),.0135*math.sin(v)**.7*math.sin(a)*(1+.13*math.cos(a*2-i)))) for a in(TAU*j/14 for j in range(14))])
        m.loft(R,lambda co,n,t:lerp(srgb(0x4f2216),srgb(0xa1552f),(.5+.5*math.sin(co.x*330+co.z*210))*.7+.3*sstep(.085,.1,co.y)),M=at(x,top+.0045,z,r.uniform(-.3,.3),ry,.15,s),angle=48)
    # peas
    for x,z in((.070,.004),(.066,.012),(-.066,.052),(-.012,-.050),(.004,-.046),(.048,-.056),(-.076,.010),(.0,.036),(.028,.036),(.082,.030)):
        m.lathe([(0,-.0052),(.0032,-.0042),(.0050,-.0014),(.0050,.0014),(.0032,.0042),(0,.0052)],10,lambda co,n,t:lerp(srgb(0x4f7f2c),srgb(0xa8d24e),sstep(.085,.093,co.y)),M=at(x,top+.0014,z),angle=80)
    for x,z,ry,s in((.004,-.004,.6,1.1),(.008,-.010,2.4,1),(-.044,.062,3.6,.9),(.056,-.006,5,.95)): herb(m,x,z,ry,s,.096)
    # turned spoon, resting on the rim
    ph=spline([(.020,.083,-.045),(.052,.093,-.066),(.092,.112,-.092),(.135,.139,-.120),(.172,.164,-.144)],5)
    wd=lambda co,n,t:lerp(srgb(0x7a4526),srgb(0xd09a5e),.3+.55*sstep(.02,.17,co.x)+.12*math.sin(co.x*500))
    m.tube(ph,lambda u:.0052+.0022*math.sin(u*math.pi*.9)+.0030*math.exp(-((u-.93)/.05)**2)-.0022*max(0,(u-.96)/.04),10,wd,angle=50)
    return m.finish(reach=.05,strength=.62)
# ---------------- sword; zones 0 metal 1 grip 2 trim
def ringpts(y,rx,rz,seg,p=2.0):
    out=[]
    for j in range(seg):
        a=TAU*j/seg;c,s=math.cos(a),math.sin(a); out.append(Vector((rx*math.copysign(abs(c)**(2/p),c),y,rz*math.copysign(abs(s)**(2/p),s))))
    return out
def sword():
    m=Model('sword'); y0,y1=.104,.96
    st=[0,.02,.045,.06,.12,.2,.3,.4,.5,.6,.66,.70,.74,.80,.86,.91,.95,.98,1]
    R=[]
    for u in st:
        y=lerp(y0,y1,u)
        w=.0215 if u<.05 else lerp(.0305,.0265,sstep(.05,.45,u)) if u<.45 else lerp(.0265,.0285,sstep(.45,.7,u))
        if u>=.74: w=.0284*(1-((u-.74)/.26)**1.75)+.0002
        t=lerp(.0088,.0062,u)*(1 if u<.8 else max(.04,1-((u-.8)/.2)**2*.96)); f=sstep(.70,.62,u)*sstep(.03,.055,u)
        fl=lerp(t*.97,t*.38,f); e=.0014 if u<.05 else .0004
        X=[(w,e),(w*.66,t),(w*.34,t*1.02),(w*.24,fl),(-w*.24,fl),(-w*.34,t*1.02),(-w*.66,t),(-w,e)]
        R.append([Vector((x,y,z)) for x,z in X]+[Vector((-x,y,-z)) for x,z in X])
    def steel(co,n,t):
        j=t%8; u=(co.y-y0)/(y1-y0)
        b={0:1.22,6:1.22,7:1.3,1:.96,5:.96,2:.70,4:.70,3:.74}.get(j,1) if t>=0 else 1
        if j in(1,5,3): b*=1+.05*math.sin(co.y*60)                       # hand-forged ripple
        return b*lerp(.88,1.06,sstep(0,.5,u))
    m.loft(R,steel,zone=0,angle=8)
    # langet over the ricasso, both faces
    lg=[(-.0165,.104),(.0165,.104),(.0165,.124),(.0095,.136),(.0055,.152),(0,.168),(-.0055,.152),(-.0095,.136),(-.0165,.124)]
    for s in(1,-1):
        A=[Vector((x*s,y,s*.0065)) for x,y in lg];B=[Vector((x*s*.9,lerp(.128,y,.96),s*.0128)) for x,y in lg]
        m.loft([A,B],lambda co,n,t:1.0+.12*sstep(.11,.16,co.y),zone=2,bevel=.0012,angle=30)
        # sunk stud
        m.lathe([(.0068,0),(.0072,.0018),(.0058,.0030),(.0046,.0030),(.0034,.0046),(0,.0056)],12,lambda co,n,t:1.35 if abs(co.z)>.0158 else .72,zone=0,M=Matrix.Translation((0,.1175,s*.0122))@Matrix.Rotation(s*math.pi/2,4,'X'),angle=35)
    # crossguard: swept arms, waist, flared lobes
    P=[];sec=[]
    for i in range(25):
        u=i/12-1; a=abs(u); x=.112*u; y=.091+.020*a**2.2
        h=.0125+.0055*math.exp(-(a/.16)**2)-.0035*math.sin(a*math.pi*.85)+.0085*math.exp(-((a-.90)/.10)**2)-(.013*max(0,(a-.94)/.06)**2 if a>.94 else 0)
        d=.0125+.0070*math.exp(-(a/.18)**2)+.0045*math.exp(-((a-.90)/.10)**2)-(.011*max(0,(a-.94)/.06)**2 if a>.94 else 0)
        tilt=math.atan2(.020*2.2*a**1.2*math.copysign(1,u),.112)
        ring=[]
        for q in ringpts(0,1,1,12,3.2): 
            hh=q.x*max(.0015,h);ring.append(Vector((x-math.sin(tilt)*hh,y+math.cos(tilt)*hh,q.z*max(.0015,d))))
        sec.append(ring)
    m.loft(sec,lambda co,n,t:lerp(.82,1.14,sstep(.0,.105,abs(co.x)))*(1.08 if n.y>.5 else 1),zone=2,angle=34)
    for x in(-.063,.063):   # filed collars on the arms
        m.lathe([(.0125,-.0045),(.0150,-.0028),(.0150,.0028),(.0125,.0045)],14,lambda co,n,t:1.18,zone=2,M=Matrix.Translation((x,.0965,0))@Matrix.Rotation(math.copysign(.18,x),4,'Z')@Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Diagonal((.86,1,1.0,1)),angle=35)
    # ferrules
    fer=[(.0165,-.0075),(.0225,-.0065),(.0245,-.002),(.0225,.0015),(.0235,.004),(.0215,.0075),(.0165,.0080)]
    for y,s in((.0715,1),(-.0530,-1)): m.lathe([(r,y+s*q) for r,q in fer],20,lambda co,n,t:1.05,zone=2,angle=35)
    # leather grip: swelling core with an overlapping spiral wrap
    core=[]
    turns=7;seg=16;rows=turns*5
    for i in range(rows+1):
        y=lerp(-.0525,.0700,i/rows); sw=.0168+.0034*math.sin(math.pi*(i/rows))**.8
        ring=[]
        for j in range(seg):
            a=TAU*j/seg; ph=((y+.0525)/.1225*turns-j/seg)%1
            r=sw+.0021*(ph**.55 if ph<.82 else (1-ph)/.18*.9)
            ring.append(Vector((r*math.sin(a),y,r*math.cos(a)*.92)))
        core.append(ring)
    def lea(co,n,t):
        a=math.atan2(co.x,co.z)/TAU; ph=((co.y+.0525)/.1225*turns-a)%1
        return lerp(.62,1.28,sstep(.0,.75,ph))*(1 if ph<.86 else .6)
    m.loft(core,lea,zone=1,angle=70,ao=.8)
    # pommel: faceted wheel, inlaid boss, peened tang
    pm=[(.0,-.0195),(.018,-.0195),(.0275,-.0120),(.0305,-.0045),(.0305,.0045),(.0275,.0120),(.018,.0195),(0,.0195)]
    MP=Matrix.Translation((0,-.0840,0))@Matrix.Rotation(math.pi/2,4,'X')@Matrix.Rotation(math.pi/8,4,'Y')
    m.lathe(pm,8,lambda co,n,t:lerp(.86,1.16,sstep(-.115,-.06,co.y)),zone=2,M=MP,bevel=.0016,angle=30)
    for s in(1,-1):
        m.lathe([(.0145,-.001),(.0145,.0022),(.0125,.0034),(.0105,.0022),(.0060,.0048),(0,.0058)],16,lambda co,n,t:1.3 if abs(co.z)>.0222 else .75,zone=0,M=Matrix.Translation((0,-.0840,s*.0190))@Matrix.Rotation(s*math.pi/2,4,'X'),angle=32)
    m.lathe([(0,-.1200),(.0062,-.1190),(.0080,-.1155),(.0070,-.1110),(.0,-.1100)],12,lambda co,n,t:1.1,zone=0,angle=40)
    return m.finish(reach=.03,strength=.62)

