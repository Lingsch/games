# buildc.py ZONES KINDS: the far towns' buildings (p_city.py), baked, with what every part is made of, into city/ZONE.json (what is not named is kept)
import sys,json,os,traceback,time,base64;sys.path.insert(0,'/home/claude/hd')
import numpy as np,p_city as q,bpy
Z=sys.argv[1].split(',') if sys.argv[1]!='all' else list(q.STY);K=sys.argv[2].split(',') if sys.argv[2]!='all' else list(q.KINDS)
ONLY=len(sys.argv)>3 and sys.argv[3]=='lo'
def one(z,k,lo=0):
    q.LO[0]=lo;m=q.make(z,k);q.LO[0]=0;seen=set();m.parts=[p for p in m.parts if not(p[0].name in seen or seen.add(p[0].name))];m.finish(rays=14 if lo else 36,reach=m.reach,strength=m.strength);d=m.pack();n=[];lt=getattr(m,'lit',{})
    for ob,pt,zn,_ in m.parts:n+=[0 if ob.name in lt else getattr(pt,'stuff',0)]*len(ob.data.polygons)
    I=np.array(m.data[4]).reshape(-1,3);S=np.zeros(len(m.data[0]),np.uint8);S[I[:,0]]=n;d['k']=base64.b64encode(S.tobytes()).decode();return d,len(I)
for z in Z:
    F=f'/home/claude/hd/city/{z}.json';os.makedirs('/home/claude/hd/city',exist_ok=True);D=json.load(open(F)) if os.path.exists(F) else {};L=[];t0=time.time()
    for k in K:
        try:
            if not ONLY:D[f'{k}_{z}'],n=one(z,k);L.append(f'{k}:{n}')
            D[f'lo_{k}_{z}'],n=one(z,k,1);L.append(f'~{n}')
        except Exception as e:print('FAILED',z,k,repr(e),' | '.join(l.strip()[:150] for l in traceback.format_exc().split('\n') if 'line' in l)[-420:])
        for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
        for me in list(bpy.data.meshes):bpy.data.meshes.remove(me)
    json.dump(D,open(F,'w'));print('LAND',z,' '.join(L),f'{time.time()-t0:.0f}s',flush=True)
