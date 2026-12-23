import sys, json, base64, time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
def bake(files, ids, out=None, timeout=600000, fn='bakeFigs'):
    b=B(); b.go('/llbake/bake.html?r='+','.join(files),'window.allReady===true'); b.pg.set_default_timeout(timeout)
    r=b.ev('ids=>'+fn+'(ids)',ids); er=b.ev('__errs'); lg=[x for x in b.log if 'favicon' not in x and '404' not in x or 'HTTP404' in x]
    b.close()
    for i in r['info']: print(*i)
    print('raw',r['raw'],'gz',r['z'], 'errs',er[:3], 'log',lg[:6]); d=base64.b64decode(r['b64'])
    if out: open(out,'wb').write(d)
    return r['b64']
class Studio:
    def __init__(s,w=1400,h=800): s.b=B(w,h); s.b.go('/llbake/studio.html','window.ready===true'); s.w=w; s.h=h
    def load(s,b64,lod=0): return s.b.ev('([b,l])=>loadB64(b,l)',[b64,lod])
    def loads(s,b64): return s.b.ev('b=>loadStills(b)',b64)
    def shot(s,items,path,at=(0,2.2,8),to=(0,.8,0),w=None,h=None,fov=30,t=1):
        d=s.b.ev('([l,c])=>show(l,c)',[items,dict(at=at,to=to,w=w or s.w,h=h or s.h,fov=fov,t=t)]); open(path,'wb').write(base64.b64decode(d.split(',')[1]))
    def close(s): print([x for x in s.b.log if 'favicon' not in x][:8]); s.b.close()
