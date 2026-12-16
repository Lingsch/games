"""Apply the opt-in overlay to a disposable development copy of wayfarer/."""
import json,sys,shutil,ast
from pathlib import Path
from unpack import extract
game=Path(sys.argv[1])
art=game/'js/art.js'
places=game/'js/places.js'
a,p=art.read_text(),places.read_text()
sites=json.loads(Path('inventory.json').read_text())['sites']
public=json.loads(Path('public.json').read_text())
bays=ast.parse(Path('equipment.py').read_text()).body[0].value
depths={kw.arg:ast.literal_eval(kw.value) for kw in bays.keywords}
tide={}
rooms=[]
for k,row in sites.items():
 w,d=row['size']
 rooms.append('  in_'+k+': '+json.dumps(['interiors/'+k+'.glb',*[round(n,3) for n in [w/2-.4,d/2-.4,w/2-.44,d/2-.47,d/2-.48]]])+',')
 tide[k]=[]
 if k in depths:
  z=depths[k];x=min(2.517,row['shell'][0]*.341)
  tide[k]=[[round(v,4) for v in [t*x-.831,t*x+.831,z-.395,z+.395]] for t in [-1,1]]
def insert(src,anchor,addition):
 if src.count(anchor)!=1:raise ValueError(anchor)
 return src.replace(anchor,anchor+addition)
if 'const tideBays =' in a or 'in_sadmiralty:' in a or "if (hollin || ['sadmiralty'" in p:raise ValueError('Use a clean copy')
a=insert(a,'const interiors = {','\n'+'\n'.join(rooms))
p=insert(p,'if (hollin || [',', '.join(map(repr,sites))+', ')
a=insert(a,'if (front) SLOTS.add(front);','''
  if (Object.hasOwn(tideBays,b.key)) {
    const yaw=b.yaw||0, c=Math.cos(yaw), sn=Math.sin(yaw);
    const solids=tideBays[b.key].map(([l,r,back,f])=>{
      const dx=(l+r)/2,dz=(back+f)/2;
      return cell.col.add({x:b.x+dx*c+dz*sn,z:b.z-dx*sn+dz*c,yaw,hw:(r-l)/2,hd:(f-back)/2,low:true,off:true});
    });
    SLOTS.add({key:'tide/'+b.key,cell,parent:s,holder,x:b.x,z:b.z,solids,
      files:['tideline/near/'+b.key+'.glb','tideline/far/'+b.key+'.glb'],
      hide:visible=>{for(const col of solids)col.off=!visible;}});
  }''')
a='const tideBays = '+json.dumps(tide)+';\nconst quayPoints = '+json.dumps(public)+';\n'+a
a=insert(a,'function setupVale(cell) {','''
  for(const [key,[x,y,z]] of Object.entries(quayPoints)){
    const holder=new THREE.Group();
    holder.position.set(x,y,z);cell.group.add(holder);
    SLOTS.add({key:'coast/'+key,cell,holder,x,z,hide:()=>{},
      files:['harbour/near/'+key+'.glb','harbour/far/'+key+'.glb']});
  }''')
extract()
for table in Path('bundles').glob('*.json'):
 for path in json.loads(table.read_text()):
  to=game/'art'/path
  to.parent.mkdir(parents=True,exist_ok=True)
  shutil.copyfile(Path('game',path),to)
art.write_text(a)
places.write_text(p)
