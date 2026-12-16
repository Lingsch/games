exec(open('common.py').read())
def shell(w,accent,plaster,logs=False):
 box(0,0,-.126,w+.22,d+.2,.195,beam)
 for j in range(3*d):
  a=-w/2;y=(j-(3*d-1)/2)/3
  for q in [-w*.337+.59*(j%3),-.77+.69*(j%3),w*.18+.565*(j%3),w/2]:
   box((q+a)/2,y,-.039,q-a-.01,.325,.078,pick(wood))
   for x in (a+.07,q-.07):post(x,y,0,.004,.013,iron,5)
   a=q
 part('Oak boards')
 for i in range(4):
  W,Y=[(w,d/2),(d,w/2)][i%2]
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
     for j in [-1,1]:box(x+k*.322,Y-.204,2.03+j*.353,.578,.043,.647,mist if key=='mill' else lamp)
    box(x,Y-.17,1.182,1.655,.316,.114,elm)
    for k in [-1,1]:
     xx=x+.617*k
     for n in range(3):box(xx+n*.054*k,Y-.288,2.102,.088,.082,1.575-.057*n,accent if n!=1 else foil)
   for x in [-2.715,2.715]:
    trim(x,Y-.112,2.128,1.199,1.497,accent)
    seal(x,Y-.214,2.128,.358,accent)
  if i==2:
   place('entry_leaf','building.door','wood','fixture',yaw=-pi,pivot='hinge',
         origin=(-.77,0,d/2-.254),actions=['open'],collision='existing',ref='in_'+key+'.exit',
         notes='Local +Y, 0 to 90 degrees inward. Keep 1.6 m clear. Current game uses the exit trigger.')
   continue
  part(['North','East','Door','West'][i]).rotation_euler.z=-i*pi/2
 rug(0,.618-d/2,1.979,1.043,accent)
 place('threshold','decor.rug','wool')
mist=mat('Mist blue','5b96bc')
mossy=mat('Fern','32674c')
clay=mat('Red sail','c45132')
def light_at(x,y,z,name,support,street=False):
 lantern(x,y,z,.155 if street else .132)
 place(name,'decor.lamp','brass','fixture',parent=support,
       notes='Keep luminous glass with frame.'+(' Toggle the matching street light with its frontage.' if street else ''))

def room_art():
 shell(8,accent,[ivory,wall,milk,linen][site])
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
 for side,x in ([] if key=='mill' else [('left',-1.505),('right',1.505)]):
  post(x,2.904,2.747,.381,.017,iron)
  rail(x,2.904,3.113,x,3.495,3.113,.042,beam)
  part(side+'_bracket')
  light_at(x,2.904,2.165,side+'_lamp',None)
 # Match the owner's lintel to the barn sign.
 badge(0,2.487,2.045,.354)
 part('Mantel medallion')
 if site==0:
  trim(-3.096,3.325,1.907,1.437,1.37,spruce)
  for j in range(3):
   x=-3.568+j*.47
   root(x,3.157,1.75+.161*(j%2),.155)
  place('roots_panel','decor.root_panel','wood','fixture')
  for row in range(2):
   z=1.18+row*.61
   tag=['low','high'][row]
   shelf(tag,z)
   for j in range(4):
    x=1.35+.366*j
    jar=tag+'_jar_'+str(j+1)
    vsl(x,3.17,z+.05,[(0,.111),(.05,.139),(.257,.138),(.317,.084),(.351,.099),(.351,.07),(.293,.07)], [jade,amber,pot,milk][(j+row)%4])
    box(x,3.025,z+.211,.13,.026,.101,paper)
    place(jar,'kitchen.preserve_jar','ceramic',support=tag)
    post(x,3.17,z+.401,.04,.101,elm,10)
    place(jar+'_cover','kitchen.lid','wood',support=jar)
 elif site==1:
  # A wheat fan and a rack of nested grain measures.
  trim(-3.077,3.341,1.963,1.463,1.398,walnut)
  for j in range(-3,4):
   stalk(-3.077,3.191,1.437,j*.15,.918-.054*abs(j))
  place('harvest_fan','decor.wheat_fan','straw','fixture')
  for i in range(2):
   tag=['lower','upper'][i]
   z=1.273+.574*i
   shelf(tag,z)
   for j in range(3):
    measure(1.433+j*.486,3.18,z+.05,.151+.024*j,.241+.046*(j+i))
    place(tag+'_measure_'+str(j+1),'farm.grain_measure','wood',support=tag)
 elif site==2:
  # A quilted ridgeline and sun above Ysolde's bed.
  trim(-3.078,3.33,1.925,1.476,1.32,sea)
  disk(-2.755,3.173,2.212,.162,.045,quince)
  for j in range(13):
   h=.207+.425*max(0,1-abs(j-4)/4)+.284*max(0,1-abs(j-9)/3)
   box(-3.709+j*.105,3.13,1.416+h/2,.105,.044,h,mist if j%2 else ivory)
  place('hill_quilt','decor.hill_quilt','wool','fixture')
  rail(1.181,3.191,2.809,2.717,3.191,2.809,.04,elm)
  part('Drying bar')
  for j in range(5):
   x=1.323+j*.31
   for k in [-1,0,1]:stalk(x,3.173,2.75,k*.064,-.795-.184*(j%2))
   post(x,3.173,2.699,.149,.033,rope)
   place('seed_head_'+str(j+1),'farm.sample_sheaf','straw')
 else:
  trim(-3.094,3.321,1.96,1.425,1.264,indigo)
  for j in range(3):sheep(-3.53+j*.442,3.137,1.815+.25*(j%2),.18)
  place('flock_panel','decor.flock','wood','fixture')
  for i in range(2):
   tag=['lower','upper'][i]
   z=1.222+.60*i
   shelf(tag,z)
   for j in range(4):
    yarn(1.35+.365*j,3.179,z+.203,[indigo,ivory,clay,leaf][(i+j)%4])
    place(tag+'_skein_'+str(j+1),'textile.yarn','wool',support=tag)

