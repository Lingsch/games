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
def bench(x,y,z,w,m=oak):
 for s in [-1,1]:
  a=x+s*(w/2-.13)
  for j in [-1,1]:box(a,y+j*.193,z+.227,.09,.1,.454,oak)
  box(a,y+.19,z+.706,.087,.09,.609,m)
  box(a,y,z+.635,.081,.55,.073,m)
  box(a,y-.201,z+.529,.076,.075,.251,m)
 for j in range(3):box(x,y+(j-1)*.16,z+.471,w,.152,.076,pine)
 for j in range(2):box(x,y+.188,z+.773+.16*j,w,.081,.143,m)
def hanging(x,y,z,s=1):
 vsl(x,y,z,[(0,.051*s),(.09*s,.17*s),(.125*s,.164*s)],blue,8)
 vsl(x,y,z,[(.116*s,.142*s),(.456*s,.161*s)],light,8)
 vsl(x,y,z,[(.456*s,.21*s),(.593*s,.064*s),(.644*s,.074*s)],foil,8)
 if not lite:
  for i in range(6):post(x+.157*s*cos(i*pi/3),y+.157*s*sin(i*pi/3),z+.12*s,.35*s,.013*s,blue,6)
def paving(w,d,mix):
 # Jointed stone apron. Top is just above the surrounding terrain.
 n=round(w/.56);r=round(d/.39)
 for i in range(r):
  for j in range(n):
   box(-w/2+w*(j+.5)/n,-d/2+d*(i+.5)/r,-.017,w/n-.012,d/r-.011,.057,mix[(i*13+j*17)%len(mix)])
def chapel():
 paving(10,1.96,[cream,cream,chalk,cream])
 for s in (-1,1):
  for j in range(7):
   x=s*(1.42+j*.53)
   box(x,-.761,.019,.299,.299,.029,blue,pi/4)
   if not lite:box(x,-.761,.038,.131,.131,.019,gold,pi/4)
 done('Diamond processional border',.006)
 for s in [-1,1]:
  x=4.31*s
  box(x,0,.158,.88,.74,.322,cream)
  box(x,0,.339,.749,.642,.105,blue)
  for dx in [-.27,.27]:
   post(x+dx,0,.37,2.242,.088,cream,8)
   for z in [.45,2.399]:post(x+dx,0,z,.1,.114,foil,8)
  box(x,0,2.621,.929,.549,.191,blue)
  vsl(x,0,2.7,[(0,.57),(.351,.155),(.39,.156)],teal,8)
  oval(x,0,3.141,.09,.09,.112,gold)
 done('Twin tide shrines',.014)
 for s in (-1,1):
  x=s*4.31
  post(x,0,2.021,.62,.017,iron)
  vsl(x,0,1.631,[(0,.218),(.068,.224),(.184,.143),(.361,.113),(.415,.071)],gold)
  oval(x,0,1.601,.054,.054,.068,iron)
  if not lite:ring(x,0,1.72,.181,.018,foil,14)
  hanging(x,0,.393,1.23)
 done('Harbour bells and votives')
 for s in [-1,1]:
  x=s*2.812
  vsl(x,0,.016,[(0,.53),(.147,.539),(.245,.379),(.31,.389),(.442,.214),(.86,.189),(.994,.363),(1.06,.378),(1.209,.562),(1.31,.566)],cream)
  for z,r in [(.235,.411),(.817,.212),(1.071,.414),(1.247,.578)]:post(x,0,z,.051,r,teal,12)
  post(x,0,1.332,.014,.51,aqua,16)
  if not lite:
   for k in range(12):
    a=2*pi*k/12;oval(x+.499*cos(a),.499*sin(a),1.361,.056,.056,.036,gold,6)
 done('Shell basins')
 for s in [-1,1]:
  x=s*2.812
  post(x,.407,1.324,1.971,.041,gold)
  disk(x,.387,2.44,.739,.12,blue)
  for i in range(12):
   a=i*pi/6;c=a+pi/6
   add([(x,.312,2.44),(x+.432*cos(a),.312,2.44+.432*sin(a)),(x+.647*cos((a+c)/2),.312,2.44+.647*sin((a+c)/2)),(x+.432*cos(c),.312,2.44+.432*sin(c))],[(0,1,2,3)],[cyan,lapis,jade][i%3])
   if not lite:tube([(x,.284,2.44),(x+.421*cos(a),.284,2.44+.421*sin(a))],.014,foil,4)
  arc(x,.299,2.44,.69,0,2*pi,.045,gold,32);disk(x,.264,2.44,.16,.095,gold)
  disk(x,.204,2.44,.09,.043,white)
 done('Twelve hour tide mosaics')
 for s in [-1,1]:
  garden(s*1.772,-.179,.021,.292,.462,blue,[white,cyan,violet])
  for k in range(3):
   x=s*(3.49+.231*k)
   post(x,-.409,.017,.393-k*.043,.074,white,8)
   oval(x,-.409,.457-k*.043,.046,.046,.093,light,6)
 done('Sea lavender and candles')
