import bpy as b,math,os
from mathutils import Vector as V
D=b.data;S=b.context.scene
S.frame_set(1)
def lamp(p,w,col,r):
 l=D.lights.new('Chapel | festival light','POINT');l.energy=w;l.color=col;l.shadow_soft_size=r;o=b.data.objects.new(l.name,l);S.collection.objects.link(o);o.parent=D.objects['schapel'];o.location=p
for side in [-1,1]:
 lamp((4.303*side,-8.82,1.016),38,(1,.412,.093),.421)
 lamp((2.84*side,-8.726,2.201),24,(.046,.76,1),.431)
 lamp((3.66*side,-9.18,.691),13,(1,.431,.119),.307)
 lamp((1.256*side,-7.61,2.052),72,(1,.418,.116),.571)
 lamp((1.382*side,-8.3,4.826),48,(.102,.386,1),1.667)
lamp((0,-7.817,5.178),145,(.931,.621,.267),1.472)
lamp((.971,-10.4,2.141),53,(1,.38,.09),.478)
sun=D.objects['Evening sun'].data;sun.energy=.96;sun.color=(.18,.407,1)
for o in D.objects:
 if o.type=='LIGHT' and o.name.startswith('Lamp •'):o.data.energy=29;o.data.color=(1,.37,.127)
D.objects['Courier | sky reflection'].data.energy=39
world=S.world.node_tree.nodes;world['Background'].inputs[0].default_value=(.075,.147,.315,1);world['Background'].inputs[1].default_value=.809
for e in world['Color Ramp'].color_ramp.elements:
 t=e.position;e.color=(.042+.62*t**5,.073+.14*t,.236+.106*t,1)
for n in ['Light','Honey','Topaz','Lamp','Fire']:
 p=D.materials[n].node_tree.nodes['Principled BSDF'];p.inputs['Emission Strength'].default_value=3.2 if n in ['Lamp','Fire'] else 1.08;p.inputs['Emission Color'].default_value=(1,.463,.175,1)
S.use_nodes=True;tree=S.node_tree;tree.nodes.clear();rl=tree.nodes.new('CompositorNodeRLayers');g=tree.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.size=7;g.threshold=1.22;g.mix=-.47;dst=tree.nodes.new('CompositorNodeComposite');tree.links.new(rl.outputs[0],g.inputs[0]);tree.links.new(g.outputs[0],dst.inputs[0]);S.render.use_compositing=True
S.cycles.max_bounces=3;S.cycles.diffuse_bounces=1;S.cycles.samples=48;S.render.resolution_x=1440;S.render.resolution_y=864;S.render.filepath=os.path.abspath('Bells.png');S.render.resolution_percentage=100
S.camera.data.lens=35.5
b.ops.render.render(write_still=True)
