import json, bpy as b
from pathlib import Path
from mathutils import Vector as V,Matrix
from math import pi

def point(p):
 return V((p[0],-p[2],p[1]))

import os
for path in sorted(Path(".").glob(os.getenv("FILES","*.objects.json"))):
 b.ops.wm.read_factory_settings(use_empty=True)
 manifest=json.loads(path.read_text())
 b.ops.import_scene.gltf(filepath=str(Path('work',path.name.replace('.objects.json','.glb')).resolve()))
 scene=b.context.scene
 def snapshot():
  b.context.view_layer.update()
  return {o.name:(o.matrix_world.copy(),o.hide_viewport) for o in scene.objects}
 start=snapshot()
 for row in manifest['objects']:
  o=scene.objects[row['node']]
  assert (o.location-point(row['position_m'])).length<.000035,o.name
  low,high=map(V,zip(*[(min(a),max(a)) for a in zip(*o.bound_box)]))
  assert ((low+high)*.5-point(row['bounds']['center_m'])).length<.000035
  assert (high-low-V([abs(x) for x in point(row['bounds']['size_m'])])).length<.000035
  if row['pivot']=='hinge':
   o.matrix_world=o.matrix_world@Matrix.Rotation(pi/2,4,'Z')
  elif row['pivot']=='slide':
   o.location.x+=.05 if '+X' in row['notes'] else -.05
  else:
   o.hide_viewport=True
   o.location.z+=.5
  assert {k for k,v in snapshot().items() if v!=start[k]}=={o.name}
  o.hide_viewport=False
  o.matrix_world=start[o.name][0]
  assert snapshot()==start
 print('PASS',path)
