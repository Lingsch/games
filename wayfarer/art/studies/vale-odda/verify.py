"""Run in Blender after shop.py. No renders or game state required."""
import bpy as b
from pathlib import Path
import json
from mathutils import Vector as V, Matrix
from mathutils.bvhtree import BVHTree
from itertools import combinations
from math import pi

b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path('shell.glb').resolve()))
scene=b.context.scene
objects=scene.objects
rows=json.loads(Path('in_store.objects.json').read_text())['objects']
by_id={r['id']:r for r in rows}
assert len(rows)==len(by_id)
def local(p):
 return V((p[0],-p[2],p[1]))
def update():
 b.context.view_layer.update()
def snapshot():
 return {o.name:(o.matrix_world.copy(),o.hide_viewport) for o in objects}
def tree(o):
 return BVHTree.FromPolygons([o.matrix_world@v.co for v in o.data.vertices],
                             [p.vertices[:] for p in o.data.polygons])
for row in rows:
 o=objects[row['node']]
 assert o.type=='MESH' and o.parent is None
 assert (o.location-local(row['position_m'])).length<.00001,o.name
 assert abs(o.matrix_world.to_quaternion().w-1)<.00001
 assert (o.scale-V((1,1,1))).length<.00001
 lo,hi=map(V,zip(*[(min(axis),max(axis)) for axis in zip(*o.bound_box)]))
 assert ((hi+lo)*.5-local(row['bounds']['center_m'])).length<.00001,o.name
 assert ((hi-lo)-V([abs(v) for v in local(row['bounds']['size_m'])])).length<.00001,o.name
proxies=json.loads(Path('bins.proxies.json').read_text())
assert len(proxies)==3
for key,boxes in proxies.items():
 assert len(boxes)==5
 fruit=[objects[r['node']] for r in rows if r.get('support')==key]
 assert len(fruit)==8
 for f in fruit:
  assert len(f.data.materials)==2
  center=f.location-objects[key].location
  # A vertical ray at each fruit center reaches the floor, never a lid.
  for side in boxes[1:]:
   delta=center-local(side['center_m'])
   assert abs(delta.x)>side['size_m'][0]/2 or abs(delta.y)>side['size_m'][2]/2
 for a,c in combinations(fruit+[objects[key]],2):
  assert not tree(a).overlap(tree(c)),(a.name,c.name)
original=snapshot()
for row in rows:
 o=objects[row['node']]
 if row['kind']=='loose':
  o.hide_viewport=True
  o.location.z+=.5
 elif row['pivot']=='slide':
  o.location.y-=.28
 elif row['pivot']=='hinge':
  o.matrix_world=o.matrix_world @ Matrix.Rotation(pi/2,4,"Z")
 else: continue
 update()
 assert {k for k,v in snapshot().items() if v!=original[k]}=={o.name},o.name
 o.hide_viewport=False
 o.matrix_world=original[o.name][0]
 update()
assert original==snapshot()
objects['apple_07'].hide_viewport=True
objects['apple_08'].location.z+=.4
update()
assert {k for k,v in snapshot().items() if v!=original[k]}=={'apple_07','apple_08'}
print('PASS',len(rows),'placements',len(objects),'nodes')
