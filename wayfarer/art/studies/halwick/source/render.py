import os
exec(open('street.py').read())
from pathlib import Path
out=Path(os.getenv('OUT','review')).resolve()
out.mkdir(exist_ok=True)
S.render.resolution_x=int(os.getenv("WIDTH","1344"));S.render.resolution_y=int(S.render.resolution_x*.59375);S.cycles.samples=int(os.getenv('SAMPLES','22'))
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB'
S.cycles.use_denoising=False;S.render.use_persistent_data=True
S.cycles.max_bounces=3;S.cycles.diffuse_bounces=2
S.render.film_transparent=False;S.render.filepath=str(out/'view.png')
S.world.color=(.69,.79,.95)
if S.world.use_nodes:
 for n in S.world.node_tree.nodes:
  if n.type=='BACKGROUND':
   n.inputs['Color'].default_value=(.56,.74,1,1);n.inputs['Strength'].default_value=.68
sunlight=D.objects['Evening sun'];sunlight.data.energy=4.6;sunlight.data.angle=.16
for name in ['Sky softbox','Copper rim']:D.objects[name].data.energy=0
S.view_settings.exposure=-.19
rig.animation_data_clear()
for o in D.objects:
 if o.type=='CAMERA':o.data.dof.use_dof=False
fill=D.lights.new('Warm reflection','AREA');fill.energy=490;fill.shape='DISK';fill.size=7;fill.color=(1,.82,.63)
bounce=D.objects.new('Warm reflection',fill);C.objects.link(bounce)
names=[('inn','The Wrong Cat',6.88,1.79,12.75,2.32),('temple','Temple of the Four',8.91,-1.74,7.53,2.45),('bank','Mott and Nephew',6.57,-2.67,11.8,2.11),('store','Odda',6.41,2.51,11.48,2.02),('smithy','Coalhand',5.96,2.61,7.65,2.07),('watch','Watch House',6.07,-2.64,12.4,2.29),('registrar','Guild Registrar',5.92,1.86,7.38,2.21),('tanner','Bram',5.96,-2.29,7.83,1.99),('hobb','Hobb',5.73,2.24,9.22,1.93)]
meta=[]
def shoot(i,info):
 global title,batch,lite,C
 k,title,depth,x,dist,z=info;root=D.objects[k];M=root.matrix_world.copy()
 cam=D.objects[k+' view'];cam.location=M@V((x,-depth-dist,z+1.29));cam.rotation_euler=(M@V((.02,-depth+.23,z))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=36*dist/(13.31 if k=='inn' else 11.7 if k in ('bank','watch','temple','store') else 10.55)
 a=1+i*12
 S.timeline_markers.new(title,frame=a).camera=cam
 S.camera=cam
 rig.location=M@V((.22 if i%2==0 else -.38,-depth-1.25,.12))
 rig.rotation_euler.z=root.rotation_euler.z+(.25 if x>0 else -.23)
 sunlight.rotation_euler=(M.to_3x3()@V((.44,.36,-.82))).to_track_quat('-Z','Y').to_euler()
 bounce.location=M@V((2.83,-depth-3.63,4.52));bounce.rotation_euler=(M@V((0,-depth,1.26))-bounce.location).to_track_quat('-Z','Y').to_euler()
 for ob in [rig,bounce,sunlight]:
  for field in ['location','rotation_euler']:ob.keyframe_insert(data_path=field,frame=a)
 S.frame_set(a)
 for lite in [False,True]:
  batch=[];random.seed(830+i)
  C=D.collections.new(k+(' • Distance' if lite else ' • Close'));S.collection.children.link(C)
  globals()[k]()
  b.ops.object.select_all(action='DESELECT')
  for o in batch:
   o.location=(0,-depth,.119)
   if o.modifiers:o.modifiers[0].segments=1
   o.select_set(True)
  stem=k+('-Distance' if lite else '-Close')
  b.ops.export_scene.gltf(filepath=str(out/(stem+'.glb')),use_selection=True,export_apply=True,export_animations=False,export_materials='EXPORT')
  print('Export',stem,len(batch))
  for o in batch:o.parent=root
  C.hide_render=lite;C.hide_viewport=lite
 meta.append(dict(key=k,title=title,frame=a,depth=depth))
 C=S.collection;b.context.view_layer.update()
 if os.getenv('RENDER','1')=='1':
  S.render.filepath=str(out/(k+'.png'))
  b.ops.render.render(write_still=True)
for i,data in enumerate(names):
 if data[0] in globals() and data[0] in os.getenv('ONLY',' '.join(x[0] for x in names)).split():shoot(i,data)
S.frame_start=1;S.frame_end=meta[-1]['frame'];S.frame_set(1)
(out/'Halwick.json').write_text(json.dumps(meta,indent=2))
b.ops.object.select_all(action='DESELECT')
S.render.filepath='//halwick-'
b.ops.wm.save_as_mainfile(filepath=str(out/'Halwick.blend'),compress=True)
