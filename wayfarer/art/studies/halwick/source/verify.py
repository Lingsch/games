import bpy as b,json,os,struct
from pathlib import Path
S=b.context.scene
data=json.load(open('Halwick.json')); assert len(data)==9
for item in data:
 k=item['key'];S.frame_set(item['frame']);assert S.camera.name==k+' view',S.camera.name
 pos=b.data.objects[k].matrix_world.inverted()@b.data.objects['Saltmarrow Courier'].matrix_world.translation
 assert abs(pos.y+item['depth']+1.25)<.001 and abs(pos.z-.12)<.001,(k,pos)
 for mode in ['Close','Distance']:
  c=b.data.collections[k+' • '+mode]
  assert len(c.objects)==6 and c.hide_render==(mode=='Distance')
  assert all(o.parent.name==k for o in c.objects)
print('All cameras and both sets per plot OK',flush=True)
for item in data:
 k=item['key']
 for mode in ['Close','Distance']:
  f=k+'-'+mode+'.glb'
  d=Path(f).read_bytes()
  assert d[:4]==b'glTF' and struct.unpack_from('<I',d,8)[0]==len(d)
  gltf=json.loads(d[20:20+struct.unpack_from('<I',d,12)[0]])
  count=sum(gltf['accessors'][p['indices']]['count']//3 for m in gltf['meshes'] for p in m['primitives'])
  b.ops.wm.read_factory_settings(use_empty=True)
  b.ops.import_scene.gltf(filepath=os.path.abspath(f))
  obs=[o for o in b.context.scene.objects if o.type=='MESH']
  assert len(obs)==6 and count==sum(len(o.data.loop_triangles) for o in obs)
  pts=[o.matrix_world@v.co for o in obs for v in o.data.vertices]
  clearance=min(abs(v.x) for v in pts if .45<v.z<1.8)
  item[mode]=dict(triangles=count,doorHalfWidth=round(clearance,3),meshes=len(obs))
  assert clearance>.74,(k,mode,clearance)
 assert item['Close']['triangles']>item['Distance']['triangles']
print('All 18 reimported',flush=True)
Path('Inventory.json').write_text(json.dumps(data,indent=2))
