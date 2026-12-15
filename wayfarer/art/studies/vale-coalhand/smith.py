# From this folder, run blender -b -P smith.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
# Blender +Y is north in the shop, game -Z. The room is 9 by 8 metres.
ash=[mat('Slate '+h,h) for h in ['635c64','706872','817579','746e76','6c6772']]
granite=[mat('Granite '+h,h) for h in ['9e9492','8a8589','a19694','b0a19a']]
oxide=mat('Red oxide','a53523'); brass=mat('Old brass','bd7933');steel=mat('Gunmetal','404456')
box(0,0,-.15,9.27,8.27,.24,coal)
for j in range(12):
 a=-4.5
 while a<4.49:
  q=min(4.5,a+(.48 if j%2 and a==-4.5 else 1))
  box((a+q)/2,(j-5.5)*2/3,-.049,q-a-.018,.647,.098,pick(ash))
  a=q
part('Flagstone floor')
for i in range(4):
 w,d=[(9,4),(8,4.5)][i%2]
 box(0,d+.12,1.66,w+.16,.24,3.32,steel)
 for j in range(9):
  for k in range(w+1):
   a=max(-w/2,-w/2+k-.5*(j%2));q=min(w/2,-w/2+k+1-.5*(j%2))
   if q>a:box((a+q)/2,d-.027,.184+j*.37,q-a-.022,.085,.352,pick(granite if j>2 else ash))
 for z,h,m in [(.132,.25,iron),(1.096,.09,slate),(3.137,.309,beam),(2.964,.045,brass)]:
  box(0,d-.103,z,w,.145,h,m)
 for x in [-w/2+.137,-w*.263,w*.263,w/2-.137]:
  box(x,d-.121,1.677,.231,.189,3.354,beam)
  for z in [.348,1.096,2.794,3.055]:
   box(x,d-.139,z,.264,.224,.139,iron)
   disk(x,d-.264,z,.033,.039,silver)
 if i==2:
  box(0,d-.152,1.191,1.818,.225,2.382,coal)
  for k in range(7):box((k-3)*.226,d-.302,1.134,.219,.11,2.268,toast)
  for z in [.305,1.989]:
   box(0,d-.382,z,1.536,.071,.142,iron)
   for k in [-1,0,1]:disk(.65*k,d-.431,z,.036,.028,silver)
  disk(.54,d-.432,1.02,.092,.092,brass)
 if i%2:
  for x in [-1.075,1.075]:
   box(x,d-.137,2.036,1.45,.146,1.674,iron)
   for a in [-1,1]:
    for k in [-1,1]:box(x+.316*a,d-.216,2.039+.368*k,.556,.05,.682,lamp)
   for k in [-1,0,1]:box(x+.315*k,d-.255,2.023,.032,.036,1.536,iron)
   box(x,d-.179,1.174,1.611,.355,.12,beam)
 if i==3:
  x=-2.91
  for a in [x-.208,x+.208]:box(a,d-.165,1.937,.095,.124,1.542,elm)
  for z in [1.53,2.3]:
   for a in [x-.193,x+.193]:
    arc(a,d-.269,z,.132,2.66,6.76,.035,iron,20)
    disk(a,d-.31,z+.072,.026,.069,brass)
 part(['North masonry','East windows','Street door','West windows'][i]).rotation_euler.z=-i*pi/2
# Fire and flicker are already supplied by the game at (-3.1,1.1,-2.8).
x,y=-3.1,2.8
box(x,y,.448,1.89,1.5,.896,coal)
for j in range(4):
 for k in range(5):
  box(x+(k-2)*.387,y-.711,.111+.214*j,.372,.183,.201,pick([brick,oxide,toast,beam]))
for k in [-1,1]:
 box(x+.92*k,y,1.024,.152,1.61,.251,iron)
 box(x+.882*k,y+.499,1.69,.206,.348,1.41,steel)
 for j in range(6):
  box(x+.886*k,y-.27*j+.641,1.158,.18,.24,.073,brick)