def stairrail(x,y,length,m):
 for i in range(9):
  u=x-length/2+length*i/8
  h=.754+.057*cos(i*pi/4)
  box(u,y,h*.5,.144,.084,h,m)
  add([(u-.072,y-.043,h),(u+.072,y-.043,h),(u,y-.043,h+.114),(u-.072,y+.043,h),(u+.072,y+.043,h),(u,y+.043,h+.114)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)],m)
 for z in [.222,.571]:box(x,y+.066,z,length+.18,.073,.083,oak)
def house():
 for i in range(11):
  box(0,-.863+.172*i,.086,8.424,.166,.173,oak if i%3==0 else pine)
 for s in [-1,1]:
  for j in range(2):
   box(s*3.219,-1.141-.319*j,.062 if j else .114,1.94,.332,.116,teal if j else blue)
 box(0,-1.063,.059,2.412,.317,.12,pine)
 done('Veranda planking',.008)
 for x in [-4.024,-1.351,1.351,4.024]:
  box(x,0,1.489,.147,.147,2.73,blue)
  for z in [.32,1.061,2.558,2.819]:box(x,0,z,.198,.198,.101,cream)
  for dx in [-.484,.484]:
   if abs(x+dx)<4.1:tube([(x,0,2.049),(x+dx,0,2.753)],.071,teal,4)
 for s in [-1,1]:
  box(s*2.685,0,2.79,2.863,.177,.181,blue)
  for j in range(9):
   x=s*(1.427+.311*j)
   box(x,0,2.919,.148,1.94,.12,teal)
   if not lite:box(x,-.984,2.916,.147,.06,.117,gold)
 done('Sea green pergola',.011)
 bench(-2.661,-.109,.179,1.986,teal)
 for x in [-3.243,-2.113]:
  box(x,-.106,.696,.477,.49,.107,red,.034*x)
  box(x,-.358,.693,.475,.018,.021,white,.034*x)
 done('Porch seat and linen cushions',.021)
 for j in range(6):
  a=j*2*pi/6
  tube([(2.58+.268*sin(a),-.144+.268*cos(a),.172),(2.58+.131*sin(a),-.144+.131*cos(a),.97)],.043,blue,6)
 post(2.58,-.144,.929,.089,.636,oak,16)
 vsl(2.577,-.066,1.02,[(0,.109),(.12,.172),(.233,.113),(.321,.057),(.361,.074)],teal)
 for dx in [-.354,.354]:
  vsl(2.58+dx,-.314,1.02,[(0,.068),(.127,.094),(.166,.092)],white,10)
  if not lite:arc(2.67+dx,-.314,1.116,.056,-1.73,1.73,.014,white,10)
  post(2.58+dx,-.314,1.187,.004,.081,oak,10)
 for s in [-1,1]:
  post(2.58+s*.914,-.183,.175,.482,.118,blue)
  post(2.58+s*.914,-.183,.599,.079,.279,pine)
 done('Tea service and stools',.016)
 for x in [-3.473,1.84,3.56]:
  tube([(x,-.791,2.931),(x,-.791,2.583)],.012,iron,5)
  hanging(x,-.791,2.063,.853)
 for x in [-4,4]:
  garden(x,-.577,.182,.239,.407,cream,[red,coral,sun])
 done('Oil pendants and geraniums')
 # A brass spyglass looks out across the water.
 x=-1.765;y=-.627
 for i in range(3):
  a=2*pi*i/3
  tube([(x+.337*cos(a),y+.327*sin(a),.197),(x,y,1.548)],.036,oak,5)
 for k in range(3):
  a=-.376+k*.25
  tube([(x+a,y-.45*a,1.553+a*.281),(x+a+.251,y-.45*(a+.251),1.553+(a+.251)*.281)],.069+k*.033,[gold,blue,gold][k],12)
 tube([(x+.381,y-.172,1.662),(x+.398,y-.18,1.668)],.106,aqua,12)
 done('Harbour telescope')
