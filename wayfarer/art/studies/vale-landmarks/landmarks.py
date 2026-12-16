exec(open('common.py').read())
def shell(w,accent,plaster,logs=False):
 box(0,0,-.126,w+.22,d+.2,.195,beam)
 for j in range(round(3*d)):
  a=-w/2;y=(j-(round(3*d)-1)/2)*d/round(3*d)
  for q in [-w*.337+.59*(j%3),-.77+.69*(j%3),w*.18+.565*(j%3),w/2]:
   box((q+a)/2,y,-.039,q-a-.01,d/round(3*d)-.008,.078,pick(wood))
   for x in (a+.07,q-.07):post(x,y,0,.004,.013,iron,5)
   a=q
 part('Oak boards')
 for i in range(4):
  W,Y=[(w,d/2),(d,w/2)][i%2]
  if i==2:
   for sign in [-1,1]:box(sign*(W/4+.405),Y+.079,1.68,W/2-.73,.158,3.36,plaster)
   box(0,Y+.079,2.8,1.54,.158,1.12,plaster)
  else:box(0,Y+.079,1.68,W+.08,.158,3.36,plaster)
  if logs and i!=2:
   for k in range(12):box(0,Y-.024,.139+.276*k,W,.072,.261,pick([oak,toast,wood[4]]))
  else:
   for k in range(int(3*W)):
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
     for j in [-1,1]:box(x+k*.322,Y-.204,2.03+j*.353,.578,.043,.647,mist if key=="tower" else lamp)
    box(x,Y-.17,1.182,1.655,.316,.114,elm)
    for k in [-1,1]:
     xx=x+.617*k
     for n in range(3):box(xx+n*.054*k,Y-.288,2.102,.088,.082,1.575-.057*n,accent if n!=1 else foil)
   for x in [-.5*d+.71,.5*d-.71]:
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
sites=[('granny','Wenlow',mossy,'granny',3.93,7,6.5),('wickhut','Wick',deep,'wick',3.14,8,7),('fisher','Netmender',ocean,'aldous',3.36,8,7),('tower','Harron',indigo,'corwin',4.06,9,9)]
origins={'graveyard':[22,13.75704686222587,-128],'shrine':[-96,7.296310973705586,22]}
slate=mat('Blue slate','44495f')
plum=mat('Heather','924593')
def halo(x,y,z,r,m):
 hoop(x,y,z,r,.033,m)
 for i in range(16 if not far else 4):
  a=i*tau/(16 if not far else 4)
  disk(x+r*cos(a),y-.028,z+r*sin(a),.048 if i%4 else .077,.054,ivory if i%4 else honey)
def motif(x,y,z,id):
 if site==0:
  for i in range(6):
   a=i*tau/6
   rail(x,y,z,x+.32*cos(a),y,z+.32*sin(a),.019,foil)
   oval(x+.255*cos(a),y-.03,z+.255*sin(a),.116,.044,.112,plum if i%2 else ivory)
  disk(x,y-.05,z,.112,.08,ochre)
 elif site==1:
  for i in [-1,1]:
   for j in range(4):
    rail(x,y,z-.21+j*.11,x+i*(.31-.05*j),y,z-.06+j*.11,.046,sage)
  rail(x,y-.046,z-.32,x,y-.046,z+.349,.034,foil)
 else:
  oval(x-.042,y,z,.275,.063,.135,ivory)
  for i in [-1,1]:rail(x+.15,y,z,x+.334,y,z+.122*i,.064,ochre)
  disk(x-.191,y-.061,z+.034,.034,.031,night)
 place(id,'decor.relief','wood','fixture')
def specimen(x,y,z,name):
 for i in range(7):
  a=tau*i/7
  dx=.15*cos(a);dy=.126*sin(a)
  rail(x,y,z,x+dx,y+dy,z-.373,.012,leaf)
  for j in range(3):
   lance(x+dx*.68,y+dy*.68,z-.254,dx,dy,-.18-.057*j,.047,[sage,deep,leaf][j])
  oval(x+dx,y+dy,z-.386,.045,.041,.082,plum if i%2 else ivory)
 ring(x,y,z-.032,.047,.013,rope)
 place(name,'decor.dried_bundle','fiber',notes='Dried flowers only. No harvest or quest yield.')
def weave(x,y,z,name):
 for i in range(9):
  for s in [-1,1]:
   a=x+(i-4)*.153
   length=min(7,8-i if s==1 else i)
   if length:rail(a,y,z,a+s*.153*length,y,z-.136*length,.012,rope,5)
 for i in range(9):
  a=x+(i-4)*.153
  oval(a,y,z,.062,.054,.088,ivory if i%2 else clay)
  if i>0:rail(a-.153,y,z,a,y,z,.02,rope)
 place(name,'fishing.cork_net','fiber',notes='Floats sewn to the headrope. Move as one net.')
