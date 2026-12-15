import bpy as b,os,sys
for o in b.context.scene.objects:
 if o.type=='MESH':o.modifiers.clear()
b.ops.export_scene.gltf(filepath=os.path.abspath('room-lite.glb'),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