def quiet():
 # Both end screens shade the seating, with an open middle passage.
 for s in [-1,1]:
  x=s*2.363
  box(x,0,.068,2.13,1.878,.14,stone[1])
  for dx in [-.93,.93]:
   for dy in [-.72,.72]:
    box(x+dx,dy,1.362,.123,.121,2.54,oak)
    box(x+dx,dy,.28,.22,.22,.387,stone[1])
    box(x+dx,dy,2.449,.186,.19,.132,gold)
  for z in [2.54,2.66]:
   box(x,0,z,2.235,1.846,.122,blue if z>2.6 else pine)
  for j in range(9):
   box(x-1.081+j*.27,0,2.772,.252,2.023,.117,teal if j%2 else blue)
 done('Shaded twin alcoves',.011)
 for s in [-1,1]:
  x=s*3.293
  for i in range(7):
   box(x,-.572+i*.19,1.297,.052,.037,1.97,pine)
  for j in range(8):box(x,.012,.418+.249*j,.062,1.434,.039,oak)
  for i in range(6):
   xx=s*(1.569+.311*i);h=[.435,.571,.702,.42,.303,.475][i]
   box(xx,-.777,2.486-h/2,.309,.054,h,plum if i%2 else blue)
   box(xx,-.806,2.501-h,.311,.024,.039,foil)
 done('Cedar screens and silk valances',.004)
 bench(-2.354,.117,.14,1.621,plum)
 for i in range(4):
  box(-2.776,-.023,.68+.084*i,.373,.294,.079,[teal,brick,plum,blue][i],(-1)**i*.141)
  if not lite:box(-2.776,-.023,.681+.084*i,.365,.306,.043,cream,(-1)**i*.141)
 hanging(-1.791,.051,.639,.843)
 done('Reading bench',.012)
 # A little raked pond with a bamboo spout.
 x=2.351
 vsl(x,0,.136,[(0,.493),(.179,.58),(.368,.654),(.43,.672)],stone[2],12)
 post(x,0,.566,.025,.598,teal,16)
 for j in range(3):ring(x+.105,0,.594,.1+j*.116,.009,aqua,12 if lite else 20)
 post(2.912,.163,.147,1.22,.066,sage)
 tube([(2.988,.163,1.392),(2.434,-.032,1.109)],.071,sage,8)
 tube([(2.434,-.032,1.078),(2.427,-.032,.597)],.017,aqua,5)
 for z in [.758,1.254]:post(2.912,.163,z,.038,.073,rope)
 done('Bamboo water garden')
 for s in [-1,1]:
  for j in range(4):
   x=s*(3.656+.139*cos(j*2.78));y=-.565+j*.371;h=1.831+.46*sin(j*3.952)
   post(x,y,0,h,.044,sage)
   for k in range(2):post(x,y,h*(.41+k*.36),.041,.061,leaf,6)
   for k in range(3):
    a=k*2.41+j;lance(x,y,h-.069*k,.48*cos(a),.418*sin(a),.273,.082,moss if j%2 else leaf)
 done('Living bamboo screens')
 for s in [-1,1]:
  x=s*1.425
  garden(x,-1.025,.015,.212,.315,blue,[violet,cream])
  hanging(x+s*.332,-.416,1.669,.698)
  post(x+s*.332,-.416,2.107,.473,.015,iron)
 done('Evening blossoms and lanterns')
