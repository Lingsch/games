"""Wayfarer weapon studies 03. Blender 4.3+. Imprint is art only."""
import bpy, csv, sys, math, json, os, struct
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix
P=Path(__file__).resolve().parent
REF=Path(os.environ.get('WAYFARER_REFERENCE',str(P.parent/'ref/base.glb')))
FPS=24
# label, family, action, contact, last frame; 1-indexed, inclusive
MOVES=[
 ('Axe','Chop','chop',12,26),('Axe','Wide slash','slash',13,29),('Axe','Overhead slam','slam',20,42),('Axe','Charged slam','charge',28,52),('Axe','Lunging chop','lchop',17,36),
 ('Mace','Backhand','back',11,25),('Mace','Chop','chop',13,28),('Mace','Uppercut','up',16,34),('Mace','Charged uppercut','cup',25,45),('Mace','Lunging chop','lchop',17,36),
 ('Hammer','Wide sweep','sweep',17,37),('Hammer','Ground slam','slam',21,47),('Hammer','Charged slam','charge',30,57),('Hammer','Lunging slam','lslam',20,47)]
NAMES={'Axe':'Tidebreaker','Mace':'Lanternhead','Hammer':'The Humming Hammer'}
COL={'Axe':(0.075,0.74,0.64),'Mace':(0.68,0.37,1.0),'Hammer':(1.0,0.54,0.13)}
# art accents, not game units or conditions
RAD={ 'slam':.50,'charge':.72,'lslam':.46 }
def v(x): return Vector(x)
def mat(name,color):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1); m.use_nodes=True
 b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*color,1)
 return m
def addgeom(kind,name,xyz,sz,m,rot=None):
 if kind=='box':bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
 elif kind=='gem':bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=xyz)
 else:bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=1,depth=1,location=xyz)
 o=bpy.context.object;o.name=name;o.scale=sz
 if rot:o.rotation_euler=rot
 o.data.materials.append(m);return o
def bevel(o,width=.012):
 bpy.context.view_layer.objects.active=o
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('Edge catch','BEVEL');mod.width=width;mod.segments=1
 bpy.ops.object.modifier_apply(modifier=mod.name)
def prism(name,shape,depth,m):
 verts=[(x,y,z) for y in [-depth/2,depth/2] for x,z in shape];n=len(shape)
 faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m);bevel(o,.009);return o
def combine(name,obs):
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join()
 o=bpy.context.object;o.name=name;bpy.context.scene.cursor.location=(0,0,0)
 bpy.ops.object.origin_set(type='ORIGIN_CURSOR');bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return o
def make_weapon(f):
 dark=mat('Blueblack iron',(.12,.19,.24));steel=mat('Pale steel',(.47,.66,.74));bronze=mat('Old brass',(.69,.39,.13))
 grip=mat('Wrapped hide',(.16,.09,.062));gem=mat('Inlay',COL[f])
 size={'Axe':.64,'Mace':.54,'Hammer':.71}[f]
 parts=[addgeom('cyl','haft',(0,0,size*.21),(.039,.039,size*.84),dark),
        addgeom('cyl','grip',(0,0,-.045),(.048,.048,.23),grip)]
 for z in (-.16,-.10,-.025,.052,size-.17):
  parts.append(addgeom('cyl','binding',(0,0,z),(.052,.052,.018),bronze))
 if f=='Axe':
  parts+= [prism('broad axe',[(.01,.37),(.15,.39),(.26,.32),(.35,.43),(.38,.55),(.34,.67),(.27,.72),(.17,.62),(.01,.60),(-.11,.57),(-.12,.45)],.11,dark),
            prism('steel crescent',[(.26,.32),(.35,.43),(.38,.55),(.34,.67),(.27,.72),(.30,.63),(.33,.55),(.30,.44)],.127,steel),
            addgeom('gem','sea glass',(.13,-.066,.51),(.093,.026,.064),gem)]
 elif f=='Mace':
  parts+=[addgeom('gem','iron cage',(0,0,.47),(.14,.14,.16),dark),addgeom('gem','violet core',(0,0,.475),(.098,.145,.104),gem)]
  for i in range(6):
   a=i*math.tau/6;x,y=math.cos(a),math.sin(a)
   parts.append(addgeom('gem','blunt flange',(.115*x,.115*y,.48),(.059,.059,.126),bronze,(.22*y,.22*x,a)))
 else:
  for x,y,z,dx,dy,dz,m in [(0,0,.62,.46,.19,.22,dark),(-.21,0,.62,.095,.24,.24,steel),(.21,0,.62,.095,.24,.24,steel),(0,-.105,.62,.25,.027,.14,bronze)]:
   o=addgeom('box','hammer plate',(x,y,z),(dx,dy,dz),m);bevel(o);parts.append(o)
  parts.append(addgeom('gem','amber seal',(0,-.131,.62),(.08,.028,.068),gem))
 return combine(NAMES[f],parts),{'Axe':.55,'Mace':.50,'Hammer':.62}[f]
