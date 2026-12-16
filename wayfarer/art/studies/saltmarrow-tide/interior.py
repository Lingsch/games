def pennant(x,y,z,r,id,m,a=0):
 # Dovetail banner with three curved vertical folds and a brass throat.
 rail(x-r*.54,y,z,x+r*.54,y,z,.031,elm)
 for j in range(10):
  def pt(k,v):
   t=k/10
   return x+(t-.5)*r,y-.065*sin(t*3*pi),z-v*r*(1.409-.366*(1-abs(2*t-1)))
  add([pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1)],[(0,3,2,1)],m if j not in [1,8] else edge)
 for t in [-1,1]:
  disk(x+t*r*.42,y-.022,z,.042,.07,foil)
  post(x+t*r*.42,y,z,.131,.017,iron)
 emblem(x,y-.101,z-.477*r,r*.281,['star','salt','gull','shell'][a%4])
 fix(id,'signal_flag','linen')
def tidal_clock(x,y,z,r,id):
 disk(x,y,z,r,.139,beam)
 disk(x,y-.081,z,r*.963,.079,copper)
 disk(x,y-.138,z,r*.873,.066,navy)
 circle(x,y-.183,z,r*.795,.025,goldleaf,36)
 for j in range(24):
  a=j*pi/12
  rail(x+r*.706*cos(a),y-.189,z+r*.706*sin(a),x+r*.824*cos(a),y-.189,z+r*.824*sin(a),.019,ivory)
  if j%3==0:disk(x+r*.621*cos(a),y-.19,z+r*.621*sin(a),.055,.062,pearl)
 for j in range(4):
  x0=x+r*(j-1.5)*.175
  arc(x0,y-.199,z-r*.217,r*.088,0,pi,.018,brine,16)
 disk(x,y-.204,z+.226*r,.154*r,.038,ivory)
 disk(x+.061*r,y-.228,z+.281*r,.141*r,.032,navy)
 fix(id,'tide_dial','brass',notes='Display only. Retain the original game clock.')
 for i,t in enumerate([.862,2.896]):
  R=r*(.737-.229*i)
  rail(x,y-.275-.06*i,z,x+R*cos(t),y-.275-.06*i,z+R*sin(t),.028,foil)
  disk(x+R*cos(t),y-.275-.06*i,z+R*sin(t),.046,.066,ivory)
  disk(x,y-.275-.06*i,z,.091,.065,foil)
  fix(id+'_hand_'+str(i),'dial_pointer','brass',parent=id,pivot='center',origin=(x,z,-y+.275+.06*i),notes='Local Z rotates through 360 degrees on the dial face.')
def logbook_wall(x,y,z,id):
 trim(x,y,z,1.831,1.473,beam)
 part('Notice frame')
 for j in range(2):
  for t in range(4):
   a=x+(t-1.5)*.408;h=z+(j-.5)*.609
   box(a,y-.129,h,.339,.053,.493,paper)
   for k in range(4):
    box(a-.013,y-.166,h+.121-k*.071,.254-.016*((t+k)%4),.017,.015,toast)
   disk(a+.069,y-.169,h-.136,.044,.035,redwax)
   loose(id+'_sheet_'+str(j*4+t),'posted_notice','paper',notes='Decorative marks. No quest or writing binding.')
def net_panel(x,y,z,id):
 for s in [-1,1]:post(x+s*.852,y,z-1.112,1.226,.037,elm)
 rail(x-.887,y,z,x+.887,y,z,.044,oak)
 part(id+'_mount')
 for j in range(-5,6):
  for s in [-1,1]:
   n=min(7,5-s*j)
   if n>0:rail(x+j*.162,y,z-.062,x+(j+s*n)*.162,y,z-.062-.145*n,.011,linen,4)
 rail(x-.822,y,z-1.071,x+.822,y,z-1.071,.026,deep)
 for j in range(11):oval(x+(j-5)*.16,y,z-.039,.063,.052,.086,sunset if j%3==0 else ivory)
 for j in range(7):oval(x+(j-3)*.24,y,z-1.114,.05,.049,.073,iron)
 loose(id,'weighted_net','fiber',notes='Headrope, sewn corks and lead line move together.')