def root(x,y,z,r):
 oval(x,y,z,r,r,r*.96,ivory)
 oval(x,y,z+r*.45,r*.934,r*.934,r*.593,plum)
 for i in [-1,0,1]:lance(x,y,z+r*.796,i*r*.91,-.026,r*(1.53-.29*abs(i)),r*.435,sage if i else leaf)
def shelf(name,z):
 box(1.926,3.172,z,1.565,.474,.1,toast)
 for x in [1.295,2.542]:box(x,3.279,z-.13,.093,.193,.163,foil)
 place(name,'decor.shelf','wood','fixture')
def stalk(x,y,z,dx,h):
 rail(x,y,z,x+dx,y,z+h,.017,ochre,5)
 for j in range(5):
  p=.68+j*.079
  oval(x+dx*p+(.037 if j%2 else -.037),y,z+h*p,.043,.043,.071,quince)
def measure(x,y,z,r,h):
 vsl(x,y,z,[(0,r*.81),(.034,r*.836),(h,r),(h,r-.026),(.054,r*.698)],pine,12)
 for q,s in [(.12,.85),(.846,.983)]:ring(x,y,z+h*q,r*s,.012,iron,12)
def sheep(x,y,z,r):
 oval(x,y,z,r,r*.52,r*.72,ivory)
 oval(x+.71*r,y-.045,z+.204*r,r*.409,r*.475,r*.482,beam)
 for a in [-1,1]:post(x+a*.48*r,y,z-r,.68*r,.022,beam,6)
def yarn(x,y,z,m):
 oval(x,y,z,.154,.161,.153,m)
 for q in [-1,0,1]:ring(x,y,z+.034*q,.151,.011,linen,10)

def mill_room():
 shell(9,accent,stone[2])
 # Keep the central stone, axle, five sacks, bed and race trapdoor game-managed.
 for s in [-1,1]:
  x=s*2.39
  box(x,3.772,1.51,.18,.223,3.02,beam)
  box(x,3.552,2.764,.163,.47,.118,elm)
  part(('Left' if s<0 else 'Right')+' pier')
  light_at(x,3.442,2.055,'lamp_'+('west' if s<0 else 'east'),None)
 for j in [-1,1]:
  x=j*1.165
  wheel(x,3.647,1.977,.765,True)
  for n in range(16):
   a=n*tau/16
   box(x+.832*cos(a),3.648,1.977+.832*sin(a),.132,.116,.126,elm)
  place('pattern_'+('west' if j<0 else 'east'),'mill.gear_pattern','wood','fixture')
 badge(0,3.576,1.931,.427)
 part('Mill crest')
 for j in range(3):
  x=3.159+j*.405
  rail(x,3.564,1.326,x,3.564,2.554,.032,elm)
  box(x,3.564,2.591,.309,.063,.457,[elm,pine,toast][j])
  place('bread_peel_'+str(j+1),'kitchen.peel','wood')

def fixture(tag,index):
 place(tag,'farm.'+tag,'wood','fixture',collision='solid',notes=f'Building-local footprint {index} in layout.json. Hide with frontage.')
