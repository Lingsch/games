# From this folder, run blender -b -P shop.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
exec(Path('placements.py').read_text())
celery=mat('Apple green','538544');porcelain=mat('Cornflower blue','376999');plum=mat('Mulberry','85335c')
# In Blender +Y points to the back of the shop. The game uses -Z.
box(0,0,-.12,10.22,8.22,.21,beam)
for j in range(22):
 y=(j-10.5)*8/22;a=-5
 for q in [-3+.74*(j%3),.78*(j%3),2.4+.83*(j%3),5]:
  box((q+a)/2,y,-.03,q-a-.009,.356,.06,pick(wood))
  a=q
part('Oak floor')
rug(0,-2.94,2.08,1.26,leaf)
place('threshold_mat','decor.rug','wool')
rug(0,-.98,3.55,1.24,spruce)
place('counter_mat','decor.rug','wool')
for i in range(4):
 w,d=[(10,4),(8,5)][i%2]
 box(0,d+.07,1.68,w+.1,.14,3.36,wall)
 for j in range(w*3):
  box((j+.5)/3-w/2,d-.044,.49,.325,.084,.98,spruce if j%4 else leaf)
 for z,h,m in [(.1,.18,beam),(.96,.12,toast),(1.06,.042,foil),(3.17,.3,beam),(2.99,.07,elm)]:
  box(0,d-.105,z,w,.14,h,m)
 for x in [-w/2+.12,-w*.28,w*.28,w/2-.12]:
  box(x,d-.113,1.67,.182,.19,3.34,beam)
  for z in [1.05,2.9]:box(x,d-.117,z,.24,.25,.112,elm)
 if i==2:
  box(0,d-.16,1.18,1.87,.205,2.36,beam)
  part('Door frame').rotation_euler.z=-pi
  for j in range(7):box((j-3)*.218,d-.28,1.12,.21,.11,2.24,leaf)
  for z in [.27,1.91]:box(0,d-.36,z,1.58,.085,.12,toast)
  disk(.56,d-.413,1.03,.082,.088,foil)
  place('shop_door','building.door','wood','fixture',yaw=-pi,pivot='hinge',
        origin=(-.763,0,3.72),actions=['open'],collision='existing',
        ref='in_store.exit',notes='Existing exit stays active. Proposed local +Y swing 0 to 90 degrees inward. Keep 1.6 m clear and verify wall cutout before enabling motion.')
 if i%2:
  for x in [-1.22,1.22]:
   box(x,d-.085,2,1.68,.12,1.79,beam)
   for a in [-1,1]:
    for k in [-1,1]:box(x+.375*a,d-.16,2+.397*k,.696,.05,.743,lamp)
   box(x,d-.217,1.13,1.93,.39,.115,elm)
   for j in range(7):
    xx=x+(j-3)*.239;m=celery if j%2 else milk
    box(xx,d-.27,2.797,.239,.295,.24,m)
    disk(xx,d-.396,2.695,.12,.045,m)
   side='east' if i==1 else 'west'
   bay=side+('_south' if x<0 else '_north')
   part(bay+'_wall').rotation_euler.z=-pi/2*i
   for j in [-1,1]:
    urn(x+j*.59,d-.253,1.19,.105,.22,pot)
    spray(x+j*.59,d-.253,1.41,.16,.32,[leaf,sage,pear])
    place(bay+('_left' if j<0 else '_right'),'decor.planter','ceramic',yaw=-pi/2*i)
 if i==0:part('Back')

# Bins low enough to keep the stock and shopkeeper in sight.
box(0,1,.516,4.32,.74,1.032,spruce)
for z,h,m in [(.104,.17,beam),(.22,.044,foil),(.947,.072,elm),(1.036,.124,toast)]:
 box(0,1,z,4.48,.838,h,m)
for j in range(7):
 x=(j-3)*.612
 box(x,.602,.58,.578,.086,.59,elm)
 box(x,.55,.58,.49,.05,.502,leaf)
 box(x,.513,.58,.282,.026,.282,quince,pi/4)
 disk(x,.484,.58,.117,.036,spruce)
 disk(x,.449,.58,.079,.049,paper)
place('orchard_counter','shop.counter','wood','furniture',collision='existing',
      ref='places.js buildInterior store P.counter at (0,-1)')