def sample_rack(x,y,z,id,type):
 box(x,y,z,1.821,.157,.146,beam)
 for i in range(5):post(x+(i-2)*.33,y-.126,z-.091,.184,.031,foil)
 part(id+'_rail')
 for i in range(5):
  a=x+(i-2)*.33;nm=id+'_'+str(i)
  if type=='fish':
   rail(a,y-.122,z,a,y-.122,z-.263,.014,rope)
   # Tail-up cured catch with a silver belly.
   oval(a,y-.135,z-.477,.092,.082,.273,[silver,ochre,pinewood][i%3])
   for t in [-1,1]:rail(a,y-.141,z-.294,a+t*.097,y-.141,z-.154,.028,copper)
   disk(a,y-.205,z-.633,.022,.056,jet)
   loose(nm,'dried_fish','fish',notes='Display only. No new food item.')
  elif type=='line':
   for t in range(4):
    pts=[(a+(.098+t*.008)*cos(j*tau/16),y-.163-t*.012,z-.351+(.329+.017*t)*sin(j*tau/16)) for j in range(17)]
    tube(pts,.014,linen if i%2 else rope,5)
   box(a,y-.191,z-.265,.206,.116,.054,accent)
   loose(nm,'skein','fiber')
  elif type=='sample':
   for k in range(7):
    def pt(u,v):return a+.039*(u-3.5),y-.156+.023*sin(u*2.71),z-v*(.617+.094*(i%3))
    add([pt(k,0),pt(k,1),pt(k+1,1),pt(k+1,0)],[(0,1,2,3)],[sunset,brine,deep,berry,indigo][i])
   for j in range(2):box(a,y-.189,z-.466+.047*j,.269,.014,.023,ivory)
   loose(nm,'swatch','linen')
  else:
   circle(a,y-.148,z-.139,.087,.019,foil,14)
   vsl(a,y-.172,z-.544,[(0,.138),(.041,.126),(.127,.084),(.251,.072),(.282,.046)],bellmetal,10)
   fix(nm,'bell','brass')
   post(a,y-.172,z-.589,.113,.019,iron)
   oval(a,y-.172,z-.58,.038,.038,.047,iron)
   fix(nm+'_tongue','clapper','iron',parent=nm,pivot='mount',origin=(a,z-.476,-y+.172),notes='Swing about local X within 16 degrees either side of rest.')
def great_window():
 Y=d/2-.137
 for j in range(4):
  a=j*pi/2+.785
  x=.778*cos(a);z=3.046+.778*sin(a)
  disk(x,Y,z,.759,.119,navy)
  disk(x,Y-.078,z,.669,.081,[pearl,foam,brine,ivory][j])
  circle(x,Y-.142,z,.564,.021,foil)
  for k in range(8):
   t=k*pi/4
   rail(x,Y-.156,z,x+.603*cos(t),Y-.156,z+.603*sin(t),.017,slate)
 for i in range(32):
  a=tau*i/32
  disk(1.649*cos(a),Y,3.046+1.649*sin(a),.193,.181,pale[i%4])
  disk(1.619*cos(a),Y-.103,3.046+1.619*sin(a),.048,.087,foil)
 part('Four tidal panes')
 tidal_clock(0,Y-.176,3.046,.716,'lunar_dial')
 for side in [-1,1]:
  for j in range(4):
   y=4.63-3.156*j
   x=side*5.023
   for h,r,m in [(0,.339,slate),(.178,.303,edge),(.275,.264,navy),(3.968,.318,slate),(4.103,.382,edge)]:
    post(x,y,h,.173,r,m,10)
   post(x,y,.377,3.655,.209,ivory,12)
   for k in range(5):ring(x,y,.578+k*.742,.211,.017,copper,12)
   rail(x,y,3.774,x-side*.826,y,4.498,.101,slate)
   part('Colonnade')
   pennant(side*4.522,y,3.854,.69,'chapel_sail_'+str(j+4*(side>0)),[ocean,plum,sunset,deep][j],j)
  x=side*2.086
  display(x,6.929,1.682,1.2,'vigils_'+str(side+1),'candles',4)
  suspend(x,6.82,3.414,'choir_lamp_'+str(side+1))
 rug(0,-.379,1.901,10.421,navy)
 loose('aisle','ceremonial_runner','wool')
