import bpy as b,math,random,os,sys
from mathutils import Vector as V
from math import pi,sin,cos
D=b.data;S=b.context.scene;C=S.collection;rig=None;random.seed(77);u=random.uniform;pick=random.choice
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
# Original Saltmarrow atelier. Coordinates here are metres in the local building frame.
jade=mat('Sea glass','39c3ae',.24,.12);lapis=mat('Ocean blue','145693',.27,.14);cream=mat('Limestone','e6caa6');chalk=mat('Whitewash','fff1cf');coral=mat('Coral pink','f57368');rose=mat('Damask rose','d41e54');violet=mat('Lavender','9975d4');sun=mat('Marigold','ffb325');leaf=mat('Evergreen','166447');sage=mat('Sage','6aa353');moss=mat('Lime leaf','91b746');berry=mat('Currant','92173a');pot=mat('Earth','bd502c');foil=mat('Antique gilt','e0923d',.25,.59);slate=mat('Lead','263951',.45,.15);aqua=mat('Font water','41cad6',.19,.24)
def vsl(x,y,z,layers,m,n=16):
 tube([(x,y,z+dz) for dz,r in layers],[r for dz,r in layers],m,min(8,n) if lite else n)
def oval(x,y,z,w,d,h,m,n=10):
 # Lathe with an elliptical cross section, capped above and below.
 n=6 if lite else n;steps=4 if lite else 7;vs=[];fs=[]
 for i in range(steps+1):
  t=-1.54+3.08*i/steps
  for j in range(n):
   a=j*pi*2/n;vs.append((x+w*cos(a)*cos(t),y+d*sin(a)*cos(t),z+h*sin(t)))
 for i in range(steps):
  for j in range(n):
   k=i*n+j;v=i*n+(j+1)%n;fs.append((k,v,v+n,k+n))
 add(vs,fs+[tuple(reversed(range(n))),tuple(range(n*steps,n*(steps+1)))],m)
def arc(x,y,z,r,a,c,d,m,n=24):
 n=n//2 if lite else n
 tube([(x+r*cos(a+(c-a)*i/n),y,z+r*sin(a+(c-a)*i/n)) for i in range(n+1)],d,m,4 if lite else 7)
def lance(x,y,z,dx,dy,dz,w,m):
 # A shallow centre rib catches the sun even when the side faces are in shadow.
 a=math.atan2(dy,dx);p=V((x,y,z));d=V((dx,dy,dz));v=V((-sin(a),cos(a),0))*w
 mid=p+d*.53+V((0,0,w*.55))
 add([p,mid-v,mid+V((0,0,w*.54)),mid+v,p+d],[(0,2,3),(0,1,2),(1,4,2),(2,4,3)],m)
