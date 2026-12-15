# From this folder, run blender -b -P trades.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
# Blender +Y is north, game -Z. The live game adds stations and stock.
from math import tau
port=mat('Guild burgundy','762040');indigo=mat('Registry blue','354177')
hide=mat('Saddle hide','af5426');russet=mat('Madder','982d1e');ochre=mat('Harness','dc8b3a')
ocean=mat('Blue enamel','146683');ivory=mat('Bone','f4ddb4')
def trim(x,y,z,w,h,m):
 box(x,y,z,w,.068,h,beam)
 box(x,y-.045,z,w-.073,.032,h-.073,foil)
 box(x,y-.069,z,w-.12,.027,h-.12,m)
def seal(x,y,z,r,m):
 disk(x,y,z,r,.049,foil)
 disk(x,y-.031,z,.81*r,.037,m)
 box(x,y-.061,z,r*.786,.027,r*.786,ivory,pi/4)
 disk(x,y-.083,z,r*.203,.022,foil)
def shell(w,accent,plaster,logs=False):
 box(0,0,-.126,w+.22,8.2,.195,beam)
 for j in range(24):
  a=-w/2;y=(j-11.5)/3
  for q in [-w*.337+.59*(j%3),-.77+.69*(j%3),w*.18+.565*(j%3),w/2]:
   box((q+a)/2,y,-.039,q-a-.01,.325,.078,pick(wood))
   for x in (a+.07,q-.07):post(x,y,0,.004,.013,iron,5)
   a=q
 part('Oak boards')
 for i in range(4):
  W,Y=[(w,4),(8,w/2)][i%2]
  box(0,Y+.079,1.68,W+.08,.158,3.36,plaster)
  if logs:
   for k in range(12):box(0,Y-.024,.139+.276*k,W,.072,.261,pick([oak,toast,wood[4]]))
  else:
   for k in range(3*W):box((k+.5)/3-W/2,Y-.043,.531,.324,.079,1.062,accent if k%3 else beam)
  for z,h,m in [(.132,.19,beam),(1.04,.107,elm),(1.12,.044,foil),(3.181,.352,beam),(2.966,.062,accent)]:
   box(0,Y-.081,z,W,.131,h,m)
  for x in [-W/2+.12,-W*.268,W*.268,W/2-.12]:
   box(x,Y-.096,1.682,.187,.182,3.364,beam)
   for z in [.184,1.065,2.847]:
    box(x,Y-.109,z,.221,.219,.143,accent)
    disk(x,Y-.236,z,.035,.047,foil)
  if i==2:
   box(0,Y-.136,1.193,1.822,.194,2.386,beam)
   for k in range(7):box((k-3)*.221,Y-.254,1.12,.214,.122,2.24,accent)
   for z in [.22,1.864]:
    box(0,Y-.352,z,1.568,.083,.111,elm)
    for x in [-.68,.68]:disk(x,Y-.413,z,.038,.053,gold)
   disk(.561,Y-.381,1.03,.073,.127,foil)
   seal(0,Y-.344,1.434,.23,accent)
  if i%2:
   for x in [-1.024,1.024]:
    trim(x,Y-.109,2.042,1.538,1.687,beam)
    for k in [-1,1]:
     for j in [-1,1]:box(x+k*.322,Y-.204,2.03+j*.353,.578,.043,.647,lamp)
    box(x,Y-.17,1.182,1.655,.316,.114,elm)
    for k in [-1,1]:
     xx=x+.617*k
     for n in range(3):box(xx+n*.054*k,Y-.288,2.102,.088,.082,1.575-.057*n,accent if n!=1 else foil)
   for x in [-3.02,3.02]:
    trim(x,Y-.112,2.128,1.199,1.497,accent)
    seal(x,Y-.214,2.128,.358,accent)
  part(['North','East','Door','West'][i]).rotation_euler.z=-i*pi/2
 rug(0,-3.382,1.979,1.043,accent)
 part('Threshold')
