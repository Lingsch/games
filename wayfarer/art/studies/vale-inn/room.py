# Run inside this directory with Blender 4.3.2, from factory settings.
import bpy as b,os
b.ops.wm.read_factory_settings(use_empty=True)
exec(open('forms.py').read())
lite=False
toast=mat('Chestnut','8f492c',.55,0,5);beam=mat('Smoked walnut','542c25',.52,0,6)
wall=mat('Lime plaster','f1cb97',.81,0,9);sea=mat('Kingfisher','126673');deep=mat('Deep jade','104550')
wood=[mat('Floor '+h,h,.64,0,8) for h in ['a6673e','ad6943','bc7851','a95e35','995835']]
lamp=mat('Day beyond','9cddff',.4,0,0,3.8);honey=mat('Honey glass','ffba52',.28,0,0,5)
flame=mat('Ember heart','ff7a29',.4,0,0,6); stone2=[mat('Firestone '+h,h,.74,0,7) for h in ['9a7460','c39777','875e4c','af7e5a']]
def part(n,w=.009):
 return flush(n,w)
def rug(x,y,w,d,m):
 for i,(a,col) in enumerate([(0,walnut),(.06,quince),(.1,m),(.21,quince),(.23,m)]):box(x,y,.014+i*.003,w-a*2,d-a*2,.012,col)
 for j in [-1,1]:
  for i in range(13):box(x+(i-6)*(w-.38)/13,y+j*(d/2-.155),.031,.071,.071,.008,cream,pi/4)
  for i in range(22):box(x+(i-10.5)*(w-.18)/22,y+j*(d/2+.047),.018,.041,.11,.014,linen)
 for j in range(-1,2):
  a=min(w,d)*.22
  for k,col in enumerate([quince,night,milk,m]):box(x+j*a*1.45,y,.033+k*.002,a*(1-k*.23),a*(1-k*.23),.004,col,pi/4)
def bottle(x,y,z,m,s=1):
 vsl(x,y,z,[(h*s,r*s) for h,r in [(0,.076),(.022,.09),(.21,.09),(.263,.038),(.35,.038),(.359,.052),(.384,.052)]],m,10)
 post(x,y,z+.38*s,.047*s,.032*s,rope);post(x,y,z+.075*s,.11*s,.092*s,paper)
def mug(x,y,z,m):
 vsl(x,y,z,[(0,.068),(.02,.087),(.169,.079),(.185,.087),(.19,.068),(.172,.065)],m,12)
 ring(x,y,z+.178,.081,.009,foil,12);arc(x+.067,y,z+.096,.055,-1.7,1.7,.015,m,10)
 post(x,y,z+.172,.007,.067,amber)
def railbox(x,y,z,w,h,dep,m,a):
 # Braces in the XZ plane
 t=len(verts);box(0,0,0,w,dep,h,m)
 for i in range(t,len(verts)):
  u,v,q=verts[i];verts[i]=(x+u*cos(a)-q*sin(a),y+v,z+u*sin(a)+q*cos(a))
def star(x,y,z,r,col):
 for i in [-1,1]:railbox(x,y,z,r,.039,.039,col,pi/4*i)
def hanging(x,y,z,r=.22):
 post(x,y,z+.55,3.58-z-.55,.026,iron)
 vsl(x,y,z,[(0,.047),(.083,r),(.137,r*1.08),(.162,r),(.46,r),(.48,r*1.12),(.523,r),(.66,.038)],iron,8)
 vsl(x,y,z+.16,[(0,r*1.052),(.306,r*1.052)],honey,8)
 for a in range(8):
  t=a*pi/4;post(x+cos(t)*r*1.06,y+sin(t)*r*1.06,z+.151,.334,.016,foil,6)
 ring(x,y,z+.325,r*1.062,.014,foil,8)
def curtain(x,y,z,w,h,col):
 for i in range(7):
  xx=x+w*(i-3)/7
  tube([(xx,y+.03*(i%2),z),(xx,y,z-h*.58),(xx,y,z-h+.045*cos(i))],[w/9,w/11,w/9],col,7)
 box(x,y-w/10,z-h*.59,w*.96,.053,.066,foil)
def window(x):
 box(x,5.401,2.15,1.36,.144,1.65,beam)
 for a in (-1,1):
  for j in range(3):box(x+.29*a,5.311,1.68+j*.472,.514,.04,.411,lamp)
 for i in (-1,1):
  box(x,5.21,2.15+i*.8,1.65,.27,.114,toast)
  curtain(x+.637*i,5.14,2.98,.334,1.69,sea)
 rail(x-.97,5.12,3.03,x+.97,5.12,3.03,.031,foil)