def roses():
 # A climbing rose trellis forms a tall opening above the entrance.
 for x in [-1.332,1.332]:
  for y in [-.479,.36]:
   box(x,y,1.182,.119,.125,2.364,white)
   box(x,y,.222,.231,.218,.436,blue)
  for i in range(7):box(x,-.051,.462+.282*i,.078,.888,.058,white)
 for y in [-.479,.36]:arc(0,y,2.32,1.333,0,pi,.079,white,32)
 for j in range(11):
  a=j*pi/10;box(1.333*cos(a),-.056,2.32+1.333*sin(a),.094,1.176,.096,white)
 done('Honeysuckle arch',.009)
 for s in [-1,1]:
  tube([(s*(1.337+.07*sin(t*1.36)),-.572,.287+.212*t) for t in range(11)],.034,leaf,5)
  for j in range(6):
   x=s*(1.318+.113*cos(j*2.9));z=.632+.318*j
   spray(x,-.55,z,.211,.263,[leaf,sage,moss],6)
   bloom(x,-.69,z+.081,.139,rose if j%2 else coral)
 for j in range(14):
  a=(j+.5)*pi/14;x=1.321*cos(a);z=2.319+1.33*sin(a)
  spray(x,-.536,z,.222,.204,[leaf,sage],6)
  bloom(x,-.628,z,.181 if j%3==0 else .126,[red,coral,rose][j%3])
 done('Climbing damask roses')
 for s in [-1,1]:
  stairrail(s*2.836,-.715,2.33,cream)
  for k in range(3):
   x=s*(1.696+1.156*k);box(x,-.726,.511,.123,.113,1.021,teal)
   oval(x,-.726,1.063,.092,.087,.091,gold,7)
 done('Painted garden fence',.008)
 for s in [-1,1]:
  for j in range(5):
   x=s*(1.897+.48*j)
   spray(x,-.4,.272,.273,.714,[sage,leaf,moss])
   for i in range(3 if not lite else 1):
    xx=x+.143*sin(i*2.176+j);z=.937+.139*sin(i*4.5+j*2.13)
    tube([(x,-.321,.198),(xx,-.398,z)],.021,leaf,4)
    bloom(xx,-.478,z,.122,[sun,rose,white][(i+j)%3])
 done('Cottage cut flowers')
 x=2.816;y=-1.289
 for dx in [-.577,.577]:wheel(x+dx,y,.321,.278)
 box(x,y+.34,.457,1.543,.726,.137,oak)
 for h in [.576,.76]:box(x,y,.248+h-.23,1.49,.07,.154,teal)
 for dx in [-.674,.674]:
  box(x+dx,y+.347,.681,.111,.746,.357,pine)
  box(x+dx,y+.602,.252,.079,.084,.483,oak)
 for i in range(4):
  xp=x-.507+i*.335
  spray(xp,y+.223,.688,.184,.4,[leaf,moss])
  bloom(xp,y+.09,1.004+.109*cos(i*2.6),.196,[coral,rose,red,white][i])
 done('Flower cart',.011)
 post(-2.049,-1.108,.006,1.214,.061,teal)
 box(-2.049,-1.108,1.314,.498,.441,.413,blue)
 box(-2.049,-1.341,1.304,.386,.032,.063,coal)
 box(-2.049,-1.344,1.273,.312,.035,.168,cream,.041)
 disk(-2.049,-1.378,1.267,.039,.033,rose)
 box(-2.049,-1.106,1.547,.597,.531,.082,red)
 garden(-2.839,-1.161,0,.306,.448,brick,[rose,white])
 done('Letter box and wax seal',.013)