def lamps(xs):
 for x in xs:
  lantern(x,3.212,2.281,.145)
  post(x,3.212,2.827,.326,.021,iron)
  rail(x,3.212,3.146,x,3.944,3.146,.056,beam)
 part('Brass lights')
def registrar():
 shell(10,port,wall)
 rug(0,-1.323,5.864,1.947,indigo)
 # Five guild seals above the records.
 for i,m in enumerate([leaf,indigo,berry,sea,amber]):
  x=-3.785+i*.801
  box(x,3.778,2.508,.571,.063,.707,m)
  for s in [-1,1]:box(x+s*.241,3.727,2.508,.027,.044,.71,gilt)
  seal(x,3.684,2.583,.201,m)
 for x in [-3.8,-2.2,-.6]:
  box(x,3.698,2.041,1.487,.49,.087,toast)
  for z in [.402,1.004,1.615]:box(x,3.563,z,1.408,.057,.039,foil)
 part('The five seals')
 # Dispatch slots with folded letters and sealing wax.
 trim(2.369,3.889,1.855,3.192,2.118,walnut)
 for k in range(5):box(2.369,3.661,.942+k*.455,3.071,.389,.063,elm)
 for k in range(7):box(.869+k*.5,3.642,1.844,.046,.394,1.873,toast)
 for k in range(6):
  x=1.117+.5*k
  for j in range(4):
   z=.979+.455*j
   if (j+k)%5:
    for n in range(1+(j+k)%3):box(x,3.661,z+.023+n*.049,.397,.355,.043,paper if n%2 else linen)
    box(x,3.55,z+.181,.331,.039,.234,milk)
    for q in [-1,1]:rail(x+q*.159,3.52,z+.289,x,3.52,z+.161,.009,linen)
    disk(x,3.509,z+.152,.038,.032,redwax)
   box(x,3.439,z-.041,.152,.026,.041,foil)
 part('Dispatch wall')
 for x,m in [(-2,port),(2.2,indigo)]:
  trim(x,.629,.438,1.397,.587,m)
  seal(x,.538,.434,.184,m)
  for k in range(3):book(x+.57,1.008,.917+k*.144,.277,[leaf,m,toast][k])
 part('Clerks desks')
 lamps([-2.897,.369,3.681])
def shop(accent):
 rug(0,-1.809,3.471,1.279,accent)
 for k in range(5):
  x=(k-2)*.578
  trim(x,-.883,.542,.551,.731,accent)
  if accent==ocean:seal(x,-.984,.542,.166,accent)
  else:
   box(x,-.996,.546,.288,.048,.288,ochre,pi/4)
   for s in [-1,1]:disk(x+s*.172,-1.022,.805,.027,.048,gold)
 box(0,-.93,.127,3.038,.122,.109,beam)
 for x in [-1.435,1.435]:box(x,-.501,1.084,.105,.884,.034,foil)
 # Brick mantel surrounds the existing fire.
 for s in [-1,1]:
  for j in range(6):box(-3+s*.893,3.109,.126+j*.237,.357,.174,.216,pick([brick,toast,oak]))
 for j in range(4):
  box(-3,3.121,1.728+.236*j,2.072,.084,.221,beam)
  for k in range(5):box(-3+(k-2)*.405,3.067,1.728+.236*j,.389,.065,.205,pick([brick,toast,oak]))
 part('Shopfront and fireplace')
