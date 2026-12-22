from a_cloak import *
HD_HOOD=[['hairb',.95,9],['hairt',.72,9]]
def hood(m,p,lin,peak=.10,face=.92,d=.022,low=.10,edge=None,n=34,tail=.0,open_w=.95):
    """drawn up over the hair. face: half-width of the opening"""
    lw=lambda t:lerp(.70,low,sstep(open_w-.42,open_w+.14,abs(wr(t))))
    D=lambda t,v:d+.022*gau(wr(t),0,1.0)*sstep(.55,.75,v)+peak*max(0,-math.cos(t))**2*gau(v,.62,.22)+.012*sstep(.9,1,v)
    helm(m,lw,7,D,p,n=n,hat=True,thick=.012);rim(m,lw,D,.0095,edge or p,hat=True,n=n)
    m.loft([[K_(t,lw(t)+q,D(t,lw(t))-o,True) for t in[TAU*j/n for j in range(n)]] for q,o in((.002,.004),(.03,.016),(.10,.018))],lin,caps=False,hang=h_hat,angle=60)
    # and down over the neck: a cowl all round, and a fall behind
    hc=lambda co:(2,'head','spine',.75*sstep(1.28,1.12,co.y),0)
    m.loft([[V3(math.sin(t)*r,y+.012*math.cos(t)*(-1 if y<1.12 else 1),math.cos(t)*r*.95+.004) for t in[TAU*j/26 for j in range(26)]] for y,r in((1.185,.110),(1.170,.140),(1.135,.178),(1.098,.200),(1.092,.194))],p,caps=False,hang=hc,angle=60,orient='T')
    m.loft([[V3(math.sin(t)*r,y,math.cos(t)*r*.95+.004) for t in[lerp(g,TAU-g,j/22) for j in range(23)]] for y,r,g in((1.335,.225,1.00),(1.25,.195,1.10),(1.16,.165,1.25))],p,caps=False,closed=False,hang=hc,angle=60,orient='T')
def c_hood_grey():
    m=Suit('c_hood_grey');m.hang=h_hat;m.hide=HD_HOOD;hood(m,cloth(0x9a9aa2),lining(0x5a5a64));return m.finish()
