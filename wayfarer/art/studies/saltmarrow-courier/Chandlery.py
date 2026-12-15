import bpy as b,math,random,os,sys
from mathutils import Vector as V
from math import pi,sin,cos
D=b.data;S=b.context.scene;C=S.collection;rig=D.objects['Saltmarrow Courier'];random.seed(77);u=random.uniform;pick=random.choice
def rgb(h):return tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
def mat(name,col,rough=.45,metal=0,scale=0,power=0):
 m=D.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;link=m.node_tree.links.new;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=rgb(col);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if power:p.inputs['Emission Color'].default_value=rgb(col);p.inputs['Emission Strength'].default_value=power
 if scale:
  t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;link(n.new('ShaderNodeTexCoord').outputs['Object'],t.inputs[0]);w=n.new('ShaderNodeBump');w.inputs['Strength'].default_value=.27;w.inputs['Distance'].default_value=.22/scale;link(t.outputs[0],w.inputs['Height']);link(w.outputs[0],p.inputs['Normal'])
 return m
def group():
 global verts,faces,ids,mats
 verts=[];faces=[];ids=[];mats=[]
def add(points,fs,m):
 if m not in mats:mats.append(m)
 k=len(verts);verts.extend(points);faces.extend([tuple(k+j for j in f) for f in fs]);ids.extend([mats.index(m)]*len(fs))
def flush(name,bevel=0,bone=None,smooth=False):
 me=D.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=D.objects.new(name,me);C.objects.link(o)
 for m in mats:me.materials.append(m)
 for f,i in zip(me.polygons,ids):f.material_index=i;f.use_smooth=smooth
 if bevel:
  a=o.modifiers.new('Edge highlights','BEVEL');a.width=bevel;a.segments=2;a.harden_normals=True
 if bone:
  o.parent=rig;o.vertex_groups.new(name=bone).add(list(range(len(verts))),1,'REPLACE');o.modifiers.new('Follow courier','ARMATURE').object=rig
 group();return o
