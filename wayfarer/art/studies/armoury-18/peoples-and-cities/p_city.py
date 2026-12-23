# The towns of the Far Lands (Build 17.0): thirteen kinds of building for each of the twenty-four lands, from the ruler's keep to the shack
# under the wall, and that land's own town wall, tower and gate. One set of rules puts a building together (blocks, storeys, a roof, a door
# in the middle of the front at +z); what the walls, windows and roofs are made of is the land's. Zone 0 takes the wall colour of the
# house, zone 1 the roof colour. The sizes are those of js/cityplan.js (HALF). buildc.py bakes them, packprops.py writes city_LAND.bin.
from p_far import *
import p_kit as PK
INK=0x272236
import p_far as _F,p_civic as _C,p_dun as _D
# what a part is made of goes with its paint: 1 timber, 2 cut stone, 3 bark, 4 cloth, 5 straw, 6 metal, 7 plaster, 8 rock (js/props.js, STUFF)
CUR=[1]
def tag(f,k):f.stuff=k;return f
def like(a,f):return tag(f,getattr(a,'stuff',0))
_wd,_stn,_irn,_zp=PK.wd,PK.stn,PK.irn,PK.zp
def wd(h,*a,**k):return tag(_wd(h,*a,**k),CUR[0])
def stn(h,*a,**k):return tag(_stn(h,*a,**k),2)
def irn(*a,**k):return tag(_irn(*a,**k),6)
def brs(h=BR):return irn(h,1.2)
def zp(*a,**k):return tag(_zp(*a,**k),k.pop('stuff',4) if 0 else 4)
for _m in(PK,_F,_C,_D):
    for _n in('wd','stn','irn','brs'):
        if hasattr(_m,_n):setattr(_m,_n,globals()[_n])
WS=dict(logs=1,clap=1,hide=1,mat=1,blocks=2,gothic=2,rubble=8,marble=7,stucco=7,posts=7,plaster=7,adobe=7,timber=7,basalt=8,brass=6,felt=4,wax=0,stalk=0,bark=3)
RS=dict(tile=2,slate=2,pedi=2,pagoda=2,hip=2,witch=2,slab=2,tent=4,ribs=4,cap=0,leaf=1,flatdome=7,flat=7,snow=1,thatch=5,palm=5,hull=1,turf=0,crown=8,boiler=6,waxcomb=0,comb=2)
from p_civic import cloth,orient,finial,bigbell,lantern,gearp
LO=[0]                                                  # 1 while the version for far off is made: no small parts, few sides
from kit import Model as _M
class Dummy:
    pass
_o=dict(mesh=_M.mesh,lathe=_M.lathe,tube=_M.tube,box=_M.box,loft=_M.loft)
def _mesh(s,V,F,paint,zone=None,**k):
    if LO[0]:
        P=[V3(*v) for v in V];M=k.get('M');P=[M@p for p in P] if M else P;d=sorted(max(p[i] for p in P)-min(p[i] for p in P) for i in range(3))
        k['bevel']=0
        if d[2]<.55 or d[1]<.13 and d[2]<2.2:
            if not s.parts:_o['mesh'](s,V,F,paint,zone,**k)
            else:s.parts.append(s.parts[-1]);s._skip=getattr(s,'_skip',0)+1
            return s.parts[-1][0]
    return _o['mesh'](s,V,F,paint,zone,**k)
def _lathe(s,prof,seg,paint,**k):
    if LO[0]:
        if max(abs(r) for r,y in prof)<.16 and not k.get('zone') and max(y for r,y in prof)-min(y for r,y in prof)<2.5:s.parts.append(s.parts[-1]) if s.parts else 0;return s.parts[-1][0]
        seg=max(5,min(seg,9));prof=[prof[0]]+[prof[i] for i in range(1,len(prof)-1) if i%2==0 or len(prof)<6]+[prof[-1]] if len(prof)>5 else prof
    return _o['lathe'](s,prof,seg,paint,**k)
def _tube(s,path,rad,seg,paint,**k):
    if LO[0]:
        r=rad(.3) if callable(rad) else rad
        if r<.075:s.parts.append(s.parts[-1]) if s.parts else 0;return s.parts[-1][0]
        seg=4;path=[path[round(i*(len(path)-1)/3)] for i in range(4)] if len(path)>4 else path
    return _o['tube'](s,path,rad,seg,paint,**k)
def _box(s,size,paint,bevel=.004,**k):return _o['box'](s,size,paint,bevel=0 if LO[0] else bevel,**{q:v for q,v in k.items() if not(LO[0] and q=='segs')})
_M.mesh,_M.lathe,_M.tube,_M.box=_mesh,_lathe,_tube,_box
class St:                                         # how one land builds
    def __init__(s,**k):
        s.n=4;s.wc=None;s.tr=0x5a3c26;s.rc=None;s.win='sq';s.shut=None;s.dc=0x6a4426;s.da=0;s.base=0x8a8a92;s.skin='timber';s.roof='tile';s.rise=.92;s.fin=None;s.ch=1;s.jet=.0;s.acc=GOLD;s.gl=(0xffce78,0xfff0b8);s.keep='castle';s.tem='spire';s.wall='stone';s.ov=.42;s.flag=1;s.wk=(.66,1.10);s.hf=2.45
        s.__dict__.update(k)
STY=dict(
 frost=St(wc=0x7a5236,tr=0x4a3020,skin='logs',roof='snow',rise=1.0,dc=0x7a4a2a,base=0x7a7e88,fin='horns',keep='hall',tem='stave',wall='pale',acc=0x3a78a8),
 storm=St(wc=0x7a5a40,tr=0x4a3220,skin='clap',roof='hull',win='round',dc=0x3f6a72,da=1,base=0x6a6e78,fin='stem',keep='hall',tem='hallshrine',wall='ship',gl=(0xffb85a,0xffe8a8)),
 isles=St(wc=0x5a4a3a,tr=0x7a5232,skin='mat',roof='palm',shut=0x2f7fa8,dc=0x6a4a30,base=0x8a6a46,ch=0,keep='tiers',tem='tiers',wall='bamboo',acc=0xf08a6a),
 plains=St(n=12,wc=0xf0e8d2,tr=0xb8482e,skin='felt',roof='tent',win='dia',dc=0xc8402a,base=0x9a7a50,ch=0,keep='drums',tem='drumshrine',wall='hurdle'),
 sands=St(tr=0x6a4a30,skin='adobe',roof='flatdome',win='arch',dc=0x2f7a78,base=0xc8a870,ch=0,keep='palace',tem='dome',wall='mud'),
 canyon=St(wc=0xe2a270,tr=0x5a3a26,skin='adobe',roof='flat',dc=0x3f8f88,base=0xb8764a,ch=0,keep='palace',tem='dome',wall='mud2'),
 jungle=St(wc=0x98a68c,tr=0xb8c4a4,skin='blocks',roof='comb',win='slit',dc=0x7a4a2c,base=0x7a8870,ch=0,keep='tiers',tem='pyramid',wall='glyph',acc=0x2fa88a),
 river=St(wc=0xf4eee0,tr=0xa8322a,skin='posts',roof='pagoda',win='lat',dc=0xa8322a,base=0xb0aca0,ch=0,keep='tiers',tem='tiers',wall='coped'),
 fen=St(wc=0x5a4c3c,tr=0x3e3024,skin='mat',roof='palm',rc=0x8a8246,shut=0x4e5a34,dc=0x5a4028,base=0x5a4a38,ch=0,keep='tiers',tem='tiers',wall='stakes',acc=0xffa83a),
 peaks=St(wc=0x8a8a94,tr=0x5a3c28,skin='rubble',roof='slab',rise=.45,dc=0x8a4a2a,base=0x7a7a84,fin='flags',keep='castle',tem='tiers',wall='rubble'),
 fire=St(n=10,wc=0x302e36,tr=0x8a4230,skin='basalt',roof='crown',win='arch',dc=0x954634,da=1,base=0x24242a,ch=0,gl=(0xff8a2a,0xffd070),keep='drums',tem='drumshrine',wall='basalt',acc=0xff7a1a),
 sky=St(tr=0x8a5a34,skin='plaster',roof='hip',dc=0x3a6ea8,base=0xd8d0c0,fin='kite',ch=1,keep='castle',tem='spire',wall='rail'),
 dream=St(wc=0x9a7ac8,tr=0x5a3a8a,skin='plaster',roof='witch',win='arch',dc=0x2e2458,da=1,base=0xe4d8f4,fin='moon',ch=0,gl=(0xffd8f0,0xfff6ff),keep='castle',tem='spire',wall='pastel'),
 elder=St(wc=0xe0d4b4,tr=0x6a4a2c,skin='timber',roof='turf',win='round',dc=0x2f6a5a,da=1,base=0x9a9484,keep='hall',tem='hallshrine',wall='hedge',acc=0xc86a48),
 dead=St(wc=0x6a6572,tr=0x4a4654,skin='gothic',roof='slate',rc=0x4a4a58,rise=1.35,win='lancet',dc=0x34343e,da=1,base=0x55525e,fin='spike',ch=0,gl=(0x7affc0,0xd8ffe8),keep='castle',tem='spire',wall='iron',acc=0x9affc0),
 machine=St(n=8,wc=0xd09a3c,tr=0x5a4430,skin='brass',roof='boiler',win='round',dc=0x4a3626,base=0x6a5a48,ch=2,keep='drums',tem='drumshrine',wall='plate'),
 under=St(n=10,wc=0xeadfe0,tr=0x5a3a6a,skin='stalk',roof='cap',win='round',dc=0x6a3a8a,da=1,base=0x5a4e70,ch=0,gl=(0x5affc8,0xd8fff0),keep='drums',tem='drumshrine',wall='stal',acc=0x7affd8),
 shire=St(tr=0x6a4426,skin='timber',roof='thatch',shut=0x3f8a4a,dc=0x3f8a4a,da=1,base=0xb0a894,keep='castle',tem='spire',wall='flint'),
 empire=St(wc=0xf2ede0,tr=0xe0d8c4,skin='marble',roof='pedi',rc=None,rise=.5,win='arch',dc=0x8a5a34,base=0xe8e2d2,ch=0,keep='palace',tem='columns',wall='ashlar'),
 giant=St(n=10,wc=0x7a5232,tr=0x4a3220,skin='bark',roof='leaf',win='round',dc=0x7a4a2a,da=1,base=0x5a4030,ch=0,keep='drums',tem='drumshrine',wall='trunks',acc=0xffc860),
 bright=St(wc=0xfaf8f2,tr=0x2f74b8,skin='stucco',roof='flatdome',rc=0x3a86cc,win='sq',shut=0x2f74b8,dc=0x2f74b8,da=1,base=0xe8e4dc,ch=0,keep='palace',tem='columns',wall='white',acc=0xf07ab0),
 market=St(tr=0x5a3624,skin='timber',roof='tile',dc=0x2f7a78,base=0xb0a894,jet=.16,keep='castle',tem='spire',wall='brick'),
 godbones=St(wc=0x7a6250,tr=0xe8dfc8,skin='hide',roof='ribs',dc=0x5a3a30,base=0x9a948c,keep='hall',tem='hallshrine',wall='tusk',ch=0,acc=0xf0e8d4),
 hive=St(n=6,wc=0xf0b03a,tr=0x8a5a1c,skin='wax',roof='waxcomb',win='hex',dc=0x5a3818,base=0xc88a28,ch=0,gl=(0xffd860,0xfff6c0),keep='drums',tem='drumshrine',wall='wax'))
# ---------- small things ----------
wp=lambda S:(tag(zp(S.wk[0],S.wk[1],.05,2),WS[S.skin]),0) if S.wc is None else (tag(wd(S.wc,S.wk[0]+.02,S.wk[1]+.02,.06,2),WS[S.skin]),None)
rp=lambda S,k=1:(tag(zp(.60*k,1.16*k,.05),RS[S.roof]),1) if S.rc is None else (tag(wd(hx(S.rc,k)),RS[S.roof]),None)
def fb(m,M,s,p,h,bev=0,R=None,zone=None,paint=None):m.box(s,paint or (wd(h) if zone is None else zp()),bevel=bev,segs=1,M=M@TR(*p)@(R or I4),zone=zone)
def foot(S,w,d,g=0,n=None):
    a,b=w/2+g,d/2+g;n=n or S.n
    if n==4:return [(-a,b),(a,b),(a,-b),(-a,-b)]
    k=1/math.cos(math.pi/n);return [(a*k*math.sin(TAU*(i-.5)/n),b*k*math.cos(TAU*(i-.5)/n)) for i in range(n)]
def rings(m,R,paint,zone=None,angle=30,caps=True,ao=.18,**k):m.loft([[V3(*p) for p in r] for r in R],paint,zone=zone,angle=angle,caps=caps,ao=ao,**k)
def prism(m,S,w,d,y0,y1,paint,zone=None,g0=0,g1=0,cx=0,cz=0,n=None,**k):rings(m,[[(cx+x,y,cz+z) for x,z in foot(S,w,d,g,n)] for y,g in((y0,g0),(y1,g1))],paint,zone,**k)
def ringb(m,S,w,d,y,h,out,col,cx=0,cz=0,zone=None,paint=None,n=None):       # a band round a building
    pt=paint or (wd(col) if zone is None else zp());A=foot(S,w,d,-.02,n);B=foot(S,w,d,out,n);rings(m,[[(cx+x,y-h/2,cz+z) for x,z in A],[(cx+x,y-h/2,cz+z) for x,z in B],[(cx+x,y+h/2,cz+z) for x,z in B],[(cx+x,y+h/2,cz+z) for x,z in A]],pt,zone,caps=False,angle=20)
def sides(S,w,d,y,cx=0,cz=0,n=None):             # every face of a block: [matrix with its foot in the middle and +z outward, width, number]
    P=foot(S,w,d,0,n);out=[]
    for i in range(len(P)):
        (a,b),(c,e)=P[i],P[(i+1)%len(P)];l=math.hypot(c-a,e-b);out.append((TR(cx+(a+c)/2,y,cz+(b+e)/2)@RY(math.atan2(-(e-b),(c-a))),l,i))
    return out
def quad(m,P,paint,zone=None,up=None,**k):       # one flat piece, seen from the side `up` points to
    m.mesh([V3(*p) for p in P],[tuple(range(len(P)))],paint,zone=zone,ao=k.pop('ao',1),**k);orient(m.parts[-1][0],V3(*(up or (0,1,0))))
def patch(m,E0,E1,R0,R1,nr,nc,paint,zone=None,lift=.07,seed=1,rag=0,under=0x4a3222,cur=0,over=.28):     # courses of tiles from the eave E0-E1 up to R0-R1
    if LO[0]:nr,nc,rag,over=max(2,round(nr/2.6)),max(2,nc//4),0,.1
    E0,E1,R0,R1=[V3(*p) for p in(E0,E1,R0,R1)];N=(E1-E0).cross(R0-E0+(R1-E1)).normalized();N=N if N.y>0 or abs(N.y)<1e-4 else -N;rn=random.Random(seed)
    def pt(u,t,l):
        a=E0+(E1-E0)*u;b=R0+(R1-R0)*u;p=a+(b-a)*t+N*l;return p-V3(0,cur*math.sin(math.pi*t),0)
    for r in range(nr):
        t0=r/nr;t1=min(1,(r+1)/nr+over/nr);J=[rn.uniform(-rag,rag*.4) for _ in range(nc*2+1)] if rag else None;K=nc*(2 if rag else 1);br=[rn.uniform(.90,1.10) for _ in range(K+1)];A=[];B=[];D=[]
        for i in range(K+1):u=i/K;j=(J[i] if J else 0)/max(.5,(R0-E0).length);A.append(pt(u,t0+j,.0));B.append(pt(u,t0+j,lift));D.append(pt(u,t1,.012))
        m.loft([A,B,D],like(paint,lambda co,n,t,br=br:paint(co,n,t)*br[int(t)%len(br)]),zone=zone,closed=False,caps=False,angle=24);orient(m.parts[-1][0],N)
    if under is not None:quad(m,[pt(0,0,-.01),pt(1,0,-.01),pt(1,1,-.01),pt(0,1,-.01)],wd(under),up=tuple(-N))
def tubez(m,P,r,h,zone=None,paint=None,seg=6,k=1):tb(m,P,r,h,seg,k,paint,zone)
def lampS(m,S,p,s=1.0):
    if LO[0]:return
    lamp(m,p,S.gl[0],S.gl[1],s)
def flag(m,S,p,h=2.2,w=.85,l=.55,s=1):
    if LO[0]:
        x,y,z=p
        for q in(1,-1):_o['mesh'](m,[V3(x,y+h-.05,z),V3(x+w,y+h-.05-l*.42,z),V3(x,y+h-l*1.05,z)],[(0,1,2)],zp(.72,1.12,0),1,ao=0);orient(m.parts[-1][0],V3(0,0,q))
        _o['box'](m,(.17,h,.17),wd(S.tr),bevel=0,M=TR(x,y+h/2,z));return
    x,y,z=p;tubez(m,[(x,y,z),(x,y+h,z)],.035,S.tr);ball(m,.07,brs(),M=TR(x,y+h+.04,z),seg=7,rows=5);R=[[V3(x+.04+w*u,y+h-.08-l*v+.05*math.sin(u*5+v),z+.09*math.sin(u*6.5+v*1.2)*u) for u in(0,.25,.5,.75,1)] for v in(0,.5,1)]
    for q in(1,-1):m.loft([list(r) for r in R],zp(.72,1.12,0),zone=1,closed=False,caps=False,angle=60,ao=0);orient(m.parts[-1][0],V3(0,0,q))
def banner(m,S,M,w=.7,h=1.7,c=None):          # a long cloth hung on a wall
    fb(m,M,(w+.2,.06,.06),(0,.04,.10),S.tr);R=[[V3(-w/2+w*i/3,-h*v-(.18*h*(v>=1)*(1-abs(i-1.5)/1.5)*-1),.12+.03*math.sin(v*5+i)) for i in range(4)] for v in(0,.35,.7,1)];m.loft([[M@p for p in r] for r in R],zp(.72,1.12,0) if c is None else wd(c),zone=1 if c is None else None,closed=False,caps=False,angle=60,ao=.4);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1))
def awn(m,S,M,w=1.7,dep=.85,n=5,drop=.32):       # a striped awning on a wall, M at the middle of its top edge
    for i in range(n):
        x0=-w/2+w*i/n;x1=x0+w/n;tint=i%2==0;pt=zp(.70,1.16,0) if tint else wd(CRM,.72,1.06);z=1 if tint else None;P=[M@V3(*p) for p in((x0,0,.02),(x1,0,.02),(x1,-drop,dep),(x0,-drop,dep))];U=M.to_3x3()@V3(0,1,.4)
        quad(m,P,pt,z,U,ao=.5);quad(m,P,(lambda co,n,t,pt=pt:pt(co,-n,t)*.72),z,-U,ao=.5);L=[M@V3(*p) for p in((x0,-drop,dep),(x1,-drop,dep),((x0+x1)/2,-drop-.20,dep+.01))];quad(m,L,pt,z,M.to_3x3()@V3(0,0,1),ao=0);quad(m,L,pt,z,M.to_3x3()@V3(0,0,-1),ao=0)
    for s in(-1,1):m.tube([M@V3(s*w/2,-drop,dep-.03),M@V3(s*w/2,-drop*.2-.5,.03)],.022,5,irn())
