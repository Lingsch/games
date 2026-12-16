exec(open('common.py').read())
public={}
def mount(k,origin,fn,*args):
 public[k]=origin
 for lod in ['near','far']:
  begin(k,lod)
  fn(*args)
  finish('harbour/'+lod+'/'+key,origin)
def pier(i,j,c):
 # Each half uses the exact piling grid on the original continuous deck.
 tint=[sunset,ocean,ochre][i]
 for s in [-1,1]:
  x=s*1.6
  box(s*1.702,0,-.154,.113,20.995,.238,navy)
  box(s*1.761,0,-.074,.026,20.991,.066,tint)
  if not far:
   for n in range(42):
    y=n*.5-10.25
    box(s*1.397,y,.003,.125,.474,.015,random.choice([toast,elm,walnut]))
    post(s*1.397,y,.011,.008,.025,bellmetal,6)
  for n in range(4*j,4*j+4):
   y=c+1099-5.4*n
   post(x,y,.13,.059,.203,tint,10)
   post(x,y,.187,.016,.128,foil,10)
   for h in [-.38,-1.8,-2.14]:
    post(x,y,h,.1,.216,pinewood if h< -1 else copper,8)
   if not far:
    for p in range(9):
     a=p*2.4
     oval(x+.19*cos(a),y+.19*sin(a),-2.3-.34*random.random(),.055,.061,.098,random.choice([sand,ashlar[1],slate]))
    for h in [.031,.071,.111]:ring(x,y,h,.19,.021,sand,12)
   if n<4*j+3:
    rail(x,y,-.391,x,y-5.4,-1.867,.074,elm,6)
    rail(x,y,-1.867,x,y-5.4,-.391,.069,pinewood,6)
   if (n+s+i)%3!=1:continue
   part('casing')
   name=('east' if s>0 else 'west')+str(n)
   a=x+s*.378
   pathline([(x,y,.193),(a,y,.08),(a,y,-.742)],.026,sand)
   fix(name+'_line','fender_line','rope')
   vsl(a,y,-1.357,[(0,.052),(.123,.151),(.48,.15),(.601,.054),(.638,.052)],tint,10)
   post(a,y,-1.102,.134,.16,ivory,10)
   loose(name+'_float','fender','cork',name+'_line')
  part('edge')
  y=c+1099-5.4*(j*4+(1 if s<0 else 2))
  for h in [.205,.298]:post(x,y,h,.038,.153,slate,8)
  post(x,y,.233,.083,.088,copper,8)
  rail(x,y-.314,.35,x,y+.314,.35,.055,navy)
  fix('cleat_'+str(s+1),'cleat','iron')
  if not far:
   for m in range(5):ring(x,y,.242+m*.022,.109,.014,sand,14)
  ring(x,y,.352,.19,.022,sand,12)
  loose('warp_'+str(s+1),'mooring_rope','rope','cleat_'+str(s+1))
def derrick(s):
 tint=port if s<0 else ocean
 for h in [.21,.74,5.13,5.67,7.36,7.91,8.35]:
  post(0,0,h-.044,.088,.533,bellmetal,14)
  if not far:
   for n in range(10):
    a=tau*n/10
    oval(.524*cos(a),.524*sin(a),h,.039,.039,.039,goldleaf)
 post(0,0,8.37,.278,.305,tint)
 for x in [-2,1.99,3.55,5.14]:
  box(s*x,0,7.53,.108,.479,.491,copper)
 for y in [-.165,.165]:
  rail(-2*s,y,7.74,0,y,8.601,.035,sand)
  rail(0,y,8.601,4.82*s,y,7.933,.035,sand)
  rail(4.82*s,y,5.602,4.82*s,y,7.64,.023,sand)
 for y in [-.744,.744]:
  for t in [-1,1]:
   rail(s*-2.079,y,6.98+t*.592,s*-.84,y,6.98-t*.592,.064,copper)
 part('shear_frame')
 x=4.82*s
 for y in [-.276,.276]:
  disk(x,y,7.616,.382,.126,navy)
  circle(x,y+(.071 if y>0 else -.071),7.616,.312,.034,foil,16)
  if not far:
   for i in range(8):
    a=tau*i/8
    rail(x,y*1.26,7.616,x+.28*cos(a),y*1.26,7.616+.28*sin(a),.031,copper)
 disk(x,0,7.616,.095,.843,foil)
 fix('sheave','pulley','brass',pivot='mount',origin=(x,7.616,0),notes='Local Z axle.')
 for t in [-1,1]:
  rail(x,0,5.887,x+.73*t,0,5.514,.046,sand)
  for y in [-.842,.842]:
   rail(x-.523,y,4.117,x+.523,y,5.429,.053,elm)
   for p in [-1,1]:disk(x+.643*t,y,4.77+.612*p,.053,.072,foil)
 fix('bindings','cargo_lashing','rope',notes='Suspended load is scenery in the base mesh.')
 seal(x,-.886,4.771,.219,tint)
 fix('customs','seal','wax')
