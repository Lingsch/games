# racelook.py: what is drawn on each people's face, its colours, and its parts
import sys,json,base64,subprocess,os;sys.path.insert(0,'/home/claude/hd/people')
from races import *
from hair2 import *
import facepaint as FP
D0=dict(uE1=[.150,.425,.080,.082],uE2=[.12,-.34,.12,1.],uE3=[0,0,.024,.20],uE4=[.056,.077,.56,.66],uE5=[0,0,.0140,.004],uE6=[0,0,0,0],uE7=[.14,.10,.60,.62],uB1=[.050,.582,.180,.0150],uB2=[.014,.015,1.6,.004],uM1=[.180,.075,.009,0.],uM2=[.0048,0.,0.,0.],uM3=[0,0,0,0],uF1=[.210,.288,.050,0.],
 uEi=[.27,.52,.72],uEw=[.98,.98,.96],uEk=[.10,.08,.12],uEt=[0,0,0],uBc=[.25,.14,.08],uMk=[.36,.15,.14],uMl=[.86,.42,.40],uFb=[1.03,.80,.76])
RND=[0.,0.,.52,.52]
def D(**k): d=dict(D0);d.update(k);return d
c_=lambda h:[round(float(v),3) for v in hx3(h)]
# colours: skin, hair, acc, acc2, horn (of the parts); ca, cb, cc (of the markings)
RACE={
 'human':dict(col=dict(skin=0xf7c499,hair=0x6b4020,acc=0x8a5a3a,acc2=0xd9b45a,horn=0xd8c8a8,ca=0xffffff,cb=0xffffff,cc=0xffffff),m=D(uE1=[.150,.420,.082,.080],uE2=[.13,-.34,.12,1.],uE3=[0,0,.024,.20],uB1=[.045,.575,.185,.0185],uB2=[.012,.022,1.7,.004],uM1=[.178,.078,.010,0.]),f=D(uE1=[.153,.418,.090,.100],uE2=[.14,-.36,.14,1.],uE3=[0,0,.030,.36],uE4=[.060,.088,.55,.64],uE5=[0,0,.0160,.004],uEi=[.32,.64,.38],uB1=[.058,.600,.165,.0110],uB2=[.026,.0,1.3,.002],uM1=[.178,.060,.009,0.],uM2=[.0045,.75,0.,0.],uF1=[.215,.285,.048,.30])),
 'axolotl':dict(col=dict(skin=0xf9a3b4,hair=0xe23a63,acc=0xc4204f,acc2=0xf23c62,horn=0xff8a68,ca=0xfbdcc0,cb=0xf56a80,cc=0xc9405f),m=D(uE1=[.150,.425,.062,.080],uE2=[0,0,0,1.],uE3=[0,0,0,0],uE4=[.066,.086,0,0],uE5=[0,0,.0205,0],uE6=[.007,.0085,1.,0],uE7=RND,uEi=[.09,.07,.12],uEw=[.09,.07,.12],uEt=[.10,.38,.50],uB1=[0,0,.1,0],uM1=[.170,.105,.030,0.],uM2=[.0056,0,0,0],uMk=[.22,.08,.16])),
 'quetzal':dict(col=dict(skin=0x12936a,hair=0x1fcf9a,acc=0x0c3a55,acc2=0xa6e63c,horn=0xfcc022,ca=0x0b3550,cb=0x3fe0b0,cc=0xe8322e),m=D(uE1=[.150,.425,.060,.074],uE2=[.05,-.08,.06,1.],uE3=[0,0,.010,.05],uE4=[.046,.061,0,0],uE5=[0,0,.0155,0],uE6=[.006,0,1.,0],uE7=[.05,.03,.55,.55],uEi=[.07,.06,.11],uEw=[.99,.72,.16],uEt=[.10,.10,.18],uB1=[.030,.560,.215,.0330],uB2=[.004,.17,2.6,.006],uBc=[.66,.93,.26],uM1=[.18,0,0,0])),
 'grael':dict(col=dict(skin=0x6a6880,hair=0x8d86a0,acc=0xf26a1c,acc2=0xffc83c,horn=0xa198b2,ca=0xffb52e,cb=0x44435a,cc=0x7d7892),m=D(uE1=[.150,.420,.062,.056],uE2=[.10,-.20,.10,1.],uE3=[0,.35,.018,.05],uE4=[.040,.046,.32,.78],uE5=[0,0,.0095,0],uE6=[.013,0,0,.35],uE7=[.05,.05,.52,.55],uEi=[1.,.84,.26],uEw=[.96,.40,.08],uEk=[.10,.09,.15],uB1=[0,0,.1,0],uM1=[.180,.088,-.004,0.],uM2=[.0058,0,0,.010],uMk=[.17,.15,.22])),
 'trollkin':dict(col=dict(skin=0x5f9e4e,hair=0x74202c,acc=0xd88444,acc2=0x9cc25a,horn=0xf8ecc4,ca=0x9cc25a,cb=0x4a8540,cc=0x2c5a34),m=D(uE1=[.150,.420,.066,.052],uE2=[.14,-.24,.10,1.],uE3=[0,.30,.022,.10],uE4=[.038,.045,.52,.62],uE5=[0,0,.0110,.003],uE7=[.10,.08,.55,.58],uEi=[.97,.62,.14],uEw=[.99,.97,.90],uB1=[.036,.515,.190,.0290],uB2=[.006,.13,2.2,.005],uBc=[.36,.09,.13],uM1=[.190,.128,.022,0.],uM2=[.0060,0,0,0],uMk=[.13,.26,.16])),
 'treant':dict(col=dict(skin=0xdfb886,hair=0xd8452c,acc=0x8a5a36,acc2=0xf09a28,horn=0xc89a68,ca=0x9a6a40,cb=0xa8623c,cc=0x7e4e2e),m=D(uE1=[.150,.425,.058,.074],uE2=[.05,-.12,.06,1.],uE3=[0,0,.016,.10],uE4=[.045,.063,.55,.66],uE5=[0,0,.0130,0],uE6=[.006,0,0,0],uE7=[.06,.05,.55,.56],uEi=[.10,.55,.55],uEw=[.99,.95,.84],uEk=[.22,.11,.09],uB1=[.045,.572,.170,.0160],uB2=[.014,.03,1.8,.004],uBc=[.44,.16,.12],uM1=[.182,.062,.012,0.],uM2=[.0048,0,0,0],uMk=[.42,.21,.15])),
 'varr':dict(col=dict(skin=0x5a6a92,hair=0x8f9fd0,acc=0xe2eff4,acc2=0x262a48,horn=0x7a3a2a,ca=0xe8f2f4,cb=0x232744,cc=0x17141f),m=D(uE1=[.150,.425,.066,.070],uE2=[.10,-.14,.10,1.],uE3=[0,0,.014,.10],uE4=[.052,.061,.42,.74],uE5=[0,0,.0140,0],uE6=[.004,0,0,0],uE7=[.06,.05,.55,.55],uEi=[.68,.90,.22],uEw=[.95,.98,.96],uB1=[0,0,.1,0],uM1=[.168,.052,.012,0.],uM2=[.0050,0,0,0],uMk=[.10,.08,.13])),
 'sallow':dict(col=dict(skin=0xa9cdd2,hair=0xbcc2ea,acc=0x7a8ab8,acc2=0xf4c24a,horn=0x3fd6b0,ca=0x5b74b4,cb=0xf5b83c,cc=0x4fd8c0),m=D(uE1=[.152,.422,.078,.070],uE2=[.15,-.32,.18,1.],uE3=[0,0,.022,.30],uE4=[.054,.066,.24,.78],uE5=[0,0,.0125,0],uE6=[.004,0,0,.25],uEi=[.60,.96,.98],uEw=[.12,.52,.66],uEk=[.10,.10,.20],uB1=[.050,.585,.175,.0125],uB2=[.018,.05,1.5,.003],uBc=[.17,.16,.28],uM1=[.178,.056,.008,0.],uM2=[.0045,.75,0,0],uMk=[.34,.20,.36],uMl=[.62,.42,.62]),f=D(uE1=[.154,.420,.086,.080],uE2=[.17,-.34,.20,1.],uE3=[0,0,.027,.46],uE4=[.060,.074,.22,.78],uE5=[0,0,.0140,0],uE6=[.004,0,0,.25],uEi=[.60,.96,.98],uEw=[.12,.52,.66],uEk=[.10,.10,.20],uB1=[.056,.598,.165,.0095],uB2=[.024,.04,1.4,.002],uBc=[.17,.16,.28],uM1=[.178,.050,.009,0.],uM2=[.0045,.9,0,0],uMk=[.34,.20,.36],uMl=[.62,.42,.62])),
 'deepforge':dict(col=dict(skin=0xc27850,hair=0x4a1f30,acc=0xe9b13c,acc2=0x2fc79a,horn=0xe9b13c,ca=0xffffff,cb=0x9a5434,cc=0xffffff),m=D(uE1=[.146,.418,.070,.060],uE2=[.06,-.22,.04,1.],uE3=[0,.18,.021,.12],uE4=[.046,.058,.56,.66],uEi=[.14,.58,.50],uB1=[.034,.556,.205,.0310],uB2=[.008,.030,2.4,.006],uBc=[.17,.09,.12],uM1=[.170,.078,.012,0.],uM2=[.0055,0,0,0]),f=D(uE1=[.150,.418,.078,.076],uE2=[.08,-.28,.10,1.],uE3=[0,0,.026,.28],uE4=[.052,.068,.55,.66],uEi=[.14,.62,.54],uB1=[.044,.575,.185,.0200],uB2=[.018,.01,1.9,.004],uBc=[.17,.09,.12],uM1=[.172,.066,.013,0.],uM2=[.0048,.7,0,0],uMl=[.70,.26,.26],uF1=[.225,.290,.054,.35])),
 'shellhome':dict(col=dict(skin=0xa6b2ec,hair=0x86284f,acc=0xfb7a4a,acc2=0xf8b344,horn=0xffe9d0,ca=0x3f55b8,cb=0xfff0dc,cc=0x8f9ee0),m=D(uE1=[.152,.422,.072,.078],uE2=[.06,-.14,.10,1.],uE3=[0,0,.018,.14],uE4=[.057,.066,.60,.74],uE5=[0,0,.0160,0],uE6=[.006,0,0,0],uE7=[.07,.06,.55,.55],uEi=[.99,.70,.26],uEw=[1.,.96,.87],uEk=[.17,.12,.34],uB1=[.050,.585,.170,.0135],uB2=[.018,.05,1.5,.003],uBc=[.42,.12,.26],uM1=[.178,.055,.012,0.],uM2=[.0046,0,0,0],uMk=[.45,.18,.36])),
 'goblin':dict(col=dict(skin=0x3fae86,hair=0xa0305e,acc=0xb87a68,acc2=0xf4823c,horn=0xfff4d8,ca=0xb87870,cb=0x7a3c40,cc=0x32987a),m=D(uE1=[.150,.425,.076,.080],uE2=[.06,-.06,.06,1.],uE3=[0,0,.015,.08],uE4=[.053,.058,.54,.62],uE5=[0,0,.0155,0],uE6=[.006,0,0,0],uE7=[.04,.04,.52,.52],uEi=[.99,.58,.20],uEw=[1.,.93,.77],uB1=[.050,.590,.165,.0150],uB2=[.016,.05,1.6,.004],uBc=[.27,.10,.20],uM1=[.180,.112,.030,0.],uM2=[.0054,0,0,0],uMk=[.09,.27,.24])),
 'kobold':dict(col=dict(skin=0x3660c8,hair=0x1c2f78,acc=0x7fd6ee,acc2=0x1c2f78,horn=0xfff0cc,ca=0xc4f2ea,cb=0x8fe0f4,cc=0x14204e),m=D(uE1=[.150,.425,.066,.074],uE2=[.16,-.20,.14,1.],uE3=[0,.30,.022,.12],uE4=[.0175,.064,0,0],uE5=[0,0,.0125,0],uE6=[.007,0,1.,0],uE7=[.08,.06,.55,.55],uEi=[.09,.09,.16],uEw=[.76,.95,.20],uEt=[.09,.09,.16],uB1=[.045,.545,.190,.0220],uB2=[.006,.16,2.0,.004],uBc=[.12,.18,.46],uM1=[.180,.128,.004,0.],uM2=[.0056,0,0,0],uMk=[.09,.13,.32])),
 'bee':dict(col=dict(skin=0xf4a52a,hair=0x3a1f22,acc=0x2a1a20,acc2=0xffd65a,horn=0xffd65a,ca=0xf2603a,cb=0xffe2b8,cc=0xffffff),m=D(uE1=[.150,.425,.066,.084],uE2=[0,0,0,1.],uE3=[0,0,0,0],uE4=[.054,.072,0,0],uE5=[0,0,.0185,0],uE6=[.007,.0080,1.,0],uE7=RND,uEi=[.09,.07,.11],uEw=[.36,.90,.94],uEt=[.10,.22,.32],uB1=[.075,.590,.110,.0085],uB2=[.012,0,1.5,.002],uBc=[.24,.13,.13],uM1=[.178,.046,.016,0.],uM2=[.0048,0,0,0],uMk=[.48,.15,.10])),
 'mushroom':dict(col=dict(skin=0xd0e8e0,hair=0x5a3cc4,acc=0x22bcc8,acc2=0x9ff0ec,horn=0xffffff,ca=0xf58aa4,cb=0xffffff,cc=0xffffff),m=D(uE1=[.150,.425,.056,.076],uE2=[0,0,0,1.],uE3=[0,0,0,0],uE4=[.060,.082,0,0],uE5=[0,0,.0180,0],uE6=[.005,.0075,1.,0],uE7=RND,uEi=[.10,.09,.16],uEw=[.10,.09,.16],uEt=[.12,.42,.52],uB1=[.085,.585,.085,.0070],uB2=[.010,0,1.5,.002],uBc=[.22,.18,.36],uM1=[.178,.044,.016,0.],uM2=[.0046,0,0,0],uMk=[.24,.19,.36])),
 'moth':dict(col=dict(skin=0x5f4070,hair=0x8a6cc0,acc=0x2e2040,acc2=0xf6a04a,horn=0xfbf2c0,ca=0xf0788e,cb=0xffd6dc,cc=0xffffff),m=D(uE1=[.150,.425,.067,.084],uE2=[0,0,0,1.],uE3=[0,0,0,0],uE4=[.053,.070,0,0],uE5=[0,0,.0185,0],uE6=[.007,.0080,1.,0],uE7=RND,uEi=[.09,.06,.11],uEw=[.98,.70,.24],uEt=[.26,.14,.30],uB1=[.070,.592,.115,.0100],uB2=[.014,.02,1.5,.002],uBc=[.15,.09,.20],uM1=[.178,.046,.017,0.],uM2=[.0048,0,0,0],uMk=[.98,.62,.72])),
 'clockwork':dict(col=dict(skin=0xf6dcb0,hair=0xb83248,acc=0x33405e,acc2=0xb06a34,horn=0xf2b840,ca=0x131f30,cb=0xc0702e,cc=0xc49a64),m=D(uE1=[.150,.425,.052,.066],uE2=[0,0,0,1.],uE3=[0,0,0,0],uE4=[0,0,0,0],uE5=[0,0,.0140,0],uE6=[0,.0060,1.,1.],uE7=RND,uEw=[1.,.84,.30],uB1=[.065,.552,.125,.0095],uB2=[.008,.03,3.,.002],uBc=[1.,.84,.38],uM1=[.180,.056,.015,0.],uM2=[.0062,0,0,0],uM3=[5,0,0,0],uMk=[.58,.98,.96])),
}
b64=lambda a,t:base64.b64encode(np.ascontiguousarray(a,t).tobytes()).decode()
MR=np.array([-1,1,1],np.float32)
def flatten(c,k=.8): return 1+(c-c.mean())*(1-k)
_st={}
def styled(s):
    # hair is made once, on the plain head, and goes with the skin beneath it, as in the game
    k=getattr(s,'__name__',str(s));k=k+str(id(s)) if k=='<lambda>' else k
    if k not in _st: _st[k]=s(S0)
    return _st[k]