def room():
 box(0,0,-.14,14.35,11.35,.205,beam)
 for i in range(32):
  prev=-7
  for a in [-4.6+i%3*.84,-.85+i%3*.95,3.22+i%3*.99,7]:
   box((a+prev)/2,(i-15.5)*11/32,-.038,a-prev-.011,.336,.076,pick(wood))
   for xx in [prev+.09,a-.09]:post(xx,(i-15.5)*11/32,0,.004,.014,walnut,6)
   prev=a
 part('01 • Staggered oak boards',.004)
 for j in range(4):
  w=14 if j%2==0 else 11
  box(0,5.59,1.73,w+.2,.18,3.46,wall)
  for i in range(w*4):box((i-(w*4-1)/2)/4,5.463,.54,.242,.081,1.08,toast if i%4 else oak)
  for z,h,m in [(.118,.19,walnut),(1.07,.113,beam),(1.16,.045,foil),(3.28,.317,beam),(3.084,.054,elm)]:box(0,5.382,z,w,.176,h,m)
  for x in (-w/2+.1,-w*.36,-w*.165,w*.165,w*.36,w/2-.1):
   box(x,5.345,1.7,.194,.23,3.4,beam)
   for z in [.26,1.08,2.986]:box(x,5.34,z,.246,.285,.125,elm)
  if j==0:
   window(-3.92);window(3.92)
   for x in [-1.21,1.21]:railbox(x,5.229,2.73,1.38,.125,.167,beam,(-1 if x<0 else 1)*pi/4)
  if j==2:
   box(0,5.188,1.18,1.81,.207,2.36,beam)
   for i in range(7):box((i-3)*.216,5.043,1.118,.208,.127,2.218,sea)
   for z in [.31,1.93]:box(0,4.963,z,1.5,.087,.125,elm)
   disk(.55,4.927,1.027,.087,.1,foil)
  o=part(['02 • North windows','03 • Hearth wall','04 • Exit wall','05 • West wall'][j])
  o.rotation_euler.z=-pi/2*j
  if j%2:o.location.x=1.5 if j==1 else -1.5
 for x in [-5.85,-2.14,2.14,5.85]:
  box(x,0,3.334,.269,11,.29,beam)
  for y in [-4.72,0,4.72]:box(x,y,3.322,.31,.21,.34,iron)
 for y in [-4.62,0,4.62]:box(0,y,3.51,14,.25,.18,toast)
 for i in range(32):box((i-15.5)*.438,0,3.634,.435,11,.117,wood[i%5])
 part('06 • Rafters and ceiling')
 rug(0,-4.85,1.78,1.04,berry)
 rug(-3.6,1.948,5.22,1.24,sea)
 rug(4.603,.934,2.114,2.315,berry)
 part('07 • Woven runners',0)