def key(o,f,*attrs):
 for a in attrs:o.keyframe_insert(a,frame=f,group=o.name)
def bones(rig,name,vals):
 b=rig.pose.bones.get(name)
 if b: b.rotation_mode='XYZ';b.rotation_euler=tuple(math.radians(x) for x in vals)
def pose(rig, p, frame, target=False):
 # yaws turn the whole planted stance; the spine twists farther before the prop follows
 yaw, lean, dip, reach, swing, lift, left=p
 rig.rotation_mode='XYZ';rig.rotation_euler=(0,0,math.radians((-79 if target else 85)+yaw));rig.location=((.66 if target else -.84)+reach,0,0)
 key(rig,frame,'location','rotation_euler')
 pelvis=rig.pose.bones['pelvis'];pelvis.location=(0,0,dip)
 key(pelvis,frame,'location')
 b={
  'spine':(lean,4 if target else -5,yaw*.50),'head':(-lean*.4,0,-yaw*.27),
  'armR':(lift,0,swing),'foreR':(-41-abs(lift)*.16,0,swing*.12),'handR':(7,0,-swing*.12),
  'armL':(left,0,-swing*.44),'foreL':(-47,0,-swing*.16),
  'legL':(8+dip*98,0,-7),'legR':(-9+dip*98,0,7),
  'shinL':(max(0,-dip)*190,0,0),'shinR':(max(0,-dip)*155,0,0),
  'footL':(-8+dip*55,0,0),'footR':(8+dip*63,0,0),
  'tail0':(3,0,-yaw*.55),'tail1':(1,0,-yaw*.35)
 }
 for name,rot in b.items():
  pb=rig.pose.bones.get(name)
  if pb:bones(rig,name,rot);key(pb,frame,'rotation_euler')
# compact explicit silhouette: hips, spine, dip, reach, elbow direction, lift, offhand; separate prop tip direction
REST=(0,0,-.008,0,12,-39,-22)
TGTREST=(0,0,0,0,-12,-31,-28)
WIND={
 'chop':((-15,-7,-.012,-.045,16,-129,-54),(-.35,0,.94)),
 'slash':((-43,-5,-.025,-.08,-38,-63,-33),(-.91,-.22,.27)),
 'back':((41,6,-.025,-.06,70,-72,-34),(-.72,.68,.13)),
 'up':((-23,24,-.075,-.05,36,-4,-9),(.25,0,-.96)),
 'sweep':((-48,11,-.045,-.10,-44,-53,-52),(-.94,.15,.18)),
 'slam':((-10,-15,-.025,-.07,14,-148,-134),(-.52,0,.83)),
}
HIT={
 'chop':((9,20,-.04,.18,8,-67,-40),(.90,0,-.62)),
 'slash':((29,10,-.033,.20,44,-83,-36),(.95,-.41,.10)),
 'back':((-28,12,-.036,.19,-22,-78,-30),(.92,.42,.04)),
 'up':((22,-5,-.022,.31,11,-86,-49),(.96,-.12,.33)),
 'sweep':((44,18,-.055,.20,39,-55,-73),(.89,-.40,-.08)),
 'slam':((7,38,-.105,.23,8,-49,-62),(.68,0,-.81)),
}
FOLLOW={
 'chop':((20,29,-.067,.22,8,-53,-44),(.64,0,-.82)),
 'slash':((51,14,-.052,.20,77,-74,-34),(.41,-.92,-.06)),
 'back':((-48,14,-.05,.19,-43,-70,-29),(.40,.95,-.06)),
 'up':((26,-18,-.010,.23,19,-138,-64),(.48,-.10,.85)),
 'sweep':((69,20,-.065,.19,71,-46,-54),(.32,-.94,-.05)),
 'slam':((13,39,-.11,.21,10,-42,-57),(.61,0,-.90)),
}
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(REF))
 for o in list(bpy.data.objects):
  o.animation_data_clear()
  if o.name.startswith(('Star-Iron','Gleam2')):bpy.data.objects.remove(o,do_unlink=True)
 for a in bpy.data.actions:
  if a.users==0:bpy.data.actions.remove(a)
 for rig in [bpy.data.objects['Goblin'],bpy.data.objects['Kobold']]:
  for b in rig.pose.bones:b.matrix_basis=Matrix.Identity(4)
 return bpy.data.objects['Goblin'],bpy.data.objects['Kobold']
