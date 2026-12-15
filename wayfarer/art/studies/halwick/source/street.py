"""Halwick: four corners and five trades. Run on Halwick-base.blend."""
exec(open('tools.py').read())
from mathutils import Matrix
import json
# Local x is the player's right when facing a door. Negative y faces the street.
amber=mat('Cider glass','c24f12',.22,.16)
night=mat('Dusk indigo','23244c');wheat=mat('Bread crust','dd882c',.76,0,16)
milk=mat('Glazed cream','fff0cf',.26);wine=mat('Ox blood','861130');walnut=mat('Walnut','492332',.58,0,4)
elm=mat('Ash wood','bf7247',.53,0,7);spruce=mat('Spruce green','134438')
pear=mat('Pear green','adc94c');peach=mat('Apricot','ff8944');quince=mat('Mellow yellow','f3c447');frog=mat('Verdigris','279880')
ink=mat('Ink','161423');paper=mat('Laid paper','ebd8ac',.81,0,12);linen=mat('Flax','c2ac89',.79,0,9)
redwax=mat('Guild wax','bb2039',.26,.15)
tile=[mat('Kiln '+v,v,.76,0,6) for v in ['baa181','cbb597','dcc5a4','ceac84','c9ad91']]
def rail(x,y,z,x1,y1,z1,r,m,n=8):
 tube([(x,y,z),(x1,y1,z1)],r,m,5 if lite else n)
def paving(w,d=2):
 box(0,0,-.028,w+.08,d+.08,.068,stone[2])
 rows=3 if lite else 5;cols=round(w/(1.16 if lite else .68))
 for j in range(rows):
  for i in range(cols):
   box((i+.5)*w/cols-w/2,(j+.5)*d/rows-d/2,-.041,w/cols-.014,d/rows-.015,.108,tile[(3*i+j+int(i*j*.67))%len(tile)])
def table(x,y,w,d,h,m):
 for a in (-1,1):
  for b1 in (-1,1):box(x+a*(w/2-.108),y+b1*(d/2-.102),h*.5,.113,.113,h,walnut)
  box(x,y+a*(d/2-.05),h-.13,w,.073,.174,m)
 for j in range(4):box(x,y+(j-1.5)*d/4,h,w+.09,d*.25-.009,.078,elm if j%2 else pine)
def panel(x,y,z,w,h,m,trim):
 box(x,y,z,w,.089,h,m)
 for s in (-1,1):
  box(x+s*(w/2-.029),y-.028,z,.055,.086,h,trim)
  box(x,y-.028,z+s*(h/2-.029),w,.086,.055,trim)
  if not lite:
   for j in (-1,1):disk(x+s*(w/2-.061),y-.077,z+j*(h/2-.068),.027,.025,gold)
def lantern(x,y,z,r=.15):
 vsl(x,y,z,[(0,r*.46),(.045,r*1.16),(.09,r),(.39,r),(.435,r*1.27),(.54,r*.33),(.65,.018)],iron,8)
 vsl(x,y,z+.083,[(0,r*1.034),(.31,r*1.034)],light,8)
 for t in range(4):
  a=pi/4+t*pi*.5;post(x+cos(a)*r,y+sin(a)*r,z+.08,.32,.019,iron,5)
 if not lite:arc(x,y,z+.63,.074,0,pi,.016,foil,10)
def pitcher(x,y,z,r,m):
 vsl(x,y,z,[(0,r*.7),(.09,r*.87),(.22,r),(.36,r*.57),(.43,r*.49),(.465,r*.63)],m,12)
 arc(x+r*.8,y,z+.277,r*.56,-pi/2,pi/2,.024,m,10)
def scroll(x,y,z,w,side=0):
 tube([(x-w/2,y,z),(x+w/2,y,z)],.074,paper,9)
 tube([(x-.045,y,z),(x+.045,y,z)],.08,wine,9)
 disk(x,y-.078,z,.046,.02,redwax)
def book(x,y,z,w,m):
 box(x,y,z,w,.367,.105,paper)
 for i in [-1,1]:box(x,y,z+i*.059,w+.027,.387,.022,m)
 box(x,y-.18,z,w+.022,.055,.143,m)
 if not lite:
  for i in [-1,1]:box(x+i*w*.356,y-.211,z,.034,.014,.119,foil)
def hanging(x,y,z,w,h,m,trim):
 post(x,y,z-.6,1.025,.057,walnut)
 rail(x,y,z+.31,x+w+.261,y,z+.31,.051,iron)
 rail(x,y,z-.105,x+.48,y,z+.31,.041,iron)
 for i in [-1,1]:
  xx=x+.56+w/2+i*w*.32
  post(xx,y,z-.075,.38,.019,foil)
 panel(x+.56+w/2,y,z-.08-h/2,w,h,m,trim)
