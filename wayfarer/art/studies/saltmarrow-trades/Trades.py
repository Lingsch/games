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
# Each set uses the corresponding building's local frame.
iron=mat('Blued iron','334051',.32,.55);coal=mat('Coal','231e29');silver=mat('Pewter','93aabb',.32,.53);brick=mat('Firebrick','ab4731');fire=mat('Heated ceramic','ff5016',.35,0,0,4);salt=mat('Rock salt','ecffff');sack=mat('Hessian','ce9658');cyan=mat('Glacier','82dadd');plum=mat('Merchant purple','703658')
stone=[mat('Granite '+h,h) for h in ['756879','978182','564c5f','8b7880']]
def done(label,w=0):
 o=flush(title+' • '+label,0 if lite else w);batch.append(o)
def disk(x,y,z,r,d,m):
 tube([(x,y+d/2,z),(x,y-d/2,z)],r,m,10 if lite else 20)
def wheel(x,y,z,r,hub=False):
 n=12 if lite else 28
 for size,width,m in [(r,.046,iron),(r-.046,.043,pine)]:
  if not lite or size==r:tube([(x+size*sin(t*2*pi/n),y,z+size*cos(t*2*pi/n)) for t in range(n+1)],width,m,6)
 for j in range(4):
  a=j*pi/4;dx=r*sin(a);dz=r*cos(a)
  tube([(x-dx,y,z-dz),(x+dx,y,z+dz)],.029 if hub else .023,oak,5)
 disk(x,y,z,.114,.2,gold)
 disk(x,y-.113,z,.052,.042,iron)
def barrel(x,y,z,r,h):
 tube([(x,y,z+t*h) for t in (0,.12,.5,.88,1)],[r*.86,r*.94,r,r*.94,r*.86],pine,10 if lite else 16)
 for t in ([.11,.89] if lite else [.11,.38,.62,.89]):
  post(x,y,z+t*h-.034,.068,r*(.96 if t<.2 or t>.8 else 1.014),iron,12)
 if not lite:
  for j in range(14):
   a=j*2*pi/14
   tube([(x+r*k*sin(a),y+r*k*cos(a),z+t*h) for k,t in [(.86,0),(1,.5),(.86,1)]],.008,oak,4)
def crate(x,y,z,w,m):
 box(x,y,z+w*.5,w*.96,w*.94,w*.96,pine)
 for s in [-1,1]:
  for t in [-1,1]:
   box(x+s*.45*w,y+t*.45*w,z+.5*w,.11*w,.11*w,w,oak)
   box(x,y+s*.48*w,z+(.5+t*.44)*w,w,.08*w,.12*w,m)
 tube([(x-.4*w,y-.52*w,z+.1*w),(x+.4*w,y-.52*w,z+.9*w)],.063*w,oak,4)
 if not lite:
  for t in range(1,5):box(x,y-.475*w,z+t*.194*w,.81*w,.014,.012,oak)
  for t in [-1,1]:
   for s in [-1,1]:disk(x+s*.423*w,y-.535*w,z+w*(.5+t*.44),.028,.03,gold)