def baked_slopes():
 for obj in bpy.context.scene.objects:
  a=obj.animation_data.action if obj.animation_data else None
  if not a:continue
  for fc in a.fcurves:
   for k in fc.keyframe_points:
    k.interpolation='BEZIER';k.handle_left_type='AUTO_CLAMPED';k.handle_right_type='AUTO_CLAMPED'
def unique(ob,tag):
 if ob.animation_data and ob.animation_data.action:ob.animation_data.action.name=tag+' | '+ob.name
def select(xs):
 bpy.ops.object.select_all(action='DESELECT')
 for x in xs:x.select_set(True)
def pack_glb(path,actors,anim):
 select(actors);bpy.ops.export_scene.gltf(filepath=str(path),use_selection=True,export_format='GLB',export_animations=anim,export_animation_mode='SCENE',export_force_sampling=True,export_frame_range=True,export_anim_scene_split_object=False)
 if anim:
  raw=Path(path).read_bytes()
  old=struct.unpack_from('<I',raw,12)[0]
  gltf=json.loads(raw[20:20+old]); tail=raw[20+old:]
  gltf['animations'][0]['name']=Path(path).stem
  chunk=json.dumps(gltf,separators=(',',':')).encode()
  chunk+=b' '*((-len(chunk))%4)
  Path(path).write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(chunk)+len(tail),len(chunk),b'JSON')+chunk+tail)