def feather(x,y,z,s,m):
 rail(x,y,z,x+.47*s,y,z+.77*s,.012,foil)
 for i in range(3 if lite else 7):
  t=(i+1)/(4 if lite else 8);xx=x+.47*t*s;zz=z+.77*t*s
  for side in [-1,1]:
   q=.188*s*sin(t*pi)*side
   add([(xx,y,zz),(xx+q+.06*s,y-.022,zz+.13*s-q*.38),(xx+.089*s,y,zz+.14*s)],[(0,1,2)],m)
def cat(x,y,z,s,m):
 oval(x,y,z+.16*s,.348*s,.193*s,.173*s,m)
 oval(x+.16*s,y-.042*s,z+.317*s,.203*s,.172*s,.185*s,m)
 for k in [-1,1]:
  tube([(x+s*(.16+k*.116),y-.06*s,z+.42*s),(x+s*(.16+k*.15),y-.052*s,z+.577*s)],[.086*s,.004],m,5)
  oval(x+s*(.16+k*.081),y-.195*s,z+.32*s,.032*s,.021*s,.04*s,quince,7)
  if not lite:disk(x+s*(.16+k*.081),y-.214*s,z+.316*s,.014*s,.009,ink)
  oval(x+s*(.13+k*.106),y-.133*s,z+.048*s,.08*s,.09*s,.051*s,milk,6)
 disk(x+.16*s,y-.215*s,z+.266*s,.024*s,.027,coral)
 tube([(x+s*a,y+s*b,z+s*c) for a,b,c in [(-.23,0,.15),(-.39,-.06,.19),(-.51,0,.3),(-.45,.05,.52),(-.53,.04,.58)]],[.066*s,.059*s,.05*s,.046*s,.033*s],m,7)
def bracket(x,y,z,paint):
 # Hanging copper lantern on an oak beam, fastened to the shop wall
 box(x,y+.48,z+.31,.156,.15,.715,walnut)
 box(x,y+.23,z+.58,.126,.85,.115,elm)
 rail(x,y+.47,z+.14,x,y+.05,z+.564,.05,foil)
 lantern(x,y,z-.122,.188)
 vsl(x,y,z+.284,[(0,.242),(.032,.246),(.144,.079),(.166,.068)],paint,8)
 ring(x,y,z+.305,.233,.022,foil,12)
 post(x,y,z+.438,.135,.028,iron)
 if not lite:
  for sign in (-1,1):
   rail(x+sign*.126,y-.137,z-.024,x-sign*.126,y-.137,z+.238,.012,foil,5)
  disk(x,y-.21,z+.107,.049,.024,foil)
def inn():
 paving(11.98,2.44)
 for i in range(3):box(0,-.64+i*.58,.033,1.8,.558,.048,wine)
 for s in [-1,1]:
  box(.83*s,-.06,.063,.045,1.69,.012,gold)
 done('Crimson runner and paving')
 table(-3.36,0,3.4,.85,.82,wine)
 for x in [-4.89,-1.83]:
  box(x,-.53,.447,.784,.428,.156,pine)
  for j in [-1,1]:box(x+.28*j,-.53,.211,.107,.334,.406,walnut)
 done('Inn yard long table',.014)
 for j in range(3):
  x=-3.79+j*.46
  post(x,-.112,.864,.231,.105,milk,9)
  post(x,-.112,1.09,.013,.091,amber,9)
  arc(x+.102,-.112,.985,.07,-1.5,1.5,.022,milk,10)
 pitcher(-2.34,.05,.864,.168,teal)
 for j in range(2):
  oval(-4.53,.078-.24*j,.953,.233,.115,.103,wheat)
  for i in [-1,0,1]:rail(-4.565+.092*i,-.002-.24*j,1.022,-4.495+.092*i,.144-.24*j,1.022,.015,cream)
 done('Cider, crusts and glazed mugs')
 barrel(2.16,.09,.015,.48,.98)
 barrel(3.21,.21,.015,.507,1.07)
 barrel(2.85,-.603,.015,.387,.628)
 cat(3.21,.175,1.083,1.12,night)
 cat(2.12,.125,.999,.85,amber)
 done('The right and the wrong cat')
 for s in [-1,1]:
  x=5.31*s;garden(x,-.45,.012,.42,.67,frog,[rose,white,quince])
  post(x,.49,.014,2.88,.087,walnut)
  lantern(x,.49,2.89)
  ring(x,.49,2.83,.117,.03,foil,12)
 for x in (-1.46,1.46):bracket(x,.109,2.292,teal)
 done('Hearth lamps and primroses')
 panel(4.258,-.37,.753,1.038,1.22,night,elm)
 for j in [-1,1]:box(4.258+j*.445,-.33,.123,.101,.124,.248,walnut)
 disk(4.258,-.447,1.036,.198,.036,quince)
 for j in [-1,1]:tube([(4.258+.104*j,-.462,1.147),(4.258+.166*j,-.462,1.292)],[.083,.003],quince,4)
 for i in range(3):
  box(4.22,-.438,.711-.163*i,.537-i*.075,.021,.028,chalk)
  disk(4.596,-.447,.711-.163*i,.035,.041,quince)
 done('Cat supper chalkboard',.008)