def mooring(x,y,h):
 post(x,y,.001,h,.094,oak,8 if lite else 12)
 post(x,y,h-.105,.116,.108,teal,8)
 vsl(x,y,h,[(0,.123),(.09,.107),(.203,.009)],cream,8)
 for k in range(1 if lite else 3):ring(x,y,h-.288+.052*k,.118,.027,rope,10)
def reeds(x,y,r,h):
 for i in range(3 if lite else 7):
  a=i*2.4
  spray(x+sin(a)*r*.64,y+cos(a)*r*.68,.018,r*.54,h*(.54+.41*cos(i*1.763)),[sage,leaf,moss],7)
  if i%2==0:
   xx=x+cos(a)*r*.58;yy=y+sin(a)*r*.71
   tube([(x,y,.012),(xx,yy,h*.765),(xx+.06,yy,h)],.012,sage,4)
   tube([(xx,yy,h*.78),(xx+.06,yy,h+.04)],[.041,.015],rope,5)
def boardwalk(w,d):
 for j in range(2):
  box(0,(j-.5)*d*.828,.06,w-.091,.111,.13,oak)
 for i in range(round(w/.249)):
  n=round(w/.249);x=w*((i+.5)/n-.5)
  box(x,0,.118,w/n-.014,d+.038*sin(i*2.89),.087,[pine,pine,oak,pine,oak][i%5])
  if not lite:
   for s in [-1,1]:post(x,s*d*.391,.16,.009,.02,iron,6)
def floatline(x,y,z,dx,dz,n):
 def pos(t):return (x+t*dx,y,z+t*dz-.185*sin(pi*t))
 tube([pos(j/18) for j in range(19)],.019,rope,5)
 for j in range(n):
  xx,yy,zz=pos((j+.5)/n);col=[red,cream,blue,sun,teal][j%5]
  oval(xx,yy,zz,.071,.07,.086,col,7)
def netter():
 boardwalk(7.54,1.827)
 for s in (-1,1):
  mooring(s*3.705,-.853,1.105)
  reeds(s*3.852,-1.139,.431,.823)
 done('Net shed boardwalk',.007)
 for x in [-3.57,-1.242]:
  mooring(x,.175,2.576)
  tube([(x,.152,1.12),(x,-.556,.175)],.053,oak,5)
 tube([(-3.803,.183,2.315),(-1.01,.183,2.315)],.056,pine)
 floatline(-3.568,.124,2.259,2.322,0,11)
 done('Cork float line')
 # The two net diagonals follow the same sag so every knot meets its mate.
 def pt(u,v):return (-3.5+2.194*u,.125-.376*v*v,2.24-1.695*v-.204*sin(pi*u)+.065*v*cos(pi*4*u))
 n=7 if lite else 13
 for i in range(-n,n):
  a=max(0,-i);c=min(n,n-i)
  if c==a:continue
  for rev in [False,True]:
   ps=[pt((j+i)/n if not rev else 1-(j+i)/n,j/n) for j in range(a,c+1)]
   tube(ps,.011 if lite else .009,cream,4)
 tube([pt(j/n,1) for j in range(n+1)],.024,teal,5)
 for j in range(7):
  x,y,z=pt(j/6,1);oval(x,y,z-.027,.046,.051,.078,iron,6)
 done('Diamond mesh and lead line')
 for k in range(2):
  x=1.922+k*1.303
  box(x,-.172,.215,1.047,.966,.107,oak)
  for j in range(3 if lite else 6):
   y=-.605+j*(.409 if lite else .162)
   arc(x,y,.255,.503,0,pi,.026,pine,12)
  for j in range(7 if lite else 13):
   t=j*pi/(6 if lite else 12);xx=x+.497*cos(t);zz=.26+.497*sin(t)
   tube([(xx,-.625,zz),(xx,.244,zz)],.016,rope,4)
  arc(x,-.63,.426,.152,0,2*pi,.037,teal,14)
  for s in (-1,1):box(x+s*.506,-.187,.278,.041,1.017,.111,blue)
 done('Willow lobster pots',.009)
 for i in range(4):
  x=1.481+i*.551
  tube([(x,.603,.273),(x+.311,.603,1.796)],.031,oak,5)
  vsl(x+.208,.603,1.197,[(0,.058),(.188,.164),(.481,.147),(.572,.069)],red if i%2 else teal,10)
  post(x+.208,.603,1.438,.125,.162,white,10)
 for x in [1.292,3.612]:post(x,.68,.158,1.064,.049,blue,8)
 tube([(1.26,.634,1.203),(3.723,.634,1.203)],.055,pine,6)
 done('Marker buoys')
 for j in range(3):
  x=-2.644+j*.415
  ring(x,-.703,.206+j*.053,.301,.043,rope,12 if lite else 24)
 barrel(-3.48,-.467,.162,.329,.571)
 tube([(-3.663,-.528,.754),(-3.27,-.528,.754)],.031,teal)
 done('Tar bucket and spare coils')
