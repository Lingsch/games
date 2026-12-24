# Draws our own display typeface: flared strokes, high waist, like letters cut into a lintel.
import math, sys
from shapely.geometry import Polygon, box, Point
from shapely.ops import unary_union
from shapely import affinity
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

CAP=700; W=96; WAIST=425; N=44
HEAVY=len(sys.argv)>1 and sys.argv[1]=='heavy'
K=1.52 if HEAVY else 1

def spline(pts, n=N):
    P=[pts[0]]+list(pts)+[pts[-1]]; out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(tuple(pts[-1])); return out
def arc(cx,cy,rx,ry,a0,a1,n=64):
    return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def line(x0,y0,x1,y1,n=20): return [(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n) for i in range(n+1)]

def stroke(c, w=W, f0=1, f1=1, thin=None, flare=.42, p=3.2):
    """c: centre line. f0,f1: how much each end flares. thin: extra factor along the stroke"""
    w*=K; n=len(c); L=[0]
    for i in range(1,n): L.append(L[-1]+math.dist(c[i-1],c[i]))
    T=L[-1] or 1; left=[]; right=[]
    for i,(x,y) in enumerate(c):
        a=c[max(0,i-1)]; b=c[min(n-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1; nx,ny=-dy/d,dx/d
        # flare over a fixed distance from each end, so long and short strokes match
        e0=max(0,1-L[i]/210); e1=max(0,1-(T-L[i])/210)
        k=1+flare*(f0*e0**p+f1*e1**p)
        if thin: k*=thin(L[i]/T)
        h=w*k/2; left.append((x+nx*h,y+ny*h)); right.append((x-nx*h,y-ny*h))
    g=Polygon(left+right[::-1])
    return g if g.is_valid else g.buffer(0)

def V(x,y0=0,y1=CAP,**k): return stroke(line(x,y0,x,y1),**k)
def H(y,x0,x1,**k):
    w=k.pop('w',W*.8)
    if HEAVY: y={660:CAP-w*K/2,40:w*K/2,38:w*K/2}.get(y,y)
    return stroke(line(x0,y,x1,y),w=w,**k)
def ring(cx,cy,rx,ry,w=W,mod=.82):
    w*=K
    o=Polygon(arc(cx,cy,rx,ry,0,360,120)); i=Polygon(arc(cx,cy,rx-w,ry-w*mod,0,360,120)); return o.difference(i)
def clip(g,y0=0,y1=CAP): return g.intersection(box(-500,y0,2000,y1))
def dia(x0,y0,x1,y1,w=W,e=60,**k):
    d=math.hypot(x1-x0,y1-y0); ux,uy=(x1-x0)/d,(y1-y0)/d
    return stroke(line(x0-ux*e,y0-uy*e,x1+ux*e,y1+uy*e),w=w,f0=.6,f1=.6,**k)
U=lambda *g: unary_union([x for x in g if not x.is_empty])

G={}
def g(ch,adv,shape,lsb=0): G[ch]=(adv,shape)

g('A',640,clip(U(dia(300,730,60,0),dia(340,730,590,0),H(205,150,500,f0=0,f1=0,w=70))))
g('B',580,U(V(110),stroke(spline([(110,662),(300,662),(410,610),(425,535),(390,460),(290,425),(110,425)]),f0=0,f1=0,w=84),stroke(spline([(110,425),(330,425),(465,350),(485,225),(420,85),(290,38),(110,38)]),f0=0,f1=0,w=88)))
g('C',650,stroke(arc(355,350,280,325,48,312),f0=1,f1=1,w=W*.96))
g('D',670,U(V(110),stroke([(110,660)]+arc(300,350,275,310,90,-90)+[(110,40)],f0=0,f1=0,w=88)))
g('E',540,U(V(110),H(660,110,470,f0=0),H(WAIST,110,410,f0=0),H(40,110,490,f0=0)))
g('F',520,U(V(110),H(660,110,470,f0=0),H(WAIST-25,110,410,f0=0)))
g('G',700,U(stroke(arc(355,350,280,325,50,322),f0=1,f1=0,w=W*.96),V(580,40,320,f0=.3),H(300,440,640,f0=1,f1=.6,w=70)))
g('H',680,U(V(110),V(570),H(WAIST,110,570,f0=0,f1=0,w=74)))
g('I',240,V(120))
g('J',440,stroke(line(320,700,320,230)+arc(180,215,140,190,0,-120)[1:],f0=1,f1=1.2))
g('K',620,clip(U(V(110),dia(560,700,150,370,e=40),dia(255,440,580,0,e=40))))
g('L',500,U(V(110),H(40,110,480,f0=0)))
g('M',800,clip(U(dia(150,700,85,0,w=90),dia(650,700,715,0,w=90),dia(140,715,400,120,w=88,e=20),dia(660,715,400,120,w=88,e=20))))
g('N',690,clip(U(V(110),V(580),dia(100,715,590,-15,w=92,e=10))))
g('O',750,ring(375,350,325,365))
g('P',560,U(V(110),stroke(spline([(110,662),(300,662),(445,605),(470,505),(425,395),(290,335),(110,335)]),f0=0,f1=0,w=86)))
g('Q',750,U(ring(375,350,325,365),stroke(spline([(400,190),(500,70),(600,-40),(730,-90)],20),f0=.4,f1=1.2,w=80)))
g('R',600,clip(U(V(110),stroke(spline([(110,662),(300,662),(430,610),(455,520),(415,425),(290,375),(110,375)]),f0=0,f1=0,w=86),dia(300,390,560,0,e=40)),0,CAP))
g('S',540,stroke(spline([(445,585),(385,650),(265,672),(140,620),(110,510),(175,425),(290,375),(410,310),(450,200),(405,85),(270,28),(135,55),(70,135)],14),f0=1.1,f1=1.1,w=W*.92))
g('T',580,U(V(290),H(660,40,540,f0=1,f1=1)))
g('U',660,stroke(line(110,700,110,260)+arc(330,250,220,222,180,360)[1:]+line(550,250,550,700)[1:],f0=1,f1=1))
g('V',630,clip(U(dia(50,700,300,-30),dia(580,700,330,-30))))
g('W',900,clip(U(dia(45,700,240,-30,w=90),dia(450,640,262,-30,w=86,e=20),dia(450,640,640,-30,w=86,e=20),dia(855,700,662,-30,w=90))))
g('X',620,clip(U(dia(60,700,560,0),dia(560,700,60,0))))
g('Y',600,clip(U(dia(45,700,300,330,e=40),dia(555,700,300,330,e=40),V(300,0,340,f1=0))))
g('Z',580,clip(U(H(660,60,530),H(40,50,540),dia(515,690,70,10,w=88,e=10))))

D=580
g('0',D,ring(290,350,232,362,w=94))
g('1',D,U(V(310),stroke(spline([(310,690),(255,615),(140,560)],16),f0=0,f1=1.2,w=80),H(38,150,470,w=70)))
g('2',D,U(stroke(spline([(85,540),(135,635),(270,672),(410,630),(455,520),(410,400),(290,270),(165,150),(80,48)],16),f0=1.1,f1=0,w=90),H(40,70,510,f0=0)))
g('3',D,U(stroke(spline([(95,585),(175,652),(290,668),(410,625),(438,530),(390,440),(255,395)],16),f0=1.1,f1=0,w=86),stroke(spline([(240,395),(390,385),(485,310),(490,185),(410,70),(270,30),(140,58),(75,130)],16),f0=0,f1=1.1,w=90)))
g('4',D,clip(U(V(400,0,720,f1=0),dia(410,705,60,190,w=80,e=5),H(195,45,535,w=78,f0=.4))))
g('5',D,U(H(660,140,480,f0=0),stroke(line(150,690,130,385),w=76,f0=0,f1=0),stroke(spline([(125,385),(260,432),(400,400),(485,300),(480,170),(395,65),(265,30),(140,55),(70,125)],16),f0=0,f1=1.1,w=90)))
g('6',D,U(ring(290,222,225,236,w=90),stroke(spline([(440,665),(290,620),(160,490),(105,340),(108,215)],18),f0=1.1,f1=0,w=88)))
g('7',D,clip(U(H(660,60,520,f1=0),dia(495,690,215,0,w=94,e=30))))
g('8',D,U(ring(290,520,178,190,w=80),ring(290,205,228,218,w=90)))
g('9',D,affinity.rotate(G['6'][1],180,origin=(290,350)))

dot=lambda x,y,r=62: affinity.rotate(box(x-r*.82,y-r*.82,x+r*.82,y+r*.82),45)
g('.',250,dot(125,60)); g(',',250,U(dot(125,60),stroke(spline([(150,50),(140,-40),(85,-110)],12),w=50,f0=0,f1=0)))
g(':',260,U(dot(130,110),dot(130,430))); g(';',260,U(dot(130,430),G[','][1]))
g('!',270,U(stroke(line(135,215,135,700),w=70,f0=0,f1=2.2),dot(135,60)))
g('?',500,U(stroke(spline([(75,560),(130,645),(250,672),(385,625),(415,515),(350,410),(262,330),(250,220)],14),f0=1.1,f1=0,w=86),dot(250,60)))
g("'",200,stroke(line(100,480,100,700),w=56,f0=0,f1=1.6)); g('’',200,stroke(line(80,480,110,700),w=56,f0=0,f1=1.6))
g('"',330,U(stroke(line(100,480,100,700),w=56,f0=0,f1=1.6),stroke(line(230,480,230,700),w=56,f0=0,f1=1.6)))
g('-',400,H(310,60,340,w=74)); g('–',560,H(310,50,510,w=74))
g('+',560,U(H(330,60,500,w=80),V(280,110,550,w=80))); g('=',560,U(H(420,60,500,w=72),H(240,60,500,w=72)))
g('×',540,affinity.rotate(U(H(330,40,500,w=88),V(270,100,560,w=88)),45,origin=(270,330)))
g('/',440,dia(60,-40,380,740,w=74,e=0)); g('%',820,U(ring(210,520,150,175,w=70),ring(610,180,150,175,w=70),dia(230,0,590,700,w=66,e=0)))
g('(',320,stroke(arc(420,300,300,460,130,230),w=70)); g(')',320,stroke(arc(-100,300,300,460,50,-50),w=70))
g('&',740,U(stroke(spline([(660,45),(500,190),(330,390),(215,520),(225,630),(320,672),(415,625),(415,530),(300,430),(150,330),(85,200),(140,75),(290,30),(450,80),(560,200),(620,330)],14),f0=1,f1=1,w=84)))
g('·',250,dot(125,330)); g('…',700,U(dot(120,60),dot(350,60),dot(580,60)))
g(' ',260,Polygon())

KEEP=set('QJ,;()/&%')
if HEAVY:
    for ch,(a,sh) in list(G.items()):
        if not sh.is_empty and ch not in KEEP: sh=sh.intersection(box(-500,-13,2000,713))
        G[ch]=(a+(34 if ch!=' ' else 0),affinity.translate(sh,17,0) if not sh.is_empty else sh)
# Lower case letters are small capitals: scaled, with the stroke thickened back up a little.
SC=.77
for ch in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
    a,s=G[ch]; G[ch.lower()]=(round(a*SC)+14, affinity.translate(affinity.scale(s,SC,SC,origin=(0,0)).buffer(5.5,join_style=2),7,0))

def side(ch): # even out the space around round and open letters
    return {'T':-22,'V':-18,'Y':-24,'A':-14,'L':-18,'P':-10,'F':-14,'t':-16,'v':-14,'y':-18,'a':-10,'l':-14,'p':-8,'f':-10}.get(ch,0)

names={'.notdef':'.notdef'}; cmap={}; glyphs={}; metrics={}; order=['.notdef']
def draw(shape):
    pen=TTGlyphPen(None)
    if not shape.is_empty:
        shape=shape.simplify(.55)
        for p in (shape.geoms if hasattr(shape,'geoms') else [shape]):
            if p.area<40: continue
            for ring_,cw in [(p.exterior,True)]+[(r,False) for r in p.interiors]:
                pts=list(ring_.coords)[:-1]
                area=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
                if (area>0)==cw: pts=pts[::-1]
                pts=[(round(x),round(y)) for x,y in pts]
                q=[pts[0]]
                for t in pts[1:]:
                    if t!=q[-1]: q.append(t)
                if len(q)>2:
                    pen.moveTo(q[0]); [pen.lineTo(t) for t in q[1:]]; pen.closePath()
    return pen.glyph()
glyphs['.notdef']=draw(box(60,0,440,700).difference(box(120,60,380,640))); metrics['.notdef']=(500,60)
from fontTools import agl
for ch,(adv,s) in G.items():
    n='uni%04X'%ord(ch); order.append(n); cmap[ord(ch)]=n
    k=side(ch); s=affinity.translate(s,k/2,0) if k and not s.is_empty else s
    glyphs[n]=draw(s); metrics[n]=(max(60,adv+k), 0)
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
gl=fb.font['glyf']
metrics={n:(a, getattr(gl[n],'xMin',0) or 0) for n,(a,_) in metrics.items()}
fb.setupHorizontalMetrics(metrics); fb.setupHorizontalHeader(ascent=860,descent=-200)
fb.setupNameTable({'familyName':'Lintel','styleName':'Heavy' if HEAVY else 'Regular'}); fb.setupOS2(usWeightClass=900 if HEAVY else 400,sTypoAscender=860,sTypoDescender=-200,usWinAscent=900,usWinDescent=220,sCapHeight=700,sxHeight=540)
fb.setupPost(); 
OUT='Lintel-Heavy' if HEAVY else 'Lintel'
fb.save(OUT+'.ttf')
fb.font.flavor='woff2'
try: fb.save(OUT+'.woff2')
except Exception as e: print('woff2:',e)
import os
print({f:os.path.getsize(f) for f in os.listdir('.') if f.startswith('Lintel')})