# ---------- windows and doors ----------
def glass_(m,S,M,pts,gl):
    m.mesh([V3(x,y,.012) for x,y in pts],[tuple(range(len(pts)))],(lambda co,n,t:lerp(C(S.gl[1]),C(S.gl[0]),.42)) if gl else (lambda co,n,t:C(0x34465e)),M=M,ao=0);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1))
    if gl:lit(m,m.parts[-1][0])
def lq(m,M,w,h,z,c,li=0,x=0,y=0):       # one flat patch, for far off
    _o['mesh'](m,[V3(x-w/2,y-h/2,z),V3(x+w/2,y-h/2,z),V3(x+w/2,y+h/2,z),V3(x-w/2,y+h/2,z)],[(0,1,2,3)],(lambda co,n,t:C(c)) if not callable(c) else c,M=M,ao=0);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1))
    if li:lit(m,m.parts[-1][0])
def wn(m,S,M,w=.62,h=.74,gl=1):                 # M: the middle of the window on the face of the wall
    k=S.win;f=.075;fr=S.tr
    if LO[0]:
        w,h=(w*.62,h*1.35) if k=='lancet' else (.34,.66) if k=='slit' else (w*1.3,h*1.2) if k=='lat' else (w*1.1,w*1.1) if k in('round','hex','dia') else (w,h);lq(m,M,w+.24,h+.24,.03,wd(fr));lq(m,M,w,h,.05,(lambda co,n,t:lerp(C(S.gl[1]),C(S.gl[0]),.42)) if gl else 0x34465e,gl)
        if S.shut is not None and k=='sq':[lq(m,M,w*.44,h,.045,S.shut,0,s*(w*.5+f+w*.23)) for s in(-1,1)]
        return
    if k in('round','hex'):
        n=6 if k=='hex' else 12;r=min(w,h)*.60;ph=.5 if k=='hex' else 0;P=[(r*math.sin(TAU*(i+ph)/n),r*math.cos(TAU*(i+ph)/n)) for i in range(n)];glass_(m,S,M,P,gl);K=[[(q*x,q*y,z) for x,y in P] for q,z in((.98,.0),(1.0,.07),(1.26,.06),(1.30,.0))];m.loft([[M@V3(*p) for p in r_] for r_ in K],brs() if S.skin=='brass' else wd(fr),caps=False,angle=40)
        if k=='round':fb(m,M,(.03,r*2,.03),(0,0,.025),fr);fb(m,M,(r*2,.03,.03),(0,0,.025),fr)
        return
    if k=='dia':r=.30;glass_(m,S,M,[(0,r*1.3),(-r,0),(0,-r*1.3),(r,0)],gl);[fb(m,M,(r*1.75,.07,.06),(sx*r*.5,sy*r*.65,.02),fr,R=RZ(-sx*sy*.915)) for sx in(-1,1) for sy in(-1,1)];return
    if k=='slit':glass_(m,S,M,[(-.13,-.32),(.13,-.32),(.13,.32),(-.13,.32)],gl);fb(m,M,(.52,.13,.12),(0,.40,.04),fr);fb(m,M,(.42,.10,.10),(0,-.38,.03),fr);return
    if k in('arch','lancet'):
        if k=='lancet':w,h=w*.62,h*1.35
        A=[(w/2*math.cos(a),h/2+w*(.95 if k=='lancet' else .5)*math.sin(a)) for a in [math.pi*i/6 for i in range(1,6)]];glass_(m,S,M,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2)]+A+[(-w/2,h/2)],gl)
        for s in(-1,1):fb(m,M,(f,h+f,.08),(s*(w/2+f/2),0,.03),fr)
        m.tube([M@V3(x*(1+f/w),h/2+(y-h/2)*(1+f/w),.03) for x,y in [(w/2,h/2)]+A+[(-w/2,h/2)]],.045,4,wd(fr),angle=20);fb(m,M,(w+.26,.09,.15),(0,-h/2-.05,.05),fr);fb(m,M,(.028,h+w*.4,.03),(0,w*.15,.02),fr);fb(m,M,(w,.028,.03),(0,h*.1,.02),fr)
    elif k=='lat':
        w,h=w*1.35,h*1.25;glass_(m,S,M,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],gl);[fb(m,M,(.05,h+.1,.06),(s*w/2,0,.02),fr) for s in(-1,1)];[fb(m,M,(w+.1,.05,.06),(0,s*h/2,.02),fr) for s in(-1,1)];[fb(m,M,(.03,h,.035),(x*w/4,0,.02),fr) for x in(-1,0,1)];[fb(m,M,(w,.03,.035),(0,y*h/4,.02),fr) for y in(-1,0,1)];return
    else:
        glass_(m,S,M,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],gl);[fb(m,M,(f,h+f*2,.09),(s*(w/2+f/2),0,.03),fr) for s in(-1,1)];fb(m,M,(w+.24,.09,.15),(0,-h/2-.05,.05),fr);fb(m,M,(w+.20,.08,.11),(0,h/2+.04,.04),fr);fb(m,M,(.028,h,.03),(0,0,.02),fr);fb(m,M,(w,.028,.03),(0,0,.02),fr)
    if S.shut is not None and k=='sq':[fb(m,M,(w*.44,h+.03,.04),(s*(w*.5+f+w*.23),0,.035),S.shut,.006) for s in(-1,1)]
def dr(m,S,M,h=1.82,w=1.0,dbl=0):
    if LO[0]:w*=1.7 if dbl else 1;lq(m,M,w+.3,h+.2,.07,wd(S.tr),0,0,h/2+.1);lq(m,M,w,h,.09,wd(S.dc),0,0,h/2);return
    if S.win=='slit' or S.skin=='posts':a=0
    else:a=S.da
    dor(m,.045,h,w*(1.7 if dbl else 1),S.dc,S.tr if S.skin not in('stucco','marble') else (S.tr if S.skin=='stucco' else GOLD),a,R=M)
    if dbl:fb(m,M,(.05,h+(w*.8 if a else 0),.05),(0,(h+(w*.8 if a else 0))/2,.06),hx(S.dc,.6))
# ---------- what the walls are made of: M at the foot of a face, w wide, H high, fl storeys ----------
def skin(m,S,M,w,H,fl,i,seed=0):
    if LO[0]:
        k=S.skin;tr=S.tr;hf=H/fl
        if k in('timber','posts','plaster','mat'):
            c=max(1,round(w/(1.55 if k=='timber' else 1.7))) if k!='plaster' else 1;[lq(m,M,.15,H,.03,wd(tr),0,-w/2+.06+(w-.12)*j/c,H/2) for j in range(c+1)];[lq(m,M,w,.15,.035,wd(tr),0,0,min(H-.08,max(.08,f*hf))) for f in range(fl+1)]
        elif k in('blocks','gothic','marble','rubble','stucco'):[lq(m,M,w,.18,.035,stn(tr),0,0,y) for y in([.10,H-.12]+[f*hf for f in range(1,fl)])]
        elif k=='logs':[lq(m,M,w+.1,.13,.05,wd(hx(S.wc,.72)),0,0,H*(j+.5)/6) for j in range(6)]
        elif k in('clap','hide'):[lq(m,M,w,.10,.05,wd(hx(S.wc,.74)),0,0,H*(j+.5)/5) for j in range(5)]
        elif k=='basalt':lq(m,M,w,.12,.05,S.acc,0,0,.10);glo(m,m.parts[-1][0])
        elif k=='brass':[lq(m,M,w,.13,.04,irn(0xa8742a),0,0,y) for y in(.1,H-.1,H/2)]
        return
    k=S.skin;rn=random.Random(i*7+seed+int(w*10));tr=S.tr;hf=H/fl;CUR[0]=dict(blocks=2,gothic=2,rubble=8,marble=7,stucco=7,basalt=8,bark=3).get(k,1);skin_(m,S,M,w,H,fl,i,k,rn,tr,hf);CUR[0]=1
def skin_(m,S,M,w,H,fl,i,k,rn,tr,hf):
    if k=='logs':
        st=.27 if H<6 else .34;n=round(H/st);[tb(m,[M@V3(-w/2-.14,(j+.5)*H/n,.02),M@V3(w/2+.14,(j+.5)*H/n,.02)],H/n*.54,vr(S.wc,.12),6,1) for j in range(n)]
    elif k=='timber':
        c=max(1,round(w/1.55));[fb(m,M,(.13,H,.07),(-w/2+.05+(w-.1)*j/c,H/2,.02),tr) for j in range(c+1)]
        for f in range(fl+1):fb(m,M,(w+.06,.14,.09),(0,min(H-.07,max(.07,f*hf)),.03),tr)
        for f in range(fl):
            for j in range(c):
                if rn.random()<.42 and (f or i):x0=-w/2+.05+(w-.1)*(j+.5)/c;s=rn.choice((-1,1));fb(m,M,(.09,hf*.96,.05),(x0,(f+.5)*hf,.012),tr,R=RZ(s*math.atan2((w-.1)/c-.1,hf)))
    elif k in('clap','hide'):
        n=max(3,round(H/.42));[fb(m,M,(w+.02,H/n-.02,.05),(0,(j+.5)*H/n,.012),vr(S.wc,.13),R=RX(.05)) for j in range(n)];[fb(m,M,(.15,H,.10),(s*(w/2-.04),H/2,.03),tr) for s in(-1,1)]
        if k=='hide':[tb(m,[M@V3(x,0,.10),M@V3(x*1.03,H*.55,.20),M@V3(x*.98,H,.06)],.07,tr,6,3) for x in ((-w*.5,w*.5) if w<5 else (-w*.5,-w*.17,w*.17,w*.5))]
    elif k=='mat':
        [fb(m,M,(.11,H,.09),(x,H/2,.02),tr) for x in [-w/2+.04+(w-.08)*j/max(1,round(w/1.7)) for j in range(max(1,round(w/1.7))+1)]];[fb(m,M,(w,.10,.08),(0,y,.02),tr) for y in [.06]+[f*hf for f in range(1,fl)]+[H-.06]];n=round(w/.42);[fb(m,M,(.03,H,.025),(-w/2+w*(j+.5)/n,H/2,.005),hx(S.wc,1.35)) for j in range(n)]
    elif k=='adobe':
        n=max(2,round(w/1.15));[tb(m,[M@V3(-w/2+w*(j+.5)/n,H-.34,-.05),M@V3(-w/2+w*(j+.5)/n,H-.34,.34)],.075,0x7a5434,6,1) for j in range(n)] if i in(0,2) or w>5 else 0
        for _ in range(3):x,y=rn.uniform(-w*.42,w*.42),rn.uniform(.3,H-.6);fb(m,M,(.34,.13,.02),(x,y,.0),hx(S.wc or 0xd8b890,.86)) if S.wc else fb(m,M,(.34,.13,.02),(x,y,.0),0,zone=0,paint=lambda co,n,t:.72)
    elif k in('blocks','gothic','stone'):
        bh=.52;n=max(2,round(H/bh));[fb(m,M,(.52 if j%2 else .36,H/n-.03,.10),(s*(w/2-(.26 if j%2 else .18)+.02),(j+.5)*H/n,.012),vr(tr,.10),.012) for j in range(n) for s in(-1,1)] if w>2.2 else 0
        for _ in range(int(w*H*.24)):x,y=rn.uniform(-w*.36,w*.36),(rn.randrange(n)+.5)*H/n;fb(m,M,(rn.uniform(.45,.8),H/n-.05,.05),(x,y,.0),vr(S.wc,.14))
        if k=='gothic':
            fb(m,M,(w+.1,.12,.12),(0,H-.10,.03),tr);[fb(m,M,(w,.10,.08),(0,f*hf,.02),tr) for f in range(1,fl)]
            if w>4.5:[(fb(m,M,(.42,H*.72,.46),(x,H*.36,.20),vr(S.wc,.05),.02),fb(m,M,(.42,.55,.40),(x,H*.72+.14,.10),tr,.01,RX(-.55))) for x in [-w/2+w*j/max(2,round(w/3.2)) for j in range(max(2,round(w/3.2))+1)]]
        if k=='blocks':fb(m,M,(w+.16,.16,.14),(0,H-.08,.04),tr,.02);[fb(m,M,(w+.08,.12,.10),(0,f*hf,.03),tr,.01) for f in range(1,fl)]
    elif k=='rubble':
        n=min(26,int(w*H*.62))
        for _ in range(n):x,y=rn.uniform(-w*.47,w*.47),rn.uniform(.12,H-.12);cc=vr(S.wc,.16);fb(m,M,(rn.uniform(.40,.80),rn.uniform(.26,.42),.13),(x,y,.0),cc,0,RZ(rn.uniform(-.12,.12)))
        q=.36 if H<4 else .52;[fb(m,M,(.44,q-.05,.17),(s*(w/2-.14),q*(j+.5),.0),vr(S.wc,.14)) for s in(-1,1) for j in range(int(H/q))] if w>2.2 else 0
    elif k=='marble':
        c=max(1,round(w/1.7));fb(m,M,(w+.10,.20,.12),(0,.10,.03),tr,.01);fb(m,M,(w+.12,.26,.14),(0,H-.13,.04),tr,.01);[fb(m,M,(w+.06,.12,.09),(0,f*hf,.03),tr) for f in range(1,fl)]
        for j in range(c+1):x=-w/2+.10+(w-.2)*j/c;fb(m,M,(.24,H-.46,.09),(x,H/2-.03,.02),S.wc);fb(m,M,(.34,.12,.13),(x,H-.32,.03),tr)
    elif k=='posts':
        c=max(1,round(w/1.7));[tb(m,[M@V3(-w/2+w*j/c,.0,.05),M@V3(-w/2+w*j/c,H,.05)],.095,tr,7,1) for j in range(c+1)];fb(m,M,(w+.1,.15,.13),(0,H-.09,.04),tr);[fb(m,M,(w,.13,.11),(0,f*hf,.04),tr) for f in range(1,fl)];[fb(m,M,(w,.06,.07),(0,(f+1)*hf-.42,.03),GOLD,paint=brs()) for f in range(fl)]
    elif k=='plaster':[fb(m,M,(.16,H,.11),(s*(w/2-.03),H/2,.02),tr) for s in(-1,1)];[fb(m,M,(w,.13,.09),(0,y,.02),tr) for y in [H-.07]+[f*hf for f in range(1,fl)]]
    elif k=='stucco':[fb(m,M,(w+.06,.12,.10),(0,f*hf,.03),0xffffff,.02) for f in range(1,fl)]
    elif k=='basalt':
        n=max(1,round(w/.62));[m.lathe([(0,0),(w/n*.60,0),(w/n*.60,q),(w/n*.42,q+.10),(0,q+.10)],6,stn(vr(S.wc,.16),.6,1.5),M=M@TR(-w/2+w*(j+.5)/n,0,-.10),angle=20) for j in range(n) for q in [H-rn.uniform(.0,.5)]]
        glo(m,m.parts[-1][0]) if 0 else None;fb(m,M,(w+.1,.10,.10),(0,.10,.14),S.acc);glo(m,m.parts[-1][0])
    elif k=='brass':
        [fb(m,M,(.13,H,.08),(s*(w/2-.02),H/2,.02),0xa8742a,paint=irn(0xa8742a)) for s in(-1,1)];[fb(m,M,(w,.12,.09),(0,y,.03),0xa8742a,paint=irn(0xa8742a)) for y in [.10,H-.08]+[f*hf for f in range(1,fl)]+[(f+.5)*hf for f in range(fl)]]
    elif k=='wax':
        for f in range(fl):
            for _ in range(int(w/1.0)):
                x,y=rn.uniform(-w*.34,w*.34),f*hf+rn.choice((.55,1.2,1.85))*hf/2.45;r=.26
                if abs(x)<.75 and f==0 and i==0:continue
                K=[[(q*r*math.sin(TAU*(j+.5)/6)+x,q*r*math.cos(TAU*(j+.5)/6)+y,z) for j in range(6)] for q,z in((1.15,0),(1.0,.07),(.78,.02))];m.loft([[M@V3(*p) for p in R] for R in K],lambda co,n,t:C(0xffc850)*lerp(.7,1.2,sstep(-.5,.9,n.y+n.z*.4)),caps=False,angle=30);m.mesh([V3(*p) for p in K[2]],[tuple(range(6))],flat3(rn.choice((0xc87a18,0xffe08a,0xa8640f))),M=M,ao=0);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1))
        fb(m,M,(w,.16,.10),(0,H-.08,.03),0xffc850,.02)
    elif k=='bark':
        n=max(1,round(w/.8));[m.tube([M@V3(-w/2+w*(j+rn.uniform(.2,.8))/n,-.2,.12),M@V3(-w/2+w*(j+.5)/n,H*.4,.03),M@V3(-w/2+w*(j+rn.uniform(.2,.8))/n,H,.02)],lambda u:.16*(1-.5*u),5,wd(vr(S.wc,.16)),angle=50) for j in range(n)]