def public_room():
 y=d/2
 for s,tag in [(-1,'port'),(1,'starboard')]:
  suspend(s*(w/2-.744),y-.619,2.146,tag+'_lamp')
 if trade=='tides':
  great_window();return
 if trade in ('cellar','gale','captains'):
  for j,x in enumerate([-4.941,-2.81,-.689,1.43,3.55,5.67]):
   pennant(x,y-.282,3.046,.706,'colours_'+str(j),[ocean,deep,sunset,indigo,ochre,port][(index+j)%6],j)
  for j,x in enumerate([-3.844,-1.701,.382,2.49,4.652]):
   box(x,y-.321,2.568,.091,.098,.813,beam)
   rail(x,y-.376,2.487,x,y-.797,2.487,.053,elm)
   part('Bar hook')
   gleam(x,y-.796,1.846,.118,'watch_light_'+str(j))
  shelf(-4.021,y-.311,1.336,2.471,'upper_bar')
  for i in range(7):flask(-4.921+i*.3,y-.311,1.336,'bar_glass_'+str(i),[ocean,deep,amber][(i+index)%3],'upper_bar')
  for j,(x,Y) in enumerate([(-.5,0),(2.6,-2.6),(-3.4,-2.6),(3,3)]):
   compass(x,Y,1.308,'table_mat_'+str(j))
  if trade=='cellar':sample_rack(-1.476,y-.189,1.967,'service_bells','bell')
  if trade=='gale':chart(-1.48,y-.159,1.426,1.752,.93,'wind_chart')
  if trade=='captains':net_panel(-1.38,y-.351,2.011,'cove_net')
  for s in [-1,1]:
   x=s*3.883;Y=-d/2+.209
   # Back of the room faces the camera through the cutaway.
   for j in range(5):box(x+(j-2)*.443,Y,2.296,.398,.063,1.111-(j%2)*.194,accent if j%2 else edge)
   part('Painted panelling')
  return
 compass(0,-.827 if trade=='charts' else -1.776,1.485,'hall_compass')
 if trade=='charts':
  chart(-3.57,y-.173,2.067,2.814,1.571,'harbour_chart')
  for j in range(3):pennant(2.966+j*.738,y-.19,2.989,.569,'ensign_'+str(j),[sunset,navy,ochre][j],j)
  tidal_clock(0,y-.184,2.318,.637,'port_dial')
  display(-3.536,y-.344,1.248,2.84,'registers','books',6)
  for i in range(3):
   x=-4.453+i*.932
   post(x,y-.562,2.894,.167,.025,iron)
   rail(x,y-.562,3.012,x,y,3.012,.034,beam)
   part('Chart hanger')
   gleam(x,y-.562,2.306,.113,'chart_lamp_'+str(i))
  return
 if trade=='candles':
  for j,x in enumerate([-2.059,1.219]):
   display(x,y-.362,1.214,1.388,'cordage_'+str(j),'line' if j else 'spools',4)
   for i in range(3):
    a=x+(i-1)*.409
    rail(a,y-.455,2.78,a,y,2.78,.038,beam)
    post(a,y-.455,2.551,.228,.021,iron)
    part('Lamp hook')
    gleam(a,y-.455,1.949,.137,'oil_light_'+str(j*3+i))
  braid(0,y-.232,2.946,8.005,foam);part('Frieze')
  return
 if trade=='iron':
  for i in range(4):
   x=1.276+i*.682
   post(x,y-.263,2.479,.328,.061,beam)
   rail(x,y-.308,2.635,x,y-.049,2.635,.037,foil)
   part('Foundry peg')
   circle(x,y-.351,2.322,.267,.034,[iron,copper,silver,bellmetal][i])
   loose('casting_'+str(i),'cast_ring','metal')
  display(2.263,y-.389,1.507,2.821,'foundry','ingots',6)
  emblem(-.427,y-.198,2.176,.691,'anchor');part('Anchor mark')
  return
 if trade=='loft':
  shelf(.523,y-.35,1.481,2.857,'ship_shelf')
  model_ship(.47,y-.36,1.481,'brig','ship_shelf',1.085)
  for i in [-1,1]:cord(.491+i*1.068,y-.35,1.481,'sheet_'+str(i+1),'ship_shelf',.143)
  sample_rack(2.794,y-.161,2.761,'stays','line')
  sample_rack(-2.871,y-.169,2.917,'canvas','sample')
 else:
  display(.293,y-.33,1.446,2.757,'metal_stand','ingots',7)
  sample_rack(2.821,y-.162,2.774,'castings','bell')
  logbook_wall(-2.88,y-.212,2.129,'cargo')
  for i in range(3):
   x=-.521+.798*i
   emblem(x,y-.226,2.423,.337,['gear','anchor','star'][i])
  part('Hall seals')
