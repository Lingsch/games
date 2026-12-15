# From this folder, run blender -b -P civic.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
# Blender +Y is game -Z. Furniture and pickups remain game-owned.
from math import tau
stonework=[mat('Dressed '+h,h) for h in ['898793','8d8d97','95929a','969099']]
ivory=[mat('Travertine '+h,h) for h in ['eaceb8','d7c3bb','eadbcc','d8c7bc']]
flags=[mat('Flag '+h,h) for h in ['736d75','777482','736e78','807d86']]
greens=[mat('Serpentine '+h,h) for h in ['47726b','405f5e','3b6262','38625b']]
cobalt=mat('Watch blue','245399');russet=mat('Claret','982c4e');gilt=mat('Leaf gold','e5ad55');glass=[mat('Glass '+h,h,.24,0,0,2.6) for h in ['ffd75e','63dfbf','9e98fa','ff8767']]
def badge(x,y,z,r,m):
 disk(x,y,z,r,.061,foil)
 disk(x,y-.041,z,r*.82,.041,m)
 for k in range(4):
  a=k*pi/2
  box(x+cos(a)*r*.362,y-.077,z+sin(a)*r*.362,r*.307,.043,r*.307,milk,pi/4)
def plaque(x,y,z,w,h,m):
 box(x,y,z,w,.09,h,beam)
 box(x,y-.056,z,w-.092,.046,h-.092,gilt)
 box(x,y-.095,z,w-.156,.05,h-.156,m)
def arch(x,y,z,r,m):
 arc(x,y,z,r,0,pi,.062,m,36)
 for a in [-1,1]:post(x+a*r,y,.17,z-.17,.064,m,8)
def shades(x,y,z,h,m):
 for i in range(7):
  box(x+(i-3)*.135,y+.031*cos(i*pi),z,.14,.058,h-.046*abs(i-3),m)
 for i in [-1,1]:box(x+i*.446,y-.052,z,.044,.063,h,gilt)
 badge(x,y-.079,z+.092,.323,m)
def hall(w,d,h,trim,tint,floor,plaster):
 box(0,0,-.13,w+.2,d+.2,.21,coal)
 for j in range(d):
  for i in range(w):
   m=pick(floor)
   if trim==spruce and (i+j)%2:m=pick(ivory)
   box(i-(w-1)/2,j-(d-1)/2,-.042,.987,.987,.084,m)
   if trim!=cobalt and i and j:box(i-w/2,j-d/2,.004,.148,.148,.008,gilt if trim==spruce else russet,pi/4)
 part('Masonry floor')
 for k in range(4):
  W,Y=(w,d*.5) if k%2==0 else (d,w*.5)
  box(0,Y+.075,h/2,W+.21,.15,h,plaster)
  if trim==cobalt:
   for j in range(7):
    for t in range(W+1):
     a=max(-W/2,-W/2+t-.5*(j%2));q=min(W/2,-W/2+t+1-.5*(j%2))
     if q>a:box((a+q)/2,Y-.021,.215+j*.433,q-a-.019,.052,.417,pick(stonework))
  else:
   for j in range(2*W):
    box((j-W+.5)*.5,Y-.03,.574,.483,.071,1.148,trim)
    box((j-W+.5)*.5,Y-.078,.566,.394,.036,.648,tint)
  for z,a,c in [(.127,.232,beam),(1.03,.134,trim),(1.13,.052,gilt),(h-.18,.36,trim),(h-.395,.067,gilt)]:
   box(0,Y-.096,z,W,.132,a,c)
  for x in [-W/2+.13,-W*.276,W*.276,W/2-.13]:
   post(x,Y-.097,0,h,.15,cream if trim==russet else beam,8)
   for z in [.28,1.03,h-.5]:
    post(x,Y-.097,z-.085,.17,.19,trim,8)
    post(x,Y-.097,z+.049,.048,.194,foil,8)
  if k==2:
   box(0,Y-.126,1.22,1.876,.211,2.44,beam)
   for j in range(7):box((j-3)*.224,Y-.253,1.145,.213,.108,2.29,trim)
   for z in [.24,1.996]:box(0,Y-.338,z,1.6,.065,.127,elm)
   disk(.524,Y-.404,1,.081,.101,gilt)
   badge(0,Y-.338,1.43,.274,tint)
  if k%2:
   if trim==russet:
    for j,x in enumerate([-5.28,-2.64,0,2.64,5.28]):
     plaque(x,Y-.12,2.469,1.43,2.46,night)
     for a in range(3):
      xx=x+.396*(a-1)
      for q in range(4):
       box(xx,Y-.249,1.698+q*.476,.34,.038,.433,glass[(a+q+j)%4])
      disk(xx,Y-.248,3.383,.17,.039,glass[(a+j)%4])
     arch(x,Y-.29,3.561,.744,gilt)
     badge(x,Y-.229,3.815,.298,russet)
   else:
    for x in [-W*.14,W*.14]:
     plaque(x,Y-.079,2,1.48,1.604,iron)
     for t in [-1,1]:
      for v in [-1,1]:box(x+t*.307,Y-.21,2+v*.33,.561,.039,.601,lamp)
     box(x,Y-.17,1.196,1.632,.376,.112,elm)
    for x in [-W*.381,W*.381]:shades(x,Y-.144,2.08,1.435,trim)
  part(['North','East','Door','West'][k]).rotation_euler.z=-k*pi/2
 rug(0,-d/2+.649,1.93,1.064,trim)
 part('Threshold')
