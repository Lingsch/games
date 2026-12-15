# Shoreline detail, warm light across the floats and a back-lit mesh
import bpy as b,math,os
from mathutils import Vector as V
D=b.data;S=b.context.scene;S.frame_set(51)
root=D.objects['shouseA'];M=root.matrix_world.copy();cam=S.camera
pos=V((-1.331,-6.356,.125))
rig=D.objects['Saltmarrow Courier'];pose=rig.parent
pose.animation_data_clear();pose.location=M@pos;pose.rotation_euler.z=root.rotation_euler.z-.338
cam.location=M@V((-3.938,-10.646,1.634));cam.rotation_euler=(M@V((-1.919,-5.497,1.336))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=42.2;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=2.8;cam.data.dof.focus_distance=(cam.location-M@(pos+V((0,0,1.401)))).length
sun=D.objects['Evening sun'];sun.rotation_euler=(1.214,0,root.rotation_euler.z-.781);sun.data.energy=4.965;sun.data.angle=.145;sun.data.color=(1,.618,.397)
D.objects['Courier | sky reflection'].data.energy=146;D.objects['Courier | sky reflection'].data.color=(.716,.856,1)
d=D.lights.new('Fishing net | gleam','AREA');d.energy=132;d.color=(1,.756,.437);d.size=1.692
light=D.objects.new('Fishing net | gleam',d);S.collection.objects.link(light);light.location=M@V((-.213,-4.657,2.901));light.rotation_euler=(M@V((-1.225,-6.414,1.26))-light.location).to_track_quat('-Z','Y').to_euler()
S.cycles.samples=23;S.cycles.max_bounces=3;S.cycles.diffuse_bounces=1
S.render.resolution_x=1200;S.render.resolution_y=750;S.render.resolution_percentage=100;S.render.filepath=os.path.abspath('Netting.png')
b.ops.render.render(write_still=True)
