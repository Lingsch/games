exec(open('common.py').read())
barn=True
inside=False

def slope(x,y,z,w,d,h,m,angle):
 start=len(verts)
 box(0,0,0,w,d,h,m)
 for i in range(start,len(verts)):
  u,v,q=verts[i]
  verts[i]=(x+u*cos(angle)-q*sin(angle),y+v,z+u*sin(angle)+q*cos(angle))

def build(far):
 # Match the original 7 x 6 log frame, 0.5 m stone base and 0.92 gable pitch.
 box(0,0,.236,7.4,6.4,.472,stone[0])
 if not far:
  for s in [-1,1]:
   for j in range(10):box((j-4.5)*.724,s*3.177,.27,.703,.126,.388,stone[(j+site)%4])
   for j in range(8):box(s*3.663,(j-3.5)*.752,.27,.129,.721,.388,stone[(j+1)%4])
 box(0,2.914,2.087,7,.172,3.226,toast)
 for s in [-1,1]:
  box(s*3.407,0,2.087,.186,6,3.226,toast)
  box(s*2.402,-2.91,2.087,2.196,.18,3.226,toast)
  if not far:
   for j in range(13):
    z=.611+j*.247
    m=[oak,wood[1],wood[4]][(site+j)%3]
    box(s*3.475,0,z,.154,6.031,.229,m)
    box(s*2.402,-2.975,z,2.177,.148,.229,m)
    if s>0:box(0,2.975,z,6.98,.149,.229,m)
  for t in [-1,1]:
   box(s*3.49,t*2.953,2.129,.224,.238,3.371,beam)
   box(s*3.569,t*1.462,2.124,.145,.164,3.322,elm)
   if not far:
    rail(s*3.58,t*.103,.67,s*3.58,t*1.392,3.441,.06,beam)
    rail(s*3.58,t*2.881,.67,s*3.58,t*1.511,3.441,.06,beam)
  # Independent front and back gables, dark interior behind the doors.
  y=s*2.944
  add([(-3.49,y,3.676),(3.49,y,3.676),(0,y,7.452)],[(0,1,2)],pine)
  box(0,s*3.055,3.713,7.21,.176,.192,beam)
  for j in [-1,1]:
   rail(0,s*3.058,6.93,j*3.43,s*3.058,3.778,.108,beam)
   rail(0,s*3.063,3.78,j*1.706,s*3.063,5.391,.074,elm)
  box(0,s*3.056,5.297,.173,.145,3.238,beam)
  # Eaves, ridge and staggered courses.
  a=-s*math.atan(.92)
  slope(s*2.05,0,5.636,5.667,7.2,.206,russet,a)
  box(s*4.098,0,3.712,.163,7.23,.211,beam)
  if not far:
   for j in range(10):
    x=.205+j*.41
    for i in range(9):
     slope(s*x,(i-4)*.8,7.65-.92*x,.609,.791,.102,tile[(i*3+j+site)%5],a)
   for t in [-1,1]:slope(s*2.05,t*3.617,5.66,5.735,.125,.266,accent,a)
 box(0,0,7.586,.337,7.378,.211,beam)
 box(0,-2.453,2.046,2.77,.058,3.145,walnut)
 box(0,-2.961,3.382,2.69,.235,.614,elm)
 box(0,-3.194,3.157,5.914,.127,.168,iron)
 for s in [-1,1]:
  box(s*1.386,-3.041,1.792,.172,.168,2.647,beam)
  for j in range([2,3,1,2][site]):
   x=s*(1.915+.422*j)
   box(x,-3.072,2.454,.268,.055,.767,walnut)
   if not far:
    for k in range(5):box(x,-3.122,2.16+.146*k,.289,.113,.063,accent)
 part('Log walls and gable roof')
 # Two sliding panels remain closed for the solid, non-enterable farm prop.
 for s,name in [(-1,'left'),(1,'right')]:
  x=s*.661
  box(x,-3.172,1.778,1.308,.122,2.611,accent)
  if not far:
   for i in range(6):box(x+(i-2.5)*.211,-3.244,1.776,.203,.031,2.573,accent if i%2 else toast)
  for h in [.647,2.893]:box(x,-3.288,h,1.304,.092,.144,elm)
  rail(s*.112,-3.29,.726,s*1.198,-3.29,2.828,.072,ivory)
  disk(s*.14,-3.344,1.703,.081,.092,iron)
  for t in [-1,1]:disk(x+t*.396,-3.279,3.135,.09,.091,iron)
  place(name+'_slider','barn.sliding_panel','wood','fixture',pivot='slide',collision='existing',
        ref='places.js farm '+basekey+' barn footprint',notes=('Local -X' if s<0 else 'Local +X')+' travel 0 to 1.32 m. Leave 1.34 m clear along rail. Closed display only. Retain solid footprint.')
 badge(0,-3.222,4.858,.687)
 place('gable_sign','barn.roundel','wood','fixture')
 if not far:
  # A different loft silhouette for each farm, within the existing gable.
  if site==0:
   for j in range(4):box(0,-3.187,5.826+j*.139,.92-.144*j,.133,.072,leaf)
  if site==1:
   box(0,-3.309,5.977,1.419,.701,.142,ochre)
   for s in [-1,1]:rail(s*.483,-3.073,5.495,s*.483,-3.576,5.917,.039,beam)
  if site==2:
   for s in [-1,1]:
    disk(s*1.683,-3.174,4.329,.291,.07,sea)
    disk(s*1.683,-3.226,4.329,.184,.071,walnut)
    box(s*1.683,-3.279,4.329,.417,.036,.054,foil)
  if site==3:
   for j in range(5):box((j-2)*.223,-3.152,5.813,.151,.066,.865-.201*abs(j-2),indigo)
  part('Loft detailing')

for site,(basekey,title,accent,owner,depth) in enumerate(sites[:4]):
 key=basekey+'_barn'
 for mode in ['near','far']:
  build(mode=='far')
  export('farms/'+mode+'/'+key)