def furnish():
 if sites[key]['kind'] in ('house','home'):dwelling()
 else:public_room()
def scope(x,y,z,id,support):
 # Resting in a three-legged azimuth stand.
 for j in range(3):
  a=tau*j/3
  rail(x+.183*cos(a),y+.141*sin(a),z+.014,x,y,z+.294,.031,elm)
 post(x,y,z+.241,.103,.066,copper)
 ring(x,y,z+.075,.114,.016,brass_m,16)
 loose(id+'_stand','tripod','wood',support)
 for j in range(3):
  a=j*.324-.486;t=a+.327
  rail(x+a,y,z+.404+a*.316,x+t,y,z+.404+t*.316,.066+j*.02,navy,12)
  rail(x+a,y,z+.404+a*.316,x+a+.05,y,z+.42+a*.316,.078+j*.02,foil,12)
 rail(x+.478,y,z+.555,x+.522,y,z+.569,.124,copper,14)
 rail(x+.522,y,z+.569,x+.535,y,z+.573,.109,pearl,14)
 loose(id,'spyglass','brass',id+'_stand')
brass_m=bellmetal
def herbarium(x,y,z,id,m):
 trim(x,y,z,1.755,1.215,accent)
 braid(x,y-.117,z-.467,1.491,edge)
 for j in range(3):
  a=x+.445*(j-1)
  rail(a,y-.151,z-.339,a,y-.151,z+.21,.018,leaf)
  for t in [-1,1]:lance(a,y-.156,z-.27,.191*t,-.063,.267,.068,sage)
  bloom(a,y-.197,z+.193+.057*(j%2),.191,m if j!=1 else ivory)
 fix(id,'embroidered_blossoms','linen')
def dish(x,y,z,id,support,m):
 vsl(x,y,z,[(0,.107),(.031,.135),(.114,.189),(.146,.198),(.151,.17),(.054,.113),(.049,.001)],m)
 ring(x,y,z+.143,.185,.012,ivory,12)
 loose(id,'glazed_bowl','ceramic',support)