def ship():
 # Strakes follow the curved keel and rise at both stems.
 def pt(t,s,h):
  return (3.44+t*1.95,s*(.052+.61*(1-t*t))*(.42+h*.58),.41+.58*t*t+.72*h)
 n=8 if lite else 18
 for s in [-1,1]:
  for k in range(5):
   for j in range(n):
    a=2*j/n-1;c=a+2/n
    pts=[pt(a,s,k/5),pt(c,s,k/5),pt(c,s,(k+1)/5),pt(a,s,(k+1)/5)]
    add(pts,[(0,1,2,3) if s<0 else (3,2,1,0)],[blue,teal,teal,white,red][k])
  for h in ([1] if lite else [0,.4,.8,1]):
   tube([pt(2*j/n-1,s,h) for j in range(n+1)],.045 if h==1 else .017,gold if h==.8 else oak,6)
 box(3.44,0,.43,3.1,.39,.07,oak)
 done('Painted clinker hull')
 for t in [-.76,-.45,0,.45,.76]:
  tube([pt(t,-1,1),pt(t,-1,.08),pt(t,1,.08),pt(t,1,1)],.046,pine,5)
  if abs(t)<.7:box(3.44+t*1.95,0,1+.52*t*t,.23,1.16*(1-t*t),.073,pine)
 for t in (-1,1):
  x=3.44+t*1.03
  box(x,0,.14,.29,1.76,.26,oak)
  for j in [-1,1]:tube([(x,j*.75,.2),(x,j*.24,.74)],.106,pine,4)
 done('Steam bent ribs and launch cradle',.013)
 for i in range(5):
  box(-3.28,.25*i-.47,.14,3.23,.24,.22,pine)
 for j in range(3):
  for i in range(3-j):box(-3.57+j*.11,i*.27-.29+j*.12,.342+.186*j,2.55-j*.31,.249,.17,oak if j==1 else pine)
 for x in [-4.33,-2.88]:box(x,0,.62,.069,.86,.54,blue)
 done('Seasoned planks',.012)
 for x in [-5.02,-1.71]:
  post(x,.51,0,2.94,.077,oak);post(x,.51,2.9,.12,.107,gold)
 tube([(-5.22,.51,2.76),(-1.52,.51,2.76)],.074,pine)
 for i in range(9):
  x=-4.93+.39*i
  add([(x,.51,2.74),(x+.39,.51,2.74),(x+.39,.42,2.5),(x+.195,.35,2.29),(x,.42,2.5)],[(0,4,3,2,1)],(red,white,blue)[i%3])
 done('Signal flags')
 wheel(-3.38,.33,1.741,.596,True)
 post(-3.38,.45,.74,1,.059,oak)
 if not lite:
  for j in range(8):
   a=j*pi/4;tube([(-3.38+sin(a)*r,.33,1.741+cos(a)*r) for r in [.58,.74,.79]],[.024,.05,.02],gold)
 done('Helm display')
 for x in [-5,-1.65]:
  post(x,-.72,0,.61,.123,blue);post(x,-.72,.55,.078,.16,gold)
  for k in range(2 if lite else 4):ring(x,-.72,.18+.067*k,.18,.037,rope,12)
 tube([(-5+3.35*j/16,-.72,.45-.235*sin(pi*j/16)) for j in range(17)],.029,rope,6)
 done('Mooring line')
def company():
 for i in range(7):box(3.25,.171*i-.511,.82,3.12,.164,.135,pine)
 for x in (2.23,4.27):
  tube([(x,-.91,.469),(x,.91,.469)],.084,iron)
  box(x,0,.656,.202,1.23,.247,oak)
 for y in [-.565,.565]:
  box(3.25,y,.963,3.2,.088,.177,blue)
  for x in (1.76,2.76,3.76,4.76):box(x,y,1.082,.108,.128,.554,iron)
 done('Freight wagon',.012)
 for x in (2.23,4.27):
  for y in [-.764,.764]:wheel(x,y,.47,.425)
 done('Brass wheel hubs')
 for x in [2.17,3.04,3.91]:crate(x,0,.89,.798,iron)
 crate(2.55,0,1.688,.699,teal)
 done('Braced shipping cases',.008)
 for j in range(3):
  for i in range(4-j):
   box(3.742+(i-1.5+j*.5)*.236,0,1.76+j*.149,.219,.627,.14,silver if j==2 else iron)
 for x in [3.34,4.12]:disk(x,-.425,1.27,.124,.066,red);disk(x,-.47,1.27,.059,.04,gold)
 done('Sealed metal consignment',.02)
 box(-3.32,0,.124,3.25,1.52,.238,oak)
 for x in [-4.61,-2.03]:
  box(x,.28,1.67,.227,.23,3.12,blue)
  for z in [.34,2.59,3.07]:box(x,.28,z,.255,.263,.118,gold)
  tube([(x,.25,2.26),(x+(.731 if x<-3 else -.731),.26,3.07)],.089,oak,4)
 box(-3.32,.28,3.13,3.35,.3,.224,iron)
 disk(-3.32,.13,2.975,.25,.316,oak);disk(-3.32,-.045,2.975,.159,.041,gold)
 for s in [-1,1]:
  tube([(-3.32+.156*s,.03,2.975),(-3.32+.156*s,.03,2.33),(-3.32+.43*s,.03,1.73)],.028,rope)
 crate(-3.32,.03,.928,.871,blue)
 for x in [-3.6,-3.04]:box(x,.027,1.365,.064,.962,.909,iron)
 done('Gantry and sling',.014)
 for x in [-4.398,-2.217]:barrel(x,-.184,.246,.345,.796)
 done('Iron bound casks')
