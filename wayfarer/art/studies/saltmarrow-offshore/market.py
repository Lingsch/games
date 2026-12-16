def stall(tint):
 for t in [-1,1]:
  for s in [-1,1]:
   x,y=t*1.29,s*.55
   post(x,y,0,2.761,.092,beam,8)
   for h in [.026,.82,2.293,2.519]:post(x,y,h,.095,.111,copper,8)
   rail(x,y,2.061,t*.809,y,2.579,.071,elm)
  rail(-1.763,t*1.026,2.517,1.763,t*1.026,2.517,.052,beam)
  for i in range(13):
   box((i-6)*.212,t*.575,.47,.206,.064,.876,wood[i%4])
  box(t*1.359,0,.47,.068,1.195,.909,toast)
 for i in range(8):box(0,(i-3.5)*.159,.91,2.842,.155,.084,elm)
 box(0,0,.179,2.79,1.22,.119,tint)
 rail(-1.829,0,3.27,1.829,0,3.27,.081,copper)
 part('stand')
 for i in range(7):
  x=(i-3)*.504
  color=tint if i%2==0 else ivory
  for t in [-1,1]:
   pts=[[(x+u,t*j*.27,3.309-.201*j-.06*sin(j*pi/4)) for u in [-.252,.252]] for j in range(5)]
   panel(pts,color)
   run([a[0] for a in pts],.016,sand)
   panel([pts[-1],[(x+u,t*1.094,2.329) for u in [-.252,.252]]],color)
   disk(x,t*1.093,2.331,.249,.038,color)
   if not far:disk(x,t*1.122,2.258,.055,.027,foil)
 fix('awning','canopy','linen')
 for i in range(3):
  x=(i-1)*.818
  tray='tray_'+str(i)
  box(x,0,.984,.793,1.006,.063,elm)
  for t in [-1,1]:
   box(x+t*.377,0,1.071,.039,1.006,.119,toast)
   box(x,t*.483,1.071,.716,.04,.119,toast)
  loose(tray,'tray','wood',notes='Open tray. Use floor and four rim proxies before enabling physics.')
  for j in range(3):
   u=x+(j-1)*.229
   if key=='fishmongers':
    oval(u,0,1.11,.108,.297,.094,[ocean,slate,pinewood][i])
    for t in [-1,1]:rail(u,.228,1.118,u+t*.083,.384,1.153,.034,sand)
    oval(u,-.167,1.192,.023,.022,.019,jet)
    for t in [-1,1]:rail(u+t*.084,-.131,1.16,u+t*.083,.152,1.154,.013,pearl)
    kind,matname='catch','fish'
   else:
    y=(j-1)*.164
    m=[sunset,ochre,moss][i] if key=='orchard' else [russet,port,heath][i]
    if key=='orchard':
     oval(u,y,1.138,.105,.114,.122,m)
     rail(u,y,1.23,u+.026,y,1.293,.012,beam)
     oval(u-.036,y,1.265,.051,.019,.015,moss,7)
     kind,matname='fruit','fruit'
    else:
     vsl(u,y,1.016,[(0,.081),(.115,.11),(.224,.081),(.246,.028),(.331,.067)],m,9)
     ring(u,y,1.258,.036,.016,sand,9)
     kind,matname='spice_pouch','linen'
   loose(tray+'_stock_'+str(j),kind,matname,tray,notes='Scenic display. Pending vendor and catalog matching.')
def notices():
 for t in [-1,1]:
  post(t*.9,0,0,2.432,.106,beam,8)
  for h in [.03,.849,2.181]:post(t*.9,0,h,.147,.132,copper,8)
  rail(-1.137,t*.397,2.4,1.137,t*.397,2.4,.054,elm)
  for i in range(11):rail((i-5)*.21,0,2.786,(i-5)*.21,.402*t,2.412,.13,[port,russet,sunset][i%3])
 for i in range(8):box(0,0,1.021+i*.164,1.972,.143,.159,wood[i%4])
 part('notice_board')
 for i,(x,z) in enumerate([(-.519,1.872),(.315,1.854),(-.14,1.303),(.553,1.284)]):
  box(x,-.089,z,.431,.024,.508,ivory)
  for j in range(5):box(x,-.106,z+.182-j*.057,.343-j*.031,.014,.016,slate)
  disk(x+.11,-.127,z-.156,.057,.045,port)
  disk(x,-.117,z+.221,.023,.032,copper)
  fix('sheet_'+str(i),'notice','paper',notes='Unlettered notice. Keep the one Admiralty Notices board prompt.')
