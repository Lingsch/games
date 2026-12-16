# Sampled sockets on the shipped, asymmetrical roofs. No rectangular roof assumption.
roofs=json.loads(Path('roofs.json').read_text())
def co(p):return V((p[0],-p[2],p[1]))
def continuous(row):
 runs=[];run=[]
 for p in row:
  if not p or (run and abs(run[-1][1]-p[1])>.207):
   if len(run)>=3:runs.append(run)
   run=[]
  if p:run.append(p)
 if len(run)>=3:runs.append(run)
 return runs
def band(x,y,z,r,h,m):
 post(x,y,z,h,r,m,8 if far else 12)
 if not far:
  for t in [.025,h-.021]:ring(x,y,z+t,r,.014,foil,12)
def gable_post(p,id,variant):
 x,y,z=co(p)
 band(x,y,z-.159,.192,.351,slate)
 vsl(x,y,z+.115,[(0,.218),(.108,.194),(.144,.127),(.256,.089)],copper,8)
 post(x,y,z+.333,.876,.038,iron,7)
 if variant==0:
  vsl(x,y,z+.59,[(0,.035),(.184,.147),(.338,.112),(.652,.014)],edge,7)
  if not far:
   ring(x,y,z+.747,.159,.023,foil,12)
  part(id+'_crown')
  return
 part(id+'_shoe')
 if variant==1:
  # Split the pennant from its pole and socket.
  n=3 if far else 9
  for j in range(n):
   def point(t,s):
    f=t/n
    return (x+f*.82,y+.105*sin(f*pi*1.68),z+1.146-.409*s+.042*sin(f*pi*1.76)+f**5*(s-.5)*.303)
   add([point(j,0),point(j,1),point(j+1,1),point(j+1,0)],[(0,1,2,3)],edge if j==1 else accent)
  if not far:
   for j in [0,1]:tube([point(k,j) for k in range(n+1)],.014,ivory,4)
  fix(id,'roof_pennant','linen',pivot='mount',origin=(x,z+1.146,-y),notes='Local Y swivel, full turn. Cloth follows the sleeve.')
 else:
  rail(x-.559,y,z+.857,x+.601,y,z+.857,.038,foil)
  for s in [-1,1]:rail(x+.608,y,z+.857,x+.427,y,z+.857+s*.124,.033,foil)
  if far:
   box(x-.287,y,z+.986,.319,.059,.204,edge)
  else:
   if mark in ('fish','shell','coil'):fish(x-.271,y,z+1.023,.404,edge)
   elif mark in ('gull','wind'):
    for t in [-1,1]:
     rail(x-.263,y,z+1.018,x-.263+t*.153,y,z+1.18,.042,ivory)
     rail(x-.263+t*.153,y,z+1.18,x-.263+t*.25,y,z+1.135,.038,ivory)
    post(x-.263,y,z+.849,.174,.024,foil)
   else:
    post(x-.29,y,z+.878,.448,.026,foil,6)
    add([(x-.28,y,z+.93),(x+.063,y,z+.93),(x-.28,y,z+1.286)],[(0,1,2)],edge)
    add([(x-.32,y,z+.93),(x-.5,y,z+.93),(x-.32,y,z+1.183)],[(0,2,1)],ivory)
  band(x,y,z+.708,.076,.302,copper)
  fix(id,'weather_vane','brass',pivot='mount',origin=(x,z+.857,-y),notes='Full local Y turn. Retain post on removal.')
def roofline():
 data=roofs[key]
 runs=[run for row in data['ridges'] for run in continuous(row)]
 ridge=max(runs,key=len,default=[])
 # Convex copper saddle joins, scalloped ends and strap fastenings
 for n,run in enumerate(runs):
  if len(run)<6:continue
  for i in range(len(run)-1):
   a=co(run[i]);q=co(run[i+1])
   rail(*a,*q,.094,copper,6)
   if not far and i%2==0:
    vec1=(q-a).normalized()
    rail(*(a-.031*vec1),*(a+.031*vec1),.121,edge,8)
  part('Ridge cap '+str(n))
 groups=[]
 for side,samples in enumerate(data['slopes']):
  for segment in continuous([p[0] if p else None for p in samples]):
   if len(segment)<4:continue
   groups.append((len(segment),side,segment))
   for j in range(len(segment)-1):
    a=co(segment[j]);q=co(segment[j+1])
    up=V((0,0,.044))
    rail(*(a+up),*(q+up),.052,edge,5)
    if not far:
     normal=(q-a).cross(V((0,0,1))).normalized()
     other=co(next(p[1] for p in samples if p and p[0]==segment[j]))
     if (other-a).dot(normal)<0:normal=-normal
     # Follow the measured gradient, including unequal sides of a hip roof.
     along=(q-a).normalized()
     delta=other-a
     if abs(delta.z)>.87:continue
     if not j%3:
      rail(*(a+up),*(other+up),.032,copper,5)
      for k in [.17,.8]:
       u=a+up+delta*k
       post(u.x,u.y,u.z,.063,.043,foil,6)
     else:
      u=a.lerp(q,.5)+delta*.24+up
      rail(*(u-.062*along),*(u+.062*along),.047,accent,5)
   part('Drip rail')
 if len(ridge)>=8:
  gable_post(ridge[2],'crest_west',1 if index%3==0 else 2)
  gable_post(ridge[-3],'crest_east',0 if index%3 else 2)
 elif groups:
  # A vent set into a surveyed slope on hipped and stepped roofs.
  g=max(groups,key=lambda a:a[0])
  s=g[2][len(g[2])//2]
  a,q=next(p for p in data['slopes'][g[1]] if p and p[0]==s)
  gable_post(q,'ridge_marker',2)
 else:raise RuntimeError('No usable roof sample for '+key)
def back_gallery():
 # A shallow architectural relief attached to the back wall. All pieces
 # above the low plinth sit inside its existing collision margin.
 W,D=sites[key]['shell'][:2]
 z=1.67 if index<14 else 1.491
 y=.5*D+.364
 for s,tag in [(-1,'sunset'),(1,'dawn')]:
  x=s*(W*.5-.41)
  for j in range(3):
   box(x,y-.234,.464+j*.736,.34,.751,.197,edge if j==2 else accent)
  box(x,y-.28,1.265,.226,.704,2.381,beam)
  if not far:
   for h in [.466,1.199,1.929]:
    disk(x,y+.167,h,.047,.083,copper)
   for t in [-1,1]:
    rail(x,y+.031,1.843,x+t*.285,y+.031,2.357,.052,elm)
  part('Rear knee '+tag)
  # Every pendant has a separate frame and glow, with no new point light.
  if index<14:
   box(x,y-.178,2.35,.184,.921,.127,beam)
   post(x,y+.257,2.21,.179,.022,iron)
   part('Hanging shoe '+tag)
   if far:
    post(x,y+.257,1.632,.079,.148,iron,6)
    post(x,y+.257,2.017,.189,.154,copper,6)
    fix('stern_'+tag,'lamp','brass')
    post(x,y+.257,1.708,.309,.122,honey,6)
    fix('stern_'+tag+'_glow','lamp_glass','glass',parent='stern_'+tag)
   else:gleam(x,y+.257,1.628,.122,'stern_'+tag)
 # Back facing sign. A shared assembly with the enamel turned outward.
 box(0,-y+.24,z,.926,.697,.972,beam)
 if far:disk(0,-y-.151,z,.503,.179,accent)
 else:emblem(0,-y-.133,z,.523,mark)
 place('stern_mark','coast.rear_badge','wood','fixture',yaw=pi)