def temple():
 paving(10.6,2.74)
 for s in [-1,1]:
  for j in range(7):
   x=s*(1.57+j*.526)
   box(x,-.962,.036,.363,.363,.034,night,pi/4)
   box(x,-.962,.061,.187,.187,.025,[jade,quince,coral,violet][j%4],pi/4)
 done('Pilgrims path')
 for s in [-1,1]:
  x=3.015*s
  for j in [-1,1]:
   a=x+j*1.41
   box(a,.24,.184,.542,.518,.36,stone[2])
   box(a,.24,1.82,.28,.29,2.92,cream)
   for z in [.41,.67,2.77,3.21]:box(a,.24,z,.369,.38,.095,foil)
   vsl(a,.24,3.27,[(0,.269),(.114,.271),(.203,.147),(.505,.018)],night,6)
  arc(x,.24,2.291,1.41,0,pi,.162,cream)
  arc(x,.077,2.291,1.41,0,pi,.042,foil)
  for j in range(9):
   r=pi*j/8
   disk(x+1.414*cos(r),.015,2.291+1.414*sin(r),.071,.124,foil)
 done('Limestone arcades',.012)
 for s in [-1,1]:
  x=3.015*s
  for j in [0,1]:
   xx=x+(j-.5)*1.23
   vsl(xx,-.157,.02,[(0,.54),(.13,.57),(.17,.45),(.29,.37),(.81,.273),(.972,.386),(1.133,.43),(1.29,.509)],stone[2])
   post(xx,-.157,1.287,.066,.523,foil)
   post(xx,-.157,.206,.093,.422,cream)
   post(xx,-.157,1.35,.202,.36,milk)
   for t in [-1,1]:
    post(xx+t*.42,-.157,1.343,.432,.036,foil)
 done('Four votive stands')
 for i,(xx,col) in enumerate([(-3.63,coral),(-2.4,cyan),(2.4,jade),(3.63,violet)]):
  diamond=[(xx,-.157,1.46),(xx-.329,-.157,2.017),(xx,-.157,2.651),(xx+.329,-.157,2.017),(xx,-.157,1.46)]
  tube(diamond,.073,foil,6)
  for j in range(4):
   pts=[diamond[j],diamond[j+1],(xx,-.417,2.024),(xx,.126,2.024)]
   add(pts,[(0,1,2),(1,0,3)],col if j%2==0 else [red,lapis,teal,plum][i])
  arc(xx,-.451,2.02,.289,0,pi*2,.025,gold)
  disk(xx,-.478,2.02,.097,.072,light)
 done('Jewel reliquaries')
 for s in [-1,1]:
  for j in range(6):
   x=s*(1.76+j*.507);h=.229+(j%3)*.116
   post(x,-.822,.05,h,.087,milk)
   oval(x,-.822,.066+h,.04,.04,.087,light,6)
   post(x,-.822,.037,.062,.14,gold,10)
 done('Petition candles')
 for s in [-1,1]:
  garden(s*4.76,-.43,.022,.382,.483,night,[white,violet])
  garden(s*1.39,-.355,.012,.316,.36,stone[1],[quince,white])
 done('Violet gardens')
