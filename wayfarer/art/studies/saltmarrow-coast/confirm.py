import bpy as b,sys,os
from mathutils import Vector as V
sys.path.insert(0,os.getcwd())
from sites import plots
D=b.data;S=b.context.scene
assert len(S.timeline_markers)==14
for i,(stem,key,name,area,caption,z,ang,elev,r,actor) in enumerate(plots):
 S.frame_set(1+i*10);b.context.view_layer.update();root=D.objects[key];rig=D.objects['Saltmarrow Courier']
 expected=root.matrix_world@V((actor[0],-actor[2],actor[1]));delta=(expected-rig.matrix_world.translation).length
 print('CAMERA',stem,S.camera.name,round(delta,4),flush=True)
 assert delta<.001 and S.camera.name.startswith('%02d | '%(i+1))
 assert all(o.parent==root for o in D.collections['%02d | %s | Close'%(i+1,name)].objects) if stem!='Admiralty' else True
print('CHECKED',flush=True)
