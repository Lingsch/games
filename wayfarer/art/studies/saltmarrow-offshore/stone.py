def vault(x,y,z,r,m):
 n=10 if far else 18
 for j in range(n):
  a=(j+.5)*pi/n
  x0=x+cos(a)*r;h=z+sin(a)*r
  # Splayed voussoirs with a recessed mortar joint.
  pts=[(x+(r+t)*cos(a+u),y+v,z+(r+t)*sin(a+u)) for v in [-.169,.164] for t,u in [(-.172,-1.52/n),(.188,-1.52/n),(.188,1.52/n),(-.172,1.52/n)]]
  add(pts,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m[j%len(m)])
  if not far:disk(x0,y-.18,h,.031,.048,copper)
def mosswork(x,y,z,id):
 for j in range(3 if far else 6):
  u=x+j*.138
  length=.54+.25*sin(j*3.71)
  pathline([(u,y+.206,z),(u,y,z-.1),(u-.071,y,z-length)],.019,pinewood)
  for i in range(2 if far else 5):
   t=i/(2 if far else 5)
   oval(u-.064*t+(-1)**i*.043,y-.026,z-.096-length*t,.081,.037,.113,[moss,pinewood,deep][(i+j)%3],6)
 fix(id,'rock_fern','leaf')
def battlement(r,z,h,blocks,mats,erosion):
 for i in range(blocks):
  a=tau*i/blocks
  hh=h*(.62+random.random()*.38 if erosion else 1)
  if erosion and i%5==2:continue
  x,y=r*cos(a),r*sin(a)
  box(x,y,z+.5*hh,.495,3.373*r/blocks,hh,mats[i%len(mats)],a)
  if not far:box(x,y,z+hh,.522,3.506*r/blocks,.103,mats[(i+1)%len(mats)],a)
def turret():
 kell=key.startswith('fortkell')
 mats=pale if kell else ashlar
 for h,r,mat0 in [(-1.107,2.683,slate),(-.302,2.704,mats[0]),(-.111,2.827,slate)]:
  post(0,0,h,.189,r,mat0,8)
 for i in range(8):
  a=(i+.5)*pi/4
  box(2.511*cos(a),2.511*sin(a),-.601,.25,.361,.706,mats[i%4],a)
  if not far:
   for k in range(1,5):
    box(2.593*cos(a),2.593*sin(a),-1.09-.16*k,.259,.516-.073*k,.195,mats[k%4],a)
 battlement(2.396,.071,.797,13,mats,True)
 part('coping')
 mosswork(-.489,-2.719,.033,'trailing_fern')
def keep():
 kell=key=='fortkell'
 mats=pale if kell else ashlar
 tint=deep if kell else port
 for z in [4.812,5.632,5.976]:
  box(0,4,z,8.229,8.229,.179,mats[0])
 for t in [-1,1]:
  for y in [.123,7.874]:
   for j in range(7 if far else 14):
    h=6/(7 if far else 14)
    box(t*3.899,y,(j+.5)*h,.526 if j%2 else .673,.677 if j%2 else .511,h-.011,mats[(j+(1 if t>0 else 0))%4])
  for j in range(6):box(t*1.203,-.156,.231+j*.46,.415,.412,.448,mats[j%4])
  for i in range(4):
   y=1+i*1.986
   box(t*4.009,y,3.131,.136,.406,1.481,jet)
   box(t*4.049,y,2.383,.221,.588,.128,mats[1])
   if not far:
    for a in [-1,1]:box(t*4.086,y+.278*a,3.131,.12,.137,1.464,mats[2])
  for j in range(3):
   box(t*(.879+j*1.269),.149,6.354,.628,.525,.701-j*.061,mats[j%4])
 vault(0,-.197,2.626,1.216,mats)
 # Preserve the recessed legacy stair and its whole opening.
 for t in [-1,1]:box(2.691*t,0,.55,2.825,.229,.179,mats[1])
 part('keep')
 for t,side in [(-1,'left'),(1,'right')]:
  x=2.586*t
  rail(x-.469,-.238,4.434,x+.469,-.238,4.434,.058,copper)
  box(x,-.211,3.167,.806,.069,2.461,tint)
  for j in [-1,1]:box(x+j*.366,-.254,3.167,.034,.04,2.437,foil)
  emblem(x,-.262,3.37,.349,'star' if kell else 'moon')
  fix(side+'_colors','hanging','linen')
  mosswork(x-.445,-.198,6.059,side+'_fern')
  box(x,-.209,1.478,.365,.401,.158,slate)
  part('sconce')
  gleam(x,-.258,1.559,.145,side+'_lamp')
 emblem(0,-.316,4.198,.398,'shell' if kell else 'gear')
 fix('keystone','crest','stone',notes='Stair trigger belongs to '+key+'door. No new portal.')
