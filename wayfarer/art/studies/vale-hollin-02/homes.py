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
     for j in [-1,1]:box(x+k*.322,Y-.204,2.03+j*.353,.578,.043,.647,mist if key=='cotD' else lamp)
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
 shell(8,accent,ivory if key=='cotB' else wall)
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
 for side,x in ([] if key=='cotD' else [('left',-1.505),('right',1.505)]):
  post(x,2.904,2.747,.381,.017,iron)
  rail(x,2.904,3.113,x,3.495,3.113,.042,beam)
  part(side+'_bracket')
  light_at(x,2.904,2.165,side+'_lamp',None)
 if key=='cotB':
  # Pressed sunflower panel and three sample jars on a stepped ledge.
  trim(-3.08,3.327,1.937,1.382,1.587,leaf)
  for j in [-1,0,1]:
   x=-3.08+j*.405
   h=2.29-.289*abs(j)
   rail(x,3.195,1.326,x,3.195,h,.022,sage)
   rosette(x,3.159,h,.195 if j else .273,False)
  place('flower_panel','decor.panel','wood','fixture')
  for j in range(2):
   z=1.216+j*.711
   label=['low_ledge','high_ledge'][j]
   box(1.978,3.174,z,1.51,.409,.097,elm)
   for x in [1.379,2.577]:box(x,3.253,z-.112,.103,.152,.139,foil)
   place(label,'decor.ledge','wood','fixture')
   for k in range(3):
    x=1.502+k*.476
    jar=label+'_jar_'+str(k+1)
    vsl(x,3.159,z+.049,[(0,.119),(.049,.174),(.229,.174),(.298,.1),(.331,.115),(.331,.077),(.288,.077)], [ochre,sea,clay][(j+k)%3])
    ring(x,3.159,z+.205,.175,.011,ivory,12)
    place(jar,'kitchen.jar','ceramic',support=label)
    post(x,3.159,z+.38,.047,.125,toast)
    oval(x,3.159,z+.447,.041,.04,.034,foil)
    place(jar+'_lid','kitchen.lid','wood',support=jar)
  for j in [-1,0,1]:rosette(.54*j,2.48,2.033,.239,False)
  part('Carved sunflower frieze')
 elif key=='cotC':
  # Inlaid wheel above the bed and a wall rack of wood samples.
  trim(-3.095,3.33,1.937,1.37,1.358,accent)
  wheel(-3.095,3.157,1.937,.518,True)
  place('wheel_panel','decor.wheel_panel','wood','fixture')
  for j in [0,1]:
   z=1.368+.616*j
   box(1.987,3.216,z,1.49,.361,.067,elm)
   box(1.987,3.046,z+.075,1.49,.048,.109,accent)
   tag=['lower_rack','upper_rack'][j]
   place(tag,'decor.rack','wood','fixture')
   for k in range(6):
    x=1.386+k*.24
    h=.324+.087*((k+j)%3)
    box(x,3.187,z+.034+h/2,.205,.136,h,[beam,toast,pine,clay,oak,walnut][(k+j)%6])
    for t in range(1+k%3):disk(x,3.11,z+h-.022-t*.049,.014,.021,foil)
    place(tag+'_sample_'+str(k+1),'workshop.sample','wood',support=tag)
  for j in range(9):
   x=(j-4)*.208
   box(x,2.542,2.04+.201*cos(j*pi/4),.136,.093,.136,foil if j%2 else accent,pi/4)
  part('Inlaid chevrons')
 else:
  # No new lantern, letter, necklace, tag, hearth fire or physical quest clue.
  trim(-3.099,3.328,1.973,1.367,1.043,slate)
  disk(-2.807,3.187,2.096,.181,.031,ivory)
  for i in range(13):
   x=-3.639+.09*i;h=.17+.061*cos(i*.81)
   box(x,3.16,1.6+h/2,.091,.046,h,mist)
  for i in [-1,1]:bird(-3.253+i*.145,3.11,2.062+.101*i,.119,beam)
  place('dusk_panel','decor.dusk_panel','wood','fixture')
  for sign in [-1,1]:
   bird(sign*.369,2.53,2.123,.265,silver)
  part('Worn mantel inlay')
  # Split rails of a repaired shutter mounted on the north wall.
  for j in range(5):
   x=1.413+.285*j
   box(x,3.305,1.963,.264,.11,1.387-.021*(j%2),slate if j%2 else beam)
  for h in [1.49,2.415]:
   box(1.983,3.221,h,1.416,.072,.118,toast)
   for j in [-1,1]:disk(1.983+j*.592,3.173,h,.033,.031,iron)
  rail(1.343,3.176,1.557,2.607,3.176,2.341,.05,elm)
  part('Fixed shutter repair')