def cellar():
 for x in [1.82,4.94]:
  box(x,.36,1.43,.124,.13,2.86,oak)
  box(x,.36,2.872,.171,.171,.121,gold)
  tube([(x,.34,2.01),(x,-.72,2.45)],.044,oak,6)
 for j in range(6):box(3.38,-.078,.15+j*.139,3.24,1.04,.132,pine if j%2 else oak)
 box(3.38,-.086,.972,3.42,1.183,.127,teal)
 for x in [1.88,3.38,4.88]:box(x,-.609,.51,.121,.089,.866,blue)
 done('Salt merchant stall',.014)
 for i in range(13):
  x=1.56+.28*i;m=[white,teal,blue,teal][i%4]
  a=[(.64,2.852),(.15,2.561),(-.33,2.46),(-.85,2.442),(-.851,2.268)]
  add([(xx,y,z) for y,z in a for xx in [x,x+.28]]+[(x+.14,-.877,2.157)],[(j,j+2,j+3,j+1) for j in [0,2,4,6]]+[(8,10,9)],m)
 tube([(1.54,-.83,2.435),(5.22,-.83,2.435)],.032,oak)
 done('Scalloped canvas')
 for k in range(3):
  x=2.29+k*1.08
  box(x,-.11,1.1,1.04,.9,.14,oak)
  for s in [-1,1]:box(x,-.11+s*.428,1.203,1.04,.054,.194,pine);box(x+s*.487,-.11,1.2,.063,.859,.18,oak)
  if not lite:box(x,-.579,1.205,.33,.043,.125,gold)
  for i in range(3 if lite else 6):
   for j in range(3 if lite else 5):
    xx=x+i*.146-(.15 if lite else .36);yy=-.1+(j-(1 if lite else 2))*.144
    h=u(.21,.34)+.168-.38*abs(xx-x)
    tube([(xx,yy,1.162),(xx,yy,1.19+h*.7),(xx+u(-.06,.06),yy,1.19+h)],[.154 if lite else .103,.112 if lite else .078,.007],pick([[salt,white],[cyan,salt],[rope,white]][k]),5)
 done('Three grades of sea salt')
 for i in range(5):
  x=-4.786+(i%3)*.71+(i//3)*.262;y=.284-(i//3)*.727;h=[.81,1.101,.92,.67,.795][i]
  tube([(x,y,h*t) for t in [0,.12,.45,.71,.87,.98]],[.27,.328,.36,.299,.105,.21],sack if i%2==0 else white,9 if lite else 16)
  post(x,y,.848*h,.064,.151,red)
  if not lite:
   for t in [.31,.39]:ring(x,y,t*h,.358,.016,teal,14)
 done('Tied hessian sacks')
 box(-2.1,0,.427,1.15,.894,.854,oak)
 box(-2.1,0,.887,1.241,.954,.098,pine)
 post(-2.1,0,.934,.109,.208,gold)
 post(-2.1,0,1.038,.997,.047,blue)
 disk(-2.1,-.03,1.904,.111,.118,gold)
 tube([(-2.683,0,1.866),(-1.517,0,1.942)],.036,gold)
 for j in [-1,1]:
  x=-2.1+.507*j
  for t in range(3):
   a=t*2*pi/3
   tube([(x,0,1.904+.036*j),(x+.241*cos(a),.24*sin(a),1.39+.036*j)],.012,iron,5)
  tube([(x,0,1.264+.036*j),(x,0,1.398+.036*j)],[.1,.256],gold,8 if lite else 16)
  if j==1:post(x,0,1.43,.111,.12,iron)
  else:tube([(x,0,1.36),(x,0,1.49)],[.201,.02],salt)
 done('Brass balance and weights',.012)
 for i in range(3):
  x=-4.8+.83*i;y=-1.072
  box(x,y,.107,.774,.464,.188,blue);box(x,y,.21,.73,.418,.025,cyan)
  for j in range(3 if lite else 8):
   a=u(-.269,.269);c=u(-.141,.141)
   tube([(x+a,y+c,.214),(x+a,y+c,.288),(x+a+.035,y+c,.364)],[.094,.071,.001],salt,5)
 done('Evaporation trays',.012)
def forge():
 x=2.97
 box(x,0,.208,2.208,1.73,.408,stone[2])
 box(x,.59,1.539,1.89,.55,2.26,coal)
 for j in range(5):
  for s in [-1,1]:
   box(x+s*.79,-.155,.536+j*.261,.415,1.195,.246,stone[(j+int(s))%4])
 for i in range(13):
  a=i*pi/13+.009;c=(i+1)*pi/13-.009
  pts=[(x+r*cos(t),y,1.709+r*sin(t)) for y in [-.811,.44] for t,r in [(a,.57),(a,1.016),(c,1.016),(c,.57)]]
  add(pts,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],brick if i!=6 else gold)
 box(x,0,.808,1.17,1.042,.811,coal)
 box(x,-.33,1.232,1.41,1.447,.108,iron)
 done('Arched firebrick hearth',.019)
 for j in range(6):
  box(x,.31,2.81+j*.23,.897,.74,.224,brick if j%2 else oak)
  if not lite:box(x-.213*(-1)**j,-.066,2.81+j*.23,.023,.024,.22,coal)
 for z in (2.71,3.73,4.128):box(x,.31,z,1.064,.871,.118,iron)
 box(x,.31,4.223,1.154,.954,.085,stone[0])
 done('Banded chimney',.015)
 for j in range(4 if lite else 7):
  xx=x-.43+j*(.281 if lite else .142)
  for i in range(3):
   y=-.515+.267*i;h=u(.14,.59)
   tube([(xx,y,1.29),(xx+.055,y,1.38),(xx-.02,y,1.406+h*.63),(xx+.085,y,1.394+h)],[.089,.125,.068,.001],fire if (i+j)%3 else light,6)
 for i in range(6):
  box(x-.5+i*.2,-.76,1.372,.054,.078,.283,iron)
 box(x,-.76,1.495,1.196,.064,.058,iron)
 done('Fire and grate')
 barrel(-2.19,-.218,0,.457,.704)
 box(-2.19,-.218,.803,.809,.439,.167,iron)
 box(-2.19,-.218,.979,.475,.36,.192,iron)
 box(-2.19,-.218,1.162,.977,.454,.203,iron)
 box(-2.19,-.218,1.279,.995,.458,.045,silver)
 tube([(-1.714,-.218,1.178),(-1.27,-.218,1.243)],[.119,.022],silver,10)
 done('Anvil and oak block',.019)
 for xx in [-3.76,-1.61]:box(xx,.627,1.203,.118,.131,2.399,oak)
 for i in range(3):box(-2.688,.627,1.581+.291*i,2.39,.126,.274,pine)
 for i in range(4):
  xx=-3.48+i*.532
  disk(xx,.462,2.058,.054,.202,gold)
  n=8 if lite else 18
  tube([(xx+.168*sin(a),.417,1.857-.219*cos(a)) for a in [-2.48+4.96*t/n for t in range(n+1)]],.042,iron,6)
  if not lite:
   for side in [-1,1]:disk(xx+.161*side,.367,1.876,.023,.015,gold)
 done('Farrier display',.014)
 barrel(-3.397,-.301,0,.477,.871)
 post(-3.397,-.301,.875,.016,.409,teal,16)
 for i in range(3):
  for k in range(3-i):
   xx=4.395+.246*(k+i*.5);z=.134+i*.211
   tube([(xx,-.955,z),(xx,.43,z)],.122,oak,9)
   disk(xx,-.956,z,.098,.017,rope)
 done('Water vat and firewood')
