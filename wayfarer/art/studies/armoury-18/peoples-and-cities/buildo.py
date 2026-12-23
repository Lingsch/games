# buildo.py [names or a prefix]: the pieces of p_hole.py, baked with what every part is made of, into hole/NAME.json
import sys,json,os,inspect,traceback,time,base64;sys.path.insert(0,'/home/claude/hd')
import numpy as np,p_hole as q,bpy,re
A=[n for n,f in vars(q).items() if inspect.isfunction(f) and f.__module__=='p_hole' and re.match(r'(en|pr|lb|fg|ns|ic|tm|gd|ft|sd|cr|ht)_',n)];W=sys.argv[1:];N=[n for n in A if not W or any(n==w or w.endswith('_') and n.startswith(w) for w in W)];os.makedirs('/home/claude/hd/hole',exist_ok=True)
for n in N:
    t0=time.time()
    try:
        q.PK.RND.seed(sum(map(ord,n)));m=getattr(q,n)();seen=set();m.parts=[p for p in m.parts if not(p[0].name in seen or seen.add(p[0].name))];m.finish(rays=36,reach=.45,strength=.62);d=m.pack();k=[];lt=getattr(m,'lit',{})
        for ob,pt,zn,_ in m.parts:k+=[0 if ob.name in lt else getattr(pt,'stuff',0)]*len(ob.data.polygons)
        I=np.array(m.data[4]).reshape(-1,3);S=np.zeros(len(m.data[0]),np.uint8);S[I[:,0]]=k;d['k']=base64.b64encode(S.tobytes()).decode();json.dump({n:d},open(f'/home/claude/hd/hole/{n}.json','w'));print(n,len(I),f'{time.time()-t0:.1f}s',flush=True)
    except Exception as e:print('FAILED',n,repr(e),' | '.join(l.strip()[:170] for l in traceback.format_exc().split('\n') if 'line' in l)[-520:],flush=True)
    for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
    for me in list(bpy.data.meshes):bpy.data.meshes.remove(me)
