# parts.py: a whole head on one set of corners (one half; the other side is its mirror): skin, mouth, lids, lashes, brow, ear. Every head has
# the same corners in the same order, so heads can be mixed with each other. Also which joints each corner follows.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from topo import *
from topo import W as WD
B=np.load(WD+'/base.npz');BV,BF,MID=B['V'],B['F'],B['mid'];S0=make();QB=shapes(S0,BV)
FEAT=feature(S0,BV)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# ---------- the ear: a simple shell with a hollow in one flat darker tone ----------
def earshell(point=0.,n=16):
    t=np.arange(n)/n*2*np.pi;c,s_=np.cos(t),np.sin(t);up=ss(-.6,.6,c);oy=np.where(c>0,.092,.080)*c+point*.085*np.clip(c,0,1)**7;oz=-s_*.056*(.70+.36*up)*np.where(s_<0,.86,1.)-.006*c
    ring=lambda k,x,dy=0.,dz=0.:np.stack([np.full(n,x)+.004*np.abs(c)*(k>.9),oy*k+dy,oz*k+dz],-1);R=[ring(.62,-.013),ring(.97,-.008),ring(1.04,.002),ring(.96,.011),ring(.79,.010),ring(.79,.010),ring(.70,-.002),ring(.34,-.006,.004,.004)];V=np.concatenate(R+[np.array([[-.014,0,0]]),np.array([[-.006,.006,.006]])]).astype(np.float32);F=[];b=len(R)*n
    for q in (0,1,2,3,5,6):
        for i in range(n): a=q*n+i;d=q*n+(i+1)%n;F+=[(a,d,d+n),(a,d+n,a+n)]
    for i in range(n): F+=[(b,(i+1)%n,i),(b+1,7*n+i,7*n+(i+1)%n)]
    F=np.array(F,np.int32);C=np.ones((len(V),3),np.float32);C[5*n:8*n]=(.84,.66,.62);C[b+1]=(.84,.66,.62)
    m=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V);[np.add.at(N,F[:,k],m) for k in range(3)]
    if N[2*n:3*n]@np.zeros(3) is None: pass
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    if (N[4*n:5*n,0].mean())<0: F=F[:,::-1].copy();N=-N
    return V,F,N,C
EV,EF,_,EC=earshell()
def earpart(S,size,point):
    v,f,n,C=earshell(point);a=.62;c,s=math.cos(a),math.sin(a);R=np.array([[c,0,-s],[0,1,0],[s,0,c]],np.float32);w=np.array([[.30*S.p['w'],.430,-.055]],np.float32)
    for _ in range(12): d,N=S.at(w);w[:,0]-=(d-(.006))*.9
    size=size*1.12;return ((v+np.array([.012,0,-.030],np.float32))*size)@R.T+w,n@R.T,C,EF
def headparts(S,look):
    # list of (V, N, C, F, role): the same for every head but for the numbers. The skin and the ear; everything else on a face is drawn (toon.js, drawnFace)
    V=settle(S0,BV,S,carry(S0,BV,S,QB),MID);N=calm(S,V,BF);C=np.ones((len(V),3),np.float32);out=[(V,N,C,BF,'skin',None)];e=earpart(S,look.get('ear',1.),look.get('point',0.));out.append((*e,'skin',None));return out
def marks(S):
    mw,my,mz,lp=S.mouth;return [*S.eye,mw,my,mz,float(S.browy),float(S.sm)]
def weights():
    # for the skin of the plain head: the jaw, and the spine for the neck
    x,y,z=BV.T;mw,my,mz,lp=S0.mouth;line=my+(.36-my)*np.clip((.24-z)/.30,0,1);w=ss(-1,1,(line-y)/(.030+.05*np.clip((.24-z)/.3,0,1)));w=w*ss(-.05,.10,z)*ss(-.12,-.02,y+.55*np.maximum(0,z-.02)-.04);ne=1-ss(-.17,.03,y+.10*np.clip(z,-.2,.1));return w,np.zeros(len(BV)),ne
JN=['head','spine','jaw']
if __name__=='__main__':
    w,g,ne=weights();print('jaw',(w>.01).sum(),'neck',(ne>.5).sum());P=headparts(S0,{});print([(p[4],len(p[0]),len(p[3])) for p in P])