def box(x,y,z,w,d,h,m,r=0):
 add([(x+i*w*cos(r)/2-j*d*sin(r)/2,y+i*w*sin(r)/2+j*d*cos(r)/2,z+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],m)
def tube(ps,rs,m,n=8):
 ps=list(map(V,ps));q=[];a=V((0,1,0))
 for i,p in enumerate(ps):
  t=(ps[min(i+1,len(ps)-1)]-ps[max(0,i-1)]).normalized()
  if abs(t.dot(a))>.999:a=V((1,0,0))
  e=t.cross(a).normalized();a=e.cross(t).normalized();r=rs[i] if isinstance(rs,list) else rs
  for j in range(n):q.append(p+r*(a*cos(2*pi*j/n)+e*sin(2*pi*j/n)))
 k=len(ps)-1;add(q,[(i*n+j,i*n+(j+1)%n,i*n+(j+1)%n+n,i*n+j+n) for i in range(k) for j in range(n)]+[tuple(reversed(range(n))),tuple(range(n*k,n*(k+1)))],m)
def hoop(x,y,z,r,d,m):tube([(x+r*sin(i*pi/20),y,z+r*cos(i*pi/20)) for i in range(41)],d,m)
group()
oak=mat('Oiled oak','743820');pine=mat('Pine','bc733c');gold=mat('Polished brass','ffc060',.27,.61);blue=mat('Marine enamel','074157');teal=mat('Patina','118986');rope=mat('Hemp','dfac65');white=mat('Sailcloth','fff4d6');red=mat('Vermilion','e33921');light=mat('Lamp glass','ffaf43',.27,0,0,2)
def post(x,y,z,h,r,m,n=12):tube([(x,y,z),(x,y,z+h)],r,m,n)
def ring(x,y,z,r,d,m,n=24):
 tube([(x+r*sin(i*2*pi/n),y+r*cos(i*2*pi/n),z) for i in range(n+1)],d,m,6)
def build(lite):
 global group
 pieces=[]
 def end(name,w=0):
  pieces.append(flush(name,0 if lite else w))
 box(24.41,20.08,1.85,.17,.17,3.7,oak)
 box(23.64,20.08,3.42,2,.15,.14,oak)
 for z in [.04,.3,3.23,3.57]:box(24.41,20.08,z,.205,.205,.087,gold)
 tube([(24.41,20.08,3.69),(24.41,20.08,3.95)],[.15,.002],gold)
 tube([(24.41,20.08,2.75),(23.88,20.08,3.42)],.055,oak)
 end('Tamsin • signpost',.012)
 x=23.39;y=20.08;z=2.6
 for i in [-.31,.31]:post(x+i,y,2.94,.48,.021,gold,6)
 for r,m,f in [(.59,gold,.06),(.536,blue,.081)]:
  tube([(x,y+f,z),(x,y-f,z)],r,m,24)
 if not lite:hoop(x,19.99,z,.475,.012,teal)
 hoop(x,19.956,z+.214,.078,.023,gold)
 tube([(x,19.95,z+.16),(x,19.95,z-.31)],.038,white)
 tube([(x-.204,19.95,z+.09),(x+.204,19.95,z+.09)],.032,white)
 tube([(x+i*.04,19.95,z-.3+.003*i*i) for i in range(-8,9)],.037,white)
 for s in [-1,1]:
  tube([(x+s*.274,19.95,z-.161),(x+s*.341,19.95,z-.032)],[.087,.001],gold,5)
 end('Tamsin • anchor medallion')
 for dx in [-1.14,1.14]:
  for dy in [-.34,.34]:box(22.66+dx,20.88+dy,.46,.1,.1,.9,oak)
 for i in range(4):box(22.66,20.88,.15+.182*i,2.54,.74,.17,pine if i%2 else oak)
 box(22.66,20.88,.88,2.7,.94,.111,oak)
 for x in [21.51,22.66,23.81]:
  box(x,20.49,.46,.088,.044,.77,blue)
  for z in [.16,.77]:tube([(x,20.49,z),(x,20.45,z)],.026,gold,8)
 end('Tamsin • teak counter',.01)
 for x,y,h in [(21.81,20.79,4),(22.46,20.84,6)]:
  for j in range(h):ring(x,y,.982+j*.085,.255,.046,rope,12 if lite else 28)
  if not lite:
   for s in [-1,1]:box(x+s*.245,y,.94+.042*h,.119,.09,.085*h+.022,blue)
 end('Tamsin • coiled cordage')
 for i in range(3):
  x=23.02+i*.322;y=20.8+.13*(i%2);z=.945
  post(x,y,z,.067,.151,blue);post(x,y,z+.066,.237,.114,light)
  tube([(x,y,z+.3),(x,y,z+.395)],[.16,.055],gold)
  if not lite:
   for k in range(4):post(x+.12*cos(k*pi/2),y+.12*sin(k*pi/2),z+.05,.26,.014,blue,6)
   hoop(x,y,z+.45,.06,.012,gold)
 end('Tamsin • storm lamps')
 for i in range(3):
  x=17.03+i*.56;y=20.85;h=.59+.155*i
  post(x,y,.02,h,.22,oak)
  for dz in [.095,h-.086]:post(x,y,dz,.06,.227,blue)
  tube([(x,y,h+t) for t in [0,.12,.39,.57]],[.067,.164,.153,.04],red if i!=1 else teal,12)
  post(x,y,h+.19,.12,.167,white)
  if not lite:hoop(x,y,h+.615,.055,.016,rope)
 end('Tamsin • channel floats')
 return pieces
S.cycles.use_denoising=False;S.cycles.samples=8;S.cycles.max_bounces=2;S.cycles.diffuse_bounces=1
S.render.use_compositing=False
rig.location=(19.19,19.96,.03);rig.rotation_euler.z=.61
cam=D.objects['Street'];S.camera=cam;cam.location=(25.4,11.38,2.67);cam.rotation_euler=(V((20.88,21,1.8))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=40;S.render.resolution_x=960;S.render.resolution_y=568
batch=build(False)
S.render.filepath='//Chandlery.png'
b.ops.render.render(write_still=True)
for lite in (False,True):
 if lite:batch=build(True)
 b.ops.object.select_all(action='DESELECT')
 for o in batch:o.select_set(True);o.location=(-20,-26,.12)
 name='Chandlery-'+('Distance' if lite else 'Close')
 b.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(D.filepath),name+'.glb'),use_selection=True,export_apply=True,export_animations=False)