def gale():
 # Storm shutters stand on a low stone windbreak.
 for s in [-1,1]:
  for k in range(3):
   for j in range(4):
    box(s*(1.38+j*.613+.035*(k%2)),-.384,.098+.184*k,.609,.475,.176,stone[(j*3+k)%4])
  box(s*2.326,-.377,.607,2.558,.541,.121,cream)
  reeds(s*3.355,-.816,.521,.868)
 done('Granite windbreak',.015)
 for s in [-1,1]:
  for j in range(2):
   x=s*(1.551+.764*j)
   for i in range(6):
    box(x,-.199,.767+.166*i,.683,.144,.149,teal if (i+j)%2 else blue)
   for k in [-1,1]:
    box(x+k*.316,-.281,1.171,.072,.081,1.083,cream)
    box(x,-.322,1.171+.387*k,.781,.084,.086,iron)
    if not lite:disk(x+k*.261,-.378,1.172+.387*k,.032,.032,gold)
 done('Storm shutters',.009)
 for x in [-2.993,3.052]:
  post(x,-.372,.654,1.106,.094,oak)
  post(x,-.372,1.422,.21,.114,gold)
  hanging(x,-.372,1.763,.924)
  if not lite:
   for j in range(3):ring(x,-.372,1.087+.062*j,.111,.034,rope,12)
 done('Coastal storm lights')
 x=-3.644;y=.102
 post(x,y,.03,3.366,.066,blue,10)
 for h in [.131,.738,2.491,3.129]:post(x,y,h,.109,.099,gold,10)
 oval(x,y,3.416,.108,.11,.108,foil,10)
 # Copper swallow vane with swept wings
 tube([(x-.631,y,3.617),(x+.681,y,3.617)],.037,gold,6)
 post(x,y,3.421,.606,.029,gold,8)
 add([(x+dx,y,3.622+dz) for dx,dz in [(-.662,.185),(-.316,.104),(-.161,.387),(.216,.086),(.474,.113),(.753,.006),(.254,-.027),(-.159,-.129),(-.315,-.048),(-.673,-.211),(-.526,0)]],[(0,10,8,1),(10,9,8),(1,8,7,6,3),(1,3,2),(3,6,5,4)],gold)
 done('Gilt swallow weather vane')
 # Curved, tapered ribbon sock opens toward the prevailing wind.
 tube([(x,y,3.041),(x+.228,y,2.866)],.021,rope,5)
 for i in range(7):
  t=i/7;c=(i+1)/7
  def winds(t):return (x+.224+t*1.563,y-.204*sin(t*2.12),2.939-.403*t+.115*sin(6*t))
  tube([winds(t),winds(c)],[.239-.153*t,.239-.153*c],red if i%2==0 else white,8 if lite else 12)
 done('Striped wind sock')
 barrel(3.681,.12,0,.397,.926)
 for j in range(3):
  x=1.578+j*.474
  spray(x,-.816,.019,.347,.569,[leaf,sage,moss],10)
  for i in range(3 if not lite else 1):
   a=x+.149*cos(i*2.84);z=.694+.128*sin(i+j)
   tube([(x,-.834,.027),(a,-.81,z)],.014,leaf,4)
   bloom(a,-.824,z,.133,sun if j%2==0 else white)
 done('Rain butt and dune daisies')
