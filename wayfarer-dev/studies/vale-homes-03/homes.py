# From this folder, run blender -b -P homes.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text())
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
   for sign in [-1,1]:box(sign*2.405,Y+.079,1.68,3.27,.158,3.36,plaster)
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
    for sign in [-1,1]:box(sign*2.41,Y-.081,z,3.18,.131,h,m)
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
def spool(x,y,z,m):
 post(x,y,z,.294,.087,m,12)
 for h in [0,.269]:post(x,y,z+h,.025,.104,elm,12)
 for h in [.063,.076,.22]:ring(x,y,z+h,.087,.006,ivory,12)

def tapestry(x,y,z,w,h,far):
 # A stepped river of diamonds with folded selvedges and individual tassels.
 for j in range(9):
  a=x+(j-4)*w/9
  q=y+.023*cos(2*j)
  box(a,q,z-h/2,w/9+.002,.049,h,port if j in [0,8] else russet)
  for k in range(2):
   t=z-h*(.30+.4*k)
   box(a,q-.033,t,w/9,.026,(5-abs(j-4))*.065*h,ivory if not k else quince)
   if abs(j-4)<3:box(a,q-.054,t,w/9,.023,(3-abs(j-4))*.06*h,indigo)
  if not far:
   for t in [.067,h-.067]:box(a,q-.037,z-t,w/9,.026,.03,foil)
   post(a,q,z-h-.102,.108,.018,ivory,6)

def hills(x,y,z,w):
 # Inlaid peaks, a setting sun and staggered waterlines.
 trim(x,y,z,w,1.04,indigo)
 disk(x+.23*w,y-.108,z+.184,.164,.035,quince)
 for j in range(17):
  h=.11+.44*max(0,1-abs(5-j)/5)+.29*max(0,1-abs(12-j)/4)
  a=x+(j-8)*w*.05
  box(a,y-.132,z-.22+h/2,w*.05,.04,h,mist if j<9 else ocean)
 for j in range(3):box(x+(j-1)*.11,y-.145,z-.25-.053*j,w*(.68-j*.14),.033,.027,ivory)

def light_at(x,y,z,name,support,street=False):
 lantern(x,y,z,.155 if street else .132)
 place(name,'decor.lamp','brass','fixture',parent=support,
       notes='Keep luminous glass with frame.'+(' Toggle the matching street light with its frontage.' if street else ''))

def room_art():
 shell(8,accent,wall if weaving else ivory)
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
 if weaving:
  rail(-3.837,3.16,2.78,-2.36,3.16,2.78,.041,foil)
  part('Fixed hanging rail')
  tapestry(-3.1,3.16,2.77,1.235,1.34,False)
  place('bed_weaving','textile.wall_hanging','wool')
  for row in range(2):
   z=1.37+row*.56
   unit=['low_shelf','high_shelf'][row]
   box(1.925,3.22,z,1.33,.394,.093,elm)
   for x in [1.402,2.448]:box(x,3.31,z-.118,.083,.197,.17,foil)
   place(unit,'decor.shelf','wood','fixture')
   for j in range(5):
    spool(1.435+j*.245,3.19,z+.047,[ocean,quince,plum,leaf,ivory][(j+2*row)%5])
    place(unit+'_spool_'+str(j+1),'textile.spool','wool',support=unit)
  for j in range(7):
   x=(j-3)*.278
   box(x,2.528,2.076,.212,.067,.212,[foil,port,ivory][j%3],pi/4)
  part('Inlaid lintel')
 else:
  hills(-3.1,3.32,1.946,1.418)
  place('bed_landscape','decor.inlay','wood','fixture')
  hills(1.968,3.32,1.971,1.824)
  place('valley_landscape','decor.inlay','wood','fixture')
  for j in range(3):
   x=(j-1)*.648
   seal(x,2.525,2.075,.265 if j==1 else .178,indigo)
  part('Fixed hearth rosettes')
  for sign,label in [(-1,'left'),(1,'right')]:
   urn(sign*.842,2.53,1.585,.122,.312,porcelain)
   place(label+'_vase','decor.vase','ceramic')

