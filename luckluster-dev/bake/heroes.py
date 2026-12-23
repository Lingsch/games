import sys,base64; sys.path.insert(0,'/home/claude/llbake')
from pw import B
for p in (sys.argv[1:] or ['human','varr','grael','sallow']):
    b=B(); b.go('/llbake/bake.html?r=hero','window.allReady===true'); b.pg.set_default_timeout(600000)
    r=b.ev('p=>bakeHero(p)',p); print(p,'raw',r['raw'],'gz',r['z'],b.ev('__errs')[:3],[x for x in b.log if '404' not in x][:4]); print(r['info'][0][1]); print(r['info'][0][2])
    open(f'/home/claude/games/luckluster/art/h_{p}.bin','wb').write(base64.b64decode(r['b64'])); b.close()