# ---------- roofs: over a block w by d whose walls end at y; they give back the height of the top ----------
def gabled(m,S,w,d,y,cx,cz,axis,cover,rise,ov,front=1):      # two slopes; `axis` is the way the ridge runs
    if axis=='x':Q=TR(cx,0,cz)@RY(math.pi/2);a,b=d/2,w/2
    else:Q=TR(cx,0,cz);a,b=w/2,d/2
    h=a*rise;sl=h/a;P=lambda x,yy,z:tuple(Q@V3(x,yy,z));pr,zr=rp(S);ts=.52 if a<2.6 else .72 if a<4 else .9;L=math.hypot(a+ov,(a+ov)*sl);nr=max(3,round(L/ts));nc=max(4,round((b*2+ov)/ts*.9));oz=ov*.9;pw,zw=wp(S)
    for s in(-1,1):       # the gables, front and back
        m.mesh([V3(*P(-a,y-.02,s*b)),V3(*P(a,y-.02,s*b)),V3(*P(0,y+h,s*b))],[(0,1,2)],pw,zone=zw,ao=.18);orient(m.parts[-1][0],Q.to_3x3()@V3(0,0,s));G=Q@TR(0,y,s*b)@RY(0 if s>0 else math.pi)
        if S.skin in('timber','plaster'):fb(m,G,(.12,h*.94,.06),(0,h*.47,.015),S.tr);[fb(m,G,(.09,h*.62,.05),(q*a*.40,h*.27,.012),S.tr,R=RZ(q*.55)) for q in(-1,1)] if S.skin=='timber' else 0
        if S.skin in('logs','clap','hide','mat'):[fb(m,G,(.24,h*(1-abs(j)/4)-.06,.05),(j*a*2/8,h*(1-abs(j)/4)/2,.02),vr(S.wc,.14)) for j in range(-3,4)]
        if (h>1.5 and cover!='snow' or h>2.2) and S.roof!='pedi':wn(m,S,G@TR(0,h*.34,.02),.44,.48,s>0)
    for s in(-1,1):
        e=lambda z:P(s*(a+ov),y-ov*sl,z);t=lambda z:P(0,y+h,z)
        if cover in('tile','slate'):patch(m,e(-b-oz),e(b+oz),t(-b-oz),t(b+oz),nr,nc,pr,zr,.075,seed=int(w*9+s))
        elif cover=='thatch':patch(m,e(-b-oz),e(b+oz),t(-b-oz),t(b+oz),3,max(5,nc-2),tag(wd(S.rc or 0xdcae42,.62,1.14,.10,7),5),None,.20,seed=int(w*5+s),rag=.10,under=0x8a6a2a,over=.5)
        elif cover=='snow':
            patch(m,e(-b-oz),e(b+oz),t(-b-oz),t(b+oz),max(2,nr-2),nc,wd(0x5a4634),None,.08);R=[];n=6
            for i in range(n+1):
                z=-b-oz+.04+(2*b+2*oz-.08)*i/n;q=.05+.10*random.Random(i*3+s).random();N=Q.to_3x3()@V3(s*sl,1,0).normalized();f=lambda u,l:Q@V3(s*(a+ov)*(1-u),y-ov*sl+(h+ov*sl)*u,z)+N*l;R.append([f(q,.07),f(q,.17),f(q+.10,.30),f(.55,.30),f(1,.26)])
            m.loft(R,lambda co,n,t:C(0xf4faff)*lerp(.72,1.05,sstep(-.6,.8,n.y)),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,1,0))
            for g in(0,-1):quad(m,[R[g][0],R[g][1],R[g][2],R[g][4],Q@V3(0,y+h+.05,R[g][0].z if axis!='x' else 0)] if 0 else [R[g][k] for k in range(5)],lambda co,n,t:C(0xe4eef8),up=tuple(Q.to_3x3()@V3(0,0,1 if g else -1)))
        elif cover=='hide':patch(m,e(-b-oz),e(b+oz),t(-b-oz),t(b+oz),max(2,nr-2),max(3,nc//2),pr,zr,.05,seed=int(w*3+s),rag=.05)
        elif cover=='slab':patch(m,e(-b-oz),e(b+oz),t(-b-oz),t(b+oz),max(2,nr//2),max(3,nc//2),wd(0x54545e,.62,1.3),None,.12,seed=int(w+s))
    rc=(None,zr) if cover in('tile','hide') and S.rc is None else (S.tr if cover not in('slab','snow','thatch') else 0x5a4634 if cover!='thatch' else 0xb88a30,None)
    if cover!='snow':tb(m,[P(0,y+h+.04,-b-oz-.03),P(0,y+h+.04,b+oz+.03)],.085 if cover!='thatch' else .19,rc[0] or 0,6,1,None if rc[0] else zp(.7,1.2,0),rc[1])
    if cover not in('thatch','slab'):
        for z in(-b-oz,b+oz):[tb(m,[P(s*(a+ov+.04),y-ov*sl+.02,z),P(0,y+h+.06,z)],.055,S.tr,5,1) for s in(-1,1)]
    if S.fin=='horns':
        for z in(-1,1):[tb(m,[P(s*.10,y+h-.10,z*(b+oz)),P(-s*.36,y+h+.52,z*(b+oz+.05)),P(-s*.62,y+h+.60,z*(b+oz+.12))],.065,S.tr,6,3) for s in(-1,1)]
    if S.fin=='spike':[ro(m,[(.10,0),(.13,.08),(.04,.22),(.05,.30),(0,.85)],P(0,y+h+.05,z*(b+oz-.05)),0x3a3a44,6,irn(0x3a3a44)) for z in(-1,1)]
    if S.fin=='flags':
        A=V3(*P(0,y+h+.10,-b-oz));B=V3(*P(0,y+h+.10,b+oz));tb(m,[A,A+V3(0,.9,0)],.03,S.tr,5,1);tb(m,[B,B+V3(0,.9,0)],.03,S.tr,5,1);A.y+=.9;B.y+=.9;n=max(4,round((B-A).length/.55));f=lambda u:A+(B-A)*u-V3(0,.35*math.sin(math.pi*u),0);tb(m,[f(i/8) for i in range(9)],.010,CRM,3,1)
        X=(B-A).normalized()
        for i in range(n):p=f((i+.5)/n);c=[0xd83a2e,0xf0b83a,0x3a8a4a,0x3a6ab8,0xf4f0e6][i%5];W_=[p-X*.17,p+X*.17,p+X*.15-V3(0,.34,0),p-X*.15-V3(0,.34,0)];U=X.cross(V3(0,1,0));quad(m,W_,flat3(c),up=tuple(U),ao=0);quad(m,W_,flat3(hx(c,.86)),up=tuple(-U),ao=0)
    return y+h
def hipped(m,S,w,d,y,cx,cz,rise,ov,up=0,rows=None,cur=1.0,top=.06,fin=1,paint=None,zone=None,ridge=1,K=8):
    if LO[0]:K,ridge,rows=2 if not up else 4,0,2 if cur==1 else 3
    return hipped_(m,S,w,d,y,cx,cz,rise,ov,up,rows,cur,top,fin,paint,zone,ridge,K)
def hipped_(m,S,w,d,y,cx,cz,rise,ov,up,rows,cur,top,fin,paint,zone,ridge,K):      # four slopes to a point, a line, or the foot of the next storey; `up` turns the corners up
    a,b=w/2+ov,d/2+ov;pr,zr=(paint,zone) if paint else rp(S);h=min(w,d)/2*rise;rows=rows or max(3,round(math.hypot(min(a,b),h)/(.55 if min(a,b)<3 else .8)));k0=1-top;ld=max(0,abs(a-b));N=4*K
    def pt(i,t,l=0):
        e,f=divmod(i%N,K);f=f/K*2-1;x,z=[(f,1),(1,-f),(-f,-1),(-1,f)][e];s=1-t*k0;X=x*((a-(a-b if a>b else 0))*s+(a-b if a>b else 0));Z=z*((b-(b-a if b>a else 0))*s+(b-a if b>a else 0));co=abs(f)**5;return V3(cx+X,y-.02+h*t**cur+up*co*(1-t)**2+l,cz+Z)
    rn=random.Random(int(w*7+d*3));br=[rn.uniform(.90,1.10) for _ in range(97)]
    for r in range(rows):t0,t1=r/rows,min(1,(r+1)/rows+.3/rows);m.loft([[pt(i,t0) for i in range(N)],[pt(i,t0,.10) for i in range(N)],[pt(i,t1,.05) for i in range(N)]],like(pr,lambda co,n,t,r=r:pr(co,n,t)*br[(int(t)*5+r*11)%97]),zone=zr,caps=False,angle=28);orient(m.parts[-1][0],V3(0,1,0))
    m.loft([[pt(i,0) for i in range(N)][::-1],[pt(i,.6,-.10) for i in range(N)][::-1]],wd(0x5a3424),caps=False,angle=28);orient(m.parts[-1][0],V3(0,-1,0))
    if ridge:
        for e in range(4):m.tube([pt(e*K,t,.10) for t in [j/5 for j in range(6)]],.065,5,zp(.7,1.2,0) if zr==1 else pr,zone=zr,angle=60);p=pt(e*K,0,.10);ro(m,[(.05,0),(.08,.06),(.03,.16),(0,.24)],tuple(p),GOLD,6,brs()) if up else 0
    if ld>.3 and top<.2:X=(ld if a>b else 0);Z=(ld if b>a else 0);tb(m,[(cx-X,y+h+.05,cz-Z),(cx+X,y+h+.05,cz+Z)],.10,0,6,1,zp(.7,1.2,0) if zr==1 else pr,zr)
    if fin and top<.2:ro(m,[(.12,0),(.16,.10),(.05,.26),(.09,.36),(0,.54)],(cx,y+h+.02,cz),S.acc if S.acc!=GOLD else GOLD,8,brs())
    return y+h
def domed(m,S,r,y,cx,cz,rz=None,k=.82,paint=None,zone=None,seg=18,fin=1,onion=0,drum=.25):
    pr,zr=(paint,zone) if paint else rp(S);z=(rz or r)/r
    if drum:m.lathe([(r*1.04,0),(r*1.04,drum),(r*.98,drum+.05)],seg,*( [wp(S)[0]] ),M=TR(cx,y,cz)@Matrix.Diagonal((1,1,z,1)),zone=wp(S)[1],caps=False,angle=40)
    P=[(r*math.cos(t)*(1+onion*math.sin(t*2)*.30),drum+r*k*(math.sin(t)+onion*.38*max(0,t/1.57)**4)) for t in [i/7*math.pi/2 for i in range(8)]];P[-1]=(0,P[-1][1]);m.lathe(P,seg,pr,M=TR(cx,y,cz)@Matrix.Diagonal((1,1,z,1)),zone=zr,angle=50);orient(m.parts[-1][0],V3(0,1,0))
    if fin:ro(m,[(.10,0),(.13,.08),(.04,.22),(.07,.32),(0,.56)],(cx,y+P[-1][1]-.03,cz),GOLD,8,brs())
    return y+P[-1][1]
def coned(m,S,w,d,y,cx,cz,rise,ov,n=12,rows=4,paint=None,zone=None,cur=1.0,fin=1,flare=0,tilt=0):
    if LO[0]:n,rows,fin=min(n,8),2 if cur==1 else 3,0
    pr,zr=(paint,zone) if paint else rp(S);h=min(w,d)/2*rise;pt=lambda i,t,l:V3(cx+(w/2+ov)*(1-t*.97)*(1+flare*(1-t)**3)*math.sin(TAU*(i-.5)/n)+tilt*t*t*h,y+h*t**cur+l,cz+(d/2+ov)*(1-t*.97)*(1+flare*(1-t)**3)*math.cos(TAU*(i-.5)/n))
    for r in range(rows):t0,t1=r/rows,min(1,(r+1)/rows+.05);m.loft([[pt(i,t0,0) for i in range(n)],[pt(i,t0,.09) for i in range(n)],[pt(i,t1,.03) for i in range(n)]],like(pr,lambda co,nn,t,r=r:pr(co,nn,t)*(1.05 if (int(t)+r)%2 else .95)),zone=zr,caps=False,angle=30);orient(m.parts[-1][0],V3(0,1,0))
    m.loft([[pt(i,0,0) for i in range(n)][::-1],[pt(i,.5,-.08) for i in range(n)][::-1]],wd(0x4a3222),caps=False,angle=30);orient(m.parts[-1][0],V3(0,-1,0))
    if fin:p=pt(0,1,0);ro(m,[(.10,-.05),(.14,.07),(.04,.22),(.07,.32),(0,.56)],(cx+tilt*h,y+h,cz),S.acc if fin==1 else fin,7,brs())
    return y+h
def flat_(m,S,w,d,y,cx,cz,mer=1,h=.42,out=.10):             # a flat roof behind a parapet
    pw,zw=wp(S);A,B,D=foot(S,w,d,out),foot(S,w,d,out),foot(S,w,d,-.22);rings(m,[[(cx+x,y-.06,cz+z) for x,z in A],[(cx+x,y+h,cz+z) for x,z in B],[(cx+x,y+h,cz+z) for x,z in D],[(cx+x,y+.05,cz+z) for x,z in D]],pw,zw,angle=30)
    if mer:
        for M,l,i in sides(S,w+out*2,d+out*2,y+h,cx,cz):
            n=max(1,round(l/1.25));[fb(m,M,(.42,.30,.24),(-l/2+l*j/n,.14,-.12),S.wc or 0,.03,zone=zw,paint=pw) for j in range(n)]
            if S.wall=='mud':[m.mesh([M@V3(-l/2+l*j/n+x,yy,z) for x,z in((-.21,0),(.21,0),(.21,-.24),(-.21,-.24)) for yy in(.28,)]+[M@V3(-l/2+l*j/n,.62,-.12)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],pw,zone=zw) for j in range(n)]
    return y+h
def roof(m,S,w,d,y,cx=0,cz=0,axis=None,rise=None,big=0,ov=None,top=1):
    k=S.roof;axis=axis or ('x' if w>d*1.12 else 'z');ov=S.ov if ov is None else ov;mn=min(w,d)
    if k in('tile','slate'):return gabled(m,S,w,d,y,cx,cz,axis,k,rise or S.rise,ov)
    if k in('thatch','snow'):return gabled(m,S,w,d,y,cx,cz,axis,k,rise or S.rise,ov+.06)
    if k=='slab':return gabled(m,S,w,d,y,cx,cz,axis,'slab',rise or S.rise,.32)
    if k=='pagoda':return hipped(m,S,w,d,y,cx,cz,rise or .78,.62,up=.44,cur=1.35)
    if k=='hip':return hipped(m,S,w,d,y,cx,cz,rise or .80,.40)
    if k=='witch':return hipped(m,S,w,d,y,cx,cz,rise or 1.5,.42,cur=1.75,up=.10)
    if k=='palm':
        f=C(S.rc or 0xd0b05a);return hipped(m,S,w,d,y-.04,cx,cz,rise or .95,.62,rows=3 if mn<5 else 4,paint=tag(lambda co,n,t:f*lerp(.60,1.14,sstep(-.6,.85,n.y))*(1+.16*noise(V3(co.x*6,co.y*2,co.z*6),1)),5),zone=None,fin=0,ridge=0,K=9)
    if k=='flat':
        t=flat_(m,S,w,d,y,cx,cz,0,.34,.06)
        if top and mn>2.6:                                        # a smaller room set back on the roof, with a ladder up to it
            a,b=w*.52,d*.56;px=cx+w*.16;pz=cz-d*.12;pw,zw=wp(S);m.box((a,1.9,b),pw,bevel=.10,segs=2,M=TR(px,y+.95,pz),zone=zw);wn(m,S,TR(px,y+1.05,pz+b/2+.01),.5,.5);t=flat_(m,S,a,b,y+1.9,px,pz,0,.22,.05);lad(m,S,(cx-w*.30,y+.1,cz+d*.05),1.7)
        return t
    if k=='flatdome':
        t=flat_(m,S,w,d,y,cx,cz,S.wall=='mud' and mn>3)
        return domed(m,S,mn*.30,y+.02,cx+(w*.14 if mn<5 else 0),cz-d*.05,k=.86,onion=.0 if S.rc else .5) if top else t
    if k=='comb':                                                 # stone courses stepping in, and a carved crest
        yy=y
        for q,hh in((.06,.22),(-.42,.44),(-.80,.40)):prism(m,S,w,d,yy,yy+hh,wd(hx(S.wc,1.04)),None,q,q-.10,cx,cz);ringb(m,S,w+2*q-.2,d+2*q-.2,yy+hh-.06,.14,.07,S.tr,cx,cz);yy+=hh
        if top:
            q=min(1.6,mn*.42);fb(m,TR(cx,yy,cz),(q*1.7,.9,.62),(0,.45,0),0x9a3a2c,.03);[fb(m,TR(cx,yy,cz),(q*.24,.5+.24*(1-abs(j)/2.2),.5),(j*q*.34,1.1,0),S.tr,.02) for j in range(-2,3)];ball(m,.20,flat3(S.acc),M=TR(cx,yy+.48,cz+.33),seg=8,rows=6)
        return yy+1.2
    if k=='turf':
        a,b=(d/2,w/2) if axis=='x' else (w/2,d/2);Q=TR(cx,0,cz)@(RY(math.pi/2) if axis=='x' else I4);h=a*(rise or 1.02);R=[];rn=random.Random(int(w*9));n=11;pw,zw=wp(S)
        for i in range(7):
            z=-b-.42+(2*b+.84)*i/6;R.append([Q@V3((a+.46)*math.sin(q)*(1+rn.uniform(-.015,.015)),y-.30+(h+.34)*max(0,math.cos(q))**.8+rn.uniform(-.03,.05),z) for q in [lerp(-1.57,1.57,j/n) for j in range(n+1)]])
        g=lambda co,n,t:C(0x6fae48)*lerp(.62,1.18,sstep(-.4,.95,n.y))*(1+.14*noise(co,3));m.loft(R,g,closed=False,caps=False,angle=70);orient(m.parts[-1][0],V3(0,1,0));R2=[[Q@V3(*(Q.inverted()@p)[:]) - V3(0,.16,0) for p in r] for r in R]
        for s in(0,-1):m.loft([list(R[s]),[p-V3(0,.20,0) for p in R[s]]],wd(0x7a5a38),closed=False,caps=False,angle=40);orient(m.parts[-1][0],Q.to_3x3()@V3(0,0,1 if s else -1))
        m.loft([[p for p in r] for r in R2],wd(0x5a4028),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,-1,0))
        for s in(-1,1):
            P=[(a*math.sin(q),y+(h-.02)*max(0,math.cos(q))**.8) for q in [lerp(-1.57,1.57,j/8) for j in range(9)]];m.mesh([Q@V3(x,yy,s*b) for x,yy in P],[tuple(range(9))],pw,zone=zw);orient(m.parts[-1][0],Q.to_3x3()@V3(0,0,s))
            if h>1.4:wn(m,S,Q@TR(0,y+h*.42,s*b)@RY(0 if s>0 else math.pi),.5,.5,s>0)
        for _ in range(int(3+w*d*.12)):x,z=rn.uniform(-.7,.7)*a,rn.uniform(-.9,.9)*b;p=Q@V3(x,y+h*math.cos(x/a*1.3)**.8-.02,z);[leafy2(m,TR(*p)@RY(q)@RX(.5),.26,.05,0x4a8a34,0xa0d068,n=3) for q in(0,2.1,4.2)]
        return y+h
    if k=='hull':
        a,b=(d/2,w/2) if axis=='x' else (w/2,d/2);Q=TR(cx,0,cz)@(RY(math.pi/2) if axis=='x' else I4);h=a*(rise or 1.12);n=9;pw,zw=wp(S);L=b+.62;f=lambda u,q,l=0:Q@V3((a+.30+l)*math.sin(q)*(1-.34*abs(u)**3.4),y-.10+(h+l)*max(0,math.cos(q))**.9*(1-.10*abs(u)**3)+.34*abs(u)**4,L*u)
        for i in range(n):
            q0,q1=lerp(-1.57,1.57,i/n),lerp(-1.57,1.57,(i+1)/n);m.loft([[f(u,q0,.05*(i%2)),f(u,q1,.05*(i%2))] for u in [-1+2*j/6 for j in range(7)]],(rp(S)[0] if i%2==0 else wd(vr(S.wc,.10))) if 0 else wd(vr(S.wc,.16)),closed=False,caps=False,angle=30);orient(m.parts[-1][0],Q.to_3x3()@V3(math.sin((q0+q1)/2),math.cos((q0+q1)/2),0))
        m.loft([[f(u,q,-.10) for q in [lerp(-1.57,1.57,j/8) for j in range(9)]] for u in(-1,-.5,0,.5,1)],wd(0x3a281c),closed=False,caps=False,angle=60);orient(m.parts[-1][0],V3(0,-1,0));m.tube([f(u,0,.06) for u in [-1.0+2.0*j/8 for j in range(9)]],.10,6,wd(S.tr),angle=60)
        for u in(-.66,0,.66):m.tube([f(u,q,.07) for q in [lerp(-1.57,1.57,j/8) for j in range(9)]],.055,5,zp(.7,1.2,0),zone=1,angle=60)
        for s in(-1,1):p=f(s,0,.05);z=Q.to_3x3()@V3(0,0,s);tb(m,[p,p+z*.30+V3(0,.45,0),p+z*.20+V3(0,.95,0)],.09,S.tr,6,3);ro(m,[(.10,0),(.15,.05),(.09,.16),(0,.20)],tuple(p+z*.20+V3(0,.95,0)),GOLD,7,brs());P=[(a*math.sin(q),y+(h-.05)*max(0,math.cos(q))**.9) for q in [lerp(-1.57,1.57,j/8) for j in range(9)]];m.mesh([Q@V3(x,yy,s*b) for x,yy in P],[tuple(range(9))],pw,zone=zw);orient(m.parts[-1][0],Q.to_3x3()@V3(0,0,s))
        return y+h
    if k=='ribs':
        t=gabled(m,S,w,d,y,cx,cz,axis,'hide',rise or .86,.34);a,b=(d/2,w/2) if axis=='x' else (w/2,d/2);Q=TR(cx,0,cz)@(RY(math.pi/2) if axis=='x' else I4);n=max(3,round(b*2/1.15));h=t-y
        for i in range(n):
            z=-b+2*b*(i+.5)/n
            for s in(-1,1):tb(m,[Q@V3(s*(a+.62),y-1.0,z),Q@V3(s*(a+.80),y+.1,z),Q@V3(s*(a*.62+.30),y+h*.72+.12,z),Q@V3(0,t+.22,z)],lambda u:.105-.03*u,S.tr,6,4)
        tb(m,[Q@V3(0,t+.24,-b-.2),Q@V3(0,t+.24,b+.2)],.12,S.tr,6,1);return t+.3
    if k=='pedi':
        t=gabled(m,S,w,d,y+.30,cx,cz,axis,'tile',rise or S.rise,.34);prism(m,S,w,d,y-.02,y+.30,wd(S.tr),None,.16,.30,cx,cz);Q=TR(cx,0,cz)@(RY(math.pi/2) if axis=='x' else I4);b=(w if axis=='x' else d)/2
        for s in(-1,1):p=Q@V3(0,y+.30+(t-y-.30)*.42,s*(b+.03));m.lathe([(0,-.04),(mn*.085,-.02),(mn*.085,.04),(0,.05)],12,brs(),M=TR(*p)@(Q.to_3x3().to_4x4())@RX(math.pi/2));finial(m,tuple(Q@V3(0,t+.02,s*(b+.18))),.30)
        return t
    if k=='tent':
        t=coned(m,S,w,d,y-.10,cx,cz,rise or .82,.34,S.n*2,3,cur=.86,fin=1);[m.tube([V3(cx+(w/2+.36)*math.sin(a),y-.06,cz+(d/2+.36)*math.cos(a)),V3(cx+w*.25*math.sin(a),y+mn*.28,cz+d*.25*math.cos(a)),V3(cx,t+.04,cz)],.026,4,wd(CRM),angle=60) for a in [TAU*i/8 for i in range(8)]]
        ringb(m,S,w,d,y-.14,.26,.34,0,cx,cz,zone=1,n=S.n*2);return t
    if k=='crown':
        prism(m,S,w,d,y,y+.42,wd(hx(S.wc,1.2)),None,.10,.46,cx,cz);prism(m,S,w,d,y+.42,y+.60,wd(hx(S.wc,1.45)),None,.46,.40,cx,cz);rings(m,[[(cx+x,yy,cz+z) for x,z in foot(S,w,d,g)] for yy,g in((y+.60,.40),(y+.60,.0),(y+.46,-.1))],wd(S.wc),angle=30)
        for M,l,i in sides(S,w+.8,d+.8,y+.58,cx,cz):fb(m,M,(min(.62,l*.5),.42,.30),(0,.2,-.16),vr(hx(S.wc,1.3),.1),.03)
        if top:cy(m,.30,.40,1.1,(cx+w*.20,y+.5,cz-d*.12),0x523432,8,stn(0x523432));flame(m,(cx+w*.20,y+1.58,cz-d*.12),1.5,3,int(w*3))
        return y+1.0
    if k=='boiler':
        prism(m,S,w,d,y,y+.16,irn(0xa8742a),None,.14,.14,cx,cz);n=S.n*2;P=[(1.0,0),(.97,.20),(.84,.46),(.60,.68),(.30,.80),(0,.84)];h=mn*.5*(rise or .92);m.lathe([(r,yy*h) for r,yy in P],n,irn(S.wc,1.2),M=TR(cx,y+.16,cz)@Matrix.Diagonal((w/2+.08,1,d/2+.08,1)),angle=46);orient(m.parts[-1][0],V3(0,1,0))
        for i in range(S.n):a=TAU*i/S.n+math.pi/S.n;m.tube([V3(cx+(w/2+.11)*r*math.sin(a),y+.18+yy*h,cz+(d/2+.11)*r*math.cos(a)) for r,yy in P],.05,4,irn(0x8a5e22),angle=60)
        ro(m,[(.20,0),(.24,.10),(.12,.18),(.12,.42),(.17,.48),(0,.56)],(cx,y+.12+.84*h,cz),GOLD,8,brs())
        if top:tb(m,[(cx+w*.30,y+.2,cz-d*.16),(cx+w*.30,y+h+1.0,cz-d*.16)],.15,0x4a4038,8,1,irn(0x4a4038));ro(m,[(.20,0),(.22,.14),(.16,.16)],(cx+w*.30,y+h+.95,cz-d*.16),0x4a4038,8,irn(0x4a4038),caps=False)
        return y+.16+.84*h
    if k=='cap':
        n=18;h=mn*.5*(rise or .74);a,b=w/2+mn*.24,d/2+mn*.24;P=[(.40,-.10),(.80,-.20),(.97,-.10),(1.0,.04),(.93,.30),(.74,.62),(.46,.86),(.20,.97),(0,1.0)];rn=random.Random(int(w*13));m.lathe([(r,yy*h) for r,yy in P[2:]],n,zp(.60,1.2,.06),zone=1,M=TR(cx,y,cz)@Matrix.Diagonal((a,1,b,1)),angle=60,deform=lambda v,q:V3(v.x*(1+.03*math.sin(q*3+w)),v.y+.05*math.sin(q*2+d),v.z*(1+.03*math.cos(q*3))));orient(m.parts[-1][0],V3(0,1,0))
        m.lathe([(r,yy*h) for r,yy in P[:3]],n,wd(0xf4e4ec),M=TR(cx,y,cz)@Matrix.Diagonal((a,1,b,1)),caps=False,angle=60);orient(m.parts[-1][0],V3(0,-1,0))
        for i in range(7 if mn<5 else 12):
            q=rn.uniform(0,TAU);t=rn.uniform(.12,.86);r=math.sqrt(max(0,1-t**1.6));s=rn.uniform(.16,.34)*(1 if mn<5 else 1.5);p=V3(cx+a*r*math.sin(q),y+h*t,cz+b*r*math.cos(q));N=V3(r*math.sin(q)/a,t/h*.7,r*math.cos(q)/b).normalized();m.lathe([(s,-.03),(s*.8,.05),(0,.09)],9,flat3(0xffeaf6),M=TR(*p)@N.to_track_quat('Y','Z').to_matrix().to_4x4(),angle=60,ao=.4)
        return y+h
    if k=='leaf':
        coned(m,S,w,d,y,cx,cz,rise or .9,.5,12,3,cur=.9,fin=0);h=mn*.45;rn=random.Random(int(w*5+d));n=5 if mn<5 else 8
        for i in range(n):
            a=TAU*i/n+rn.uniform(-.2,.2);r=mn*rn.uniform(.26,.34);s=mn*rn.uniform(.24,.30);g=vr(0x5a9a3c,.12)
            m.lathe([(math.sin(math.pi*j/6)*(1 if j%2 else .94),-math.cos(math.pi*j/6)) for j in range(7)],9,lambda co,nn,t,g=g:C(g)*lerp(.55,1.22,sstep(-.7,.95,nn.y)),M=TR(cx+r*math.sin(a)*w/mn,y+h*.72+s*.5+rn.uniform(0,.3),cz+r*math.cos(a)*d/mn)@RZ(rn.uniform(-.4,.4))@Matrix.Diagonal((s*1.15,s*.86,s*1.15,1)),angle=24)
        m.lathe([(math.sin(math.pi*j/6),-math.cos(math.pi*j/6)) for j in range(7)],10,lambda co,nn,t:C(0x6aac46)*lerp(.55,1.22,sstep(-.7,.95,nn.y)),M=TR(cx,y+h*.8+mn*.34,cz)@Matrix.Diagonal((w*.34,mn*.28,d*.34,1)),angle=24);return y+h*.8+mn*.6
    if k=='waxcomb':
        yy=y;h=mn*.12+.12
        for i,q in enumerate((.36,-mn*.04,-mn*.16,-mn*.27)):prism(m,S,w,d,yy,yy+h,lambda co,n,t:C(0xffb63a)*lerp(.62,1.18,sstep(-.6,.9,n.y)),None,q,q-.14,cx,cz,bevel=.05);yy+=h
        ro(m,[(mn*.17,0),(mn*.10,mn*.14),(0,mn*.30)],(cx,yy-.02,cz),0xffc84a,6);[ro(m,[(0,-.42),(.06,-.34),(.045,-.1),(.03,.05)],(cx+x,y+.02,cz+z),0xffcf52,6,lambda co,n,t:C(0xffcf52)*lerp(.8,1.3,sstep(-.3,.9,n.y))) for x,z in foot(S,w,d,.30)+[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(foot(S,w,d,.30),foot(S,w,d,.30)[1:])]];return yy+mn*.28
    raise KeyError(k)
def lad(m,S,p,h,w=.42):
    if LO[0]:return
    [tb(m,[(p[0]+s*w/2,p[1],p[2]),(p[0]+s*w/2,p[1]+h,p[2]-.35)],.035,DK,5,1) for s in(-1,1)];[bx(m,(w,.045,.045),(p[0],p[1]+.3*(i+1),p[2]-.35*.3*(i+1)/h),DK,bev=0) for i in range(int(h/.3)-1)]
def stack(m,S,x,z,y0,y1,w=.50):       # a chimney
    if S.ch==0:return
    if LO[0]:c=0x4a4038 if S.ch==2 else S.base if S.skin in('logs','rubble','clap') else 0x9a5a48;_o['box'](m,(w*(.7 if S.ch==2 else 1.1),y1-y0+.2,w*(.7 if S.ch==2 else 1.1)),stn(c),bevel=0,M=TR(x,(y0+y1)/2+.1,z));return
    if S.ch==2:tb(m,[(x,y0,z),(x,y1,z)],w*.32,0x4a4038,8,1,irn(0x4a4038));ro(m,[(w*.46,0),(w*.5,.16),(w*.34,.20)],(x,y1-.04,z),0x4a4038,8,irn(0x4a4038),caps=False);return
    c=S.base if S.skin in('logs','rubble','clap') else 0x9a5a48;n=max(2,round((y1-y0)/.5));[bx(m,(w+(.05 if i%2 else 0),(y1-y0)/n-.01,w+(0 if i%2 else .05)),(x,y0+(y1-y0)*(i+.5)/n,z),vr(c,.12),bev=.02,paint=stn(vr(c,.12))) for i in range(n)];bx(m,(w+.18,.11,w+.18),(x,y1+.05,z),hx(c,.8),bev=.02);ro(m,[(.12,0),(.14,.02),(.11,.24),(.08,.24)],(x,y1+.10,z),0xb8623a,8,None,caps=False)
def plinth_(m,S,w,d,h=.24,cx=0,cz=0):       # stones under the walls
    if S.skin in('basalt','bark','stalk'):return
    prism(m,S,w,d,-.9,h,stn(S.base),None,.13,.09,cx,cz)
def block(m,S,w,d,y,h,fl=1,cx=0,cz=0,door=0,wins=1,dw=1.0,dh=1.82,g=0,dress=1,gl=.6,skip=(),dbl=0,jet=0,wh=None,nof=-1):       # a storey or several: walls, what they are made of, windows
    pw,zw=wp(S)
    if S.skin=='stalk':n=20;hh=h*fl;m.lathe([(1.12 if y<1 else 1.0,0),(1.03 if y<1 else .995,min(.45,hh*.2)),(.985,hh*.55),(1.03,hh)],n,pw,zone=zw,M=TR(cx,y,cz)@Matrix.Diagonal((w/2,1,d/2,1)),angle=60,ao=.3)
    elif S.skin=='adobe' and S.n==4:m.box((w,h*fl,d),pw,bevel=.12,segs=2,M=TR(cx,y+h*fl/2,cz),zone=zw,ao=.4)
    else:prism(m,S,w,d,y,y+h*fl,pw,zw,0,-g,cx,cz)
    if S.skin=='felt':[ringb(m,S,w,d,y+yy,.16,.05,S.tr,cx,cz) for yy in [.12]+[h*f for f in range(1,fl+1)]];[ringb(m,S,w,d,y+h*(f+.5),.07,.03,GOLD,cx,cz) for f in range(fl)]
    rn=random.Random(int(w*31+d*17+y*5+cx*3))
    for M,l,i in sides(S,w,d,y,cx,cz):
        if dress and S.n==4 or S.skin in('basalt','brass','wax','bark'):skin(m,S,M,l,h*fl,fl,i,int(y*3+cx*5))
        poly=S.n!=4;zo=(.0 if S.skin!='logs' else .10)+(.18 if S.skin=='basalt' else 0)+(.10 if S.skin=='bark' else 0)+(.05 if S.skin=='stalk' else 0)+(.06 if S.skin in('clap','hide','brass','rubble') else 0)
        for f in range(fl):
            y0=(f+.56)*h if h<3.2 else (f+.52)*h;isd=door and i==0 and f==0
            if isd:dr(m,S,M@TR(0,0,zo),dh,min(dw,l*.94) if poly else dw,dbl)
            if not wins or i in skip and f==0 or i==0 and f==nof:continue
            if poly:
                if l<.66 or isd or (i+f)%2 and S.n>8 and not l>1.5:continue
                P=[0] if l<2.6 else [-l*.27,l*.27]
            else:
                c=int((l-.35)/1.62);c=max(1,c) if l>1.3 else 0;P=[-l/2+l*(j+.5)/c for j in range(c)]
                if isd:P=[x for x in P if abs(x)>dw*(.85 if dbl else .5)+.52] or ([-l*.36,l*.36] if l>3.2 else [])
            for x in P:wn(m,S,M@TR(x,y0,zo),.62 if h<3.2 else .74,wh or (.74 if h<3.2 else 1.5),rn.random()<gl)
    return y+h*fl
# ---------- the kinds ----------
def tall(m,S):          # a narrow house of two storeys
    w,d=4.6,4.6;plinth_(m,S,w,d);h=S.hf;y=block(m,S,w-.3,d-.3,.1,h,1,door=1)
    if S.jet:[bx(m,(.14,.24,.34),(x,y-.10,(d-.3)/2+.06),S.tr,bev=0) for x in(-1.8,-.6,.6,1.8)]
    j=S.jet;y=block(m,S,w-.3+j*2,d-.3+j*2,y,h*.94,1);t=roof(m,S,w-.3+j*2,d-.3+j*2,y,axis='z');stack(m,S,1.3,-1.1,y+.2,t+.55);lampS(m,S,(.86,2.0,d/2+.10),.9) if S.n==4 else 0
    if S.skin in('timber','stucco') and S.shut:[boxf(m,S,TR(x,h+.95,d/2+j-.12)) for x in(-.9,.9)]
def boxf(m,S,M):
    if LO[0]:return
    # a window box with flowers
    fb(m,M,(.80,.18,.20),(0,0,.12),S.tr);[ball(m,.075,flat3([0xf05a7a,0xffd84a,0xffffff,0xb48cff][i%4]),M=M@TR(-.30+.12*i,.15+.03*(i%2),.13),seg=6,rows=4) for i in range(6)];[ball(m,.09,flat3(0x4a8a3a),M=M@TR(-.27+.18*i,.10,.12),seg=5,rows=3) for i in range(4)]
def row(m,S):           # a long house, its ridge along the street
    w,d=7.2,4.6;plinth_(m,S,w,d);h=S.hf*1.06;y=block(m,S,w-.3,d-.3,.1,h,1,door=1);t=roof(m,S,w-.3,d-.3,y,axis='x');stack(m,S,-2.4,-.7,y+.2,t+.5);lampS(m,S,(.86,2.0,d/2+.10),.9) if S.n==4 else 0
    if S.roof in('tile','thatch','slate','snow') :[dormer(m,S,x,y,d/2-.3) for x in(-1.8,1.8)]
def dormer(m,S,x,y,z):
    w=1.15;pw,zw=wp(S);m.box((w,1.0,1.5),pw,bevel=0,M=TR(x,y+.42,z-.62),zone=zw);wn(m,S,TR(x,y+.50,z+.14),.5,.5);pr,zr=rp(S)
    if S.roof=='snow':pr,zr=lambda co,n,t:C(0xf4faff)*lerp(.72,1.05,sstep(-.6,.8,n.y)),None
    if S.roof=='thatch':pr,zr=wd(0xdcae42),None
    for s in(-1,1):patch(m,(x+s*(w/2+.2),y+.82,z-1.5),(x+s*(w/2+.2),y+.82,z+.34),(x,y+1.42,z-1.5),(x,y+1.42,z+.34),2,3,pr,zr,.06,under=S.tr)
    m.mesh([V3(x-w/2,y+.9,z+.13),V3(x+w/2,y+.9,z+.13),V3(x,y+1.42,z+.13)],[(0,1,2)],pw,zone=zw);orient(m.parts[-1][0],V3(0,0,1))
def hovel(m,S):         # what the poor put up: odd boards, patches, a roof held down with stones
    w,d,h=3.8,3.2,1.95;rn=random.Random(sum(map(ord,S.id)));wc=S.wc or 0xb8a080;bc=mxh(wc,0x8a6a48,.55)
    if S.n!=4:
        prism(m,S,w-.2,d-.2,-.6,h,wd(hx(wc,.86)),None,.04,-.04)
        for M,l,i in sides(S,w-.2,d-.2,0):
            if i==0:dr(m,S,M@TR(0,.02,.05),1.62,min(.9,l*.9))
            elif rn.random()<.6:fb(m,M,(l*.7,.5,.05),(0,rn.uniform(.5,1.4),.02),vr(bc,.2),R=RZ(rn.uniform(-.1,.1)))
            elif i%2==0:wn(m,S,M@TR(0,1.15,.03),.42,.42,rn.random()<.5)
        coned(m,S,w-.2,d-.2,h-.05,0,0,.62,.36,S.n,2,paint=wd(0x9a7a44 if S.id!='hive' else 0xd89a30),fin=0)
    else:
        bx(m,(w-.2,h+.6,d-.2),(0,h/2-.3,0),hx(bc,.7),bev=0)
        for M,l,i in sides(S,w-.2,d-.2,0):
            n=round(l/.36);[fb(m,M,(l/n-.02,h-rn.uniform(0,.16),.06),(-l/2+l*(j+.5)/n,h/2-.02,.02),vr(bc,.22),R=RZ(rn.uniform(-.02,.02))) for j in range(n) if not(i==0 and abs(-l/2+l*(j+.5)/n)<.52)];[fb(m,M,(l,.10,.05),(0,yy,.05),vr(S.tr,.1)) for yy in(.35,h-.3) if i]
            if i==0:dr(m,S,M@TR(0,0,.05),1.60,.88);wn(m,S,M@TR(1.32,1.15,.06),.40,.40,1)
            elif rn.random()<.7:wn(m,S,M@TR(rn.uniform(-.5,.5),1.15,.06),.40,.42,rn.random()<.5)
        rc=tag(wd({'frost':0xeaf2fa,'bright':0xd8c8a0,'sands':0xc8a86a,'dead':0x5a5a66}.get(S.id,0x9a7a44),.62,1.15,.14,7),5 if S.id not in('frost','dead') else 1);a=d/2+.34;patch(m,(-w/2-.3,h-.22,a),(w/2+.3,h-.22,a),(-w/2-.3,h+.72,-a),(w/2+.3,h+.72,-a),4,7,rc,None,.09,rag=.06);bx(m,(w-.2,.62,.10),(0,h+.24,-d/2+.12),bc,bev=0)
        for s in(-1,1):m.mesh([V3(s*(w/2-.1),h-.05,d/2-.1),V3(s*(w/2-.1),h-.05,-d/2+.1),V3(s*(w/2-.1),h+.58,-d/2+.1)],[(0,1,2)],wd(bc));orient(m.parts[-1][0],V3(s,0,0))
        for x,z in((-1.2,.5),(.2,-.4),(1.3,.2)):rocky(m,(x,h+.20+(.5-z)*.27,z),(.20,.13,.18),0x8a867c,int(x*7+9),6,4)
    ro(m,[(0,0),(.20,0),(.24,.22),(.20,.44),(.17,.44)],(-w/2+.35,0,d/2+.28),0x7a5634,8,caps=False);[bx(m,(.09,.09,.75),(w/2+.12,.10+.10*i,-.2+.1*(i%2)),vr(0x7a5634,.2),bev=0) for i in range(4)]
def shop(m,S):          # open to the street below, lived in above
    w,d=5.8,5.0;plinth_(m,S,w,d);h=S.hf*1.06;y=block(m,S,w-.3,d-.3,.1,h,1,door=1,skip=(0,1,-1) if S.n!=4 else (0,));zf=(d-.3)/2;j=S.jet
    for s in(-1,1):
        if S.n!=4:
            a=s*(TAU/S.n*(1.55 if S.n>8 else 1));x=(w-.3)/2*math.sin(a);z=(d-.3)/2*math.cos(a);M=TR(x,0,z)@RY(math.atan2(math.sin(a)/(w/2)*d/2,math.cos(a)))
        else:M=TR(s*1.72,0,zf)
        zo=.24 if S.skin in('basalt','bark') else .06;glass_(m,S,M@TR(0,1.42,zo+.02),[(-.66,-.46),(.66,-.46),(.66,.46),(-.66,.46)],1);[fb(m,M,(.09,1.1,.10),(q*.70,1.42,zo+.03),S.tr) for q in(-1,1)];fb(m,M,(1.5,.10,.12),(0,1.92,zo+.03),S.tr);fb(m,M,(.05,.92,.05),(0,1.42,zo+.04),S.tr)
        fb(m,M,(1.62,.08,.58),(0,.90,zo+.28),LTW,.01);[fb(m,M,(.08,.86,.08),(q*.72,.43,zo+.50),S.tr) for q in(-1,1)];awn(m,S,M@TR(0,2.18,zo+.02),1.75,.86)
    y=block(m,S,w-.3+j*2,d-.3+j*2,y,h*.90,1);t=roof(m,S,w-.3+j*2,d-.3+j*2,y);stack(m,S,1.7,-1.3,y+.2,t+.5);z0=zf+(.30 if S.skin in('basalt','bark') else .10);tb(m,[(.78,2.58,z0),(.78,2.60,z0+.78)],.030,IR,5,1,irn());tb(m,[(.78,2.30,z0),(.78,2.56,z0+.40)],.020,IR,5,1,irn())
def work(m,S):          # a workshop: a room with a great chimney, and a roof on posts where the work is done
    w,d=7.4,5.6;a=4.5;cx=0;plinth_(m,S,a,d);h=S.hf*1.08;y=block(m,S,a-.2,d-.3,.1,h,1,cx=cx,door=1);t=roof(m,S,a-.2,d-.3,y,cx,axis='z')
    for s in(-1,1):
        x0,x1=s*(a/2-.15),s*(w/2+.02);yy=lambda q:lerp(h*.98,h*.70,q)
        for z in(-d/2+.35,0,d/2-.35):tb(m,[(x1-s*.12,-.6,z),(x1-s*.12,yy(1)-.05,z)],.085,S.tr,6,1);tb(m,[(x0,yy(0)-.12,z),(x1,yy(1)-.10,z)],.06,S.tr,5,1)
        pr,zr=rp(S)
        if S.roof in('snow',):pr,zr=lambda co,n,t:C(0xf4faff)*lerp(.72,1.05,sstep(-.6,.8,n.y)),None
        elif S.roof in('thatch','palm','turf'):pr,zr=wd(S.rc or 0xcfa34a),None
        elif S.roof in('flat','flatdome','comb','crown','waxcomb','hull','boiler','slab'):pr,zr=wd({'crown':0x46464e,'waxcomb':0xffb63a,'comb':0x9a7a4a,'boiler':0xb8822e,'slab':0x5a5a64}.get(S.roof,0x9a7a50)),None
        patch(m,(x1+s*.22,yy(1)-.02,-d/2+.05),(x1+s*.22,yy(1)-.02,d/2-.05),(x0-s*.1,yy(0)+.04,-d/2+.05),(x0-s*.1,yy(0)+.04,d/2-.05),3,8,pr,zr,.08)
        fb(m,I4,(1.05,.10,.62),(s*(a/2+.72),.86,-.9),LTW,.01);[fb(m,I4,(.09,.84,.09),(s*(a/2+.72)+q*.42,.42,-.9),S.tr) for q in(-1,1)]
    bx(m,(1.0,.9,.9),(a/2+.75,.45,1.2),0x6a6660,bev=.04,paint=stn(0x6a6660));bx(m,(.72,.08,.62),(a/2+.75,.92,1.2),0xff8a2a,bev=0);glo(m,m.parts[-1][0]);S2=St(**{**S.__dict__,'ch':1 if S.ch!=2 else 2});stack(m,S2,1.5,-d/2+.75,1.2,t+.85,.72);[cy(m,.24,.24,.62,(-a/2-.7,0,1.5-.6*i),vr(0x8a6038,.1),9) for i in range(2)]
    [ro(m,[(0,-.45),(.13,-.45),(.14,.45),(0,.45)],(-a/2-.78,.15+.25*r,-1.5+.15*r+.29*i),vr(0x8a6038,.14),7,None,RZ(math.pi/2)) for r in range(2) for i in range(3-r)]
def inn(m,S):           # the biggest door in the street, with a porch, lamps, and rooms above
    w,d=9.2,7.2;plinth_(m,S,w,d);h=S.hf*1.10;y=block(m,S,w-.4,d-.4,.1,h,1,door=1,dbl=S.n==4,dh=1.95);j=max(S.jet,.10 if S.n==4 and S.skin in('timber','logs','clap','mat','posts','plaster','hide') else 0);y=block(m,S,w-.4+j*2,d-.4+j*2,y,h*.94,1 if S.roof in('leaf','cap','tent') else 1);zf=d/2-.2
    t=roof(m,S,w-.4+j*2,d-.4+j*2,y,axis='x');stack(m,S,3.2,-1.6,y+.1,t+.6,.72);stack(m,S,-3.0,-1.2,y+.1,t+.3,.6)
    if S.n==4:
        [tb(m,[(s*1.7,-.4,zf+1.5),(s*1.7,h+.06,zf+1.5)],.10,S.tr,8,1) for s in(-1,1)];bx(m,(4.0,.14,1.72),(0,h+.12,zf+.80),S.tr,bev=.01);[bx(m,(.07,.62,.07),(-1.9+3.8*i/7,h+.46,zf+1.58),S.tr,bev=0) for i in range(8)];bx(m,(4.0,.09,.10),(0,h+.80,zf+1.58),S.tr,bev=0);[bx(m,(.09,.09,1.6),(s*1.92,h+.80,zf+.82),S.tr,bev=0) for s in(-1,1)];bx(m,(3.6,.12,1.5),(0,.06,zf+.82),S.base,bev=.02,paint=stn(S.base))
        if S.roof in('tile','thatch','slate','snow'):[dormer(m,S,x,y,zf+j-.35) for x in(-2.9,2.9)]
    else:awn(m,S,TR(0,h*.98,zf+.30),2.6,1.3,7,.35);[tb(m,[(s*1.3,-.3,zf+1.55),(s*1.3,h*.98-.35,zf+1.55)],.06,S.tr,6,1) for s in(-1,1)]
    for s in(-1,1):lampS(m,S,(s*1.7,1.75,zf+(1.68 if S.n==4 else 1.62)),1.5)
    rg=S.roof in('tile','thatch','slate','snow','slab','ribs','pedi','turf','hull');[flag(m,S,(s*(w/2-.6 if S.n==4 else w/2*.72),t-.6 if rg else y-.05,0),1.7 if rg else t-y+(1.1 if S.roof not in('flat','flatdome') else .6)) for s in(-1,1)] if S.flag and S.roof not in('leaf','cap') else 0;z1=zf+(.12 if S.n==4 else .3);tb(m,[(2.5,2.62,z1),(2.5,2.66,z1+1.0)],.040,IR,6,1,irn());[bx(m,(1.7,.08,.40),(s*3.2,.46,zf+.52),LTW,bev=.01) for s in(-1,1)];[bx(m,(.08,.44,.34),(s*3.2+q*.7,.22,zf+.52),S.tr,bev=0) for s in(-1,1) for q in(-1,1)]
def villa(m,S):         # a rich house: two storeys, a wing or a turret, a balcony on columns, urns
    w,d=8.4,6.6;plinth_(m,S,w,d);h=S.hf*1.12;a=5.6;cx=-1.2;y=block(m,S,a,d-.5,.1,h,2,cx=cx,door=0);t=roof(m,S,a,d-.5,y,cx,axis='z');y2=block(m,S,2.9,4.6,.1,h,1,cx=w/2-1.65,cz=-.5);roof(m,S,2.9,4.6,y2,w/2-1.65,-.5,axis='x' if S.roof in('tile','thatch','slate','snow') else None,top=0);zf=(d-.5)/2;zo=.28 if S.n!=4 else .02
    dr(m,S,TR(0,.1,zf+(0 if S.n==4 else -.10)+(.12 if S.skin=='logs' else .05)),1.95,1.05);bx(m,(3.0,.14,1.35),(0,h+.12,zf+.62),S.tr if S.skin!='marble' else S.base,bev=.02);cc=S.tr if S.skin not in('adobe','stucco','marble') else 0xf8f4ea
    for s in(-1,1):ro(m,[(.17,0),(.17,.12),(.115,.18),(.10,h*.5),(.10,h-.22),(.16,h-.10),(.18,h+.05)],(s*1.32,.0,zf+1.12),cc,9,wd(cc));lampS(m,S,(s*.86,1.9,zf+.14),1.0);ro(m,[(0,0),(.16,0),(.10,.10),(.26,.34),(.30,.56),(.24,.60)],(s*1.9,0,zf+1.0),0xb86a4a if S.skin!='marble' else 0xe8e2d2,9,caps=False);ball(m,.30,lambda co,n,t:C(0x5a9a44)*lerp(.6,1.2,sstep(-.6,.9,n.y)),M=TR(s*1.9,.78,zf+1.0),seg=9,rows=6)
    [bx(m,(.06,.5,.06),(-1.4+2.8*i/7,h+.44,zf+1.22),S.acc,bev=0,paint=brs(S.acc) if S.acc==GOLD else None) for i in range(8)];bx(m,(2.95,.07,.09),(0,h+.70,zf+1.22),S.acc,bev=0,paint=brs(S.acc) if S.acc==GOLD else None);stack(m,S,cx-1.6,-1.6,y,t+.5,.56);flag(m,S,(cx,t-.15,0),1.5) if S.roof not in('leaf','cap','snow') else 0
def hall(m,S):          # where the town does its business: one great storey, tall windows, a bell or a clock over the door
    w,d=10.4,7.6;plinth_(m,S,w,d,.42);H=S.hf*1.75;y=block(m,S,w-.4,d-.4,.3,H,1,door=1,dbl=1,dh=2.35,dw=1.1);zf=d/2-.2;t=roof(m,S,w-.4,d-.4,y,axis='x',top=0)
    for i in range(3):bx(m,(3.6-.5*i,.16,.42),(0,.08+.14*i,zf+1.02-.32*i),S.base,bev=.02,paint=stn(S.base))
    # the front rises into a gable of its own
    if S.n==4 and S.roof not in('flat','flatdome','comb'):
        pw,zw=wp(S);m.box((3.6,1.2,1.2),pw,bevel=0,M=TR(0,y+.5,zf-.55),zone=zw);sk=St(**{**S.__dict__,'fin':None});roof(m,sk,3.5,2.2,y+1.1,0,zf-1.05,axis='z',top=0) if S.roof not in('pagoda','palm','hip','witch') else roof(m,S,3.5,2.2,y+1.1,0,zf-1.05,top=0)
    q=.62;yy=y+(.52 if S.roof not in('flat','flatdome','comb') else -.75);m.lathe([(q,-.05),(q,.06),(q*.84,.09),(q*.80,.04),(0,.05)],16,lambda co,n,t:C(0xfdf6e0) if math.hypot(co.x,co.y-yy)<q*.80 else C(S.acc)*lerp(.6,1.2,sstep(-.6,.9,n.y+n.z)),M=TR(0,yy,zf+(.10 if S.n==4 else .38))@RX(math.pi/2));zc=zf+(.17 if S.n==4 else .45);bx(m,(.05,.40,.03),(0,yy+.16,zc),INK,bev=0);bx(m,(.28,.05,.03),(.11,yy,zc),INK,bev=0)
    for s in(-1,1):banner(m,S,TR(s*1.75,y-.55 if S.n==4 else y-.4,zf+(.10 if S.n==4 else .0)),.72,2.0)
    turret(m,S,0,t-.5 if S.roof not in('flat','flatdome','comb','crown') else t-.1,-.0,.95,1.5,bell=1)
def turret(m,S,x,y,z,r,h,bell=0,n=None,fl=1,ov=.32):   # a small tower standing on something: open with a bell, or closed with windows
    S2=St(**{**S.__dict__,'n':S.n if S.n!=4 else (8 if S.keep!='tiers' else 4)});nn=S2.n;pw,zw=wp(S)
    if bell:
        prism(m,S2,r*2,r*2,y-.3,y+.35,pw,zw,cx=x,cz=z);[tb(m,[(x+a*.92,y+.3,z+b*.92),(x+a*.92,y+h,z+b*.92)],.07,S.tr,5,1) for a,b in foot(S2,r*2,r*2)];bigbell(m,(x,y+.42,z),r*.40);prism(m,S2,r*2,r*2,y+h-.08,y+h+.06,wd(S.tr),None,.08,.08,cx=x,cz=z);y1=y+h+.04
    else:
        prism(m,S2,r*2,r*2,y,y+h,pw,zw,cx=x,cz=z);ringb(m,S2,r*2,r*2,y+h-.10,.20,.08,S.tr,x,z)
        for M,l,i in sides(S2,r*2,r*2,y,x,z):
            if S.skin in('logs','rubble','brass','basalt','bark','posts','mat'):skin(m,S,M,l,h,fl,i,3)
            if i%2==0:[wn(m,S,M@TR(0,h*(f+.62)/fl,.04+(.12 if S.skin in('logs','basalt','bark') else 0)),min(.5,l*.6),.62,1) for f in range(fl)]
        y1=y+h
    return capr(m,S,r*2,y1,x,z,ov)
def capr(m,S,w,y,x,z,ov=.32,rise=None):       # the roof of a tower
    k=S.roof;pr,zr=rp(S)
    if k in('flatdome',):return domed(m,S,w*.52,y,x,z,k=1.0,onion=.0 if S.rc else .6)
    if k in('flat',):S2=St(**{**S.__dict__,'n':8});return flat_(m,S2,w,w,y,x,z,1,.36,.16)
    if k=='comb':return roof(m,S,w,w,y,x,z)
    if k in('pagoda',):return hipped(m,S,w,w,y,x,z,1.0,.5,up=.36,cur=1.35)
    if k=='witch':return coned(m,S,w,w,y,x,z,3.0,.30,8,6,cur=1.35,tilt=.05)
    if k in('snow',):return coned(m,S,w,w,y,x,z,2.1,.30,8,4,paint=lambda co,n,t:C(0xf4faff)*lerp(.70,1.05,sstep(-.6,.8,n.y)))
    if k in('thatch','palm','turf'):return coned(m,S,w,w,y,x,z,1.7,.42,12,3,paint=tag(wd(S.rc or (0xdcae42 if k!='turf' else 0x6fae48),.6,1.15,.12,7),5 if k!='turf' else 0),cur=1.1)
    if k=='slate':return coned(m,S,w,w,y,x,z,3.2,.22,8,6)
    if k in('crown','boiler','cap','leaf','waxcomb','tent'):S2=St(**{**S.__dict__});return roof(m,S2,w,w,y,x,z,top=0)
    if k=='slab':return hipped(m,S,w,w,y,x,z,.9,.34,up=.16,paint=tag(wd(0xb8322a),2),fin=1,cur=1.2)
    if k=='pedi':return domed(m,S,w*.54,y,x,z,k=.8)
    if k=='hull':return coned(m,S,w,w,y,x,z,1.9,.26,8,4,paint=wd(0x5a4030))
    return coned(m,S,w,w,y,x,z,1.9 if k!='ribs' else 1.7,.32,8,5)
def barn(m,S):          # a store with doors a cart will go through
    w,d=8.2,6.0;plinth_(m,S,w,d,.2);H=S.hf*1.35;S2=St(**{**S.__dict__,'shut':None});y=block(m,S2,w-.4,d-.4,.1,H,1,door=0,wins=0);zf=d/2-.2;zo=.30 if S.skin in('basalt','bark') else .14 if S.skin in('logs','clap','hide','rubble') else .06;t=roof(m,S,w-.4,d-.4,y,axis='x',top=0)
    M=TR(0,.1,zf+(zo if S.n==4 else zo-.02));dw,dh=2.3,2.55
    for s in(-1,1):
        [fb(m,M,(dw/2/3-.02,dh,.07),(s*dw/2*(j+.5)/3,dh/2,.0),vr(S.dc,.10)) for j in range(3)];fb(m,M,(.13,dh*1.02,.05),(s*dw*.25,dh/2,.05),hx(S.dc,.7),R=RZ(s*.40));[fb(m,M,(dw/2-.06,.13,.05),(s*dw*.25,yy,.05),hx(S.dc,.7)) for yy in(.16,dh-.16)];fb(m,M,(.16,dh+.1,.16),(s*(dw/2+.08),dh/2,.03),S.tr)
    fb(m,M,(dw+.5,.18,.20),(0,dh+.10,.04),S.tr);[wn(m,S2,TR(s*(w/2-1.3),H*.66,zf+zo-.02),.5,.42,0) for s in(-1,1)] if S.n==4 else 0
    tb(m,[(0,y+.05,zf+.05),(0,y+.12,zf+1.15)],.07,S.tr,6,1);tb(m,[(0,y+.08,zf+1.05),(0,y-1.0,zf+1.05)],.018,CRM,4,1);[ro(m,[(0,0),(.30,.04),(.34,.30),(.20,.52),(0,.56)],(s*(1.9+.55*i),.0,zf+.42),vr(0xb89a68,.08),8) for s,i in((-1,0),(-1,1),(1,0))];bx(m,(.8,.72,.8),(2.75,.36,zf+.55),0xa87a48,bev=.02)
# ---------- the ruler's seat ----------
def steps(m,S,w,z,n=4,h=.18,dp=.38):[bx(m,(w-.0*i,h,dp+.1),(0,h*(i+.5),z+dp*(n-i-.5)),S.base,bev=.02,paint=stn(S.base)) for i in range(n)]
def keep(m,S):
    w,d=16.0,12.0;k=S.keep;zf=d/2;h=S.hf*1.22
    if k=='castle':
        plinth_(m,S,w-1.4,d-1.4,.7);y=block(m,S,w-2.4,d-2.4,.6,h,2,door=1,dbl=1,dw=1.3,dh=2.7,skip=(0,));zq=d/2-1.2;sf=S.roof in('tile','slate','thatch','snow','hip','witch','slab');roof(m,S,w-2.4,d-2.4,y,axis='x',top=0,rise=.8);y3=block(m,S,6.2,6.0,y,h*.9,2,cz=-.4);t=roof(m,S,6.2,6.0,y3,0,-.4,top=0);flag(m,S,(0,t-.1,-.4),2.8,1.4,.9)
        for sx in(-1,1):
            for sz in(-1,1):tt=turret(m,S,sx*(w/2-1.55),-.6,sz*(d/2-1.55),1.5,(h*2+2.2 if sz>0 else h*2+3.4)+.6,fl=3);flag(m,S,(sx*(w/2-1.55),tt-.1,sz*(d/2-1.55)),1.5,.8,.5) if sz>0 else 0
        gatef(m,S,zq,h);[banner(m,S,TR(s*3.9,y-.5,zq+.12),.95,2.9) for s in(-1,1)]
    elif k=='palace':
        plinth_(m,S,w-.6,d-.6,.9);yy=.8;y=block(m,S,w-3.4,d-3.4,yy,h*1.1,2,door=1,dbl=1,dw=1.3,dh=2.7,cz=-.8,skip=(0,));zq=(d-3.4)/2-.8;t0=flat_(m,S,w-3.4,d-3.4,y,0,-.8,S.wall in('mud','mud2'));n=8 if S.skin!='marble' else 10;cc=0xf8f4ea if S.skin!='adobe' or S.wc is None else hx(S.wc,1.1)
        for i in range(n):x=-(w/2-1.0)+(w-2.0)*i/(n-1);ro(m,[(.30,0),(.30,.18),(.20,.26),(.18,h*.6),(.17,h*1.1-.30),(.28,h*1.1-.12),(.30,h*1.1+.02)],(x,yy,zq+1.9),cc,10,wd(cc)) if abs(x)>.9 else 0
        bx(m,(w-1.2,.36,2.5),(0,yy+h*1.1+.18,zq+1.05),cc,bev=.03);[bx(m,(.30,.36,.22),(-(w/2-.9)+(w-1.8)*i/12,yy+h*1.1+.52,zq+2.12),cc,bev=.02) for i in range(13)];S8=St(**{**S.__dict__,'n':8});pw,zw=wp(S);prism(m,S8,7.0,7.0,t0-.3,t0+1.9,pw,zw,cz=-.9)
        for M,l,i in sides(S8,7.0,7.0,t0,0,-.9):wn(m,S,M@TR(0,.95,.02),.7,1.0,1);fb(m,M,(l+.05,.16,.12),(0,1.82,.03),cc)
        if S.roof in('flat',):S2=St(**{**S.__dict__});m.box((5.2,2.6,4.8),pw,bevel=.14,segs=2,M=TR(0,t0+3.1,-.9),zone=zw);[wn(m,S,TR(x,t0+3.2,-.9+2.42),.6,.8) for x in(-1.5,0,1.5)];t=flat_(m,S,5.2,4.8,t0+4.4,0,-.9,0,.4);m.box((2.6,2.0,2.4),pw,bevel=.12,segs=2,M=TR(.7,t0+5.4,-1.1),zone=zw);t=flat_(m,S,2.6,2.4,t0+6.4,.7,-1.1,0,.3);flag(m,S,(.7,t,-1.1),2.4,1.2,.8)
        else:t=domed(m,S,3.4,t0+1.9,0,-.9,k=.92,seg=24,onion=0 if S.rc or S.skin=='marble' else .7);flag(m,S,(0,t+.3,-.9),1.6,1.1,.7)
        for s in(-1,1):
            r=.95
            if S.skin=='marble':finial(m,(s*(w/2-1.4),yy+h*1.1+.36,zq+1.4),1.0)
            else:tt=turret(m,S,s*(w/2-1.35),-.6,-d/2+1.35,r+.25,h*2.2+3.2,fl=3);turret(m,S,s*(w/2-1.35),-.6,d/2-3.0,r,h*2.2+1.0,fl=2) if S.roof!='flat' else 0
        [banner(m,S,TR(s*3.4,yy+h*2.0,zq+.10),.95,2.6) for s in(-1,1)];zf=zq+2.3;[bx(m,(5.2,.20,.42),(0,.10+.2*i,zf+1.7-.42*i),S.base,bev=.02,paint=stn(S.base)) for i in range(4)]
    elif k=='tiers':
        plinth_(m,S,w-.6,d-.6,.9);yy=.8;W,D=w-3.2,d-3.2;y=block(m,S,W,D,yy,h*1.15,1,door=1,dbl=1,dw=1.3,dh=2.5);cz=0
        if S.roof=='comb':
            for q in(1,2):prism(m,S,W-q*2.6+2.6,D-q*2.2+2.2,y,y+.3,wd(S.tr),None,.25,.2);y+=.3;W2,D2=W-q*2.6,D-q*2.2;y=block(m,S,W2,D2,y,h*.86,1)
            t=roof(m,S,W-5.2,D-4.4,y)
        else:
            for q in(1,2):
                hipped(m,S,W-(q-1)*3.2,D-(q-1)*2.6,y,0,0,.62,.85,up=.5 if S.roof=='pagoda' else 0,cur=1.35 if S.roof=='pagoda' else 1,top=.5,fin=0,rows=3,**({} if S.roof=='pagoda' else dict(paint=tag(wd(S.rc or 0xd0b05a,.6,1.14,.12,6),5),ridge=0)));W2,D2=W-q*3.2,D-q*2.6;y=block(m,S,W2,D2,y+.55,h*.92,1)
            t=roof(m,S,W-6.4,D-5.2,y);zf=D/2
        [banner(m,S,TR(s*2.9,yy+h*1.05,D/2+.10),.85,2.2) for s in(-1,1)];steps(m,S,4.6,D/2+.1,4,.22,.42);[lampS(m,S,(s*1.5,2.5,D/2+.18),1.6) for s in(-1,1)]
        for s in(-1,1):tb(m,[(s*(w/2-.8),-.4,zf-.6 if S.roof!='comb' else d/2-.8),(s*(w/2-.8),3.6,zf-.6 if S.roof!='comb' else d/2-.8)],.12,S.tr,7,1);flag(m,S,(s*(w/2-.8),3.4,zf-.6 if S.roof!='comb' else d/2-.8),1.6,1.1,.8)
    elif k=='hall':
        plinth_(m,S,w-1.2,d-.8,.6);H=S.hf*1.5;y=block(m,S,w-1.8,d-1.6,.5,H,1,door=1,dbl=1,dw=1.3,dh=2.6);zq=(d-1.6)/2;S2=St(**{**S.__dict__});y2=y+1.3;pr,zr=rp(S)
        if S.roof=='turf':t=roof(m,S,w-1.8,d-1.6,y,axis='x',rise=.95)
        elif S.roof=='hull':t=roof(m,S,w-1.8,d-1.6,y,axis='x',rise=1.0)
        else:t=roof(m,S,w-1.8,d-1.6,y,axis='x',rise=.98)
        # the front hall crosses it, its gable over the door
        yy=block(m,S,6.0,3.0,.5,H+.5,1,cz=zq+.35,door=1,dbl=1,dw=1.3,dh=2.6);tt=roof(m,S,6.0,4.6,yy,0,zq-.45,axis='z',rise=1.05);[tb(m,[(s*2.7,-.3,zq+2.5),(s*2.7,yy+.1,zq+2.5)],.16,S.tr,8,1) for s in(-1,1)];tb(m,[(-2.9,yy+.10,zq+2.5),(2.9,yy+.10,zq+2.5)],.14,S.tr,7,1);steps(m,S,4.0,zq+1.8,3,.17,.36)
        for s in(-1,1):turret(m,S,s*(w/2-1.5),-.5,-d/2+1.6,1.45,H*1.9+2.0,fl=3);lampS(m,S,(s*1.6,2.6,zq+2.1),1.7);banner(m,S,TR(s*2.35,yy-.4,zq+1.98),.8,2.5)
        turret(m,S,0,t-.6,-.6,1.2,1.9,bell=1)
    else:             # drums, one on another
        plinth_(m,S,w-1.6,d-1.0,.7);y=block(m,S,11.5,10.4,.5,h*1.05,2,door=1,dbl=0,dw=1.6,dh=2.6);prism(m,S,11.5,10.4,y-.05,y+.25,wd(S.tr),None,.5,.55);rail_(m,S,11.5,10.4,y+.25,.42);y=block(m,S,8.0,7.4,y+.2,h*1.0,1);prism(m,S,8.0,7.4,y-.05,y+.2,wd(S.tr),None,.38,.42);rail_(m,S,8.0,7.4,y+.2,.32);y=block(m,S,5.2,4.9,y+.15,h*.95,1);t=roof(m,S,5.2,4.9,y);flag(m,S,(0,t-.1,0),2.6,1.4,.9)
        for sx in(-1,1):turret(m,S,sx*(w/2-1.6),-.6,1.6,1.5,h*2.1+1.6,fl=2);turret(m,S,sx*(w/2-2.2),-.6,-3.6,1.35,h*2.1+3.0,fl=3)
        steps(m,S,3.6,10.4/2+.1,3,.18,.38);[lampS(m,S,(s*1.5,2.6,10.4/2+.10),1.7) for s in(-1,1)];[banner(m,S,TR(s*2.4,h*1.9,10.4/2-.15)@RY(s*.30),.9,2.6) for s in(-1,1)]
def rail_(m,S,w,d,y,g,n=None):
    S2=S;P=foot(S2,w,d,g);[tb(m,[(x,y,z),(x,y+.72,z)],.055,S.tr,5,1) for x,z in P];[tb(m,[(P[i][0],y+.70,P[i][1]),(P[(i+1)%len(P)][0],y+.70,P[(i+1)%len(P)][1])],.045,S.acc if S.acc==GOLD else S.tr,5,1) for i in range(len(P))]
def gatef(m,S,z,h):     # the great door of a castle: a porch with its own gable and steps
    y=block(m,S,4.4,2.2,.6,h*1.25,1,cz=z+.5,door=1,dbl=1,dw=1.3,dh=2.6);roof(m,S,4.4,2.4,y,0,z+.4,axis='z',top=0);steps(m,S,3.4,z+1.6,3,.2,.38);[lampS(m,S,(s*1.55,2.7,z+1.72),1.6) for s in(-1,1)]
# ---------- the temple ----------
def temple(m,S):
    w,d=9.2,11.2;k=S.tem;h=S.hf*1.9;zf=d/2
    if k in('spire','stave'):
        plinth_(m,S,w-1.6,d-.6,.5);y=block(m,S,w-2.4,d-3.4,.4,h,1,cz=-1.0,wins=1);t=roof(m,S,w-2.4,d-3.4,y,0,-1.0,axis='z',rise=1.25 if k=='spire' else 1.15)
        for s in(-1,1):y1=block(m,S,1.7,d-4.4,.4,h*.52,1,cx=s*(w/2-.85),cz=-1.0,dress=1);pr,zr=rp(S) if S.roof not in('snow','thatch') else (wd(0xf0f6fc if S.roof=='snow' else 0xdcae42),None);patch(m,(s*(w/2+.25),y1-.05,-1-(d-4.4)/2-.2),(s*(w/2+.25),y1-.05,-1+(d-4.4)/2+.2),(s*(w/2-1.8),y1+1.0,-1-(d-4.4)/2-.2),(s*(w/2-1.8),y1+1.0,-1+(d-4.4)/2+.2),3,8,pr,zr,.08)
        zq=zf-1.75;yt=block(m,S,3.4,3.3,.4,h*.62,2,cz=zq,door=1,dw=1.2,dh=2.3,nof=1);yt=block(m,S,3.0,2.9,yt,1.5,1,cz=zq,wins=0);S2=St(**{**S.__dict__,'win':'lancet' if S.win!='round' else 'round'});[wn(m,S2,M@TR(0,.75,.06),.8,.8,0) for M,l,i in sides(S,3.0,2.9,yt-1.5,0,zq)];tt=(hipped(m,S,3.0,2.9,yt,0,zq,3.4,.30,rows=7,K=3,**(dict(paint=lambda co,n,t:C(0xf4faff)*lerp(.70,1.05,sstep(-.6,.8,n.y))) if S.roof=='snow' else dict(paint=wd(0x5a6a7a)) if S.roof=='thatch' else {})));holy(m,S,(0,tt+.30,zq),1.1);steps(m,S,2.6,zf-.05,3,.15,.34)
        rosew(m,S,TR(0,.4+h*.86,zq+1.67),.55)
    elif k=='columns':
        for i in range(3):bx(m,(w-.36*i,.24,d-.36*i),(0,.12+.24*i-.0,0),S.base,bev=.02,paint=stn(S.base,.7,1.1,.05));
        prism(m,S,w-1,d-1,-.9,.1,stn(S.base));y=.72;cw,cd=w-3.4,d-4.2;Y=block(m,S,cw,cd,y,h,1,cz=-.5,door=1,dbl=1,dw=1.2,dh=2.7,wins=1);cc=0xfaf6ec;nx,nz=4,6;X=[-(w/2-.95)+(w-1.9)*i/(nx-1) for i in range(nx)];Z=[-(d/2-.95)+(d-1.9)*i/(nz-1) for i in range(nz)]
        for i,x in enumerate(X):
            for j,z in enumerate(Z):
                if i in(0,nx-1) or j in(0,nz-1):ro(m,[(.33,0),(.33,.14),(.25,.22),(.235,h*.5),(.20,h-.34),(.31,h-.14),(.33,h)],(x,y,z),cc,10,wd(cc,.72,1.08,.02))
        S2=St(**{**S.__dict__,'roof':'pedi'});bx(m,(w-.9,.42,d-.9),(0,Y+.20,0),cc,bev=.02);t=roof(m,S2,w-1.1,d-1.1,Y+.40,axis='z',rise=.46);steps(m,S,3.6,zf-.1,3,.18,.34);holy(m,S,(0,t+.1,0),1.0);[brazier(m,(s*2.5,0,zf+.30),1.0) for s in(-1,1)]
    elif k=='dome':
        plinth_(m,S,w-.6,d-.8,.5);y=block(m,S,w-1.4,d-2.4,.4,h*.9,1,cz=-.6);t0=flat_(m,S,w-1.4,d-2.4,y,0,-.6,1);S8=St(**{**S.__dict__,'n':8});pw,zw=wp(S);prism(m,S8,5.4,5.4,t0-.35,t0+1.2,pw,zw,cz=-.8);[wn(m,S,M@TR(0,.6,.02),.5,.6) for M,l,i in sides(S8,5.4,5.4,t0,0,-.8)];gold=S.id=='sands';t=domed(m,S,2.65,t0+1.2,0,-.8,k=1.0,seg=22,onion=.8 if gold else .1,paint=irn(0xe8a83a,1.1) if gold else None);holy(m,S,(0,t+.35,-.8),1.1);zq=zf-1.9
        yp=block(m,S,3.6,1.5,.4,h*1.15,1,cz=zq+.6,door=1,dbl=1,dw=1.15,dh=2.4,wins=0);flat_(m,S,3.6,1.5,yp,0,zq+.6,1);rosew(m,S,TR(0,yp-.75,zq+1.38),.46);steps(m,S,3.0,zf-.5,3,.16,.34)
        for s in(-1,1):turret(m,S,s*(w/2-.75),-.5,zf-1.9,.72,h*(2.3 if s>0 or gold else 1.5)+.5,fl=2) if gold else belfry(m,S,s*(w/2-.85),zf-1.7,h*(1.75 if s<0 else 1.35))
    elif k=='tiers':
        plinth_(m,S,w-.6,d-2.6,.7);yy=.6;W,D=w-2.0,w-2.0;cz=-.2;y=yy;S4=S
        for q in range(4):
            y=block(m,S,W,D,y,S.hf*(1.12-.1*q),1,cz=cz,door=q==0,dw=1.2,dh=2.1)
            if q<3:hipped(m,S,W,D,y,0,cz,.62,.72,up=.42 if S.roof=='pagoda' else .14 if S.roof=='slab' else 0,cur=1.3,top=.56,fin=0,rows=3,**({} if S.roof=='pagoda' else dict(paint=tag(wd(S.rc or (0xb8322a if S.roof=='slab' else 0xd0b05a),.6,1.14,.12,6),2 if S.roof=='slab' else 5),ridge=S.roof=='slab')));y+=.42;W-=1.5;D-=1.5
        t=capr(m,S,W+.0,y,0,cz,.5);holy(m,S,(0,t+.45,cz),.9);steps(m,S,3.2,(w-2.0)/2+cz+.05,4,.17,.36);[brazier(m,(s*2.4,0,zf-1.0),1.0) for s in(-1,1)];[(tb(m,[(s*(w/2-.5),-.3,zf-.7),(s*(w/2-.5),3.9,zf-.7)],.13,S.tr,8,1)) for s in(-1,1)];tb(m,[(-w/2+.1,3.95,zf-.7),(w/2-.1,3.95,zf-.7)],.14,S.tr,7,1);tb(m,[(-w/2+.4,3.45,zf-.7),(w/2-.4,3.45,zf-.7)],.09,S.tr,6,1)
    elif k=='pyramid':
        y=0;W,D=w,d-1.6;cz=-.8
        for q in range(5):hh=1.05;prism(m,S,W,D,y-(.8 if q==0 else 0),y+hh,wd(hx(S.wc,1+.03*(q%2))),None,0,-.16,cz=cz);ringb(m,S,W-.3,D-.3,y+hh-.10,.22,.06,S.tr,cz=cz);[fb(m,M,(.34,.42,.08),(x*l*.30,hh*.45,.02),[0xb8402e,S.acc,GOLD][(q+i)%3],.02) for M,l,i in sides(S,W-.16,D-.16,y,0,cz) for x in(-1,1)];y+=hh;W-=1.35;D-=1.35
        S2=St(**{**S.__dict__});yb=block(m,S2,W+.2,D-.4,y,2.1,1,cz=cz,door=1,wins=0,dh=1.6);t=roof(m,S2,W+.2,D-.4,yb,0,cz);n=12;[bx(m,(1.9,y/n+.02,.34),(0,y/n*(i+.5),zf-.25-(zf-.25-(cz+D/2+.15))*(i/n)),S.tr,bev=.02,paint=stn(S.tr)) for i in range(n)];[tb(m,[(s*1.15,.1,zf-.1),(s*1.15,y+.12,cz+D/2+.3)],.20,S.wc,6,1) for s in(-1,1)];[brazier(m,(s*1.9,0,zf-.4),1.0) for s in(-1,1)]
        dr(m,S,TR(0,.0,zf+.02),1.7,1.0);bx(m,(2.2,2.2,1.0),(0,1.0,zf-.52),S.wc,bev=.03,paint=stn(S.wc));bx(m,(2.5,.24,1.2),(0,2.2,zf-.50),S.tr,bev=.03,paint=stn(S.tr))
    elif k=='hallshrine':
        plinth_(m,S,w-1.4,d-1.4,.5);y=block(m,S,w-2.2,d-2.8,.4,h*.92,1,cz=-.6,door=1,dbl=1,dw=1.2,dh=2.4);t=roof(m,S,w-2.2,d-2.8,y,0,-.6,axis='z',rise=1.25);zq=(d-2.8)/2-.6;turret(m,S,0,t-.7,-1.4,1.15,2.0,bell=1);[tb(m,[(s*(1.9+.0*i),-.3,zq+1.3),(s*1.9,h*.66,zq+1.3)],.13,S.tr,8,1) for i,s in enumerate((-1,1))];roof(m,St(**{**S.__dict__,'fin':None}),4.0,2.4,h*.66,0,zq+.5,axis='z',rise=.8,top=0);steps(m,S,3.0,zq+1.2,3,.15,.34);rosew(m,S,TR(0,y+1.1,zq+.10),.6);[brazier(m,(s*3.0,0,zf-.7),1.05) for s in(-1,1)]
    else:             # a round shrine with a ring of posts and a fire that is never let out
        plinth_(m,S,w-.4,w-.4,.5);y=block(m,S,6.2,6.2,.4,h,1,cz=-.6,door=1,dw=1.4,dh=2.3);t=roof(m,S,6.2,6.2,y,0,-.6,rise=None);n=10
        for i in range(n):
            a=TAU*(i+.5)/n;x,z=4.15*math.sin(a),4.15*math.cos(a)-.3;tb(m,[(x,-.4,z),(x,h*.74,z)],.15,S.tr if S.skin!='stalk' else 0xe8d8e8,7,1);ro(m,[(.20,0),(.26,.08),(.20,.18),(0,.22)],(x,h*.74,z),S.acc,7,brs(S.acc));b=TAU*(i+1.5)/n
            if i!=n-1 and abs(math.sin((a+b)/2))>.12 or math.cos((a+b)/2)<0:tb(m,[(x,h*.72,z),((4.05*math.sin((a+b)/2)),h*.72-.25,4.05*math.cos((a+b)/2)-.3),(4.15*math.sin(b),h*.72,4.15*math.cos(b)-.3)],.07,S.tr,5,3)
        holy(m,S,(0,t+.2,-.6),1.2);steps(m,S,3.2,3.0,3,.15,.34);[brazier(m,(s*2.3,0,zf-.8),1.15) for s in(-1,1)]
def brazier(m,p,s=1):
    if LO[0]:return
    ro(m,[(.26*s,0),(.22*s,.06*s),(.07*s,.14*s),(.06*s,.80*s),(.14*s,.90*s)],p,IR,8,irn(),caps=False);ro(m,[(.10*s,.86*s),(.34*s,1.02*s),(.40*s,1.20*s),(.34*s,1.20*s),(.10*s,1.04*s)],p,IR,10,irn(),caps=False);flame(m,(p[0],p[1]+1.08*s,p[2]),1.9*s,3,int(p[0]*9+5))
def rosew(m,S,M,r):
    if LO[0]:return
    # a round window of many parts over a holy door
    P=[(r*math.sin(TAU*i/12),r*math.cos(TAU*i/12)) for i in range(12)];cs=[0xff9a5a,0x7ad8ff,0xffe07a,0xc08aff];
    for i in range(12):a,b=P[i],P[(i+1)%12];m.mesh([V3(0,0,.02),V3(a[0],a[1],.02),V3(b[0],b[1],.02)],[(0,1,2)],flat3(cs[i%4]),M=M,ao=0);orient(m.parts[-1][0],M.to_3x3()@V3(0,0,1));lit(m,m.parts[-1][0])
    m.loft([[M@V3(q*x,q*y,z) for x,y in P] for q,z in((.96,0),(1.0,.09),(1.2,.08),(1.26,0))],wd(S.tr if S.skin!='stucco' else 0xf8f4ea),caps=False,angle=40)
def holy(m,S,p,s=1):      # the sign on top: a ring with a star in it
    m.lathe([(.26*s,-.05*s),(.34*s,-.05*s),(.34*s,.05*s),(.26*s,.05*s),(.26*s,-.05*s)],14,brs(S.acc if S.acc not in(0xf0e8d4,) else GOLD),M=TR(p[0],p[1]+.55*s,p[2])@RX(math.pi/2),caps=False);tb(m,[(p[0],p[1]-.2,p[2]),(p[0],p[1]+.24*s,p[2])],.05*s,GOLD,6,1,brs());plate(m,starpts(.20*s,8,.5),-.03*s,.03*s,brs(),M=TR(p[0],p[1]+.55*s,p[2]),bevel=0)
def belfry(m,S,x,z,h):
    pw,zw=wp(S);m.box((1.5,h+.5,1.5),pw,bevel=.08,segs=2,M=TR(x,h/2-.25,z),zone=zw);[m.box((.36,1.3,.36),pw,bevel=.04,M=TR(x+a*.56,h+.65,z+b*.56),zone=zw) for a in(-1,1) for b in(-1,1)];m.box((1.7,.34,1.7),pw,bevel=.08,segs=2,M=TR(x,h+1.45,z),zone=zw);bigbell(m,(x,h+.36,z),.42);S2=S;domed(m,S,.62,h+1.6,x,z,k=.8,drum=0)
# ---------- the town wall: a length of six metres along x, its outer face at +z; a tower; a gate with the way through it along z ----------
WH=4.3;WT=1.3
def wface(m,S,L,h,t,k,y0=-3.0):
    c=S.wc or 0xc8b898;st=lambda h_,**q:stn(h_,**q)
    return c
def crenel(m,L,y,t,c,pt,n=None,w=.62,h=.55,zone=None):n=n or round(L/1.2);[bx(m,(w,h,.34),(-L/2+L*(i+.5)/n,y+h/2,t/2-.17),c,bev=.03,paint=pt,zone=zone) for i in range(n)]
def wallseg(m,S,L=6.0,h=WH,t=WT,seed=1):
    k=S.wall;rn=random.Random(seed*31+7);y0=-2.6;CUR[0]=dict(rubble=8,basalt=8,stal=8,iron=2,wax=0,hedge=0,bamboo=0).get(k,2 if k in('stone','brick','ashlar','white','coped','mud','mud2','glyph','pastel','flint') else 1);wall_(m,S,L,h,t,k,rn,y0);CUR[0]=1
def wall_(m,S,L,h,t,k,rn,y0):
    if k in('stone','brick','ashlar','white','coped','mud','mud2','rubble','glyph','pastel','flint'):
        c={'brick':0xa85a44,'ashlar':0xe0d8c4,'white':0xf4f0e6,'coped':0xf0ebe0,'mud':0xd8b078,'mud2':0xc88a5a,'rubble':0x8a8a94,'glyph':0x98a68c,'pastel':0xc8b0e8,'flint':0xa8a294}.get(k,0x9a968c);P=tag(stn(c,.64,1.14,.12,2.4),7 if k in('mud','mud2','white','coped','pastel') else 2);bx(m,(L+.02,h-y0,t),(0,(h+y0)/2,0),c,bev=0,paint=P);bx(m,(L+.02,1.0-y0*.0+2.4,t+.34),(0,-.9,0),hx(c,.9),bev=.03,paint=stn(hx(c,.9)))
        if k in('mud','mud2'):
            crenel(m,L,h,t,c,P,5,.7,.42);[m.mesh([V3(-L/2+L*(i+.5)/5+x,h+.40,t/2-.17+z) for x,z in((-.35,.17),(.35,.17),(.35,-.17),(-.35,-.17))]+[V3(-L/2+L*(i+.5)/5,h+.95,t/2-.17)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],P) for i in range(5)] if k=='mud' else 0;[tb(m,[(-L/2+L*(i+.5)/6,h-.7,t/2-.1),(-L/2+L*(i+.5)/6,h-.7,t/2+.30)],.07,0x7a5434,5,1) for i in range(6)]
        elif k in('coped','white','pastel'):
            if k=='coped':
                for s in(-1,1):patch(m,(-L/2,h-.02,s*(t/2+.36)),(L/2,h-.02,s*(t/2+.36)),(-L/2,h+.52,0),(L/2,h+.52,0),2,9,wd(0x3f7a72),None,.08,under=0x5a3424);tb(m,[(-L/2,h+.55,0),(L/2,h+.55,0)],.10,0x2f5f5a,6,1)
                [tb(m,[(x,-.3,t/2+.06),(x,h-.05,t/2+.06)],.12,S.tr,7,1) for x in(-L/2+.02,L/2-.02)];[ro(m,[(0,-.03),(.42,-.02),(.42,.05),(.34,.05),(.34,.0),(0,.0)],(x,h*.60,t/2+.01),S.tr,12,None,RX(math.pi/2)) for x in(-1.5,1.5)]
            elif k=='white':bx(m,(L+.02,.26,t+.24),(0,h+.05,0),0x2f74b8,bev=.03);[bx(m,(.5,.5,.4),(-L/2+L*(i+.5)/5,h+.40,t/2-.2),0xfaf8f2,bev=.05,segs=2) for i in range(5)]
            else:[ro(m,[(0,-.30),(.42,-.28),(.52,0),(.40,.34),(0,.46)],(-L/2+L*(i+.5)/5,h+.22,0),[0xe8c8f4,0xb8d8f8,0xf8d8e8][i%3],9) for i in range(5)];tb(m,[(-L/2,h*.62,t/2+.02),(0,h*.82,t/2+.05),(L/2,h*.62,t/2+.02)],.07,GOLD,5,5,brs())
        elif k=='rubble':
            for _ in range(44):x,y=rn.uniform(-L*.48,L*.48),rn.uniform(-.4,h-.1);s=rn.choice((-1,1));bx(m,(rn.uniform(.4,.8),rn.uniform(.26,.42),.16),(x,y,s*t/2),vr(c,.18),RZ(rn.uniform(-.1,.1)),bev=.04)
            crenel(m,L,h,t,c,P,5,.7,.5);[bx(m,(.8,.12,.44),(-L/2+L*(i+.5)/5,h+.55,t/2-.17),0x54545e,bev=.02) for i in range(5)]
        elif k=='glyph':
            [bx(m,(1.12,.50,.08),(-L/2+.6+1.2*(i%5)+(.0 if (i//5)%2 else .0),.45+.60*(i//5),t/2+.0),vr(c,.13),bev=.02) for i in range(30) if rn.random()<.55 and .45+.60*(i//5)<h-.4];bx(m,(L+.02,.30,t+.30),(0,h+.10,0),S.tr,bev=.04,paint=stn(S.tr));[bx(m,(.72,.62,.5),(-L/2+L*(i+.5)/4,h+.52,0),c,bev=.05,paint=P) for i in range(4)]
            for x in(-1.5,1.5):M=TR(x,h*.60,t/2+.02);m.box((1.1,1.1,.12),wd(S.tr),bevel=.03,M=M);m.box((.62,.16,.10),wd(0xb8402e),bevel=.02,M=M@TR(0,-.26,.09));[ball(m,.12,flat3(S.acc),M=M@TR(s*.24,.16,.08),seg=8,rows=5) for s in(-1,1)]
            [[leafy2(m,TR(x+.2*math.sin(j),h-.1-.42*j,t/2+.12)@RY(j*2.1)@RX(1.2),.34,.10,0x3a7a34,0x90c860,n=3) for j in range(int(rn.uniform(3,7)))] for x in(-2.6,-.2,2.5)]
        elif k=='flint':
            crenel(m,L,h,t,c,P,5,.62,.5);[bx(m,(rn.uniform(.18,.34),rn.uniform(.14,.22),.05),(rn.uniform(-2.9,2.9),rn.uniform(.1,h-.3),t/2+.005),vr(rn.choice((0x5a5a62,0x8a8680,0xc8c2b4)),.12),bev=0) for _ in range(46)];[bx(m,(.30,.42,.10),(s*(L/2-.15),.25+.46*j,t/2+.02),0xd0c8b4,bev=.015) for s in(-1,1) for j in range(9)]
        else:
            crenel(m,L,h,t,c,P,5,.66,.55);bx(m,(L+.02,.16,t+.16),(0,h-.02,0),hx(c,.86) if k!='ashlar' else 0xf4eee0,bev=.02)
            for j in range(8):
                for i in range(6):
                    if rn.random()<.34:x=-L/2+.5+1.0*i+(.5 if j%2 else 0);bx(m,(.92 if k!='brick' else .62,.44 if k!='brick' else .24,.05),(min(L/2-.48,x),.30+.5*j,t/2+.005),vr(c,.14),bev=0)
            if k=='ashlar':[(m.tube([V3(x+.95*math.cos(a),1.9+.95*math.sin(a),t/2+.03) for a in [math.pi*i/8 for i in range(9)]],.10,5,wd(0xf4eee0),angle=40),[bx(m,(.22,1.9,.16),(x+s*.95,.95,t/2+.04),0xf4eee0,bev=.02) for s in(-1,1)]) for x in(-1.5,1.5)]
    elif k in('pale','stakes','bamboo','trunks','hurdle','ship','tusk','basalt','stal','wax','plate','iron','hedge','rail'):
        if k in('pale','trunks'):
            r=.30 if k=='pale' else .56;n=round(L/(r*1.86));c=0x7a5236 if k=='pale' else 0x6a4a30
            for i in range(n):hh=h+rn.uniform(-.2,.35)+(.7 if k=='trunks' else 0);x=-L/2+L*(i+.5)/n;ro(m,[(0,y0),(r*1.02,y0),(r,hh-.7*r*2),(0,hh)] if k=='pale' else [(0,y0),(r*1.12,y0),(r*.98,1.0),(r*.95,hh-.5),(r*.70,hh-.1),(0,hh)],(x,0,0),vr(c,.16),8,None)
            [tb(m,[(-L/2,y,-r-.05),(L/2,y,-r-.05)],.12,DK,6,1) for y in(h*.35,h*.75)]
            if k=='pale':[ro(m,[(0,.0),(r*.9,-.12),(r*.7,.12),(0,.34)],(-L/2+L*(i+.5)/n,h-.12,0),0xf4faff,8,lambda co,n_,t:C(0xf4faff)*lerp(.72,1.05,sstep(-.6,.8,n_.y))) for i in range(n) if i%2==0]
            else:[leafy2(m,TR(rn.uniform(-2.8,2.8),rn.uniform(1.6,4.4),.55)@RY(rn.uniform(0,6))@RX(.9),.5,.14,0x3a7a34,0x90c860,n=3) for _ in range(12)]
        elif k in('stakes','bamboo'):
            n=26;c=0x5a4a38 if k=='stakes' else 0xc8b25a
            for i in range(n):x=-L/2+L*(i+.5)/n;hh=h-.5+rn.uniform(-.5,.4);tb(m,[(x,y0,rn.uniform(-.1,.1)),(x+rn.uniform(-.06,.06),hh,rn.uniform(-.1,.1))],.10,vr(c,.18),6,1);ro(m,[(.10,0),(0,.30)],(x,hh-.02,0),vr(c,.1),6)
            [tb(m,[(-L/2,y,s*.16),(L/2,y,s*.16)],.07,hx(c,.7),5,1) for y in(.8,2.6) for s in(-1,1)];[bx(m,(.34,.16,.44),(x,y,0),0xc8a868,bev=.02) for x in(-1.8,0,1.8) for y in(.8,2.6)]
            if k=='stakes':[lampS(m,S,(x,h*.70,.36),1.2) for x in(0,)]
        elif k=='hurdle':
            for i in range(7):tb(m,[(-L/2+L*i/6,y0,0),(-L/2+L*i/6,h-.9,0)],.13,0x8a6038,7,1);ball(m,.17,brs(),M=TR(-L/2+L*i/6,h-.82,0),seg=8,rows=6)
            [m.tube([V3(-L/2+L*j/18,.10+.30*i,.13*math.sin(math.pi*(j/3+i))) for j in range(19)],.11,5,wd(vr(0xb08a50,.16)),angle=60) for i in range(10)];[banner(m,S,TR(x,h-1.15,.12),.9,1.6) for x in(-1.5,1.5)]
        elif k=='ship':
            [bx(m,(L+.04,.50,.18),(0,-.8+.48*i,.0+.05*(i%2)),vr(0x7a5a40,.16),RX(.06),bev=.015) for i in range(11)];bx(m,(L,2.0,.4),(0,-1.8,0),0x5a4330,bev=0);[tb(m,[(x,y0,-.22),(x,h+.35,-.22)],.15,0x4a3220,7,1) for x in(-L/2+.3,0,L/2-.3)];bx(m,(L+.02,.16,.42),(0,h-.22,0),0x4a3220,bev=.02)
            for i in range(4):x=-L/2+L*(i+.5)/4;c=[0xb8382e,0x2f6a92,0xe0b23a,0x3a7a5a][i];m.lathe([(0,.10),(.12,.08),(.13,.03),(.50,.0),(.54,.0),(.54,-.05)],14,lambda co,n,t,c=c,x=x:C(c)*lerp(.65,1.14,sstep(-.6,.9,n.y+n.z)) if (math.atan2(co.y-h+1.0,co.x-x)*4/math.pi)%2>1 else C(0xf0e6cc)*lerp(.65,1.1,sstep(-.6,.9,n.y+n.z)),M=TR(x,h-1.0,.16)@RX(math.pi/2))
        elif k=='tusk':
            n=7;[bx(m,(L,.55,.22),(0,-.9+.53*i,0),vr(0x8a7058,.14),bev=.02) for i in range(8)]
            for i in range(n):x=-L/2+L*(i+.5)/n;tb(m,[(x,y0,.05),(x,h*.5,.34),(x,h*.95,.20),(x,h+1.0,-.35)],lambda u:.20*(1-.78*u)+.02,vr(0xf0e8d4,.06),7,5)
            [tb(m,[(-L/2,y,.30),(L/2,y,.30)],.05,0x8a6038,5,1) for y in(1.0,2.7)]
        elif k=='basalt':
            n=12;[m.lathe([(0,y0),(L/n*.62,y0),(L/n*.62,q),(L/n*.46,q+.14),(0,q+.14)],6,stn(vr(0x302e36,.18),.6,1.5),M=TR(-L/2+L*(i+.5)/n,0,.18*(j-.5)*2+.1*(i%2)),angle=20) for i in range(n) for j in(0,1) for q in [h+rn.uniform(-.7,.5)]];[(tb(m,[(-L/2+L*(i+.5)/5,.0,.52),(-L/2+L*(i+.5)/5+.12,1.2,.50),(-L/2+L*(i+.5)/5-.05,2.3,.52)],.05,0xff7a1a,4,3),glo(m,m.parts[-1][0])) for i in range(5)]
        elif k=='stal':
            for i in range(9):x=-L/2+L*(i+.5)/9;hh=h*rn.uniform(.62,1.12);m.lathe([(0,y0),(.62,y0),(.52,0),(.34,hh*.5),(.13,hh*.86),(0,hh)],9,stn(vr(0x6a5a86,.14),.6,1.3),M=TR(x,0,rn.uniform(-.2,.2)),angle=40,deform=lambda v,a,i=i:V3(v.x+.06*math.sin(v.y*2+i),v.y,v.z))
            bx(m,(L,2.6-y0,.7),(0,(2.6+y0)/2,0),0x5a4e70,bev=.05,paint=stn(0x5a4e70));[(ro(m,[(.13,0),(.15,.3),(0,.75)],(x,rn.uniform(1.2,2.4),.40),0x7affd8,5,lambda co,n,t:C(0x5af0c8)*lerp(.8,1.4,sstep(-.4,.9,n.y)),RX(.7)),glo(m,m.parts[-1][0])) for x in(-2.2,-.6,1.2,2.5)]
        elif k=='wax':
            bx(m,(L+.02,h-y0,.9),(0,(h+y0)/2,0),0xe8a030,bev=.0,paint=lambda co,n,t:C(0xf0ae38)*lerp(.62,1.14,sstep(-.6,.9,n.y+n.z*.3)));r=.50
            for j in range(5):
                for i in range(6):x=-L/2+.52+.99*i+(.5 if j%2 else 0);y=.5+.86*j;[] if x>L/2-.4 else [m.loft([[V3(x+q*r*math.sin(TAU*(a+.5)/6),y+q*r*math.cos(TAU*(a+.5)/6),.45+z) for a in range(6)] for q,z in((1.12,0),(1.0,.12),(.80,.02))],lambda co,n,t:C(0xffc850)*lerp(.7,1.2,sstep(-.5,.9,n.y+n.z*.4)),caps=False,angle=30),m.mesh([V3(x+.8*r*math.sin(TAU*(a+.5)/6),y+.8*r*math.cos(TAU*(a+.5)/6),.47) for a in range(6)],[tuple(range(6))],flat3(rn.choice((0xc87a18,0xffe08a,0xa8640f,0xd89030))),ao=0),orient(m.parts[-1][0],V3(0,0,1))]
            [prism(m,St(n=6),1.0,1.0,h-.1,h+.42,lambda co,n,t:C(0xffc040)*lerp(.62,1.2,sstep(-.6,.9,n.y)),None,cx=-L/2+L*(i+.5)/5) for i in range(5)]
        elif k=='plate':
            bx(m,(L+.02,h-y0,.5),(0,(h+y0)/2,0),0x8a6430,bev=0,paint=irn(0x8a6430));[bx(m,(1.42,1.42,.10),(-L/2+.75+1.5*i,.55+1.5*j,.28),vr(0xc8923a,.12),bev=.03,paint=irn(vr(0xc8923a,.12))) for i in range(4) for j in range(3)];[ball(m,.05,brs(),M=TR(-L/2+.75+1.5*i+a*.58,.55+1.5*j+b*.58,.34),seg=6,rows=4) for i in range(4) for j in range(3) for a in(-1,1) for b in(-1,1)];tb(m,[(-L/2,h+.12,.05),(L/2,h+.12,.05)],.20,0xb06a30,8,1,irn(0xb06a30));[ro(m,[(.26,-.12),(.26,.12)],(x,h+.12,.05),0x5a4430,8,irn(0x5a4430),RZ(math.pi/2)) for x in(-2,0,2)];gearp(m,TR(1.5,h*.55,.36),.62,12,.12,0x8a5e22);gearp(m,TR(.45,h*.36,.36),.42,9,.12,0xb8822e)
        elif k=='iron':
            c=0x55525e;bx(m,(L+.02,1.5-y0,.8),(0,(1.5+y0)/2,0),c,bev=.0,paint=stn(c));bx(m,(L+.02,.20,1.0),(0,1.56,0),0x74707e,bev=.03,paint=stn(0x74707e));[(tb(m,[(-L/2+L*(i+.5)/17,1.6,0),(-L/2+L*(i+.5)/17,h-.1,0)],.045,0x2e2e36,5,1,irn(0x2e2e36)),ro(m,[(.08,0),(.10,.08),(0,.42)],(-L/2+L*(i+.5)/17,h-.12,0),0x2e2e36,4,irn(0x2e2e36))) for i in range(17)];[tb(m,[(-L/2,y,0),(L/2,y,0)],.05,0x2e2e36,5,1,irn(0x2e2e36)) for y in(1.95,h-.4)];[(bx(m,(.62,h+.2-y0,.72),(x,(h+.2+y0)/2,0),c,bev=.03,paint=stn(c)),bx(m,(.80,.18,.90),(x,h+.26,0),0x74707e,bev=.03,paint=stn(0x74707e)),lampS(m,S,(x,h+.40,0),1.7)) for x in(-L/2+.31,)]
        elif k=='hedge':
            for i in range(7):
                x=-L/2+L*(i+.5)/7;g=vr(0x4a8a3c,.12);m.lathe([(math.sin(math.pi*j/7),-math.cos(math.pi*j/7)) for j in range(8)],9,lambda co,n,t,g=g:C(g)*lerp(.50,1.22,sstep(-.6,.95,n.y))*(1+.2*noise(co,3)),M=TR(x,h*.40,rn.uniform(-.1,.1))@Matrix.Diagonal((.66,h*.62+rn.uniform(-.2,.3),.82,1)),angle=22)
            bx(m,(L,1.0-y0,.8),(0,(1.0+y0)/2,0),0x8a8474,bev=.04,paint=stn(0x8a8474));[tb(m,[(-L/2+rn.uniform(0,2),.2,.7),(rn.uniform(-1,1),rn.uniform(1,2.4),.95),(L/2-rn.uniform(0,2),rn.uniform(2,3.8),.72)],lambda u:.09*(1-.4*u),0x5a4030,6,5) for _ in range(3)];[flower(m,TR(rn.uniform(-2.8,2.8),rn.uniform(1.2,3.8),.86)@RX(1.3),5,.13,.10,0xf8f0f4 if i%2 else 0xe87aa0,0xffd84a) for i in range(9)]
        elif k=='rail':
            c=0xd8d0c0;bx(m,(L+.02,1.3-y0,.8),(0,(1.3+y0)/2,0),c,bev=.0,paint=stn(c));bx(m,(L+.02,.18,1.0),(0,1.36,0),0xf0ead8,bev=.03,paint=stn(0xf0ead8));[(tb(m,[(x,1.3,0),(x,h+.4,0)],.12,0x8a5a34,7,1),ball(m,.20,brs(),M=TR(x,h+.55,0),seg=9,rows=6)) for x in(-L/2+.1,L/2-.1)];f=lambda u,y,s:V3(-L/2+.1+(L-.2)*u,y-s*math.sin(math.pi*u),0)
            for y,s in((2.2,.2),(3.1,.3),(h+.2,.5)):m.tube([f(j/8,y,s) for j in range(9)],.05,5,wd(0xd8c08a),angle=60)
            for i in range(9):p=f((i+.5)/9,h+.2,.5);[quad(m,[p+V3(-.22,0,.0),p+V3(.22,0,0),p+V3(0,-.62,.05)],flat3([0xd83a2e,0xf4f0e6,0x3a6ab8][i%3]),up=(0,0,q),ao=0) for q in(1,-1)]
def tower(m,S,r=2.05,h=6.6):
    S2=St(**{**S.__dict__,'n':S.n if S.n!=4 else 8 if S.wall not in('mud','mud2','coped','glyph','ashlar') else 4});k=S.wall
    if k in('pale','stakes','bamboo','trunks','hurdle','ship'):      # a wooden watchtower on legs
        c={'pale':0x7a5236,'stakes':0x5a4a38,'bamboo':0xb89a50,'trunks':0x6a4a30,'hurdle':0x8a6038,'ship':0x6a4a34}[k];[tb(m,[(a*r*.9,-2.6,b*r*.9),(a*r*.72,h-1.6,b*r*.72)],.20 if k!='trunks' else .34,vr(c,.1),7,1) for a in(-1,1) for b in(-1,1)];[(tb(m,[(a*r*.86,y,r*.86*s),(-a*r*.80,y+1.7,r*.80*s)],.08,hx(c,.8),5,1),tb(m,[(r*.86*s,y,a*r*.86),(r*.80*s,y+1.7,-a*r*.80)],.08,hx(c,.8),5,1)) for y in(.2,2.4) for a in(-1,) for s in(-1,1)]
        bx(m,(r*2.0,.20,r*2.0),(0,h-1.6,0),hx(c,.9),bev=.02);[bx(m,(r*2.0 if s[0]==0 else .12,.95,.12 if s[0]==0 else r*2.0),(s[0]*r*.96,h-1.1,s[1]*r*.96),vr(c,.1),bev=.01) for s in((0,1),(0,-1),(1,0),(-1,0))];[tb(m,[(a*r*.88,h-1.6,b*r*.88),(a*r*.88,h+.6,b*r*.88)],.10,c,6,1) for a in(-1,1) for b in(-1,1)];S4=St(**{**S.__dict__,'n':4 if S.n==4 else S.n});t=capr(m,S,r*2.0,h+.55,0,0,.40) if S.roof!='hull' else hipped(m,S,r*2,r*2,h+.55,0,0,.9,.4,paint=wd(0x5a4030));lampS(m,S,(0,h-.2,0),2.2);flag(m,S,(0,t-.1,0),1.5,.9,.6);return
    c={'brick':0xa85a44,'ashlar':0xe0d8c4,'white':0xf4f0e6,'coped':0xf0ebe0,'mud':0xd8b078,'mud2':0xc88a5a,'rubble':0x8a8a94,'glyph':0x98a68c,'pastel':0xc8b0e8,'flint':0xa8a294,'basalt':0x302e36,'plate':0xc8923a,'iron':0x5a5764,'hedge':0x9a9484,'rail':0xd8d0c0,'tusk':0x8a7058,'stal':0x6a5a86,'wax':0xf0ae38}.get(k,0x9a968c);P=irn(c) if k=='plate' else tag(stn(c,.64,1.14 if k!='basalt' else 1.5,.12,2.4),7 if k in('mud','mud2','white','coped','pastel') else 0 if k=='wax' else 8 if k in('rubble','basalt','stal') else 2);prism(m,S2,r*2,r*2,-2.8,h,P,None,.12,-.14);ringb(m,S2,r*2,r*2,h-.16,.34,.20,hx(c,1.1));ringb(m,S2,r*2,r*2,h*.45,.16,.02,hx(c,1.12));SW=St(**{**S.__dict__,'n':S2.n,'wc':c})
    for M,l,i in sides(S2,r*2,r*2,0):
        if i%2==0 or S2.n==4:glass_(m,S,M@TR(0,h*.70,.0),[(-.13,-.34),(.13,-.34),(.13,.34),(-.13,.34)],1);fb(m,M,(.46,.10,.10),(0,h*.70-.40,.02),hx(c,1.15));fb(m,M,(.46,.12,.12),(0,h*.70+.40,.02),hx(c,1.15))
    if k in('stone','brick','rubble','flint','white','mud','mud2','ashlar','glyph','pastel','hedge','basalt','plate','wax','iron','tusk','stal','rail','coped'):
        if S.roof in('flat',) or k in('rubble','ashlar','mud2'):
            t=h;[[fb(m,M,(.56,.56,.32),(x*l*.32,.27,-.04),c,.03,paint=P) for x in(-1,1)] for M,l,i in sides(S2,r*2+.2,r*2+.2,h)];flag(m,S,(0,h,0),3.0,1.5,1.0)
        else:t=capr(m,S,r*2+.1,h,0,0,.42);flag(m,S,(0,t-.1,0),1.5,.9,.6)
def gate(m,S):          # two towers and a way between them, five metres wide
    w,d=10.0,3.6;k=S.wall;h=6.4;wood=k in('pale','stakes','bamboo','trunks','hurdle','ship');c={'pale':0x7a5236,'stakes':0x5a4a38,'bamboo':0xb89a50,'trunks':0x6a4a30,'hurdle':0x8a6038,'ship':0x6a4a34}.get(k)
    for s in(-1,1):
        m2=m;n0=len(m.parts);tower(m,S,1.5,h);D=TR(s*3.75,0,0)
        for ob,*_ in m.parts[n0:]:
            for v in ob.data.vertices:v.co=D@v.co
    cc={'brick':0xa85a44,'ashlar':0xe0d8c4,'white':0xf4f0e6,'coped':0xf0ebe0,'mud':0xd8b078,'mud2':0xc88a5a,'rubble':0x8a8a94,'glyph':0x98a68c,'pastel':0xc8b0e8,'flint':0xa8a294,'basalt':0x3a3842,'plate':0xb8822e,'iron':0x5a5764,'hedge':0x9a9484,'rail':0xd8d0c0,'tusk':0x8a7058,'stal':0x6a5a86,'wax':0xf0ae38}.get(k,c or 0x9a968c);P=wd(cc) if wood else irn(cc) if k=='plate' else tag(stn(cc),7 if k in('mud','mud2','white','coped','pastel') else 0 if k=='wax' else 2);y=4.35;a=2.45
    if wood:[tb(m,[(-a-.3,y+.2+.42*i,z),(a+.3,y+.2+.42*i,z)],.20,vr(cc,.1),7,1) for i in range(3) for z in(-.55,.55)];bx(m,(a*2+.6,.14,1.9),(0,y+1.36,0),hx(cc,.9),bev=.02);[bx(m,(.10,.8,.10),(-a+a*2*i/6,y+1.8,z),cc,bev=0) for i in range(7) for z in(-.85,.85)];[bx(m,(a*2+.4,.10,.12),(0,y+2.2,z),hx(cc,.8),bev=0) for z in(-.85,.85)]
    else:
        n=9;A=[(a*math.cos(math.pi*i/n),y-1.35+1.35*math.sin(math.pi*i/n)) for i in range(n+1)];T=y+1.55;V=[];F=[]
        for z in(1.25,-1.25):
            b=len(V);V+=[V3(x,yy,z) for x,yy in A]+[V3(x,T,z) for x,yy in A];F+=[(b+i,b+i+1,b+n+2+i,b+n+1+i) for i in range(n)]
        F+=[(i,i+1,2*n+2+i+1,2*n+2+i) for i in range(n)]+[(n+1+i,n+2+i,3*n+4+i,3*n+3+i) for i in range(n)];m.mesh(V,F,P,angle=30);[bx(m,(.62,.56,.36),(-a+a*2*(i+.5)/4,T+.27,1.05),cc,bev=.03,paint=P) for i in range(4)];m.tube([V3(x*1.02,yy+.02,1.30) for x,yy in A],.16,6,wd(hx(cc,1.18)) if k!='plate' else brs(),angle=50)
    banner(m,S,TR(0,y+1.25,1.32 if not wood else .82),1.3,1.9)
    for s in(-1,1):               # the doors, standing open
        D=TR(s*a,0,-1.0)@RY(s*1.35);[fb(m,D,(.44,3.3,.12),(-s*(.24+.46*i),1.65,0),vr(S.dc if k!='plate' else 0x7a5a30,.12)) for i in range(5)];[fb(m,D,(2.25,.16,.17),(-s*1.16,yy,0),IR,paint=irn()) for yy in(.6,2.6)];lampS(m,S,(s*2.2,2.7,1.62),1.9)
# ---------- all of them, by name ----------
KINDS=dict(tall=tall,row=row,hovel=hovel,shop=shop,work=work,inn=inn,villa=villa,hall=hall,temple=temple,keep=keep,barn=barn,wall=wallseg,tower=tower,gate=gate)
for z,s in STY.items():s.id=z
def make(z,k):
    m=M_(f'{k}_{z}');global RND
    PK.RND.seed(hash((k,z))&0xffff if 0 else sum(map(ord,k+z)));KINDS[k](m,STY[z]);m.reach=.5;m.strength=.62;return m