def orchard(x,y,z,id):
 shelf(x,y,z,1.964,id)
 for i in range(3):
  a=x+(i-1)*.571
  dish(a,y,z,id+'_cup_'+str(i),id,[navy,port,deep][i])
  for j in range(3):
   t=tau*j/3
   u=a+.092*cos(t);v=y+.092*sin(t)
   oval(u,v,z+.144,.075,.073,.084,[berry,pear,peach][i])
   post(u,v,z+.221,.042,.008,beam,5)
   lance(u,v,z+.236,.067*cos(t),.066*sin(t),.026,.021,leaf)
   loose(id+'_crop_'+str(i*3+j),'orchard_fruit','fruit',id+'_cup_'+str(i),notes='Art stock only. Use an open bowl proxy.')
def lighthouse(x,y,z,id,support):
 post(x,y,z,.062,.231,slate,12)
 vsl(x,y,z+.054,[(0,.196),(.583,.129),(.617,.177),(.679,.177)],ivory)
 for j in range(3):post(x,y,z+.13+.157*j,.063,.192-.016*j,sunset,12)
 post(x,y,z+.731,.201,.137,honey,9)
 for i in range(6):post(x+.14*cos(i*pi/3),y+.14*sin(i*pi/3),z+.724,.218,.012,navy,5)
 vsl(x,y,z+.926,[(0,.191),(.133,.026)],copper,8)
 loose(id,'tower_miniature','ceramic',support,notes='Painted souvenir only. Independent of the distant working beacon.')
def shell_rack(x,y,z,id):
 trim(x,y,z,1.802,1.167,deep)
 for i in range(4):
  a=x+(i-1.5)*.412
  box(a,y-.16,z,.033,.084,1.061,elm)
 for j in [-1,0,1]:box(x,y-.142,z+j*.502,1.711,.207,.043,elm)
 fix(id,'curio_frame','wood')
 for j in [0,1]:
  for i in range(3):
   a=x+(i-1)*.412;h=z+.502*(j-1)+.031
   for t in range(7):
    ang=.52+t*.35
    rail(a,y-.182,h,a+.173*cos(ang),y-.188,h+.292*sin(ang),.024,[pearl,ivory,coral][(j+i)%3],6)
   loose(id+'_fan_'+str(j*3+i),'scallop','shell',id)
def wheelwork(x,y,z,id):
 for r,m in [(.586,beam),(.493,elm),(.183,foil)]:circle(x,y,z,r,.041,m)
 for j in range(8):
  a=j*pi/4
  rail(x,y,z,x+.704*cos(a),y,z+.704*sin(a),.037,toast)
  oval(x+.715*cos(a),y,z+.715*sin(a),.053,.045,.057,foil)
 disk(x,y,z,.127,.147,accent)
 fix(id,'helm','wood',pivot='center',origin=(x,z,-y),notes='Mount about local Z. Free turn through 360 degrees.')
