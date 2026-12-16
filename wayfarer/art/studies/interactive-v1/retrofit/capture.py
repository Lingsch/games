from pathlib import Path
import os,sys,ast,random,json,collections,functools
import bpy as b
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from rules import *
base=here.parents[1]
work=here/'work'
work.mkdir(exist_ok=True)
from export import save
# Preserve generator transforms (including deformed and rotated pieces) until the very last flush.
def run(pack,path):
 os.chdir(base/path.parent)
 b.ops.wm.read_factory_settings(use_empty=True)
 g={}
 pending=[];groups={}
 def add(points,fs,m):
  f=sys._getframe(1);tag=None
  while f and (f.f_globals is g or f.f_code is wrapped.__code__):
   if f.f_code is wrapped.__code__:
    tag=(f.f_locals['name'],f.f_locals['token'])
   if f.f_code.co_filename==pack and f.f_lineno in rules[pack]:
    name,keys=rules[pack][f.f_lineno]
    tag=(name,tuple(f.f_locals[k] for k in ([keys] if keys in ('dx','xx') else keys)))
    if pack=='street' and name=='fruit':tag=('pear' if f.f_locals['i'] else 'apple',tag[1])
    if name in ('checker','card','candle','saucer','flame'):break
   f=f.f_back
  if tag and tag[0]=="bottle" and m==g["rope"]:tag=("cork",tag[1])
  if tag and tag[0] in ("storm_lamp","lantern","hanging") and m.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"].default_value>0:tag=("glow",tag[1])
  pending.extend([tag]*len(fs))
  oldadd(points,fs,m)
 def flush(*args,**kw):
  o=oldflush(*args,**kw)
  assert len(pending)==len(o.data.polygons)
  groups[o]=pending.copy()
  pending.clear()
  return o
 def wrapped(name,fn,*args,**kw):
  token=object()
  return fn(*args,**kw)
 def hook():
  nonlocal oldadd,oldflush
  oldadd,oldflush=g['add'],g['flush']
  g.update(add=add,flush=flush)
  for name in helpers:
   if name in g:g[name]=functools.partial(wrapped,name,g[name])
 oldadd=oldflush=None
 def execute(src):exec(compile(src,pack,'exec'),g)
 src=(base/path).read_text().replace("D.objects['Saltmarrow Courier']","None")
 def export(key,room=True,offset=(0,0,0)):
  save(work,key,room,groups,offset)
  groups.clear()
  for obj in list(b.context.scene.objects):b.data.objects.remove(obj,do_unlink=True)
 if pack in ('coast','port','street','chandler'):
  if pack=='street':
   exec(Path('tools.py').read_text().replace("D.objects['Saltmarrow Courier']","None"),g)
   # Continuous open tray floors under the existing three rows of fruit.
   src=src.replace('table(x,.088,1.1,.982,.77,spruce)','table(x,.088,1.1,.982,.77,spruce);box(x,.031,.885,.982,.882,.152,elm);box(x,.477,.946,1.082,.042,.293,elm)').replace('z=1.074+.03*sin(j*5+k)','z=1.073')
   execute(src.replace("exec(open('tools.py').read())",""))
   names=ast.literal_eval(Path('render.py').read_text().split('names=')[1].splitlines()[0])
   sites=[(key,key,(0,-d,.119)) for key,title,d,*_ in names]
  elif pack=='chandler':
   execute(src.split('S.cycles.use_')[0]);sites=[('schandler','build',(-20,-26,.12))]
  else:
   execute(src.split('def produce(')[0])
   sites=[]
   for line in src.splitlines():
    if line.startswith('produce('):
     a=ast.parse(line).body[0].value.args
     sites.append((a[1].value,a[2].id,(0,ast.literal_eval(a[3]),ast.literal_eval(a[4]))))
  hook()
  for i,(key,func,offset) in enumerate(sites):
   if pack=='street':random.seed(830+i)
   g.update(title=key,batch=[],lite=False)
   if pack=='chandler':g[func](False)
   else:g[func]()
   export(key,False,offset)
 elif pack in ('inn','coal'):
  if pack=='inn':
   lines=src.splitlines()[:276]
   for n in [*range(132,137),*range(199,209)]:lines[n-1]=''
   cut=219
  else:lines=src.splitlines()[:126];cut=12
  execute('\n'.join(lines[:cut]))
  hook()
  execute('\n'*cut+'\n'.join(lines[cut:]))
  export('inn' if pack=='inn' else 'smithy')
 elif pack.startswith('homes'):
  rows=src.splitlines()
  execute('\n'.join(rows[:224 if pack=='homes2' else 222]))
  hook()
  start=next(i for i,l in enumerate(rows) if l.startswith('for k,(key,'))
  g['export']=export
  execute('\n'*start+'\n'.join([rows[start]," for mode in ['room','near']:",*rows[start+2:start+5]])+"\n  export(key,mode=='room')")
 else:
  execute(src.split('for name,build in')[0]);hook()
  for key in ('watch temple bank' if pack=='civic' else 'registrar tanner hobb').split():
   g[key]();export(key)
for pack,path in zip('street civic trades homes1 homes2 coal inn coast port chandler'.split(),'halwick/source/street.py vale-civic/civic.py vale-trades/trades.py vale-homes-01/homes.py vale-homes-02/homes.py vale-coalhand/smith.py vale-inn/room.py saltmarrow-coast/Build-Coast.py saltmarrow-trades/Trades.py saltmarrow-courier/Chandlery.py'.split()):
 if pack in os.getenv("PACKS",pack).split():run(pack,Path(path))
if 'admiralty' in os.getenv('PACKS','admiralty').split():
 from admiralty import quay
 quay(work)