def bank():
 paving(10.23,2.31)
 for s in [-1,1]:
  for j in range(8):
   x=s*(1.23+.49*j)
   box(x,-.953,.023,.423,.22,.026,spruce)
   box(x,-.953,.04,.117,.117,.018,foil,pi/4)
 done('Green marble threshold')
 table(-2.326,-.063,2.26,.922,.949,spruce)
 panel(-2.326,-.58,.492,2.188,.811,spruce,foil)
 for j in range(6):
  x=-3.193+j*.346
  disk(x,-.654,.503,.113,.034,foil)
  box(x,-.684,.503,.089,.022,.089,spruce,pi/4)
 done('Counting counter',.014)
 x=-2.467
 vsl(x,-.016,.997,[(0,.334),(.067,.334),(.112,.177),(.238,.117),(.29,.071),(1.428,.069),(1.493,.112),(1.635,.01)],gold)
 rail(x-.758,-.016,2.233,x+.758,-.016,2.361,.041,foil)
 for s in [-1,1]:
  a=x+.681*s;z=2.304+s*.061
  vsl(a,-.016,z-.73,[(0,.158),(.071,.286),(.128,.315)],foil)
  for j in range(3):
   t=j*2*pi/3;rail(a,-.016,z,a+.305*cos(t),-.016+.305*sin(t),z-.613,.012,iron)
  for j in range(3 if s>0 else 1):post(a+.061*(j-1),-.021,z-.608+.04*j,.038,.084,gold)
 for j in range(3):
  book(-1.598,-.21,1.078+j*.143,.456,[plum,night,wine][j])
 done('Balance and ledgers')
 for i in range(2):
  x=1.646+i*1.123
  box(x,0,.53,1.02,.871,.96,walnut)
  panel(x,-.431,.624,.97,.75,teal,foil)
  for k in [-1,1]:
   box(x+k*.327,0,1.04,.078,.912,.101,foil)
   disk(x+k*.311,-.513,.822,.041,.028,gold)
  disk(x,-.511,.628,.234,.135,iron)
  arc(x,-.589,.628,.192,0,2*pi,.026,gold)
  disk(x,-.615,.663,.059,.027,ink)
  box(x,-.636,.563,.053,.031,.117,ink)
 done('Twin strongboxes',.013)
 for s in [-1,1]:
  x=s*4.257
  vsl(x,-.12,.01,[(0,.384),(.112,.385),(.141,.29),(.264,.263),(1.363,.197),(1.489,.312),(1.6,.23)],spruce)
  lantern(x,-.12,1.595,.253)
  for h in [.34,.436,1.22,1.31]:post(x,-.12,h,.046,.27 if h<.5 else .22,gold)
  for t in [-1,1]:
   xx=x+t*.514;post(xx,-.52,.016,.79,.065,iron)
   oval(xx,-.52,.822,.099,.099,.103,gold,7)
   tube([(xx+q*(x-xx),-.52+q*.4,.738-.229*sin(pi*q)) for q in [0,.2,.4,.6,.8,1]],.033,wine)
 done('Bankers lamps and cordons')
 for j in range(3):
  x=1.66+j*.503;book(x,0,1.169,.474,[plum,night,wine][j])
  if j!=1:scroll(x,-.1,1.332,.397)
  else:
   vsl(x,0,1.241,[(0,.104),(.114,.128),(.183,.077)],ink)
   feather(x,0,1.417,.747,milk)
 done('Deposit slips and ink')
def store():
 paving(10.24,2.251)
 for x in [-2.8,2.8]:
  for j in range(4):box(x,-.854+j*.183,.029,3.41,.16,.025,[red,quince,teal,wine][j])
 done('Woven runners')
 for i in range(2):
  x=-4.15+i*1.235
  table(x,.088,1.1,.982,.77,spruce)
  for j in range(3):
   box(x,-.437,.851+j*.094,1.083,.033,.076,oak if j==1 else elm)
  for j in [-1,1]:box(x+j*.522,.031,.946,.058,.974,.293,elm)
 done('Orchard bins',.008)
 for i in range(2):
  for j in range(3 if lite else 4):
   for k in range(3):
    x=-4.15+i*1.235+(j-(1 if lite else 1.5))*(.287 if lite else .224)
    y=-.221+k*.211;z=1.074+.03*sin(j*5+k)
    if lite:post(x,y,z-.062,.19,.117,pear if i else peach,7)
    else:
     oval(x,y,z,.11,.105,.112,pick([pear,moss,quince]) if i else pick([peach,red,coral]),7)
     rail(x,y,z+.092,x+.019,y,z+.163,.011,oak)
     lance(x,y,z+.133,.135,.021,.074,.042,leaf)
 done('Apples and pears')
 for x in [1.875,3.139,4.197]:
  box(x,.184,.56,.977,.77,1.098,oak)
  panel(x,-.21,.561,.948,.85,spruce,elm)
  for i in range(3):
   box(x,-.269,.844-i*.277,.793,.063,.217,elm)
   disk(x,-.318,.844-i*.277,.04,.068,gold)
 for i in range(6):
  x=1.68+.454*i
  pitcher(x,.163,1.116,.174,[teal,cream,lapis,red,quince,plum][i])
 done('Glazed jug display')
 for i in [0,1]:
  a=1.728+i*1.274
  for j in range(4):
   y=-.68;z=.116+j*.216
   rail(a,y,z,a+1,y,z,.112,[teal,berry,paper,night,quince][i+j],14)
   for t in [.143,.86]:rail(a+t-.021,y,z,a+t+.021,y,z,.119,rope)
 done('Cloth by the yard')
 for j in range(3):
  x=-1.87+.164*j
  rail(x,-.36,.023,x+.025,-.35,1.911,.038,oak)
  vsl(x,-.36,0,[(0,.109),(.36,.086),(.489,.042)],rope)
  post(x,-.36,.318,.073,.102,redwax,8)
 garden(4.466,-.659,.016,.325,.49,ink,[quince,white])
 for x in (-1.53,1.53):bracket(x,.061,2.31,spruce)
 done('Lanterns, brooms and buttercups')
