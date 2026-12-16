# From this folder, run blender -b -P homes.py. Reuse the Vale carpentry library.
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
sites=[
 ('farmN','Hartley',leaf,'hartley',5.12),
 ('farmW','ShrineRoad',ochre,'barrow',4.98),
 ('farmW2','Upper',sea,'ysolde',4.98),
 ('farmS','Pasture',indigo,'colm',5.24),
 ('mill','Haskett',russet,'haskett',4.91)]
def export(asset):
 for obj in S.objects:obj.modifiers.clear()
 b.context.view_layer.update()
 if mode!='far':
  cell='in_'+key if inside else 'vale'
  name=cell if inside else key+'.exterior'
  manifest=dict(version=1,stage='draft',space='room' if inside else 'building',cell=cell,anchor=key,objects=records)
  Path(name+'.objects.json').write_text(json.dumps(manifest,indent=2)+'\n')
  b.ops.export_scene.gltf(filepath=str(here/'work'/(name+'.glb')),export_animations=False)
 bake(asset)
 for obj in list(S.objects):b.data.objects.remove(obj,do_unlink=True)
 records.clear()

def badge(x,y,z,r):
 disk(x,y,z,r,.086,accent)
 disk(x,y-.06,z,.83*r,.058,beam)
 if site==0:
  oval(x,y-.114,z-.096*r,r*.43,.08,r*.46,ivory)
  for s in [-1,1]:rail(x,y-.13,z,x+s*r*.39,y-.13,z+r*.54,.042,sage)
 elif site in [1,2]:
  for n in ([-1,1] if site==2 else [0]):
   a=x+n*.285*r
   rail(a,y-.12,z-r*.616,a,y-.12,z+.56*r,.026,foil)
   for s in [-1,1]:
    for j in range(3):
     h=z+r*(.27*j-.33)
     rail(a,y-.13,h,a+s*.203*r,y-.13,h+.201*r,.037,quince)
 elif site==3:
  for s in [-1,1]:
   rail(x+s*r*.42,y-.135,z-r*.313,x+s*r*.24,y-.135,z+r*.309,.044,foil)
  rail(x-.43*r,y-.135,z-.32*r,x+.43*r,y-.135,z-.32*r,.056,foil)
  disk(x,y-.132,z-.423*r,.106*r,.065,ivory)
 else:
  wheel(x,y-.132,z,.553*r)