def bar():
 x=-3.6;y=3.1
 box(x,y,.535,4.98,.786,1.054,beam)
 for i in range(5):
  a=x+i-2
  box(a,y-.401,.523,.887,.055,.745,elm)
  box(a,y-.445,.523,.799,.059,.662,deep)
  box(a,y-.482,.523,.402,.035,.402,sea,pi/4)
  disk(a,y-.51,.523,.089,.049,foil)
 for z in [.087,.946]:box(x,y,z,5.08,.871,.094,toast)
 for i in range(4):box(x,y+(i-1.5)*.24,1.048,5.163,.239,.108,wood[i])
 rail(x-2.49,y-.591,.175,x+2.49,y-.591,.175,.036,foil)
 for i in range(6):rail(x+i-2.5,y-.38,.171,x+i-2.5,y-.604,.171,.033,iron)
 part('08 • Enamel bar and foot rail')
 for i in range(3):
  xx=-5.8+i
  barrel(xx,4.9,.014,.424,1.099)
  pitcher(xx,4.904,1.113,.152,[teal,amber,milk][i])
 box(-2,5.008,.529,1.545,.645,1.06,walnut)
 for j in [-1,1]:
  box(-2+j*.362,4.673,.522,.676,.058,.843,oak)
  disk(-2+j*.147,4.61,.52,.048,.08,foil)
 for z in [1.11,1.757,2.399,2.989]:box(-2,4.98,z,1.65,.61,.081,elm)
 for i in [-1,1]:box(-2+.79*i,5.093,2.03,.092,.337,1.962,beam)
 for j in range(3):
  for i in range(5):bottle(-2.598+i*.288,4.889,1.155+j*.641,pick([teal,spruce,wine,amber]),u(.77,1.25))
 part('09 • Cider barrels and cupboard')
 # A hand-painted cat sign on a scalloped wooden round
 disk(-.315,5.123,2.171,.815,.11,beam);disk(-.315,5.037,2.171,.763,.082,foil);disk(-.315,4.976,2.171,.714,.052,night)
 for i in range(22):
  t=i*2*pi/22;disk(-.315+.666*cos(t),4.93,2.171+.666*sin(t),.022,.035,quince)
 disk(-.315,4.931,2.142,.391,.057,quince)
 for j in [-1,1]:
  tube([(-.315+j*.234,4.932,2.333),(-.315+j*.36,4.929,2.621)],[.175,.005],quince,5)
  disk(-.315+j*.148,4.876,2.184,.075,.037,night)
 disk(-.315,4.858,2.041,.039,.057,rose)
 for i in [-1,1]:
  for z in [-.03,.039]:rail(-.315+i*.201,4.861,2.045+z,-.315+i*.545,4.86,2.031+z*2,.015,milk)
 part('10 • The Wrong Cat roundel',.003)
 for i in range(3):mug(-4.28+i*.34,3.22-i*.118,1.102,[teal,pine,milk][i])
 for i in range(2):
  x=-3.26+i*.34
  post(x,3.137,1.103,.028,.175,cream)
  oval(x,3.137,1.182,.147,.128,.076,wheat if i==0 else amber)
 book(-1.835,3.151,1.176,.478,wine);book(-1.876,3.139,1.317,.32,deep)
 for i in [-1,1]:pitcher(-5.47+.217*i,3.055,1.104,.156,amber if i==1 else teal)
 part('11 • Service and tab books',.003)
 box(-6.294,1.9,.377,1.166,.731,.723,oak)
 for x in [-6.705,-5.886]:box(x,1.90,.414,.101,.78,.811,iron)
 box(-6.295,1.503,.493,.168,.056,.21,foil)
 cat(-6.251,1.85,.811,1.13,night)
 part('12 • Keeper’s chest and resident')
def hearth():
 # Local +Y faces the east wall
 box(0,.25,1.53,2.197,.453,3.06,coal)
 box(0,-.19,.081,2.64,1.39,.16,stone2[0])
 for j in [-1,1]:
  for i in range(6):box(.925*j,-.171,.283+i*.25,.453,.797,.24,pick(stone2))
  for z in [.281,1.42]:box(j*.925,-.171,z,.542,.862,.138,cream)
 for i in range(9):
  a=(i+.5)*pi/9
  railbox(.921*cos(a),-.248,1.282+.535*sin(a),.366,.343,.76,stone2[i%4],a-pi/2)
 for j in range(5):
  for i in range(5):box((i-2)*.393,.001,2.153+j*.241,.384,.68,.234,pick(stone2))
 box(0,-.199,2.016,2.55,1.021,.153,beam)
 box(0,-.238,2.1,2.629,1.047,.084,elm)
 for x in [-.92,-.53,.52,.92]:pitcher(x,-.531,2.148,.146,pick([pot,teal,milk]))
 disk(0,-.461,2.666,.383,.062,foil);disk(0,-.523,2.666,.314,.088,deep);star(0,-.576,2.666,.424,quince)
 for j in range(4):rail(-.55,-.22-j*.127,.257,.55,-.22-j*.127,.278,.095,beam)
 for i in range(16):
  x=u(-.553,.55);y=u(-.61,-.19)
  tube([(x,y,.28),(x+.044,y-.038,.498),(x-.079,y,u(.61,1.12))],[.114,.066,.002],flame if i%3 else honey,7)
 for x in [-.55,.55]:post(x,-.827,.165,.474,.047,iron)
 rail(-.566,-.827,.482,.566,-.827,.482,.039,iron)
 o=part('13 • Hearth and mantel',.013);o.location=(6.5,1,0);o.rotation_euler.z=-pi/2
def beds():
 for i in range(3):
  x=6-i*1.7;y=4.1
  box(x,y,.352,1.083,2.086,.183,walnut)
  box(x,y,.524,1.008,1.956,.26,linen)
  box(x,y-.272,.671,1.053,1.425,.154,[berry,teal,berry][i])
  for j in (-1,1):
   box(x,y+j*1.006,.635,1.067,.087,.204 if j<0 else .777,toast)
   for k in (-1,1):post(x+.48*k,y+j,.023,.86 if j<0 else 1.151,.074,beam,8)
  for n in [-.93,-.82,.187,.322]:box(x,y+n,.752,1.056,.053,.016,quince)
  oval(x,y+.675,.746,.446,.226,.124,milk)
  for j in range(3):box(x+.26*(j-1),y-.185,.758,.156,.156,.022,paper,pi/4)
  rail(x-.705,3.018,2.712,x+.705,3.018,2.712,.03,foil)
  curtain(x-.578,3.018,2.703,.319,2.447,berry)
  curtain(x+.578,3.018,2.703,.319,2.447,berry)
  for j in (-1,1):post(x+j*.708,3.018,0,2.751,.049,walnut,8)
  part(str(14+i)+' • Guest berth',.015)
