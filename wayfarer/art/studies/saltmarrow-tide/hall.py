# Closed room shell. The current follow camera discards the near wall in its shader.
def built_floor():
 stonework=style in ('stone','temple')
 box(0,0,-.164,w+.26,d+.26,.235,navy)
 if stonework:
  for j in range(d*2):
   y=(j+.5)*.5-d/2
   cuts=[-w/2]+[i-w/2+.5*(j%2) for i in range(w) if i+j%2>0]+[w/2]
   for a,c in zip(cuts,cuts[1:]):
    box((a+c)/2,y,-.036,c-a-.012,.488,.072,pick(ashlar if style=='stone' else pale))
  for i in range(4):
   W,Y=[(w,d/2),(d,w/2)][i%2]
   for q in [-.36,-.514]:box(0,Y+q,.003,W-.6,.037,.009,accent)
   for j in range(W*2-2):
    box((j-(W*2-3)*.5)*.5,Y-.44,.009,.094,.094,.012,edge,pi/4)
   part('Stone border '+str(i)).rotation_euler.z=-i*pi/2
 else:
  for j in range(3*d):
   y=(j+.5)/3-d/2
   n=round(w/2.7)
   cuts=[-w/2]+[-w/2+w*k/n+((j*7+k*3)%5-2)*.376 for k in range(1,n)]+[w/2]
   for a,c in zip(cuts,cuts[1:]):
    box((a+c)/2,y,-.035,c-a-.009,.326,.07,pick(wood if style!='timber' else [elm,toast,oak,wood[2]]))
    for x in [a+.066,c-.066]:post(x,y,0,.004,.013,iron,6)
    if (int(abs(a)*4)+j)%5==0:box((a+c)/2,y+.085,.002,(c-a)*.651,.007,.004,toast)
 part('Floor boards' if not stonework else 'Floor flags')
def lightwell(x,Y,W,h,i):
 y=Y-.172;z=2.063 if h<4 else 2.92
 if style in ('stone','temple'):
  trim(x,y,z,1.41,1.655,slate)
  for j in range(9):
   a=j*pi/8
   disk(x+.608*cos(a),y-.071,z+.29+.536*sin(a),.146,.112,pale[j%4])
  disk(x,y-.096,z+.29,.493,.083,leaded)
  for j in range(5):
   a=j*pi/4
   rail(x,y-.154,z+.29,x+.478*cos(a),y-.154,z+.29+.478*sin(a),.026,navy)
  for j in (-1,1):box(x+j*.259,y-.11,z-.194,.444,.061,.883,pearl)
  for j in [-1,0,1]:box(x+j*.509,y-.164,z-.187,.057,.079,.941,navy)
  box(x,y-.163,z+.284,1.09,.091,.082,navy)
  if style=='temple':
   for j in [-1,1]:
    box(x+j*.253,y-.172,z-.201,.219,.044,.223,edge,pi/4)
   disk(x,y-.182,z+.29,.107,.059,honey)
 elif style=='timber':
  disk(x,y,z,.707,.122,beam)
  disk(x,y-.089,z,.632,.11,copper)
  disk(x,y-.166,z,.506,.061,leaded)
  for j in range(12):
   a=tau*j/12
   disk(x+.565*cos(a),y-.16,z+.565*sin(a),.037,.058,foil)
  for k in [-1,1]:rail(x-.359,y-.212,z+k*.359,x+.359,y-.212,z-k*.359,.032,navy)
 else:
  trim(x,y,z,1.363,1.655,beam)
  for j in [-1,1]:
   for k in [-1,0,1]:
    box(x+.279*j,y-.116,z+.456*k,.508,.044,.411,leaded if k==1 else pearl)
   xx=x+.637*j
   for k in range(3):box(xx+j*.059*k,y-.169,z,.074,.092,1.53-.057*k,accent if k%2==0 else edge)
  box(x,y-.171,z+.731,1.542,.185,.109,edge)
 box(x,y-.108,z-.784,1.552,.34,.091,elm)
 box(x,y-.277,z-.766,1.558,.043,.041,foil)