for i in range(3):
 fruit=['apple','green_fruit','orange_fruit'][i]
 key=fruit+'_bin'
 x=-1.878+i*.458
 box(x,1,1.15,.438,.592,.104,pine)
 for s in [-1,1]:
  box(x,1+s*.3,1.202,.445,.044,.191,elm)
  box(x+s*.21,1,1.21,.035,.62,.222,toast)
 box(x,.666,1.211,.197,.025,.089,paper)
 pos=place(key,'shop.fruit_bin','wood','container',support='orchard_counter',
           notes='Use bins.proxies.json base and four sides. Keep opening clear.')
 bin_proxy(key,pos,x)
 for k in range(8):
  # Rest the top pair in the gaps between rows, clear of the leaves.
  side=1 if k%2 else -1
  a=x+side*.094 if k<6 else x
  q=1+(k//2-1)*.18 if k<6 else 1+side*.09
  z=1.306 if k<6 else 1.454
  oval(a,q,z,.093,.101,.104,[redwax,pear,peach][i])
  lance(a,q,z+.083,side*.083,.017,.054,.034,leaf)
  place(f'{fruit}_{k+1:02}', 'food.'+fruit,'fruit',support=key,
        item='f_apple' if i==0 else None,
        notes='Display only until Gameplay assigns stock. Never alias in_store_i10.')
# Brass beam scale, two pans, weights and stacked ribbon-bound parcels.
x=1.48
post(x,1,1.1,.082,.24,beam)
post(x,1,1.18,.74,.041,foil)
oval(x,1,1.93,.076,.076,.076,quince)
rail(x-.363,1,1.839,x+.363,1,1.839,.035,foil)
for a in [x-.346,x+.346]:
 for k in range(3):
  t=2*pi*k/3
  rail(a,1,1.84,a+.16*cos(t),1+.16*sin(t),1.419,.009,iron)
 vsl(a,1,1.33,[(0,.05),(.085,.182),(.095,.159),(.029,.038)],foil,12)
place('beam_scale','shop.scale','brass','fixture',support='orchard_counter')
for j in range(2):
 z=1.164+j*.131
 box(.896,.998,z,.342,.411,.126,paper if j else plum)
 box(.896,.998,z,.039,.418,.136,rope)
 box(.896,.998,z,.349,.042,.135,rope)
 place(['parcel_lower','parcel_upper'][j],'shop.parcel','paper',
       support=['orchard_counter','parcel_lower'][j])
for i,x in enumerate([-3.6,-.4,2.8]):
 box(x,3.931,1.31,1.622,.13,2.62,beam)
 for k in [-1,1]:
  box(x+k*.784,3.746,1.318,.093,.49,2.636,toast)
  box(x+k*.784,3.488,1.318,.061,.037,2.62,elm)
 for h in [.515,1.115,1.71,2.315,2.64]:
  box(x,3.726,h-.041,1.673,.493,.082,elm)
  box(x,3.467,h-.039,1.69,.039,.032,foil)
 unit=['remedies','linen','stoneware'][i]
 place(unit,'shop.shelf','wood','furniture',collision='existing',
       ref=f'places.js buildInterior store P.shelf[{i}]')
 for j in [-1,1]:
  a=x+j*.364
  box(a,3.64,.268,.695,.355,.343,leaf)
  box(a,3.447,.27,.195,.018,.099,foil)
  disk(a,3.418,.27,.03,.05,beam)
  place(unit+('_left' if j<0 else '_right'),'shop.drawer','wood','container',
        parent=unit,pivot='slide',actions=['open','close'],
        notes='Local +Z slide 0 to 0.28 m. Keep 0.35 m clear in front.')
 for j in range(5):
  a=x+(j-2)*.291
  if i==0:
   m=pick([jade,amber,plum]);scale=u(.81,1.31)
   vsl(a,3.67,1.71,[(h*scale,r*scale) for h,r in [(0,.076),(.022,.09),(.21,.09),(.263,.038),(.35,.038),(.359,.052),(.384,.052),(.384,.028),(.33,.028)]],m,10)
   post(a,3.67,1.71+.075*scale,.11*scale,.092*scale,paper)
   place(f'bottle_{j+1}','shop.bottle','glass',support=unit)
   post(a,3.67,1.71+.38*scale,.047*scale,.028*scale,rope)
   place(f'cork_{j+1}','shop.stopper','cork',parent=f'bottle_{j+1}')
  if i==1:
   for k in range(3):
    tube([(a,3.844,1.815+.18*k),(a,3.511,1.815+.18*k)],.092,[linen,plum,porcelain,quince,jade][(j+k)%5],10)
    disk(a,3.491,1.815+.18*k,.035,.025,cream)
    place(f'bolt_{j+1}_{k+1}','shop.bolt','linen',support=unit if not k else f'bolt_{j+1}_{k}')
  if i==2:
   urn(a,3.683,1.71,.131,u(.244,.496),[porcelain,pot,milk][j%3])
   place(f'pot_{j+1}','shop.pot','ceramic',support=unit)
 for j in range(4):
  a=x+(j-1.5)*.371
  box(a,3.736,2.431,.344,.34,.219,pick([linen,celery,paper]))
  box(a,3.56,2.431,.057,.022,.219,berry)
  place(f'{unit}_pack_{j+1}','shop.pack','paper',support=unit)
for x in [-2,1.2]:
 rack='herbs_west' if x<0 else 'herbs_east'
 for j in range(3):
  a=x+(j-1)*.301
  rail(a,3.685,2.85,a,3.685,2.458+.1*(j%2),.014,rope)
  for k in range(8):
   t=k*pi/4
   lance(a,3.685,2.495+.1*(j%2),.16*cos(t),.168*sin(t),-u(.24,.492),.061,pick([moss,leaf,sage]))
  ring(a,3.685,2.469+.1*(j%2),.049,.016,redwax,8)
  place(f'{rack}_bundle_{j+1}','shop.herbs','plant',support=rack)
 box(x,3.793,2.86,1.234,.32,.081,toast)
 place(rack,'shop.rail','wood','fixture')
 for k in range(4):
  a=x+(k-1.5)*.251
  box(a,3.861,1.44,.231,.14,.385,[plum,porcelain,leaf,berry][k])
  box(a,3.775,1.38,.238,.038,.034,foil)
  place(f'{rack}_sample_{k+1}','shop.sample','cloth')
for x in [-3.41,3.41]:
 side='west' if x<0 else 'east'
 lantern(x,2.84,2.197,.192)
 place(side+'_lamp','shop.lantern','iron','fixture',parent=side+'_mount',
       notes='Remove emissive glass with lantern. No additional runtime light.')
 post(x,2.84,2.58,.58,.023,iron)
 rail(x,2.84,3.137,x,3.905,3.137,.059,beam)
 place(side+'_mount','shop.bracket','wood','fixture')
save_placements()
for o in S.objects:o.modifiers.clear()
b.ops.export_scene.gltf(filepath=str(here/'shell.glb'),export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
