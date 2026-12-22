# buildp.py MODULE [names]: every prop function of a module, AO baked at furniture scale, into p_MODULE.json
import sys,json,importlib,inspect,traceback;sys.path.insert(0,'/home/claude/hd')
M=sys.argv[1];q=importlib.import_module(M);from kit import Model
N=sys.argv[2:] or [n for n,f in vars(q).items() if inspect.isfunction(f) and f.__module__==M and not inspect.signature(f).parameters]
import os
F=f'/home/claude/hd/{M}.json';D=json.load(open(F)) if os.path.exists(F) and sys.argv[2:] else {};T=0
for n in N:
    try:
        m=getattr(q,n)();m.finish(rays=48,reach=getattr(m,'reach',.26),strength=getattr(m,'strength',.66));D[n]=m.pack();T+=len(m.data[4])//3
    except Exception as e:print('FAILED',n,repr(e),[l for l in traceback.format_exc().split('\n') if 'line' in l][-1][:160])
json.dump(D,open(F,'w'));print(len(N),'built, tris',T)
