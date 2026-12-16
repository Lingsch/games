# From this folder, run blender -b -P landmarks.py. Reuse the Vale carpentry library.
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
def export(asset):
 for obj in S.objects:obj.modifiers.clear()
 b.context.view_layer.update()
 if mode!='far':
  cell='in_'+key if inside else 'vale'
  name=cell if inside else key+'.exterior'
  manifest=dict(version=1,stage='draft',space='room' if inside else 'building',cell=cell,anchor=key,objects=records)
  if outdoor:
   manifest.update(space='cell',anchor='vale')
   offset=origins[key]
   for row in records:
    row['position_m']=vec(V(row['position_m'])+V(offset))
    S.objects[row['node']].location+=V((offset[0],-offset[2],offset[1]))
  Path(name+'.objects.json').write_text(json.dumps(manifest,indent=2)+'\n')
  b.ops.export_scene.gltf(filepath=str(here/'work'/(name+'.glb')),export_animations=False)
  if outdoor:
   for row in records:S.objects[row['node']].location-=V((offset[0],-offset[2],offset[1]))
   b.context.view_layer.update()
 bake(asset)
 for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
 records.clear()
