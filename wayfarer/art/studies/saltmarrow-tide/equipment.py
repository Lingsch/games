# Remote coastal trades. The two work bays sit on opposite sides of the door.
depths=dict(gullA=4.49,gullB=3.677,gullC=4.52,gullD=3.61,bramA=4.34,bramB=5.03,cragA=3.81,cragB=3.981,cragC=5.65,lkeeper=3.67,bwA=5.66,bwB=4.52,bwC=3.669)
def joinery(x,y,id):
 for t in [-1,1]:
  for r in [-1,1]:
   box(x+t*.63,y+r*.261,.478,.114,.141,.742,beam)
   if not far:box(x+t*.63,y+r*.261,.224,.15,.174,.122,edge)
  box(x,y+t*.238,.711,1.466,.114,.158,accent)
 box(x,y,.346,1.371,.559,.073,elm)
 for j in [-1,0,1]:box(x,y+j*.259,.857,1.663,.248,.096,pine if j else elm)
 if not far:
  for t in [-1,1]:
   for j in [-1,0,1]:post(x+t*.63,y+j*.259,.904,.007,.022,iron,6)
 fix(id,'trestle','wood',collision='solid',notes='Fixed work bay. Reuse the supplied low frontage proxy.')
def wall_sign(x,y,z,id):
 rail(x,y,z+.394,x,y,z+.73,.032,iron)
 rail(x,y,z+.68,x,y+.501,z+.68,.047,elm)
 if far:
  disk(x,y,z,.416,.149,accent)
  disk(x,y-.11,z,.21,.074,foil)
 else:emblem(x,y,z,.438,mark)
 fix(id,'trade_roundel','wood')
def load_rack(x,y,id,l):
 for t in [-1,1]:
  a=x+t*.757
  post(a,y,.085,2.393,.073,beam,8)
  post(a,y,.113,.279,.128,accent,8)
  post(a,y,2.291,.176,.118,edge,8)
  rail(a,y,1.866,a-t*.377,y,2.356,.047,elm,5)
 box(x,y,2.394,1.82,.177,.159,accent)
 if not far:
  box(x,y-.069,2.41,1.87,.077,.039,foil)
  braid(x,y-.113,2.299,1.054,ivory)
 part(id+'_lintel')
 if l=='catch':
  for j in range(4):
   a=x+(j-1.5)*.317
   rail(a,y-.076,2.331,a,y-.076,2.011,.018,rope)
   oval(a,y-.081,1.719,.119,.086,.36,silver if j%2 else ochre)
   for t in [-1,1]:rail(a,y-.085,1.971,a+t*.113,y-.085,2.133,.034,brine)
   if not far:
    disk(a,y-.167,1.516,.032,.025,jet)
    for i in range(3):box(a,y-.163,1.647+i*.077,.122,.021,.016,ivory)
   loose(id+'_catch_'+str(j),'hung_catch','fish')
 elif l=='net':
  n=5 if far else 11
  for i in range(n+1):
   a=x-.658+i*1.316/n
   for t in [-1,1]:
    q=min(n-i if t>0 else i,n-1)
    if q:rail(a,y,2.307,a+1.316*t*q/n,y-.167*q/n,2.307-.957*q/n,.013,linen,4)
  rail(x-.658,y-.153,1.437,x+.658,y-.153,1.437,.028,deep)
  for j in range(7):
   oval(x+(j-3)*.211,y-.04,2.261,.067,.069,.093,sunset if j%2 else ivory)
  loose(id+'_net','mending_net','fiber')
 elif l=='bunting':
  drape(x-.698,y-.06,2.338,1.396,.223,rope)
  for i in range(5):
   a=x+.263*(i-2);z=2.327-.223*(1-((i-2)*.379)**2)
   add([(a-.122,y-.074,z),(a+.122,y-.074,z),(a,y-.112,z-.348)],[(0,2,1)],[ivory,sunset,indigo,ochre,foam][i])
  fix(id+'_colours','bunting','linen')
  wall_sign(x,y,1.625,id+'_roundel')
 elif l=='signals':
  for i in range(3):
   a=x+(i-1)*.437
   if far:box(a,y,1.942,.371,.054,.636,[ivory,sunset,ocean][i])
   else:
    for j in range(4):
     box(a,y-.043*j,2.241-j*.171,.396,.063,.185,ivory if (j+i)%2 else [ocean,sunset,deep][i])
    rail(a-.196,y,2.324,a+.196,y,2.324,.029,foil)
   fix(id+'_cloth_'+str(i),'signal_cloth','linen')
 else:wall_sign(x,y,1.637,id+'_roundel')
