# Morning at Rose's garden, using the assembled camera and original Courier rig.
import bpy as b,math,os
from mathutils import Vector as V
D=b.data;S=b.context.scene;S.frame_set(31)
root=D.objects['srose'];M=root.matrix_world.copy()
cam=S.camera;cam.location=M@V((-3.115,-13.727,1.69));cam.rotation_euler=(M@V((-.071,-6.377,1.735))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=41;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=2.8;cam.data.dof.focus_distance=(cam.location-M@V((-.578,-7.621,1.39))).length
sun=D.objects['Evening sun'];sun.rotation_euler=(1.014,0,root.rotation_euler.z+.518);sun.data.energy=5.75;sun.data.angle=.137;sun.data.color=(1,.745,.507)
D.objects['Courier | sky reflection'].data.energy=228;D.objects['Courier | sky reflection'].data.color=(.761,.904,1)
rim=D.lights.new('Rose | rim','AREA');rim.energy=166;rim.color=(1,.728,.397);rim.shape='DISK';rim.size=1.61
light=D.objects.new('Rose | rim',rim);S.collection.objects.link(light);light.location=M@V((.87,-5.28,3.527));light.rotation_euler=(M@V((-.52,-7.477,1.358))-light.location).to_track_quat('-Z','Y').to_euler()
S.cycles.samples=26;S.cycles.max_bounces=3;S.cycles.diffuse_bounces=1
S.render.resolution_x=1296;S.render.resolution_y=810;S.render.resolution_percentage=100;S.render.filepath=os.path.abspath('Morning.png')
b.ops.render.render(write_still=True)