def tanner():
 shell(9,leaf,beam,True)
 shop(leaf)
 # Belt samples and a graduated set of buckles.
 trim(-.149,3.859,2.014,2.527,1.816,walnut)
 rail(-1.469,3.583,2.79,1.132,3.583,2.79,.043,foil)
 for k in range(9):
  x=-1.251+k*.271;z=1.342+.108*(k%4)
  m=[hide,russet,ochre,leaf,elm][k%5]
  box(x,3.564,(z+2.824)/2,.147,.065,2.824-z,m)
  for i in range(4):disk(x,3.523,z+.068+i*.093,.016,.028,beam)
  for s in [-1,1]:
   box(x+s*.092,3.495,2.529,.025,.046,.19,gold)
   box(x,3.495,2.529+s*.091,.198,.046,.024,gold)
  box(x,3.477,2.508,.023,.033,.121,foil)
 part('Harness samples')
 for x in [-1.044,1.044]:
  for k in range(3):
   a=x+.111*(k-1)
   if k==2:a=x
   z=1.196+(.174 if k==2 else 0)
   tube([(a,-.214,z),(a,-.766,z)],.108,[russet,ochre,hide][k],10)
   disk(a,-.783,z,.068,.026,linen)
   disk(a,-.804,z,.041,.018,beam)
   tube([(a,-.488,z),(a,-.544,z)],.112,rope,10)
 for j in range(6):
  x=1.431+j*.394
  box(x,3.714,2.547,.334,.09,.603,[hide,ochre,russet,leaf,elm,berry][j])
  disk(x,3.647,2.773,.035,.052,foil)
 rail(1.165,3.769,2.882,3.722,3.769,2.882,.039,pine)
 part('Rolled hides and dye samples')
 lamps([-1.612,1.162])
def cog(x,y,z,r,n,m):
 disk(x,y,z,r,.075,m)
 disk(x,y-.044,z,r*.767,.055,night)
 for k in range(n):
  a=k*tau/n
  box(x+r*cos(a),y,z+r*sin(a),.295*r,.094,.302*r,m)
 for k in range(6):
  a=k*tau/6
  rail(x,y-.077,z,x+.818*r*cos(a),y-.077,z+.818*r*sin(a),r*.061,m)
 disk(x,y-.091,z,r*.233,.066,foil)
def hobb():
 shell(9,ocean,ivory)
 shop(ocean)
 # Customer clock with a tied repair ticket.
 x=.629
 trim(x,3.794,1.866,1.547,2.064,night)
 for k in [-1,1]:post(x+.715*k,3.61,.87,2.051,.064,elm)
 rail(x,3.59,2.101,x,3.59,1.211,.029,foil)
 disk(x,3.547,1.244,.213,.084,foil)
 disk(x,3.504,1.244,.148,.067,sea)
 disk(x,3.581,2.207,.645,.168,foil)
 disk(x,3.473,2.207,.571,.089,milk)
 for j in range(12):
  a=j*tau/12
  rail(x+.404*cos(a),3.402,2.207+.404*sin(a),x+.502*cos(a),3.402,2.207+.502*sin(a),.024,night)
 rail(x,3.368,2.207,x+.157,3.368,2.478,.034,night)
 rail(x,3.349,2.207,x-.378,3.349,2.401,.022,night)
 disk(x,3.32,2.207,.054,.052,redwax)
 rail(x+.661,3.534,2.301,x+.867,3.401,1.993,.012,rope)
 box(x+.867,3.384,1.866,.197,.035,.291,paper)
 disk(x+.867,3.348,1.834,.049,.039,redwax)
 part('Clock awaiting collection')
 for a,z,r,n,m in [(2.28,1.886,.472,14,foil),(3.086,2.387,.352,11,elm),(3.47,1.679,.279,9,gold)]:
  cog(a,3.728,z,r,n,m)
 for a in [-1.363,-.958,-.567]:
  box(a,3.741,2.263,.252,.126,1.253,toast)
  for j in range(7):box(a,3.651,1.839+j*.141,.263,.066,.024,foil)
 for x in [-1.055,1.062]:
  for k in range(3):
   a=x+.177*(k-1)
   post(a,-.493,1.093,.273,.031,toast)
   for h in [1.102,1.32]:post(a,-.493,h,.034,.084,elm)
   post(a,-.493,1.134,.176,.073,pick([sea,berry,rope]))
 part('Clock wheels and spools')
 lamps([-1.766,1.762])
gilt=foil
for name,build in [('Registrar',registrar),('Tannery',tanner),('Workshop',hobb)]:
 build()
 for o in S.objects:o.modifiers.clear()
 b.ops.export_scene.gltf(filepath=str(here/(name+'.glb')),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
 for o in list(S.objects):b.data.objects.remove(o,do_unlink=True)