def smithy():
 paving(9.28,2.25)
 for s in [-1,1]:
  for i in range(6):
   xx=(1.423+i*.521)*s
   box(xx,-.91,.039,.49,.29,.038,iron)
   if not lite:
    for j in [-1,1]:post(xx+j*.172,-.91,.061,.021,.026,silver,6)
 done('Riveted tread strips')
 x=-2.76
 for row in range(4):
  for j in range(5):
   box(x+(j-2)*.498,.12,.13+row*.23,.483,1.04,.216,stone[(j+row)%4])
 for s in [-1,1]:
  for j in range(4):
   box(x+s*.992,.12,1.073+j*.219,.376,.992,.206,brick if j%2 else stone[2])
 box(x,.617,1.504,2.041,.09,1.287,coal)
 for j in range(3):box(x,.183,1.948+j*.118,2.54-.38*j,1.217-j*.109,.108,iron)
 box(x,.317,2.794,.789,.676,1.13,iron)
 for z in [2.275,2.631,3.289]:box(x,.317,z,.87,.748,.076,silver)
 done('Coal hearth and hood',.018)
 box(x,.052,.934,1.567,.82,.081,fire)
 for i in range(14 if lite else 38):
  xx=x+.66*sin(i*8.983);yy=.054+.313*cos(i*3.66)
  h=.098+.105*abs(sin(i*4.35))
  tube([(xx,yy,.944),(xx+.036,yy,.95+h)],[.128,.077],coal if i%4 else fire,5)
 for j in range(6):
  xx=x-.62+.238*j;zz=1.35+.284*cos(j*1.82)
  tube([(xx,.01,1.014),(xx-.054,-.014,1.246),(xx+.068,.017,max(zz,1.331))],[.096,.084,.005],light if j%2 else fire,6)
 for j in range(9):post(x-.687+j*.172,-.414,.921,.31,.026,iron,6)
 rail(x-.783,-.414,1.21,x+.783,-.414,1.21,.039,iron)
 done('Clinker and coals')
 table(2.822,.004,2.504,.846,.817,iron)
 for s in [-1,1]:
  box(2.825+s*1.146,.301,1.216,.123,.155,2.392,walnut)
 for j in range(5):box(2.825,.328,1.134+j*.272,2.4,.134,.255,elm)
 for j in range(3):
  xx=2.134+.688*j
  arc(xx,.137,1.823,.224,2.17,7.25,.055,iron,16)
  disk(xx,.072,2.101,.035,.137,gold)
 for i in range(5):
  box(2.237+.371*i,-.104,.924,.303,.346,.127,iron)
  if i in (1,2,3):box(2.237+.371*i,-.104,1.053,.298,.316,.113,silver)
 done('Farrier bench and shoes',.012)
 barrel(-4.039,-.685,.025,.493,.782)
 post(-4.039,-.685,.807,.01,.42,aqua,16)
 for j in [-1,1]:
  wheel(2.976+j*.586,-.716+.09*j,.599,.554)
 done('Quench tub and wheel repairs')
 for s in [-1,1]:
  x=4.216*s
  post(x,.64,.026,2.56,.078,iron)
  lantern(x,.64,2.586)
  for i in range(3):
   box(x,.64,.123+i*.144,.445,.43,.128,stone[i])
 done('Corner lights',.009)
def bird(x,y,z,s,m):
 oval(x,y,z+.129*s,.152*s,.199*s,.141*s,m,7)
 oval(x+.022*s,y-.124*s,z+.267*s,.111*s,.109*s,.118*s,slate,7)
 tube([(x+.03*s,y-.19*s,z+.254*s),(x+.031*s,y-.313*s,z+.227*s)],[.046*s,.005],quince,6)
 for j in [-1,1]:
  disk(x+(j*.055+.021)*s,y-.219*s,z+.299*s,.017*s,.024,milk)
  lance(x+j*.082*s,y-.136*s,z+.138*s,j*.066*s,.415*s,.082*s,.09*s,silver)