def dwelling():
 # Wall displays remain above the seeded furnishings. No new floor blockers.
 for s in [-1,1]:
  for j in range(6):box(.954*s,2.588,.13+.235*j,.273,.178,.215,pick(ashlar if style=='stone' else stone2))
  box(s*1.033,2.574,1.408,.231,.29,.165,beam)
  box(s*.993,2.667,2.295,.127,.276,1.438,beam)
  rail(s*.997,2.519,2.613,s*.65,2.546,2.973,.058,edge)
  suspend(s*1.281,2.726,2.116,'firelight_'+str(s+1))
 for i in range(5):
  for j in range(6):box((j-2.5)*.31,2.741,1.729+.263*i,.292,.117,.246,pick(pale if style=='plaster' else ashlar))
 box(0,2.656,1.506,2.427,.447,.159,accent)
 box(0,2.417,1.526,2.446,.037,.049,foil)
 braid(0,2.532,3.063,1.902,edge)
 part('Keystone and hearth cheeks')
 if trade in ('weather','signals','beacon'):tidal_clock(0,2.579,2.314,.633,'tide_clock')
 elif trade in ('rope','patch','horizon'):wheelwork(0,2.527,2.311,'helm')
 else:
  trim(0,2.61,2.309,1.338,1.361,navy)
  emblem(0,2.493,2.28,.546,mark)
  fix('hearth_tile','emblem','ceramic')
 for i in [-1,1]:candlework(.849*i,2.561,1.586,'votive_'+str(i+1),.263+.049*i,None)
 if trade in ('quiet','rose','salter','tolly','byre','orchard','lace','shells'):
  rug(1.401,-.437,3.215,1.764,accent)
  loose('dinner_rug','woven_rug','wool')
 else:compass(1.419,-.462,1.413,'dinner_mat')
 rug(-1.958,1.51,.924,2.657,edge)
 loose('bedside','runner','wool')
 # West alcove above the bed
 x=-2.573
 if trade in ('quiet','rose','lace','orchard','byre'):
  herbarium(x,3.296,2.181,'stitchwork',{'quiet':violet,'rose':rose,'lace':foam,'orchard':peach,'byre':quince}[trade])
 elif trade in ('nets','ness','smoke','patch'):net_panel(x,3.103,2.787,'netting')
 elif trade in ('tolly','horizon','weather','beacon','signals'):chart(x,3.244,2.117,1.806,1.222,'survey_chart')
 elif trade=='shells':shell_rack(x,3.243,2.207,'collection')
 elif trade=='bond':logbook_wall(x,3.25,2.111,'waybills')
 else:sample_rack(x,3.149,2.634,'cordage','line')
 # East alcove, different trade displays.
 x=2.564;y=3.153
 if trade in ('horizon','signals','beacon','tolly'):
  shelf(x,y,1.663,1.941,'lookout')
  if trade=='beacon':
   lighthouse(x,y,1.663,'miniature','lookout')
   for i in [-1,1]:flask(x+i*.622,y,1.663,'oil_'+str(i+1),amber,'lookout')
  elif trade=='tolly':model_ship(x,y,1.663,'cutter','lookout',.861)
  else:
   scope(x,y,1.663,'lens','lookout')
   for i in [-1,1]:volume(x+i*.701,y,1.663,'pilot_'+str(i+1),edge,'lookout')
  if trade=='signals':
   for j in range(3):pennant(x+(j-1)*.533,3.154,2.985,.366,'signal_'+str(j),[sunset,navy,ochre][j],j)
 elif trade in ('rose','quiet'):
  display(x,y,1.498,1.941,'window_box','plants' if trade=='rose' else 'books',4)
  display(x,y,2.333,1.941,'china','flasks' if trade=='rose' else 'candles',5)
 elif trade in ('shells','nets','rope','salter','ness','patch'):
  theme={'shells':'flasks','nets':'floats','rope':'line','salter':'flasks','ness':'line','patch':'spools'}[trade]
  display(x,y,1.492,1.939,'samples',theme,5)
  other={'shells':'candles','nets':'line','rope':'spools','salter':'books','ness':'floats','patch':'line'}[trade]
  display(x,y,2.238,1.939,'spares',other,5)
 elif trade=='orchard':
  orchard(x,y,1.531,'fruit')
  display(x,y,2.312,1.94,'preserves','flasks',5)
 elif trade=='bond':
  display(x,y,1.556,1.94,'ledger','books',5)
  display(x,y,2.298,1.94,'tallies','spools',6)
 else:
  sample_rack(x,3.131,2.761,'hanging',{'byre':'bell','smoke':'fish','weather':'sample','lace':'sample'}[trade])
  display(x,y,1.358,1.94,'tools',{'byre':'line','smoke':'flasks','weather':'floats','lace':'spools'}[trade],5)
 for s in [-1,1]:
  # Timbers just inside the entrance support a carved lintel.
  box(s*1.161,-3.273,2.503,.242,.286,.66,beam)
  rail(s*1.161,-3.199,2.245,s*1.931,-3.183,2.898,.068,edge)
 box(0,-3.24,2.861,3.871,.187,.172,accent)
 part('Ship knees')