def lights(y,h,xs):
 for x in xs:
  lantern(x,y,h-.988,.163)
  post(x,y,h-.41,.286,.024,iron)
  rail(x,y,h-.149,x,y+.691,h-.149,.05,beam)
 part('Pendant lamps')
def watch():
 hall(12,9,3.4,cobalt,night,flags,slate)
 rug(-3.65,1.359,2.798,1.672,cobalt)
 # A patrol board faces the main door. Route pins follow the lane, letters sit below.
 plaque(-3.69,4.342,2.097,3.545,1.64,walnut)
 box(-4.169,4.188,2.111,2.212,.031,1.302,paper)
 for j in range(6):
  for k in range(3):
   if (j+k)%5==0:continue
   box(-5.041+j*.343,4.156,1.72+.397*k,u(.143,.279),.023,u(.139,.292),pick([toast,elm,linen]))
 pts=[(-5.187,1.535),(-4.883,1.935),(-4.295,1.935),(-3.941,2.383),(-3.396,2.383),(-3.217,2.658)]
 for (x,z),(a,h) in zip(pts,pts[1:]):rail(x,4.108,z,a,4.108,h,.029,cobalt)
 for x,z in pts:disk(x,4.059,z,.054,.092,redwax)
 for k in range(3):
  box(-2.546,4.169,1.657+k*.446,.602,.054,.343,milk)
  for j in range(3):box(-2.55,4.124,1.58+k*.446+.074*j,.421-.047*j,.018,.026,toast)
  disk(-2.544,4.093,1.79+k*.446,.043,.045,redwax)
 part('Patrol board')
 for x in [-1.388,1.388,3.306,4.753]:shades(x,4.303,2.058,1.569,cobalt)
 for x in [2.06,5.865]:
  box(x,.543,1.383,.193,.223,2.766,iron)
  for z in [.185,1.14,2.579]:box(x,.54,z,.247,.286,.153,foil)
 box(4,.542,2.728,4,.254,.224,beam)
 badge(4,.361,2.753,.216,cobalt)
 # Fitted brass corners on the writing desk.
 for x in [-4.704,-3.296]:
  box(x,2.634,.521,.129,.091,.569,toast)
  for z in [.29,.729]:disk(x,2.565,z,.04,.05,foil)
 part('Watch fittings')
 lights(3.823,3.4,[-1.837,1.782])