def produce(title_,key,func,Y,Z,camera,target,actor):
 global title,batch,lite
 title=title_;root=D.objects[key];matrix=root.matrix_world.copy()
 for lite in [False,True]:
  batch=[];func();assert len(batch)==6
  b.ops.object.select_all(action='DESELECT')
  for o in batch:o.location=(0,Y,Z);o.select_set(True)
  fname=title+('-Distance' if lite else '-Close')
  b.ops.export_scene.gltf(filepath=os.path.abspath(fname+'.glb'),use_selection=True,export_apply=True,export_animations=False,export_materials='EXPORT')
  if lite:
   for o in batch:D.objects.remove(o,do_unlink=True)
  else:
   for o in batch:o.parent=root
 S.camera=cam=D.objects['Street'];cam.location=matrix@V(camera);cam.rotation_euler=(matrix@V(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=36
 rig.location=matrix@V(actor);rig.rotation_euler.z=root.rotation_euler.z+(.42 if camera[0]>0 else -.42)
 S.render.filepath=os.path.abspath(title+'.png')
 b.ops.render.render(write_still=True)
S.render.use_persistent_data=True;S.cycles.use_denoising=False;S.cycles.samples=9;S.cycles.max_bounces=2;S.cycles.diffuse_bounces=1;S.render.use_compositing=False;S.render.resolution_x=1100;S.render.resolution_y=638
S.render.resolution_percentage=100
produce('Shipwrights','swrights',ship,-6.95,.08,(3.95,-17.66,3.82),(.47,-6.08,1.86),(.45,-8.33,.095))
produce('Iron-Company','scompany',company,-7.02,.088,(-3.47,-17.61,3.7),(-.1,-6.23,1.85),(.2,-8.04,.099))
produce('Salt-Cellar','ssaltcellar',cellar,-7.39,.113,(-2.46,-18.01,3.514),(.04,-6.83,1.825),(.263,-8.388,.119))
flame=D.lights.new('Hearth glow','POINT');flame.color=(1,.205,.025);flame.energy=125;flame.shadow_soft_size=.507
lamp=D.objects.new('Hearth glow',flame);C.objects.link(lamp);lamp.location=D.objects['sforge'].matrix_world@V((2.98,-6.345,1.774))
produce('Anchor-Forge','sforge',forge,-5.54,.112,(2.557,-15.45,3.241),(.31,-5.48,1.99),(-.481,-7.309,.119))
