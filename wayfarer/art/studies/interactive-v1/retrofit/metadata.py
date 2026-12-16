import json
from mathutils import Vector
from rules import owners
def xyz(v):return [round(a,6) for a in (v.x,v.z,-v.y)]
def record(key,k,name,v,mats,room):
 lo,hi=[Vector(t) for t in zip(*[(min(axis),max(axis)) for axis in zip(*v)])]
 mid=(lo+hi)*.5
 p=Vector((mid.x,mid.y,lo.z))
 kind='loose'
 if k in 'bench stool table cabinet cart wagon'.split():kind='furniture'
 if k in 'bin chest barrel crate mailbox strongbox'.split():kind='container'
 if k in 'glow shutter lid drawer sign bead bell clapper chalkboard door shades net hanging stand curtain vane crank pulley axle drum stream lantern flame cog clock orrery balance pan weight beam pendulum post cat bird fire dye tea cider water salt brine ripple crystals seal cover abacus anvil topiary wind vane windsock'.split():kind='fixture'
 pivot='base';binding={'mode':'new'};actions=['move','examine'] if kind=='loose' else ['examine']
 notes=''
 if k=='door':
  pivot='hinge';p.x=lo.x;p.y=mid.y;actions=['open']
  binding=dict(mode='existing',ref='in_'+key+'.exit')
  notes='Local +Y, 0 to +90 degrees inward. Retain the exit trigger and check the full sweep before enabling motion.'
 if k=='shutter' or k=='lid':
  pivot='hinge';p.x=lo.x if mid.x<0 else hi.x
  notes='Local +Y, 0 to '+('-75' if mid.x<0 else '+75')+' degrees outward. Check the adjacent panel before release.'
 if k=='drawer':
  pivot='slide';notes='Local +Z, 0 to 0.20 m. Display front only where the cabinet is solid. Replace the backing and add a tray before enabling.'
 if k in ('glow','flame','fire'):notes='Switch emitter with this part. Never leave a light after removal.'
 if k in ('bin','tray'):notes='Pick bounds only. Use open base and side proxies for contents.'
 if k in ('cider','tea','water','dye','brine','salt','crystals'):notes='Full at authored level. Hide for empty without removing the vessel.'
 if k in ('bottle','pitcher','cup'):notes='Keep legacy profile. Verify interior cavity before enabling liquid simulation.'
 row=dict(id=name,node=name,asset=('food.' if k in ('apple','pear','citrus') else 'decor.')+k,kind=kind,owner=owners[key],material=mats[0].name,actions=actions,position_m=xyz(p),rotation_xyzw=[0,0,0,1],pivot=pivot,bounds=dict(center_m=xyz(mid-p),size_m=list(map(abs,xyz(hi-lo)))),collision='existing' if k=='door' else 'query',binding=binding)
 if notes:row['notes']=notes
 if kind=='loose':row['grip_m']=xyz(mid-p)
 return row,p

def write(work,stem,key,cell,room,objects):
 rows={r['id']:r for r in objects}
 def center(r):return Vector(r['position_m'])+Vector(r['bounds']['center_m'])
 for n,r in rows.items():
  k=r['asset'].split('.')[1]
  parent={'glow':'lantern storm_lamp hanging','cork':'bottle','flame':'candle','clapper':'bell','tea':'cup','cider':'cup','seal':'letter','bead':'abacus','cover':'jar','dye':'barrel','brine':'tray','crystals':'tray','lid':'strongbox','ripple':'brine'}.get(k)
  if k=='drawer' and key=='store':parent='cabinet'
  if k=='water' and key!='squiet':parent='barrel'
  support={'apple':'bin','pear':'bin','checker':'gameboard','card':'table','flowers':'cart','float':'','candle':'saucer','salt':'bin tray','storm_lamp':'table'}.get(k)
  if k=='pitcher' and key=='store':support='cabinet'
  if k=='bolt' and (int(n[-2:])-1)%4:r['support']='bolt_%02d'%(int(n[-2:])-1)
  if parent or support:
   options=[o for o in objects if o['asset'].split('.')[1] in (parent or support).split()]
   if options:r['parent' if parent else 'support']=min(options,key=lambda t:(center(t)-center(r)).length)['id']
 doc=dict(version=1,stage='draft',space='room' if room else 'building',cell=cell,anchor=key,objects=objects)
 (work.parent/(stem+'.objects.json')).write_text(json.dumps(doc,indent=2,ensure_ascii=False)+'\n')
