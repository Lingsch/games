# From this folder, run blender -b -P homes.py. Reuse the Vale carpentry library.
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
 box(0,0,-.126,w+.22,7.2,.195,beam)
 for j in range(21):
  a=-w/2;y=(j-10)/3
  for q in [-w*.337+.59*(j%3),-.77+.69*(j%3),w*.18+.565*(j%3),w/2]:
   box((q+a)/2,y,-.039,q-a-.01,.325,.078,pick(wood))
   for x in (a+.07,q-.07):post(x,y,0,.004,.013,iron,5)
   a=q
 part('Oak boards')
 for i in range(4):
  W,Y=[(w,3.5),(7,w/2)][i%2]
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
   for x in [-2.715,2.715]:
    trim(x,Y-.112,2.128,1.199,1.497,accent)
    seal(x,Y-.214,2.128,.358,accent)
  part(['North','East','Door','West'][i]).rotation_euler.z=-i*pi/2
 rug(0,-2.882,1.979,1.043,accent)
 part('Threshold')
mist=mat('Mist blue','5b96bc')
mossy=mat('Fern','32674c')
clay=mat('Red sail','c45132')
def candle(x,y,z,h):
 post(x,y,z,.036,.087,foil,8)
 post(x,y,z+.036,h,.054,ivory,8)
 oval(x,y,z+h+.09,.033,.033,.071,honey)
def gameboard(x,y,z):
 box(x,y,z,.753,.574,.046,walnut)
 for i in range(6):
  for j in range(4):
   xx=x+.113*(i-2.5);yy=y+.113*(j-1.5)
   box(xx,yy,z+.028,.111,.111,.017,linen if (i+j)%2 else leaf)
   if (i+j)%2 and j in [0,3]:post(xx,yy,z+.037,.046,.047,redwax if j else milk,8)
def cards(x,y,z,r):
 for i in range(4):
  a=r+i*.22
  box(x+i*.081,y+.031*sin(i),z+i*.008,.14,.197,.009,milk,a)
  box(x+i*.081,y+.031*sin(i),z+.006+i*.008,.071,.071,.005,berry,a+.785)
def pip(x,y,z,s):
 box(x,y,z,s,.068,s,milk)
 for a,b1 in [(0,0),(-1,-1),(1,1),(-1,1),(1,-1)]:
  disk(x+s*.29*a,y-.044,z+s*.29*b1,s*.076,.023,ink)
def boat(x,y,z,r):
 # Painted riverboat resting on an oak cradle.
 for i in [-1,1]:box(x+i*.286*r,y,z+.07*r,.098*r,.31*r,.14*r,toast)
 for i in range(3):
  box(x,y,z+(.137+.065*i)*r,(.86+.126*i)*r,.25*r,.068*r,[sea,ocean,foil][i])
 for a in [-1,1]:
  rail(x+a*.48*r,y,z+.142*r,x+a*.642*r,y,z+.356*r,.048*r,toast)
 post(x,y,z+.25*r,.909*r,.022*r,beam,8)
 for a,m in [(1,milk),(-1,clay)]:
  v=[(x+a*r*.049,y,z+.361*r),(x+a*r*.463,y,z+.361*r),(x+a*r*.049,y,z+(.893+.124*a)*r)]
  add(v,[(0,1,2)] if a>0 else [(2,1,0)],m)
 box(x+.091*r,y,z+1.094*r,.191*r,.042*r,.089*r,redwax)
def table(x,y,w,m):
 for i in [-1,1]:
  for k in [-1,1]:
   post(x+i*(w*.5-.102),y+k*.234,.067,.602,.063,beam,8)
 box(x,y,.61,w,.65,.112,m)
 for i in range(3):box(x,y+i*.221,.704,w+.077,.216,.083,elm)