def supper(x,y,i):
 for a in [-1,1]:
  for j in [-1,1]:
   box(x+a*.554,y+j*.366,.375,.113,.113,.713,beam)
  box(x,y+a*.366,.663,1.292,.104,.155,toast)
 for j in range(5):box(x,y+(j-2)*.2,.793,1.4,.197,.094,wood[(i+j)%5])
 for dx,dy in [(-1,0),(1,0),(0,.9)]:
  a=x+dx;q=y+dy
  post(a,q,.452,.087,.259,toast);post(a,q,.532,.044,.233,teal if i%2 else berry)
  for j in range(3):
   t=j*2*pi/3;rail(a+.198*sin(t),q+.198*cos(t),.036,a+.117*sin(t),q+.117*cos(t),.456,.044,walnut)
  ring(a,q,.194,.176,.023,foil,10)
 box(x,y,.848,.399,1.008,.014,berry if i%2 else sea)
 for a in [-1,1]:box(x+a*.156,y,.858,.031,1.008,.009,quince)
 mug(x-.276,y+.106,.843,milk);mug(x+.334,y+.024,.844,teal)
 if i==0:
  for k in [-1,1]:
   xx=x+k*.073
   box(xx,y-.306,.923,.106,.106,.106,paper)
   for j in range(3 if k<0 else 2):post(xx+(j-1)*.029,y-.314+(j-1)*.029,.976,.005,.01,ink,6)
 else:
  post(x,y+.27,.865,.03,.165,foil)
  post(x,y+.27,.89,.197,.049,milk);oval(x,y+.27,1.123,.031,.031,.071,honey)
  oval(x-.398,y-.258,.908,.143,.079,.068,wheat)
 part(str(17+i)+' • '+['Dice table','Hearth supper','Window supper','Back table'][i],.008)
def illuminate(n,loc,energy,tint,rad=.42,dest=None):
 a=D.lights.new(n,'AREA' if dest else 'POINT');a.energy=energy;a.color=tint
 if dest:a.shape='DISK';a.size=rad
 else:a.shadow_soft_size=rad
 ob=D.objects.new(n,a);C.objects.link(ob);ob.location=loc
 if dest:ob.rotation_euler=(V(dest)-ob.location).to_track_quat('-Z','Y').to_euler()
def view(n,pos,target,lens):
 a=D.cameras.new(n);a.lens=lens
 o=D.objects.new(n,a);C.objects.link(o);o.location=pos;o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
 return o
random.seed(73)
room();bar();hearth();beds()
for i,(x,y) in enumerate([(-.5,0),(2.6,-2.6),(-3.4,-2.6),(.69,3.12)]):supper(x,y,i)
# Keys stay decorative until linked to room rental.
box(1.456,5.248,2.074,1.25,.114,1.074,beam)
box(1.456,5.165,2.074,1.101,.1,.921,sea)
for i in range(3):
 x=1.116+i*.34
 disk(x,5.052,2.279,.061,.106,walnut)
 arc(x,4.994,2.212,.084,0,pi*2,.021,foil,15)
 post(x,4.997,1.908,.233,.021,foil,8)
 for z in [1.913,1.985]:rail(x,4.997,z,x+.069,4.997,z,.024,foil,6)
 box(x,5.087,1.773,.154,.037,.073,[quince,coral,teal][i])
part('22 • Three room keys',.005)
for x in [-5.76,-5.29,-4.89]:
 for j in range(7):
  dx=u(-.175,.175)
  rail(x,4.933,3.081,x+dx,4.88,2.656+u(-.11,.08),.012,rope,5)
  lance(x,4.91,2.894,dx,-.07,u(-.48,-.25),.06,pick([spruce,moss,leaf,sage]))
  if j%2:oval(x+dx,4.818,2.612,.042,.046,.124,pick([sun,berry]),7)
 ring(x,4.928,2.953,.064,.017,rope)