def walls():
 h=5 if style=='temple' else 3.4
 for i in range(4):
  W,Y=[(w,d/2),(d,w/2)][i%2]
  # Local positive Y points out of the room before the quarter turn.
  spans=[(-W/2,W/2)] if i!=2 else [(-W/2,-.791),(.791,W/2)]
  for a,c in spans:
   box((a+c)/2,Y+.09,h/2,c-a+.011,.18,h,wall if style in ('frame','plaster') else slate if style=='stone' else sand)
   if style in ['stone','temple']:
    for j in range(round(h/.389)):
     n=round((c-a)/1.04)
     cuts=[a]+[a+(c-a)*k/n+(.193 if j%2 else -.193) for k in range(1,n)]+[c]
     for lo,hi in zip(cuts,cuts[1:]):
      box((lo+hi)/2,Y-.028,.19+j*.389,hi-lo-.014,.065,.373,pick(ashlar if style=='stone' else pale))
   elif style=='timber':
    for j in range(13):box((a+c)/2,Y-.034,.13+.261*j,c-a,.077,.249,pick([oak,toast,wood[3],wood[0]]))
   else:
    n=round((c-a)*3.15)
    for j in range(n):
     box(a+(c-a)*(j+.5)/n,Y-.044,.547,(c-a)/n-.01,.081,1.094,accent if j%4 else pinewood)
   for z,height,m in [(.133,.189,beam),(1.04,.13,accent),(1.121,.041,foil)]:
    box((a+c)/2,Y-.102,z,c-a,.123,height,m)
  if i==2:box(0,Y+.079,(h+2.271)/2,1.621,.157,h-2.271,wall)
  for z,height,m in [(h-.168,.324,beam),(h-.37,.109,accent),(h-.451,.043,edge)]:
   box(0,Y-.084,z,W,.145,height,m)
  nwin=2 if W<9 else 3 if W<12 else 4
  centers=[(j-(nwin-1)*.5)*(W-1.417)/nwin for j in range(nwin)]
  beams=[-W/2+.145,W/2-.145]
  if i%2:
   for x in centers:lightwell(x,Y,W,h,i)
   beams.extend([(a+c)/2 for a,c in zip(centers,centers[1:])])
  elif i==2:beams.extend([-W*.31,W*.31])
  for x in beams:
   box(x,Y-.116,h/2,.162,.192,h,beam if style not in ('temple','stone') else slate)
   for z in [.227,1.07,h-.437]:
    box(x,Y-.138,z,.222,.235,.171,accent)
    disk(x,Y-.267,z,.039,.057,foil)
   for t in [-1,1]:
    if abs(x+t*.48)<W/2:rail(x,Y-.183,h-.846,x+t*.437,Y-.174,h-.256,.064,edge,5)
  for j in range(W):
   x=j+.5-W/2
   box(x,Y-.17,h-.176,.132,.045,.129,edge,pi/4)
   disk(x,Y-.198,h-.176,.033,.042,foil)
  if i==2:
   for t in [-1,1]:
    box(t*.857,Y-.131,1.19,.134,.184,2.38,beam)
    box(t*.857,Y-.151,2.156,.208,.216,.239,edge)
   box(0,Y-.137,2.362,1.93,.212,.162,beam)
   for j in range(9):box((j-4)*.204,Y-.17,2.537,.194,.176,.175,accent if j%2 else edge)
  part('Wall '+str(i)).rotation_euler.z=-i*pi/2
  if i==2:
   for j in range(7):box((j-3)*.223,Y-.213,1.132,.217,.117,2.264,accent)
   for z in [.216,1.907]:
    box(0,Y-.313,z,1.563,.088,.109,elm)
    for x in [-.686,-.482,.482,.686]:disk(x,Y-.371,z,.034,.053,gold)
   emblem(0,Y-.311,1.369,.313,mark)
   disk(.589,Y-.319,1.026,.084,.095,foil)
   circle(.589,Y-.397,.953,.073,.019,gold,12)
   place('entry_leaf','building.door','wood','fixture',yaw=-pi,pivot='hinge',origin=(-.777,0,Y-.213),actions=['open'],collision='existing',ref='in_'+key+'.exit',notes='Local +Y, 0 to +90 degrees inward. Maintain the game exit trigger and 1.56 m sweep.')
 rug(0,.625-d/2,1.924,1.049,accent)
 loose('mat','threshold_mat','wool')
def suspend(x,y,z,id):
 rail(x,y,z+.617,x,d/2-.08,z+.717,.037,beam)
 post(x,y,z+.596,.166,.019,foil)
 part(id+'_bracket')
 gleam(x,y,z,.142,id)
def braid(x,y,z,wid,col):
 for t in [-1,1]:
  pts=[(x+wid*(j/32-.5),y+.018*t,z+.089*t*sin(j*pi/4)) for j in range(33)]
  tube(pts,.022,col if t>0 else goldleaf,5)