def salter():
 for s in [-1,1]:
  for i in range(2):
   x=s*(1.867+i*1.254)
   box(x,-.237,.136,1.193,1.283,.264,stone[1])
   box(x,-.237,.292,1.116,1.217,.048,aqua if i%2 else jade)
   for j in [-1,1]:
    box(x+j*.568,-.237,.253,.083,1.364,.254,pine)
    box(x,-.237+j*.649,.255,1.156,.081,.251,oak)
 done('Timber brine pans',.011)
 for m in range(2):
  x=1.957+1.232*m
  for j in range(8 if lite else 23):
   a=j*2.399;r=.398*math.sqrt(j/23)
   xx=x+cos(a)*r;yy=-.243+r*sin(a)
   h=.61-r+.078*cos(2.91*j)
   tube([(xx,yy,.311),(xx,yy,.311+h*.59),(xx+.055*sin(j),yy+.037,.311+h)],[.133,.082,.002],salt if j%4 else cyan,5)
 for xx in [-3.16,-1.922]:
  for j in range(2):
   ring(xx,-.305,.321,.193+j*.092,.009,white,14 if lite else 26)
 done('Blooming salt crystals')
 for i in range(4):
  x=-3.811+i*.909;post(x,.699,0,1.442,.071,blue,8)
  post(x,.699,1.29,.112,.086,gold,8)
 for y in [.59,.813]:box(-2.426,y,1.182,2.978,.056,.242,teal)
 box(-2.422,.707,1.087,2.973,.189,.061,oak)
 for x in [-3.051,-1.843]:
  tube([(x,.644,1.137),(x,.38,.683),(x,.293,.642)],.063,pine,8)
  tube([(x,.297,.651),(x,.267,.498),(x,.293,.33)],[.051,.03,.038],aqua,6)
 done('Tidal fill trough',.012)
 for i in range(2):
  x=1.498+2.063*i
  post(x,.741,.013,2.228,.061,teal,8)
  post(x,.741,2.136,.128,.092,foil,8)
 tube([(1.371,.715,2.024),(3.692,.715,2.024)],.059,oak)
 for j in range(4):
  x=1.591+j*.491
  box(x+.15,.666,1.633,.382,.063,.761,lapis if j%2 else teal)
  box(x+.15,.629,1.607,.223,.027,.223,cream,pi/4)
  if not lite:disk(x+.15,.591,1.607,.064,.066,sun)
 done('Salt guild banners',.006)
 # Clay evaporation jars capped with folded cloth
 for i in range(3):
  x=3.94+.333*cos(i*2.387);y=.296-.529*i;h=.713+.215*cos(i*3.061)
  urn(x,y,.013,.292,h,brick if i!=1 else blue)
  vsl(x,y,h,[(0,.344),(.143,.259),(.166,.093)],white,10)
  ring(x,y,h+.082,.31,.028,rope,12)
 done('Sealed salt jars')
 for s in [-1,1]:
  x=s*3.823
  reeds(x,-1.451,.413,.742)
  for j in range(4 if not lite else 2):
   xx=x+.413*sin(j*1.9);z=.411+.249*sin(j*4.104)
   tube([(x,-1.451,0),(xx,-1.52,z)],.016,sage,4)
   bloom(xx,-1.534,z,.114,violet if j%2 else coral)
 done('Salt marsh flowers')
