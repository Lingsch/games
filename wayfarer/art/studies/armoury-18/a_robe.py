from a_heavy import *
import suit as suitmod
def cloth(h,lo=.82,hi=1.10,nz=.035): c=srgb(h);return lambda co,n,t:np.minimum(1,c*lerp(lo,hi,sstep(-.8,.8,n.y*.35+n.z*.35+n.x*.25))*(1+nz*noise(co,18)))
def lining(h): f=cloth(h,.62,.92);f.lin=1;return f
def robe(m,p,hem=.115,r0=.172,r1=.300,fold=9,wav=.055,trim=None,trimw=.040,lin=None,waist=.80,top=1.075,d=.016,neck=.092,ny=1.145,sl=None,slv=(-.02,1.0),bell=.045,scuff=None,n=36,open_=0,chest=.012,sash=None,sashh=.05,under=None,sleeves=True):
    """a long robe: body, skirt with folds, wide sleeves. open_: half-width of the front opening, in radians, showing `under`"""
    a=(open_,TAU-open_) if open_ else (None,None);YR=(waist+.004,hem)
    D=lambda y:(lambda t:d+chest*gau(y,.98,.09)*max(0,math.cos(t)))
    if open_ and under:trunk(m,[(top,d-.008),(.95,d-.008),(waist,d-.008)],under,n=n);skirt(m,[(waist+.01,r0-.010),(.55,lerp(r0,r1,.40)-.014),(.30,lerp(r0,r1,.72)-.018),(hem+.02,r1-.022)],under,n=n,wav=wav*.6,fold=fold,yr=YR)
    trunk(m,[(top,D(top)),(1.0,D(1.0)),(.93,D(.93)),(.86,D(.86)),(waist,D(waist))],p,n=n,a0=a[0],a1=a[1]);yoke(m,top,D(top),p,neck=neck,ny=ny,n=n)
    rows=[(waist+.004,r0-.012),(waist-.012,r0)]+[(lerp(waist-.012,hem,u),lerp(r0,r1,u**.85)) for u in(.12,.28,.46,.64,.82)]+[(hem,r1)]
    skirt(m,rows,p,n=n,wav=wav,fold=fold,a0=a[0],a1=a[1],yr=YR);yl=waist-.012;li=lin or p
    skirt(m,[(hem,r1),(hem+.004,r1-.008),(hem+.10,lerp(r0,r1,.86)-.008)],li,n=n,wav=wav,fold=fold,a0=a[0],a1=a[1],orient=None,yr=YR)
    if trim:skirt(m,[(hem+trimw,lerp(r0,r1,((yl-hem-trimw)/(yl-hem))**.85)+.003),(hem+trimw-.004,lerp(r0,r1,((yl-hem-trimw)/(yl-hem))**.85)+.006),(hem+trimw*.5,lerp(r0,r1,((yl-hem-trimw*.5)/(yl-hem))**.85)+.006),(hem-.002,r1+.006),(hem-.003,r1-.002)],trim,n=n,wav=wav,fold=fold,a0=a[0],a1=a[1],yr=YR)
    if open_ and trim:
        for q in(1,-1):
            P=[T_(q*open_,y,D(y)(q*open_)+.003) for y in(top,.98,.88,waist)]+[V3(math.sin(q*open_)*rr*1.10*(1+wav*sstep(yl,hem,yy)*math.cos(q*open_*fold)),yy,math.cos(q*open_)*rr*.92*(1+wav*sstep(yl,hem,yy)*math.cos(q*open_*fold))+.003) for yy,rr in rows[1:]]
            hs=h_skirt();m.tube(P,.0125,6,trim,squash=.55,angle=60,hang=lambda co:h_trunk(co) if co.y>waist-.005 else hs(co))
    if sash:
        beltT(m,waist,sashh,d+.016,sash,n=n)
    if sleeves:both2(lambda s,g:rsleeve(m,s,p,li,trim,bell,d-.004,n=16,scuff=scuff));m.hide=hides(H_PV,H_AR,H_FO,H_LG,H_SH)
    else:m.hide=hides(H_PV,H_LG,H_SH)
    suitmod.SK=lambda y:lerp(r0,r1,max(0,min(1,(yl-y)/(yl-hem)))**.85)
    return D
def rsleeve(m,s,p,li,trim,bell=.045,d=.012,v1=.86,n=16,scuff=None):
    sleeve(m,s,[(.0,d+.004),(.35,d+.004),(.75,d+.006),(1.0,d+.008)],p,n=n);b='fore'+s;E_=lambda k:(lambda t:d+.010+bell*k*(.55+.45*math.cos(t-pi)))          # hangs lower behind
    limb(m,b,[(-.06,d+.010),(.20,E_(.25)),(.50,E_(.60)),(v1,E_(1.0))],p,n=n);limb(m,b,[(v1,E_(1.0)),(v1-.01,lambda t:E_(1.0)(t)-.007),(v1-.30,lambda t:E_(.7)(t)-.010)],li,n=n,orient=None)
    if trim:limb(m,b,[(v1-.15,lambda t:E_(.86)(t)+.002),(v1-.14,lambda t:E_(.87)(t)+.005),(v1+.006,lambda t:E_(1.01)(t)+.004),(v1+.008,lambda t:E_(1.0)(t)-.004)],trim,n=n)
def collar(m,p,r=.092,y0=1.10,y1=1.20,flare=.020,gap=.35,t=.008,trim=None,n=20,back=1.0):
    """a standing collar, open at the throat"""
    R=[[V3(math.sin(a)*(r+k*flare+o),y0+(y1-y0)*k*(1 if abs(wr(a))>.9 else .8+.2*abs(wr(a))/.9)*lerp(1,back,sstep(1.4,2.8,abs(wr(a)))),math.cos(a)*(r+k*flare+o)*.96+.004) for a in[lerp(gap,TAU-gap,j/n) for j in range(n+1)]] for k,o in((0,.020),(.35,.004),(1,0),(1,-t),(.35,.004-t),(0,.0))]
    m.loft(R,p,caps=False,closed=False,hang=h_neck,angle=35)
    if trim:m.tube(R[2],.0052,6,trim,hang=h_neck,angle=60)
