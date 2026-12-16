import collections,json,os
from rules import owners
import bpy as b
from mathutils import Vector
def save(work,key,room,groups,offset):
 cell='in_'+key if room else 'vale'
 stem=cell if room else key+'.exterior'
 # Preserve each source bevel before cutting the source batches apart.
 # All vertices of a bevelled component belong to the same article.
 if not room:
  for obj,tags in groups.items():
   if not obj.modifiers:continue
   if key in list(owners)[:15]:obj.modifiers[0].segments=1
   layer=obj.data.attributes.new('article','INT','POINT')
   table=list(dict.fromkeys(tags));ids=[-1]*len(layer.data)
   for face,tag in zip(obj.data.polygons,tags,strict=True):
    ix=table.index(tag)
    for i in face.vertices:
     assert ids[i] in (-1,ix)
     ids[i]=ix
   layer.data.foreach_set('value',ids)
   obj['split']=True
 b.context.view_layer.update()
 dg=b.context.evaluated_depsgraph_get()
 pieces={}
 for o,tags in groups.items():
  if o.name.startswith('06 •'):continue
  me=o.data
  if o.get('split'):
   table=list(dict.fromkeys(tags))
   me=o.evaluated_get(dg).data
   labels=me.attributes['article'].data
   def resolve(f):
    ids={labels[i].value for i in f.vertices}
    assert len(ids)==1,(key,o.name,ids)
    return table[ids.pop()]
   tags=[resolve(f) for f in me.polygons]
   assert set(tags)==set(table)
  for f,tag in zip(me.polygons,tags,strict=True):
   v,faces,mats,mi,lookup=pieces.setdefault(tag,([],[],[],[],{}))
   face=[]
   for i in f.vertices:
    if (o,i) not in lookup:
     lookup[o,i]=len(v)
     v.append(o.matrix_world@me.vertices[i].co+Vector(offset))
    face.append(lookup[o,i])
   faces.append(face)
   m=o.data.materials[f.material_index]
   if m not in mats:mats.append(m)
   mi.append(mats.index(m))
 for obj in list(b.context.scene.objects):b.data.objects.remove(obj,do_unlink=True)
 from metadata import record
 objects=[];count=collections.Counter()
 for tag,(v,faces,mats,mi,_) in pieces.items():
  name='fixed'
  if tag:
   kind=tag[0];count[kind]+=1
   name=kind+'_%02d'%count[kind]
   if key=='store' and kind in ('apple','pear'):name='street_'+name
   row,p=record(key,kind,name,v,mats,room)
   v=[x-p for x in v];objects.append(row)
  me=b.data.meshes.new(name)
  me.from_pydata(v,[],faces);me.update()
  for m in mats:me.materials.append(m)
  me.polygons.foreach_set('material_index',mi)
  obj=b.data.objects.new(name,me)
  b.context.scene.collection.objects.link(obj)
  if tag:obj.location=p
  assert obj.name==name
 print('SPLIT',stem,len(objects),dict(count),flush=True)
 if os.environ.get('CHECK'):return
 from metadata import write
 write(work,stem,key,cell,room,objects)
 b.ops.export_scene.gltf(filepath=str(work/(stem+'.glb')),export_animations=False,export_lights=False,export_cameras=False)
