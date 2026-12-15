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
 if k==0:
  # Household accounts: a brass counting frame, folded statements and wax.
  trim(1.963,3.284,1.931,1.466,1.398,walnut)
  for j in range(5):
   z=1.47+j*.222
   rail(1.34,3.113,z,2.577,3.113,z,.018,foil)
   for t in range(8):
    x=1.424+t*.115+(.269 if t>=([3,6,1,4,2][j]) else 0)
    oval(x,3.112,z,.053,.084,.081,[ivory,redwax][t//4])
  for j in range(4):book(-1.669,3.106,1.021+j*.147,.481,[leaf,port,night,toast][j])
  trim(0,2.529,2.107,1.186,.837,leaf)
  for a in [-1,1]:
   seal(a*.239,2.422,2.119,.188,port)
   candle(a*.891,2.48,1.592,.287)
  part('Counting frame and family seals')
 elif k==1:
  # Kingsroad lamp keeper's chart and four lamps of different sizes.
  trim(0,2.504,2.082,1.411,.801,paper)
  points=[(-.543,1.891),(-.308,2.115),(-.041,2.027),(.265,2.222),(.54,2.204)]
  for (x,z),(u1,v) in zip(points,points[1:]):rail(x,2.39,z,u1,2.39,v,.024,indigo)
  for x,z in points:disk(x,2.359,z,.046,.04,foil)
  for j in range(4):
   x=-3.647+j*.352
   lantern(x,3.014,2.104,.091+.019*j)
   rail(x,3.014,2.646,x,3.279,2.839,.02,iron)
  box(-3.104,3.125,2.85,1.531,.475,.095,beam)
  for j in range(3):
   x=1.515+.36*j
   bottle(x,3.132,2.098,[sea,amber,leaf][j],1.067)
  for a in [-1,1]:candle(.878*a,2.481,1.592,.257)
  part('Road survey and lamp collection')
 else:
  # Colour cards and hanging lengths of freshly rinsed cloth.
  rail(-3.831,3.112,2.791,-2.331,3.112,2.791,.042,elm)
  for j in range(5):
   cloth(-3.689+.293*j,3.08,2.791,.272,.531+.068*(j%3),dyes[j],False)
  for j in range(2):
   z=1.249+.673*j
   box(1.902,3.238,z,1.496,.409,.088,toast)
   for i in range(5):
    x=1.343+i*.281
    urn(x,3.176,z+.045,.122,.294+.084*((i+j)%2),dyes[(i+2*j)%5])
    box(x,3.041,z+.17,.107,.031,.093,paper)
  for i in range(5):
   x=(i-2)*.361
   post(x,2.489,1.587,.294,.084,dyes[i],8)
   for z in [1.59,1.862]:post(x,2.489,z,.034,.115,elm,8)
  part('Pigments and thread')
dyes=[indigo,teal,quince,russet,plum]
def cloth(x,y,z,w,h,m,far):
 # Raised folds, an ivory woven border and dipped lower hem.
 n=3 if far else 8
 for i in range(n):
  a=x+w*((i+.5)/n-.5);b=y+.034*cos(i*pi*.719)
  l=h+.025*sin(i*.947)
  box(a,b,z-l/2,w/n+.003,.072,l,m)
  if not far:
   for t in [.061,.121]:box(a,b-.04,z-l+t,w/n+.001,.022,.029,ivory)
 if not far:
  for a in [-.32,.32]:box(x+a*w,y-.045,z+.036,.044,.106,.161,elm)
def outside(k,m,far):
 if k==0:
  # Mott's existing projecting porch has posts on both sides.
  for s in [-1,1]:
   x=s*1.932;y=-3.952
   box(x,y,.318,.766,.678,.407,stone[0])
   box(x,y,.535,.83,.72,.092,ivory)
   urn(x,y,.582,.291,.465,port)
   post(x,y,1.023,.369,.063,toast)
   oval(x,y,1.51,.378,.354,.407,leaf)
   oval(x,y,1.909,.261,.253,.28,sage)
   if not far:
    seal(x,y-.358,.321,.134,port)
    for j in range(10):
     a=j*tau/10
     oval(x+.296*cos(a),y+.267*sin(a),1.482+.097*cos(3*a),.117,.115,.148,[leaf,mossy,sage][j%3])
    ring(x,y,.874,.287,.021,gilt,16)
  x=1.348;y=-4.006
  post(x,y,.072,1.46,.073,beam)
  post(x,y,1.394,.132,.143,foil)
  lantern(x,y,1.517,.166)
 elif k==1:
  # A lamp stand on each side of the porch. The lower one carries oil flasks.
  for s in [-1,1]:
   x=s*2.692;y=-4.173
   post(x,y,.092,2.287,.091,beam,8)
   for z in [.118,.569,2.198]:post(x,y,z,.124,.142,iron,8)
   box(x,y,2.423,1.205,.169,.163,ocean)
   for t in [-1,1]:
    a=x+t*.422
    rail(x,y,1.984,a,y,2.389,.038,elm)
    post(a,y,2.498,.093,.138,foil,8)
    lantern(a,y,2.581,.151)
   if s<0:
    barrel(x,y,.129,.379,.799)
    if not far:
     for j in [-1,1]:bottle(x+j*.146,y-.116,.937,amber,1.022)
   else:
    box(x,y,.448,1.356,.548,.129,toast)
    for j in [-1,1]:
     box(x+j*.537,y,.269,.123,.455,.421,beam)
     if not far:box(x+j*.537,y,.722,.125,.131,.598,elm)
    if not far:
     for j in range(3):box(x,y+.204,.699+.124*j,1.237,.066,.112,ocean)
 else:
  # Dye yard in front of the existing veranda.
  y=-4.954
  for x in [-3.183,-1.521]:
   post(x,y,.108,2.334,.067,beam,8)
   post(x,y,2.282,.177,.091,foil,8)
  rail(-3.23,y,2.342,-1.474,y,2.342,.042,rope)
  for j in range(3):
   cloth(-2.889+.53*j,y-.027,2.326,.477,1.404+.146*(j%2),dyes[j*2],far)
  for j in range(2):
   x=1.822+j*.893;h=.698+.156*j
   barrel(x,y,.105,.399,h)
   post(x,y,.111+h,.024,.339,dyes[1+j*2],14)
   ring(x,y,.152+h,.353,.042,elm,14)
   if not far:
    rail(x,y,h+.108,x+.183,y+.191,h+.931,.026,pine)
    box(x,y-.387,.591,.228,.039,.283,dyes[1+j*2])
  lantern(-1.521,y,2.461,.147)
 part('Doorstep')
gilt=foil
for k,(key,name,m) in enumerate([('houseD','Mott',port),('wenlock','Wenlock',indigo),('houseE','Dyer',russet)]):
 for mode in ['room','near','far']:
  random.seed(104+k)
  if mode=='room':inside(k,m)
  else:outside(k,m,mode=='far')
  for obj in S.objects:obj.modifiers.clear()
  b.ops.export_scene.gltf(filepath=str(here/(key+'-'+mode+'.glb')),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
  for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
