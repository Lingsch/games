# From this folder, run blender -b -P tide.py. Reuse the Vale carpentry library.
from pathlib import Path
import os
base=Path(os.environ.get('INN','../vale-inn')).resolve()
here=Path.cwd()
os.chdir(base)
exec(Path('room.py').read_text().split('def mug(')[0])
os.chdir(here)
lite=True
exec(Path('placements.py').read_text())
# Blender +Y is north, game -Z. The live game adds stations and stock.
from math import tau
port=mat('Guild burgundy','762040');indigo=mat('Registry blue','354177')
hide=mat('Saddle hide','af5426');russet=mat('Madder','982d1e');ochre=mat('Harness','dc8b3a')
ocean=mat('Blue enamel','146683');ivory=mat('Bone','f4ddb4')
def trim(x,y,z,w,h,m):
 box(x,y,z,w,.068,h,beam)
 box(x,y-.045,z,w-.073,.032,h-.073,foil)
 box(x,y-.069,z,w-.12,.027,h-.12,m)
def seal(x,y,z,r,m):
 disk(x,y,z,r,.049,foil)
 disk(x,y-.031,z,.81*r,.037,m)
 box(x,y-.061,z,r*.786,.027,r*.786,ivory,pi/4)
 disk(x,y-.083,z,r*.203,.022,foil)
exec(Path('bake.py').read_text())
survey=json.loads(Path('inventory.json').read_text())
sites=survey['sites']
navy=mat('Blue tar','182f50')
slate=mat('Tidal schist','495971')
brine=mat('Salt blue','6299ad')
shell=mat('Chalk glaze','fff1d1')
foam=mat('Oxide wash','9ad5c6')
sunset=mat('Red sail','be4931')
heath=mat('Heather','804877')
sand=mat('Warm sand','d8b785')
pinewood=mat('Weathered juniper','56746c')
jet=mat('Kiln black','343039')
copper=mat('Beaten copper','c27545',.33,.33)
pearl=mat('Sea porcelain','afdfea',.38,.13)
goldleaf=mat('Leaf gold','ffd985',.33,.35)
leaded=mat('Leaded glass','89c6de',.27,.12,0,1.5)
bellmetal=mat('Bell alloy','be8443',.37,.36)
ashlar=[mat('Harbour stone '+h,h,.75) for h in ['7e8799','8196a0','918988','a2a4a9','8f96a2']]
pale=[mat('Cliff limestone '+h,h,.72) for h in ['e6dabe','d7c6a7','f4e5cf','ead8be']]
# Local palette, house mark, specialist work, wall construction and ceiling line.
design={
 'sadmiralty':(navy,foil,'compass','charts','stone'),
 'ssaltcellar':(ocean,ochre,'salt','cellar','frame'),
 'schandler':(deep,copper,'lantern','candles','frame'),
 'sforge':(slate,sunset,'anchor','iron','stone'),
 'schapel':(brine,goldleaf,'shell','tides','temple'),
 'swrights':(ocean,elm,'boat','loft','timber'),
 'scompany':(port,slate,'gear','weights','stone'),
 'squiet':(heath,foam,'moon','quiet','plaster'),
 'shome':(ocean,ivory,'star','horizon','frame'),
 'srose':(port,sand,'rose','rose','plaster'),
 'shouseA':(deep,ochre,'fish','nets','timber'),
 'shouseB':(sea,copper,'wind','weather','frame'),
 'shouseC':(sunset,foam,'salt','salter','plaster'),
 'shouseD':(indigo,ochre,'coil','rope','frame'),
 'gullA':(sea,sand,'gull','tolly','frame'),
 'gullB':(indigo,brine,'fish','ness','timber'),
 'gullC':(heath,ivory,'rose','lace','plaster'),
 'gullD':(russet,slate,'fish','smoke','timber'),
 'bramA':(moss,russet,'grain','orchard','frame'),
 'bramB':(pinewood,ochre,'bell','byre','timber'),
 'cragA':(slate,ochre,'star','signals','stone'),
 'cragB':(deep,heath,'shell','shells','stone'),
 'cragC':(ocean,ivory,'gull','gale','stone'),
 'lkeeper':(navy,sunset,'lantern','beacon','stone'),
 'bwA':(port,foil,'boat','captains','timber'),
 'bwB':(pinewood,copper,'coil','patch','timber'),
 'bwC':(slate,russet,'gear','bond','stone')}
assert set(sites)==set(design)
def begin(site,level):
 global key,owner,accent,edge,mark,trade,style,w,d,mode,far,inside
 key=site;mode=level;far=level=='far';inside=level=='room'
 owner=sites[key]['owner'] if key in sites else 'public'
 accent,edge,mark,trade,style=design.get(key,(navy,copper,'star','pier','stone'))
 w,d=sites[key]['size'] if key in sites else (0,0)
 random.seed(131+sum((i+1)*ord(c) for i,c in enumerate(key)))