def spray(x,y,z,r,h,m,count=9):
 for i in range(count if not lite else max(4,count//2)):
  a=i*2.4;w=r*(.46+.54*(i%4)/3)
  lance(x,y,z,w*cos(a),w*sin(a),h*(1.09-.73*(i%4)/3),r*.22,m[i%len(m)])
def bloom(x,y,z,r,m):
 # Petals arranged in a forward-facing, slightly upward-turned calyx.
 n=5 if lite else 8
 for i in range(n):
  a=i*2*pi/n
  add([(x,y,z),(x+r*.66*cos(a-.58),y+r*.05,z+r*.66*sin(a-.58)),(x+r*cos(a-.15),y-r*.3,z+r*sin(a-.15)),(x+r*cos(a+.26),y-r*.28,z+r*sin(a+.26)),(x+r*.61*cos(a+.66),y+r*.055,z+r*.61*sin(a+.66))],[(0,1,2,3,4)],m)
 disk(x,y-r*.23,z,.31*r,.44*r,sun)
def urn(x,y,z,r,h,m):
 vsl(x,y,z,[(0,r*.62),(h*.11,r*.73),(h*.15,r*.59),(h*.56,r),(h*.84,r*.89),(h*.91,r),(h,r)],m)
 post(x,y,z+h*.83,h*.053,r*.94,gold if m==blue else cream,10 if lite else 16)
 post(x,y,z+h,.018,r*.91,oak,10)
def garden(x,y,z,r,h,m,color):
 urn(x,y,z,r,h,m)
 spray(x,y,z+h,r*1.38,.39,[leaf,sage,moss],16)
 for i in range(3 if lite else 6):
  a=i*2.4;xx=x+cos(a)*r*.95;yy=y+sin(a)*r*.85;zz=z+h+.234+.095*cos(a*2)
  tube([(x,y,z+h),(xx,yy,zz)],.012,leaf,4)
  bloom(xx,yy,zz,.094,color[i%len(color)])
amber=mat('Cider glass','c24f12',.22,.16)
night=mat('Dusk indigo','23244c');wheat=mat('Bread crust','dd882c',.76,0,16)
milk=mat('Glazed cream','fff0cf',.26);wine=mat('Ox blood','861130');walnut=mat('Walnut','492332',.58,0,4)
elm=mat('Ash wood','bf7247',.53,0,7);spruce=mat('Spruce green','134438')
pear=mat('Pear green','adc94c');peach=mat('Apricot','ff8944');quince=mat('Mellow yellow','f3c447');frog=mat('Verdigris','279880')
ink=mat('Ink','161423');paper=mat('Laid paper','ebd8ac',.81,0,12);linen=mat('Flax','c2ac89',.79,0,9)
redwax=mat('Guild wax','bb2039',.26,.15)
tile=[mat('Kiln '+v,v,.76,0,6) for v in ['baa181','cbb597','dcc5a4','ceac84','c9ad91']]
def rail(x,y,z,x1,y1,z1,r,m,n=8):
 tube([(x,y,z),(x1,y1,z1)],r,m,5 if lite else n)
def lantern(x,y,z,r=.15):
 vsl(x,y,z,[(0,r*.46),(.045,r*1.16),(.09,r),(.39,r),(.435,r*1.27),(.54,r*.33),(.65,.018)],iron,8)
 vsl(x,y,z+.083,[(0,r*1.034),(.31,r*1.034)],light,8)
 for t in range(4):
  a=pi/4+t*pi*.5;post(x+cos(a)*r,y+sin(a)*r,z+.08,.32,.019,iron,5)
 if not lite:arc(x,y,z+.63,.074,0,pi,.016,foil,10)
def pitcher(x,y,z,r,m):
 vsl(x,y,z,[(0,r*.7),(.09,r*.87),(.22,r),(.36,r*.57),(.43,r*.49),(.465,r*.63)],m,12)
 arc(x+r*.8,y,z+.277,r*.56,-pi/2,pi/2,.024,m,10)
def book(x,y,z,w,m):
 box(x,y,z,w,.367,.105,paper)
 for i in [-1,1]:box(x,y,z+i*.059,w+.027,.387,.022,m)
 box(x,y-.18,z,w+.022,.055,.143,m)
 if not lite:
  for i in [-1,1]:box(x+i*w*.356,y-.211,z,.034,.014,.119,foil)
def cat(x,y,z,s,m):
 oval(x,y,z+.16*s,.348*s,.193*s,.173*s,m)
 oval(x+.16*s,y-.042*s,z+.317*s,.203*s,.172*s,.185*s,m)
 for k in [-1,1]:
  tube([(x+s*(.16+k*.116),y-.06*s,z+.42*s),(x+s*(.16+k*.15),y-.052*s,z+.577*s)],[.086*s,.004],m,5)
  oval(x+s*(.16+k*.081),y-.195*s,z+.32*s,.032*s,.021*s,.04*s,quince,7)
  if not lite:disk(x+s*(.16+k*.081),y-.214*s,z+.316*s,.014*s,.009,ink)
  oval(x+s*(.13+k*.106),y-.133*s,z+.048*s,.08*s,.09*s,.051*s,milk,6)
 disk(x+.16*s,y-.215*s,z+.266*s,.024*s,.027,coral)
 tube([(x+s*a,y+s*b,z+s*c) for a,b,c in [(-.23,0,.15),(-.39,-.06,.19),(-.51,0,.3),(-.45,.05,.52),(-.53,.04,.58)]],[.066*s,.059*s,.05*s,.046*s,.033*s],m,7)