def compass(x,y,r,id):
 for j,m in enumerate([beam,edge,navy]):post(x,y,.011+j*.006,.009,r*(1-j*.048),m,40)
 for i in range(16):
  a=i*pi/8
  for t in [-1,1]:
   b1=a+t*.141
   add([(x,y,.034),(x+r*.256*cos(b1),y+r*.256*sin(b1),.033),(x+r*(.843 if i%2==0 else .49)*cos(a),y+r*(.843 if i%2==0 else .49)*sin(a),.033)],[(0,1,2) if t<0 else (0,2,1)],ivory if t<0 else foil)
  post(x+.847*r*cos(a),y+.847*r*sin(a),.036,.007,.041,pearl,6)
 post(x,y,.036,.011,r*.112,copper,12)
 loose(id,'compass_rug','wool')
def chart(x,y,z,width,height,id):
 trim(x,y,z,width,height,navy)
 for j in range(3):
  pts=[]
  for k in range(13):
   xx=(k/12-.5)*width*.8
   zz=(j-1)*.214*height+.099*sin(k*1.19+j)
   pts.append((x+xx,y-.121,z+zz))
   if k%3==1:disk(x+xx,y-.132,z+zz,.042,.058,redwax if j==1 else ivory)
  tube(pts,.017,[brine,goldleaf,foam][j],5)
 for j in [-1,1]:
  for k in [-1,1]:disk(x+j*(width/2-.124),y-.106,z+k*(height/2-.123),.033,.073,foil)
 fix(id,'coast_chart','wood',notes='Decorative plotting lines. No additional location or quest information.')
def model_ship(x,y,z,id,support,r=1):
 for t in [-1,1]:
  box(x+t*.31*r,y,z+.072*r,.127*r,.342*r,.144*r,elm)
 for j in range(4):
  box(x,y,z+(.143+j*.076)*r,(.79+j*.156)*r,.273*r,.079*r,[navy,accent,copper,beam][j])
 for t in [-1,1]:
  rail(x+t*.49*r,y,z+.208*r,x+t*.711*r,y,z+.495*r,.036*r,foil)
 for i in [-1,1]:
  xx=x+i*.268*r;h=(1.232-.114*i)*r
  post(xx,y,z+.4*r,h-.4*r,.022*r,beam,8)
  for j in range(2):
   l=z+.47*r+j*(h-.473*r)*.43
   ww=(.215-j*.038)*r
   rail(xx-ww,y,l,xx+ww,y,l,.017*r,elm,5)
   for k in range(5):
    def pt(t,v):return (xx+ww*(t/2.5-1)*(1-.207*v),y-.096*r*sin(pi*t/5),l+v*(h-.47*r)*.396)
    add([pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1)],[(0,1,2,3)],ivory if (k!=2 or j) else edge)
  box(xx+.086*r,y,z+h-.052*r,.172*r,.025,.089*r,sunset)
 loose(id,'ship_model','wood',support)
def cord(x,y,z,id,support,r=.198):
 for j in range(3):ring(x,y,z+.033+j*.052,r-.009*j,.029,rope,18)
 for t in [-1,1]:rail(x+t*r,y-.032,z+.028,x+t*r,y+.032,z+.149,.03,accent)
 loose(id,'rope_coil','hemp',support)
def floatball(x,y,z,id,m,support):
 post(x,y,z,.056,.099,elm,9)
 oval(x,y,z+.176,.144,.144,.162,m)
 ring(x,y,z+.176,.136,.022,ivory,12)
 post(x,y,z+.314,.058,.046,toast,8)
 circle(x,y,z+.413,.058,.013,rope,10)
 loose(id,'cork_float','cork',support)
def display(x,y,z,width,id,theme,n):
 shelf(x,y,z,width,id)
 for i in range(n):
  u=x+width*((i+.5)/n-.5)
  nm=id+'_'+str(i+1);m=[ocean,ivory,sunset,sage,ochre,indigo,plum][(i+index)%7]
  if theme=='books':
   volume(u,y,z,nm,m,id)
   volume(u,y,z+.142,nm+'_upper',edge,nm)
  elif theme=='flasks':flask(u,y,z,nm,m,id)
  elif theme=='candles':candlework(u,y,z,nm,.167+.069*(i%3),id)
  elif theme=='spools':spool(u,y,z,nm,m,id)
  elif theme=='floats':floatball(u,y,z,nm,m,id)
  elif theme=='line':cord(u,y,z,nm,id,.143)
  elif theme=='plants':planter(u,y,z,nm,m,.153);records[-2]['support']=id
  elif theme=='ingots':
   for j in range(3):
    box(u,y,z+.044+j*.091,.287,.249,.088,[iron,silver,copper][j])
    box(u,y-.126,z+.044+j*.091,.049,.018,.047,foil,pi/4)
    loose(nm+'_'+str(j),'metal_sample','metal',id if j==0 else nm+'_'+str(j-1))
