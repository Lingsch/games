import zipfile,json,struct,hashlib
from pathlib import Path
from rules import owners
from collections import defaultdict
packs=defaultdict(list)
summary={}
rooms=list(owners)[:15]
for k in owners:
 for mode in ['interior','front']:
  if mode=='interior' and (k not in rooms or k=='store'):continue
  stem='in_'+k if mode=='interior' else k+'.exterior'
  path=Path('work',stem+'.glb')
  data=path.read_bytes()
  gltf=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
  doc=json.loads(Path(stem+'.objects.json').read_text())
  names={n['name'] for n in gltf['nodes']}
  assert all(r['node'] in names for r in doc['objects'])
  prim=[p for m in gltf['meshes'] for p in m['primitives']]
  summary[stem]=dict(placements=len(doc['objects']),triangles=sum(gltf['accessors'][p['indices']]['count']//3 for p in prim),primitives=len(prim),bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
  packs['rooms' if mode=='interior' else 'halwick' if k in rooms else 'saltmarrow'].append(path)
assert len(summary)==43
Path('inventory.json').write_text(json.dumps(summary,indent=2)+'\n')
for name,paths in packs.items():
 for i in range(0,len(paths),3):
  target=Path(name+'-%02d.zip'%(i//3+1))
  with zipfile.ZipFile(target,'w') as z:
   for p in paths[i:i+3]:
    z.writestr(zipfile.ZipInfo(p.name),p.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
  with zipfile.ZipFile(target) as z:assert z.testzip() is None
  print(target,target.stat().st_size)