def darkgate():
 for t in [-1,1]:
  x=t*5
  for h,r in [(1,3.096),(7,2.917),(10.908,2.796),(11.827,2.849)]:
   post(x,0,h,.207,r,jet,8)
   if not far:ring(x,0,h+.204,r,.057,pinewood,8)
  for i in range(8):
   a=i*pi/4
   rail(x+2.996*cos(a),2.996*sin(a),.968,x+2.601*cos(a),2.601*sin(a),11.984,.109,slate)
  post(x,0,12,.34,2.713,jet,8)
  vsl(x,0,12.333,[(0,2.802),(.529,1.509),(2.084,.036)],navy,8)
 vault(0,-.529,6.878,2.536,[jet,slate,navy])
 box(0,0,12.064,7.288,2.592,.254,navy)
 part('gateway')
 for i in [-1,1]:
  emblem(1.426*i,-1.279,10.81,.569,'moon')
  fix('roundel_'+str(i+1),'roundel','stone')
def darkkeep():
 for h in [1,6.775,8.5,14.5]:
  r=9.508-h*1.5/26
  post(0,0,h,.218,r+.094,jet,10)
  if not far:ring(0,0,h+.211,r+.133,.064,pinewood,10)
 for t in [-1,1]:
  for j in range(9):
   box(t*1.816,-9.249,.249+j*.49,.594,.691,.471,[jet,slate,navy][j%3])
 vault(0,-9.258,4.396,1.846,[jet,slate,navy])
 part('crypt')
 emblem(0,-9.295,5.032,.612,'moon')
 fix('eclipse','crest','stone',notes='Existing mournekeep prompt remains at the threshold.')
def darkcrown():
 for i in range(10):
  a=i*tau/10
  rail(10*cos(a),10*sin(a),0,0,0,12,.122,slate)
  if not far:
   for k in range(1,6):oval(10*cos(a)*(1-k/6),10*sin(a)*(1-k/6),k*2,.156,.156,.169,pinewood,7)
 for h in [-1.7,-.27,.009]:
  ring(0,0,h,8.33 if h<0 else 9.986,.193,jet,10)
 part('ribs')
 vsl(0,0,11.282,[(0,.627),(.637,.505),(1.631,.108),(2.594,.034)],copper,10)
 circle(0,0,13.576,.86,.103,slate,24)
 fix('coronet','spire','copper')
def ruins():
 for j in range(9):
  x=(j-4)*.674
  box(x,0,2.225,.655,1.106,.282,ashlar[j%4])
  if j in (1,2,6,7):box(x,.074,2.535,.651,.831,.363,ashlar[2])
 for t in [-1,1]:
  for i in range(4):
   box(t*2.663,-.477,.293+i*.544,.541,.287,.523,ashlar[i%4])
  box(t*2.664,-.432,2.211,.75,.424,.245,pale[0])
 vault(0,-.419,.581,1.337,ashlar)
 part('drowned_wall')
 emblem(0,-.557,.943,.654,'gull')
 fix('mosaic','mosaic','ceramic')
 for j in range(3):mosswork(-2.67+2.207*j,-.591,2.351,'fern_'+str(j))
def grotto():
 for i in range(21):
  a=(i-1)*pi/18
  x,y,z=3.216*cos(a),-.602,.201+3.216*sin(a)
  oval(x,y,z,.465,.243,.451,[foam,pearl,brine][i%3],9)
  if not far:
   for j in range(3):oval(x-.203+j*.199,y-.247,z,.074,.061,.094,ivory,7)
 part('shell_inlay')
 for i in [-1,1]:
  x=i*2.598
  for j in range(5):
   u=x+.168*(j-2)
   rail(x,-.978,.091,u,-1.016,.885+.305*cos(j),.068,coral)
   oval(u,-1.016,.885+.305*cos(j),.098,.098,.123,ivory)
  fix('fan_'+str(i+1),'coral','shell')
def landing():
 r=1.4 if key=='mourne_landing' else 1.2
 span,count=(8,6) if key=="jetty" else (7,5)
 step=2*span/(count-1)
 for t in [-1,1]:
  x=t*r
  box(x+.124*t,0,-.126,.124,2*span+1.98,.188,beam)
  for k in range(count):
   y=-span+step*k
   post(x,y,-.262,.479,.176,walnut,8)
   post(x,y,.176,.054,.191,copper,8)
   if not far:
    for j in range(3):ring(x,y,.041+.043*j,.183,.024,sand,10)
   if k!=count-1:
    rail(x,y,-.312,x,y+step,-1.391,.079,pinewood)
    rail(x,y,-1.391,x,y+step,-.312,.079,beam)
  part('posts')
  for k in [0,count-1]:
   y=-span+step*k
   circle(x,y,.351,.119,.032,iron,12)
   fix(('left' if t<0 else 'right')+str(k),'mooring_ring','iron')
for k in locations:
 if k.startswith('fort'):collect(k,keep if '_' not in k else turret)
for k,fn in [('mourne_gate',darkgate),('mourne_keep',darkkeep),('mourne_crown',darkcrown),('mourne_landing',landing),('cove_landing',landing),('grotto',grotto),('gull_isle',ruins)]:collect(k,fn)

collect('jetty',landing)