def descendants(o):return [o]+[j for c in o.children for j in descendants(c)]
def visual():
 s=bpy.context.scene;s.render.engine='BLENDER_WORKBENCH';s.render.resolution_x=560;s.render.resolution_y=360;s.render.resolution_percentage=100
 sh=s.display.shading;sh.light='STUDIO';sh.studio_light='paint.sl';sh.color_type='VERTEX';sh.show_shadows=True;sh.show_cavity=True;sh.cavity_type='BOTH';sh.show_object_outline=True
 sh.background_type='WORLD';s.world=bpy.data.worlds.new('Night sky');s.world.color=(.035,.064,.11)
 s.view_settings.view_transform='Standard';s.display.render_aa='5'
 ground=mat('Slate practice ring',(.06,.105,.14));rim=mat('Braided brass ring',(.27,.203,.10))
 addgeom('cyl','Practice dias',(0,0,-.073),(1.55,1.32,.12),ground)
 bpy.ops.mesh.primitive_torus_add(major_radius=1.14,minor_radius=.007,major_segments=64,minor_segments=6,location=(0,0,-.005));bpy.context.object.data.materials.append(rim)
 bpy.ops.object.camera_add(location=(1.12,-4.80,2.52));cam=bpy.context.object
 cam.rotation_euler=(v((.0,0,.70))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.31;s.camera=cam
 # Retain imported art's vertex colors. Bake flat material colors onto new props for preview.
 for o in s.objects:
  if o.type!='MESH' or o.data.color_attributes.active_color:continue
  ca=o.data.color_attributes.new(name='PreviewPaint',type='FLOAT_COLOR',domain='CORNER')
  for poly in o.data.polygons:
   material=o.data.materials[poly.material_index] if o.data.materials else None
   col=material.diffuse_color if material else (.35,.40,.47,1)
   for li in poly.loop_indices:ca.data[li].color=col
 return s
def play(i,f,label,mode,hit,end,render=False):
 a,b=setup();scene=bpy.context.scene;scene.render.fps=FPS;scene.frame_start=1;scene.frame_end=end
 weapon,head=make_weapon(f)
 if i in (1,6,11):pack_glb(P/'Models'/f'{f}.glb',[weapon],False)
 core={'lchop':'chop','lslam':'slam','charge':'slam','cup':'up'}.get(mode,mode)
 w,wd=WIND[core];h,hd=HIT[core];z,zd=FOLLOW[core]
 if mode.startswith('l'):h=(*h[:3],h[3]+.19,*h[4:]);z=(*z[:3],z[3]+.19,*z[4:])
 if core!='slam':h=(*h[:3],h[3]+.15,*h[4:]);z=(*z[:3],z[3]+.10,*z[4:])
 if f=='Hammer' or core=='slam':
  w=(*w[:6],-131);h=(*h[:6],-71);z=(*z[:6],-59)
 rest=(.23,0,.97)
 frames=[(1,REST,rest),(max(5,hit-(9 if mode in ('charge','cup') else 5)),w,wd)]
 if mode in ('charge','cup'):frames.append((hit-5,(*w[:2],w[2]-.018,*w[3:]),wd))
 frames += [(hit,h,hd),(hit+(3 if f=='Mace' else 4),z,zd),(end,REST,rest)]
 for fr,po,d in frames:pose(a,po,fr)
 for fr,po in [(1,TGTREST),(hit-1,TGTREST),(hit+2,(-14,-14,-.04,.10,-23,-46,-50)),(hit+5,(-24,-22,-.052,.18,-28,-57,-54)),(end,TGTREST)]:
  pose(b,(*po[:3],po[3]-(.18 if core!='slam' else 0),*po[4:]),fr,True)
 baked_slopes()
 weapon.rotation_mode='QUATERNION';last=None
 for fr in range(1,end+1):
  scene.frame_set(fr)
  for j in range(len(frames)-1):
   f0,_,d0=frames[j];f1,_,d1=frames[j+1]
   if f0<=fr<=f1:
    t=(fr-f0)/(f1-f0);t=t*t*(3-2*t)
    q0=v(d0).to_track_quat('Z','Y');q1=v(d1).to_track_quat('Z','Y');q=q0.slerp(q1,t);break
  hand=a.matrix_world @ a.pose.bones['handR'].head
  axis=q @ v((0,0,1))
  floor=.145 if f=='Hammer' else .105
  if hand.z+head*axis.z<floor:
   plane=v((axis.x,axis.y,0));plane.normalize()
   vv=max(-.96,min(.96,(floor-hand.z)/head));axis=plane*math.sqrt(1-vv*vv)+v((0,0,vv));q=axis.to_track_quat('Z','Y')
  weapon.location=hand;weapon.rotation_quaternion=q
  if last is not None and last.dot(q)<0:weapon.rotation_quaternion.negate()
  last=weapon.rotation_quaternion.copy()
  key(weapon,fr,'location','rotation_quaternion')
 # Paint a tight series of streaks directly off the animated prop between the launch and contact.
 scene.frame_set(hit);tip=weapon.matrix_world @ v((0,0,head))
 fx=mat(f+' spark',COL[f]);white=mat('Impact core',tuple(min(1,.48+c*.72) for c in COL[f]));effects=[]
 for k in range(5):
  fr=max(1,hit-5+k);scene.frame_set(fr)
  src=weapon.matrix_world @ v((0,0,head));scene.frame_set(fr+1)
  dst=weapon.matrix_world @ v((0,0,head));ray=dst-src
  if ray.length<.005:continue
  o=addgeom('gem','Tail %02d'%k,(src+dst)*.5,(1,1,1),fx);o.rotation_mode='QUATERNION';o.rotation_quaternion=ray.to_track_quat('Z','Y')
  for jf,sc in [(1,.0001),(max(2,fr),.0001),(fr+1,1),(min(end,fr+5),.0001)]:
   o.scale=(.027*sc,.016*sc,(ray.length*.70+.025)*sc);key(o,jf,'scale')
  effects.append(o)
 if core=='slam':tip.z=.035
 for k in range(9):
  ang=k*math.tau/9; speed=(.13+.035*(k%3))*(1.35 if mode in ('charge','cup') else 1)
  o=addgeom('gem','Impact mote %02d'%k,tip,(1,1,1),white if k%3==0 else fx)
  for fr,scale,offset in [(1,.0001,0),(hit-1,.0001,0),(hit+1,1,.25),(hit+7,.0001,1)]:
   o.location=tip+v((math.cos(ang)*speed,math.sin(ang)*speed,.08+.045*(k%3)))*offset
   o.scale=(.033*scale,.021*scale,.072*scale);o.rotation_euler=(.4,k*.38,ang);key(o,fr,'location','scale')
  effects.append(o)
 if core=='slam':
  bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.034,major_segments=28,minor_segments=4,location=tip)
  o=bpy.context.object;o.name='Ground accent';o.data.materials.append(fx)
  rr=RAD.get(mode,.49)
  for fr,sc in [(1,.0001),(hit-1,.0001),(hit+1,.20),(hit+5,rr),(hit+10,.0001)]:
   o.scale=(sc,sc,sc*.40);key(o,fr,'scale')
  effects.append(o)
 baked_slopes()
 scene.frame_set(1)
 tag=f'{i:02d}-{f}-{label.replace(" ","-")}'
 actors=descendants(a)+descendants(b)+[weapon]+effects
 # Save compact portable animation data (no duplicate actor meshes) beside the self-contained GLBs.
 motion={}
 for ob in actors:
  an=ob.animation_data.action if ob.animation_data else None
  if not an:continue
  motion[ob.name]={'basis':{'location':list(ob.location),'scale':list(ob.scale),'rotation_quaternion':list(ob.rotation_quaternion) if ob.rotation_mode=='QUATERNION' else None,'rotation_euler':list(ob.rotation_euler) if ob.rotation_mode!='QUATERNION' else None},'curves':{}}
  for fc in an.fcurves:
   motion[ob.name]['curves'][f'{fc.data_path}:{fc.array_index}']=[[int(k.co.x),round(k.co.y,5)] for k in fc.keyframe_points]
 (P/'Motion').mkdir(exist_ok=True)
 (P/'Motion'/f'{tag}.json').write_text(json.dumps({'name':tag,'fps':FPS,'contact':hit,'last':end,'motions':motion},separators=(',',':')))
 pack_glb(P/'Clips'/f'{tag}.glb',actors,True)
 if render:
  s=visual()
  s.render.image_settings.file_format='PNG'
  s.render.filepath=str(P.parent/'frames'/f'{i:02d}'/'img')
  s.frame_step=2
  bpy.context.preferences.filepaths.save_version=0
  if i in (3,8,12):bpy.ops.wm.save_as_mainfile(filepath=str(P.parent/'work'/f'{tag}.blend'),compress=True)
  bpy.ops.render.render(animation=True)
def main():
 for path in [P/'Clips',P/'Models',P/'Motion',P.parent/'work',P.parent/'frames']:path.mkdir(parents=True,exist_ok=True)
 ids=[int(x) for x in os.environ.get('WAYFARER_CLIPS','').split(',') if x]
 render_ids=[int(x) for x in os.environ.get('WAYFARER_RENDER','').split(',') if x]
 for i,(f,n,m,h,e) in enumerate(MOVES,1):
  if not ids or i in ids:play(i,f,n,m,h,e,i in render_ids)
 with (P/'Timing.csv').open('w') as out:
  w=csv.writer(out);w.writerow(['clip','family','move','fps','start_frame','impact_frame','end_frame','impact_seconds'])
  for i,(f,n,m,h,e) in enumerate(MOVES,1):w.writerow([i,f,n,FPS,1,h,e,f'{(h-1)/FPS:.3f}'])
if __name__=='__main__':main()