def street_art(far):
 y=-4.41
 if weaving:
  for x in [-2.94,-1.48]:
   post(x,y,.12,2.361,.074,beam,8)
   post(x,y,2.35,.139,.098,foil,8)
   box(x,y,.226,.304,.342,.221,stone[1])
  rail(-3.065,y,2.259,-1.362,y,2.259,.058,elm)
  for j in range(11):
   a=-2.826+.123*j
   post(a,y,.35,1.92,.011,linen,5)
  box(-2.21,y,.337,1.416,.127,.12,beam)
  place('warp_frame','textile.warp_frame','wood','fixture',collision='existing',ref='marketfronts.js houseF fronts[0]')
  light_at(-1.48,y,2.49,'gate_lamp','warp_frame',True)
  if not far:
   tapestry(-2.21,y-.061,2.235,1.205,1.41,False)
   place('porch_weaving','textile.wall_hanging','wool',support='warp_frame')
  for x in [1.641,2.823]:
   for a in [-.18,.18]:box(x,y+a,.54,.108,.118,.838,toast)
  box(2.232,y,.943,1.48,.61,.126,elm)
  box(2.232,y,.63,1.209,.094,.114,port)
  place('thread_stand','textile.stand','wood','fixture',collision='existing',ref='marketfronts.js houseF fronts[1]')
  if not far:
   for j in range(5):
    spool(1.69+j*.271,y,1.006,[quince,indigo,leaf,port,ivory][j])
    place('porch_spool_'+str(j+1),'textile.spool','wool',support='thread_stand')
 else:
  for x in [-2.864,-1.596]:
   box(x,y,.907,.144,.15,1.579,beam)
   box(x,y,.306,.292,.29,.362,stone[1])
   post(x,y,1.637,.134,.132,foil,8)
  for j in range(4):box(-2.23,y,.804+j*.188,1.243,.098,.164,ocean)
  for j in [-1,1]:box(-2.23,y+j*.214,.624,1.504,.365,.133,elm)
  box(-2.23,y-.211,.439,1.242,.083,.213,indigo)
  seal(-2.23,y-.063,1.182,.204,indigo)
  place('garden_seat','garden.bench','wood','furniture',collision='existing',ref='marketfronts.js wallside fronts[0]')
  light_at(-1.596,y,1.776,'gate_lamp','garden_seat',True)
  for t,x in enumerate([1.812,2.644]):
   box(x,y,.301,.748,.733,.355,stone[0])
   box(x,y,.514,.768,.757,.083,ivory)
   seal(x,y-.38,.309,.124,ocean)
   name=['east_plinth','outer_plinth'][t]
   place(name,'garden.plinth','stone','fixture',collision='existing',ref='marketfronts.js wallside fronts[1] '+str(t))
   if not far:
    urn(x,y,.556,.302,.422+.183*t,ocean)
    spray(x,y,.988+.183*t,.363,.527,[sage,leaf,mossy],17)
    for j in range(7):
     a=j*tau/7
     q=x+.264*cos(a);r=y+.264*sin(a);z=1.381+.183*t+.067*cos(3*a)
     rail(x,y,.97+.183*t,q,r,z,.016,leaf)
     for k in range(5):
      o=k*tau/5
      oval(q+.061*cos(o),r+.061*sin(o),z,.054,.056,.037,ivory if t else quince)
     oval(q,r,z+.026,.044,.044,.039,russet)
    place(name+'_flowers','garden.planter','ceramic',support=name)
porcelain=mat('Glazed blue','2762ac')
exec(Path('bake.py').read_text())
for key,title,accent,owner in [('houseF','Weaver',port,'tobin'),('wallside','Wallside',ocean,'inherit')]:
 weaving=key=='houseF'
 for mode in ['room','near','far']:
  records.clear()
  random.seed(561 if weaving else 562)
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
  bake('interiors/'+title if inside else 'halwick/'+mode+'/'+key)
  for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
