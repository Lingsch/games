# Run with Saltmarrow.blend open. Writes a separate evening edition.
import bpy as b,os,math
from math import sin,cos,pi
D=b.data;S=b.context.scene
def bulb(name,loc,w,r,color):
 d=D.lights.new(name,'POINT');d.energy=w;d.shadow_soft_size=r;d.color=color
 o=D.objects.new(name,d);S.collection.objects.link(o);o.location=loc
def metal(name,col,m,e=0):
 a=D.materials.new(name);a.use_nodes=True;p=a.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=col;p.inputs['Metallic'].default_value=m;p.inputs['Emission Color'].default_value=col;p.inputs['Emission Strength'].default_value=e;return a
frame=metal('Lantern bronze',(.28,.102,.026,1),.74)
core=metal('Hurricane glass',(1,.36,.055,1),.03,5)
def drum(x,y,z,r,R,h,m,n=8):
 b.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=R,depth=h,location=(x,y,z));o=b.context.object;o.name='Quay lantern';o.data.materials.append(m)
for x,y,z,h in [(2,22.30,2.42,4.6),(11,20.75,2.36,4.62),(-7,23.85,2.48,4.55),(4.7,22.05,1.66,2.30)]:
 x-=.32
 b.ops.mesh.primitive_cylinder_add(vertices=12,radius=.024,depth=.47,rotation=(0,pi/2,0),location=(x+.16,y,h));b.context.object.data.materials.append(frame)
 drum(x,y,(h+z+.3)/2,.012,.012,h-z-.3,frame)
 drum(x,y,z,.118,.15,.34,core);drum(x,y,z+.218,.217,.046,.11,frame);drum(x,y,z+.286,.054,.03,.069,frame)
 drum(x,y,z-.202,.083,.171,.082,frame);drum(x,y,z-.26,.022,.061,.061,frame)
 for j in range(8):
  a=j*pi/4;drum(x+.144*cos(a),y+.144*sin(a),z,.012,.012,.36,frame)
 bulb('Warm pool',(x,y-.195,z-.19),68,.42,(1,.34,.075))
for x in [-4.6,4.6]:bulb('Spill from the Admiralty',(x,24.3,1.6),95,1.15,(1,.36,.105))
for o in D.objects:
 if o.name.startswith('Lamp •'):o.data.energy=82;o.data.color=(1,.34,.11)
sun=D.objects['Evening sun'].data;sun.energy=1.07;sun.color=(.26,.45,1)
D.objects['Sky softbox'].data.energy=57;D.objects['Sky softbox'].data.color=(.45,.64,1)
D.objects['Copper rim'].data.energy=134
bulb('Lantern reflection',(-3.29,19.86,1.96),38,.51,(1,.47,.16))
world=S.world.node_tree.nodes;world['Background'].inputs[0].default_value=(.058,.105,.25,1);world['Background'].inputs[1].default_value=.62
ramp=world['Color Ramp'].color_ramp
for e in ramp.elements:
 t=e.position;e.color=(.032+.48*t**5,.038+.115*t,.18+.075*t,1)
for n in ['Light','Honey','Topaz','Lamp','Fire']:
 p=D.materials[n].node_tree.nodes['Principled BSDF'];p.inputs['Emission Strength'].default_value=2.5 if n in ['Lamp','Fire'] else 1.38;p.inputs['Emission Color'].default_value=(1,.43,.115,1)
S.view_settings.exposure-=.25
S.use_nodes=True;tree=S.node_tree;tree.nodes.clear();rl=tree.nodes.new('CompositorNodeRLayers');g=tree.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.size=7;g.threshold=1.24;g.mix=-.47;dst=tree.nodes.new('CompositorNodeComposite');tree.links.new(rl.outputs[0],g.inputs[0]);tree.links.new(g.outputs[0],dst.inputs[0]);S.render.use_compositing=True
S.camera=D.objects['Street'];S.cycles.samples=12;S.render.resolution_x=1024;S.render.resolution_y=621;S.render.filepath='//Saltmarrow-Dusk.png'
b.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(b.data.filepath),'Saltmarrow-Dusk.blend'),compress=True)
b.ops.render.render(write_still=True)