part('23 • Drying bundles',0)
for j in [-1,1]:
 x=2.427*j
 box(x,0,2.203,1.17,.059,1.621,deep)
 rail(x-.736,0,3.073,x+.736,0,3.073,.048,foil)
 for a in [-1,1]:
  box(x+a*.489,-.042,2.203,.039,.017,1.619,quince)
 for t in range(7):
  xx=x+(t-3)*.141
  box(xx,-.04,1.459,.087,.072,.157,quince)
  disk(xx,-.051,2.81,.037,.026,quince)
 # A bell for Halwick's tower.
 disk(x,-.068,2.024,.094,.044,foil)
 box(x,-.068,2.099,.664,.067,.097,quince)
 box(x,-.068,2.243,.497,.066,.271,quince)
 disk(x,-.068,2.397,.238,.066,quince)
 for a in [-1,1]:star(x+.313*a,-.079,2.553,.126,milk)
for j in range(3):
 for k in range(4-j):
  xx=-1.754+.213*(k+.5*j)
  rail(xx,.181,.145+.191*j,xx,-.42,.145+.191*j,.108,beam,10)
  disk(xx,-.428,.145+.191*j,.084,.025,elm)
o=part('24 • Bell hangings and firewood',.004);o.location=(6.728,1,0);o.rotation_euler.z=-pi/2
for x in (-3.32,-.76,1.723,3.77):
 box(x,0,2.12,1.507,.108,1.274,beam);box(x,-.075,2.12,1.353,.051,1.173,deep)
 for i in range(4):
  a=x+u(-.437,.437);z=u(1.825,2.41)
  box(a,-.114-i*.01,z,.289,.026,.461,paper if i%2 else cream)
  disk(a,-.155-i*.01,z+.173,.033,.032,redwax)
  for k in range(3):box(a,-.137-i*.01,z+.047-k*.071,.183-k*.016,.011,.014,toast)
o=part('25 • Pinned notices',.003);o.rotation_euler.z=pi/2;o.location=(-6.735,0,0)

for x,y in [(-5.63,2.705),(-1.42,2.705),(1.46,1.18),(4.644,-1.67),(-3.91,-2.32)]:
 hanging(x,y,2.375)
 illuminate('Candle bounce',(x,y,2.211),83,(1,.522,.211),.49)
part('21 • Pendant lanterns',.004)
for x in [-3.92,3.92]:illuminate('Window',(x,4.722,2.39),239,(.45,.72,1),1.77,(x,1,.1))
illuminate('Firelight',(5.477,.991,.748),198,(1,.265,.054))
illuminate('Open door',(0,-4.798,2.69),442,(.51,.77,1),4.7,(0,3,.8))
illuminate('Soft ceiling',(-1,.583,3.1),256,(1,.765,.584),5.71,(0,1,0))
illuminate('Camera fill',(-5.9,-.607,2.126),143,(1,.638,.37),2.51,(-3,3,1))
views=[view('First look',(0,-4.766,1.844),(-.39,2.161,1.548),17.8),view('The tab',(-.23,-.958,1.656),(-2.986,3.58,1.49),21.2),view('Last orders',(-.637,-1.767,1.603),(4.854,1.49,1.385),22.8),view('Roof off',(0,-10,18),(0,0,.694),33)]
for i,o in enumerate(views):S.timeline_markers.new(o.name,frame=i*12+1).camera=o
S.camera=views[0];S.frame_start=1;S.frame_end=37;S.frame_set(1)
S.render.engine='CYCLES';S.cycles.samples=int(os.getenv('N','8'));S.cycles.max_bounces=3;S.cycles.sample_clamp_indirect=3.5;S.cycles.use_denoising=False
S.render.resolution_x=int(os.getenv('W','840'));S.render.resolution_y=int(S.render.resolution_x*.5875);S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
S.world=D.worlds.new('Late blue');S.world.color=(.028,.041,.089)
S.render.image_settings.file_format='PNG';S.render.filepath='//inn-'
roof=D.objects['06 • Rafters and ceiling']
for f,hide in [(1,False),(36,False),(37,True)]:
 roof.hide_render=hide;roof.keyframe_insert(data_path='hide_render',frame=f)
S.frame_set(1)
if os.getenv('SAVE'):
 b.ops.wm.save_as_mainfile(filepath=os.path.realpath('Wrong-Cat.blend'),compress=True)
 b.ops.export_scene.gltf(filepath=os.path.realpath('Wrong-Cat.glb'),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
for i in map(int,os.getenv('VIEWS','0').split(',')):
 S.frame_set(i*12+1);S.camera=views[i]
 S.render.filepath=os.path.abspath('view'+str(i)+'.png')
 b.ops.render.render(write_still=True)