def bench(x,y,h,name,side):
 for i in [-1,1]:
  for t in [-1,1]:box(x+i*.616,y+t*.218,(h+.035)/2,.108,h*.12,h-.059,beam)
 box(x,y,h-.067,1.549,.64,.134,elm)
 box(x,y-.261,h-.192,1.431,.067,.132,accent)
 if not side:
  post(x+.684,y,0.12,1.943,.065,beam,8)
  post(x+.684,y,1.987,.103,.114,foil,8)
 fixture(name,side)
 if not side:light_at(x+.684,y,2.091,'yard_lamp',name,True)
def outside(far):
 y=-depth
 if site==0:
  for i,x in enumerate([-2.396,2.396]):
   tag=['wash_stand','sorting_stand'][i]
   bench(x,y,.857+.161*i,tag,i)
   if not far:
    for j in range(4):
     for k in range(2):
      root(x+(j-1.5)*.337,y+(k-.5)*.305,1.006+.161*i,.146)
      place(f'{tag}_root_{j+1}_{k+1}','farm.turnip','plant',support=tag,notes='Unbound display crop. Do not duplicate field harvests or quest targets.')
 elif site in (1,2):
  x=-2.396
  bench(x,y,.829,'sample_stand',0)
  if not far:
   for j in range(3):
    x=-2.875+j*.463
    measure(x,y,.83,.175+.021*j,.243+.077*j)
    place('market_measure_'+str(j+1),'farm.grain_measure','wood',support='sample_stand')
  x=2.396
  for t in [-1,1]:
   box(x+t*.661,y,1.074,.135,.211,1.946,toast)
   box(x+t*.661,y,.256,.216,.386,.292,stone[0])
  box(x,y,1.93,1.632,.159,.162,accent)
  box(x,y,.396,1.43,.54,.137,elm)
  if site==2:
   for k in [-1,1]:rail(x,y,2.405,x+k*.871,y,1.988,.073,elm)
  fixture('sheaf_rack',1)
  if not far:
   for j in range(4):
    x=1.877+j*.344
    for k in [-1,0,1]:stalk(x,y,.466,k*.092,1.123+.084*((j+site)%3))
    ring(x,y,.881,.078,.023,rope,10)
    place('bundle_'+str(j+1),'farm.sheaf','straw',support='sheaf_rack')
 elif site==3:
  bench(-2.396,y,.76,'wool_table',0)
  if not far:
   for j in range(4):
    yarn(-2.932+.324*j,y,.915,[linen,ivory,walnut,stone[3]][j])
    place('wool_'+str(j+1),'textile.yarn','wool',support='wool_table')
  for x in [1.716,3.077]:
   box(x,y,1.143,.132,.194,2.088,beam)
   post(x,y,2.191,.117,.143,foil,8)
  box(2.396,y,2.068,1.528,.179,.129,indigo)
  box(2.396,y,.346,1.418,.246,.162,elm)
  fixture('bell_stand',1)
  if not far:
   for j in range(3):
    x=1.967+.427*j
    post(x,y,1.487,.527,.022,rope)
    vsl(x,y,1.137,[(0,.159),(.066,.158),(.128,.115),(.329,.093),(.366,.041)],foil)
    oval(x,y,1.106,.06,.06,.063,iron)
    place('bell_'+str(j+1),'farm.bell','brass',support='bell_stand')
 else:
  bench(-2.396,y,.812,'flour_table',0)
  if not far:
   for j in range(3):
    measure(-2.881+j*.448,y,.812,.194,.344)
    place('scoop_'+str(j+1),'mill.flour_measure','wood',support='flour_table')
  for s in [-1,1]:box(2.396+s*.529,y,.603,.139,.611,.997,toast)
  box(2.396,y,.372,1.43,.587,.114,elm)
  fixture('stone_cradle',1)
  if not far:
   disk(2.396,y,1.073,.642,.373,stone[1])
   for j in range(12):
    a=j*tau/12
    rail(2.396+.177*cos(a),y-.193,1.073+.177*sin(a),2.396+.565*cos(a+.215),y-.193,1.073+.565*sin(a+.215),.019,stone[0],5)
   disk(2.396,y-.199,1.073,.133,.054,iron)
   place('spare_stone','mill.spare_stone','stone','fixture',support='stone_cradle')
barn=False
for site,(key,title,accent,owner,depth) in enumerate(sites):
 d=8 if key=='mill' else 7
 for mode in ['room','near','far']:
  random.seed(810+site)
  inside=mode=='room'
  if inside:
   if key=='mill':mill_room()
   else:room_art()
  else:outside(mode=='far')
  export('interiors/'+title if inside else 'farms/'+mode+'/'+key)