def finish(file,origin=None):
 assert not verts,'unflushed geometry'
 for obj in S.objects:obj.modifiers.clear()
 b.context.view_layer.update()
 cell='in_'+key if inside else 'vale'
 stem=cell if inside else key+'.exterior'
 path=Path(stem+'.objects.json')
 if far:
  reference=json.loads(path.read_text())
  assert [r['id'] for r in reference['objects']]==[r['id'] for r in records],key
 bake(file)
 if not far:
  if origin:
   for r in records:
    obj=S.objects[r['node']]
    obj.location+=V((origin[0],-origin[2],origin[1]))
    r['position_m']=vec(V((obj.location.x,obj.location.z,-obj.location.y)))
  manifest=dict(version=1,stage='draft',space='room' if inside else ('cell' if origin else 'building'),anchor='vale' if origin else key,cell=cell,objects=records)
  path.write_text(json.dumps(manifest,indent=2)+'\n')
  b.ops.export_scene.gltf(filepath=str(here/'work'/(stem+'.glb')),export_animations=False)
 for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
 records.clear()
def label(id):
 return key.lower()+'_'+id if key not in sites else id
def fix(id,kind,material,**kw):
 place(label(id),'coast.'+kind,material,'fixture',**kw)
def loose(id,kind,material,support=None,**kw):
 place(label(id),'coast.'+kind,material,support=label(support) if support else None,**kw)
def pathline(points,r,m,n=6):tube(points,r,m,n)
def circle(x,y,z,r,t,m,n=24):
 pathline([(x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)) for i in range(n+1)],t,m,5)
def drape(x,y,z,length,sag,matl,r=.025):
 n=5 if far else 14
 pathline([(x+length*i/n,y,z-4*sag*i*(n-i)/(n*n)) for i in range(n+1)],r,matl)
def gleam(x,y,z,r,id):
 # Hollow frame with removable luminous inset.
 vsl(x,y,z,[(0,r*.58),(.052,r*1.18),(.105,r)],iron,8)
 vsl(x,y,z+.397,[(0,r*1.19),(.047,r*1.28),(.175,r*.331),(.201,r*.31)],copper,8)
 for j in range(4):
  a=j*pi/2+pi/4
  post(x+r*cos(a),y+r*sin(a),z+.081,.333,.021,navy,5)
 if not far:
  for dz in [.106,.383]:ring(x,y,z+dz,r*1.022,.016,foil,8)
  circle(x,y,z+.645,.071,.015,iron,12)
 fix(id,'lamp','brass',notes='Sealed frame. Light and glass follow the lamp.')
 vsl(x,y,z+.096,[(0,.963*r),(.31,.963*r)],honey,8)
 fix(id+'_glow','lamp_glass','glass',parent=label(id),notes='Remove emission together with its point light when extinguished.')
def sprig(x,y,z,r,m):
 for j in range(6 if not far else 3):
  a=j*2.4
  lance(x,y,z,r*cos(a),r*sin(a),r*(1.25-.18*(j%3)),r*.23,m if j%2 else sage)
def planter(x,y,z,id,m=plum,r=.24):
 vsl(x,y,z,[(0,r*.6),(.06,r*.72),(.11,r*.66),(.31,r),(.389,r*.92),(.415,r*1.025),(.446,r*1.022),(.442,r*.88),(.35,r*.81)],accent)
 post(x,y,z+.342,.012,r*.819,walnut,10)
 ring(x,y,z+.13,r*.72,.017,foil,10)
 loose(id,'flowerpot','ceramic')
 sprig(x,y,z+.35,r*1.22,leaf)
 for i in range(3 if not far else 1):
  xx=x+r*.75*cos(i*2.4);yy=y+r*.63*sin(i*2.4);zz=z+.659+.057*i
  rail(x,y,z+.35,xx,yy,zz,.014,sage)
  bloom(xx,yy,zz,.115,m if i!=1 else cream)
 fix(id+'_plant','flowering_plant','leaf',parent=label(id),notes='Ornamental plant. Empty pot and soil remain if removed.')
def volume(x,y,z,id,m,support):
 box(x,y,z+.065,.31,.285,.087,paper)
 for i in [-1,1]:box(x,y,z+.065+.057*i,.34,.309,.024,m)
 box(x,y-.144,z+.065,.351,.046,.121,m)
 for i in [-1,1]:box(x+.12*i,y-.174,z+.065,.025,.02,.101,goldleaf)
 box(x,y,z+.136,.11,.11,.012,foil,pi/4)
 loose(id,'book','leather',support,notes='Unmarked binding. No quest text or catalog pickup.')
def spool(x,y,z,id,m,support):
 post(x,y,z,.274,.047,walnut,10)
 for h in [0,.245]:post(x,y,z+h,.032,.095,elm,10)
 post(x,y,z+.034,.205,.08,m,12)
 if not far:
  for j in range(4):ring(x,y,z+.063+.047*j,.081,.008,linen,10)
 loose(id,'spool','fiber',support)