def low_goods(x,y,id,goods):
 for i in range(3):
  a=x+(i-1)*.461;nm=id+'_stock_'+str(i+1);m=[ocean,ivory,sunset][i];z=.906
  if goods=='flowers':
   if far:
    post(a,y,z,.364,.143,accent,6);loose(nm,'flowerpot','ceramic',id)
    oval(a,y,1.408,.179,.185,.203,leaf)
    fix(nm+'_plant','flowering_plant','leaf',parent=nm,notes='Empty pot remains when plant is removed.')
   else:
    planter(a,y,z,nm,[rose,plum,quince][i],.176);records[-2]['support']=id
  elif goods=='corks':
   if far:
    oval(a,y,z+.171,.136,.144,.187,m);loose(nm,'cork_float','cork',id)
   else:floatball(a,y,z,nm,m,id)
  elif goods=='line':
   if far:
    post(a,y,z,.146,.17,rope,8);loose(nm,'rope_coil','hemp',id)
   else:cord(a,y,z,nm,id,.151)
  elif goods=='bobbins':
   if far:
    post(a,y,z,.277,.098,m,8);loose(nm,'spool','fiber',id)
   else:spool(a,y,z,nm,m,id)
  elif goods=='jars':
   if far:
    post(a,y,z,.388,.102,m,8);loose(nm,'bottle','glass',id)
    post(a,y,z+.38,.081,.043,toast,6);loose(nm+'_cork','stopper','cork',nm)
   else:flask(a,y,z,nm,m,id)
  elif goods=='fruit':
   if far:
    post(a,y,z,.133,.173,m,8);loose(nm,'glazed_bowl','ceramic',id)
   else:dish(a,y,z,nm,id,m)
   for j in range(3):
    t=tau*j/3
    u=a+.096*cos(t);v=y+.096*sin(t)
    if far:post(u,v,z+.093,.117,.073,[berry,pear,peach][i],5)
    else:
     oval(u,v,z+.146,.078,.075,.081,[berry,pear,peach][i])
     lance(u,v,z+.231,.067*cos(t),.066*sin(t),.034,.027,leaf)
    loose(nm+'_fruit_'+str(j),'orchard_fruit','fruit',nm,notes='Display stock. Preserve all existing pickups.')
  elif goods=='dairy':
   vsl(a,y,z,[(0,.122),(.061,.149),(.268,.156),(.346,.089),(.381,.109),(.391,.083),(.084,.098)],ivory)
   if not far:
    ring(a,y,z+.193,.152,.021,accent,12)
    arc(a+.133,y,z+.241,.094,-pi*.51,pi*.51,.026,elm,14)
   loose(nm,'milk_jug','ceramic',id)
  else:
   box(a,y,z+.134,.354,.346,.266,elm)
   for t in [-1,1]:box(a+t*.113,y,z+.134,.038,.365,.276,iron)
   if not far:disk(a,y-.181,z+.136,.047,.026,redwax)
   loose(nm,'sealed_parcel','wood',id)
def bay(x,y,id,top,goods):
 joinery(x,y,id)
 load_rack(x,y+.322,id,top)
 low_goods(x,y,id,goods)
 for j in [-1,1]:
  nm=id+'_basket_'+str(j+1)
  a=x+j*.298
  if far:post(a,y,.387,.252,.206,toast,8)
  else:
   vsl(a,y,.387,[(0,.154),(.268,.242),(.268,.211),(.021,.129),(.021,.003)],toast,10)
   for k in range(5):ring(a,y,.421+.048*k,.169+.015*k,.012,linen if k%2 else rope,10)
   arc(a,y,.644,.214,0,pi,.019,elm,18)
  loose(nm,'willow_basket','willow',id,notes='Open top. Query bounds only.')
def village():
 y=-depths[key];x=min(2.517,sites[key]['shell'][0]*.341)
 modes={
 'gullA':('sign','corks','catch','line'),
 'gullB':('net','line','signals','corks'),
 'gullC':('sign','flowers','signals','bobbins'),
 'gullD':('catch','jars','catch','parcels'),
 'bramA':('bunting','fruit','sign','flowers'),
 'bramB':('sign','dairy','signals','line'),
 'cragA':('signals','line','sign','corks'),
 'cragB':('bunting','flowers','sign','jars'),
 'cragC':('bunting','jars','catch','dairy'),
 'lkeeper':('signals','jars','sign','line'),
 'bwA':('sign','parcels','bunting','jars'),
 'bwB':('net','bobbins','sign','line'),
 'bwC':('sign','parcels','signals','parcels')}
 left,a,right,c=modes[key]
 bay(-x,y,'west',left,a);bay(x,y,'east',right,c)
 for t,side in [(-1,'left'),(1,'right')]:
  xx=(x-.683)*t
  post(xx,y+.32,2.461,.107,.099,bellmetal,8)
  part(side+'_socket')
  if far:
   post(xx,y+.32,2.55,.078,.151,iron,6)
   post(xx,y+.32,2.89,.093,.157,copper,6)
   fix(side+'_lamp','lamp','brass')
   post(xx,y+.32,2.61,.311,.135,honey,6)
   fix(side+'_lamp_glow','lamp_glass','glass',parent=side+'_lamp')
  else:gleam(xx,y+.32,2.543,.144,side+'_lamp')