def rose():
 for r,m in [(4.17,foil),(4.41,copper),(4.835,navy)]:
  ring(0,0,.035,r,.021,m,96)
 for i in range(64):
  a=tau*i/64
  x,y=cos(a),sin(a)
  rail(4.44*x,4.44*y,.028,4.795*x,4.795*y,.028,.049,[sea,navy,brine,navy][i%4],6)
  if not far:
   for t in [1,-1]:
    b0=a+.032*t
    rail(4.43*cos(b0),4.43*sin(b0),.027,4.78*cos(b0),4.78*sin(b0),.027,.056,pale[i%4],6)
 part('inlay')
 for i in range(8):
  a=tau*i/8
  x,y=cos(a),sin(a)
  post(4.615*x,4.615*y,.061,.032,.192,foil,12)
  post(4.615*x,4.615*y,.092,.019,.149,sunset if i==2 else navy,12)
  rail(4.52*x,4.52*y,.115,4.723*x,4.723*y,.115,.035,ivory,5)
  fix('bearing_'+str(i),'bearing_tile','ceramic')
def light():
 # Middle origin for the fixed point vertex range. Preserve the quest light.
 for i in range(1,7):
  r=2.8-.2*i
  z=3.4*i-11
  ring(0,0,z,r,.076,slate,12)
  if not far:ring(0,0,z+.109,r,.036,ivory,12)
  if i==6:continue
  for t in [-1,1]:
   y=t*(r+.111)
   disk(0,y,z-1.54,.46,.16,copper)
   disk(0,y+t*.087,z-1.54,.36,.076,navy)
   if not far:
    rail(-.35,y+t*.133,z-1.54,.35,y+t*.133,z-1.54,.032,foil)
    rail(0,y+t*.133,z-1.89,0,y+t*.133,z-1.19,.032,foil)
 for i in range(16):
  a=tau*i/16
  x,y=cos(a),sin(a)
  rail(x*1.628,y*1.628,8.46,x*2.153,y*2.153,9.425,.091,slate)
  post(x*2.133,y*2.133,9.44,.981,.044,navy)
  if not far:oval(x*2.133,y*2.133,10.44,.078,.078,.114,foil)
 for h,r,m,u in [(9.411,2.124,copper,.106),(9.573,2.141,slate,.072),(9.984,2.135,navy,.027),(10.405,2.135,foil,.051),(11.967,1.537,copper,.124)]:
  ring(0,0,h,r,u,m,32)
 post(0,0,9.407,.103,2.146,slate,32)
 for i in range(10):
  x,y=cos(tau*i/10),sin(tau*i/10)
  post(1.403*x,1.403*y,9.731,2.289,.06,navy)
  rail(1.812*x,1.812*y,12,0,0,13.852,.043,copper)
 part('beacon_gallery')
 vsl(0,0,13.646,[(0,.228),(.281,.123),(.472,.192),(.629,.051),(1.017,.023)],foil,12)
 fix('crown','spire','brass')
 for i in [-1,1]:box(i*.671,-2.666,-9.959,.139,.219,2.166,navy)
 box(0,-2.666,-8.924,1.61,.239,.223,copper)
 emblem(0,-2.691,-8.317,.413,'compass')
 fix('portal','door_surround','wood')
for i,x in enumerate([-34,0,34]):
 for j,c in enumerate([-1090.5,-1069.5]):
  mount(['west','middle','east'][i]+['Head','Foot'][j],[x,2.75,c],pier,i,j,c)
mount('westCrane',[-29,1.69756657,-1054],derrick,-1)
mount('eastCrane',[29,1.58662117,-1054],derrick,1)
mount('windRose',[0,4.900000095,-1000],rose)
mount('highLight',[-520,27.86747551,-1100],light)
Path('public.json').write_text(json.dumps(public,indent=2)+'\n')
