# buildmu.py [names]: the instruments of p_music.py, baked into mu/NAME.json
import sys,json,os,inspect,traceback,time,base64;sys.path.insert(0,'/home/claude/hd')
import numpy as np,p_music as q,bpy
A=[n for n,f in vars(q).items() if inspect.isfunction(f) and n.startswith('mu_')];N=sys.argv[1:] or A;os.makedirs('/home/claude/hd/mu',exist_ok=True)
for n in N:
    t0=time.time()
    try:
        q.RND.seed(sum(map(ord,n)));m=getattr(q,n)();m.finish(rays=40,reach=.05 if n not in('mu_hat','mu_handdrum') else .12,strength=.62);d=m.pack();I=np.array(m.data[4]).reshape(-1,3);S=np.zeros(len(m.data[0]),np.uint8);d['k']=base64.b64encode(S.tobytes()).decode();json.dump({n:d},open(f'/home/claude/hd/mu/{n}.json','w'));print(n,len(I),f'{time.time()-t0:.1f}s',np.round(m.data[0].min(0),3),np.round(m.data[0].max(0),3),flush=True)
    except Exception as e:print('FAILED',n,repr(e),' | '.join(l.strip()[:170] for l in traceback.format_exc().split('\n') if 'line' in l)[-520:],flush=True)
    for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
    for me in list(bpy.data.meshes):bpy.data.meshes.remove(me)