def flask(x,y,z,id,m,support):
 vsl(x,y,z,[(0,.08),(.022,.104),(.227,.104),(.293,.052),(.383,.05),(.39,.062),(.419,.062),(.419,.036),(.292,.036),(.21,.089),(.021,.089),(.021,.001)],m,12)
 post(x,y,z+.091,.077,.106,ivory,10)
 loose(id,'bottle','glass',support,notes='Empty. Stopper lifts out. Limit fill to shoulder at 0.22 m.')
 vsl(x,y,z+.371,[(0,.028),(.044,.034),(.056,.041),(.093,.043)],toast,9)
 loose(id+'_cork','stopper','cork',id)
def candlework(x,y,z,id,h,support):
 post(x,y,z,.035,.103,bellmetal,10)
 post(x,y,z+.03,h,.062,ivory,10)
 post(x,y,z+h+.03,.035,.009,jet,6)
 loose(id,'candle','wax',support)
 oval(x,y,z+h+.11,.037,.037,.082,honey)
 fix(id+'_flame','flame','light',parent=label(id),notes='Hide flame only when unlit. Wick stays.')
def shelf(x,y,z,width,id):
 for t in [-1,1]:
  box(x+t*(width/2-.135),y+.106,z-.215,.092,.165,.362,beam)
  rail(x+t*(width/2-.135),y+.144,z-.355,x+t*(width/2-.135),y-.135,z-.057,.046,elm,5)
 box(x,y,z-.045,width,.39,.09,toast)
 box(x,y-.201,z-.039,width,.036,.044,edge)
 fix(id,'wall_shelf','wood')
def fish(x,y,z,r,m):
 oval(x,y,z,r*.54,r*.159,r*.235,m)
 for t in [-1,1]:rail(x+.357*r,y,z,x+.733*r,y,z+t*.228*r,.09*r,ochre)
 disk(x-.316*r,y-.148*r,z+.05*r,.046*r,.051*r,night)
 for j in range(3):rail(x+r*(j*.16-.14),y-r*.146,z-.079*r,x+r*(j*.16-.08),y-r*.146,z+.088*r,.017*r,ivory,5)
def emblem(x,y,z,r,symbol):
 disk(x,y,z,r,.092,foil)
 disk(x,y-.053,z,.903*r,.066,accent)
 Y=y-.11
 def bar(a,b,c,d,width=.063,m=goldleaf):
  rail(x+a*r,Y,z+b*r,x+c*r,Y,z+d*r,width*r,m,6)
 if symbol=='fish':fish(x,Y,z,r,ivory)
 elif symbol=='anchor':
  circle(x,Y,z+r*.486,r*.138,.039*r,ivory,14)
  bar(0,.372,0,-.58);bar(-.338,.222,.338,.222)
  for t in [-1,1]:
   bar(0,-.58,t*.342,-.488);bar(t*.342,-.488,t*.569,-.171)
 elif symbol in ('gear','coil','moon','salt'):
  if symbol=='moon':
   disk(x,Y,z,.576*r,.049,ivory);disk(x+.184*r,Y-.024,z+.132*r,.493*r,.054,accent)
  elif symbol=='salt':
   for i in [-1,0,1]:
    a=x+i*r*.294
    vsl(a,Y,z-r*.376,[(0,.119*r),(.421*r,.123*r),((.984-.316*abs(i))*r,.018*r)],ivory,5)
  else:
   for j in range(3):circle(x,Y,z,(.234+.138*j)*r,.036*r,ivory,18)
   if symbol=='gear':
    for j in range(8):
     a=j*pi/4
     bar(.51*cos(a),.51*sin(a),.69*cos(a),.69*sin(a),.11)
 elif symbol in ('star','compass','wind'):
  for i in range(8):
   a=i*pi/4;u=.704 if i%2==0 else .427
   bar(0,0,u*cos(a),u*sin(a),.052,ivory if i%2==0 else foil)
  disk(x,Y-.04,z,.137*r,.064,copper)
 elif symbol=='rose':bloom(x,Y,z,.697*r,coral)
 elif symbol=='boat':
  bar(-.5,-.18,.5,-.18,.107);bar(-.34,-.366,.34,-.366,.076)
  bar(0,-.193,0,.59,.046)
  for t in (-1,1):
   add([(x+t*.034*r,Y,z),(x+t*.446*r,Y,z),(x+t*.034*r,Y,z+(.48+t*.095)*r)],[(0,1,2),(0,2,1)],ivory)
 elif symbol=='grain':
  bar(0,-.614,0,.563,.032)
  for j in range(4):
   for t in [-1,1]:bar(0,j*.212-.34,t*(.317-.039*j),j*.212-.156,.063,ivory)
 elif symbol in ('bell','lantern'):
  vsl(x,Y,z-.407*r,[(0,.407*r),(.122*r,.415*r),(.218*r,.298*r),(.676*r,.228*r),(.804*r,.072*r)],honey if symbol=='lantern' else foil)
  circle(x,Y,z+.457*r,.098*r,.036*r,ivory,12)
 elif symbol=='gull':
  for t in [-1,1]:
   bar(0,-.161,t*.36,.167,.064,ivory);bar(t*.36,.167,t*.722,.061,.054,ivory)
 else:
  for j in range(7):
   a=.437+j*.378
   bar(0,-.468,.68*cos(a),.763*sin(a)-.194,.057,ivory)