def inside(k,m):
 shell(8,m,[wall,milk,ivory][k])
 rug(1.409,-.418,3.424,1.707,m)
 rug(-2.01,1.517,.972,2.643,m)
 for s in [-1,1]:
  for j in range(6):box(s*.896,2.608,.124+j*.237,.348,.149,.213,pick([toast,brick,oak]))
 for j in range(4):
  for t in range(5):box((t-2)*.407,2.605,1.729+.239*j,.392,.056,.214,pick([toast,brick,oak]))
 box(0,2.533,1.528,2.39,.144,.113,m)
 box(0,2.449,1.562,2.4,.044,.027,gold)
 part('Hearth and runner')
 # Above the headboard, match the stitching to each household.
 trim(-3.11,3.343,1.558,1.305,1.338,m)
 for t in [-1,0,1]:seal(-3.11+t*.347,3.232,1.615-.172*abs(t),.189,m)
 for x in [-1.505,1.505]:
  lantern(x,2.904,2.165,.137)
  post(x,2.904,2.747,.381,.017,iron)
  rail(x,2.904,3.113,x,3.495,3.113,.042,beam)
 part('Woven panel and lamps')
 if k==0:
  for j in range(7):candle((j-3)*.275,2.511,1.586,.155+.082*(j%3))
  trim(1.932,3.344,1.928,1.513,1.797,leaf)
  for j in range(3):
   x=1.467+.46*j
   rail(x,3.11,1.329,x,3.11,2.284,.02,sage)
   bloom(x,3.089,2.263,.166,[quince,milk,rose][j])
   for t in [-1,1]:lance(x,3.097,1.641,.189*t,-.016,.284,.057,pear)
  box(-1.606,3.188,2.342,.861,.428,.102,elm)
  for j in range(3):urn(-1.879+.26*j,3.141,2.395,.104,.232+.065*(j%2),[blue,jade,milk][j])
 elif k==1:
  trim(1.87,3.339,1.99,1.419,1.725,slate)
  for j in range(2):
   for t in range(4):
    for i in range([3,5,2,4,5,2,4,1][j*4+t]):
     rail(1.328+.596*j+.079*i,3.223,1.453+.334*t,1.36+.596*j+.079*i,3.223,1.632+.334*t,.012,milk)
  for a in [-1,1]:
   pip(a*.279,2.55,2.099,.416)
   pitcher(a*.824,2.575,1.594,.123,pot)
  box(-1.581,3.196,1.71,.921,.44,.088,elm)
  gameboard(-1.581,3.103,1.781)
 else:
  boat(0,2.535,1.611,.94)
  for j in range(2):
   z=1.305+j*.668
   box(1.84,3.249,z,1.485,.392,.083,toast)
   for i in range(8):
    x=1.253+i*.166;h=u(.32,.52)
    box(x,3.234,z+.04+h/2,.151,.326,h,pick([ocean,berry,leaf,toast]))
    for t in [.136,.271]:box(x,3.063,z+t,.145,.022,.034,foil)
  for j in range(6):
   a=-1.902+j*.127
   tube([(a,3.354,1.132),(a,3.354,1.703+u(0,.237))],.062,paper,8)
   post(a,3.354,1.422,.061,.066,redwax,8)
 part(['Tallow candles and embroidery','Holloway score board','Marsh boat and books'][k])
def outside(k,m,far):
 # -Y faces the street. The center remains clear for doors and return spawns.
 y=-(5.257 if k==0 else 4.097)
 for s in [-1,1]:
  x=s*(2.59 if k==0 else 2.316)
  if k==0:
   box(x,y,.394,1.895,.714,.578,toast)
   box(x,y,.679,1.97,.771,.111,m)
   for a in [-1,1]:
    box(x+.863*a,y-.366,.408,.107,.105,.553,beam)
    if far:
     post(x+.64*a,y,.733,.321,.168,pot,7)
     oval(x+.64*a,y,1.12,.23,.21,.17,leaf)
    else:garden(x+.64*a,y,.733,.192,.328,pot,[quince,milk,coral])
   if s<0:
    for i in range(3):candle(x+(i-1)*.223,y,.74,.224+.094*(i%2))
   elif far:oval(x,y,.935,.337,.191,.204,slate)
   else:cat(x,y,.755,.914,slate)
   if not far:
    for i in range(7):box(x+(i-3)*.226,y-.371,.417,.196,.046,.406,elm)
  elif k==1:
   if s<0:
    table(x,y,1.591,m)
    if not far:
     gameboard(x,y,.778)
     cards(x-.68,y,.777,.14)
     pitcher(x+.602,y,.756,.103,leaf)
    for a in [-1,1]:
     post(x+a*.757,y+.224,.137,2.337,.06,beam,8)
    for j in range(7):
     a=x+(j-3)*.255;c=m if j%2 else ivory
     box(a,y+.214,2.458,.256,1.354,.11,c)
     box(a,y-.441,2.327,.255,.063,.212,c)
     if not far:disk(a,y-.443,2.218,.127,.066,c)
   else:
    barrel(x,y,.129,.398,.871)
    pip(x,y-.383,.641,.368)
    if not far:box(x,y,1.043,.632,.439,.076,elm);cards(x-.146,y,1.091,-.34)
  else:
   if s<0:
    barrel(x,y,.12,.363,.676)
    spray(x,y,.806,.567,.96,[leaf,pear,sage],16)
    if not far:
     for j in range(5):
      a=x+.122*(j-2);h=1.331+.145*(j%3)
      rail(x,y,.777,a,y,h,.018,leaf);post(a,y,h,.221,.046,toast,7)
   else:
    table(x,y,1.747,m)
    boat(x,y,.751,1.15)
    if not far:
     for j in range(3):ring(x-.679,y,.772+j*.048,.144,.026,rope,12)
 # Lantern standards stand just outside each planted box or bench.
 x=[-1.437,1.406,1.315][k]
 post(x,y,.094,1.582,.076,beam,8)
 post(x,y,.121,.219,.141,m,8)
 post(x,y,1.533,.116,.123,foil,8)
 lantern(x,y,1.644,.173)
 part('Doorstep')
for k,(key,name,m) in enumerate([('houseB','Tallow',ocean),('houseB2','Holloway',mossy),('houseC','Marsh',ochre)]):
 for mode in ['room','near','far']:
  random.seed(101+k)
  if mode=='room':inside(k,m)
  else:outside(k,m,mode=='far')
  for obj in S.objects:obj.modifiers.clear()
  b.ops.export_scene.gltf(filepath=str(here/(key+'-'+mode+'.glb')),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
  for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
