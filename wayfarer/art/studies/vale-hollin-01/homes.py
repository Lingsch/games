# From this folder, run blender -b -P homes.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
exec(Path('placements.py').read_text())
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
  if i==2:
   for sign in [-1,1]:box(sign*(W/4+.405),Y+.079,1.68,W/2-.73,.158,3.36,plaster)
   box(0,Y+.079,2.8,1.54,.158,1.12,plaster)
  else:box(0,Y+.079,1.68,W+.08,.158,3.36,plaster)
  if logs:
   for k in range(12):box(0,Y-.024,.139+.276*k,W,.072,.261,pick([oak,toast,wood[4]]))
  else:
   for k in range(3*W):
    if i==2 and abs((k+.5)/3-W/2)<.94:continue
    box((k+.5)/3-W/2,Y-.043,.531,.324,.079,1.062,accent if k%3 else beam)
  for z,h,m in [(.132,.19,beam),(1.04,.107,elm),(1.12,.044,foil),(3.181,.352,beam),(2.966,.062,accent)]:
   if i==2 and z<2:
    for sign in [-1,1]:box(sign*(W/4+.41),Y-.081,z,W/2-.82,.131,h,m)
   else:box(0,Y-.081,z,W,.131,h,m)
  for x in [-W/2+.12,-W*.268,W*.268,W/2-.12]:
   box(x,Y-.096,1.682,.187,.182,3.364,beam)
   for z in [.184,1.065,2.847]:
    box(x,Y-.109,z,.221,.219,.143,accent)
    disk(x,Y-.236,z,.035,.047,foil)
  if i==2:
   for sign in [-1,1]:box(sign*.844,Y-.136,1.193,.143,.194,2.386,beam)
   box(0,Y-.136,2.315,1.61,.194,.143,beam)
   part('Door surround').rotation_euler.z=-pi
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
  if i==2:
   place('entry_leaf','building.door','wood','fixture',yaw=-pi,pivot='hinge',
         origin=(-.77,0,3.246),actions=['open'],collision='existing',ref='in_'+key+'.exit',
         notes='Local +Y, 0 to 90 degrees inward. Keep 1.6 m clear. Current game uses the exit trigger.')
   continue
  part(['North','East','Door','West'][i]).rotation_euler.z=-i*pi/2
 rug(0,-2.882,1.979,1.043,accent)
 place('threshold','decor.rug','wool')
mist=mat('Mist blue','5b96bc')
mossy=mat('Fern','32674c')
clay=mat('Red sail','c45132')
def light_at(x,y,z,name,support,street=False):
 lantern(x,y,z,.155 if street else .132)
 place(name,'decor.lamp','brass','fixture',parent=support,
       notes='Keep luminous glass with frame.'+(' Toggle the matching street light with its frontage.' if street else ''))

