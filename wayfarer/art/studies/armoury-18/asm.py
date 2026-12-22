# asm.py OUT.json BODY...: a whole body from its joint pieces, in the bind pose, so that ws.py can draw it
import json,base64,sys,struct
import array
J=dict(pelvis=(0,.64,0),spine=(0,.74,0),head=(0,1.18,0),armL=(.219,1.10,0),armR=(-.219,1.10,0),legL=(.095,.64,0),legR=(-.095,.64,0));J.update({k:(J[a][0],J[a][1]-L,0) for k,a,L in(('foreL','armL',.25),('foreR','armR',.25),('shinL','legL',.30),('shinR','legR',.30))});J.update({k:(J[a][0],J[a][1]-L,0) for k,a,L in(('handL','foreL',.23),('handR','foreR',.23),('footL','shinL',.27),('footR','shinR',.27))});J['jaw']=(0,1.18+.172,.030)
S=json.load(open('/home/claude/hd/f_foe.json'));out=sys.argv[1]
SETS=json.load(open('/home/claude/hd/foesets.json'))
TINT={0:1,1:1,2:1,3:1}
def dec(m):
    b={q:base64.b64decode(m[q]) for q in 'pinzc'};return b
R={}
for name in sys.argv[2:]:
    st=SETS[name];P=[];I=[];N=[];Cc=[];Zz=[];nv0=0
    for joint,ps in st['parts'].items():
        for pc in ps:
            flip=pc.startswith('-');k=pc.lstrip('-');m=S[k];b=dec(m);nv=len(b['p'])//6;p=array.array('H' if m['lo'] else 'H',b['p']);lo,sz=m['lo'],m['sz'];n=array.array('b',b['n']);idx=array.array('H',b['i']);c=b['c'];z=b['z'];jx=J[joint]
            for i in range(nv):
                v=[lo[a]+sz[a]*p[i*3+a]/65535 for a in range(3)] if isinstance(sz,list) else [lo[a]+sz*p[i*3+a]/65535 for a in range(3)]
                if flip:v[0]=-v[0]
                P.append([v[a]+jx[a] for a in range(3)])
            st_=len(n)//nv
            for i in range(nv):q=[n[i*st_+a] for a in range(3)];q[0]=-q[0] if flip else q[0];N+=q+([0] if st_==4 else [])
            for i in range(0,len(idx),3):a,bb,cc=idx[i:i+3];I+=[nv0+a,nv0+(cc if flip else bb),nv0+(bb if flip else cc)]
            cs=len(c)//nv
            for i in range(nv):
                q=list(c[i*cs:i*cs+cs]);zz=z[i];t=st['tint'].get(str(zz))
                if t:q[:3]=[min(255,int(q[a]*((t>>(16-8*a))&255)/255)) for a in range(3)]
                Cc+=q;Zz.append(255)
            nv0+=nv
    lo=[min(v[a] for v in P) for a in range(3)];hi=[max(v[a] for v in P) for a in range(3)];sz=[max(1e-6,hi[a]-lo[a]) for a in range(3)]
    if not isinstance(m['sz'],list):sz=max(sz)
    p=array.array('H',[min(65535,max(0,round((v[a]-lo[a])/(sz[a] if isinstance(sz,list) else sz)*65535))) for v in P for a in range(3)])
    R[name]=dict(lo=lo,sz=sz,p=base64.b64encode(p.tobytes()).decode(),i=base64.b64encode(array.array('H',I).tobytes()).decode(),n=base64.b64encode(array.array('b',N).tobytes()).decode(),z=base64.b64encode(bytes(Zz)).decode(),c=base64.b64encode(bytes(Cc)).decode());print(name,nv0,'verts',len(I)//3,'tris')
json.dump(R,open(out,'w'))