def roper():
 x=-2.504
 # Large spoked drum with a wrapped hemp core and a turned handle.
 for s in [-1,1]:
  yy=.011+s*.438
  for j in [-1,1]:tube([(x+j*.461,yy,.127),(x,yy,1.136)],.072,blue,4)
  box(x,yy,.124,1.4,.226,.216,oak)
  wheel(x,yy,1.088,.751,True)
 tube([(x,-.687,1.088),(x,.683,1.088)],.073,gold)
 tube([(x,-.711,1.088),(x+.202,-.711,.884)],.038,iron)
 tube([(x+.202,-.701,.884),(x+.202,-.961,.884)],.046,pine)
 done('Hemp winding wheel',.008)
 tube([(x,-.397,1.088),(x,.398,1.088)],.49,rope,14)
 if not lite:
  tube([(x+.491*cos(k*.328),-.397+.794*k/216,1.088+.491*sin(k*.328)) for k in range(217)],.035,cream,5)
 for j in range(3):ring(-1.686,-.763,.056+j*.085,.356,.052,rope,12 if lite else 22)
 done('Spindle and coiled hawser')
 for x in [1.314,3.764]:
  mooring(x,.244,2.43)
  for j in [-1,1]:
   tube([(x,-.404,.081),(x+j*.029,.224,1.112)],.059,pine,5)
  box(x,-.081,.068,.317,.881,.132,oak)
 tube([(1.194,.243,2.149),(3.921,.243,2.149)],.081,pine)
 done('Rope drying stand',.01)
 for j in range(6):
  x=1.546+j*.401;h=.803+.351*sin(j*2.267)
  for k in range(1 if lite else 3):
   dx=(k-1)*.028
   coords=[(x+dx-.129,.181,2.154),(x+dx-.137,.064,h),(x+dx-.098,.042,h-.116),(x+dx,.032,h-.149),(x+dx+.103,.048,h-.11),(x+dx+.124,.058,h),(x+dx+.131,.162,2.154),(x+dx+.039,.182,2.248),(x+dx-.113,.182,2.201)]
   tube(coords,.042 if lite else .02,rope if j%2 else cream,5)
  box(x,.126,1.897,.353,.141,.101,[red,teal,blue][j%3])
 done('Dyed hanks')
 for j in range(3):
  x=1.862+j*.711
  vsl(x,-.348,.009,[(0,.246),(.046,.306),(.088,.249),(.298,.247),(.382,.318),(.431,.314)],oak)
  post(x,-.348,.104,.231,.262,[red,teal,white][j],10)
  post(x,-.348,.426,.113,.072,foil,8)
 done('Coloured twine bobbins')
 for j in [-1,1]:
  x=j*3.942
  garden(x,-.783,0,.352,.631,blue,[sun,coral])
  reeds(x,.341,.535,.865)
 done('Dune gardens')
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
 S.render.filepath=os.path.abspath(os.getenv("PREFIX","")+title+'.png')
 b.ops.render.render(write_still=True)
S.render.use_persistent_data=True;S.cycles.use_denoising=False;S.cycles.samples=int(os.getenv("SAMPLES","23"));S.cycles.max_bounces=2;S.cycles.diffuse_bounces=1;S.render.use_compositing=False;S.render.resolution_x=int(os.getenv("WIDTH","1296"));S.render.resolution_y=round(S.render.resolution_x*0.6)
S.render.resolution_percentage=100
produce('Chapel','schapel',chapel,-8.65,.114,(1.877,-19.599,3.81),(.026,-7.42,2.881),(-.711,-9.933,.122))
produce('Harbour-House','shome',house,-6.082,.116,(3.725,-15.816,3.46),(.144,-5.569,2.158),(.402,-7.631,.123))
produce('Quiet-House','squiet',quiet,-5.132,.115,(-2.928,-13.685,3.229),(.032,-4.9,1.848),(.522,-6.493,.124))
produce('Rose-House','srose',roses,-5.98,.115,(-3.431,-15.641,3.313),(.061,-5.533,2.019),(-.578,-7.621,.121))
produce('Netter','shouseA',netter,-4.977,.114,(3.095,-14.748,3.444),(.086,-4.709,1.901),(-.247,-6.241,.122))
produce('Gale','shouseB',gale,-4.741,.115,(-2.596,-14.304,3.181),(-.161,-4.238,2.118),(.436,-5.848,.122))
produce('Salter','shouseC',salter,-4.862,.115,(3.101,-14.743,3.501),(.031,-4.916,1.822),(-.221,-6.528,.122))
produce('Rope','shouseD',roper,-4.836,.115,(-3.528,-14.489,3.502),(.081,-4.796,1.892),(.288,-6.083,.122))
