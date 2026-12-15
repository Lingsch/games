# Run headless against Saltmarrow-Dusk.blend, with the output directory as the final argument.
import bpy as b,sys,os
from mathutils import Matrix,Vector
prefix=('Admiralty • signal','Flagstaffs','Quay •','Market •','Quay lantern','Cylinder')
meshes=[o for o in b.context.scene.collection.objects if o.type=='MESH' and o.name.startswith(prefix)]
assert len(meshes)==67,len(meshes)
b.ops.object.select_all(action='DESELECT')
for o in meshes:
 # The steps and chandlery have their own paving in the playable world.
 if o.name.startswith('Quay • hand'):
  import bmesh
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.normal.z<.8 or f.calc_center_median().x>14],context='FACES')
  bm.to_mesh(o.data);bm.free()
  o.modifiers.clear()
  # Only the upper face is visible. Leave a small clearance over the ground.
  for v in o.data.vertices: v.co.z+=.013
 if o.name.startswith('Quay • flowers'): o.modifiers.clear()
 for m in o.modifiers:
  if m.type=='BEVEL':m.segments=1
 o.select_set(True)
 o.matrix_world=Matrix.Translation((0,-30,.12)) @ o.matrix_world
b.context.view_layer.update()
for o in meshes:
 if not o.name.startswith(('Cylinder','Quay lantern')):
  xyz=[o.matrix_world@Vector(x) for x in o.bound_box]
  print(o.name,[[round(f(x[i] for x in xyz),3) for i in range(3)] for f in (min,max)])
for level in ['Close','Distance']:
 if level=='Distance':
  for o in meshes:
   if o.name.startswith(('Quay • flowers','Market • citrus')):
    mod=o.modifiers.new('Distance','DECIMATE');mod.ratio=.22
   elif o.name.startswith('Quay • hand'):
    o.select_set(False)
   elif o.name.startswith('Quay lantern') and o.dimensions.x<.032:
    o.select_set(False)
 b.ops.export_scene.gltf(filepath=os.path.join(sys.argv[-1],'Admiralty-'+level+'.glb'),use_selection=True,export_format='GLB',export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