def room_art():
 shell(9 if key=='school' else 8,accent,ivory if key=='mayor' else wall)
 rug(1.409,-.418,3.424,1.707,accent)
 place('supper_rug','decor.rug','wool')
 rug(-2.01,1.517,.972,2.643,accent)
 place('bed_runner','decor.rug','wool')
 for sign in [-1,1]:
  for j in range(6):box(sign*.896,2.608,.124+j*.237,.348,.149,.213,pick([toast,brick,oak]))
 for j in range(4):
  for t in range(5):box((t-2)*.407,2.605,1.729+.239*j,.392,.056,.214,pick([toast,brick,oak]))
 box(0,2.533,1.528,2.39,.144,.113,accent)
 box(0,2.449,1.562,2.4,.044,.027,gold)
 part('Fixed hearth surround')
 for side,x in [('left',-1.505),('right',1.505)]:
  post(x,2.904,2.747,.381,.017,iron)
  rail(x,2.904,3.113,x,3.495,3.113,.042,beam)
  part(side+'_bracket')
  light_at(x,2.904,2.165,side+'_lamp',None)
 if key=='mayor':
  # A relief of the green. Six cottages surround the village well.
  trim(-3.05,3.29,1.923,1.592,1.43,leaf)
  for j in range(6):
   x=-3.05+.504*cos(j*tau/6);z=1.92+.436*sin(j*tau/6)
   box(x,3.144,z,.18,.078,.134,ivory)
   for k in range(3):box(x,3.138,z+.078+.03*k,.24-.065*k,.102,.032,russet)
  seal(-3.05,3.16,1.907,.153,ocean)
  place('village_relief','decor.relief','wood','fixture')
  for j in range(2):
   z=1.426+.571*j
   label=['upper_register','lower_register'][1-j]
   box(1.895,3.19,z,1.37,.475,.094,toast)
   for s in [-1,1]:box(1.895+s*.633,3.2,z+.217,.092,.437,.369,elm)
   place(label,'decor.shelf','wood','fixture')
   for k in range(3):
    for h in range(2):
     x=1.535+.36*k
     book(x,3.18,z+.119+h*.144,.298,[port,leaf,indigo][(k+j+h)%3])
     box(x,2.964,z+.119+h*.144,.134,.018,.053,foil)
     ident=label+'_folio_'+str(k+1)
     place(ident+['_base','_top'][h],'office.folio','leather',support=label if h==0 else ident+'_base')
  seal(0,2.503,2.124,.364,port)
  part('Carved roundel')
 elif key=='school':
  # Moon phases over the bed. The game supplies the chalkboard to the right.
  trim(-3.53,3.289,1.873,1.571,1.074,night)
  for j in range(5):
   x=-4.06+j*.262
   disk(x,3.164,1.84+.19*sin(j*pi/4),.106,.038,ivory)
   if j!=2:disk(x+(j-2)*.032,3.139,1.84+.19*sin(j*pi/4),.099,.021,night)
  for j in range(9):disk(-4.12+j*.15,3.162,1.535,.019,.038,foil)
  place('moon_chart','school.moon_chart','wood','fixture')
  # A fixed mosaic lesson in fractions.
  for j in range(4):
   n=j+1
   for k in range(n):
    box(1.76*((k+.5)/n-.5),2.52,1.78+.188*j,1.76/n-.024,.068,.143,[quince,sea,clay,mist][(j+k)%4])
  part('Fraction tiles')
  for j in range(5):
   x=1.45+j*.365
   box(x,3.268,2.72,.318,.082,.304,indigo)
   for n in range(j+1):
    disk(x+(n%3-1)*.082,3.202,2.754-.092*(n//3),.033,.064,ivory)
   place('counting_tile_'+str(j+1),'school.dot_tile','wood','fixture')
 else:
  rail(-3.792,3.1,2.76,-2.305,3.1,2.76,.043,elm)
  part('Herb beam')
  for j in range(5):bundle(-3.651+j*.302,3.1,2.75,.43+.092*(j%3),'drying_'+str(j+1))
  for row in range(2):
   z=1.308+row*.627
   shelf='plant_shelf_'+str(row+1)
   box(1.903,3.183,z,1.369,.49,.094,toast)
   place(shelf,'decor.shelf','wood','fixture')
   for j in range(3):
    x=1.46+j*.446
    urn(x,3.16,z+.047,.146,.241,[pot,milk,sea][(j+row)%3])
    spray(x,3.16,z+.29,.182,.235,[leaf,sage,mossy])
    place(shelf+'_pot_'+str(j+1),'garden.planter','ceramic',support=shelf)
  for j in range(3):
   x=(j-1)*.617
   seal(x,2.519,2.11,.179,leaf)
  part('Mantel carving')

def bundle(x,y,z,h,name):
 post(x,y,z-.135,.15,.016,rope)
 for j in range(9):
  a=j*tau/9
  lance(x,y,z-.112,.144*cos(a),.144*sin(a),-h*(.7+.28*sin(a*3)),.047,[sage,mossy,leaf][j%3])
 ring(x,y,z-.173,.043,.016,quince,10)
 place(name,'garden.herbs','plant',notes='Remove the cord and dried stems together.')

def stand(x,y,w,h):
 for sign in [-1,1]:
  a=x+sign*(w/2-.092)
  box(a,y,.12+h*.5,.133,h*.068,h,elm)
  box(a,y,.249,.248,.298,.259,stone[1])
  post(a,y,h+.053,.091,.106,foil,8)
 box(x,y,h+.177,w+.12,.362,.114,accent)
 box(x,y,.596,w,.116,.119,elm)

def fixture(name,index):
 place(name,'village.'+name,'wood','fixture',collision='solid',notes=f'Proposed building-local collision footprint {index} in layout.json. Switch with frontage.')

def street_art(far):
 y=-depth
 if key=='mayor':
  stand(-2.52,y,1.926,2.19)
  trim(-2.52,y,1.48,1.743,1.216,port)
  for j in range(7):box(-3.319+j*.266,y,2.48,.261,.462,.121,russet if j%2 else clay)
  fixture('notice_board',0)
  light_at(-1.649,y,2.542,'green_lamp','notice_board',True)
  if not far:
   for j in range(3):
    x=-3.028+j*.51;z=1.519-.063*(j%2)
    box(x,y-.12,z,.425,.03,.663,paper)
    disk(x,y-.15,z+.282,.027,.035,foil)
    for k in range(4):box(x,y-.144,z+.154-k*.067,.291-.043*((k+j)%3),.019,.021,walnut)
    disk(x+.076,y-.157,z-.201,.066,.041,redwax)
    place('notice_'+str(j+1),'office.notice','paper',support='notice_board',notes='Decorative strokes only. No quest letter or clue binding.')
  for x in [1.812,3.321]:
   box(x,y,.338,.149,.589,.436,stone[1])
   box(x,y+.219,.885,.105,.115,.971,beam)
  for j in [-1,0,1]:box(2.566,y+j*.192,.613,1.853,.188,.128,elm)
  for j in range(3):box(2.566,y+.216,.84+j*.192,1.873,.113,.173,port)
  seal(2.566,y+.143,1.039,.19,leaf)
  fixture('meeting_bench',1)
 elif key=='school':
  stand(-2.444,y,1.741,2.02)
  for j in range(4):
   z=.876+.296*j
   rail(-3.214,y,z,-1.674,y,z,.024,foil)
  fixture('counting_frame',0)
  light_at(-1.666,y,2.254,'green_lamp','counting_frame',True)
  if not far:
   for j in range(4):
    for k in range(8):
     x=-3.058+.142*k+(.228 if k>=2*j+1 else 0)
     oval(x,y,.876+.296*j,.066,.107,.103,[clay,quince,ivory,sea][j])
     place(f'row_{j+1}_bead_{k+1}','school.bead','wood','fixture',parent='counting_frame',
           pivot='slide',notes='Local X, '+('0 to +0.228' if k<2*j+1 else '-0.228 to 0')+' m. Stop at adjacent bead or post.')
  # Compass rose and the four cardinal stars.
  stand(2.455,y,1.618,2.02)
  disk(2.455,y,1.396,.688,.137,indigo)
  for j in range(8):
   a=j*tau/8;r=.561 if j%2==0 else .439
   rail(2.455,y-.101,1.396,2.455+r*cos(a),y-.101,1.396+r*sin(a),.033,foil)
   disk(2.455+r*cos(a),y-.114,1.396+r*sin(a),.093 if j%2==0 else .057,.053,ivory)
  seal(2.455,y-.102,1.396,.188,clay)
  fixture('compass_rose',1)
 else:
  stand(-2.24,y,1.452,1.98)
  rail(-2.923,y,1.91,-1.558,y,1.91,.039,rope)
  fixture('drying_rack',0)
  light_at(-1.606,y,2.214,'green_lamp','drying_rack',True)
  if not far:
   for j in range(4):bundle(-2.722+.321*j,y,1.91,.795+.11*(j%2),'porch_bundle_'+str(j+1))
  for x in [1.776,2.637]:
   for t in [-1,1]:box(x,y+.193*t,.318,.121,.122,.39,toast)
  box(2.207,y,.557,1.527,.672,.102,elm)
  box(2.207,y-.305,.44,1.465,.093,.144,leaf)
  fixture('reed_table',1)
  if not far:
   for j,x in enumerate([1.85,2.563]):
    for k in range(8):
     r=.291-.146*(k/7)**3
     post(x,y,.608+.082*k,.083,r,ochre,14)
     ring(x,y,.65+.082*k,r,.02,quince,14)
    disk(x,y-.294,.763,.078,.019,walnut)
    post(x,y,1.265,.052,.122,rope,10)
    place('skep_'+str(j+1),'garden.skep','straw',support='reed_table')

exec(Path('bake.py').read_text())
for key,title,accent,owner,depth in [('mayor','Pell',port,'pell',5.397),('school','School',indigo,'gubbins',4.55),('cotA','Reed',leaf,'tam',4.204)]:
 for mode in ['room','near','far']:
  records.clear()
  random.seed(['mayor','school','cotA'].index(key)+710)
  inside=mode=='room'
  if inside:room_art()
  else:street_art(mode=='far')
  for obj in S.objects:obj.modifiers.clear()
  b.context.view_layer.update()
  if mode!='far':
   cell='in_'+key if inside else 'vale'
   name=cell if inside else key+'.exterior'
   manifest=dict(version=1,stage='draft',space='room' if inside else 'building',
                 cell=cell,anchor=key,objects=records)
   Path(name+'.objects.json').write_text(json.dumps(manifest,indent=2)+'\n')
   b.ops.export_scene.gltf(filepath=str(here/'work'/(name+'.glb')),export_animations=False)
  bake('interiors/'+title if inside else 'hollin/'+mode+'/'+key)
  for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