def fixture(name,index,material='wood'):
 place(name,'village.'+name,material,'fixture',collision='solid',
       notes=f'Building-local obstacle {index} in layout.json. Toggle with the frontage.')

def rosette(x,y,z,r,far):
 n=6 if far else 10
 for k in range(n):
  a=k*tau/n
  disk(x+.659*r*cos(a),y,z+.659*r*sin(a),r*.321,.042,quince if k%2 else ochre)
 disk(x,y-.041,z,r*.462,.058,walnut)
 if not far:
  for j in range(6):
   a=j*tau/6
   disk(x+.27*r*cos(a),y-.079,z+.27*r*sin(a),.012,.023,foil)

def bird(x,y,z,r,m):
 for s in [-1,1]:
  rail(x,y,z,x+s*.57*r,y,z+.45*r,r*.115,m,6)
  rail(x+s*.57*r,y,z+.45*r,x+s*r,y,z+.36*r,r*.084,m,6)

def street_art(far):
 y=-depth
 if key=='cotB':
  for side,x in enumerate([-2.244,2.244]):
   name=['west_box','east_box'][side]
   for j in range(4):box(x,y,.221+.144*j,1.454,.636,.134,elm if j%2 else toast)
   for t in [-1,1]:box(x+t*.607,y-.319,.435,.106,.066,.606,leaf)
   box(x,y,.741,1.546,.689,.109,ochre)
   box(x,y,.796,1.345,.484,.024,walnut)
   if not side:post(-1.596,y,.799,1.327,.054,beam)
   fixture(name,side)
   if not side:light_at(-1.596,y,2.126,'path_lamp',name,True)
   if not far:
    for j in range(3):
     a=x+(j-1)*.426;h=1.513+.341*(j==1)+.133*((side+j)%2)
     rail(a,y,.809,a,y,h,.026,mossy)
     for t in [-1,1]:
      lance(a,y,1.033+.097*t,.19*t,-.123,.219,.084,leaf)
     rosette(a,y-.042,h,.209,False)
     place(name+'_flower_'+str(j+1),'garden.sunflower','plant',support=name)
 elif key=='cotC':
  for x in [-2.911,-1.618]:
   box(x,y,.986,.131,.152,1.728,toast)
   box(x,y,.277,.239,.479,.306,stone[0])
   post(x,y,1.849,.132,.122,foil,8)
  for h in [.443,1.42]:box(-2.265,y,h,1.46,.176,.134,accent)
  fixture('wheel_stand',0)
  light_at(-1.618,y,1.982,'path_lamp','wheel_stand',True)
  if not far:
   wheel(-2.268,y-.169,.967,.586,True)
   place('cart_wheel','cart.wheel','wood',support='wheel_stand')
  for sign in [-1,1]:
   x=2.234+sign*.503
   for q in [-1,1]:rail(x,y+.305*q,.125,x,y-.305*q,.953,.069,toast)
  box(2.234,y,.864,1.514,.485,.122,beam)
  for j in range(3):box(2.234,y+.157*(j-1),.972,1.535,.15,.094,elm)
  fixture('timber_stand',1)
  if not far:
   for j in range(4):
    x=2.234+.041*(j%2)
    box(x,y,1.072+.106*j,1.319-.126*j,.319,.106,[pine,toast,oak,elm][j])
    place('board_'+str(j+1),'workshop.board','wood',support='board_'+str(j) if j else 'timber_stand')
 else:
  for side,x in enumerate([-2.185,2.185]):
   name=['west_wall','east_wall'][side]
   for j in range(4):
    for k in range(3):
     box(x+(k-1)*.441,y,.21+j*.19,.433,.491,.179,stone[(j+k+side)%4])
   box(x,y,.942,1.416,.573,.132,stone[1])
   a=x+(.527 if not side else -.527)
   box(a,y,1.318,.257,.291,.622,stone[0])
   box(a,y,1.674,.317,.342,.097,stone[1])
   bird(a,y-.164,1.357,.112,slate)
   fixture(name,side,'stone')
   if not far:
    for j in range(3):
     q=x+(.34-j*.291)*(1 if side else -1)
     spray(q,y,1.013,.147,.289+.05*j,[sage,mossy,leaf],8)
     place(name+'_ivy_'+str(j+1),'garden.ivy','plant',support=name)

slate=mat('Weathered slate','596078')
exec(Path('bake.py').read_text())
for key,title,accent,owner,depth in [('cotB','Fenner',ochre,'ada',4.68),('cotC','Lowe',plum,'jory',4.68),('cotD','Widow',slate,'inherit',4.64)]:
 for mode in ['room','near','far']:
  records.clear()
  random.seed(['cotB','cotC','cotD'].index(key)+721)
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