def basin():
 for h,r,m in [(.119,1.349,slate),(.879,1.349,copper),(2.242,.848,foil)]:
  ring(0,0,h,r,.054,m,36)
 for i in range(24):
  a=(i+.5)*tau/24
  box(1.229*cos(a),1.229*sin(a),.574,.119,.189,.237,foam if i%2 else brine,a)
 part('basin_frieze')
 for i in range(6):
  a=i*pi/3
  x,y=sin(a),cos(a)
  for j in range(4):
   r=.877+j*.071
   oval(x*r,y*r,1.008,.116-j*.015,.096,.027,pearl,8)
  fix('foam_'+str(i),'splash','water',notes='Follows the existing fountain. No extra well target.')
def cutter(tint):
 for s in [-1,1]:
  pts=[(s*.711*sin(j*pi/12),-1.881*cos(j*pi/12),.375) for j in range(13)]
  run(pts,.052,tint)
  rail(0,-.702,3.194,0,s*1.82,.41,.017,sand)
  rail(0,-.702,2.763,.66*s,.221,.391,.013,beam)
 part('gunwale')
 rail(0,-.702,.842,0,1.029,.842,.026,beam)
 for i in range(5):
  y=-.691+i*.331
  panel([[(0,y,.878),(.012,y,2.9-i*.397)],[(0,y+.331,.878),(.012,y+.331,2.9-(i+1)*.397)]],tint if i in (1,4) else ivory)
 fix('canvas','sail','linen')
def racks():
 for x in [-1.599,1.599]:
  for h in [.944,2.154,2.364]:post(x,0,h,.059,.079,sand,8)
 rail(-1.6,0,2.306,1.6,0,2.306,.029,beam)
 part('line')
 for i in range(7):
  x=(i-3)*.44
  rail(x,0,2.302,x,-.084,1.971,.014,sand)
  oval(x,-.098,2.113,.088,.071,.144,sunset if i%2 else ivory)
  loose('float_'+str(i),'net_float','cork')
def cargo(tint):
 for i,(x,z) in enumerate([(-.68,0),(.68,0),(.22,1.24)]):
  for t in [-1,1]:
   for j in range(6):box(x+(j-2.5)*.207,t*.607,z+.62,.202,.052,1.181,wood[(j+i)%4])
   box(x+t*.605,0,z+.62,.048,1.179,1.16,toast)
   box(x,0,z+.62+t*.581,1.246,1.241,.071,elm)
   for h in [.119,1.119]:box(x,t*.645,z+h,1.248,.066,.103,beam)
   for y in [-.676,.676]:rail(x-.501,y,z+.138,x+.501,y,z+1.129,.057,tint)
   for a in [-1,1]:box(x+t*.496,a*.663,z+.62,.098,.059,1.228,tint)
   box(x+t*.496,0,z+1.209,.098,1.264,.052,tint)
  seal(x,-.726,z+.606,.132,tint)
  fix('case_'+str(i),'sealed_freight','wood',notes='Sealed scenic load. Keep existing stack collider and nearby admiral containers.')
for k,m in [('fishmongers',navy),('orchard',ochre),('spices',sunset)]:collect(k,stall,m)
collect('notices',notices)
collect('fountain',basin)
for k,m in [('dory',ocean),('tender',sunset),('skiff',pinewood)]:collect(k,cutter,m)
for k in ['neteast','netwest']:collect(k,racks)
for k,m in [('wharf_west',navy),('wharf_east',port),('salt_load',sea),('cloth_load',indigo)]:collect(k,cargo,m)