def watch():
 paving(11.215,2.018)
 for s in [-1,1]:
  for j in range(4):box(s*(1.683+j*.974),-.786,.044,.867,.194,.048,night)
 done('Indigo border')
 for x in [-4.887,-2.114]:
  box(x,.33,1.43,.147,.165,2.86,walnut)
  box(x,.33,.24,.382,.382,.48,stone[2])
 panel(-3.502,.31,1.759,2.77,1.866,night,oak)
 box(-3.5,.311,2.773,3.22,.752,.159,lapis)
 box(-3.5,.31,2.92,2.997,.541,.121,slate)
 for i in [-1,1]:lantern(-3.5+1.41*i,.325,2.882,.112)
 done('Patrol board',.011)
 panel(-3.85,.195,1.811,1.57,1.34,paper,foil)
 for a1,b1,c1,d1 in [(-.6,.38,-.29,.26),(-.29,.26,.07,.18),(.07,.18,-.255,-.336),(-.255,-.336,.58,-.205),(.46,.5,.246,.008),(.246,.008,.58,-.205)]:
  rail(-3.85+a1,.117,1.811+b1,-3.85+c1,.117,1.811+d1,.018,wine)
  disk(-3.85+c1,.077,1.811+d1,.041,.034,redwax)
 for j in [0,1]:
  xx=-2.638;zz=1.427+j*.711
  box(xx,.186,zz,.591,.056,.587,cream)
  disk(xx,.139,zz+.179,.059,.043,wine)
  for i in range(3):box(xx,.145,zz+.011-i*.076,.357-.046*i,.016,.024,walnut)
 done('Pinned routes and notices')
 for j in [-1,1]:post(3.415+j*.98,.211,.021,2.29,.089,walnut)
 for i in range(2):
  for j in range(3):
   x=2.726+.689*j;z=1.68+i*.629
   box(x,.122,z,.678,.771,.614,cream)
   disk(x,-.268,z,.205,.074,night)
   box(x,-.379,z-.224,.689,.335,.076,oak)
 for j in range(3):box(3.415,.11,2.683+j*.123,2.532-j*.262,1.21-.245*j,.138,lapis)
 done('Messenger loft',.008)
 bird(2.692,-.468,1.513,1.1,slate);bird(4.093,-.446,2.142,.91,milk)
 bird(3.668,.113,3.012,1.05,silver)
 table(3.46,-.337,1.688,.501,.759,night)
 for i in range(2):scroll(3.05+i*.798,-.327,.874,.584)
 done('Messages and three pigeons')
 for s in [-1,1]:
  x=1.468*s
  box(x,0,1.659,.127,.12,3.298,night)
  oval(x,0,3.389,.088,.088,.114,gold)
  box(x,-.088,2.15,.703,.071,1.695,lapis)
  for a in [-1,1]:
   box(x+.308*a,-.14,2.15,.051,.028,1.693,foil)
  disk(x,-.159,2.31,.248,.079,milk)
  box(x,-.215,2.31,.26,.041,.26,night,0)
  for j in [-1,1]:box(x+.157*j,-.13,1.519,.183,.035,.248,foil)
 done('Gate colours')
def registrar():
 paving(9.186,2.184)
 for j in range(5):
  box(0,.717-.33*j,.037,1.851,.33,.028,wine)
  for s in [-1,1]:box(.844*s,.717-.33*j,.059,.048,.33,.018,gold)
 done('Guild runner')
 table(-2.614,.021,2.681,.918,.933,walnut)
 panel(-2.614,-.472,.535,2.612,.757,plum,foil)
 for j in range(5):
  x=-3.561+.476*j
  disk(x,-.556,.515,.183,.093,gold)
  disk(x,-.61,.515,.147,.023,[night,teal,redwax,spruce,plum][j])
  disk(x,-.637,.515,.073,.04,cream)
 done('Five house seals',.01)
 for i in range(3):book(-3.541,.111,1.061+.149*i,.471,[berry,night,teal][i])
 for j in range(2):
  box(-2.626+j*.396,-.041,1.032,.38,.532,.046,cream)
  if not lite:
   for k in range(6):box(-2.626+j*.396,-.236+.076*k,1.058,.304-.038*(k%3),.012,.008,walnut)
 disk(-2.429,-.331,1.027,.063,.044,redwax)
 vsl(-1.702,-.169,.976,[(0,.104),(.139,.128),(.184,.072)],night)
 feather(-1.702,-.169,1.127,.916,quince)
 done('Open ledger and quill')
 for j in range(2):
  for i in range(4):
   x=1.687+.609*i;z=.716+.618*j
   box(x,.082,z,.595,.71,.608,walnut)
   panel(x,-.316,z,.573,.55,elm,oak)
   box(x,-.4,z+.093,.292,.038,.124,cream)
   disk(x,-.387,z-.084,.057,.132,gold)
   if not lite:box(x,-.426,z+.088,.2-.019*i,.015,.024,ink)
  box(2.605,.087,.375+1.318*j,2.584,.933,.107,pine)
 for x in [1.538,3.694]:box(x,.082,.198,.197,.624,.364,walnut)
 for j in range(5):
  x=1.602+.495*j
  for t in range(3 if not lite else 1):scroll(x,.017+.186*t,1.817,.409)
 done('Pigeonholes and deeds',.008)
 for s in [-1,1]:
  x=4.068*s
  post(x,.52,.022,3.13,.068,walnut)
  for j in [-1,1]:
   post(x,.52,2.153+.824*j,.066,.112,gold)
  panel(x,.442,2.184,.758,1.593,plum,foil)
  feather(x-.219,.245,1.745,1.068,milk)
  vsl(x,.52,3.159,[(0,.04),(.153,.113),(.376,.009)],foil,8)
 done('Paired feather standards')
 for s in [-1,1]:
  garden(4.04*s,-.443,.036,.299,.456,plum,[quince,white])
  post(1.149*s,-.248,.036,.978,.059,iron)
  lantern(1.149*s,-.248,1.012,.158)
 done('Evening queue lamps')
