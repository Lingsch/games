import bpy as b,sys,os,math
from mathutils import Vector as V
from math import pi
D=b.data;S=b.context.scene
rig=D.objects['Saltmarrow Courier']
for o in list(D.objects):
 if o==rig or o in rig.children_recursive or o.type=='LIGHT' and o.data.type in ('AREA','SUN') or o.name=='Street':continue
 D.objects.remove(o,do_unlink=True)
for c in list(D.collections):
 if not c.objects:D.collections.remove(c)
b.ops.outliner.orphans_purge(do_recursive=True)
exec(open('tools.py').read())
names=[('inn',-13,-19,.5,9),('temple',29,-13,0,13),('bank',13,22,-.5,8),('store',-13,21,.5,8),('watch',13,-20,-.5,8),('smithy',-27,-9,0,7),('tanner',-29,10,1,7),('registrar',28,9,1,7),('hobb',-13,36,.5,6)]
ground=mat('Halwick earth','c8b296',.9,0,7)
box(0,0,-.2,150,150,.4,ground);flush('Vale floor')
rig.location=(-1,-1,0);rig.rotation_euler.z=.3
for o in S.objects:
 if o.type=='LIGHT':print('Light',o.name,o.type,o.location[:],o.data.energy)
for k,x,z,r,d in names:
 coll=D.collections.new(k+' • original');S.collection.children.link(coll)
 root=D.objects.new(k,None);coll.objects.link(root)
 root.location=(x,-z,-.12);root.rotation_euler.z=r*pi
 b.ops.object.select_all(action='DESELECT')
 b.ops.import_scene.gltf(filepath=os.path.abspath(k+'.glb'))
 imported=list(b.context.selected_objects)
 for o in imported:
  for src in list(o.users_collection):src.objects.unlink(o)
  coll.objects.link(o)
  if o.parent is None:o.parent=root
  if o.type!='MESH':continue
  t=o.data.color_attributes[0];print('Building',k,o.name,t.name,len(o.data.vertices))
  for m in o.data.materials:
   if not m:continue
   m.use_nodes=True;n=m.node_tree.nodes;link=m.node_tree.links.new
   p=n.get('Principled BSDF');vc=n.new('ShaderNodeVertexColor');vc.layer_name=t.name
   gamma=n.new('ShaderNodeGamma');gamma.inputs[1].default_value=2.2
   link(vc.outputs[0],gamma.inputs[0]);link(gamma.outputs[0],p.inputs['Base Color'])
   p.inputs['Roughness'].default_value=.61
 b.context.view_layer.update()
 pts=[root.matrix_world.inverted()@o.matrix_world@v.co for o in imported if o.type=='MESH' for v in o.data.vertices]
 print('Info',k,[[round(f(v[i] for v in pts),2) for i in range(3)] for f in (min,max)],'front to',min(v.y for v in pts if v.z<2.1 and v.z>.28))
 cam=D.objects['Street'].copy();cam.data=cam.data.copy();coll.objects.link(cam);cam.name=k+' view';M=root.matrix_world.copy()
 cam.location=M@V((1.2,-d/2-13,3.45));cam.rotation_euler=(M@V((0,-d/2,2.43))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=37;cam.data.dof.use_dof=False
S.camera=D.objects['inn view']
S.render.resolution_percentage=100;S.render.resolution_x=620;S.render.resolution_y=360
S.cycles.samples=4;S.cycles.max_bounces=2;S.cycles.use_denoising=False;S.render.use_persistent_data=True
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Halwick-base.blend'),compress=True)
for k,x,z,r,d in names:
 S.camera=D.objects[k+' view'];S.render.filepath=os.path.abspath('old-'+k+'.png');b.ops.render.render(write_still=True)