def temple():
 hall(11,15,5,russet,berry,ivory,milk)
 # Continuous woven aisle between the pews.
 for j,(w,m) in enumerate([(2.168,walnut),(2.096,gilt),(1.966,russet),(1.736,quince),(1.68,wine)]):
  box(0,-.304,.015+j*.004,w,12.086,.007,m)
 for j in range(14):
  for s in [-1,1]:box(s*.919,j*.85-5.812,.036,.092,.092,.008,cream,pi/4)
 for j in range(7):
  y=j*1.714-5.247
  for k in range(4):
   a=k*pi/2
   box(.264*cos(a),y+.264*sin(a),.041,.29,.29,.009,gilt,pi/4)
   box(.264*cos(a),y+.264*sin(a),.047,.184,.184,.009,russet,pi/4)
 part('Processional carpet')
 # Four roundels and a central rosette in the sanctuary.
 disk(0,7.324,2.818,1.716,.182,night)
 for r,m in [(1.717,foil),(1.568,cream),(.541,gilt)]:hoop(0,7.193,2.818,r,.041,m)
 for k,m in enumerate(glass):
  a=k*pi/2
  x,z=.981*cos(a),2.818+.981*sin(a)
  disk(x,7.154,z,.49,.075,m)
  hoop(x,7.098,z,.492,.048,gilt)
  disk(x,7.065,z,.183,.044,night)
  box(x,7.021,z,.198,.043,.198,gilt,pi/4)
 for k in range(12):
  a=k*pi/6
  disk(1.428*cos(a),7.154,2.818+1.428*sin(a),.068,.065,milk)
 badge(0,7.132,2.818,.477,russet)
 for s in [-1,1]:
  shades(s*2.427,7.303,2.699,3.338,russet)
  for y in [6,1.5]:
   for z,r,m in [(.06,.598,cream),(.16,.536,gilt),(.245,.501,russet)]:
    post(s*4.7,y,z-.044,.088,r,m,12)
  for j in range(4):
   y=1-j*1.7
   box(2.4*s,y-.273,.794,2.15,.066,.263,russet)
   for x in [1.355,3.445]:post(s*x,y-.189,.804,.126,.084,gilt,8)
 for j in range(4):
  x=(j-1.5)*.403
  box(x,5.432,.536,.394,.058,.816,berry)
  box(x,5.387,.536,.233,.047,.233,glass[j],pi/4)
 part('Fourfold sanctuary')
 lights(6.829,5,[-3.68,3.68])
def bank():
 hall(11,10,3.4,spruce,sea,greens,cream)
 rug(0,-2.624,5.72,1.966,deep)
 # Matching teller panels and two open sightlines.
 for j in range(10):
  x=(j-4.5)*.585
  box(x,-1.378,.506,.572,.071,.844,foil)
  box(x,-1.427,.506,.506,.054,.78,spruce)
  box(x,-1.465,.506,.307,.037,.307,sea,pi/4)
  disk(x,-1.506,.506,.094,.057,gilt)
  disk(x,-1.549,.506,.059,.036,deep)
 for x in [-2.977,0,2.977]:
  post(x,-1,0,2.824,.093,beam)
  for z in [.151,.938,1.133,2.482,2.726]:post(x,-1,z,.096,.124,gilt)
 box(0,-1,2.698,6.211,.225,.235,spruce)
 for x in [-1.5,1.5]:badge(x,-1.153,2.716,.206,sea)
 part('Counting windows')
 # Numbered-by-colour day books and correspondence along the rear wall.
 for x in [-3.854,-1.213]:
  plaque(x,4.854,1.823,2.237,2.368,beam)
  for j in range(4):
   z=.814+j*.532
   box(x,4.751,z,2.19,.371,.082,elm)
   if j<2:
    for k in range(5):
     a=x+(k-2)*.408
     box(a,4.712,z+.258,.383,.298,.398,spruce)
     box(a,4.545,z+.315,.208,.026,.082,paper)
     disk(a,4.516,z+.183,.04,.048,brass)
   else:
    for k in range(11):
     a=x+(k-5)*.18
     box(a,4.697,z+.24,.16,.269,.395,pick([sea,berry,spruce,toast,night]))
     for v in [.128,.373]:box(a,4.551,z+v,.164,.022,.035,gilt)
 for x in [1.357,2.926,4.474]:shades(x,4.816,2.068,1.435,spruce)
 part('Record wall')
 lights(4.31,3.4,[-2.569,.137,3.834])
brass=foil
for name,build in [('Watch',watch),('Temple',temple),('Bank',bank)]:
 build()
 for o in S.objects:o.modifiers.clear()
 b.ops.export_scene.gltf(filepath=str(here/(name+'.glb')),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
 for o in list(S.objects):b.data.objects.remove(o,do_unlink=True)