def spherework(x,y,z,name):
 for j in range(3):
  def path(a):
   t=.54+j*.49
   return (x+.513*cos(a),y+.513*sin(a)*sin(t),z+.513*sin(a)*cos(t))
  tube([path(i*tau/32) for i in range(33)],.026,[foil,ochre,ivory][j])
  oval(*path(j*2+.6),.085,.085,.085,[ocean,redwax,sage][j])
 post(x,y,z-.68,1.33,.026,foil)
 oval(x,y,z,.172,.172,.172,honey)
 place(name,'decor.armillary','brass','fixture',notes='Fixed teaching model with pinned planets.')
def room():
 shell(w,accent,[ivory,wall,milk,mist][site],site in [1,2])
 y=d/2
 if site==3:
  for j in range(4):
   W,Y=[(w,d/2),(d,w/2)][j%2]
   box(0,Y+.077,4.18,W+.09,.16,1.65,slate)
   for i in range(-4,5):
    trim(i*.96,Y-.03,4.131,.929,1.344,indigo)
    seal(i*.96,Y-.131,4.131,.18+.122*cos(i*.78),indigo)
   box(0,Y-.084,4.91,W,.27,.183,beam)
   part('Gallery '+str(j)).rotation_euler.z=-j*pi/2
  for j in range(3):ring(0,0,.023+j*.002,1.71+j*.141,.018,[foil,indigo,foil][j],64)
  for i in range(32):
   a=i*tau/32
   box(1.85*cos(a),1.85*sin(a),.035,.21 if i%4 else .58,.042,.021,foil,a)
  post(0,0,4.19,.79,.031,foil)
  part('Meridian')
  spherework(0,0,3.54,'celestial_globe')
  return
 rug(1.24,-.418,3.064,1.707,accent)
 place('supper_rug','decor.rug','wool')
 rug(-1.907,1.42,.94,2.27,accent)
 place('bed_runner','decor.rug','wool')
 for s in [-1,1]:
  for j in range(6):box(s*.936,y-.9,.124+j*.237,.325,.149,.213,pick(stone2))
  x=s*2.19
  trim(x,y-.18,2.39,1.67,1.26,accent)
  box(x,y-.39,2.98,1.68,.226,.103,elm)
 box(0,y-.929,1.528,2.39,.144,.113,accent)
 box(0,y-1.013,1.562,2.4,.044,.027,gold)
 trim(0,y-.411,2.276,1.387,1.299,beam)
 halo(0,y-.54,2.276,.485,foil)
 part('Mantel')
 motif(0,y-.588,2.276,'mantel_badge')
 for s,side in [(-1,'west'),(1,'east')]:
  x=s*2.19
  if site==0:
   for j in range(3):specimen(x+(j-1)*.487,y-.429,2.94,side+'_herbs_'+str(j))
  elif site==1:
   for j in range(3):
    a=x+(j-1)*.467
    box(a,y-.32,2.37,.416,.095,.818,slate)
    disk(a,y-.32,2.765,.209,.097,slate)
    seal(a,y-.401,2.66,.151,deep)
    for k in range(4):box(a,y-.39,2.425-.093*k,.308-.041*k,.044,.019,ivory)
    place(side+'_pattern_'+str(j),'decor.carving_pattern','stone','fixture')
  else:weave(x,y-.43,2.88,side+'_net')
def front():
 y=-depth
 for s,side in [(-1,'west'),(1,'east')]:
  x=s*(2.32 if site==3 else 2.042)
  h=[2.38,2.13,2.11,3.57][site]
  for k,r in enumerate([.399,.342,.312]):
   box(x,y,.14+k*.175,2*r,2*r,.175,stone[k])
  post(x,y,.4,h-.39,.16 if site<3 else .258,beam if site<3 else slate,8)
  for z in [.58,h-.172,h]:
   post(x,y,z-.072,.144,.251 if site<3 else .345,accent,8)
   ring(x,y,z,.251 if site<3 else .345,.024,foil,8)
  if site<3:
   for t in [-1,1]:box(x+t*.696,y,h-.586,.083,.14,1.206,elm)
   box(x,y,h,1.54,.301,.156,elm)
   box(x,y,h-1.137,1.446,.247,.124,elm)
   if site!=2:trim(x,y-.12,h-.563,1.33,1.079,accent)
  else:
   vsl(x,y,h,[(0,.346),(.26,.22),(.38,.25),(.97,.023)],foil,8)
   for j in range(0 if far else 7):disk(x,y-.251,.93+.338*j,.059,.071,honey)
  part(side+'_pier')
  if site==2 and not far:weave(x,y-.212,h-.102,side+'_net')
  elif site<2 and not far:
   halo(x,y-.243,h-.563,.44,foil)
   part(side+'_frame')
   motif(x,y-.292,h-.563,side+'_emblem')
  if site==0 and not far:
   for j in [-1,1]:specimen(x+j*.54,y-.215,h+.004,side+'_posy_'+str(j+1))
  if site==3:
   rail(x,y,1.59,x,y-.512,1.59,.063,foil)
   part(side+'_cantilever')
   if far:
    post(x,y-.512,1.59,1.21,.048,foil,6)
    oval(x,y-.512,2.258,.284,.284,.284,honey,6)
    part(side+'_distant_orb')
   else:spherework(x,y-.512,2.258,side+'_orrery')
  else:
   lantern(x,y,h+.069,.154)
   place(side+'_beacon','decor.lamp','brass','fixture',notes='Sealed glass. Switch light with front slot.')
 if site==3:
  for i in range(19):
   a=pi*i/18
   box(2.32*cos(a),y,3.46+1.52*sin(a),.377,.377,.33,stone[i%4])
  halo(0,y-.204,4.58,.56,foil)
  part('Sky arch')