box(x,y+.742,1.714,1.668,.18,1.538,coal)
box(x,y,.91,2.04,1.655,.146,slate)
box(x,y-.804,.946,2.105,.095,.167,iron)
for i in range(9):disk(x+(i-4)*.236,y-.869,.947,.03,.046,brass)
for i in range(9):
 for j in range(7):
  a=(i-4)*.185;q=(j-3)*.21
  m=pick([fire,honey,flame]) if a*a+q*q<.179 else pick([coal,slate,coal,oxide])
  oval(x+a+u(-.033,.033),y+q,.999,.132,.149,u(.078,.146),m)
# Flared copper hood and riveted chimney bands.
for h,w,d,m in [(2.097,2.155,1.67,iron),(2.205,2.073,1.598,brass),(2.864,.914,.821,iron),(3.17,.826,.735,coal)]:
 box(x,y,h,w,d,.152 if h<3 else .527,m)
vs=[(x+i*w,y+j*d,h) for w,d,h in [(1.047,.804,2.201),(.405,.359,2.89)] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
add(vs,[(k,(k+1)%4,(k+1)%4+4,k+4) for k in range(4)],steel)
for k in [-1,0,1]:rail(x+k*.935,y-.825,2.229,x+k*.337,y-.354,2.85,.043,brass)
for j in range(11):disk(x+(j-5)*.191,y-.852,2.107,.028,.042,silver)
part('Coal bed and copper hood')
# Wheelwright wall. A pair of unfinished rims surrounds the completed wheel.
lite=False
wheel(.04,3.592,1.846,.862,True)
for a,r in [(-1.396,.441),(1.429,.414)]:
 hoop(a,3.674,1.889,r,.043,iron)
 box(a,3.72,2.313,.173,.314,.103,toast)
 disk(a,3.546,2.323,.049,.06,brass)
for k in range(12):
 t=k*pi/6
 disk(.04+.849*cos(t),3.54,1.846+.849*sin(t),.028,.042,silver)
box(.04,3.698,.775,3.42,.188,.135,beam)
for k in range(10):
 a=(k-4.5)*.312
 box(a,3.587,.656,.271,.047,.341,pick([oxide,linen,sea]))
 box(a,3.551,.609,.27,.024,.045,cream)
 disk(a,3.528,.794,.025,.071,brass)
part('Wheel work and order tags')
lite=True
# Service counter with an iron apron and inset copper panels.
box(1.5,-1.5,.505,2.956,.74,1.01,beam)
for j in range(5):
 x=.337+j*.582
 box(x,-1.892,.554,.549,.071,.706,oxide)
 box(x,-1.937,.554,.458,.031,.578,toast)
 box(x,-1.965,.554,.306,.033,.306,iron,pi/4)
 disk(x,-1.991,.554,.099,.041,brass)
 disk(x,-2.018,.554,.048,.034,coal)
for z,h,m in [(.136,.164,iron),(.943,.085,brass),(1.041,.114,elm)]:box(1.5,-1.5,z,3.074,.854,h,m)
for x in [.088,2.912]:
 box(x,-1.5,1.059,.131,.883,.093,steel)
 for y in [-1.82,-1.18]:post(x,y,1.105,.018,.032,brass,8)
for x in [.372,.703]:
 for j in range(3):
  box(x,-1.5,1.135+j*.078,.284,.43,.072,silver if j%2 else steel)
book(2.581,-1.48,1.169,.349,berry)
part('Coalhand counter')
for x in [-1.676,1.802]:
 lantern(x,3.236,2.25,.158)
 post(x,3.236,2.855,.307,.025,iron)
 rail(x,3.236,3.155,x,3.96,3.155,.061,beam)
part('Lanterns')
for o in S.objects:o.modifiers.clear()
b.ops.export_scene.gltf(filepath=str(here/'shell.glb'),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
