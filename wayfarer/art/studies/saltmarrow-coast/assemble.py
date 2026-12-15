"""Run with the approved Saltmarrow scene in Blender. Use the standard art folder layout."""
from pathlib import Path
import bpy as b,sys,os,math
from mathutils import Vector as V
sys.path.insert(0,os.getcwd())
from sites import plots,src
D=b.data;S=b.context.scene
def collection(name,parent):
 col=D.collections.new(name);parent.children.link(col);return col
def add(name,data,col):
 o=D.objects.new(name,data);col.objects.link(o);return o
cams=collection('00 | Location cameras',S.collection)
near=collection('01 | Frontages - full',S.collection)
low=collection('02 | Frontages - distance',S.collection)
rig=D.objects['Saltmarrow Courier']
pose=add('Courier | review position',None,cams);rig.parent=pose;rig.location=(0,0,0);rig.rotation_euler.z=0
fill=D.lights.new('Street | soft fill','AREA');fill.energy=167;fill.shape='DISK';fill.size=5;fill.color=(.85,.927,1)
soft=add('Courier | sky reflection',fill,cams);soft.parent=pose;soft.location=(-1.41,-2.6,3.69);soft.rotation_euler=(V((0,0,1.25))-soft.location).to_track_quat('-Z','Y').to_euler()
light=D.lights.new('Ember pool','POINT');light.energy=112;light.shadow_soft_size=.58;light.color=(1,.231,.05)
o=add('Anchor Forge | fire spill',light,cams);o.parent=D.objects['sforge'];o.location=(2.97,-6.441,1.72)
for old in list(S.timeline_markers):S.timeline_markers.remove(old)
for i,(stem,key,name,area,caption,z,ang,elev,r,actor) in enumerate(plots):
 root=D.objects[key];M=root.matrix_world.copy()
 if stem!='Admiralty':
  for variant,folder in [('Close',near),('Distance',low)]:
   fname=Path(src(stem)+stem+'-'+variant+'.glb').resolve()
   if not fname.exists():
    fname=Path('../saltmarrow-courier' if stem=='Chandlery' else '../saltmarrow-trades')/fname.name
   assert fname.exists(),fname
   b.ops.object.select_all(action='DESELECT');b.ops.import_scene.gltf(filepath=str(fname.resolve()))
   objects=[o for o in b.context.selected_objects if o.type=='MESH'];assert len(objects)==6,(stem,len(objects))
   group=collection(str(i+1).zfill(2)+' | '+name+' | '+variant,folder)
   for o in objects:
    assert not o.parent
    for c in list(o.users_collection):c.objects.unlink(o)
    group.objects.link(o);o.parent=root
   print('IMPORTED',key,variant,len(objects),sum(len(o.data.loop_triangles) for o in objects),flush=True)
 frame=1+10*i
 cam=add('%02d | '%(i+1)+name,D.cameras.new(name+' daylight'),cams);cam.data.lens=34
 target=V((0,-z,2.48 if key=='schapel' else 3.82 if key=='sadmiralty' else 1.84))
 offset=V((r*math.sin(ang)*math.cos(elev),-r*math.cos(ang)*math.cos(elev),r*math.sin(elev)))
 cam.location=M@(target+offset);cam.rotation_euler=(M@target-cam.location).to_track_quat('-Z','Y').to_euler()
 marker=S.timeline_markers.new(name,frame=frame);marker.camera=cam
 if i==0:S.camera=cam
 pose.location=M@V((actor[0],-actor[2],actor[1]));pose.rotation_euler.z=root.rotation_euler.z+ang*.91
 pose.keyframe_insert(data_path='location',frame=frame);pose.keyframe_insert(data_path='rotation_euler',frame=frame)
for curve in pose.animation_data.action.fcurves:
 for p in curve.keyframe_points:p.interpolation='CONSTANT'
low.hide_viewport=True;low.hide_render=True
S.frame_start=1;S.frame_end=131;S.frame_set(1)
S.render.resolution_x=1600;S.render.resolution_y=960;S.render.resolution_percentage=100;S.render.filepath='//Review-';S.cycles.samples=48;S.cycles.use_denoising=False
b.ops.object.select_all(action='DESELECT')
for screen in D.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':
   space=a.spaces.active;space.shading.color_type='MATERIAL';space.overlay.show_overlays=False
   space.region_3d.view_perspective='CAMERA';space.region_3d.view_camera_zoom=4
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Saltmarrow-Full-Town.blend'),compress=True)
print('ASSEMBLED',len(S.timeline_markers),len(near.children),len(low.children),flush=True)