def boot(x,y,z,s,m):
 oval(x,y-.054*s,z+.064*s,.123*s,.204*s,.064*s,walnut,8)
 oval(x,y-.073*s,z+.127*s,.119*s,.179*s,.08*s,m,8)
 vsl(x,y,z+.11*s,[(0,.123*s),(.16*s,.097*s),(.356*s,.123*s),(.389*s,.138*s)],m,9)
 post(x,y,z+.458*s,.062*s,.146*s,walnut,9)
 post(x,y,z+.522*s,.009*s,.112*s,ink,9)
 if not lite:
  for j in range(3):
   rail(x-.057*s,y-.101*s,z+(.181+.073*j)*s,x+.052*s,y-.115*s,z+(.237+.073*j)*s,.013*s,rope)
def tanner():
 paving(9.124,2.096)
 for x in [-3.925,-1.674]:
  box(x,.172,1.454,.156,.148,2.864,oak)
  box(x,.153,.117,.182,1.14,.173,walnut)
 for z in [.35,2.699]:
  rail(-4.177,.172,z,-1.473,.172,z,.082,elm,8)
 done('Stretching frame',.011)
 cx=-2.8
 outline=[(-.36,2.407),(-.798,2.538),(-.938,2.124),(-.547,1.918),(-.611,1.257),(-.931,.794),(-.683,.579),(-.271,.836),(0,.74),(.318,.833),(.751,.547),(.917,.818),(.564,1.242),(.579,1.952),(.952,2.19),(.782,2.559),(.279,2.419),(0,2.569)]
 for j in range(len(outline)):
  a,z=outline[j];b1,c=outline[(j+1)%len(outline)]
  add([(cx+a,.166,z),(cx+b1,.166,c),(cx,.031,1.482)],[(0,1,2)],amber if j%3 else pot)
  if abs(a)>.53 or z>2.4:
   rail(cx+a,.165,z,cx+(-1.124 if a<0 else 1.124) if 1.1<z<2.291 else cx+a,.172,.35 if z<1.1 else 2.699 if z>=2.291 else z,.022,linen)
 done('Stretched hide and lacing')
 for s in [-1,1]:
  x=2.831+s*.982
  for t in [-1,1]:box(x,.016+t*.324,1.037,.081,.084,2.032,walnut)
 for j in range(3):box(2.831,.016,.322+j*.657,2.231,.709,.092,elm)
 done('Boot rack',.012)
 for j in range(3):
  for k in range(2):
   for s in [-1,1]:boot(2.347+k*.898+s*.152,-.039,.37+j*.657,.83+.074*j,[wine,oak,slate,amber,spruce,walnut][2*j+k])
 done('Six pairs for market')
 for j in range(2):
  x=-3.245+1.012*j
  barrel(x,-.687,.016,.432,.544)
  post(x,-.687,.565,.027,.377,wine if not j else teal,16)
  rail(x,-.693,.592,x+.291,-.633,1.166,.041,elm)
 done('Two vats of dye')
 for j in range(3):
  x=1.206+j*.291
  vsl(x,-.523,.022,[(0,.139),(.681+.126*j,.139)],pick([pine,wine,amber]),12)
  post(x,-.523,.405,.066,.158,rope)
  post(x,-.523,.705+.126*j,.013,.093,walnut)
 garden(4.147,-.561,.016,.294,.506,oak,[quince,coral])
 done('Rolled skins and tansy')
def cog(x,y,z,r,m,n):
 disk(x,y,z,r*.84,.098,m)
 disk(x,y-.058,z,r*.593,.025,night)
 disk(x,y-.097,z,r*.22,.137,foil)
 for j in range(n):
  a=j*2*pi/n
  tube([(x+.729*r*cos(a),y,z+.729*r*sin(a)),(x+r*cos(a),y,z+r*sin(a))],r*min(.154,1.52/n),m,4)
 for j in range(3):
  a=j*pi/3
  rail(x-.6*r*cos(a),y-.082,z-.6*r*sin(a),x+.6*r*cos(a),y-.082,z+.6*r*sin(a),.044,m,5)
