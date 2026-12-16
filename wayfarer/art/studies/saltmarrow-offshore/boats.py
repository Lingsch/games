def vessel(L,n,tint,trim0,wreck,spread):
 # Forward is minus Y. The frames narrow towards both ends, with a raised prow.
 planks=[pinewood,slate,ashlar[2]] if wreck else [walnut,toast,beam]
 stations=[(-.61,.044,.73),(-.53,.92,.389),(-.4,1.74,.122),(-.25,2.019,.03),(0,2.083,0),(.23,2.02,.03),(.39,1.884,.133),(.49,1.73,.214)]
 for side in [-1,1]:
  def strake(t):
   return [(side*r*(1-.77*(1-t)**2),L*y*(.87+.13*t),-.828+t*1.954+lift*t) for y,r,lift in stations]
  panel([strake(0),[(0,y,z) for x,y,z in strake(0)]],beam)
  bands=5 if far else 10
  for i in range(bands):
   a=strake(i/bands);c=strake((i+1)/bands)
   panel([a,c],tint if i==bands-1 else planks[i%3])
   if not far and i>3:run(a,.014,jet)
  run(strake(1),.091,trim0)
  run(strake(.812),.043,tint)
  for i,(x,y,z) in enumerate(strake(1)):
   if i<6 or i==7:
    h=.431 if not wreck else (.167 if i%2 else .31)
    post(x,y,z,h,.059,beam,7)
    if i<5 and (not wreck or i in [0,3]):
     x2,y2,z2=strake(1)[i+1]
     rail(x,y,z+h,x2,y2,z2+h,.048,trim0)
   if i in (2,3,4,5):
    rail(x,y,z,x*.98,y,z-.43,.071,tint)
    if not far:oval(x,y,z,.094,.09,.084,copper)
  panel([strake(1),[(0,y,z) for x,y,z in strake(1)]],planks[1] if wreck else elm)
  if not far:
   for i in range(1,9):run([(x*i/9,y,z+.007) for x,y,z in strake(1)],.009,walnut)
  panel([[strake(t)[-1],(0,*strake(t)[-1][1:])] for t in [0,.5,.8,1]],planks[0])
  panel([[strake(t)[0],(0,*strake(t)[0][1:])] for t in [0,.5,.8,1]],planks[0])
  rail(*strake(1)[0],0,-L*.643,2.33,.095,trim0)
 run([(0,y,z) for x,y,z in strake_bottom(L)],.141,beam)
 if not wreck:
  box(0,.369*L,1.879,3.367,L*.212,1.31,tint)
  box(0,.369*L,2.61,3.613,L*.231,.167,trim0)
  for s in [-1,1]:
   for i in range(4):
    y=(.293+i*.05)*L
    box(s*1.696,y,1.994,.054,.518,.547,navy)
    box(s*1.735,y,1.994,.041,.428,.451,pearl)
    box(s*1.762,y,1.994,.025,.044,.475,copper)
    box(s*1.762,y,1.994,.025,.46,.041,copper)
   for z in [1.385,2.39]:box(s*1.723,.369*L,z,.092,L*.221,.087,trim0)
   for i in range(5):post(s*1.687,(.265+i*.052)*L,2.68,.423,.049,navy,6)
   rail(s*1.687,.265*L,3.09,s*1.687,.475*L,3.09,.067,trim0)
  for i in range(-2,3):
   box(i*.596,L*.476,1.963,.469,.074,.58,pearl)
   box(i*.596,L*.4795,1.963,.055,.08,.63,trim0)
   box(i*.596,L*.4795,1.963,.49,.08,.045,trim0)
  box(0,L*.262,1.89,.91,.121,1.29,walnut)
 else:
  for i in range(10):
   y=L*.263+i*.248
   rail(-1.7,y,1.21,-.38+random.uniform(-.32,.39),y,1.42+random.uniform(0,.45),.102,planks[i%3])
   rail(1.7,y,1.22,.93+random.uniform(-.22,.39),y,1.48,.086,beam)
   crust(-1.61,y,1.31)
 part('frames')
 if not wreck:
  for i in [-1,1]:gleam(i*1.398,L*.439,2.697,.137,'poop_'+('port' if i<0 else 'starboard'))
 for m in range(n):
  y=-.043*L if n==1 else (-.218+.373*m)*L
  if m==2:y=.392*L
  h=(8.55-m*1.169) if not wreck else (6.49 if m==0 else 2.56)
  base0=2.7 if m==2 else 1.126
  post(0,y,base0,h-base0,.142,beam,10)
  for z in [base0+.056,h-.19,h-.83]:post(0,y,z,.077,.164,trim0,9)
  if wreck and m>0:
   rail(0,y,h,1.75,y-1.33,1.22,.114,beam)
   part('stump');continue
  span=2.28-.221*m
  top=h-.874
  rail(-span,y,top,span,y,top,.082,beam)
  for side in [-1,1]:
   for sign in [-1,1]:
    rail(.04*side,y,h-.16,side*1.749,y+sign*.73,base0+.097,.024,sand if not wreck else beam)
   rail(0,y,h-.16,side*span,y,top,.023,beam)
   if not far:
    for i in range(1,10):
     f=i/11
     x=side*(1.749*(1-f)+.04*f)
     z=(base0+.097)*(1-f)+(h-.16)*f
     rail(x,y-.73*(1-f),z,x,y+.73*(1-f),z,.014,sand)
  part('rigging')
  if spread or wreck:
   for k in range(6):
    drop=2.917*(1-.117*m)*(random.uniform(.35,1) if wreck else 1)
    rows=[]
    for j in range(5):
     f=j/4
     rows.append([(span*((k+u)/3-1)*(1-.106*f),y-.092-.494*sin(f*pi),top-drop*f) for u in [0,1]])
    panel(rows,[ashlar[2],slate][k%2] if wreck else [sand,ivory][k%2])
    run([r[0] for r in rows],.024,tint)
    run(rows[-1],.033,trim0)
  else:
   for i in range(8):
    x=-span+i*span/4
    rail(x,y,top-.205,x+span/4,y,top-.205,.216 if i%2 else .19,ivory)
    rail(x,y-.224,top-.373,x,y-.089,top+.043,.033,tint)
  fix('sail_'+str(m),'sail','linen',notes='Furled or torn state belongs to this scenic vessel.')
  if not wreck:
   panel([[(i*.31,y+.161*sin(i*1.7),h+.5-j*.478-.044*i) for i in range(5)] for j in [0,1]],tint)
   post(0,y,h,.534,.041,trim0,7)
   fix('colors_'+str(m),'pennant','linen')
 coil(.967,-.123*L,1.153,'hawser')
 coil(-1.081,.074*L,1.156,'painter')
def strake_bottom(L):
 return [(0,-.531*L,-.794),(0,.426*L,-.794)]
for k,L,n,t,r in [('packet',16,2,ocean,foil),('lugger',13,1,russet,sand),('merchant',18,3,navy,ivory),('corsair',15,2,jet,sunset),('shoals',15,2,slate,pinewood),('strand',12,1,pinewood,elm),('reef',12,1,walnut,ashlar[2])]:
 collect(k,vessel,L,n,t,r,k in ('shoals','strand','reef'),k=='corsair')