from scipy.spatial import cKDTree
_F0=np.concatenate([BV,BV*np.array([-1,1,1],np.float32)]);_K0=cKDTree(_F0)
def carried(v,V):
    d,i=_K0.query(v,k=3);w=1/(d+.004)**2;w/=w.sum(1)[:,None];F1=np.concatenate([V,V*np.array([-1,1,1],np.float32)]);return (v+((F1[i]-_F0[i])*w[:,:,None]).sum(1)).astype(np.float32)
def build(kin,f=0,parts=(),styles=(),draw={},col={},ear=1.,raw=False):
    # one head for the picture page
    R=RACE[kin];C={k:np.array(hx3(v),np.float32) for k,v in {**R['col'],**col}.items()};C['fix']=np.ones(3,np.float32);C['dark']=np.array([.17,.12,.14],np.float32);S,V,N=headgrid(kin,f);d=dict(R['f'] if f and 'f' in R else R['m']);d.update(draw);uv=FP.uvof();P=[];sk=np.tile(C['skin'],(len(V),1))
    if any(getattr(s,'j','hair')=='hair' for s in styles) and styles: pass
    P.append((V,N,sk,BF,uv+[1.,0]));P.append((V*MR,N*MR,sk,BF[:,::-1],np.stack([1.-uv[:,0],uv[:,1]],-1)+[1.,0]))
    if ear and not hasattr(S,'lm') and kin in('human','deepforge'):
        v,n,c,t=earpart(S,ear,0.);P+=[(v,n,c*C['skin'],t,np.zeros((len(v),2))),(v*MR,n*MR,c*C['skin'],t[:,::-1],np.zeros((len(v),2)))]
    for p in parts:
        for v,n,c,t,r,j in p(S): P.append((v,n,(flatten(c) if r!='fix' else c)*C[r],t,np.zeros((len(v),2))))
    Hair.CAP=False
    for s in styles:
        for v,n,c,t,z,j in styled(s): P.append((carried(v,V),n,flatten(c)*C['hair'],t,np.zeros((len(v),2))))
    o=0;Fs=[]
    for p in P: Fs.append(np.asarray(p[3])+o);o+=len(p[0])
    if raw: out=dict(raw=P,V=V,face=d)
    else: cat=np.concatenate;out=dict(P=b64(cat([p[0] for p in P]),'<f4'),N=b64(cat([p[1] for p in P]),'<f4'),C=b64(np.clip(cat([p[2] for p in P]),0,1),'<f4'),U=b64(cat([p[4] for p in P]),'<f4'),I=b64(cat(Fs),'<u4'),face=d)
    if kin in MASK:
        m=coatmap(kin,f,(S,V,N));out['coat']=b64((np.stack([*m,np.ones_like(m[0])],-1)[::-1]*255),'u1');out['face']={**d,'uCa':[float(x) for x in C['ca']],'uCb':[float(x) for x in C['cb']],'uCc':[float(x) for x in C['cc']]}
    return out
def show(L,name,yaws=(0,.62),W=300,H=330,cols=4,**opt):
    json.dump(L,open('/home/claude/games/wayfarer-dev/zz_ww.json','w'));opt={'cols':cols,'shade':[.84,.70,.74],'cy':.47,'d':4.9,**opt}
    spec=dict(url='wayfarer-dev/zz_ww.html',viewport=[W*len(yaws)*cols,H*((len(L)+cols-1)//cols)],ready='window.__ready===true',timeout=60,steps=[dict(js=f"show('zz_ww.json',{json.dumps(yaws)},{W},{H},{json.dumps(opt)})",wait=100,shot=name+'.png')]);json.dump(spec,open(f'/tmp/{name}.json','w'))
    r=subprocess.run(['python3','-I','/tmp/x_runroot.py',f'/tmp/{name}.json','--port','9135'],env=dict(os.environ,XOUT='/tmp/fvout',WFROOT='/home/claude/games'),capture_output=True,text=True,timeout=280);t=r.stdout+r.stderr;print(t[:200]);i=t.find('ERROR');print(t[i:i+1500] if i>=0 else '')