def hobb():
 paving(7.638,1.935)
 for j in range(5):
  box(0,.642-j*.318,.032,1.684,.301,.026,slate)
  for s in [-1,1]:disk(.699*s,.631-j*.318,.056,.037,.066,foil)
 done('Slate entry')
 x=-2.147
 box(x,0,1.482,1.422,.766,2.94,walnut)
 panel(x,-.388,1.177,1.217,1.864,night,elm)
 for z in [.154,2.086,3.184]:
  box(x,0,z,1.656,.918,.154,elm)
  box(x,0,z+.064,1.736,.941,.062,foil)
 for s in [-1,1]:
  post(x+s*.66,-.472,.201,2.871,.059,foil)
  oval(x+s*.631,0,3.381,.102,.102,.143,gold)
 done('Longcase clock',.019)
 disk(x,-.477,2.609,.623,.141,foil);disk(x,-.551,2.609,.542,.06,paper)
 for j in range(12):
  a=j*pi/6
  rail(x+.411*cos(a),-.618,2.609+.411*sin(a),x+.509*cos(a),-.618,2.609+.509*sin(a),.022,walnut,5)
 for a,r in [(2.61,.308),(.64,.405)]:
  rail(x,-.637,2.609,x+r*cos(a),-.637,2.609+r*sin(a),.031,night)
 disk(x,-.669,2.609,.071,.049,redwax)
 # Polished chapter ring, midnight quarters and a pierced brass sun
 for j in range(4):
  a=j*pi/2
  disk(x+.467*cos(a),-.64,2.609+.467*sin(a),.056,.036,teal)
 if not lite:
  for j in range(60):
   a=j*pi/30
   if j%5:disk(x+.485*cos(a),-.598,2.609+.485*sin(a),.011,.025,elm)
  arc(x,-.594,2.609,.386,0,pi*2,.01,foil,48)
 disk(x,-.716,2.609,.038,.031,gold)
 for a in (-1,1):
  disk(x+a*.571,-.524,3.071,.061,.044,light)
  disk(x+a*.57,-.524,2.18,.051,.044,teal)
 bird(x,.024,3.294,1.189,teal)
 done('Ten past ten and cuckoo')
 rail(x,-.573,1.867,x+.2,-.573,.611,.034,foil)
 disk(x+.2,-.573,.611,.234,.092,gold)
 cog(x-.172,-.525,1.637,.36,foil,14);cog(x+.329,-.528,1.268,.251,silver,11)
 disk(x+.2,-.635,.611,.177,.032,teal)
 disk(x+.2,-.664,.611,.121,.036,foil)
 disk(x+.247,-.688,.653,.105,.022,teal)
 for j in range(7):
  dx=-.39+.089*j
  disk(x+dx,-.49,.298+.043*sin(j*2),.027,.053,light if j%2 else gold)
 done('Pendulum and escapement')
 # Slim the clock case and recess it toward the wall in the narrow lane.
 for ob in batch[-3:]:
  for v in ob.data.vertices:
   v.co.x=x+(v.co.x-x)*.889
   v.co.y=v.co.y*.766+.244
   v.co.z*=.844
 table(2.354,0,2.115,.923,.801,night)
 vsl(2.24,.022,.851,[(0,.416),(.093,.472),(.117,.328),(.29,.122),(.451,.111)],walnut)
 oval(2.24,.022,1.842,.306,.306,.306,gold)
 post(2.24,.022,1.214,.661,.045,iron)
 for i in range(3):
  r=.423+i*.202
  arc(2.24,.022,1.842,r,0,pi*2,.021,foil,36)
  a=[1.41,3.66,.426][i];oval(2.24+r*cos(a),.022,1.842+r*sin(a),.112,.112,.112,[teal,berry,lapis][i])
 for i in range(3):book(3.11,-.184,.916+i*.14,.482,[wine,night,spruce][i])
 for j in range(8):
  a=j*pi/4
  disk(2.24+.826*cos(a),-.01,1.842+.826*sin(a),.044,.056,foil)
 for i in [-1,1]:
  rail(2.24+i*.52,0,.87,2.24+i*.52,0,1.184,.042,foil)
 done('Orrery and tables')
 for s in [-1,1]:
  x=3.68*s
  box(x,.251,1.267,.104,.099,2.475,walnut)
  lantern(x,.251,2.512,.177)
  vsl(x,.251,2.94,[(0,.236),(.036,.24),(.164,.072)],teal,8)
  garden(x,-.677,.013,.306,.417,frog,[sun,white])
 done('Window lights and calendula')