def crypt():
 # Crypt faces north. Its door lies at local (2,4.6).
 for s in [-1,1]:
  x=2+s*1.312
  for j in range(9):
   box(x,-5.443,.104+j*.274,.493,.442,.261,stone[(j+1)%4])
   if not far:disk(x,-5.197,.104+j*.274,.056,.078,foil)
  for z in [.19,2.423]:box(x,-5.391,z,.68,.523,.222,slate)
  box(x,-5.087,1.821,.155,.471,.084,iron)
  part('Jamb '+str(s))
  lantern(x,-4.925,1.862,.143)
  place('vigil_'+str(s+1),'decor.crypt_lantern','brass','fixture',notes='Separate from all three Wick quest lamps. No lamp counter.')
 for j in range(15):
  a=(j+.5)*pi/15
  x=2+1.309*cos(a);z=2.491+1.309*sin(a)
  rail(x,-5.469,z,x,-5.11,z,.198,stone[j%4],8)
  if not far:disk(x,-5.083,z,.077,.048,ivory)
 disk(2,-5.321,3.09,.514,.468,slate)
 halo(2,-5.049,3.09,.416,foil)
 for s in [-1,1]:
  for j in range(4):rail(2,-5.014,2.88+j*.115,2+s*(.28-.043*j),-5.014,3+j*.115,.037,sage)
 part('Yew archivolt')
 for r in range(4):
  for c in range(6):
   x=-14+c*5.2+r%2*1.2
   if abs(x)<4 and r>1:continue
   y=12-r*6.4
   box(x,y,.027,1.019,.552,.097,stone[(c+r)%4])
   if not far:
    for s in [-1,1]:
     box(x+s*.442,y,.078,.087,.521,.042,slate)
     post(x+s*.442,y,.1,.019,.044,foil,6)
 part('Marker footings')
def shrine():
 for i,m in enumerate([ochre,sage,plum,clay]):
  a=i*tau/4+.78;x=4*cos(a);y=-4*sin(a)
  for j in range(3):post(x,y,.037*j,.042,.771-.066*j,[slate,m,cream][j],12)
  if i==0:
   for j in range(1 if far else 3):ring(0,0,.029,2.51+j*.235,.016,[foil,slate,foil][j],24 if far else 64)
  for k in range(8 if far else 20):
   t=a+(k/(8 if far else 20)-.5)*pi/2
   box(2.745*cos(t),-2.745*sin(t),.025,.31,.236 if far else .151,.036,m,-t)
  part('Inlaid path '+str(i))
  # A bronze nimbus hung above the statue on an outboard standard
  u=x+.489*cos(a);v=y-.489*sin(a)
  post(u,v,0,3.22,.071,foil,8)
  for j in range(4):post(u,v,.18+j*.59,.126,.104,m,8)
  steps=12 if far else 36
  pts=[(u+.674*sin(a)*cos(t),v+.674*cos(a)*cos(t),3.04+.674*sin(t)) for t in [tau*k/steps for k in range(steps+1)]]
  tube(pts,.058,m,5 if far else 8)
  if not far:
   for p in pts[:-1:3]:oval(*p,.079,.079,.079,honey)
  vsl(u,v,3.69,[(0,.102),(.185,.171),(.506,.01)],foil,8)
  place('aureole_'+str(i+1),'shrine.aureole','brass','fixture')
for site,(key,title,accent,owner,depth,w,d) in enumerate(sites):
 outdoor=False
 for mode in ['room','near','far']:
  random.seed(410+site)
  inside=mode=='room';far=mode=='far'
  if inside:room()
  else:front()
  export('interiors/'+title if inside else 'landmarks/'+mode+'/'+key)
outdoor=True
inside=False
owner='public'
for key,make in [('graveyard',crypt),('shrine',shrine)]:
 for mode in ['near','far']:
  far=mode=='far'
  make()
  export('landmarks/'+mode+'/'+key)
